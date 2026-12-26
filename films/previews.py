"""Make one 16-frame strip per terminal. No extra decoders during navigation."""
import json,subprocess
from pathlib import Path
root=Path('docs')
p=root/'atlas-map.json'
data=json.loads(p.read_text())
labs=[('physics-lab',7*i,7) for i in range(4)]+[('piano-action',0,7),('neural-lab',0,9),('03-welding',0,20),('weld',0,30)]+[('joints-225',14*i,14) for i in range(3)]+[('fixtures',0,14)]
for row,(slug,start,seconds) in zip(data['points'][347:],labs):
    row.update(file=slug+'.mp4',start=start,seconds=seconds)
# Keep the simulator sample sources separate from native film IDs.
(root/'lab-samples.json').write_text(json.dumps([dict(file=f+'.mp4',start=t,seconds=d) for f,t,d in labs])+'\n')
w,h,n=144,81,16
buf=bytearray()
for row in data["points"][347:]:
    duration=min(row["seconds"],30)
    result=subprocess.check_output(['ffmpeg','-v','error','-threads','2','-ss',str(row['start']),'-t',str(duration),'-i',str(root/row['file']),'-vf',f'fps={n}/{duration},scale=192:108,crop=144:81:24:14:exact=1,format=rgb24,tile={n}x1','-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','-'])
    assert len(result)==w*h*n*3,row['title']
    buf+=result
subprocess.run(['ffmpeg','-v','error','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{w*n}x{h*(12+len(data["points"])-359)}','-i','-','-frames:v','1','-q:v','3','-y',str(root/'previews.jpg')],check=True,input=buf)
