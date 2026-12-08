#!/usr/bin/env python3
"""Trägt die Bauteilzahl und die Zahl der Animationen in die Startseiten und die README ein.
Writes the number of components and animations into the start pages and the README.

Die Zahlen stehen nirgends von Hand: Sie kommen aus app/laden.js (Bauteile je Gruppe)
und aus dem Inhaltsexport der App (Animationen). Zwischen den Markierungen
<!--ZAHLEN:...--> und <!--/ZAHLEN--> wird der Text neu geschrieben.

Aufruf / usage:  python3 tools/zahlen_aktualisieren.py --animationen 48
                 (ohne --animationen bleibt die bisherige Zahl stehen)
"""
import argparse
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import PROJEKT, gruppen, bauteil_ids, version  # noqa: E402


def ersetze(pfad, name, text):
    """Schreibt text zwischen <!--ZAHLEN:name--> und <!--/ZAHLEN-->; liefert True, wenn sich etwas geändert hat.
    Fehlende Dateien werden übergangen: Im GitHub-Export heißen die Startseiten anders."""
    if not os.path.exists(pfad):
        return False
    with open(pfad, encoding="utf-8") as f:
        alt = f.read()
    muster = re.compile(r"(<!--ZAHLEN:" + name + r"-->).*?(<!--/ZAHLEN-->)", re.S)
    if not muster.search(alt):
        raise SystemExit(f"Markierung <!--ZAHLEN:{name}--> fehlt in {os.path.relpath(pfad, PROJEKT)}")
    neu = muster.sub(lambda m: m.group(1) + text + m.group(2), alt)
    if neu != alt:
        with open(pfad, "w", encoding="utf-8") as f:
            f.write(neu)
    return neu != alt


def alte_animationszahl():
    """Liest die zuletzt eingetragene Animationszahl aus der README, damit sie ohne Angabe erhalten bleibt."""
    with open(os.path.join(PROJEKT, "README.md"), encoding="utf-8") as f:
        m = re.search(r"<!--ZAHLEN:animationen-->(\d+)", f.read())
    return int(m.group(1)) if m else 0


VERSION_SEITEN = ["index.html", "index-en.html", "index-de.html", "README.md", "test.html",
                  "app/index.html", "app-en/index.html", "app-jung/index.html", "app-jung-en/index.html"]


def main_mit(animationen=None):
    nummer, _, datum_de, datum_en = version()
    n = len(bauteil_ids())
    anim = animationen or alte_animationszahl()
    gefuellt = [g for g in gruppen() if g[3]]
    liste_de = ", ".join(f"{g[1]} ({len(g[3])})" for g in gefuellt)
    liste_en = ", ".join(f"{g[2]} ({len(g[3])})" for g in gefuellt)
    geaendert = []
    for pfad, name, text in [
        (os.path.join(PROJEKT, "index.html"), "bauteile", str(n)),
        (os.path.join(PROJEKT, "index.html"), "animationen", str(anim)),
        (os.path.join(PROJEKT, "index-en.html"), "bauteile", str(n)),
        (os.path.join(PROJEKT, "index-en.html"), "animationen", str(anim)),
        # Im Export heißt die deutsche Startseite index-de.html (englisch ist dort index.html)
        (os.path.join(PROJEKT, "index-de.html"), "bauteile", str(n)),
        (os.path.join(PROJEKT, "index-de.html"), "animationen", str(anim)),
        (os.path.join(PROJEKT, "README.md"), "bauteile", str(n)),
        (os.path.join(PROJEKT, "README.md"), "animationen", str(anim)),
        (os.path.join(PROJEKT, "README.md"), "gruppen", liste_en),
        # Versionsnummer und -datum aus der Datei VERSION
        *[(os.path.join(PROJEKT, f), "version", nummer) for f in VERSION_SEITEN],
        (os.path.join(PROJEKT, "index.html"), "datum_de" if os.path.exists(os.path.join(PROJEKT, "index-en.html")) else "datum_en",
         datum_de if os.path.exists(os.path.join(PROJEKT, "index-en.html")) else datum_en),
        (os.path.join(PROJEKT, "index-en.html"), "datum_en", datum_en),
        (os.path.join(PROJEKT, "index-de.html"), "datum_de", datum_de),
        (os.path.join(PROJEKT, "README.md"), "datum_en", datum_en),
        (os.path.join(PROJEKT, "test.html"), "datum_de", datum_de),
    ]:
        if ersetze(pfad, name, text):
            geaendert.append(f"{os.path.basename(pfad)}:{name}")
    print(f"Version {nummer} ({datum_de}) – Zahlen: {n} Bauteile, {anim} Animationen, {len(gefuellt)} Gruppen ({liste_de})")
    print("geändert / changed:", ", ".join(geaendert) if geaendert else "nichts / nothing")
    return 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--animationen", type=int, help="Zahl der interaktiven Animationen (aus dem Doku-Build)")
    return main_mit(ap.parse_args().animationen)


if __name__ == "__main__":
    sys.exit(main())
