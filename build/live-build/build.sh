#!/usr/bin/env bash
# ==========================================================================
#  BananaOS ISO derleme betiği
#  Kullanım:  sudo bash build.sh        (Debian/Ubuntu üzerinde)
#             sudo bash build.sh clean  (sadece temizlik)
# ==========================================================================
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$HERE"

DIST_DIR="$HERE/../../dist"
LOG="$HERE/build.log"

say() { printf '\n\033[1;33m[banana] %s\033[0m\n' "$*"; }
die() { printf '\n\033[1;31m✖ %s\033[0m\n' "$*" >&2; exit 1; }

# ── ön kontroller ─────────────────────────────────────────────
[ "$(id -u)" -eq 0 ] || die "Bu betik root gerektirir: sudo bash build.sh"
[ "$(uname -s)" = "Linux" ] || die "ISO yalnızca Linux üzerinde derlenebilir (Docker/WSL/GitHub Actions kullanın)."

if ! command -v lb >/dev/null 2>&1; then
	say "live-build kuruluyor…"
	apt-get update
	apt-get install -y --no-install-recommends live-build git ca-certificates xz-utils
fi

if [ "${1:-}" = "clean" ]; then
	say "Temizleniyor…"
	lb clean --purge || true
	rm -rf cache binary chroot .build config/binary config/bootstrap config/chroot config/common config/source
	exit 0
fi

mkdir -p "$DIST_DIR"

# Windows'tan gelen dosyalarda çalıştırma izni olmayabilir
chmod +x auto/config config/hooks/normal/*.hook.chroot 2>/dev/null || true
chmod +x config/includes.chroot/usr/local/bin/* 2>/dev/null || true

say "Eski derleme artıkları temizleniyor…"
lb clean --purge || true

say "Yapılandırma oluşturuluyor (Debian 12 bookworm / GNOME)…"
lb config

say "ISO derleniyor — bu işlem donanıma göre 20-60 dakika sürebilir…"
lb build 2>&1 | tee "$LOG"

ISO="$(ls -1t ./*.iso 2>/dev/null | head -n1 || true)"
[ -n "$ISO" ] || die "ISO üretilemedi. Ayrıntılar: $LOG"

mv -f "$ISO" "$DIST_DIR/"
FINAL="$DIST_DIR/$(basename "$ISO")"

say "Tamamlandı: $FINAL"
printf '   Boyut : %s\n' "$(du -h "$FINAL" | cut -f1)"
printf '   SHA256: %s\n' "$(sha256sum "$FINAL" | cut -d' ' -f1)"
printf '\n   USB yazma: sudo dd if="%s" of=/dev/sdX bs=8M status=progress oflag=sync\n\n' "$FINAL"
