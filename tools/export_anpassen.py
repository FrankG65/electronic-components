#!/usr/bin/env python3
"""Passt die kopierten Dateien im GitHub-Export an (wird von tools/github_export.sh aufgerufen).
Adjusts the copied files in the GitHub export (called by tools/github_export.sh).

- Vorgaben-Datei: lokaler Pfad und Vorname durch Platzhalter ersetzen
- Startseiten: englische Seite ist index.html, deutsche index-de.html → Verweise umhängen
- Doku-Vorlagen: Verweise auf die Startseiten anpassen

Aufruf / usage:  python3 tools/export_anpassen.py <ZIELORDNER> <PLATZHALTER-PFAD>
"""
import getpass
import glob
import os
import re
import sys

ZIEL = os.path.abspath(sys.argv[1])
PLATZHALTER = sys.argv[2]
QUELLE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def ersetze(pfad, paare):
    if not os.path.exists(pfad):
        return
    with open(pfad, encoding="utf-8") as f:
        s = f.read()
    neu = s
    for a, b in paare:
        neu = neu.replace(a, b)
    if neu != s:
        with open(pfad, "w", encoding="utf-8") as f:
            f.write(neu)


def anonymisiere(text):
    name = getpass.getuser()
    text = text.replace(QUELLE, PLATZHALTER).replace(os.path.expanduser("~"), "/home/user")
    return re.sub(rf"\b{re.escape(name.capitalize())}(s?)\b", r"[Name]\1", text)


# 1) Vorgaben-Datei anonymisiert übernehmen
quelle_vorgaben = os.path.join(QUELLE, "Claude-Vorgaben-Simulation_elektronischer_Bauteile.txt")
if os.path.exists(quelle_vorgaben):
    with open(quelle_vorgaben, encoding="utf-8") as f:
        text = anonymisiere(f.read())
    with open(os.path.join(ZIEL, "Claude-Vorgaben-Simulation_elektronischer_Bauteile.txt"), "w", encoding="utf-8") as f:
        f.write(text)

# 2) Startseiten: index.html ist jetzt die englische Seite, index-de.html die deutsche
ersetze(os.path.join(ZIEL, "index.html"), [('href="index.html"', 'href="index-de.html"')])
ersetze(os.path.join(ZIEL, "index-de.html"), [('href="index-en.html"', 'href="index.html"')])

# 3) App-Seiten und Doku-Vorlagen: Verweise auf die Startseiten
for pfad in glob.glob(os.path.join(ZIEL, "app*", "index.html")):
    ersetze(pfad, [('href="../index-en.html"', 'href="../index.html"'), ('href="../index.html"', 'href="../index-de.html"')])
ersetze(os.path.join(ZIEL, "docs/vorlage/seite.html"), [('href="../../index.html"', 'href="../../index-de.html"')])
ersetze(os.path.join(ZIEL, "docs/vorlage/seite-en.html"), [('href="../../index-en.html"', 'href="../../index.html"')])

# 4) Doku-Quellen: persönliche Angaben entfernen (der Platzhalter-Pfad wird beim Build eingesetzt)
for pfad in glob.glob(os.path.join(ZIEL, "docs/quelle*", "*.html")) + [os.path.join(ZIEL, "docs/vorlage/seite.html")]:
    with open(pfad, encoding="utf-8") as f:
        s = f.read()
    neu = anonymisiere(s)
    if neu != s:
        with open(pfad, "w", encoding="utf-8") as f:
            f.write(neu)

# 5) start.sh: Standardsprache im Export ist Englisch (index.html)
ersetze(os.path.join(ZIEL, "start.sh"), [
    ('START="http://localhost:$PORT/index-en.html"', 'START="http://localhost:$PORT/"'),
    ('START="http://localhost:$PORT/"\n  echo "──', 'START="http://localhost:$PORT/index-de.html"\n  echo "──'),
    ('echo "   English:        http://localhost:$PORT/index-en.html"', 'echo "   English:        http://localhost:$PORT/"'),
    ('echo "   Deutsch:        http://localhost:$PORT/"', 'echo "   Deutsch:        http://localhost:$PORT/index-de.html"'),
    ('echo "   Startseite:     $START   (Auswahl Klassisch / Jung)"', 'echo "   Startseite:     $START   (Auswahl Klassisch / Jung)"'),
])
print("Export angepasst / export adjusted:", ZIEL)
