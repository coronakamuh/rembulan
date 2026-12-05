#!/usr/bin/env bash
# Membuat ikon aplikasi Android dari logo.png: logo emas di atas lingkaran hitam, sisi luar lingkaran transparan.
# Jalankan dari akar repo (butuh ImageMagick dan Python 3 dengan Pillow):
#   bash android/buat-ikon.sh
set -euo pipefail

LOGO="${1:-logo.png}"
RES="android/app/src/main/res"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# 1. Bulatkan logo: lingkaran hitam yang pas membungkus seluruh logo (termasuk daun di sisi kanan).
#    bulat.png = lingkaran hitam + logo, luar lingkaran transparan. depan.png = logo saja, kanvas dan titik tengah sama.
python3 - "$LOGO" "$TMP/bulat.png" "$TMP/depan.png" <<'PY'
import sys
from PIL import Image, ImageDraw

sumber, keluar_bulat, keluar_depan = sys.argv[1:4]
logo = Image.open(sumber).convert("RGBA")
mask = logo.getchannel("A").point(lambda v: 255 if v > 20 else 0)
x0, y0, x1, y1 = mask.getbbox()
cx, cy = (x0 + x1 - 1) / 2, (y0 + y1 - 1) / 2
m = mask.load()
jauh = 0
for y in range(y0, y1):
    for x in range(x0, x1):
        if m[x, y]:
            jauh = max(jauh, (x - cx) ** 2 + (y - cy) ** 2)
radius = (jauh ** 0.5) * 1.04  # sedikit lebih besar dari titik terjauh logo

S = 1024
skala = S / (2 * radius)
isi = logo.resize((max(1, round(logo.width * skala)), max(1, round(logo.height * skala))), Image.LANCZOS)
ox, oy = round(S / 2 - cx * skala), round(S / 2 - cy * skala)
lapis = Image.new("RGBA", (S, S), (0, 0, 0, 0))
lapis.paste(isi, (ox, oy))

bulat = Image.alpha_composite(Image.new("RGBA", (S, S), (0, 0, 0, 255)), lapis)
topeng = Image.new("L", (S * 2, S * 2), 0)
ImageDraw.Draw(topeng).ellipse((0, 0, S * 2 - 1, S * 2 - 1), fill=255)
bulat.putalpha(topeng.resize((S, S), Image.LANCZOS))

bulat.save(keluar_bulat)
lapis.save(keluar_depan)
PY

# folder, ukuran ikon biasa (px), ukuran kanvas ikon adaptif (px)
buat() {
  local d="$1" biasa="$2" adaptif="$3"
  local dir="$RES/mipmap-$d"
  mkdir -p "$dir"

  # Ikon biasa dan bulat: lingkaran hitam penuh, luar transparan
  convert "$TMP/bulat.png" -resize "${biasa}x${biasa}" "$dir/ic_launcher.png"
  cp "$dir/ic_launcher.png" "$dir/ic_launcher_round.png"

  # Ikon adaptif (Android 8+): latar hitam polos (ic_launcher_background di colors.xml) dan logo 60% di tengah
  # kanvas transparan, tetap di dalam zona aman
  local fg=$((adaptif * 60 / 100))
  convert "$TMP/depan.png" -resize "${fg}x${fg}" -background none \
    -gravity center -extent "${adaptif}x${adaptif}" "$dir/ic_launcher_foreground.png"
}

buat mdpi 48 108
buat hdpi 72 162
buat xhdpi 96 216
buat xxhdpi 144 324
buat xxxhdpi 192 432

echo "Ikon dibuat dari $LOGO di $RES"
