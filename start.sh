#!/usr/bin/env bash
# Startet den lokalen Webserver und öffnet die Startseite (Versionsauswahl) im Browser.
# Starts the local web server and opens the start page (edition chooser) in the browser.
# Aufruf / usage: ./start.sh [PORT] [--ohne-browser|--no-browser] [--de|--en] [--browser NAME]
#   NAME: chrome, firefox, brave, edge, opera, chromium (Standard: Standardbrowser des Systems)
#   Standard-Port / default port: 8000 · Sprache / language: automatisch aus $LANG (de → Deutsch, sonst English)
cd "$(dirname "$0")" || exit 1
PORT=8000
BROWSER_OEFFNEN=1
BROWSER_NAME=""
case "${LANG:-}" in de*) SPRACHE=de ;; *) SPRACHE=en ;; esac
while [ $# -gt 0 ]; do
  case "$1" in
    --ohne-browser|--no-browser) BROWSER_OEFFNEN=0 ;;
    --de) SPRACHE=de ;;
    --en) SPRACHE=en ;;
    --browser) shift; BROWSER_NAME="${1:-}" ;;
    --browser=*) BROWSER_NAME="${1#*=}" ;;
    ''|*[!0-9]*) echo "Unbekannte Option / unknown option: $1  (PORT, --ohne-browser/--no-browser, --de, --en, --browser NAME)"; exit 1 ;;
    *) PORT="$1" ;;
  esac
  shift
done

# Befehl für einen bestimmten Browser suchen / find the command for a given browser
browser_befehl() {
  case "$1" in
    chrome|google-chrome) kandidaten="google-chrome google-chrome-stable" ;;
    chromium) kandidaten="chromium chromium-browser" ;;
    firefox) kandidaten="firefox firefox-esr" ;;
    brave) kandidaten="brave-browser brave" ;;
    edge) kandidaten="microsoft-edge-stable microsoft-edge" ;;
    opera) kandidaten="opera" ;;
    *) kandidaten="$1" ;;
  esac
  for k in $kandidaten; do command -v "$k" >/dev/null && { echo "$k"; return 0; }; done
  return 1
}
t() { if [ "$SPRACHE" = de ]; then echo "$1"; else echo "$2"; fi; }
if ! command -v python3 >/dev/null; then t "python3 fehlt (sudo apt install python3)" "python3 is missing (sudo apt install python3)"; exit 1; fi
if ! python3 -c "import socket,sys; s=socket.socket(); sys.exit(0 if s.connect_ex(('127.0.0.1',$PORT)) else 1)"; then
  t "Port $PORT ist schon belegt. Anderen Port wählen, z. B.: ./start.sh 8080" "Port $PORT is already in use. Choose another port, e.g.: ./start.sh 8080"; exit 1; fi

python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null; echo; t "Server beendet." "Server stopped."' EXIT
trap 'exit 0' INT TERM

# warten, bis der Server antwortet (max. 5 s) / wait for the server (max. 5 s)
for _ in $(seq 50); do
  python3 -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:$PORT/', timeout=1)" 2>/dev/null && break
  sleep 0.1
done

if [ "$SPRACHE" = de ]; then
  START="http://localhost:$PORT/index-de.html"
  echo "──────────────────────────────────────────────────────────"
  echo " Bauteil-Simulator läuft:"
  echo "   Startseite:     $START   (Auswahl Klassisch / Jung)"
  echo "   App klassisch:  http://localhost:$PORT/app/"
  echo "   App „Jung“:     http://localhost:$PORT/app-jung/   (bunte Version, gleiche Inhalte)"
  echo "   English:        http://localhost:$PORT/"
  echo "   Dokumentation:  http://localhost:$PORT/docs/site/"
  echo "   PDF:            http://localhost:$PORT/docs/Dokumentation_Simulation_elektronischer_Bauteile.pdf"
  echo " Beenden mit Strg+C"
  echo "──────────────────────────────────────────────────────────"
else
  START="http://localhost:$PORT/index-de.html"
  echo "──────────────────────────────────────────────────────────"
  echo " Component simulator is running:"
  echo "   Start page:     $START   (choose Classic / Young)"
  echo "   Classic app:    http://localhost:$PORT/app-en/"
  echo "   “Young” app:    http://localhost:$PORT/app-jung-en/   (colourful edition, same content)"
  echo "   Deutsch:        http://localhost:$PORT/index-de.html"
  echo "   Documentation:  http://localhost:$PORT/docs/site-en/"
  echo "   PDF:            http://localhost:$PORT/docs/Documentation_Simulation_of_Electronic_Components.pdf"
  echo " Stop with Ctrl+C"
  echo "──────────────────────────────────────────────────────────"
fi

if [ "$BROWSER_OEFFNEN" = 1 ]; then
  if [ -n "$BROWSER_NAME" ]; then
    if BEFEHL=$(browser_befehl "$BROWSER_NAME"); then
      "$BEFEHL" "$START" >/dev/null 2>&1 &
      t " $BEFEHL wird geöffnet …" " Opening $BEFEHL …"
    else
      t " Browser „$BROWSER_NAME“ nicht gefunden – bitte die Adresse oben im Browser öffnen." \
        " Browser “$BROWSER_NAME” not found – please open the address above in your browser."
    fi
  elif command -v xdg-open >/dev/null; then
    xdg-open "$START" >/dev/null 2>&1 &
    t " Browser wird geöffnet …" " Opening browser …"
  else
    t " Kein xdg-open gefunden – bitte die Adresse oben im Browser öffnen." " xdg-open not found – please open the address above in your browser."
  fi
fi
wait $SERVER
