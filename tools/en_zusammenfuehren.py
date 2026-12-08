#!/usr/bin/env python3
"""Englische Texte neuer Bauteile aus Einzeldateien übernehmen.
Merges English texts of new components from separate snippet files.

  python3 tools/en_zusammenfuehren.py <ordner> <id> [<id> …]

Erwartet je Bauteil <ordner>/<id>-inhalt.js (Eintrag für app/sprache/en-inhalt.js) und optional
<ordner>/<id>-kurz.js (Zeilen 'deutsch': 'englisch', für app/sprache/en.js). Bereits vorhandene
Bauteile und Kurztexte werden übersprungen, damit nichts doppelt eingetragen wird.
"""
import os
import re
import sys

PROJEKT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INHALT = os.path.join(PROJEKT, "app", "sprache", "en-inhalt.js")
KURZ = os.path.join(PROJEKT, "app", "sprache", "en.js")


def anhaengen(pfad, block):
    with open(pfad, encoding="utf-8") as f:
        s = f.read().rstrip()
    assert s.endswith("});"), f"{pfad}: unerwartetes Dateiende"
    rumpf = s[:-3].rstrip()
    if not rumpf.endswith(","):
        rumpf += ","
    with open(pfad, "w", encoding="utf-8") as f:
        f.write(rumpf + "\n\n" + block.strip().rstrip(",") + ",\n});\n")


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        return 1
    ordner, ids = sys.argv[1], sys.argv[2:]
    with open(INHALT, encoding="utf-8") as f:
        inhalt = f.read()
    with open(KURZ, encoding="utf-8") as f:
        kurz = f.read()
    for bid in ids:
        pi = os.path.join(ordner, f"{bid}-inhalt.js")
        if re.search(rf"(^|\n)\s*{re.escape(bid)}\s*:\s*\{{", inhalt):
            print(f"{bid}: Inhalt schon vorhanden – übersprungen")
        elif os.path.exists(pi):
            with open(pi, encoding="utf-8") as f:
                anhaengen(INHALT, f.read())
            with open(INHALT, encoding="utf-8") as f:
                inhalt = f.read()
            print(f"{bid}: Inhalt übernommen")
        else:
            print(f"{bid}: KEINE Inhaltsdatei {pi}")
        pk = os.path.join(ordner, f"{bid}-kurz.js")
        if os.path.exists(pk):
            neu = []
            with open(pk, encoding="utf-8") as f:
                for zeile in f:
                    m = re.match(r"\s*('(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\")\s*:", zeile)
                    if not m:
                        continue
                    schluessel = m.group(1)
                    if schluessel in kurz or any(schluessel in z for z in neu):
                        continue
                    neu.append("  " + zeile.strip().rstrip(",") + ",")
            if neu:
                anhaengen(KURZ, "\n".join(neu))
                with open(KURZ, encoding="utf-8") as f:
                    kurz = f.read()
            print(f"{bid}: {len(neu)} Kurztexte übernommen")
    return 0


if __name__ == "__main__":
    sys.exit(main())
