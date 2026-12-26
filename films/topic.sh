#!/bin/bash
# Export one lesson by its one-based Atlas number, or all shots on the weld path.
set -euo pipefail
cd "$(dirname "$0")/.."
id=${1:?Pass a lesson number or weld or algebra}
out=${2:-build/topic-$id}
mkdir -p "$out"
out=$(cd "$out" && pwd)
ATLAS_TOPICS=1 ./films/bloodshot.sh --lint --fps 30
runner="$PWD/build/bloodshot/target/atlas_weld"
shots=("$id")
if [[ $id == weld ]]; then shots=(268 269 270 337 277 333 340 343 309 322 346); fi
if [[ $id == algebra ]]; then shots=(243 244 245 246 247 248 249 250); fi
list=$(mktemp "$out/.chapters.XXXXXX")
trap 'rm -f "$list"' EXIT
count=$(python3 -c 'import sys;sys.path.insert(0,"templates");from compose import course;print(len(course()[0]))')
for topic in "${shots[@]}"; do
    [[ "$topic" =~ ^[1-9][0-9]*$ && "$topic" -le "$count" ]] || { echo "Use a lesson from 1 to $count" >&2; exit 1; }
    case "$topic" in
        268|269|270) n=$((topic-260)) ;;
        337) n=0 ;; 277) n=1 ;; 333) n=2 ;; 340) n=3 ;; 343) n=4 ;;
        309) n=5 ;; 322) n=6 ;; 346) n=7 ;;
        *) n=$((topic+10)) ;;
    esac
    file="$out/lesson-$topic.mp4"
    [[ ! -e "$file" ]] || { echo "Already exists: $file" >&2; exit 1; }
    [[ $(sysctl -n kern.memorystatus_vm_pressure_level) == 1 ]] || { echo "Memory pressure. Stopped before $topic." >&2; exit 1; }
    (cd build/bloodshot && "$runner" --fps 30 --shutter-samples 1 --from "$((7*n))s" --to "$((7*n+7))s" -o "$file")
    echo "file 'lesson-$topic.mp4'" >> "$list"
done
if [[ $id == weld ]]; then
    ffmpeg -v error -f concat -safe 1 -i "$list" -c copy -movflags +faststart -n "$out/From-Heat-to-Welding.mp4"
fi
if [[ $id == algebra ]]; then
    ffmpeg -v error -f concat -safe 1 -i "$list" -c copy -movflags +faststart -n "$out/Geometric-Algebra.mp4"
    ffmpeg -v error -i "$out/Geometric-Algebra.mp4" -i docs/physics-lab.mp4 -filter_complex '[0:v]fps=30,setsar=1[a];[1:v]scale=1920:1080,fps=30,setsar=1[b];[a][b]concat=n=2:v=1:a=0[v]' -map '[v]' -threads 4 -c:v libx264 -crf 20 -preset fast -an -pix_fmt yuv420p -movflags +faststart -n "$out/From-Vectors-to-Motion.mp4"
fi
