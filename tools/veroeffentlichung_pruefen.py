#!/usr/bin/env python3
"""Prüft vor einer Veröffentlichung (z. B. GitHub), ob Dateien persönliche Daten enthalten.
Checks files for personal data before publishing (e.g. on GitHub).

Gesucht wird nach / searched for: Home-Verzeichnis-Pfaden, dem Benutzernamen, E-Mail-Adressen,
Sitzungsprotokoll-Pfaden von Claude Code.

Dateien der rein deutschen Fassung (deutsche Doku mit lokalem Projektpfad, Vorgaben-Datei) werden getrennt
aufgeführt: Ob sie veröffentlicht werden, ist eine Entscheidung des Projektinhabers.

Aufruf / usage:  python3 tools/veroeffentlichung_pruefen.py [--alle]
  ohne --alle: nur die englischen und gemeinsamen Dateien müssen sauber sein (Exit-Code 0)
  mit  --alle: alle Dateien müssen sauber sein – für den GitHub-Export
  --erlaubt NAME: dieser Name darf vorkommen (z. B. der Rechteinhaber in LICENSE und README)
  --commit DATEI: zusätzlich den vorgemerkten Commit prüfen – alle hinzugefügten Zeilen aus
                  „git diff --cached“ und die Commit-Nachricht aus DATEI
"""
import fnmatch
import getpass
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import PROJEKT  # noqa: E402

# Nur in der deutschen Fassung / German edition only
NUR_DEUTSCH = ["docs/site/*", "docs/Dokumentation_Simulation_elektronischer_Bauteile.pdf", "docs/quelle/*",
               "docs/vorlage/seite.html", "Claude-Vorgaben-*.txt"]


def dateien():
    """Alle Dateien, die in einem Commit landen würden (versioniert + neue, ohne .gitignore-Einträge)."""
    out = subprocess.run(["git", "ls-files", "--cached", "--others", "--exclude-standard"], cwd=PROJEKT,
                         capture_output=True, text=True).stdout
    return sorted(set(l for l in out.splitlines() if l and os.path.isfile(os.path.join(PROJEKT, l))))


def erlaubte_namen():
    """Namen, die im Export vorkommen dürfen (z. B. der Rechteinhaber in LICENSE/README)."""
    if "--erlaubt" in sys.argv:
        i = sys.argv.index("--erlaubt")
        return [n for n in sys.argv[i + 1:i + 2] if n]
    return []


def muster():
    heim = os.path.expanduser("~")
    benutzer = getpass.getuser()
    return [
        ("Home-Pfad / home path", re.compile(re.escape(heim))),
        ("Benutzername / user name", re.compile(rf"\b{re.escape(benutzer)}", re.I)),
        ("E-Mail-Adresse / e-mail address", re.compile(r"[\w.+-]+@[\w-]+\.[\w.]{2,}")),
        ("Protokollpfad / log path", re.compile(r"-home-[\w-]+")),
    ]


def main():
    alle = "--alle" in sys.argv  # auch die deutschen Dateien müssen sauber sein (Export)
    regeln = muster()
    erlaubt = erlaubte_namen()
    funde_en, funde_de = [], []
    for datei in dateien():
        pfad = os.path.join(PROJEKT, datei)
        try:
            inhalt = open(pfad, "rb").read()
        except OSError:
            continue
        if datei.endswith(".pdf"):
            try:
                text = subprocess.run(["pdftotext", pfad, "-"], capture_output=True, text=True).stdout
            except OSError:
                text = inhalt.decode("latin-1", "ignore")
        elif datei.endswith(".png"):
            continue
        else:
            text = inhalt.decode("utf-8", "ignore")
        for e in erlaubt:  # erlaubte Namen (z. B. Rechteinhaber) vorher entfernen, damit sie nicht als Fund zählen
            text = re.sub(re.escape(e), "<holder>", text, flags=re.I)
        for name, rx in regeln:
            treffer = rx.findall(text)
            # Platzhalter-Adressen wie noreply@anthropic.com (Co-Author-Zeile) sind keine persönlichen Daten
            treffer = [t for t in treffer if "anthropic.com" not in t and "example." not in t]
            if treffer:
                ziel = funde_de if (not alle and any(fnmatch.fnmatch(datei, m) for m in NUR_DEUTSCH)) else funde_en
                ziel.append((datei, name, len(treffer), treffer[0][:60]))
    if "--commit" in sys.argv:
        i = sys.argv.index("--commit")
        nachricht = open(sys.argv[i + 1], encoding="utf-8").read() if len(sys.argv) > i + 1 else ""
        diff = subprocess.run(["git", "diff", "--cached", "--no-color", "-U0"], cwd=PROJEKT,
                              capture_output=True, text=True, errors="replace").stdout
        neu = "\n".join(l[1:] for l in diff.splitlines() if l.startswith("+") and not l.startswith("+++"))
        for quelle, text in (("Commit-Nachricht / commit message", nachricht), ("Commit-Inhalt / commit content", neu)):
            for e in erlaubt:
                text = re.sub(re.escape(e), "<holder>", text, flags=re.I)
            for name, rx in regeln:
                treffer = [t for t in rx.findall(text) if "anthropic.com" not in t and "example." not in t]
                if treffer:
                    funde_en.append((quelle, name, len(treffer), treffer[0][:60]))
    print("Prüfung auf persönliche Daten / personal data check")
    print("\nEnglische bzw. gemeinsame Dateien / English or shared files:")
    if funde_en:
        for d, n, k, b in funde_en:
            print(f"  ✗ {d}: {n} ({k}×), z. B. „{b}“")
    else:
        print("  ✓ keine Funde / nothing found")
    print("\nNur deutsche Fassung (Entscheidung offen, ob veröffentlicht) / German edition only (publication undecided):")
    for d, n, k, b in funde_de:
        print(f"  • {d}: {n} ({k}×)")
    if not funde_de:
        print("  ✓ keine Funde / nothing found")
    return 1 if (funde_en or (alle and funde_de)) else 0


if __name__ == "__main__":
    sys.exit(main())
