#!/bin/bash
# Export one lesson by its one-based Atlas number, or all shots on the weld path.
set -euo pipefail
cd "$(dirname "$0")/.."
id=${1:?Pass a lesson number or weld}
out=${2:-build/topic-$id}
mkdir -p "$out"
out=$(cd "$out" && pwd)
ATLAS_TOPICS=1 ./films/bloodshot.sh --lint --fps 30
runner="$PWD/build/bloodshot/target/atlas_weld"
shots=("$id")
if [[ $id == weld ]]; then shots=(268 269 270 337 277 333 340 343 309 322 346); fi
list=$(mktemp "$out/.chapters.XXXXXX")
trap 'rm -f "$list"' EXIT
for topic in "${shots[@]}"; do
    [[ "$topic" =~ ^[1-9][0-9]*$ && "$topic" -le 347 ]] || { echo 'Use a lesson from 1 to 347' >&2; exit 1; }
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
