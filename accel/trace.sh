#!/bin/bash
set -euo pipefail
root="$PWD/build/ga"
dir=$(mktemp -d "$root/trace.XXXXXX")
target=("$root/bench" smoke)
output=bench/events.csv
if [[ "${1:-}" == live ]]; then
    target=("$PWD/build/Math Atlas.app/Contents/MacOS/MathAtlas" --neural-check)
    output=bench/live-events.csv
elif [[ "${1:-}" == weld ]]; then
    target=("$root/atlas-film" weld "${2:-$dir/weld.mp4}" 1080 60 20)
    output=bench/weld-events.csv
fi
xcrun xctrace record --template "Core ML" --time-limit 25s --no-prompt --output "$dir/ga.trace" --launch -- "${target[@]}"
xcrun xctrace export --input "$dir/ga.trace" --xpath "/trace-toc/run[@number='1']/data/table[@schema='ane-hw-intervals-internal']" > "$dir/hardware.xml"
python3 - "$dir/hardware.xml" "$output" <<'PY'
import sys,xml.etree.ElementTree as ET,csv,collections
root=ET.parse(sys.argv[1])
db={v.get('id'):v for v in root.iter() if v.get('id')}
def get(r,k):
    v=r.find(k)
    return db[v.get('id') or v.get('ref')]
counts=collections.Counter()
with open(sys.argv[2],'w') as f:
    out=csv.writer(f,lineterminator='\n')
    out.writerow(['time_ns','duration_ns','event'])
    for row in root.iter('row'):
        event=get(row,'formatted-label').get('fmt')
        out.writerow([get(row,'start-time').text,get(row,'duration').text,event])
        counts[event]+=1
print(counts)
PY
