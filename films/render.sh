#!/bin/bash
# A process per concept bounds GPU and encoder lifetime on the Mac.
set -euo pipefail
cd "$(dirname "$0")/.."
./films/bloodshot.sh --lint --fps 60
bs="$PWD/build/bloodshot"
runner="$bs/target/atlas_weld"
out="${1:-$PWD/build/weld-film}"
mkdir -p "$out"
cd "$out"
out="$PWD"
names=(heat-diffusion thermal-expansion curvature yielding springback weld-heating plastic-strain residual-bow)
if [[ -e Why-Welds-Bend.mp4 ]]; then echo "Choose a fresh output directory" >&2; exit 1; fi
# Resume only the same staged source, never splice old footage into a new edit.
version=$(cat "$bs/src/examples/studies/atlas_weld/"*.blood | shasum -a 256)
if [[ -f .source && "$(cat .source)" != "$version" ]]; then
    echo "Source changed. Choose a new output folder." >&2
    exit 1
fi
if [[ ! -f .source && -n "$(find . -maxdepth 1 -name '*.mp4' -print -quit)" ]]; then
    echo "Use a directory without existing movies" >&2
    exit 1
fi
echo "$version" >.source
: > shots.txt
for i in "${!names[@]}"; do
    file="0$((i+1))-${names[i]}.mp4"
    if [[ "$(sysctl -n kern.memorystatus_vm_pressure_level)" != 1 ]]; then
        echo "Paused before $file due to memory pressure. Retry using the same directory." >&2
        exit 1
    fi
    if [[ ! -f "$file" ]]; then
        (cd "$bs" && "$runner" --fps 60 --shutter-samples 2 \
            --from "$((7*i))s" --to "$((7*i+7))s" -o "$out/$file")
    fi
    echo "file '$file'" >>shots.txt
done
ffmpeg -loglevel error -f concat -safe 1 -i shots.txt -c copy -movflags +faststart -n Why-Welds-Bend.mp4
