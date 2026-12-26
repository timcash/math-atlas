import {clipFor} from './film.js'
const $ = id => document.getElementById(id)
const {runs,slides,links} = await fetch('joints.json').then(r=>r.json())
const player = $('movie')
const names = ['Butt joint','Lap joint','T-joint']
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const duration = 14
let joint = 0, energy = 225, lesson = 333
const pressed = (id, index) => [...$(id).querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
function updateJoint(i) {
  joint=i
  pressed('joints',joint)
  $('explain').textContent='Explain the '+names[joint].toLowerCase()+' ↓'
}
function jump(i, phase, playing) {
  updateJoint(i)
  const go=()=>{
    player.currentTime=duration*(i+phase)
    if (playing) player.play().catch(()=>{})
    else player.pause()
  }
  if (player.readyState>=1) go()
  else player.onloadedmetadata=go
}
const phase = () => player.currentTime/duration%1
player.controls=false
$('bar').hidden=false
$('play').onclick=player.onclick=()=>player.paused?player.play().catch(()=>{}):player.pause()
player.onplay=()=>$('play').textContent='Pause'
player.onpause=()=>$('play').textContent='Play'
$('seek').oninput=()=>{
  player.pause()
  player.currentTime=Math.min(Number($('seek').value),duration*3-.04)
}
$('expand').onclick=()=>{
  if (document.fullscreenElement) document.exitFullscreen()
  else if ($('cinema').requestFullscreen) $('cinema').requestFullscreen()
  else player.webkitEnterFullscreen?.()
}
player.ontimeupdate=()=>{
  $('clock').textContent=Math.floor(player.currentTime)+' / 42 s'
  $('seek').value=player.currentTime
  if (!player.seeking && player.readyState>=2) updateJoint(Math.min(2,Math.floor(player.currentTime/duration)))
}
;[...$('joints').children].forEach((b,i)=>b.onclick=()=>jump(i,phase(),!player.paused))
;[...$('energy').querySelectorAll('button')].forEach((b,i)=>b.onclick=()=>{
  const pos=phase(), play=!player.paused
  energy=Number(b.textContent)
  pressed('energy',i)
  player.removeAttribute('poster')
  player.src='joints-'+energy+'.mp4'
  jump(joint,pos,play)
  compare()
})
const mm = x => (Math.abs(x)<.0005 ? 0 : x).toFixed(3)+' mm'
const times = runs[225][0].map(row=>row[0])
for (const time of times) $('time').add(new Option(time.toLocaleString('en-US')+' s',time))
$('time').value=1200
function freeze(t) {
  $('time').value=t
  const u=t<=10 ? t*.055 : t<=60 ? .55+(t-10)*.004 : .75+(t-60)*.15/1140
  jump(joint,t===1200 ? .946 : (Math.ceil(u*420+.00001)+.25)/420,false)
  compare()
}
$('during').onclick=()=>freeze(3)
$('end').onclick=()=>freeze(1200)
$('time').onchange=()=>freeze(Number($('time').value))
function compare() {
  const t=Number($('time').value)
  $('stamp').textContent='MATCHED SAMPLES    /    '+energy+' J/mm'
  $('snapshot').replaceChildren()
  runs[energy].forEach((samples,i)=>{
    const [,temp,peak,a,b,side,refined]=samples[times.indexOf(t)]
    const chart=document.createElement('div')
    chart.className='case'
    const line=(label,value,c='')=>`<div class="row ${c}"><span>${label}</span><span>${value}</span></div>`
    // Quadratic Bézier with a mirrored control height exactly traces
    // constant curvature at small slopes, at the same scale for all cases.
    const curve=v=>`M10 ${80-150*v} Q160 ${80+150*v} 310 ${80-150*v}`
    chart.innerHTML=`<h3>${names[i]}</h3>
      <svg viewBox="0 0 320 160" role="img" aria-label="Signed bow along the seam, magnified vertically 120 times" fill="none">
        <path d="M10 5H310M10 155H310M10 80H310M160 5V155" stroke="#393939"/>
        <path d="${curve(a)}" stroke="white" stroke-width="2" stroke-dasharray="6 4"/>
        <path d="${curve(b)}" stroke="#ff485e" stroke-width="2.6"/>
        <circle cx="160" cy="80" r="3" fill="white"/>
      </svg>` + line('Elastic bow',mm(a))+line('With yielding',mm(b),'yield')+
      (refined===undefined?'':line('1 mm grid check',mm(refined)))+
      line('Sideways bow',mm(side))+line('Hottest cell',Math.round(temp)+' °C')+line('Peak so far',Math.round(peak)+' °C')
    $('snapshot').append(chart)
  })
  $('finding').textContent=t===1200 ?
    'The T-joint bends in the opposite direction. The butt joint has the largest vertical bow here. Try 300 J/mm and compare it with 225 J/mm. A hotter seam need not leave a larger bend.' :
    'Compare the red curves now and again after cooling. The peak temperature records the history up to this sample.'
}
function button(title,onclick) {
  const b=document.createElement('button')
  b.textContent=title
  b.onclick=onclick
  return b
}
const order=slides.map((_,i)=>i)
const book=[...order.slice(308),...order.slice(0,308)]
for (const id of book) $('choices').add(new Option(slides[id].text[0],id))
function navigate(id) {
  player.pause()
  location.hash='lesson-'+(id+1)
  show(id,true)
}
function show(id,scroll=false) {
  lesson=id
  $('graph').href='atlas.html#lesson-'+(id+1)
  const {text,inputs,outputs}=slides[id]
  $('choices').value=id
  $('group').textContent='MATH ATLAS    /    '+text[1].toUpperCase()+'    /    '+(id+1)
  $('topic').textContent=text[0]
  $('formula').textContent=text[2]
  $('words').replaceChildren(...text.slice(3,6).filter(Boolean).map(step=>{
    const li=document.createElement('li')
    li.textContent=step
    return li
  }))
  $('flow').replaceChildren(...text.slice(6).map((t,i)=>{
    const a=document.createElement('span')
    a.textContent=i===1?'→  '+t+'  →':t
    return a
  }))
  for (const [box,ids] of [['before',inputs],['after',outputs]]) {
    $(box).replaceChildren(...ids.map(k=>button(slides[k].text[0],()=>navigate(k))))
    if (!ids.length) $(box).textContent=box==='before'?'Starting concept':'End of this branch.'
  }
  $('cases').replaceChildren()
  links.slice(0,3).forEach((ids,i)=>{
    if (ids.includes(id)) $('cases').append(button('↗ '+names[i],()=>{
      jump(i,phase(),true)
      history.pushState(null,'','#tools')
      $('tools').scrollIntoView()
    }))
  })
  const clip=clipFor(id)
  if (clip>=0) $('cases').append(button('▶ Watch animation',()=>{
    location.href='atlas.html#film-'+(id+1)
  }))
  if (links[3]?.includes(id)) $('cases').append(button('↗ Fixture tests',()=>{
    const fixture=({333:2,334:5,335:6,343:2,344:4,345:2,346:5})[id]||1
    location.href='fixtures.html#case-'+fixture
  }))
  if (scroll) $('slide').scrollIntoView({block:'start'})
}
function fromHash() {
  const id=Number(location.hash.match(/^#lesson-(\d+)$/)?.[1])-1
  if (slides[id]) {player.pause();show(id,true)}
}
$('explain').onclick=e=>{e.preventDefault();navigate(333+joint)}
$('choices').onchange=()=>navigate(Number($('choices').value))
$('previous').onclick=()=>navigate(book[(book.indexOf(lesson)+book.length-1)%book.length])
$('next').onclick=()=>navigate(book[(book.indexOf(lesson)+1)%book.length])
window.addEventListener('hashchange',fromHash)
updateJoint(0)
compare()
show(333)
fromHash()
if (!reduced && !location.hash) player.play().catch(()=>{})
