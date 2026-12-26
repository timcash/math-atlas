// With Playwright and Chrome installed, pass the Atlas base URL.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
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
    const hash=s=>p.waitForFunction(s=>location.hash==='#'+s,s)
    const click=async(x,y)=>{await p.waitForTimeout(720);await p.mouse.click(width*x,height*y)}
    await p.goto(base)
    await p.waitForFunction(()=>document.querySelector('#math').textContent.includes('37 films'))
    await p.mouse.move(width*.47,height*.47)
    await p.mouse.down()
    await p.mouse.move(width*.63,height*.55,{steps:8})
    await p.mouse.up()
    await click(.5,.48)
    await hash('area-18')
    await click(.5,.5)
    await hash('links-229')
    await key('Enter')
    await hash('lesson-229')
    await key('Enter')
    await p.waitForFunction(()=>document.querySelector('video.active')?.src.endsWith('category-sphere.mp4'))
    await key('Escape')
    await hash('lesson-229')
    await key('Escape')
    await hash('links-229')
    await p.goto(base+'?view=fixture#links-378')
    await p.getByText('Fixture tests',{exact:true}).waitFor()
    await key('ArrowDown')
    await key('Enter')
    await hash('sim-12')
    await p.waitForFunction(()=>document.querySelector('video.active')?.src.endsWith('fixtures.mp4'))
    await key('Escape')
    await hash('links-378')
    await p.goto(base+'?view=scan#template-scan-4')
    await p.getByText('Scanning weld bow',{exact:true}).waitFor()
    await click(.842,.51-1.5*(width<500?46:55)/height)
    await hash('links-365')
    assert.deepEqual(errors,[])
    console.log(width,'rotated sphere, centered category, film, paged fixture view and graph traversal passed')
    await p.close()
  }
}finally{await browser.close()}
