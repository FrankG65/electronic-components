#!/usr/bin/env bash
# Führt alle automatischen Tests aus (Server, Seiten, alle Bauteile/Regler im Browser, PDF).
cd "$(dirname "$0")" || exit 1
exec python3 tools/selbsttest.py
