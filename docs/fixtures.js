const $=id=>document.getElementById(id)
import {lessons} from './film.js?v=blood1'
const slides=lessons()
import {sample} from './columns.js'
const value=(k,col,i)=>sample(index,k,col,i)
const film=$('movie')
const items=[
  ['Closed-form check','Which strips stay bent after release?',
    ['All three','Only the last','None'],1,
    'Bend three 240 × 120 × 8 mm strips to half, once and twice the curvature at which the surface first yields. Open all grips together.',
    'The first two spring flat. The last retains 5/16 of the loaded rise in the ideal theory. Multiplying 6.390 mm by 5/16 gives 1.996875 mm. The 128-layer calculation gives 1.996802 mm.',[339,340,341,342]],
  ['Model prediction','Will the butt joint stay flat after late release?',
    ['Yes','Ends rise','Ends drop'],1,
    'Heat the upper face of two plates joined edge to edge. The middle specimen opens at 5 s. The right one stays flat until 1,200 s.',
    'The closed grips supply about 19 N·m just before release. Removing that moment allows the ends to rise. Late release leaves slightly less bow than the free path here.',[333,343,345]],
  ['Symmetry check','What changes if the same heat comes from below?',
    ['Bow reverses','Bow disappears','Nothing changes'],0,
    'Reflect the butt joint’s source across its midplane. Compare each column with the Top case at exactly the same point on the timeline.',
    'Reflection preserves temperatures and swaps the sign of each vertical lever arm. Each bow and grip moment reverses sign. Maximum absolute stress stays the same.',[326,333,344]],
  ['Symmetry check','Can a straight joint still carry residual stress?',
    ['No','Only while held','Yes, even when free'],2,
    'Split the same total heat evenly across both faces of a butt joint at the same instant. Compare maximum stress and vertical bow after release.',
    'The bend cancels by symmetry. Across the width the hot seam and cooler neighbors still want different lengths. They can pull and push on one another even when the net moment is zero.',[322,323,344]],
  ['Model prediction','Does late release make the lap joint flatter?',
    ['Flatter','Same bow','Slightly more bow'],2,
    'Heat the toe of a 40 mm overlap. Both restrained specimens are flat while held. Compare their released shapes with the free specimen.',
    'Restraint changes which fibers yield. Here the late-release rise is a little greater than the free rise. Both grids give this direction. The tiny difference between the two release times is smaller than the grid sensitivity.',[334,343,345,346]],
  ['Model prediction','Where do the ends of the T-joint finish?',
    ['Below center','Level','Above center'],0,
    'Heat the foot of a vertical web. Compare the ends with the center at 5 s and at 1,200 s. Keep the sign of the offset in view.',
    'The upright web puts steel high above the heated region. The final through-height strain gradient points the other way from the top-heated butt joint. All three paths finish with the ends slightly down.',[326,335,345,346]]
]
const tabs=[...document.querySelectorAll('nav button')]
let index=0,frame=0,raf
const duration=14, fps=30, frames=duration*fps
const button=(label,fn)=>{
  const b=document.createElement('button')
  b.textContent=label
  b.onclick=fn
  return b
}
const fmt=x=>(Math.abs(x)<.0005?0:x).toFixed(3).replace('-','−')
function paint(i) {
  frame=i
  $('seek').value=i
  for(const b of $('checkpoints').children)b.setAttribute('aria-pressed',Number(b.dataset.step)===i)
  const seconds=+value(0,0,i).toFixed(3),temp=value(1,0,i)
  $('readout').textContent=index ? seconds+' s / '+Math.round(temp)+' °C' : i<120?'Bending':i<160?'Held':'Released'
  const names=index?['Free','Open 5 s','Open 1,200 s']:['½ yield','First yield','2× yield']
  $('rows').innerHTML=names.map((name,col)=>{
    const [bow,moment,stress,held]=[2,3,4,5].map(k=>value(k,col,i))
    return '<tr><td>'+names[col]+'</td><td>'+(held?'Held':'Free')+'</td><td class="red">'+fmt(bow)+'</td><td>'+fmt(moment)+'</td><td>'+Math.round(stress)+'</td></tr>'
  }).join('')
}
function jump(i,play=false) {
  if(!play) film.pause()
  paint(i)
  // Sample inside the encoded frame nearest the Blood state, on the
  // correct side of an instantaneous release even when seeking backwards.
  const n=Math.min(frames-1,Math.round(i*frames/200))
  film.currentTime=index*duration+(n+.25)/fps
  if(play) film.play().catch(()=>{})
}
function reveal(choice) {
  const item=items[index]
  const correct=item[3]
  $('result').textContent=(choice===undefined?'':choice===correct?'You got it. ':'Check the released shape. ')+item[2][correct]
  $('explain').textContent=item[5]
  $('response').hidden=false
  jump(180)
  $('response').scrollIntoView({block:'nearest'})
}
function select(k,i) {
  index=k
  tabs.forEach((b,n)=>b.setAttribute('aria-pressed',n===k))
  const [kind,question,answers,,setup,,lessons]=items[k]
  $('kind').textContent=kind.toUpperCase()+(k?'   /   225 J/mm':'   /   20 °C')
  $('question').textContent=question
  $('setup').textContent=setup+(k?' Each bonded section receives 225 J/mm.':'')+' The profile uses '+(k===0?6:k<4?120:500)+'× vertical magnification.'
  $('answers').replaceChildren(...answers.map((label,n)=>button(label,()=>{
    for(const [idx,b] of [...$('answers').children].entries()) b.setAttribute('aria-pressed',idx===n)
    reveal(n)
  })))
  $('response').hidden=true
  $('lessons').replaceChildren(...lessons.map(id=>{
    const a=document.createElement('a')
    a.href='joints.html#lesson-'+(id+1)
    a.textContent=slides[id].text[0]+' →'
    return a
  }))
  const stops=k?[['Heat',36],['5 s · held',79],['5 s · open',80],['1,200 s · held',159],['1,200 s · open',160]]:[['Start',0],['Half load',60],['Full load',159],['Released',160]]
  $('checkpoints').replaceChildren(...stops.map(([name,n])=>{
    const b=button(name,()=>jump(n))
    b.dataset.step=n
    return b
  }))
  jump(i)
}
function tick() {
  if(film.paused) return
  const elapsed=film.currentTime-index*duration
  if(elapsed>=duration-.004 || elapsed<0) jump(0,true)
  else if(!film.seeking){
    const i=Math.round(200*Math.floor(elapsed*fps+.00001)/frames)
    if(frame!==i) paint(i)
  }
  raf=requestAnimationFrame(tick)
}
film.onplay=()=>{ $('play').textContent='Pause';cancelAnimationFrame(raf);tick() }
film.onpause=()=>{ $('play').textContent='Play';cancelAnimationFrame(raf) }
film.onended=()=>jump(0,true)
$('seek').oninput=()=>jump(Number($('seek').value))
$('reveal').onclick=()=>reveal()
$('expand').onclick=()=>film.requestFullscreen?film.requestFullscreen():film.webkitEnterFullscreen?.()
$('play').onclick=film.onclick=()=>film.paused?film.play():film.pause()
document.addEventListener('keydown',e=>{
  if(e.target.matches('button,input,a'))return
  if(e.code==='Space'){e.preventDefault();$('play').click()}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')jump(Math.min(200,Math.max(0,frame+(e.key==='ArrowLeft'?-1:1))))
})
tabs.forEach((b,k)=>b.onclick=()=>{
  history.replaceState(null,'','#case-'+(k+1))
  select(k,frame)
})
if(film.readyState<1) await new Promise(resolve=>film.addEventListener('loadedmetadata',resolve,{once:true}))
film.controls=false
select(Number(location.hash.match(/^#case-([1-6])$/)?.[1]||1)-1,159)
