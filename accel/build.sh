#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p build/ga
# Raw benchmark exports are opt-in. The application uses the compiled models.
reports=/dev
if [[ ${ATLAS_MEASURE:-0} == 1 ]]; then reports=bench; mkdir -p "$reports"; fi
report_path() {
    if [[ $reports == bench ]]; then echo "bench/$1.csv"; else echo /dev/null; fi
}
export PY="${PY:-python3}"
blood build --release atlas.ga.main -o build/ga/bench
build/ga/bench train build/ga/weights.bin 2>"$(report_path training)"
"$PY" accel/export.py
swiftc -parse-as-library accel/Plan.swift -o build/ga/plan
build/ga/plan build/ga/{dot,gp,sandwich,step,wedge}*.mlmodelc >"$(report_path plan)"
build/ga/bench seam build/ga/seam.bin
"$PY" accel/export.py seam
build/ga/plan build/ga/seam4096.mlmodelc >"$(report_path weld-plan)"
bash accel/package.sh
