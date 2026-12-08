#!/usr/bin/env python3
"""Datenblätter herunterladen, Text auslesen und Kennwerte prüfen.
Downloads datasheets, extracts their text and helps check ratings.

Die geprüften Werte stehen in docs/daten/datenblaetter.json und werden von App und Doku verwendet.
Die PDFs selbst werden nur zwischengespeichert (docs/daten/datenblatt-cache/, nicht im Repository).

Aufrufe / usage:
  python3 tools/datenblatt.py laden <URL>                 – PDF holen und Textlänge melden
  python3 tools/datenblatt.py suchen <URL> <Muster> [n]   – Zeilen mit Treffer anzeigen (n = Kontextzeilen)
  python3 tools/datenblatt.py pruefen                     – Tabelle prüfen (Pflichtfelder, erreichbare URLs)
  python3 tools/datenblatt.py bericht                     – Übersicht: geprüfte Werte je Bauteil
"""
import hashlib
import json
import os
import re
import subprocess
import sys
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import PROJEKT  # noqa: E402

CACHE = os.path.join(PROJEKT, "docs", "daten", "datenblatt-cache")
TABELLE = os.path.join(PROJEKT, "docs", "daten", "datenblaetter.json")
UA = ("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) "
      "Chrome/158.0.0.0 Safari/537.36")


def hole(url, timeout=40):
    """PDF/HTML herunterladen (gepuffert) und als Text liefern. Liefert (text, fehler)."""
    os.makedirs(CACHE, exist_ok=True)
    name = hashlib.sha1(url.encode()).hexdigest()[:16]
    roh = os.path.join(CACHE, name)
    txt = roh + ".txt"
    if os.path.exists(txt):
        return open(txt, encoding="utf-8", errors="replace").read(), None
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            daten = r.read()
            typ = r.headers.get_content_type()
    except Exception as e:  # noqa: BLE001
        return "", f"{type(e).__name__}: {e}"
    with open(roh, "wb") as f:
        f.write(daten)
    if typ == "application/pdf" or daten[:5] == b"%PDF-":
        try:
            text = subprocess.run(["pdftotext", "-layout", roh, "-"], capture_output=True, text=True, timeout=120).stdout
        except OSError as e:
            return "", f"pdftotext fehlt: {e}"
    else:
        text = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", daten.decode("utf-8", "replace"), flags=re.S)
        text = re.sub(r"<[^>]+>", " ", text)
    with open(txt, "w", encoding="utf-8") as f:
        f.write(text)
    return text, None


def suchen(url, muster, kontext=0):
    text, fehler = hole(url)
    if fehler:
        print("FEHLER:", fehler)
        return 1
    zeilen = text.splitlines()
    rx = re.compile(muster, re.I)
    treffer = 0
    for i, z in enumerate(zeilen):
        if rx.search(z):
            treffer += 1
            for j in range(max(0, i - kontext), min(len(zeilen), i + kontext + 1)):
                print(re.sub(r"\s{3,}", " | ", zeilen[j].strip())[:200])
            if kontext:
                print("---")
            if treffer > 40:
                print("… (weitere Treffer abgeschnitten)")
                break
    if not treffer:
        print(f"(kein Treffer für {muster!r}; Text hat {len(zeilen)} Zeilen)")
    return 0


def lies_tabelle():
    return json.load(open(TABELLE, encoding="utf-8")) if os.path.exists(TABELLE) else {"quellen": [], "werte": []}


def pruefen():
    t = lies_tabelle()
    fehler = []
    ids = {q["id"] for q in t["quellen"]}
    for q in t["quellen"]:
        for feld in ("id", "bauteil", "typ", "hersteller", "url", "abgerufen"):
            if not q.get(feld):
                fehler.append(f"Quelle {q.get('id', '?')}: Feld {feld} fehlt")
    for w in t["werte"]:
        if w.get("status") == "geprüft" and w.get("quelle") not in ids:
            fehler.append(f"Wert {w.get('bauteil')}/{w.get('name')}: Quelle {w.get('quelle')!r} unbekannt")
        for feld in ("bauteil", "name", "wert", "status"):
            if not w.get(feld):
                fehler.append(f"Wert {w.get('bauteil', '?')}/{w.get('name', '?')}: Feld {feld} fehlt")
    for f in fehler:
        print("FEHLER:", f)
    print(f"{len(t['quellen'])} Quellen, {len(t['werte'])} Werte, "
          f"{sum(1 for w in t['werte'] if w.get('status') == 'geprüft')} davon geprüft")
    return 1 if fehler else 0


def bericht():
    t = lies_tabelle()
    je = {}
    for w in t["werte"]:
        je.setdefault(w["bauteil"], []).append(w)
    for b in sorted(je):
        g = sum(1 for w in je[b] if w["status"] == "geprüft")
        print(f"  {b:<16} {g:>2} geprüft / {len(je[b]):>2} gesamt")
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    befehl = sys.argv[1]
    if befehl == "laden":
        text, fehler = hole(sys.argv[2])
        print("FEHLER:", fehler) if fehler else print(f"{len(text)} Zeichen, {len(text.splitlines())} Zeilen")
    elif befehl == "suchen":
        sys.exit(suchen(sys.argv[2], sys.argv[3], int(sys.argv[4]) if len(sys.argv) > 4 else 0))
    elif befehl == "pruefen":
        sys.exit(pruefen())
    elif befehl == "bericht":
        sys.exit(bericht())
    else:
        print(__doc__)
        sys.exit(1)
