import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {pass} from '../docs/span.js'
const run=pass(),peaks=[0,0,0]
for(let i=0;i<=240;i++){
  for(const [j,pads] of [2,3,5].entries()){
    const {w,peak}=run(8*i,pads)
    assert(Math.min(...w)>=0)
    for(let x=0;x<=80;x+=80/(pads-1))assert.equal(w[x],0)
    peaks[j]=Math.max(peak,peaks[j])
  }
}
assert.deepEqual(peaks.map(n=>n.toFixed(6)),['0.239917','0.074159','0.029926'])
assert.equal(run(0,2).peak,0)
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:'chrome',headless:true})
const base=process.argv[2]||'http://127.0.0.1:49876/'
try{
  for(const [width,height] of [[1360,820],[390,844]]){
    const errors=[]
    const p=await browser.newPage({viewport:{width,height}})
    p.setDefaultTimeout(13000)
    p.on('pageerror',e=>errors.push(e.message))
    const key=k=>p.keyboard.press(k)
    await p.goto(base+'#video-37')
    await p.waitForFunction(()=>document.querySelector('video.active')?.currentTime>0)
    await key('Space')
    await key('ArrowDown')
    await p.waitForFunction(()=>document.querySelector('video.active').currentTime===8)
    await p.getByText('Try the clamps').click()
    await p.waitForFunction(()=>location.hash==='#clamps')
    await key('Space')
    await p.getByRole('button',{name:'3',exact:true}).click()
    await key('5')
    await p.getByText('5 stations · 80 mm apart').waitFor()
    await p.getByText('True scale').click()
    await p.getByText('Enlarge').waitFor()
    await key('m')
    await key('h')
    await p.getByText('Top and bottom layers').waitFor()
    await key('2')
    await p.mouse.move(75,height*.53)
    await p.mouse.down()
    await p.mouse.move(75+width*.411,height*.53,{steps:10})
    await p.mouse.up()
    await p.waitForTimeout(400)
    if(process.env.SPAN_QA)await p.screenshot({path:process.env.SPAN_QA+'/gap'+width+'.png'})
    await key('Escape')
    await p.waitForFunction(()=>location.hash==='#video-37'&&document.querySelector('video.active')?.currentTime>=8)
    await p.goto(base+'?view=lab#clamps')
    await p.getByText('2 stations · 320 mm apart').waitFor()
    await key('Escape')
    await p.waitForFunction(()=>document.body.classList.contains('overview'))
    assert.deepEqual(errors,[])
    console.log(width,'chapter, lab, pad switch, heat, seek, return and direct link passed')
    await p.close()
  }
}finally{await browser.close()}
