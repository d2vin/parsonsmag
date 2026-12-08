#!/usr/bin/env bash
# Downloads the original photos from S3 and writes web-sized copies into
# src/assets/photos/<artist>/NN.jpg, which the site imports directly.
#
# The originals are huge (some are 8000x11200 and ~30 MB), which made every
# uncached image request take seconds. These copies are capped at 2000px on
# the long edge, stripped of metadata, and progressive. Next.js then resizes
# them further per device and serves WebP.
#
# Requires ImageMagick (`convert`) and curl. Re-run after adding photos to S3,
# then add the new files to src/data/artists.ts.
set -euo pipefail

S3="https://parsonsb741d8855a96471f846f18b00684243d170441-dev.s3.us-east-2.amazonaws.com/public"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/src/assets/photos"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# artist-slug  S3 file names (in display order)
PHOTOS=(
  "zach-cooke     Untitled-3.jpg Untitled-2.jpg Untitled-4.jpg untitled-105.jpg"
  "nico-daniels   0.jpg 1.jpg 2.jpg 3.jpg 4.jpg 5.jpg 6.jpg 7.jpg 8.jpg"
  "kimani-worghs  1+(1).jpg 2+(1).jpg 3+(1).jpg 4+(1).jpg 5+(1).jpg"
  "pixelmouth     IMG_3024.jpg IMG_3026.jpg IMG_3035.jpg IMG_3037.jpg"
)

for row in "${PHOTOS[@]}"; do
  read -r slug files <<<"$row"
  mkdir -p "$OUT/$slug"
  i=1
  for file in $files; do
    dest="$OUT/$slug/$(printf '%02d' "$i").jpg"
    echo "$slug/$file -> ${dest#$ROOT/}"
    curl -fsSL "$S3/$file" -o "$TMP/src.jpg"
    # Decode very large originals at reduced scale (much faster, less memory).
    # Only for big files: in ImageMagick 6 this hint enlarges smaller images.
    hint=()
    if [ "$(identify -format '%[fx:max(w,h)]' "$TMP/src.jpg")" -gt 4000 ]; then
      hint=(-define jpeg:size=4000x4000)
    fi
    convert "${hint[@]}" "$TMP/src.jpg" \
      -auto-orient -colorspace sRGB -resize '2000x2000>' \
      -strip -interlace Plane -sampling-factor 4:2:0 -quality 82 \
      "$dest"
    i=$((i + 1))
  done
done
