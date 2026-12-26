#!/bin/bash
# Run on a Mac with a window server. The player check opens a temporary window.
set -eu
cd "$(dirname "$0")/.."
mkdir -p build/ga
clang -fobjc-arc -DATLAS_CLIP_TEST -framework AppKit -framework AVFoundation \
  -framework CoreMedia -framework QuartzCore accel/clip.m -o build/ga/clip-test
node --input-type=module <<'JS'
import {graphData,lessons} from './docs/film.js'
import {execFileSync} from 'node:child_process'
const {points,samples}=graphData()
const args=points.slice(lessons().length+samples.length).flatMap(f=>[f.file,String(f.start),String(f.seconds)])
execFileSync('build/ga/clip-test',args,{stdio:'inherit'})
JS
