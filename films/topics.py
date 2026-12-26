"""Stage the Atlas lessons as seven-second Bloodshot beats."""
import json
from pathlib import Path
import sys
sys.path.insert(0,str(Path('templates').resolve()))
from compose import catalog,course
slides,_=course()
print('namespace bloodshot.atlas_weld')
print('priv const COUNT:u64=',11+len(slides))
print('priv fn lesson(n:u64) -> Vec<str> { match n {')
for i,s in enumerate(slides):
    title,group,eq,*tail=s['text']
    def neighbor(side,fallback):
        return slides[s[side][0]]["text"][0] if s[side] else fallback
    row=[title,eq,neighbor("inputs",tail[3]),tail[4],neighbor("outputs",tail[5])]
    print(f'{i}=>'+json.dumps(row,ensure_ascii=False).replace('$','$$'))
print('_=>[] } }')

print('priv fn projection_cycles(id:u64) -> u64 { match id {')
for row in catalog()[0]:
    if row['scene']=='projection':
        print(f"{row['id']+11}=>{row['cycles']}")
print('_=>0 } }')
