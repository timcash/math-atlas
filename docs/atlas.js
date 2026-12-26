import {clipFor} from './film.js'
const $=s=>document.querySelector(s),canvas=$('canvas'),c=canvas.getContext('2d'),movie=$('video')
const json=file=>fetch(file).then(r=>r.json())
const [{slides},{points,zones},samples]=await Promise.all(['joints.json','atlas-map.json','lab-samples.json'].map(json))
const N=slides.length,F=N+samples.length,red='#ff344b',tau=2*Math.PI
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const mix=(x,y,t)=>x+(y-x)*t
function fade(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const glyphs=['r ∧ J','v · n','−kx','Δp','τ','RaR̃','T(s)','∇²T','σ','ΔL','M','κᵣ','s²','ε','κ','κᵧ','κᵣ','Q','εₚ','Δb','g(x)','∂T/∂x','∇²T']
const edges=points.flatMap(({inputs},id)=>(id>=N&&id<F?inputs.slice(0,4):inputs).map(from=>[from,id]))
points.forEach(({lab},id)=>{if(lab<samples.length)edges.push([id,N+lab])})
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const sheet=new Image()
sheet.src='previews.jpg'
let w,h,portrait,pts,labels=[],focus=336,level=0,depth=0,phase=0,playing=true
let zoom=1,tx=0,ty=0,cam={x:0,y:0,z:1},last=0,frame=0,hover=-1
let gate=0,delta=0,lastWheel=0,gesture,drag,clock=0,media,origin=0,choice=0
const pointers=new Map()
function redraw(){if(!frame)frame=requestAnimationFrame(draw)}
sheet.onload=redraw
function resize(){
  const old=w
  w=innerWidth;h=innerHeight;portrait=w/h<.92
  const k=Math.min(devicePixelRatio,2)
  canvas.width=w*k;canvas.height=h*k;c.setTransform(k,0,0,k,0,0)
  if(old)home()
  redraw()
}
function text(str,x,y,size,color,math=false,max=1000){
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
  c.font=math?'italic '+size+'px "STIX Two Math",Georgia,serif':'500 '+size+'px system-ui'
  c.fillText(str,x,y,max)
}
function dot(x,y,r,ink){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=ink;c.fill()}
function line(a,b,ink,width=1){
  c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineWidth=width;c.strokeStyle=ink;c.stroke()
}
function zoneAt(i){
  return portrait?[w*(.261+i%2*.478),h*(.158+Math.floor(i/2)*.142+(i%2)*.022)]:[zones[i].x*w,zones[i].y*h]
}
function mapPoint([x,y]){return [w/2+(x-w/2)*cam.z+cam.x,h/2+(y-h/2)*cam.z+cam.y]}
function core(i){
  const [x,y]=zoneAt(i)
  return [(w/2-x)*3.55,(h/2-y)*3.55]
}
function near(x,y){
  let best=Infinity,id=-1
  zones.forEach((z,i)=>{
    const [a,b]=mapPoint(zoneAt(i))
    const d=Math.hypot((x-a)/w,(y-b)/h)
    if(d<best){best=d;id=i}
  })
  return id
}
function region(i,instant=false){
  zoom=3.55
  ;[tx,ty]=core(i)
  if(instant)cam={x:tx,y:ty,z:zoom}
  history.replaceState(null,'','#area-'+(i+1))
  redraw()
}
function home(){
  zoom=1;tx=ty=0;hover=-1
  history.replaceState(null,'','#map-337')
  redraw()
}
function project(){
  const f=fade(1,2.4,cam.z),k=.39+.61*f
  pts=points.map(({x,y,zone},i)=>{
    const [a,b]=zoneAt(zone)
    const jitter=i<N?0:clamp(w*.01,5,14)*(1-f)
    return [a+x*w*k+jitter*Math.sin(i*2.4),b+y*h*k*(portrait?.57+.38*f:1)+jitter*Math.cos(i*2.4)]
  })
}
function micro(id,x,y,size){
  const t=clock*.002
  c.save();c.translate(x,y)
  if(id>=263 && id<293||id>=308){
    const heat=id<276||id>=308&&id<=315||id===336
    for(let j=-2;j<=2;j++){
      c.beginPath()
      for(let n=-15;n<=15;n++){
        const a=n/15
        const z=heat?Math.exp(-8*(a-.55*Math.sin(t))**2)-.34:(a*a-.5)*(.7+.55*Math.cos(t))
        c.lineTo(size*(a+.06*j),size*(a*.2-z*.7+j*.11))
      }
      c.strokeStyle=j===2?red:'#bbb';c.lineWidth=1;c.stroke()
    }
  }else{
    // Animate the concept's own dependency count as a projected orbit.
    const n=Math.max(1,slides[id].inputs.length)
    for(let j=0;j<n;j++){
      const a=t+j*tau/n,tip=[size*Math.cos(a),.56*size*Math.sin(a)]
      line([0,0],tip,'#aaa');dot(...tip,2.7,j===0?red:'#fff')
    }
    dot(0,0,3,'#eee')
  }
  c.restore()
}
function graph(u){
  const [fx,fy]=mapPoint(pts[focus]),z=cam.z
  const markers=fade(1.35,1.8,z),eq=fade(2.03,2.64,z),anim=fade(3,3.45,z)
  const screen=pts.map(mapPoint).map(([x,y])=>[mix(fx,w/2,u)+(x-fx)*(1+u*3),mix(fy,h/2,u)+(y-fy)*(1+u*3)])
  const hubs=zones.map((_,i)=>mapPoint(zoneAt(i)))
  const lit=hover>=0?hover:focus
  const homeZone=near(w*.5,h*.5)
  if(level===0){
    const area=z<1.74?null:zones[homeZone]
    $('h1').textContent=area?.title||'Math Atlas'
    $('#math').textContent=area?area.count+' '+area.kind:N+' concepts   ·   '+samples.length+' simulators   ·   '+(points.length-F)+' films'
    $('footer').textContent=area?(portrait?'Tap a point to open  ·  Pinch to return':'Select a point or keep zooming    ·    Esc to return'):(portrait?'Tap a neighborhood or pinch to zoom':'Scroll to zoom    ·    Drag to pan    ·    Select a neighborhood')
  }
  c.save();c.globalAlpha=1-u
  const blend=.085+.38*fade(2,6,z)
  for(const [i,j] of edges){
    const [x,y]=screen[i],[xx,yy]=screen[j],a=points[i].zone,b=points[j].zone
    if(portrait&&z>3&&a!==homeZone&&b!==homeZone)continue
    const [hx,hy]=hubs[a],[kx,ky]=hubs[b]
    if(Math.max(x,xx,hx,kx)<0||Math.min(x,xx,hx,kx)>w||Math.max(y,yy,hy,ky)<0||Math.min(y,yy,hy,ky)>h)continue
    const active=i===lit||j===lit
    c.beginPath();c.moveTo(x,y)
    if(a===b)c.quadraticCurveTo(mix(hx,(x+xx)/2,.66),mix(hy,(y+yy)/2,.66),xx,yy)
    else{
      const u=mix(hx,x,blend),v=mix(hy,y,blend),s=mix(kx,xx,blend),t=mix(ky,yy,blend)
      const ax=(u+s)/2+(t-v)*.18,ay=(v+t)/2-(s-u)*.18
      c.quadraticCurveTo(u,v,(u+ax)/2,(v+ay)/2)
      c.quadraticCurveTo(ax,ay,(ax+s)/2,(ay+t)/2)
      c.quadraticCurveTo(s,t,xx,yy)
    }
    c.strokeStyle=active?'#ff344bb8':z>2?'#bbbbbb18':a===b?'#bcbcbc32':j>=N?'#ccc4':'#ccc2'
    c.lineWidth=active?1.3:.72;c.stroke()
  }
  for(const [id,[x,y]] of screen.entries()){
    if(x<0||x>w||y<0||y>h||portrait&&z>3&&points[id].zone!==homeZone)continue
    dot(x,y,id<N?clamp(w/540,1.35,2.5):clamp(w/285,2.5,4),id===lit?red:id>=N?'#fff':'#d0d0d0')
  }
  if(markers<1){
    c.globalAlpha=(1-u)*(1-markers)
    zones.forEach(({title,kind,count},i)=>{
      const [x,y]=hubs[i],size=portrait?clamp(w*.035,11,16):clamp(w*.014,13,24)
      const yy=y+(portrait?h*.035:h*.074)
      const max=portrait?w*.435:w*.218
      const col=hover===points.length+i||i===6||i===7?red:'#bcbcbc'
      c.fillStyle='#090909ee';c.fillRect(x-max/2,yy-size*.65,max,size*2.3)
      text(title,x,yy,size,'#fff',false,max)
      text(count+' '+kind,x,yy+size*1.17,size*.73,col,false,max)
      labels.push([x,(y+yy)/2,max/2,portrait?h*.062:h*.104,points.length+i])
    })
  }
  if(markers>0){
    c.globalAlpha=markers*(1-u)
    const taken=[]
    const ids=[...points.keys()].sort((a,b)=>(b===lit)-(a===lit)||(b>=N)-(a>=N))
    for(const id of ids){
      const [x,y]=screen[id],p=points[id],film=id>=N
      if(x<9||x>w-9||y<66||y>h-54||portrait&&z>3&&p.zone!==homeZone)continue
      const span=film?clamp(w*z*.057,52,154):clamp(w*.12,70,136)
      if(taken.some(([a,b,k])=>Math.abs(a-x)<(span+k)*.48&&Math.abs(b-y)<35+anim*71))continue
      taken.push([x,y,span])
      const size=clamp(span*.115,10,16),ty=y+size*.98
      const symbol=glyphs[id-N]||slides[film?p.inputs[0]:id].text[2]
      c.fillStyle='#090909ed'
      c.fillRect(x-span/2,ty-size*.57,span,size*(1.35+eq*1.4))
      text(p.title,x,ty,size,id===lit?red:'#fff',false,span-3)
      if(eq>0){
        c.globalAlpha=eq*(1-u)
        text(symbol,x,ty+size*1.42,size*1.12,'#ddd',true,span-5)
      }
      if(anim>0){
        c.globalAlpha=anim*(1-u)
        if(film&&sheet.naturalWidth){
          const pw=span*.97*anim,ph=pw*9/16
          const key=reduced?7:Math.floor(clock/193)%16
          c.drawImage(sheet,144*key,81*(id-N),144,81,x-pw/2,y-ph-5,pw,ph)
        }else if(!film)micro(id,x,y-24,span*.26)
      }
      labels.push([x,y-anim*span*.14,span/2,30+anim*span*.34,id])
      c.globalAlpha=markers*(1-u)
    }
  }
  c.restore()
}
function shape(u){
  const i=focus===268?0:clipFor(focus),angle=tau*phase,t=i===5?phase:(1-Math.cos(angle))/2
  const [x,y]=mapPoint(pts[focus]),cx=mix(x,w/2,u),cy=mix(y,h*.515,u)
  const k=u*Math.min(w*.372,h*.56)
  const project=(a,b,z)=>[cx+k*(.917*a+.399*b),cy+k*(.122*a-.279*b-.953*z)]
  c.save();c.globalAlpha=u
  if(i<0){
    // Animate the actual incoming and outgoing edges as two projected orbits.
    for(const side of [-1,1]){
      const ids=slides[focus][side<0?'inputs':'outputs']
      ids.forEach((id,n)=>{
        const a=angle+tau*n/ids.length
        const [px,py]=project(side*.68,.5*Math.cos(a),.44*Math.sin(a))
        line([cx,cy],[px,py],'#ffffff45')
        dot(px,py,4+Math.cos(a),'#eee')
        if(ids.length<5||Math.cos(a)>.78){
          text(slides[id].text[0],px,py-17,12,'#eee')
          labels.push([px,py,52,24,id])
        }
      })
    }
    dot(cx,cy,k*.08,red)
  }else{
    const field=i===0||i===5
    const z=a=>{
      if(i===0){const v=.035+.22*t;return .15*Math.exp(-a*a/(2*v))/Math.sqrt(v)}
      if(i===5)return .63*Math.exp(-17*(a+1.25-2.5*t)**2)
      const bend=[0,0,.55*t,.55*t,.63-.43*t,0,.55*t,.38*t][i]
      return bend*(a*a-.34)
    }
    const length=i===1 ? .84+.16*t : 1
    const point=(a,b,d)=>project(-1+(a+1)*length,b,z(a)+d)
    for(let n=-10;n<=10;n++){
      line(project(n/10,-.53,-.33),project(n/10,.53,-.33),'#ffffff13')
      line(project(-1,n/20,-.33),project(1,n/20,-.33),'#ffffff13')
    }
    if(i===1)line(project(.68,-.32,-.26),project(.68,-.32,.46),'#bbb')
    for(let j=0;j<=(field?16:6);j++){
      const b=field ? .36-.045*j : -.32,d=field ? 0 : -.12+.04*j
      const lit=field?j===8:(i===3||i===6)?Math.abs(d)*t>.047:j===6
      for(let n=0;n<56;n++){
        const a=n/28-1,aa=a+1/28,L=point(a,b,d),R=point(aa,b,d)
        const far=point(a,.32,d),end=point(aa,.32,d)
        if(!field){
          if(j===6){
            c.beginPath();c.moveTo(...L);for(const p of [R,end,far])c.lineTo(...p)
            c.fillStyle='rgb('+Array(3).fill(Math.round(73+62*Math.cos(a*2.5+t))).join(',')+')'
            c.fill()
            line(far,end,'#fff',1.6)
          }
          if(n%2===0)line(L,far,'#ffffff50')
          if(n===55)line(R,end,lit?red:'#bbb',1.3)
        }else if(n%2===0)line(L,project(a,b,0),'#ffffff28')
        line(L,R,lit?red:'#ddddddbb',lit?3:1.1)
      }
    }
  }
  c.restore()
  line([0,h-2],[phase*w,h-2],red,2)
}
function draw(now){
  frame=0
  const dt=last?Math.min(.05,(now-last)/1000):0;last=now
  const goal=level?1:0,e=reduced?1:1-Math.exp(-dt*10)
  depth=mix(depth,goal,e)
  if(Math.abs(depth-goal)<.002)depth=goal
  cam={x:mix(cam.x,tx,e),y:mix(cam.y,ty,e),z:mix(cam.z,zoom,e)}
  labels=[]
  c.clearRect(0,0,w,h)
  project()
  if(depth<1)graph(depth)
  if(depth>0&&focus<N){
    if(playing&&level===1&&!document.hidden)phase=(phase+dt/7)%1
    shape(depth)
    if(level===1)$('footer').textContent=slides[focus].text[3+Math.floor(phase*3)]
  }
  if(!level&&cam.z>3&&!reduced)clock+=dt*1000
  if(depth!==goal||level===1&&playing||!level&&cam.z>3&&!reduced||Math.abs(cam.x-tx)+Math.abs(cam.y-ty)+Math.abs(cam.z-zoom)>.001)redraw()
}
const labHint=()=>{
  if(focus===N+7)return 'C   Compare free and clamped'
  if(focus>=N+8&&focus<=N+10)return '↑ ↓   Heat input   ·   '+[150,225,300][choice]+' J/mm'
  if(focus===N+11)return '↑ ↓   Fixture   '+(choice+1)+' / 6'
  return '← →   Scrub   ·   Space   Pause'
}
function showMedia(row,t=0){
  media={...row}
  if(focus>=N+8&&focus<=N+10)media.file='joints-'+[150,225,300][choice]+'.mp4'
  if(focus===N+11)media.start=choice*14
  if(movie.getAttribute('src')!==media.file){
    movie.src=media.file
    movie.load()
  }
  movie.currentTime=media.start+t
  movie.setAttribute('aria-label',row.title||points[focus].title)
  if(playing)movie.play().catch(e=>{if(e.name!=='AbortError')playing=false})
  if(movie.readyState>=2)reveal()
  $('#sample').textContent=focus>=N&&focus<F?'Simulation replay   ·   '+labHint():''
}
function open(id){
  if(id>=points.length){region(id-points.length);return}
  const old=level
  if(old===2){movie.pause();movie.classList.remove('active')}
  if(!level||focus!==id)phase=0
  origin=old===1&&id>=F?1:0
  focus=id;level=id<N?1:2;hover=-1;delta=0;gate=performance.now()+400
  playing=!reduced
  document.body.classList.remove('overview')
  if(level===1){
    const [title,,eq]=slides[id].text
    $('h1').textContent=title;$('#math').textContent=eq
    $('footer').className=''
  }else{
    choice=id===N+11?0:1
    showMedia(id<F?samples[id-N]:points[id])
  }
  const hash=id<N?'lesson-'+(id+1):id<F?'sim-'+(id-N+1):'video-'+(id-F+1)
  history.replaceState(null,'','#'+hash)
  last=0;redraw()
}
function back(){
  if(!level){home();return}
  if(level===2){
    movie.pause();movie.classList.remove('active');$('#sample').textContent=''
    if(priorClip){
      const prev=priorClip;priorClip=null
      open(prev.id);origin=prev.origin
      return
    }
    if(origin){open(originLesson);return}
  }
  level=0;hover=-1;delta=0;gate=performance.now()+325
  document.body.classList.add('overview')
  $('footer').className='hint'
  history.replaceState(null,'',zoom<1.7?'#map-337':'#area-'+(near(w/2,h/2)+1))
  last=0;redraw()
}
let originLesson=336,priorClip=null
function descend(){
  if(level===0){
    if(hover>=0)open(hover)
    else if(zoom<1.8)region(7)
    else{
      const id=hit(w/2,h/2)
      open(id>=0?id:points.findIndex(p=>p.zone===near(w/2,h/2)))
    }
  }else if(level===2 && points[focus].lab<samples.length){
    priorClip={id:focus,origin}
    open(N+points[focus].lab)
  }else if(level===1){
    const clip=focus>=267&&focus<=269?focus-267+8:clipFor(focus)
    const id=clip>=0?F+clip:points.findIndex((p,i)=>i>=N&&p.inputs.includes(focus))
    if(id>=N){originLesson=focus;open(id)}
  }
}
function guard(){
  if(level!==2||movie.seeking||!playing)return
  if(movie.currentTime>=media.start+media.seconds-1/60||movie.ended){
    movie.currentTime=media.start
    movie.play().catch(()=>{playing=false})
  }
}
function reveal(){
  if(level===2&&!movie.seeking&&movie.currentTime>=media.start&&movie.currentTime<media.start+media.seconds)movie.classList.add('active')
}
movie.onloadeddata=movie.onseeked=reveal
movie.onended=movie.ontimeupdate=guard
function checkFrame(){
  guard()
  if(level===2&&!movie.paused)movie.requestVideoFrameCallback(checkFrame)
}
movie.onplay=()=>movie.requestVideoFrameCallback?.(checkFrame)
function toggle(){
  if(!level){descend();return}
  playing=!playing
  if(level===2){
    if(playing)movie.play().catch(()=>{playing=false})
    else movie.pause()
  }
  last=0;redraw()
}
function seek(sign){
  if(!level){
    const i=near(w/2,h/2)
    region((i+sign+zones.length)%zones.length)
    return
  }
  playing=false
  if(level===2){
    movie.pause()
    movie.currentTime=media.start+(movie.currentTime-media.start+media.seconds+sign*.25)%media.seconds
  }else phase=(phase+1+sign/28)%1
  redraw()
}
function hit(x,y){
  for(const [a,b,rx,ry,id] of labels)if(Math.abs(a-x)<=rx&&Math.abs(b-y)<=ry)return id
  if(level||cam.z<1.7)return -1
  let best=20,id=-1
  pts.forEach((pt,i)=>{
    const [a,b]=mapPoint(pt),d=Math.hypot(x-a,y-b)
    if(d<best){id=i;best=d}
  })
  return id
}
function wheel(d,x,y){
  const now=performance.now()
  if(now<gate)return
  if(now-lastWheel>240||d*delta<0)delta=0
  lastWheel=now
  if(level){
    delta+=d
    if(delta>45)back()
    else if(delta< -45)descend()
    return
  }
  const id=hit(x,y),old=zoom
  const z=clamp(zoom*Math.exp(clamp(-d*.005,-.38,.38)),1,14)
  if(d<0&&id>=0&&id<points.length&&cam.z>=3.4&&z>=4.9){open(id);return}
  zoom=z
  if(z===1){home();return}
  tx=clamp(tx+(x-w/2-tx)*(1-z/old),-w*z,w*z)
  ty=clamp(ty+(y-h/2-ty)*(1-z/old),-h*z,h*z)
  redraw()
}
addEventListener('wheel',e=>{
  e.preventDefault()
  wheel(e.deltaY*(e.deltaMode?18:e.ctrlKey?6:1),e.clientX,e.clientY)
},{passive:false})
const gap=()=>Math.hypot(...[0,1].map(k=>[...pointers.values()][0][k]-[...pointers.values()][1][k]))
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,[e.clientX,e.clientY])
  if(pointers.size===2){gesture=gap();drag=null}
  else drag={x:e.clientX,y:e.clientY,tx,ty,phase,moved:false}
}
canvas.onpointermove=e=>{
  const x=e.clientX,y=e.clientY
  if(pointers.has(e.pointerId))pointers.set(e.pointerId,[x,y])
  if(pointers.size===2){
    const [a,b]=pointers.values(),next=gap()
    wheel((gesture-next)*2,(a[0]+b[0])/2,(a[1]+b[1])/2);gesture=next;return
  }
  if(drag){
    const dx=x-drag.x,dy=y-drag.y
    if(Math.hypot(dx,dy)>4)drag.moved=true
    if(!drag.moved)return
    if(!level){tx=clamp(drag.tx+dx,-w*zoom,w*zoom);ty=clamp(drag.ty+dy,-h*zoom,h*zoom);cam.x=tx;cam.y=ty}
    else if(level===1){playing=false;phase=(drag.phase+dx/w+10)%1}
  }else{
    hover=hit(x,y)
    canvas.style.cursor=hover>=0||level?'pointer':'grab'
  }
  redraw()
}
canvas.onpointerup=e=>{
  pointers.delete(e.pointerId)
  if(drag&&!drag.moved){
    const id=hit(e.clientX,e.clientY)
    if(level===2)toggle()
    else if(id>=0)open(id)
    else if(level)descend()
  }
  drag=null
}
canvas.onpointercancel=e=>{pointers.delete(e.pointerId);drag=null}
addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return
  if(e.key==='Escape'||e.key==='-')back()
  else if(e.key==='Enter'||e.key==='+')descend()
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight')seek(e.key==='ArrowRight'?1:-1)
  else if(e.code==='Space'){e.preventDefault();toggle()}
  else if(e.key==='0'){priorClip=null;origin=0;back();home()}
  else if(level===2&&focus>=N+8&&focus<F&&['ArrowUp','ArrowDown'].includes(e.key)){
    const t=clamp(movie.currentTime-media.start,0,13.9)
    choice=clamp(choice+(e.key==='ArrowUp'?1:-1),0,focus===N+11?5:2)
    showMedia(samples[focus-N],t)
  }
  else if(level===2&&focus===N+7&&e.key.toLowerCase()==='c'){
    movie.pause();playing=false;movie.currentTime=movie.currentTime>=18?13.5:23.1
  }
  else if(e.key==='i')location.href='joints.html#lesson-'+(focus<N?focus+1:points[focus].inputs[0]+1)
})
addEventListener('resize',resize)
resize()
const initial=location.hash.match(/^#(lesson|film|video|sim|area)-(\d+)$/)
if(initial){
  const i=Number(initial[2])-1,kind=initial[1]
  if(kind==='area'&&zones[i])region(i,true)
  else{
    const id=kind==='video'?F+i:kind==='sim'?N+i:kind==='film'&&clipFor(i)>=0?F+clipFor(i):i
    if(points[id]){
      region(points[id].zone,true)
      open(id)
      if(kind==='film'){originLesson=i;origin=1}
    }
  }
}
gate=0
