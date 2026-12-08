#!/usr/bin/env python3
"""Installierte Browser finden und eine Seite darin (möglichst unsichtbar) öffnen.
Finds the installed browsers and opens a page in them (headless where possible).

Aufruf / usage:  python3 tools/browser.py          – gefundene Browser auflisten
"""
import os
import shutil
import subprocess
import sys
import tempfile
from gemeinsam import TESTORDNER  # noqa: E402

# (Schlüssel, Anzeigename, mögliche Befehle, Engine, Art des Headless-Aufrufs)
BROWSER = [
    ("chrome", "Google Chrome", ["google-chrome", "google-chrome-stable"], "Blink", "chromium"),
    ("chromium", "Chromium", ["chromium", "chromium-browser"], "Blink", "chromium"),
    ("firefox", "Mozilla Firefox", ["firefox", "firefox-esr"], "Gecko", "firefox"),
    ("brave", "Brave", ["brave-browser", "brave"], "Blink", "chromium"),
    ("edge", "Microsoft Edge", ["microsoft-edge-stable", "microsoft-edge"], "Blink", "chromium"),
    ("opera", "Opera", ["opera"], "Blink", "chromium"),
]


def gefunden():
    """Liste der installierten Browser: (schlüssel, name, pfad, engine, art)."""
    aus = []
    for schluessel, name, befehle, engine, art in BROWSER:
        for b in befehle:
            pfad = shutil.which(b)
            if pfad:
                aus.append((schluessel, name, pfad, engine, art))
                break
    return aus


def version(pfad):
    try:
        return subprocess.run([pfad, "--version"], capture_output=True, text=True, timeout=30).stdout.strip()
    except Exception:  # noqa: BLE001
        return ""


def starte(browser, url):
    """Browser headless im Hintergrund starten; liefert den Prozess (muss beendet werden)."""
    schluessel, name, pfad, engine, art = browser
    umgebung = dict(os.environ)
    if art == "firefox":
        # Firefox wird als Snap ausgeliefert und darf nur Pfade unterhalb des Benutzerordners lesen.
        # Außerdem eigene Instanz erzwingen, damit ein bereits laufender Firefox unberührt bleibt.
        # Snap-Firefox darf nur in seinem eigenen Ordner arbeiten; sonst scheitert er mit
        # „Firefox is already running“, sobald eine normale Firefox-Sitzung läuft.
        snap = os.path.join(os.path.expanduser("~"), "snap", "firefox", "common")
        basis = os.path.join(snap, "bauteil-test") if os.path.isdir(snap) else \
            os.path.join(os.path.expanduser("~"), ".cache", "bauteil-simulator")
        os.makedirs(basis, exist_ok=True)
        tmp = tempfile.mkdtemp(prefix="ff-profil-", dir=basis)
        umgebung["MOZ_NO_REMOTE"] = "1"
        befehl = [pfad, "--headless", "--new-instance", "--profile", tmp, "--window-size=1280,900", url]
    else:
        # Snap-Browser (Brave, Opera, Chromium) dürfen weder ~/.cache noch versteckte Ordner lesen,
        # nur ihren eigenen Ordner ~/snap/<name>/common. Andere Browser nutzen den Testordner im Home.
        snapname = os.path.basename(pfad) if "/snap/" in os.path.realpath(pfad) or pfad.startswith("/snap/") else ""
        snapordner = os.path.join(os.path.expanduser("~"), "snap", snapname, "common") if snapname else ""
        basis = os.path.join(snapordner, "bauteil-test") if snapordner and os.path.isdir(snapordner) else TESTORDNER
        os.makedirs(basis, exist_ok=True)
        tmp = tempfile.mkdtemp(prefix="bt-browser-", dir=basis)
        befehl = [pfad, "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
                  "--disable-extensions", "--no-first-run", "--user-data-dir=" + tmp,
                  "--window-size=1280,900", url]
    p = subprocess.Popen(befehl, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, env=umgebung)
    p._tmp = tmp  # noqa: SLF001
    return p


def beende(p):
    """Browser-Prozess beenden und sein Profil aufräumen."""
    try:
        p.terminate()
        p.wait(timeout=20)
    except Exception:  # noqa: BLE001
        try:
            p.kill()
        except Exception:  # noqa: BLE001
            pass
    tmp = getattr(p, "_tmp", None)
    if tmp and os.path.isdir(tmp):
        shutil.rmtree(tmp, ignore_errors=True)


def warte_auf(bedingung, sekunden, takt=0.5):
    """Warten, bis die Bedingung wahr ist; liefert True/False."""
    import time
    ende = time.time() + sekunden
    while time.time() < ende:
        if bedingung():
            return True
        time.sleep(takt)
    return bedingung()


if __name__ == "__main__":
    for b in gefunden():
        print(f"{b[1]:<18} {b[3]:<6} {b[2]}  {version(b[2])}")
    if not gefunden():
        print("Kein Browser gefunden / no browser found")
