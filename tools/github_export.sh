#!/usr/bin/env bash
# Erzeugt einen sauberen, veröffentlichungsfertigen Export des Projekts in ein eigenes Verzeichnis
# mit frischer Git-Historie (Englisch als Standardsprache, Deutsch über den Sprachumschalter).
# Creates a clean, publication-ready export of the project in its own folder with a fresh Git history.
#
# Aufruf / usage:  ./tools/github_export.sh [ZIELORDNER]
#   Standard-Ziel / default target: ./github-export
#
# Der Originalordner bleibt unverändert. Es wird nichts gepusht.
set -e
# Abbruch nicht stillschweigend: jeder fehlgeschlagene Schritt wird deutlich gemeldet.
# No silent abort: every failed step is reported clearly.
trap 'rc=$?; [ $rc -ne 0 ] && echo "ABBRUCH: Der zuletzt gemeldete Schritt ist fehlgeschlagen (Code $rc) – Export unvollständig. / ABORTED: the last step reported above failed, export incomplete." >&2; exit $rc' EXIT
cd "$(dirname "$0")/.." || exit 1
QUELLE="$PWD"
ZIEL="${1:-$QUELLE/github-export}"

# ---- Hier anpassen / adjust here -------------------------------------------
LIZENZ_JAHR="2026"
LIZENZ_INHABER="FrankG65"                   # Rechteinhaber / copyright holder (eine Stelle, hier ändern)
PLATZHALTER_PFAD="/path/to/project"         # steht in den cd-Befehlen der Doku statt des echten Pfads
# ----------------------------------------------------------------------------

echo "== 1/6 Selbsttest =="
python3 tools/selbsttest.py

echo "== 2/6 Dateien kopieren nach: $ZIEL =="
rm -rf "$ZIEL"
mkdir -p "$ZIEL"
for p in app app-en app-jung app-jung-en tools assets start.sh build_docs.sh test.sh test.html README.md site.webmanifest; do
  cp -r "$p" "$ZIEL/"
done
mkdir -p "$ZIEL/docs"
cp -r docs/quelle docs/quelle-en docs/daten docs/vorlage "$ZIEL/docs/"
rm -f "$ZIEL/docs/daten/tokens.json"          # enthält den Protokollpfad; wird beim Build neu erzeugt
rm -rf "$ZIEL/docs/daten/datenblatt-cache"    # Zwischenspeicher der Hersteller-PDFs gehört nicht ins Repository
rm -rf "$ZIEL/tools/__pycache__"
cp index.html "$ZIEL/index-de.html"           # deutsche Startseite
cp index-en.html "$ZIEL/index.html"           # englische Startseite ist die Standardseite

echo "== 3/6 Vorgaben-Datei anonymisieren und Verweise umhängen =="
python3 tools/export_anpassen.py "$ZIEL" "$PLATZHALTER_PFAD"

cat > "$ZIEL/LICENSE" <<EOF
MIT License

Copyright (c) $LIZENZ_JAHR $LIZENZ_INHABER

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
EOF

cat > "$ZIEL/.gitignore" <<'EOF'
__pycache__/
*.pyc
*.tmp
github-export/
EOF

echo "== 4/6 Dokumentation im Export neu bauen (neutraler Pfad) =="
( cd "$ZIEL" && python3 tools/build_docs.py --projektpfad "$PLATZHALTER_PFAD" )

echo "== 5/6 Prüfung auf persönliche Daten (streng, alle Dateien) =="
( cd "$ZIEL" && git init -q -b main && git add -A && python3 tools/veroeffentlichung_pruefen.py --alle --erlaubt "$LIZENZ_INHABER" )

# Bauteilzahl aus der Bauteilliste, damit die Commit-Nachricht nie veraltet
ANZAHL=$(python3 -c "import sys; sys.path.insert(0, 'tools'); from gemeinsam import bauteil_ids; print(len(bauteil_ids()))")
echo "== 6/6 Frische Git-Historie anlegen =="
( cd "$ZIEL" && git commit -q -m "Simulation of Electronic Components: interactive learning app (English and German)" \
    -m "Initial public version: $ANZAHL components with interactive animations and mouse help, two interfaces (classic and 'young'), documentation as website and PDF in both languages." )

echo
echo "Fertig / done. Export: $ZIEL"
echo "Hochladen mit GitHub Desktop: 'Add Local Repository…' und diesen Ordner wählen, dann 'Publish repository'."
echo "Es wurde nichts gepusht / nothing was pushed."
