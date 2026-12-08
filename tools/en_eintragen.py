#!/usr/bin/env python3
"""Englische Texte einfügen (Hilfswerkzeug beim Anlegen neuer Bauteile).
Helper for adding English texts when creating new components.

  python3 tools/en_eintragen.py inhalt <datei.js>   – Block vor dem Abschluss von en-inhalt.js einfügen
  python3 tools/en_eintragen.py kurz <datei.js>     – Block vor dem Abschluss von en.js einfügen

Die übergebene Datei enthält nur die neuen Einträge (ohne umgebende Klammern).
"""
import os
import sys

ZIEL = {"inhalt": "app/sprache/en-inhalt.js", "kurz": "app/sprache/en.js"}
PROJEKT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    if len(sys.argv) != 3 or sys.argv[1] not in ZIEL:
        print(__doc__)
        return 1
    pfad = os.path.join(PROJEKT, ZIEL[sys.argv[1]])
    with open(pfad, encoding="utf-8") as f:
        s = f.read().rstrip()
    assert s.endswith("});"), f"{pfad}: unerwartetes Dateiende"
    rumpf = s[:-3].rstrip()
    if not rumpf.endswith(","):
        rumpf += ","
    with open(sys.argv[2], encoding="utf-8") as f:
        neu = f.read().strip().rstrip(",")
    with open(pfad, "w", encoding="utf-8") as f:
        f.write(rumpf + "\n\n" + neu + ",\n});\n")
    print("eingefügt in", pfad)
    return 0


if __name__ == "__main__":
    sys.exit(main())
