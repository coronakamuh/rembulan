#!/usr/bin/env bash
# Membuat ikon aplikasi Android dari logo.png. Jalankan dari akar repo (butuh ImageMagick):
#   bash android/buat-ikon.sh
set -euo pipefail

LOGO="${1:-logo.png}"
RES="android/app/src/main/res"
LATAR="#FBF6EA"

# folder, ukuran ikon biasa (px), ukuran kanvas ikon adaptif (px)
buat() {
  local d="$1" biasa="$2" adaptif="$3"
  local dir="$RES/mipmap-$d"
  mkdir -p "$dir"

  # Ikon biasa: logo 80% di atas latar krem
  local isi=$((biasa * 80 / 100))
  convert "$LOGO" -background "$LATAR" -alpha remove -alpha off \
    -resize "${isi}x${isi}" -gravity center -extent "${biasa}x${biasa}" "$dir/ic_launcher.png"
  cp "$dir/ic_launcher.png" "$dir/ic_launcher_round.png"

  # Ikon adaptif (Android 8+): logo 58% di tengah kanvas transparan, tetap di dalam zona aman
  local fg=$((adaptif * 58 / 100))
  convert "$LOGO" -resize "${fg}x${fg}" -background none \
    -gravity center -extent "${adaptif}x${adaptif}" "$dir/ic_launcher_foreground.png"
}

buat mdpi 48 108
buat hdpi 72 162
buat xhdpi 96 216
buat xxhdpi 144 324
buat xxxhdpi 192 432

echo "Ikon dibuat dari $LOGO di $RES"
