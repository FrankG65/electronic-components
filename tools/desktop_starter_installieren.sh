#!/usr/bin/env bash
# Legt einen Startereintrag im Anwendungsmenü an (nur für den angemeldeten Benutzer, kein sudo).
# Installs a desktop launcher for the current user only (no sudo needed).
#
# Aufruf / usage:   ./tools/desktop_starter_installieren.sh
# Entfernen / remove: ./tools/desktop_starter_installieren.sh --entfernen
#
# Hinweis: Das Skript schreibt nach ~/.local/share/applications und ~/.local/share/icons
# und damit außerhalb des Projektordners. Es wird nie automatisch ausgeführt.
set -e
cd "$(dirname "$0")/.." || exit 1
PROJEKT="$PWD"
ANW="$HOME/.local/share/applications"
ICONS="$HOME/.local/share/icons/hicolor"
NAME="bauteil-simulator"

if [ "${1:-}" = "--entfernen" ] || [ "${1:-}" = "--remove" ]; then
  rm -f "$ANW/$NAME.desktop"
  for g in 16 32 48 64 128 256 512; do rm -f "$ICONS/${g}x${g}/apps/$NAME.png"; done
  rm -f "$ICONS/scalable/apps/$NAME.svg"
  command -v update-desktop-database >/dev/null && update-desktop-database "$ANW" 2>/dev/null || true
  echo "Starter entfernt / launcher removed."
  exit 0
fi

[ -f assets/icon/icon-512.png ] || python3 tools/icons_bauen.py

mkdir -p "$ANW" "$ICONS/scalable/apps"
for g in 16 32 48 64 128 256 512; do
  mkdir -p "$ICONS/${g}x${g}/apps"
  cp "assets/icon/icon-$g.png" "$ICONS/${g}x${g}/apps/$NAME.png"
done
cp assets/icon/icon.svg "$ICONS/scalable/apps/$NAME.svg"

# Pfad erst hier einsetzen – die Vorlage im Projekt bleibt frei von persönlichen Pfaden
sed "s|@PFAD@|$PROJEKT|g" assets/bauteil-simulator.desktop.vorlage > "$ANW/$NAME.desktop"
chmod +x "$ANW/$NAME.desktop"

command -v update-desktop-database >/dev/null && update-desktop-database "$ANW" 2>/dev/null || true
command -v gtk-update-icon-cache >/dev/null && gtk-update-icon-cache -f -t "$ICONS" 2>/dev/null || true

echo "Starter installiert / launcher installed:"
echo "  $ANW/$NAME.desktop"
echo "Im Anwendungsmenü nach „Bauteil-Simulator“ suchen. Entfernen mit: ./tools/desktop_starter_installieren.sh --entfernen"
