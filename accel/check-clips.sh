#!/bin/bash
# Run on a Mac with a window server. The player check opens a temporary window.
set -eu
cd "$(dirname "$0")/.."
mkdir -p build/ga
clang -fobjc-arc -DATLAS_CLIP_TEST -framework AppKit -framework AVFoundation \
  -framework CoreMedia -framework QuartzCore accel/clip.m -o build/ga/clip-test
build/ga/clip-test
