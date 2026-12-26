#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p build/ga bench
export PY="${PY:-python3}"
blood build --release atlas.ga.main -o build/ga/bench
build/ga/bench train build/ga/weights.bin 2>bench/training.csv
"$PY" accel/export.py
swiftc -parse-as-library accel/Plan.swift -o build/ga/plan
build/ga/plan build/ga/{dot,gp,sandwich,step,wedge}*.mlmodelc >bench/plan.csv
build/ga/bench seam build/ga/seam.bin
"$PY" accel/export.py seam
build/ga/plan build/ga/seam4096.mlmodelc >bench/weld-plan.csv
bash accel/package.sh
