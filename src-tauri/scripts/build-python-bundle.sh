#!/usr/bin/env bash
# Pakuje Pythona i serwisy do src-tauri/resources/runtime/, skąd Tauri dołącza je do DAQS.app.
#
#   runtime/
#     python/                    Python 3.13 (python-build-standalone, przenośny)
#     services/<serwis>/app/     kod serwisu (bez .venv, .env, testów)
#     services/<serwis>/lib/     zależności z requirements.txt
#
# Repozytoria serwisów są szukane obok repo portalu (../daqs, ../ptr-analysis);
# inną lokalizację podaj w SERVICES_ROOT.
# Użycie: src-tauri/scripts/build-python-bundle.sh   (z katalogu portal/)
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
TAURI_DIR="$(dirname "$SCRIPT_DIR")"
SERVICES_ROOT="${SERVICES_ROOT:-$(cd "$TAURI_DIR/../.." && pwd)}"
OUT="$TAURI_DIR/resources/runtime"
CACHE="$TAURI_DIR/.cache"

# Python: przypięta wersja + suma kontrolna z SHA256SUMS wydania
PY_TAG="20261215"
PY_FILE="cpython-3.13.18+${PY_TAG}-aarch64-apple-darwin-install_only_stripped.tar.gz"
PY_SHA256="d48c41b0e03bb060c3a87e18b00e4b1947671fb0286fa6c9066e1637f40c82c8"
PY_URL="https://github.com/astral-sh/python-build-standalone/releases/download/${PY_TAG}/${PY_FILE//+/%2B}"

# nazwa w aplikacji : katalog w SERVICES_ROOT
SERVICES=(
  "daqs-service:daqs/daqs-service"
  "ptr-service:ptr-analysis/ptr-service"
  "data-platform-service:daqs/data-platform-service"
  "ptr-platform-service:ptr-analysis/ptr-platform-service"
)

log() { printf '\033[1;34m==>\033[0m %s\n' "$*"; }

[[ "$(uname -s)-$(uname -m)" == "Darwin-arm64" ]] || { echo "Wymagany macOS na Apple Silicon" >&2; exit 1; }

rm -rf "$OUT"
mkdir -p "$OUT/services" "$CACHE"

log "Python ${PY_FILE}"
if [[ ! -f "$CACHE/$PY_FILE" ]]; then
  curl --fail --location --proto '=https' --output "$CACHE/$PY_FILE.part" "$PY_URL"
  mv "$CACHE/$PY_FILE.part" "$CACHE/$PY_FILE"
fi
echo "$PY_SHA256  $CACHE/$PY_FILE" | shasum -a 256 --check --status || {
  echo "Zła suma kontrolna $PY_FILE" >&2; rm -f "$CACHE/$PY_FILE"; exit 1; }
tar -xzf "$CACHE/$PY_FILE" -C "$OUT"          # rozpakowuje się do python/
PY="$OUT/python/bin/python3"
"$PY" --version

for entry in "${SERVICES[@]}"; do
  name="${entry%%:*}"; src="$SERVICES_ROOT/${entry#*:}"
  dst="$OUT/services/$name"
  [[ -f "$src/requirements.txt" ]] || { echo "Brak $src/requirements.txt" >&2; exit 1; }

  log "$name ($src)"
  mkdir -p "$dst"
  rsync -a \
    --exclude '.venv/' --exclude '.git/' --exclude '.idea/' --exclude '__pycache__/' --exclude '*.pyc' \
    --exclude '.env' --exclude '.env.*' --exclude '.pytest_cache/' \
    --exclude 'Dockerfile' --exclude '.dockerignore' --exclude 'requirements.txt' \
    --exclude 'test.py' --exclude 'tests/' --exclude 'data/' --exclude '*.pdf' --exclude '.DS_Store' \
    "$src/" "$dst/app/"

  "$PY" -m pip install --quiet --disable-pip-version-check --no-warn-script-location \
    --target "$dst/lib" -r "$src/requirements.txt"

  # zbędne w aplikacji: narzędzia instalacyjne i skrypty konsolowe
  rm -rf "$dst/lib/bin" "$dst/lib/pip" "$dst/lib"/pip-*.dist-info
  # Sterownik MySQL (~60 MB na serwis): w aplikacji platformy działają na SQLite (DATABASE_URL),
  # MySQL jest tylko na serwerze (Docker)
  rm -rf "$dst/lib"/mysql "$dst/lib"/mysqlx "$dst/lib"/_mysql* "$dst/lib"/mysql_connector*
  if [[ "$name" == "daqs-service" ]]; then
    # w requirements.txt, ale kod daqs-service ich nie importuje
    rm -rf "$dst/lib"/sqlalchemy "$dst/lib"/SQLAlchemy-* "$dst/lib"/sqlalchemy-* \
           "$dst/lib"/pytest "$dst/lib"/_pytest "$dst/lib"/pytest-* "$dst/lib"/pygments "$dst/lib"/pygments-*
  fi
  echo "$(git -C "$src" rev-parse --short HEAD 2>/dev/null || echo unknown)" > "$dst/REVISION"
done

# pip niepotrzebny w gotowej aplikacji
rm -rf "$OUT/python/lib/python3.13/site-packages/pip" "$OUT/python/lib/python3.13/site-packages"/pip-*.dist-info

log "Kompilacja .pyc (szybszy start, aplikacja nie zapisuje nic w swoim katalogu)"
"$PY" -m compileall -q -j 0 "$OUT/services" "$OUT/python/lib/python3.13" >/dev/null || true

log "Gotowe: $(du -sh "$OUT" | cut -f1)"
du -sh "$OUT/python" "$OUT/services"/*
