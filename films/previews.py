"""Make one 16-frame strip per terminal. No extra decoders during navigation."""
import json,subprocess
from pathlib import Path
root=Path('docs')
import sys
sys.path.insert(0,str(Path('templates').resolve()))
from compose import catalog,ordered
rows,films,labs=catalog()
cuts=labs+ordered(films+[dict(r['film']) for r in rows if r['film']['file']])
w,h,n=144,81,16
buf=bytearray()
for row in cuts:
    duration=min(row["seconds"],30)
    result=subprocess.check_output(['ffmpeg','-v','error','-threads','2','-ss',str(row['start']),'-t',str(duration),'-i',str(root/row['file']),'-vf',f'fps={n}/{duration},scale=192:108,crop=144:81:24:14:exact=1,format=rgb24,tile={n}x1','-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','-'])
    assert len(result)==w*h*n*3,row['title']
    buf+=result
subprocess.run(['ffmpeg','-v','error','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{w*n}x{h*(len(cuts))}','-i','-','-frames:v','1','-q:v','3','-y',str(root/'previews.jpg')],check=True,input=buf)
