// On a Mac with Playwright, Chrome, FFmpeg and the Samantha system voice.
// Start a local server for docs/ first. All intermediates stay in build/.
import {createRequire} from 'node:module'
import {spawnSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
const {chromium}=createRequire(import.meta.url)('playwright')
const out=path.resolve('build/workshop')
fs.mkdirSync(out,{recursive:true})
const run=(cmd,args)=>{
  const q=spawnSync(cmd,args,{encoding:'utf8'})
  if(q.status!==0) throw Error(q.stderr||String(q.error))
  return q.stdout||q.stderr
}
const scenes=run('build/ga/bench',['workshop']).trim().split('\n').map(s=>s.split('\t'))
const b=await chromium.launch({channel:'chrome',headless:true})
const size={width:1280,height:720}
const takes=new Map()
async function capture(){
  const ctx=await b.newContext({viewport:size,recordVideo:{dir:out,size}})
  const now=Date.now(),p=await ctx.newPage()
  for(const [i,key] of ['harmonic-1','harmonic-2','harmonic-3','harmonic-4','harmonic-5','columns-5','scan-5','scan-6','word-5'].entries()){
    await p.goto((process.argv[2]||'http://127.0.0.1:49876/')+'atlas.html?take='+i+'#template-'+key)
    await p.waitForTimeout(840)
    takes.set(key,[out+'/graph.webm',(Date.now()-now)/1000])
    if(i===0){await p.waitForTimeout(3600);await p.mouse.click(128,566)}
    if(i===1){await p.waitForTimeout(2900);await p.locator('#search').pressSequentially('Harmonic motion',{delay:130})}
    if(i===7){await p.waitForTimeout(4100);await p.locator('nav button').last().click()}
    await p.waitForTimeout(11500-(i===0?3600:i===1?4900:i===7?4100:0))
  }
  await ctx.close()
  await p.video().saveAs(out+'/graph.webm')
}
await capture()
const page=await b.newPage({viewport:{width:1920,height:1080}})
let total=0
for(const [i,[clip,offset,title,fields,caption,voice]] of scenes.entries()){
  const base=out+'/'+i,key=(i+1).toString().padStart(2,'0')
  const [file,start]=takes.get(clip)||['docs/'+clip,Number(offset)]
  run('say',['-v','Samantha','-r','169','-o',base+'.aiff',voice])
  const duration=Number(run('afinfo',[base+'.aiff']).match(/duration: ([\d.]+)/)[1])
  const sec=Math.ceil(duration+.7)
  total+=sec
  const section=i<6?'ZOOM   /   '+key+'   OF   06':i<10?'APPLICATION   /   PHYSICS':i<14?'APPLICATION   /   CODE':'MATH ATLAS   /   BUILD'
  await page.setContent(`<!doctype html><style>
    *{box-sizing:border-box}body{background:#111113;color:#f4f3f2;font:32px system-ui;margin:0}
    main{position:absolute;left:70px;top:65px;width:499px;height:805px}
    small{color:#ff4256;font:23px Menlo;letter-spacing:2px}
    h1{font-size:65px;line-height:1.04;letter-spacing:-3px;max-width:485px;font-weight:540;margin:48px 0 68px}
    pre{font:28px/1.63 Menlo;color:#d5d3d1;border-left:3px solid #ff344b;padding-left:22px;white-space:pre-wrap}
    aside{font:24px Menlo;color:#969698;position:absolute;left:606px;top:65px;letter-spacing:1px}
    footer{position:absolute;top:899px;left:70px;width:1780px;border-top:1px solid #373739;padding-top:36px;font-size:38px;letter-spacing:-.6px}
    b{display:inline-block;margin-right:9px;height:5px;width:23px;background:#474749}
    section{position:absolute;bottom:8px}
    </style><main><small>${section}</small><h1></h1><pre></pre><section>${scenes.map((_,j)=>'<b style="background:'+(j===i?'#ff334b':j<i?'#e2e2e4':'#474749')+'"></b>').join('')}</section></main><aside>MATH ATLAS &nbsp; / &nbsp; FROM SYMBOL TO APPLICATION</aside><footer></footer>`)
  await page.locator('h1').evaluate((e,v)=>e.textContent=v,title)
  await page.locator('pre').evaluate((e,v)=>e.textContent=v,fields.replaceAll('|','\n'))
  await page.locator('footer').evaluate((e,v)=>e.textContent=v,caption)
  await page.screenshot({path:base+'.png'})
  const filter='[1:v]fps=30,scale=1280:720,setsar=1,tpad=stop_mode=clone:stop_duration=15[clip];[0:v][clip]overlay=600:145,fade=in:d=0.19,fade=out:st='+(sec-.22)+':d=0.22[v];[2:a]adelay=300:all=1,apad,aresample=48000[a]'
  run('ffmpeg',['-v','error','-y','-loop','1','-framerate','30','-i',base+'.png','-ss',String(start),'-t',String(Math.min(sec,takes.has(clip)?11.1:sec)),'-i',file,'-i',base+'.aiff','-filter_complex',filter,'-map','[v]','-map','[a]','-t',String(sec),'-pix_fmt','yuv420p','-c:v','libx264','-threads','4','-preset','veryfast','-crf','18','-c:a','alac',base+'.mov'])
  console.log(title,sec,total)
}
await b.close()
fs.writeFileSync(out+'/shots',scenes.map((_,i)=>"file '"+i+".mov'").join('\n'))
run('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',out+'/shots','-c:v','copy','-c:a','aac','-b:a','144k','-movflags','+faststart',out+'/workshop.mp4'])
