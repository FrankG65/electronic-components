#!/usr/bin/env python3
"""Erzeugt aus den SVG-Quellen in assets/icon/ alle benötigten Icon-Dateien.
Builds all icon files from the SVG sources in assets/icon/.

Erzeugt / creates: assets/icon/favicon.svg, favicon.ico, icon-16…512.png, icon-maskable-512.png,
icon-jung-*.png und site.webmanifest.

Benötigt nur Chrome/Chromium (rendert SVG) und Pillow (fasst die ICO-Datei zusammen) – kein sudo.
Aufruf / usage:  python3 tools/icons_bauen.py [--nur-fehlende]
"""
import os
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import PROJEKT, finde_chrome  # noqa: E402

ICON = os.path.join(PROJEKT, "assets", "icon")
GROESSEN = [16, 32, 48, 64, 128, 180, 192, 256, 512]
BASIS = 1024          # einmal groß rendern, daraus alle Größen skalieren
ICO_GROESSEN = [16, 32, 48]


def pruefe_bild(png):
    """Prüft, ob ein gerendertes Symbol wirklich Inhalt hat: in jedem Viertel müssen mehrere Farben vorkommen.
    So fallen halb gerenderte oder leere Bilder sofort auf."""
    try:
        from PIL import Image
    except ImportError:
        return True, "Pillow fehlt – Bild nicht geprüft"
    try:
        im = Image.open(png).convert("RGBA")
    except Exception as e:  # noqa: BLE001
        return False, f"nicht lesbar: {e}"
    w, h = im.size
    viertel = [(0, 0, w // 2, h // 2), (w // 2, 0, w, h // 2), (0, h // 2, w // 2, h), (w // 2, h // 2, w, h)]
    farben = [len(im.crop(v).getcolors(1 << 20) or []) for v in viertel]
    mindest = 2 if w <= 16 else 3
    if min(farben) < mindest:
        return False, f"zu wenig Inhalt je Viertel: {farben}"
    return True, ""


def rendere(svg, png, groesse):
    """SVG mit Chrome headless in ein PNG mit transparentem Hintergrund rendern."""
    with tempfile.TemporaryDirectory() as tmp:
        seite = os.path.join(tmp, "s.html")
        with open(seite, "w", encoding="utf-8") as f:
            f.write(f'<!doctype html><meta charset="utf-8"><style>html,body{{margin:0;background:transparent}}'
                    f'img{{width:{groesse}px;height:{groesse}px;display:block}}</style>'
                    f'<img src="file://{svg}">')
        subprocess.run([finde_chrome(), "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
                        "--user-data-dir=" + os.path.join(tmp, "profil"), "--default-background-color=00000000",
                        f"--window-size={groesse},{groesse}", "--virtual-time-budget=2000",
                        f"--screenshot={png}", "file://" + seite],
                       capture_output=True, timeout=120)
    return os.path.exists(png)


def main():
    nur_fehlende = "--nur-fehlende" in sys.argv
    quelle = os.path.join(ICON, "icon.svg")
    if not os.path.exists(quelle):
        raise SystemExit("assets/icon/icon.svg fehlt")
    shutil.copyfile(quelle, os.path.join(ICON, "favicon.svg"))
    try:
        from PIL import Image
    except ImportError:
        raise SystemExit("Pillow fehlt – bitte 'pip install --user Pillow' ausführen.")
    erzeugt = []
    for svg, praefix, groessen in [(quelle, "icon", GROESSEN),
                                   (os.path.join(ICON, "icon-jung.svg"), "icon-jung", [32, 180, 192, 512]),
                                   (os.path.join(ICON, "icon-maskable.svg"), "icon-maskable", [512])]:
        if not os.path.exists(svg):
            continue
        fehlt = [g for g in groessen if not (nur_fehlende and os.path.exists(os.path.join(ICON, f"{praefix}-{g}.png")))]
        if not fehlt:
            continue
        # Einmal groß rendern und daraus alle Größen skalieren: schneller und zuverlässiger,
        # weil Chrome bei einzelnen kleinen Fenstergrößen unvollständige Bilder liefert.
        gross = os.path.join(ICON, f".{praefix}-quelle.png")
        for versuch in range(3):
            if rendere(svg, gross, BASIS) and pruefe_bild(gross)[0]:
                break
            print(f"  erneut rendern: {praefix} ({pruefe_bild(gross)[1]})")
        else:
            raise SystemExit(f"Konnte {svg} nicht fehlerfrei rendern")
        basis_bild = Image.open(gross).convert("RGBA")
        for g in fehlt:
            png = os.path.join(ICON, f"{praefix}-{g}.png")
            basis_bild.resize((g, g), Image.LANCZOS).save(png)
            ok, grund = pruefe_bild(png)
            if not ok:
                raise SystemExit(f"{png} fehlerhaft: {grund}")
            erzeugt.append(os.path.basename(png))
        os.remove(gross)

    # ICO aus den kleinen PNGs
    if True:
        bilder = [Image.open(os.path.join(ICON, f"icon-{g}.png")).convert("RGBA") for g in ICO_GROESSEN]
        bilder[0].save(os.path.join(ICON, "favicon.ico"), format="ICO",
                       sizes=[(g, g) for g in ICO_GROESSEN], append_images=bilder[1:])
        erzeugt.append("favicon.ico")
    # Web-App-Manifest
    manifest = """{
 "name": "Simulation of Electronic Components",
 "short_name": "Components",
 "description": "Interactive learning app about electronic components with animations.",
 "start_url": "./index.html",
 "display": "standalone",
 "background_color": "#f4f6fa",
 "theme_color": "#0f766e",
 "icons": [
  { "src": "assets/icon/favicon.svg", "sizes": "any", "type": "image/svg+xml" },
  { "src": "assets/icon/icon-192.png", "sizes": "192x192", "type": "image/png" },
  { "src": "assets/icon/icon-512.png", "sizes": "512x512", "type": "image/png" },
  { "src": "assets/icon/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
 ]
}
"""
    with open(os.path.join(PROJEKT, "site.webmanifest"), "w", encoding="utf-8") as f:
        f.write(manifest)
    erzeugt.append("site.webmanifest")
    print(f"{len(erzeugt)} Dateien erzeugt / files created:", ", ".join(erzeugt[:6]), "…" if len(erzeugt) > 6 else "")
    return 0


if __name__ == "__main__":
    sys.exit(main())
