#!/usr/bin/env python3
"""Tokenverbrauch je Aufgabe aus den lokalen Claude-Code-Sitzungsprotokollen ermitteln.

Liest NUR die Felder message.usage (input_tokens, output_tokens, cache_creation_input_tokens,
cache_read_input_tokens), message.id und timestamp aus ~/.claude/projects/<Projektordner>/**/*.jsonl.
Inhalte der Protokolle werden nicht gelesen oder übernommen. Die Protokolle werden nicht verändert.

Aufruf:  python3 tools/token_report.py      (schreibt docs/daten/tokens.json und zeigt eine Übersicht)
"""
import datetime
import glob
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import PROJEKT  # noqa: E402

FELDER = ("input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens", "output_tokens")


def protokollordner():
    name = re.sub(r"[^A-Za-z0-9]", "-", PROJEKT)
    return os.path.join(os.path.expanduser("~"), ".claude", "projects", name)


def lies_nutzung():
    """Liefert Liste (zeitpunkt, usage-dict) – je Modellantwort nur einmal (Deduplizierung über message.id)."""
    antworten = {}
    for pfad in glob.glob(os.path.join(protokollordner(), "**", "*.jsonl"), recursive=True):
        with open(pfad, encoding="utf-8", errors="replace") as f:
            for zeile in f:
                try:
                    d = json.loads(zeile)
                except ValueError:
                    continue
                m = d.get("message")
                if not isinstance(m, dict) or not isinstance(m.get("usage"), dict) or not d.get("timestamp"):
                    continue
                u = {k: int(m["usage"].get(k) or 0) for k in FELDER}
                schluessel = m.get("id") or (pfad, d["timestamp"])
                zeit = datetime.datetime.fromisoformat(d["timestamp"].replace("Z", "+00:00"))
                antworten[schluessel] = (zeit, u)  # letzte Zeile je Antwort enthält die endgültigen Werte
    return sorted(antworten.values(), key=lambda x: x[0])


def auswerten(aufgaben):
    """Summiert Tokens je Aufgabe (Zeitraum start ≤ t < ende; offenes Ende = jetzt)."""
    daten = lies_nutzung()
    jetzt = datetime.datetime.now().astimezone()
    ergebnis, zugeordnet = {}, set()
    for a in aufgaben:
        if a.get("schaetzung"):
            continue
        start = datetime.datetime.fromisoformat(a["start"])
        ende = datetime.datetime.fromisoformat(a["ende"]) if a.get("ende") else jetzt
        s = {k: 0 for k in FELDER}
        s["antworten"] = 0
        for i, (t, u) in enumerate(daten):
            if start <= t < ende:
                for k in FELDER:
                    s[k] += u[k]
                s["antworten"] += 1
                zugeordnet.add(i)
        s["summe"] = sum(s[k] for k in FELDER)
        ergebnis[str(a["nr"])] = s
    rest = {k: sum(u[k] for i, (t, u) in enumerate(daten) if i not in zugeordnet) for k in FELDER}
    rest["antworten"] = len(daten) - len(zugeordnet)
    rest["summe"] = sum(rest[k] for k in FELDER)
    return {
        "erzeugt": jetzt.isoformat(timespec="seconds"),
        "quelle": "~/.claude/projects/<Projektordner>/**/*.jsonl (nur usage-Felder)",
        "antworten_gesamt": len(daten),
        "je_aufgabe": ergebnis,
        "nicht_zugeordnet": rest,
    }


def erhalten(erg, pfad):
    """Werte nie verkleinern: Claude Code löscht ältere Sitzungsprotokolle nach einiger Zeit.
    Ist ein früher ausgewerteter Wert größer als der neu gezählte, bleibt der frühere stehen."""
    try:
        alt = json.load(open(pfad, encoding="utf-8"))
    except (OSError, ValueError):
        return erg
    erhaltene = []
    for nr, s_alt in alt.get("je_aufgabe", {}).items():
        s_neu = erg["je_aufgabe"].get(nr)
        if s_neu is not None and s_alt.get("summe", 0) > s_neu.get("summe", 0):
            erg["je_aufgabe"][nr] = dict(s_alt, aus_frueherer_auswertung=True)
            erhaltene.append(nr)
    if alt.get("nicht_zugeordnet", {}).get("summe", 0) > erg["nicht_zugeordnet"]["summe"]:
        erg["nicht_zugeordnet"] = dict(alt["nicht_zugeordnet"], aus_frueherer_auswertung=True)
    if erhaltene:
        erg["hinweis_erhalten"] = ("Für diese Aufgaben sind die Sitzungsprotokolle nicht mehr vollständig vorhanden; "
                                   "es gelten die Werte der früheren Auswertung: " + ", ".join(erhaltene))
    return erg


def main():
    z = json.load(open(os.path.join(PROJEKT, "docs/daten/zeitprotokoll.json"), encoding="utf-8"))
    erg = erhalten(auswerten(z["aufgaben"]), os.path.join(PROJEKT, "docs/daten/tokens.json"))
    with open(os.path.join(PROJEKT, "docs/daten/tokens.json"), "w", encoding="utf-8") as f:
        json.dump(erg, f, ensure_ascii=False, indent=1)
    print(f"{erg['antworten_gesamt']} Modellantworten ausgewertet")
    for a in z["aufgaben"]:
        s = erg["je_aufgabe"].get(str(a["nr"]))
        if s:
            z1, z2 = f"{s['summe']:,}".replace(",", "."), f"{s['output_tokens']:,}".replace(",", ".")
            print(f"  {a['nr']:>2}. {a['aufgabe'][:50]:<50} {z1:>12}  (Ausgabe {z2})")
    print(f"  nicht zugeordnet: {erg['nicht_zugeordnet']['summe']:,}".replace(",", "."))


if __name__ == "__main__":
    main()
