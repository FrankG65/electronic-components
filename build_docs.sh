#!/usr/bin/env bash
# Testet die App und baut danach Doku-Website und PDF neu (beides aus derselben Quelle).
# Aufruf: ./build_docs.sh [--ohne-bilder]
cd "$(dirname "$0")" || exit 1
echo "== 0/2 Icons =="
python3 tools/icons_bauen.py --nur-fehlende

echo "== 1/2 Selbsttest =="
python3 tools/selbsttest.py
TEST=$?
echo "== 2/2 Doku bauen (Website + PDF) =="
python3 tools/build_docs.py "$@" || exit 1
[ $TEST -eq 0 ] || { echo "Achtung: Selbsttest meldet Fehler (siehe oben)."; exit 1; }
echo "Fertig."
