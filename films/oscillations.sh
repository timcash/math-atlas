#!/bin/bash
# Compose the projection study with the pendulum and cradle runs.
set -euo pipefail
cd "$(dirname "$0")/.."
out=${1:-build/oscillations}
./films/topic.sh 348 "$out"
ffmpeg -v error -i "$out/lesson-348.mp4" -ss 14 -t 14 -i docs/physics-lab.mp4 \
  -filter_complex '[0:v]fps=30,setsar=1[a];[1:v]hue=h=170,scale=1920:1080,fps=30,setsar=1[b];[a][b]concat=n=2:v=1:a=0[v]' \
  -map '[v]' -threads 4 -c:v libx264 -crf 19 -preset fast -an -pix_fmt yuv420p \
  -movflags +faststart -n "$out/oscillations.mp4"
