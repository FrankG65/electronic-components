"""Gemeinsame Hilfen für Tests und Doku-Build: lokalen Webserver starten, Chrome headless aufrufen."""
import contextlib
import http.server
import json
import os
import shutil
import socket
import subprocess
import threading
import urllib.parse
import functools

PROJEKT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Arbeitsordner der Testbrowser im Benutzerverzeichnis statt in /tmp:
# /tmp ist oft ein knapp bemessenes tmpfs mit Benutzerkontingent.
TESTORDNER = os.path.join(os.path.expanduser("~"), ".cache", "bauteil-test")
os.makedirs(TESTORDNER, exist_ok=True)


def finde_chrome():
    for name in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser"):
        pfad = shutil.which(name)
        if pfad:
            return pfad
    if os.path.exists("/opt/pw-browsers/chromium"):
        return "/opt/pw-browsers/chromium"
    raise SystemExit("Kein Chrome/Chromium gefunden – bitte google-chrome oder chromium installieren.")


MONATE_DE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"]
MONATE_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]


def version():
    """Versionsnummer und Datum aus der Datei VERSION (Zeile 1: x.y.z, Zeile 2: JJJJ-MM-TT).
    Liefert (nummer, datum_iso, datum_de, datum_en)."""
    zeilen = [z.strip() for z in open(os.path.join(PROJEKT, "VERSION"), encoding="utf-8").read().splitlines() if z.strip()]
    nummer, datum = zeilen[0], zeilen[1]
    j, m, t = (int(x) for x in datum.split("-"))
    return nummer, datum, f"{t}. {MONATE_DE[m - 1]} {j}", f"{t} {MONATE_EN[m - 1]} {j}"


def gruppen():
    """Liest die Bauteilgruppen aus app/laden.js – die einzige Stelle, an der die Bauteile eingetragen sind.
    Reads the component groups from app/laden.js, the single place where components are registered.
    Rückgabe / returns: Liste von (id, name_de, name_en, [bauteil-ids])."""
    import re
    with open(os.path.join(PROJEKT, "app", "laden.js"), encoding="utf-8") as f:
        text = f.read()
    roh = re.search(r"window\.BT_GRUPPEN\s*=\s*\[(.*?)\n\s*\];", text, re.S)
    if not roh:
        raise SystemExit("Bauteilgruppen in app/laden.js nicht gefunden.")
    aus = []
    for zeile in re.findall(r"\[\s*'([^']+)'\s*,\s*'([^']*)'\s*,\s*'([^']*)'\s*,\s*\[(.*?)\]\s*\]", roh.group(1), re.S):
        ids = [i.strip().strip("'") for i in zeile[3].split(",") if i.strip()]
        aus.append((zeile[0], zeile[1], zeile[2], ids))
    return aus


def bauteil_ids():
    """Alle Bauteil-Ids in der Reihenfolge der Gruppen. / All component ids in group order."""
    alle = [i for g in gruppen() for i in g[3]]
    doppelt = sorted({i for i in alle if alle.count(i) > 1})
    if doppelt:
        raise SystemExit("Bauteile doppelt eingetragen in app/laden.js: " + ", ".join(doppelt))
    return alle


class _LeiserHandler(http.server.SimpleHTTPRequestHandler):
    """Stiller Dateiserver; nimmt unter /ergebnis zusätzlich Testergebnisse der Browser entgegen."""

    ergebnisse = []

    def log_message(self, *args):
        pass

    def do_GET(self):  # noqa: N802
        if self.path.startswith("/ergebnis?"):
            roh = urllib.parse.unquote(self.path.split("daten=", 1)[-1])
            try:
                _LeiserHandler.ergebnisse.append(json.loads(roh))
            except ValueError:
                _LeiserHandler.ergebnisse.append({"ok": False, "fehler": "ungültiges JSON"})
            self.send_response(204)
            self.end_headers()
            return
        super().do_GET()

    def do_POST(self):  # noqa: N802
        laenge = int(self.headers.get("Content-Length") or 0)
        roh = self.rfile.read(laenge).decode("utf-8", "replace")
        try:
            _LeiserHandler.ergebnisse.append(json.loads(roh))
        except ValueError:
            _LeiserHandler.ergebnisse.append({"ok": False, "fehler": "ungültiges JSON"})
        self.send_response(204)
        self.end_headers()


def browser_ergebnisse():
    """Von den Browsern gemeldete Testergebnisse (Liste) – wird vom Selbsttest ausgewertet."""
    return _LeiserHandler.ergebnisse


def browser_ergebnisse_leeren():
    _LeiserHandler.ergebnisse = []


@contextlib.contextmanager
def server():
    """Startet einen Webserver auf einem freien Port im Projektordner; liefert die Basis-URL."""
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        port = s.getsockname()[1]
    handler = functools.partial(_LeiserHandler, directory=PROJEKT)
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    try:
        yield f"http://127.0.0.1:{port}"
    finally:
        httpd.shutdown()


def chrome(*args, timeout=120):
    """Chrome headless mit gemeinsamen Grundoptionen ausführen; liefert stdout (Text)."""
    befehl = [finde_chrome(), "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
              "--no-first-run", "--disable-extensions", "--disk-cache-size=1", "--user-data-dir=" + os.path.join(TESTORDNER, "chrome-profil"), *args]
    erg = subprocess.run(befehl, capture_output=True, text=True, timeout=timeout)
    return erg.stdout
