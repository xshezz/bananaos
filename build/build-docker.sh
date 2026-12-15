#!/usr/bin/env bash
# ==========================================================================
#  BananaOS ISO'yu Docker ile derler (Windows / macOS dahil her yerde).
#  Gereksinim: Docker Desktop çalışıyor olmalı.
#  Kullanım:   bash build-docker.sh
#  Çıktı:      dist/bananaos-*.iso
# ==========================================================================
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/.." && pwd)"
mkdir -p "$ROOT/dist"

printf '\n[banana] BananaOS derleme imajı hazırlanıyor…\n'
docker build -t bananaos-builder "$HERE"

printf '\n[banana] ISO derleniyor (20-60 dk)…\n'
docker run --rm --privileged \
	-v "$ROOT/dist:/dist" \
	bananaos-builder

printf '\n✅ Bitti. ISO dosyan: %s/dist\n' "$ROOT"
ls -lh "$ROOT/dist" || true
