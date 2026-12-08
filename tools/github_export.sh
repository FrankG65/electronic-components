#!/usr/bin/env bash
# Aktualisiert den veröffentlichungsfertigen Export des Projekts in einem eigenen Verzeichnis
# (Englisch als Standardsprache, Deutsch über den Sprachumschalter).
# Updates the publication-ready export of the project in its own folder.
#
# Git im Exportordner: Die vorhandene .git (mit dem Remote aus GitHub Desktop) wird NIE gelöscht oder
# neu angelegt. Die Dateien werden aktualisiert (auch gelöschte entfernt), geprüft und als normaler
# neuer Commit eingetragen. Nur wenn es noch kein .git gibt, wird es einmalig angelegt.
# The existing .git in the export folder (with the GitHub Desktop remote) is NEVER deleted or re-created.
#
# Aufruf / usage:  ./tools/github_export.sh [ZIELORDNER] [COMMIT-NACHRICHT]
#   Standard-Ziel / default target: ./github-export
#
# Der Originalordner bleibt unverändert. Es wird nichts gepusht – das macht der Projektinhaber
# in GitHub Desktop mit „Push origin“.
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

NACHRICHT="${2:-}"
echo "== 2/6 Dateien aktualisieren in: $ZIEL (die .git bleibt erhalten) =="
mkdir -p "$ZIEL"
# alles außer .git entfernen – so verschwinden auch Dateien, die es im Projekt nicht mehr gibt
find "$ZIEL" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
for p in app app-en app-jung app-jung-en tools assets start.sh build_docs.sh test.sh test.html README.md CHANGELOG.md VERSION site.webmanifest; do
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

# Bauteilzahl aus der Bauteilliste und Version aus VERSION, damit die Commit-Nachricht nie veraltet
ANZAHL=$(python3 -c "import sys; sys.path.insert(0, 'tools'); from gemeinsam import bauteil_ids; print(len(bauteil_ids()))")
VERSION=$(head -1 VERSION | tr -d '[:space:]')
NEU=0
if [ ! -d "$ZIEL/.git" ]; then
  ( cd "$ZIEL" && git init -q -b main ); NEU=1          # nur beim allerersten Export
fi
MSGDATEI="$ZIEL/.git/EXPORT_MSG"
if [ "$NEU" = 1 ]; then
  BETREFF="Simulation of Electronic Components $VERSION: interactive learning app (English and German)"
else
  # Nachricht übergeben – sonst Version und Betreff des letzten Commits im Hauptprojekt
  BETREFF="Version $VERSION: ${NACHRICHT:-$(git -C "$QUELLE" log -1 --format=%s)}"
fi
printf '%s\n\n%s\n' "$BETREFF" \
  "$ANZAHL components with interactive animations and mouse help, two interfaces (classic and 'young'), documentation as website and PDF in English and German. Changes: see CHANGELOG.md." > "$MSGDATEI"

echo "== 5/6 Prüfung auf persönliche Daten (alle Dateien, neuer Commit und Nachricht) =="
( cd "$ZIEL" && git add -A && python3 tools/veroeffentlichung_pruefen.py --alle --erlaubt "$LIZENZ_INHABER" --commit "$MSGDATEI" )

echo "== 6/6 Neuer Commit im Exportordner (die Historie bleibt erhalten) =="
if ( cd "$ZIEL" && git diff --cached --quiet ); then
  echo "Keine Änderungen seit dem letzten Export / no changes since the last export – kein neuer Commit."
else
  ( cd "$ZIEL" && git commit -q -F "$MSGDATEI" && git log --oneline -1 )
fi
rm -f "$MSGDATEI"
# Versions-Tag (lokal); ein vorhandener Tag wird nie verschoben
if ( cd "$ZIEL" && git rev-parse -q --verify "refs/tags/v$VERSION" >/dev/null ); then
  echo "Tag v$VERSION gibt es schon – unverändert / tag v$VERSION already exists – left unchanged."
else
  ( cd "$ZIEL" && git tag -a "v$VERSION" -m "Version $VERSION" && echo "Tag v$VERSION gesetzt / tag v$VERSION created (lokal / local)." )
fi
REMOTE=$( cd "$ZIEL" && git remote | head -1 )

echo
echo "Fertig / done. Export: $ZIEL"
if [ -n "$REMOTE" ]; then
  echo "Veröffentlichen / publish: GitHub Desktop → dieses Repository → 'Push origin' (überträgt Commit und Tag)."
else
  echo "Erstes Hochladen / first upload: GitHub Desktop → 'Add Local Repository…' → diesen Ordner → 'Publish repository'."
fi
echo "Es wurde nichts gepusht / nothing was pushed."
