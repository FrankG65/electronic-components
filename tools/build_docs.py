#!/usr/bin/env python3
"""Baut die Dokumentation in Deutsch und Englisch: je eine lokale Website und ein PDF aus gemeinsamer Quelle.
Builds the documentation in German and English: one local website and one PDF each, from a shared source.

Quelle / source:
  docs/quelle/NN_*.html, docs/quelle-en/NN_*.html  – Kapitel / chapters (HTML fragments, same file names)
  docs/daten/*.json                                 – Zeitprotokoll, Glossar, Testergebnis (zweisprachig / bilingual)
  docs/vorlage/                                     – Seitenvorlagen und CSS / page templates and CSS
  App-Export                                        – Bauteil-Inhalte direkt aus app/ bzw. app-en/ (immer aktuell)
Platzhalter / placeholders: <!--GENERIERT:vorgaben|bauteile|tests|zeitprotokoll|aenderungen|glossar-->

Aufruf / usage:  python3 tools/build_docs.py [--ohne-bilder] [--ohne-pdf] [--sprache de|en]
"""
import argparse
import datetime
import getpass
import glob
import html
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import PROJEKT, server, chrome, gruppen, version  # noqa: E402
VERSION = version()
from token_report import auswerten, erhalten  # noqa: E402
import zahlen_aktualisieren  # noqa: E402

DOCS = os.path.join(PROJEKT, "docs")
VORGABEN = os.path.join(PROJEKT, "Claude-Vorgaben-Simulation_elektronischer_Bauteile.txt")
# Pfad, der in den cd-Befehlen der deutschen Doku steht. Standard: der echte Projektordner.
# Für die Veröffentlichung (GitHub-Export) wird mit --projektpfad ein neutraler Platzhalter gesetzt.
PROJEKTPFAD = PROJEKT

SPRACHEN = {
    "de": dict(quelle="quelle", site="site", pdf="Dokumentation_Simulation_elektronischer_Bauteile.pdf", vorlage="seite.html",
               titel="Simulation elektronischer Bauteile", app="/app/index.html", jung="/app-jung/index.html"),
    "en": dict(quelle="quelle-en", site="site-en", pdf="Documentation_Simulation_of_Electronic_Components.pdf", vorlage="seite-en.html",
               titel="Simulation of Electronic Components", app="/app-en/index.html", jung="/app-jung-en/index.html"),
}
FELDER = ("input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens", "output_tokens")


def lies(pfad):
    with open(pfad, encoding="utf-8") as f:
        return f.read()


def lies_json(name, standard):
    pfad = os.path.join(DOCS, "daten", name)
    return json.load(open(pfad, encoding="utf-8")) if os.path.exists(pfad) else standard


def datum(iso, sp):
    try:
        d = datetime.datetime.fromisoformat(iso)
    except ValueError:
        return iso
    return d.strftime("%d.%m.%Y %H:%M") if sp == "de" else d.strftime("%d %b %Y, %H:%M")


def zahl(n, sp):
    return f"{n:,}".replace(",", "." if sp == "de" else ",")


def T(sp, de, en):
    return de if sp == "de" else en


# ---------- generierte Kapitelteile ----------

def anonym(text):
    """Persönliche Angaben im zitierten Vorgabentext ersetzen (Pfad, Vorname)."""
    name = getpass.getuser()
    text = text.replace(PROJEKT, PROJEKTPFAD)
    return re.sub(rf"\b{re.escape(name.capitalize())}(s?)\b", r"[Name]\1", text)


def gen_vorgaben(sp):
    text = lies(VORGABEN).strip() if os.path.exists(VORGABEN) else "(Datei mit den Vorgaben nicht gefunden)"
    if sp == "de":
        hinweis = ''
        if PROJEKTPFAD != PROJEKT:
            text = anonym(text)
            hinweis = ' Der lokale Ordnerpfad ist durch <code>' + html.escape(PROJEKTPFAD) + '</code>, der Vorname durch <code>[Name]</code> ersetzt.'
        return ('<p>Wörtlicher Inhalt der Datei <code>Claude-Vorgaben-Simulation_elektronischer_Bauteile.txt</code> '
                '(wird bei jedem Doku-Build neu eingelesen).' + hinweis + '</p>'
                f'<pre class="vorgaben">{html.escape(text)}</pre>')
    # Englische (zur Veröffentlichung gedachte) Fassung: persönlicher Pfad wird durch einen Platzhalter ersetzt
    text = text.replace(PROJEKT, "<project folder>").replace(PROJEKTPFAD, "<project folder>")
    text = anonym(text)
    return ('<p>Verbatim original text (German) of the requirements file, re-read on every documentation build. '
            'The local folder path has been replaced by <code>&lt;project folder&gt;</code> and the owner’s first name by <code>[Name]</code>:</p>'
            f'<pre class="vorgaben" lang="de">{html.escape(text)}</pre>')


def bildschirmfotos(basis, sp, mit_bildern):
    s = SPRACHEN[sp]
    bilder = os.path.join(DOCS, s["site"], "bilder")
    os.makedirs(bilder, exist_ok=True)
    for name, url, groesse in [("jung-start", s["jung"] + "?x=1", "1300,1000"),
                                ("jung-relais-hilfe", s["jung"] + "?bild=1&vorlauf=150&hilfe=3#relais", "1300,1000"),
                                ("klassisch-led-hilfe", s["app"] + "?bild=1&vorlauf=150&hilfe=2#led", "1240,860")]:
        bild = os.path.join(bilder, name + ".png")
        if mit_bildern or not os.path.exists(bild):
            chrome(f"--window-size={groesse}", "--force-device-scale-factor=1.5", "--virtual-time-budget=4000", f"--screenshot={bild}", basis + url)


def gen_bauteile(basis, sp, mit_bildern):
    s = SPRACHEN[sp]
    dom = chrome("--virtual-time-budget=6000", "--dump-dom", basis + s["app"] + "?export=1")
    m = re.search(r"<!--EXPORT-START-->(.*)<!--EXPORT-ENDE-->", dom, re.S)
    if not m:
        raise SystemExit(f"Export der Bauteile aus der App fehlgeschlagen ({sp}).")
    inhalt = m.group(1)
    ids = re.findall(r'class="bauteil-export" data-id="([^"]+)"', inhalt)
    # Zahl der Animationen aus denselben Export-Daten, damit keine Zahl von Hand gepflegt werden muss
    sims = sum(int(n) for n in re.findall(r'class="bauteil-export" data-id="[^"]+" data-sims="(\d+)"', inhalt))
    bilder = os.path.join(DOCS, s["site"], "bilder")
    os.makedirs(bilder, exist_ok=True)
    unterschrift = T(sp, "Bildschirmfoto der Animation (Startzustand)", "Screenshot of the animation (initial state)")
    for bid in ids:
        bild = os.path.join(bilder, bid + ".png")
        if mit_bildern or not os.path.exists(bild):
            chrome("--window-size=1240,860", "--force-device-scale-factor=1.5", "--virtual-time-budget=4000",
                   f"--screenshot={bild}", f"{basis}{s['app']}?bild=1&vorlauf=150#{bid}")   # Vorlauf: Zeitdiagramme sind sonst leer
        if os.path.exists(bild):
            inhalt = re.sub(rf'(<h3 id="bt-{bid}">.*?</h3>)',
                            lambda m: m.group(1) + f'<figure class="bildschirm"><img src="bilder/{bid}.png" alt="{bid}" loading="lazy">'
                            f'<figcaption>{unterschrift}</figcaption></figure>', inhalt, count=1, flags=re.S)
    liste = "".join(f'<li><a href="#bt-{b}">{n}</a></li>' for b, n in re.findall(r'<h3 id="bt-([^"]+)">(.*?)</h3>', inhalt))
    einl = T(sp, f'<p>Die App enthält derzeit <b>{len(ids)} Bauteile</b>. Der folgende Text wird bei jedem Doku-Build direkt aus dem Programm '
                 f'(<code>app/bauteile/*.js</code>) übernommen und ist deshalb immer auf dem Stand des Programms.</p>',
             f'<p>The app currently contains <b>{len(ids)} components</b>. The following text is taken directly from the program '
             f'(<code>app/bauteile/*.js</code> with the English texts from <code>app/sprache/</code>) on every documentation build, so it always matches the program.</p>')
    return einl + f'<ul class="spalten">{liste}</ul>' + inhalt, len(ids), sims


def gen_bauteilliste(bauteile_html, sp):
    """Alle Bauteile nach Gruppen – aus dem App-Export, damit die Liste nie veraltet."""
    namen = dict(re.findall(r'<h3 id="bt-([^"]+)">(.*?)</h3>', bauteile_html))
    zeilen = []
    for _gid, name_de, name_en, ids in gruppen():
        vorhanden = [namen[i] for i in ids if i in namen]
        if vorhanden:
            zeilen.append(f"<b>{name_de if sp == 'de' else name_en} ({len(vorhanden)}):</b> " + ", ".join(vorhanden))
    return "<br>".join(zeilen)


def gen_zeichnungen(sp):
    """Protokoll der Zeichnungsrevision (docs/daten/zeichnungspruefung.json) als Tabelle."""
    daten = lies_json("zeichnungspruefung.json", None)
    if not daten:
        return T(sp, "<p><i>Noch keine Zeichnungsrevision protokolliert.</i></p>", "<p><i>No drawing review recorded yet.</i></p>")
    eintraege = daten.get("befunde", [])
    behoben = sum(1 for e in eintraege if e.get("behoben"))
    kopf = T(sp, "<tr><th>Bauteil</th><th>Ansicht</th><th>Befund</th><th>Behoben</th></tr>",
             "<tr><th>Component</th><th>View</th><th>Finding</th><th>Fixed</th></tr>")
    zeilen = "".join(
        f'<tr><td>{html.escape(e.get("bauteil", ""))}</td><td>{html.escape(e.get("ansicht", ""))}</td>'
        f'<td>{html.escape(e.get("befund_en") if sp == "en" and e.get("befund_en") else e.get("befund", ""))}</td>'
        f'<td>{T(sp, "ja", "yes") if e.get("behoben") else T(sp, "offen", "open")}</td></tr>' for e in eintraege)
    einl = T(sp, f'<p>Stand {datum(daten.get("stand", ""), sp)}: <b>{daten.get("bilder", 0)} Bilder</b> von '
                 f'<b>{daten.get("bauteile", 0)} Bauteilen</b> einzeln gerendert und angesehen; '
                 f'<b>{len(eintraege)} Befunde</b>, davon {behoben} behoben.</p>',
             f'<p>As of {datum(daten.get("stand", ""), sp)}: <b>{daten.get("bilder", 0)} pictures</b> of '
             f'<b>{daten.get("bauteile", 0)} components</b> rendered and looked at one by one; '
             f'<b>{len(eintraege)} findings</b>, {behoben} of them fixed.</p>')
    if not eintraege:
        return einl
    return einl + f"<table>{kopf}{zeilen}</table>"


def gen_tests(sp):
    t = lies_json("testergebnis.json", None)
    if not t:
        return T(sp, "<p><i>Noch kein Testlauf vorhanden.</i></p>", "<p><i>No test run yet.</i></p>")
    feld = "pruefung" if sp == "de" else "pruefung_en"
    zeilen = "".join(f'<tr><td>{"✅" if p["ok"] else "❌"}</td><td>{html.escape(p.get(feld) or p["pruefung"])}</td></tr>' for p in t["pruefungen"])
    status = T(sp, "Alle Prüfungen bestanden", "All checks passed") if t["ok"] else T(sp, f'{len(t["fehler"])} Fehler', f'{len(t["fehler"])} errors')
    fehler = "".join(f"<li>{html.escape(f)}</li>" for f in t["fehler"])
    return (f'<p class="status {"gruen" if t["ok"] else "rot"}">{T(sp, "Letzter Testlauf", "Last test run")}: {datum(t["zeit"], sp)} – <b>{status}</b> '
            f'({len(t["pruefungen"])} {T(sp, "Prüfungen", "checks")})</p>'
            f'<table><tr><th></th><th>{T(sp, "Prüfung", "Check")}</th></tr>{zeilen}</table>' + (f"<ul>{fehler}</ul>" if fehler else ""))


def gen_zeitprotokoll(sp):
    z = lies_json("zeitprotokoll.json", {"aufgaben": []})
    tok = erhalten(auswerten(z["aufgaben"]), os.path.join(DOCS, "daten", "tokens.json"))
    with open(os.path.join(DOCS, "daten", "tokens.json"), "w", encoding="utf-8") as f:
        json.dump(tok, f, ensure_ascii=False, indent=1)
    jetzt = datetime.datetime.now().astimezone()
    zeilen, summe_min = [], 0
    summe = {k: 0 for k in FELDER + ("summe",)}
    for a in z["aufgaben"]:
        start = datetime.datetime.fromisoformat(a["start"])
        ende = datetime.datetime.fromisoformat(a["ende"]) if a.get("ende") else jetzt
        minuten = max(1, round((ende - start).total_seconds() / 60))
        bis = ende.strftime("%H:%M") + ("" if a.get("ende") else T(sp, " (läuft)", " (running)"))
        titel = a["aufgabe"] if sp == "de" else a.get("aufgabe_en", a["aufgabe"])
        details = a.get("details", "") if sp == "de" else a.get("details_en", a.get("details", ""))
        tag = start.strftime("%d.%m.%Y") if sp == "de" else start.strftime("%d %b %Y")
        kopf = (f'<td>{a["nr"]}</td><td><b>{html.escape(titel)}</b><br><span class="klein">{html.escape(details)}</span></td>'
                f'<td>{tag}<br>{start.strftime("%H:%M")}–{bis}</td>')
        if a.get("schaetzung"):
            zeilen.append(f'<tr class="schaetzung">{kopf}<td class="zahl">–</td><td class="zahl" colspan="4">{T(sp, "Schätzung", "Estimate")}</td>'
                          f'<td class="zahl">≈ {zahl(a.get("tokens", 0), sp)}</td></tr>')
            summe["summe"] += a.get("tokens", 0)
            continue
        summe_min += minuten
        s = tok["je_aufgabe"].get(str(a["nr"]), {})
        for k in summe:
            summe[k] += s.get(k, 0)
        zeilen.append(f"<tr>{kopf}<td class=\"zahl\">{minuten} min</td>" + "".join(f'<td class="zahl">{zahl(s.get(k, 0), sp)}</td>' for k in FELDER)
                      + f'<td class="zahl"><b>{zahl(s.get("summe", 0), sp)}</b></td></tr>')
    rest = tok["nicht_zugeordnet"]
    if rest["summe"]:
        zeilen.append(f'<tr><td></td><td>{T(sp, "Nicht zugeordnet (außerhalb der Zeiträume)", "Not assigned (outside the time ranges)")}</td><td></td><td></td>'
                      + "".join(f'<td class="zahl">{zahl(rest[k], sp)}</td>' for k in FELDER) + f'<td class="zahl"><b>{zahl(rest["summe"], sp)}</b></td></tr>')
        for k in summe:
            summe[k] += rest.get(k, 0)
    spalten = T(sp, ["Nr.", "Aufgabe", "Zeitraum", "Dauer", "Eingabe", "Cache schreiben", "Cache lesen", "Ausgabe", "Summe"],
                ["No.", "Task", "Time", "Duration", "Input", "Cache write", "Cache read", "Output", "Total"])
    kopfzeile = "<tr>" + "".join(f"<th>{x}</th>" for x in spalten) + "</tr>"
    fuss = (f'<tr class="summe"><td></td><td>{spalten[-1]}</td><td></td><td class="zahl">{summe_min} min</td>'
            + "".join(f'<td class="zahl">{zahl(summe[k], sp)}</td>' for k in FELDER) + f'<td class="zahl">{zahl(summe["summe"], sp)}</td></tr>')
    quelle = "~/.claude/projects/&lt;" + T(sp, "Projektordner", "project folder") + "&gt;/**/*.jsonl"
    erkl = T(sp,
             f'<b>Herkunft der Tokenwerte:</b> exakte Werte aus den lokalen Claude-Code-Sitzungsprotokollen (<code>{quelle}</code>), ausgewertet von '
             f'<code>tools/token_report.py</code> beim Doku-Build am {datum(tok["erzeugt"], sp)} – {zahl(tok["antworten_gesamt"], sp)} Modellantworten. '
             'Aus den Protokollen werden ausschließlich Tokenzahlen und Zeitstempel gelesen. <b>Eingabe</b> = neu gelesene Tokens, <b>Cache schreiben/lesen</b> = '
             'Gesprächsverlauf, der zwischengespeichert bzw. aus dem Zwischenspeicher wiederverwendet wird (deutlich günstiger), <b>Ausgabe</b> = von Claude '
             'geschriebene Tokens. Die Zeile „Planung im Projekt-Thread“ ist eine Schätzung, weil diese Tokens nicht lokal protokolliert werden. '
             'Tokens des laufenden Doku-Builds selbst erscheinen erst beim nächsten Build.'
             + (' Claude Code löscht ältere Sitzungsprotokolle nach einiger Zeit; für Aufgaben, deren Protokolle nicht mehr vollständig vorhanden sind, bleiben die Werte der früheren Auswertung stehen (sie werden nie verkleinert).' if tok.get('hinweis_erhalten') else ''),
             f'<b>Source of the token counts:</b> exact values from the local Claude Code session logs (<code>{quelle}</code>), evaluated by '
             f'<code>tools/token_report.py</code> during the documentation build on {datum(tok["erzeugt"], sp)} – {zahl(tok["antworten_gesamt"], sp)} model responses. '
             'Only token counts and timestamps are read from the logs. <b>Input</b> = newly read tokens, <b>cache write/read</b> = conversation history that is '
             'cached or reused from the cache (much cheaper), <b>output</b> = tokens written by Claude. The row “Planning in the project thread” is an estimate, '
             'because those tokens are not logged locally. Tokens of the running documentation build itself only appear in the next build.'
             + (' Claude Code deletes older session logs after a while; for tasks whose logs are no longer complete, the values of the earlier evaluation are kept (they are never reduced).' if tok.get('hinweis_erhalten') else ''))
    return f'<table class="protokoll">{kopfzeile}{"".join(zeilen)}{fuss}</table><p class="klein">{erkl}</p>'


def schreibe_datenblatt_js():
    """app/sprache/datenblatt.js aus docs/daten/datenblaetter.json erzeugen (App und Doku nutzen dieselben Werte)."""
    t = lies_json("datenblaetter.json", {"quellen": [], "werte": []})
    q = {x["id"]: x for x in t["quellen"]}
    aus = {}
    for w in t["werte"]:
        quelle = q.get(w.get("quelle"), {})
        aus.setdefault(w["bauteil"], []).append({
            "name": w["name"], "name_en": w.get("name_en", w["name"]),
            "wert": w["wert"], "wert_en": w.get("wert_en", w["wert"]), "status": w["status"],
            "typ": quelle.get("typ", ""), "hersteller": quelle.get("hersteller", ""),
            "url": quelle.get("url", ""), "abgerufen": quelle.get("abgerufen", "")})
    pfad = os.path.join(PROJEKT, "app", "sprache", "datenblatt.js")
    with open(pfad, "w", encoding="utf-8") as f:
        f.write("/* Automatisch erzeugt aus docs/daten/datenblaetter.json – nicht von Hand bearbeiten.\n"
                "   Generated from docs/daten/datenblaetter.json – do not edit by hand. */\n'use strict';\nBT.DATENBLATT = "
                + json.dumps(aus, ensure_ascii=False, indent=1) + ";\n")


def gen_browser(sp):
    """Ergebnis des letzten Browser-Tests (docs/daten/browsertest.json)."""
    t = lies_json("browsertest.json", None)
    if not t or not t.get("browser"):
        return T(sp, "<p><i>Noch kein Browser-Test gelaufen.</i></p>", "<p><i>No browser test has run yet.</i></p>")
    kopf = T(sp, "<tr><th>Browser</th><th>Engine</th><th>Version</th><th>Ergebnis</th></tr>",
             "<tr><th>Browser</th><th>Engine</th><th>Version</th><th>Result</th></tr>")
    zeilen = []
    for b in t["browser"]:
        wert = ("\u2705 " + T(sp, "bestanden", "passed")) if b.get("ok") else ("\u274c " + html.escape(str(b.get("fehler") or ""))[:120])
        zeilen.append(f'<tr><td>{html.escape(b["name"])}</td><td>{html.escape(b["engine"])}</td>'
                      f'<td>{html.escape(b.get("version", ""))}</td><td>{wert}</td></tr>')
    alle = all(b.get("ok") for b in t["browser"])
    klasse = "gruen" if alle else "rot"
    satz = T(sp,
             f'<p class="status {klasse}">Automatisch getestet am {datum(t["zeit"], sp)} in {len(t["browser"])} Browsern: '
             f'{"alle bestanden" if alle else "nicht alle bestanden"}.</p>',
             f'<p class="status {klasse}">Tested automatically on {datum(t["zeit"], sp)} in {len(t["browser"])} browsers: '
             f'{"all passed" if alle else "not all passed"}.</p>')
    hinweis = T(sp,
                '<p class="klein">Microsoft Edge ist auf dem Entwicklungsrechner nicht installiert und wurde deshalb nicht real getestet. '
                'Edge, Brave und Opera verwenden dieselbe Engine (Blink) wie Chrome; Brave und Opera wurden zusätzlich real getestet.</p>',
                '<p class="klein">Microsoft Edge is not installed on the development machine and was therefore not tested for real. '
                'Edge, Brave and Opera use the same engine (Blink) as Chrome; Brave and Opera were additionally tested for real.</p>')
    return satz + f'<table>{kopf}{"".join(zeilen)}</table>' + hinweis


def gen_quellen(sp):
    """Übersicht der Datenblatt-Quellen und wie viele Werte belegt sind."""
    t = lies_json("datenblaetter.json", {"quellen": [], "werte": []})
    if not t["quellen"]:
        return T(sp, "<p><i>Noch keine Quellen erfasst.</i></p>", "<p><i>No sources recorded yet.</i></p>")
    geprueft = sum(1 for w in t["werte"] if w.get("status") == "geprüft")
    je = {}
    for w in t["werte"]:
        je.setdefault(w["bauteil"], []).append(w)
    kopf = T(sp, "<tr><th>Bauteil</th><th>Typ</th><th>Hersteller</th><th>Datenblatt</th><th>Abgerufen</th><th>Werte</th></tr>",
             "<tr><th>Component</th><th>Type</th><th>Manufacturer</th><th>Datasheet</th><th>Retrieved</th><th>Values</th></tr>")
    zeilen = []
    for q in t["quellen"]:
        n = sum(1 for w in t["werte"] if w.get("quelle") == q["id"])
        zeilen.append(f'<tr><td>{html.escape(q["bauteil"])}</td><td>{html.escape(q["typ"])}</td><td>{html.escape(q["hersteller"])}</td>'
                      f'<td><a href="{html.escape(q["url"])}">{html.escape(q["titel"])}</a></td><td>{q["abgerufen"]}</td><td class="zahl">{n}</td></tr>')
    satz = T(sp, f'<p class="status gruen">{len(t["quellen"])} Datenblätter ausgewertet, <b>{geprueft} von {len(t["werte"])} Kennwerten geprüft</b> '
                 f'(Bauteile mit Belegen: {len(je)}).</p>',
             f'<p class="status gruen">{len(t["quellen"])} datasheets evaluated, <b>{geprueft} of {len(t["werte"])} ratings verified</b> '
             f'(components with references: {len(je)}).</p>')
    return satz + f'<table class="quellenliste">{kopf}{"".join(zeilen)}</table>'


def datenblatt_zahlen():
    t = lies_json("datenblaetter.json", {"quellen": [], "werte": []})
    g = sum(1 for w in t["werte"] if w.get("status") == "geprüft")
    return g, len(t["werte"]) - g, len(t["quellen"])


def gen_datenblattgruppen(sp):
    """Geprüfte Werte und Richtwerte je Gruppe – aus datenblaetter.json, damit die Zahlen nie veralten."""
    t = lies_json("datenblaetter.json", {"quellen": [], "werte": []})
    kopf = T(sp, "<tr><th>Gruppe</th><th>Einträge</th><th>geprüft</th><th>Richtwert</th></tr>",
             "<tr><th>Group</th><th>Entries</th><th>verified</th><th>typical value</th></tr>")
    zeilen, sg, sr, se = [], 0, 0, 0
    for gid, name_de, name_en, ids in gruppen():
        if not ids:
            continue
        w = [x for x in t["werte"] if x["bauteil"] in ids]
        g = sum(1 for x in w if x.get("status") == "geprüft")
        sg, sr, se = sg + g, sr + len(w) - g, se + len(ids)
        zeilen.append(f"<tr><td>{T(sp, name_de, name_en)}</td><td>{len(ids)}</td><td>{g}</td><td>{len(w) - g}</td></tr>")
    zeilen.append(f"<tr><td><b>{T(sp, 'Summe', 'Total')}</b></td><td><b>{se}</b></td><td><b>{sg}</b></td><td><b>{sr}</b></td></tr>")
    return f"<table>{kopf}{''.join(zeilen)}</table>"


def gen_aenderungen(sp):
    try:
        fmt = "%d.%m.%Y %H:%M" if sp == "de" else "%d %b %Y, %H:%M"
        out = subprocess.run(["git", "log", f"--date=format:{fmt}", "--pretty=%h\x1f%ad\x1f%s"],
                             cwd=PROJEKT, capture_output=True, text=True).stdout.strip()
    except OSError:
        out = ""
    if not out:
        return T(sp, "<p><i>Noch keine Commits.</i></p>", "<p><i>No commits yet.</i></p>")
    zeilen = "".join(f"<tr><td><code>{h}</code></td><td>{d}</td><td>{html.escape(s)}</td></tr>"
                     for h, d, s in (l.split("\x1f") for l in out.splitlines()))
    kopf = T(sp, "<tr><th>Commit</th><th>Datum</th><th>Änderung</th></tr>", "<tr><th>Commit</th><th>Date</th><th>Change</th></tr>")
    return f"<table>{kopf}{zeilen}</table>"


def sortkey(s):
    s = re.sub(r"<[^>]+>", "", s).lstrip("“„\"")
    return s.casefold().replace("ä", "a").replace("ö", "o").replace("ü", "u").replace("ß", "ss")


def gen_glossar(glossar, sp):
    eintraege = [(e["begriff"], e["erklaerung"]) if sp == "de" else (e["begriff_en"], e["erklaerung_en"]) for e in glossar]
    eintraege.sort(key=lambda x: sortkey(x[0]))
    teile, buchstabe = [], None
    for begriff, erkl in eintraege:
        b = sortkey(begriff)[:1].upper()
        if b not in "ABCDEFGHIJKLMNOPQRSTUVWXYZ" or not b:
            b = T(sp, "Symbole und Ziffern", "Symbols and digits")
        if b != buchstabe:
            if buchstabe:
                teile.append("</dl>")
            teile.append(f'<h4 class="buchstabe">{b}</h4><dl class="glossar">')
            buchstabe = b
        teile.append(f'<dt>{begriff}</dt><dd>{erkl}</dd>')
    teile.append("</dl>")
    return T(sp, f"<p>{len(eintraege)} Einträge, alphabetisch sortiert.</p>", f"<p>{len(eintraege)} entries in alphabetical order.</p>") + "".join(teile)


def pruefe_abkuerzungen(gesamt_html, glossar, sp):
    text = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", gesamt_html, flags=re.S)
    text = re.sub(r"<pre[^>]*>.*?</pre>", " ", text, flags=re.S)
    text = re.sub(r"<code[^>]*>.*?</code>", " ", text, flags=re.S)
    # Das Quellenverzeichnis besteht aus Typnummern und Original-Titeln der Datenblätter – keine Fachbegriffe
    text = re.sub(r'<table class="(quellenliste|datenblatt)">.*?</table>', " ", text, flags=re.S)
    text = re.sub(r'<ul class="klein datenblatt-quellen">.*?</ul>', " ", text, flags=re.S)
    text = html.unescape(re.sub(r"<[^>]+>", " ", text))
    bekannt = set()
    for e in glossar:
        woerter = [e["begriff"]] + e.get("auch", []) if sp == "de" else [e["begriff_en"]] + e.get("auch_en", [])
        for w in woerter:
            bekannt.update(re.findall(r"[A-Za-zÄÖÜäöü0-9]+", re.sub(r"<[^>]+>", "", w)))
    funde = set(re.findall(r"\b[A-ZÄÖÜ][A-ZÄÖÜ0-9]{1,}[a-z]?\b", text))
    return sorted(f for f in funde if f not in bekannt and f not in {"II", "III"} and not f.isdigit()
                  and not (f.endswith("s") and f[:-1] in bekannt))


def nummeriere_und_toc(inhalt):
    toc, k, u = [], 0, 0

    def ersetze(m):
        nonlocal k, u
        tag, attrs, titel = m.group(1), m.group(2), m.group(3)
        idm = re.search(r'id="([^"]+)"', attrs)
        if not idm:
            return m.group(0)
        if tag == "h2":
            k += 1
            u = 0
            nr = f"{k}"
        else:
            if k == 0:
                return m.group(0)
            u += 1
            nr = f"{k}.{u}"
        toc.append((tag, idm.group(1), nr, re.sub(r"<[^>]+>", "", titel)))
        return f'<{tag}{attrs}><span class="nr">{nr}</span> {titel}</{tag}>'

    inhalt = re.sub(r"<(h2|h3)([^>]*)>(.*?)</\1>", ersetze, inhalt, flags=re.S)
    teile, offen = [], False
    for tag, i, nr, t in toc:
        if tag == "h2":
            if offen:
                teile.append("</ul></li>")
            teile.append(f'<li><a href="#{i}"><span class="nr">{nr}</span> {t}</a><ul>')
            offen = True
        else:
            teile.append(f'<li><a href="#{i}"><span class="nr">{nr}</span> {t}</a></li>')
    if offen:
        teile.append("</ul></li>")
    return inhalt, "<ul>" + "".join(teile) + "</ul>"


def baue(basis, sp, args, glossar, commit):
    s = SPRACHEN[sp]
    site = os.path.join(DOCS, s["site"])
    bildschirmfotos(basis, sp, not args.ohne_bilder)
    bauteile_html, anzahl, animationen = gen_bauteile(basis, sp, not args.ohne_bilder)
    if sp == "de":
        # Bauteil- und Animationszahl in Startseiten und README nachziehen, damit sie nie veralten
        zahlen_aktualisieren.main_mit(animationen)
    ersatz = {"vorgaben": gen_vorgaben(sp), "bauteile": bauteile_html, "tests": gen_tests(sp), "zeitprotokoll": gen_zeitprotokoll(sp),
              "aenderungen": gen_aenderungen(sp), "glossar": gen_glossar(glossar, sp), "quellen": gen_quellen(sp), "browser": gen_browser(sp),
              "zeichnungen": gen_zeichnungen(sp), "bauteilliste": gen_bauteilliste(bauteile_html, sp),
              "datenblattgruppen": gen_datenblattgruppen(sp)}
    kapitel = []
    dbz = datenblatt_zahlen()
    for pfad in sorted(glob.glob(os.path.join(DOCS, s["quelle"], "[0-9][0-9]*_*.html"))):
        t = (re.sub(r"<!--GENERIERT:(\w+)-->", lambda m: ersatz.get(m.group(1), f"[?: {m.group(1)}]"), lies(pfad)).replace("{{PROJEKTPFAD}}", PROJEKTPFAD)
                   .replace("{{BAUTEILZAHL}}", str(anzahl)).replace("{{ANIMATIONSZAHL}}", str(animationen))
                   .replace("{{VERSION}}", VERSION[0]).replace("{{VERSIONSDATUM}}", VERSION[2] if sp == "de" else VERSION[3])
                   .replace("{{GEPRUEFT}}", str(dbz[0])).replace("{{RICHTWERTE}}", str(dbz[1])).replace("{{DATENBLAETTER}}", str(dbz[2])))
        kapitel.append(f'<section class="kapitel">{t}</section>')
    inhalt, toc = nummeriere_und_toc("\n".join(kapitel))
    # Breite Tabellen bekommen einen eigenen Rahmen, damit sie in sich scrollen und nicht die Seite verbreitern
    inhalt = re.sub(r"<table(\s[^>]*)?>", lambda m: '<div class="tabelle-rahmen"><table' + (m.group(1) or "") + ">", inhalt)
    inhalt = inhalt.replace("</table>", "</table></div>")
    fehlend = pruefe_abkuerzungen(inhalt, glossar, sp)
    if fehlend:
        print(f"WARNUNG ({sp}) – Abkürzungen ohne Glossareintrag / abbreviations missing in glossary:", ", ".join(fehlend))
    jetzt = datetime.datetime.now().astimezone()
    stand = jetzt.strftime("%d.%m.%Y, %H:%M Uhr") if sp == "de" else jetzt.strftime("%d %B %Y, %H:%M")
    seite = (lies(os.path.join(DOCS, "vorlage", s["vorlage"])).replace("{{CSS}}", lies(os.path.join(DOCS, "vorlage", "doku.css")))
             .replace("{{TITEL}}", s["titel"]).replace("{{STAND}}", stand).replace("{{COMMIT}}", commit)
             .replace("{{ANZAHL}}", str(anzahl)).replace("{{TOC}}", toc).replace("{{INHALT}}", inhalt).replace("{{PROJEKTPFAD}}", PROJEKTPFAD)
             .replace("{{VERSION}}", VERSION[0]).replace("{{VERSIONSDATUM}}", VERSION[2] if sp == "de" else VERSION[3]))
    if os.path.expanduser("~") in seite and PROJEKTPFAD != PROJEKT:
        raise SystemExit(f"Doku ({sp}) enthält einen persönlichen Pfad – bitte Platzhalter verwenden.")
    if sp == "en" and (PROJEKT in seite or os.path.expanduser("~") in seite):
        raise SystemExit("Englische Doku enthält einen persönlichen Pfad – bitte Platzhalter verwenden.")
    os.makedirs(site, exist_ok=True)
    with open(os.path.join(site, "index.html"), "w", encoding="utf-8") as f:
        f.write(seite)
    print(f"Website ({sp}) geschrieben:", os.path.join(site, "index.html"))
    if not args.ohne_pdf:
        pdf = os.path.join(DOCS, s["pdf"])
        tmp = pdf + ".tmp"
        chrome("--no-pdf-header-footer", "--virtual-time-budget=8000", f"--print-to-pdf={tmp}",
               f"{basis}/docs/{s['site']}/index.html?druck=1", timeout=180)
        if not os.path.exists(tmp) or os.path.getsize(tmp) < 10000:
            raise SystemExit(f"PDF-Erzeugung fehlgeschlagen ({sp}).")
        os.replace(tmp, pdf)
        print(f"PDF ({sp}) geschrieben:", pdf, f"({os.path.getsize(pdf) // 1024} KB)")
    return fehlend


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ohne-bilder", action="store_true", help="vorhandene Bildschirmfotos wiederverwenden / reuse screenshots")
    ap.add_argument("--ohne-pdf", action="store_true")
    ap.add_argument("--sprache", choices=["de", "en"], help="nur eine Sprache bauen / build one language only")
    ap.add_argument("--projektpfad", help="Pfad, der in den cd-Befehlen der deutschen Doku steht (für die Veröffentlichung z. B. /path/to/project)")
    args = ap.parse_args()
    global PROJEKTPFAD
    if args.projektpfad:
        PROJEKTPFAD = args.projektpfad
    glossar = lies_json("glossar.json", [])
    schreibe_datenblatt_js()
    try:
        commit = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=PROJEKT, capture_output=True, text=True).stdout.strip() or "–"
    except OSError:
        commit = "–"
    fehlend = []
    with server() as basis:
        for sp in ([args.sprache] if args.sprache else ["de", "en"]):
            fehlend += baue(basis, sp, args, glossar, commit)
    return 1 if fehlend else 0


if __name__ == "__main__":
    sys.exit(main())
