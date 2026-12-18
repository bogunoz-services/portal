#!/usr/bin/env bash
# Ręczne wydanie DAQS dla macOS (Apple Silicon) w repo bogunoz-services/platform.
#
# Użycie (z katalogu portal/):
#   src-tauri/scripts/release-macos.sh 0.2.0                # buduje i publikuje wydanie v0.2.0
#   src-tauri/scripts/release-macos.sh 0.2.0 --no-publish   # tylko buduje do release/0.2.0/
#
# Changelog: src-tauri/release-notes/<wersja>.md (markdown: nagłówki, listy, **pogrubienie**, `kod`).
# Trafia do opisu wydania na GitHubie i do latest.json, z którego aplikacja pokazuje go
# w panelu powiadomień przed instalacją.
#
# Wymaga:
#   - klucza podpisu aktualizacji ~/.tauri/daqs-updater.key (inny: DAQS_UPDATER_KEY=ścieżka);
#     bez tego klucza zainstalowane aplikacje nie przyjmą żadnej aktualizacji, zrób jego kopię zapasową
#   - do publikacji: gh (brew install gh) zalogowanego do konta z prawem zapisu w bogunoz-services/platform
#
# Aplikacje sprawdzają https://github.com/bogunoz-services/platform/releases/latest/download/latest.json,
# więc wydanie musi być oznaczone jako "latest" (nie draft, nie prerelease) - gh robi to domyślnie.
set -euo pipefail

REPO="bogunoz-services/platform"
TARGET="darwin-aarch64"

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
TAURI_DIR="$(dirname "$SCRIPT_DIR")"
PORTAL_DIR="$(dirname "$TAURI_DIR")"
KEY="${DAQS_UPDATER_KEY:-$HOME/.tauri/daqs-updater.key}"

log() { printf '\033[1;34m==>\033[0m %s\n' "$*"; }
die() { printf '\033[1;31mBłąd:\033[0m %s\n' "$*" >&2; exit 1; }

VERSION="${1:-}"
PUBLISH=1
[[ "${2:-}" == "--no-publish" ]] && PUBLISH=0
[[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || die "podaj wersję w formacie X.Y.Z, np. $0 0.2.0"

NOTES="$TAURI_DIR/release-notes/$VERSION.md"
OUT="$PORTAL_DIR/release/$VERSION"
TAG="v$VERSION"

# --- kontrole przed długim budowaniem
[[ "$(uname -m)" == "arm64" ]] || die "budowanie tylko na Macu z Apple Silicon"
[[ -f "$KEY" ]] || die "brak klucza podpisu aktualizacji: $KEY"
[[ -f "$NOTES" ]] || die "brak changelogu: $NOTES"

# Część serwerowa (repo platform obok portalu) buduje platformy z tagu v<wersja> w repozytoriach
# daqs i ptr-analysis, więc tagi muszą już być na GitHubie
SERVER_DIR="${SERVER_DIR:-$(cd "$PORTAL_DIR/.." && pwd)/platform/server}"
[[ -f "$SERVER_DIR/install.sh" ]] || die "brak instalatora serwera: $SERVER_DIR (inna lokalizacja: SERVER_DIR=...)"
for service_repo in daqs ptr-analysis; do
    git ls-remote --exit-code --tags "https://github.com/bogunoz-services/$service_repo.git" "refs/tags/$TAG" >/dev/null \
        || die "brak tagu $TAG w bogunoz-services/$service_repo (git tag -a $TAG && git push origin $TAG)"
done
if (( PUBLISH )); then
    command -v gh >/dev/null || die "brak gh (brew install gh && gh auth login) albo użyj --no-publish"
    gh auth status >/dev/null 2>&1 || die "gh nie jest zalogowane: gh auth login"
    if gh release view "$TAG" --repo "$REPO" >/dev/null 2>&1; then
        die "wydanie $TAG już istnieje w $REPO"
    fi
fi

CURRENT="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["version"])' "$TAURI_DIR/tauri.conf.json")"
# równa obecnej jest dozwolona (pierwsze wydanie 0.1.0); powtórne wydanie blokuje kontrola tagu powyżej
python3 - "$CURRENT" "$VERSION" <<'EOF' || die "wersja ($VERSION) nie może być niższa od obecnej ($CURRENT)"
import sys
cur, new = (tuple(map(int, v.split("."))) for v in sys.argv[1:3])
sys.exit(0 if new >= cur else 1)
EOF

# --- wersja aplikacji (aktualizator porównuje ją z latest.json)
log "Wersja $CURRENT -> $VERSION"
python3 - "$TAURI_DIR/tauri.conf.json" "$VERSION" <<'EOF'
import json, sys
path, version = sys.argv[1:3]
conf = json.load(open(path))
conf["version"] = version
open(path, "w").write(json.dumps(conf, indent=2) + "\n")
EOF

# --- budowanie
cd "$PORTAL_DIR"
log "Paczka Pythona i serwisów"
"$SCRIPT_DIR/build-python-bundle.sh"

log "Budowanie DAQS.app, DMG i paczki aktualizacji (podpisanej)"
export PATH="$HOME/.cargo/bin:$PATH"
# CI=true: DMG bez AppleScriptu sterującego Finderem (bez zgody na automatyzację skrypt się zawiesza)
CI=true \
TAURI_SIGNING_PRIVATE_KEY="$(cat "$KEY")" \
TAURI_SIGNING_PRIVATE_KEY_PASSWORD="${DAQS_UPDATER_KEY_PASSWORD:-}" \
    npx tauri build --bundles app,dmg

BUNDLE="$TAURI_DIR/target/release/bundle"
TARBALL="$BUNDLE/macos/DAQS.app.tar.gz"
DMG="$(ls "$BUNDLE"/dmg/DAQS_"$VERSION"_aarch64.dmg)"
[[ -f "$TARBALL" && -f "$TARBALL.sig" ]] || die "brak podpisanej paczki aktualizacji w $BUNDLE/macos"

# --- artefakty wydania
rm -rf "$OUT" && mkdir -p "$OUT"
TAR_NAME="DAQS_${VERSION}_aarch64.app.tar.gz"
cp "$TARBALL" "$OUT/$TAR_NAME"
cp "$DMG" "$OUT/"
cp "$NOTES" "$OUT/CHANGELOG.md"

# instalator serwera: daqs-server/ z wersją w pliku VERSION, bez lokalnego .env
SERVER_NAME="daqs-server-$VERSION.tar.gz"
STAGE="$(mktemp -d)"
rsync -a --exclude .env --exclude '.env.*.bak' "$SERVER_DIR/" "$STAGE/daqs-server/"
echo "$VERSION" > "$STAGE/daqs-server/VERSION"
tar -czf "$OUT/$SERVER_NAME" -C "$STAGE" daqs-server
rm -rf "$STAGE"

python3 - "$OUT/latest.json" "$VERSION" "$NOTES" "$TARBALL.sig" \
    "https://github.com/$REPO/releases/download/$TAG/$TAR_NAME" "$TARGET" <<'EOF'
import json, sys
from datetime import datetime, timezone
out, version, notes, sig, url, target = sys.argv[1:7]
json.dump({
    "version": version,
    "notes": open(notes).read().strip(),
    "pub_date": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    "platforms": {target: {"signature": open(sig).read().strip(), "url": url}},
}, open(out, "w"), indent=2, ensure_ascii=False)
EOF

log "Artefakty w $OUT:"
ls -lh "$OUT"

if (( ! PUBLISH )); then
    cat <<EOF

Nie opublikowano (--no-publish). Aby wydać ręcznie przez stronę GitHuba:
  1. https://github.com/$REPO/releases/new, tag $TAG, tytuł "DAQS $VERSION"
  2. opis: zawartość $NOTES
  3. załącz: $(basename "$DMG"), $TAR_NAME, latest.json, $SERVER_NAME (z $OUT)
  4. zostaw zaznaczone "Set as the latest release"
EOF
    exit 0
fi

log "Publikacja $TAG w $REPO"
gh release create "$TAG" --repo "$REPO" \
    --title "DAQS $VERSION" \
    --notes-file "$NOTES" \
    --latest \
    "$OUT/$(basename "$DMG")" "$OUT/$TAR_NAME" "$OUT/latest.json" "$OUT/$SERVER_NAME"

log "Gotowe: https://github.com/$REPO/releases/tag/$TAG"
log "Zainstalowane aplikacje pokażą powiadomienie przy następnym sprawdzeniu (start lub co 6 h)."
