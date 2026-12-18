#!/bin/sh
# Uruchamiany przez obraz nginx przy starcie kontenera (/docker-entrypoint.d).
# Zapisuje adresy serwisów do config.json, który portal czyta przy starcie (src/lib/runtime-config.ts),
# więc zmiana adresów nie wymaga przebudowy obrazu.
set -eu

json_escape() { printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g'; }

cat > /usr/share/nginx/html/config.json <<JSON
{
  "dataPlatformUrl": "$(json_escape "${DATA_PLATFORM_URL:-}")",
  "experimentServiceUrl": "$(json_escape "${EXPERIMENT_SERVICE_URL:-}")",
  "ptrPlatformUrl": "$(json_escape "${PTR_PLATFORM_URL:-}")",
  "ptrServiceUrl": "$(json_escape "${PTR_SERVICE_URL:-}")"
}
JSON
echo "runtime-config: wrote /usr/share/nginx/html/config.json"
