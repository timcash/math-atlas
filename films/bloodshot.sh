#!/bin/bash
# Build an isolated Bloodshot film with the current Math Atlas equations.
set -euo pipefail
cd "$(dirname "$0")/.."
pin=d3585dc2473cb2bb86b89c405bec1aa82001fc01
bs="$PWD/build/bloodshot"
if [[ ! -d "$bs/.git" ]]; then
    git init -q "$bs"
    git -C "$bs" fetch --depth 1 https://github.com/anomalyco/bloodshot.git "$pin"
    git -C "$bs" checkout -q --detach FETCH_HEAD
fi
[[ $(git -C "$bs" rev-parse HEAD) == "$pin" ]] || { echo "Expected Bloodshot $pin at $bs" >&2; exit 1; }
if [[ ! -d "$bs/pkg/ui" ]]; then "$bs/scripts/bloodshot" setup; fi
leaf="$bs/src/examples/studies/atlas_weld"
mkdir -p "$leaf"
staging=$(mktemp -d "$bs/.atlas-stage.XXXXXX")
trap 'rmdir "$staging" 2>/dev/null || true' EXIT
# Bloodshot 0.1 builds films inside its own workspace. Keep the solvers
# single-sourced, importing only the equations and their small shared types.
stage_file() {
    local file="$leaf/$1.blood"
    local draft="$staging/$1"
    cat >"$draft"
    if cmp -s "$draft" "$file"; then rm "$draft"; else mv "$draft" "$file"; fi
}
if [[ ${ATLAS_SPAN:-0} == 1 ]]; then
    leaf="$bs/src/examples/studies/atlas_span"
    mkdir -p "$leaf"
    stage_file main <films/span/main.blood
    { echo 'namespace bloodshot.atlas_span'; sed '1d;/^pub fn span_report/,$d' src/span.blood; } | stage_file physics
    {
        echo 'namespace bloodshot.atlas_span'
        echo 'priv const INK: str = "'
        cat films/span/ink.metal
        echo '"'
    } | stage_file ink
    rmdir "$staging"
    trap - EXIT
    cd "$bs"
    ./scripts/bloodshot verify atlas_span
    if [[ $# -gt 0 ]]; then exec ./target/atlas_span "$@"; fi
    exit 0
fi
if [[ ${ATLAS_GLOBE:-0} == 1 ]]; then
    leaf="$bs/src/examples/studies/atlas_globe"
    mkdir -p "$leaf"
    stage_file main <films/globe.blood
    node films/globe.mjs | stage_file geometry
    rmdir "$staging"
    trap - EXIT
    cd "$bs"
    ./scripts/bloodshot verify atlas_globe
    if [[ $# -gt 0 ]]; then exec ./target/atlas_globe "$@"; fi
    exit 0
fi
stage_file main <films/weld/main.blood
if [[ ${ATLAS_TOPICS:-0} == 1 ]]; then
    python3 films/topics.py | stage_file topics
else
    printf 'namespace bloodshot.atlas_weld\npriv const COUNT:u64=8\npriv fn lesson(_i:u64) -> Vec<str> {[]}\npriv fn projection_cycles(_id:u64) -> u64 {0}\n' | stage_file topics
fi
{
    echo 'namespace bloodshot.atlas_weld'
    grep -E '^(@derive\(Copy\) pub struct W3 |priv fn xyz\()' src/welding.blood
    grep '^pub const HEAT_CAP:' src/thermal.blood
    sed '1d;/^pub fn joint_report/,$d' src/joint.blood
    sed '1d;/^pub fn fixture_report/,$d' src/springback.blood
} | stage_file physics
{
    echo 'namespace bloodshot.atlas_weld'
    echo 'priv const PLATE: str = "'
    sed '/^kernel void atlas_steel/,$d' films/weld/plate.metal
    cat films/weld/algebra.metal films/weld/projection.metal
    sed -n '/^kernel void atlas_steel/,$p' films/weld/plate.metal
    echo '"'
} | stage_file plate
rmdir "$staging"
trap - EXIT
cd "$bs"
./scripts/bloodshot verify atlas_weld
if [[ $# -gt 0 ]]; then exec ./target/atlas_weld "$@"; fi
