// Run with Playwright and Chrome. Pass a local docs/ URL or the homepage.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:'chrome',headless:true})
const base=process.argv[2]||'http://127.0.0.1:49876/'
const errors=[]
const source=readFileSync('src/columns.blood','utf8').trimEnd().split('\n')
try{
  for(const width of [1280,390]){
    const p=await browser.newPage({viewport:{width,height:width===390?844:720}})
    p.setDefaultTimeout(12000)
    p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
    p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push([r.status(),r.url()])})
    let take=0
    async function visit(hash){
      await p.goto(base+'?qa='+ ++take+'#'+hash,{waitUntil:'domcontentloaded'})
      await p.waitForFunction(()=>document.querySelector('h1').textContent!=='Math Atlas'||document.querySelector('#math').textContent.includes('366 concepts')||document.querySelector('video').src)
    }
    for(let n=1;n<=6;n++){
      await visit('template-harmonic-'+n)
      if(n===6)await p.waitForFunction(()=>document.querySelector('video.active')?.currentTime>.15)
      if(n===4||n===5)assert.equal(await p.locator('h1').textContent(),'Harmonic motion')
    }
    await visit('template-scan-5')
    await p.keyboard.press('Enter')
    await p.locator('#source pre .active').first().waitFor()
    assert.deepEqual(await p.locator('#source pre span').evaluateAll(els=>els.map(el=>el.textContent.trimEnd())),source)
    for(const fn of ['word','pack_columns','unpack_columns','fixture_columns','column_export','bow_sum']){
      await p.getByRole('button',{name:fn,exact:true}).click()
      assert.ok((await p.locator('pre .active').first().textContent()).includes('fn '+fn+'('))
    }
    for(let i=0;i<3;i++)await p.keyboard.press('Escape')
    await p.locator('#search').fill('bow_sum')
    await p.keyboard.press('Enter')
    assert.ok(p.url().endsWith('#links-364'))
    await p.keyboard.press('Enter')
    await p.keyboard.press('Enter')
    assert.ok(p.url().endsWith('#template-scan-6'))
    await visit('template-workshop-6')
    await p.getByText('Play with narration').click()
    await p.waitForFunction(()=>{const v=document.querySelector('video.active');return v&&!v.muted&&v.currentTime>.25&&v.duration>=142})
    await p.keyboard.press('Escape')
    assert.equal(await p.locator('#sample').textContent(),'')
    await visit('template-distortion-6')
    await p.waitForFunction(()=>document.querySelector('video.active')?.src.endsWith('weld-course.mp4'))
    if(width===1280){
      const docs=base.includes('github.io')?'https://timcash.github.io/math-atlas/':base
      for(const path of ['fixtures','joints','plate']){
        await p.goto(docs+path+'.html',{waitUntil:'domcontentloaded'})
        if(path==='fixtures')await p.waitForFunction(()=>document.querySelector('#rows').children.length>=3)
        await p.waitForTimeout(400)
      }
    }
    await p.close()
    console.log(width,'six levels, source fidelity and navigation, tutorial audio, welding OK')
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
