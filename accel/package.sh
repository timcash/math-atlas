#!/bin/bash
# Stage both binaries and a minimal, locally signed application.
set -euo pipefail
cd "$(dirname "$0")/.."
out="$PWD/build/ga"
app="$PWD/build/Math Atlas.app"
mkdir -p "$app/Contents/"{MacOS,Resources}
cp Info.plist "$app/Contents/"
blood build --release atlas.main -o "$app/Contents/MacOS/MathAtlas"
blood build --release atlas.movie.main -o "$out/atlas-film"
ditto "$out/step4096.mlmodelc" "$app/Contents/Resources/step4096.mlmodelc"
ditto "$out/seam4096.mlmodelc" "$app/Contents/Resources/seam4096.mlmodelc"
cp "$out/seam.bin" "$out/weights.bin" "$app/Contents/Resources/"
rm -f "$app/Contents/Resources/atlas-map.json"
cp docs/previews.jpg docs/*.mp4 "$app/Contents/Resources/"
codesign --force -s - "$app"
codesign --force -s - "$out/atlas-film"
codesign --verify --strict "$app"
"$app/Contents/MacOS/MathAtlas" --neural-check
"$app/Contents/MacOS/MathAtlas" --weld-check
