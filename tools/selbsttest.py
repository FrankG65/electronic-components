#!/usr/bin/env python3
"""Automatischer Test / automatic test: Server starten, alle Seiten laden, App-Selbsttest im Browser
(beide Oberflächen, beide Sprachen), Vollständigkeit der Übersetzungen, PDFs.

Aufruf / usage:  python3 tools/selbsttest.py   (Exit-Code 0 = alles in Ordnung / all good)
Schreibt das Ergebnis nach docs/daten/testergebnis.json (wird in beide Dokus übernommen).
"""
import datetime
import glob
import html
import json
import os
import re
import subprocess
import sys
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import PROJEKT, server, chrome, browser_ergebnisse, browser_ergebnisse_leeren, bauteil_ids, version as projekt_version  # noqa: E402
import browser as browser_modul  # noqa: E402

SEITEN = ["/index.html", "/index-en.html", "/app/index.html", "/app/style.css", "/app/core.js",
          "/app/sprache/en.js", "/app/sprache/en-inhalt.js",
          "/app-en/index.html", "/app-jung/index.html", "/app-jung/style.css", "/app-jung/konfig.js", "/app-jung-en/index.html",
          "/docs/site/index.html", "/docs/site-en/index.html"]
VERSIONEN = [("klassisch", "de", "/app/index.html"), ("jung", "de", "/app-jung/index.html"),
             ("klassisch", "en", "/app-en/index.html"), ("jung", "en", "/app-jung-en/index.html")]
NAME_EN = {"klassisch": "classic", "jung": "young"}
PDFS = ["docs/Dokumentation_Simulation_elektronischer_Bauteile.pdf", "docs/Documentation_Simulation_of_Electronic_Components.pdf"]


def main():
    fehler, pruefungen = [], []

    def pruefe(ok, de, en, meldung=None):
        pruefungen.append({"pruefung": de, "pruefung_en": en, "ok": bool(ok)})
        if not ok:
            fehler.append(meldung or de)

    with server() as basis:
        # 1) Seiten und Skripte per HTTP abrufbar?
        index = open(os.path.join(PROJEKT, "app/index.html"), encoding="utf-8").read()
        skripte = ["/app/" + s for s in re.findall(r'src="(bauteile/[^"]+)"', index)]
        for pfad in SEITEN + skripte:
            try:
                with urllib.request.urlopen(basis + urllib.request.quote(pfad), timeout=10) as r:
                    ok = r.status == 200
            except Exception:  # noqa: BLE001
                ok = False
            pruefe(ok, f"HTTP 200 für {pfad}", f"HTTP 200 for {pfad}", f"Nicht abrufbar: {pfad}")

        # 2) Selbsttest im echten Browser: 2 Oberflächen × 2 Sprachen (alle Bauteile, alle Regler Min/Max, Maus-Hilfe,
        #    in Englisch zusätzlich: kein Text ohne englische Entsprechung)
        anzahl = 0
        for version, sprache, seite in VERSIONEN:
            dom = chrome("--virtual-time-budget=20000", "--dump-dom", basis + seite + "?test=1")
            m = re.search(r'<pre id="testergebnis">(.*?)</pre>', dom, re.S)
            vde = f"Version „{version}“ ({sprache})"
            ven = f"{NAME_EN[version].capitalize()} edition ({sprache})"
            if not m:
                pruefe(False, f"{vde}: Selbsttest", f"{ven}: self-test", f"{vde}: Selbsttest lieferte kein Ergebnis")
                continue
            erg = json.loads(html.unescape(m.group(1)))
            pruefe(erg.get("version") == version and erg.get("sprache") == sprache,
                   f"{vde}: richtige Oberfläche und Sprache geladen", f"{ven}: correct interface and language loaded")
            anzahl = max(anzahl, len(erg["bauteile"]))
            for b in erg["bauteile"]:
                pruefe(b["ok"], f"{vde}, Bauteil „{b['id']}“: {b['sims']} Animation(en), {b['abschnitte']} Abschnitte, alle Regler Min/Max, {b.get('hilfen', 0)} Teile mit Maus-Hilfe",
                       f"{ven}, component “{b['id']}”: {b['sims']} animation(s), {b['abschnitte']} sections, all controls min/max, {b.get('hilfen', 0)} parts with mouse help",
                       f"{vde}/{b['id']}: " + "; ".join(b["meldungen"])[:600])
            if sprache == "en":
                fehlend = erg.get("fehlende_uebersetzungen", [])
                pruefe(not fehlend, f"{vde}: jeder angezeigte Text hat eine englische Entsprechung", f"{ven}: every displayed text has an English translation",
                       f"{vde}: fehlende Übersetzungen: " + " | ".join(fehlend)[:800])

        # 3) Startseiten
        for pfad, ziele, sp in [("/", ('href="app/index.html"', 'href="app-jung/index.html"', 'href="docs/site/index.html"', 'href="index-en.html"'), "de"),
                                ("/index-en.html", ('href="app-en/index.html"', 'href="app-jung-en/index.html"', 'href="docs/site-en/index.html"', 'href="index.html"'), "en")]:
            with urllib.request.urlopen(basis + pfad, timeout=10) as r:
                start = r.read().decode("utf-8")
            pruefe(all(z in start for z in ziele), f"Startseite ({sp}): beide Versionen, Doku und Sprachumschalter verlinkt",
                   f"Start page ({sp}): both editions, docs and language switch linked")
        sh = open(os.path.join(PROJEKT, "start.sh"), encoding="utf-8").read()
        pruefe('xdg-open "$START"' in sh and 'START="http://localhost:$PORT/"' in sh and 'START="http://localhost:$PORT/index-en.html"' in sh,
               "start.sh öffnet die Startseite mit der Versionsauswahl (deutsch bzw. englisch)", "start.sh opens the start page with the edition chooser (German or English)")

        # 4) Export der Inhalte für beide Dokus
        for sp, seite in [("de", "/app/index.html"), ("en", "/app-en/index.html")]:
            dom = chrome("--virtual-time-budget=5000", "--dump-dom", basis + seite + "?export=1")
            pruefe("EXPORT-START" in dom and "bauteil-export" in dom, f"Inhaltsexport der App für die Doku ({sp})", f"Content export of the app for the docs ({sp})")

        # 4a) Browser-Test: dieselbe Testseite in jedem installierten Browser ausführen
        browser_bericht = []
        for b in browser_modul.gefunden():
            browser_ergebnisse_leeren()
            p = browser_modul.starte(b, basis + "/test.html?melde=1")
            gekommen = browser_modul.warte_auf(lambda: bool(browser_ergebnisse()), 180)
            browser_modul.beende(p)
            bericht_b = browser_ergebnisse()[-1] if gekommen else None
            ok = bool(bericht_b and bericht_b.get("ok"))
            grund = None
            if not ok:
                if not bericht_b:
                    grund = "keine Rückmeldung von der Testseite (Zeitüberschreitung)"
                else:
                    schlecht = [f["name"] + ": " + (f.get("fehler") or "Fehler") for f in bericht_b.get("fassungen", []) if not f.get("ok")]
                    schlecht += [d["name"] + " (" + str(d.get("breite")) + " px): " + "; ".join(d.get("probleme", []))
                                 for d in bericht_b.get("darstellung", []) if not d.get("ok")]
                    grund = " | ".join(schlecht)[:500] or "unbekannt"
            browser_bericht.append({"name": b[1], "engine": b[3], "version": browser_modul.version(b[2]),
                                    "gemeldet": (bericht_b or {}).get("browser", ""), "ok": ok, "fehler": grund})
            pruefe(ok, f"Browser-Test in {b[1]} ({b[3]}): alle vier Fassungen",
                   f"Browser test in {b[1]} ({b[3]}): all four editions", f"{b[1]}: {grund}")
        with open(os.path.join(PROJEKT, "docs/daten/browsertest.json"), "w", encoding="utf-8") as f:
            json.dump({"zeit": datetime.datetime.now().astimezone().isoformat(timespec="seconds"),
                       "browser": browser_bericht}, f, ensure_ascii=False, indent=1)

    # 4b) Icons vorhanden und in allen Seiten verlinkt
    fehlend_icons = [n for n in ("favicon.svg", "favicon.ico", "icon-16.png", "icon-32.png", "icon-180.png",
                                 "icon-192.png", "icon-512.png", "icon-maskable-512.png", "icon-jung-32.png")
                     if not os.path.exists(os.path.join(PROJEKT, "assets", "icon", n))]
    pruefe(not fehlend_icons, f"Icons vorhanden ({9 - len(fehlend_icons)}/9)", f"Icons present ({9 - len(fehlend_icons)}/9)",
           f"Icons fehlen: {fehlend_icons}")
    ohne = [p for p in ("index.html", "index-en.html", "app/index.html", "app-en/index.html", "app-jung/index.html",
                        "app-jung-en/index.html", "docs/vorlage/seite.html", "docs/vorlage/seite-en.html")
            if 'rel="icon"' not in open(os.path.join(PROJEKT, p), encoding="utf-8").read()]
    pruefe(not ohne, "Alle Seiten binden das Icon ein", "All pages reference the icon", f"Ohne Icon: {ohne}")
    pruefe(os.path.exists(os.path.join(PROJEKT, "site.webmanifest")), "site.webmanifest vorhanden", "site.webmanifest present")
    # Sichtprüfung der Symbole: kein Bild darf leer oder halb gerendert sein
    try:
        from PIL import Image
        leer = []
        for datei in sorted(glob.glob(os.path.join(PROJEKT, "assets", "icon", "*.png"))):
            im = Image.open(datei).convert("RGBA")
            w, h = im.size
            viertel = [(0, 0, w // 2, h // 2), (w // 2, 0, w, h // 2), (0, h // 2, w // 2, h), (w // 2, h // 2, w, h)]
            farben = [len(im.crop(v).getcolors(1 << 20) or []) for v in viertel]
            if min(farben) < (2 if w <= 16 else 3):
                leer.append(f"{os.path.basename(datei)} {farben}")
        pruefe(not leer, "Alle Symbole zeigen in jedem Viertel Inhalt", "All icons have content in every quadrant",
               f"Unvollständige Symbole: {leer}")
    except ImportError:
        pass
    vorlage = os.path.join(PROJEKT, "assets", "bauteil-simulator.desktop.vorlage")
    ok = os.path.exists(vorlage) and "@PFAD@" in open(vorlage, encoding="utf-8").read() and os.path.expanduser("~") not in open(vorlage, encoding="utf-8").read()
    pruefe(ok, "Desktop-Starter-Vorlage ohne persönlichen Pfad", "Desktop launcher template without a personal path")

    # 5) Vollständigkeit der englischen Doku-Quellen
    de = sorted(os.path.basename(p) for p in glob.glob(os.path.join(PROJEKT, "docs/quelle/[0-9][0-9]*_*.html")))
    en = sorted(os.path.basename(p) for p in glob.glob(os.path.join(PROJEKT, "docs/quelle-en/[0-9][0-9]*_*.html")))
    pruefe(de == en, "Jedes deutsche Doku-Kapitel hat ein englisches Gegenstück", "Every German documentation chapter has an English counterpart",
           f"Kapitel ohne Gegenstück: {sorted(set(de) ^ set(en))}")
    g = json.load(open(os.path.join(PROJEKT, "docs/daten/glossar.json"), encoding="utf-8"))
    ohne = [e["begriff"] for e in g if not e.get("begriff_en") or not e.get("erklaerung_en")]
    pruefe(not ohne, f"Glossar: alle {len(g)} Einträge zweisprachig", f"Glossary: all {len(g)} entries bilingual", f"Glossar ohne Englisch: {ohne}")
    z = json.load(open(os.path.join(PROJEKT, "docs/daten/zeitprotokoll.json"), encoding="utf-8"))
    ohne = [a["nr"] for a in z["aufgaben"] if not a.get("aufgabe_en") or not a.get("details_en")]
    pruefe(not ohne, "Zeitprotokoll: alle Aufgaben zweisprachig", "Time log: all tasks bilingual", f"Zeitprotokoll ohne Englisch: {ohne}")

    # 5b) Genannte Bauteilzahl stimmt mit der Liste in app/laden.js überein
    soll = len(bauteil_ids())
    falsch = []
    for datei in ("index.html", "index-en.html", "README.md", "docs/site/index.html", "docs/site-en/index.html"):
        pfad = os.path.join(PROJEKT, datei)
        if not os.path.exists(pfad):
            continue
        text = re.sub(r"<!--.*?-->", "", open(pfad, encoding="utf-8").read(), flags=re.S)
        # Das Änderungsprotokoll zitiert alte Commit-Nachrichten – deren Zahlen sind Geschichte, kein Stand
        text = re.sub(r"<tr><td><code>[0-9a-f]{7,}</code></td>.*?</tr>", "", text, flags=re.S)
        gefunden = [int(n) for n in re.findall(r"(\d+)\s*(?:</[^>]+>\s*)?(?:Bauteile|components)\b", text)]
        abweichend = sorted({n for n in gefunden if n != soll})
        if not gefunden or abweichend:
            falsch.append(f"{datei}: {abweichend or 'keine Zahl gefunden'}")
    pruefe(not falsch, f"Genannte Bauteilzahl stimmt überall mit der Liste überein ({soll})",
           f"The stated number of components matches the list everywhere ({soll})",
           f"Abweichende Angaben (richtig wären {soll}): {falsch}")

    # 5c) Versionsnummer aus VERSION auf allen Seiten, die sie zeigen sollen
    nummer = projekt_version()[0]
    falsch = []
    for datei in ("index.html", "index-en.html", "index-de.html", "README.md", "test.html", "app/index.html", "app-en/index.html",
                  "app-jung/index.html", "app-jung-en/index.html", "docs/site/index.html", "docs/site-en/index.html"):
        pfad = os.path.join(PROJEKT, datei)
        if not os.path.exists(pfad):
            if datei != "index-de.html" and datei != "index-en.html":
                falsch.append(f"{datei}: fehlt")
            continue
        text = re.sub(r"<!--.*?-->", "", open(pfad, encoding="utf-8").read(), flags=re.S)
        gefunden = set(re.findall(r"(?:\bVersion|\bv)\s*(\d+\.\d+\.\d+)", text))
        if gefunden != {nummer}:
            falsch.append(f"{datei}: {sorted(gefunden) or 'keine Versionsangabe'}")
    for pdf in PDFS:
        pfad = os.path.join(PROJEKT, pdf)
        if os.path.exists(pfad):
            erste = subprocess.run(["pdftotext", "-l", "1", pfad, "-"], capture_output=True, text=True).stdout
            if nummer not in erste:
                falsch.append(f"{pdf}: Titelseite ohne Version {nummer}")
    pruefe(not falsch, f"Versionsnummer {nummer} (aus VERSION) auf allen Startseiten, Apps, Doku, PDFs, README und Browser-Test",
           f"Version number {nummer} (from VERSION) on all start pages, apps, documentation, PDFs, README and browser test",
           f"Fehlende oder abweichende Versionsangaben: {falsch}")

    # 6) PDFs gültig (werden vom Doku-Build erzeugt)
    for pdf in PDFS:
        pfad = os.path.join(PROJEKT, pdf)
        if os.path.exists(pfad):
            with open(pfad, "rb") as f:
                ok = f.read(5) == b"%PDF-" and os.path.getsize(pfad) > 20000
            pruefe(ok, f"PDF vorhanden und gültig: {os.path.basename(pdf)}", f"PDF exists and is valid: {os.path.basename(pdf)}")

    bericht = {"zeit": datetime.datetime.now().astimezone().isoformat(timespec="seconds"), "ok": not fehler,
               "anzahl_bauteile": anzahl, "pruefungen": pruefungen, "fehler": fehler}
    with open(os.path.join(PROJEKT, "docs/daten/testergebnis.json"), "w", encoding="utf-8") as f:
        json.dump(bericht, f, ensure_ascii=False, indent=1)
    for p in pruefungen:
        print(("  OK   " if p["ok"] else "  FEHLER ") + p["pruefung"])
    for f in fehler:
        print("FEHLER:", f)
    print("Ergebnis:", "ALLE TESTS BESTANDEN" if not fehler else f"{len(fehler)} Fehler")
    return 0 if not fehler else 1


if __name__ == "__main__":
    sys.exit(main())
