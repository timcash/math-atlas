#!/bin/bash
# Run from any directory. All renders and the printable panels share one rig.
set -euo pipefail
cd "$(dirname "$0")/../.."
root="$PWD"
out="$root/build/span-film"
mkdir -p "$out/panels"
ATLAS_SPAN=1 ./films/bloodshot.sh
cd build/bloodshot
./target/atlas_span --stills "$out/panels" --at 7s,15s,20s,31s,39s,47s,52s,63s,70s,79s,84s,90s,97s,110s,118s,121s --shutter-samples 1
./target/atlas_span --fps 30 --shutter-samples 1 -o "$out/frames.mp4"
cd "$root"
# Reuse the actual beat names as local MP4 chapters.
python3 - <<'PY' >"$out/markers.ffmeta"
import re
from pathlib import Path
script=Path('films/span/main.blood').read_text().split('priv fn caption')[0]
names=re.findall(r'=>"([^"]+)"',script)
assert len(names)==16
print(';FFMETADATA1')
for i,name in enumerate(names):
    print(f'[CHAPTER]\nTIMEBASE=1/1000\nSTART={8000*i}\nEND={8000*(i+1)}\ntitle={name}')
PY
ffmpeg -v error -y -i "$out/frames.mp4" -f ffmetadata -i "$out/markers.ffmeta" -map_metadata 1 -map_chapters 1 -c copy -movflags +faststart "$out/Between-the-Clamps.mp4"
ffmpeg -v error -y -i "$out/Between-the-Clamps.mp4" -c:v libx264 -crf 17 -preset fast -pix_fmt yuv420p -threads 4 -force_key_frames 'expr:gte(t,n_forced*8)' -movflags +faststart "$out/between-clamps.mp4"
