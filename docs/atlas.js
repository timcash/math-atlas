import {chapters,sources,clipFor} from './film.js'
const $ = tag=>document.querySelector(tag)
const canvas=$('canvas'), c=canvas.getContext('2d'), movie=$('video')
const {slides}=await fetch('joints.json').then(r=>r.json())
const tau=2*Math.PI, red='#ff344b', clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const mix=(x,y,t)=>x+(y-x)*t
const glyphs=['s²','ε','κ','κᵧ','κᵣ','Q','εₚ','Δb']
const featured=chapters.map(([lesson])=>lesson-1)
const groups=[...new Set(slides.map(s=>s.text[1]))]
const edges=slides.flatMap((s,id)=>s.inputs.map(from=>[from,id]))
let w,h,portrait,pts,labels=[],focus=336,level=0,depth=0,phase=0,playing=true
let zoom=1,tx=0,ty=0,cam={x:0,y:0,z:1},last=0,frame=0,hover=-1
let gate=0,delta=0,lastWheel=0,gesture,drag
const pointers=new Map()
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function redraw(){if(!frame)frame=requestAnimationFrame(draw)}
function resize(){
  w=innerWidth;h=innerHeight;portrait=w/h<1.05
  const k=Math.min(devicePixelRatio,2)
  canvas.width=w*k;canvas.height=h*k;c.setTransform(k,0,0,k,0,0)
  const slots=portrait ? [[0,0],[1,0],[0,1],[1,1],[0,2],[1,2],[0,3],[1,3]]
    : [[0,0],[1,0],[2,0],[3,0],[3,1],[0,1],[1,1],[2,1]]
  const anchors=slots.map(([x,y])=>portrait ? [(.27+x*.46)*w,(.207+y*.201)*h]
    : [(.148+x*.235)*w,(.36+y*.351+(x%2?-1:1)*.041)*h])
  // Preserve the dependency graph. Cluster secondary topics around their
  // nearest featured descendant and place other families on the outer orbit.
  const owner=new Map(), queue=[]
  sources.forEach((ids,i)=>ids.forEach(id=>{owner.set(id,i);queue.push(id)}))
  for (const id of queue) for(const j of slides[id].inputs) {
    if(!owner.has(j)){owner.set(j,owner.get(id));queue.push(j)}
  }
  const seen=new Map()
  pts=slides.map(({text},id)=>{
    const i=featured.indexOf(id)
    if(i>=0)return anchors[i]
    const family=groups.indexOf(text[1]),j=owner.get(id),key=j??(family+8)
    const n=seen.get(key)||0;seen.set(key,n+1)
    const a=family*tau/groups.length
    const [x,y]=j===undefined?[w*(.5+.71*Math.cos(a)),h*(.5+.72*Math.sin(a))]:anchors[j]
    const r=(.052+.013*Math.sqrt(n))*Math.min(w,h)
    const b=n*2.39996+key
    return [x+r*Math.cos(b),y+r*Math.sin(b)]
  })
  redraw()
}
function text(str,x,y,size,color,math=false){
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
  c.font=math?'italic '+size+'px "STIX Two Math",Georgia,serif':'500 '+size+'px system-ui'
  c.fillText(str,x,y)
}
function dot(x,y,r,ink){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=ink;c.fill()
}
function line(a,b,ink,width=1){
  c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineWidth=width;c.strokeStyle=ink;c.stroke()
}
function mapPoint([x,y]){
  return [w/2+(x-w/2)*cam.z+cam.x,h/2+(y-h/2)*cam.z+cam.y]
}
function graph(u){
  const [fx,fy]=mapPoint(pts[focus])
  const screen=pts.map(mapPoint).map(([x,y])=>[mix(fx,w/2,u)+(x-fx)*(1+u*3),mix(fy,h/2,u)+(y-fy)*(1+u*3)])
  const lit=hover>=0?hover:focus
  c.save();c.globalAlpha=1-u
  for(const active of [false,true]){
    c.beginPath()
    for(const [a,b] of edges){
      if((a===lit||b===lit)!==active)continue
      const [x,y]=screen[a],[xx,yy]=screen[b]
      if(Math.max(x,xx)<0||Math.min(x,xx)>w||Math.max(y,yy)<0||Math.min(y,yy)>h)continue
      c.moveTo(x,y)
      c.bezierCurveTo(mix(x,xx,.48),y,mix(x,xx,.52),yy,xx,yy)
    }
    c.strokeStyle=active?'#ff3249a8':'#c6c6c617';c.lineWidth=active?1.5:.8;c.stroke()
  }
  const size=clamp(Math.min(w,h)*.037,16,34)*clamp(cam.z,.6,1.35)
  const taken=[]
  for(const [id,[x,y]] of screen.entries()){
    if(x<0||y<0||x>w||y>h||featured.includes(id))continue
    dot(x,y,clamp(1.65*cam.z,1.2,4),id===lit?red:clipFor(id)>=0?'#fff':'#999')
  }
  for(const [i,id] of featured.entries()){
    const [x,y]=screen[id],col=id===lit?red:'#f0f0f0'
    dot(x,y,size*1.3,'#090909')
    c.beginPath();c.arc(x,y,size*1.25,0,tau);c.strokeStyle=id===lit?red:'#535353';c.lineWidth=1;c.stroke()
    text(glyphs[i],x,y,size*1.06,col,true)
    if(cam.z>.67){
      const name=chapters[i][1],ny=y+size*1.35+15
      c.fillStyle='#090909eb';c.fillRect(x-74,ny-10,148,21)
      text(name,x,ny,clamp(size*.58,12,17),col)
      labels.push([x,ny,72,13,id])
    }
    labels.push([x,y,size*1.35,size*1.35,id])
    taken.push([x,y])
  }
  for(const id of [lit,...screen.keys()]){
    if(featured.includes(id)||(id!==lit&&cam.z<1.25))continue
    const [x,y]=screen[id]
    if(x<60||x>w-60||y<80||y>h-40||taken.some(([a,b])=>Math.abs(x-a)<150&&Math.abs(y-b)<56))continue
    const str=slides[id].text[0]
    c.fillStyle='#090909ed';c.fillRect(x-78,y-32,156,21)
    text(str,x,y-21,12,id===lit?red:'#ddd')
    labels.push([x,y-21,78,12,id]);taken.push([x,y])
  }
  c.restore()
}
function shape(u){
  const i=clipFor(focus),angle=tau*phase,t=i===5?phase:(1-Math.cos(angle))/2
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
  if(depth<1)graph(depth)
  if(depth>0){
    if(playing&&level===1&&!document.hidden) phase=(phase+dt/7)%1
    shape(depth)
    if(level===1){
      const caption=slides[focus].text[3+Math.floor(phase*3)]
      if($('footer').textContent!==caption)$('footer').textContent=caption
    }
  }
  if(depth!==goal || (level===1&&playing) || Math.abs(cam.x-tx)+Math.abs(cam.y-ty)+Math.abs(cam.z-zoom)>.001)redraw()
}
function setLevel(n,id=focus){
  const clip=clipFor(id)
  if(n===2&&clip<0)return
  if(focus!==id||(!level&&n===1))phase=0
  const [x,y]=mapPoint(pts[id])
  if(n===0&&((level===0&&focus!==id)||x<0||x>w||y<0||y>h)){
    tx=(w/2-pts[id][0])*zoom;ty=(h/2-pts[id][1])*zoom
  }
  focus=id;level=n;hover=-1;delta=0;gate=performance.now()+350
  playing=n>0&&!reduced
  const [title,,eq]=slides[id].text
  $('h1').textContent=n?title:'Why welds bend'
  $('#math').textContent=n?eq:''
  $('footer').className=n?'':'hint'
  $('footer').textContent=n?'':portrait?'Pinch or tap a symbol to explore':'Scroll to zoom   ·   Drag to pan   ·   Enter to explore'
  movie.pause()
  if(n===2){
    movie.currentTime=clip*7
    if(movie.readyState>=2&&!movie.seeking)movie.classList.add('active')
    if(playing)movie.play().catch(()=>{playing=false})
  }else movie.classList.remove('active')
  history.replaceState(null,'','#'+['map','lesson','film'][level]+'-'+(id+1))
  last=0;redraw()
}
const start=()=>clipFor(focus)*7
function guard(){
  if(level!==2||movie.seeking)return
  if(movie.currentTime>=start()+7-1/60||movie.ended){
    movie.currentTime=start()
    if(playing)movie.play().catch(()=>{playing=false})
  }
}
function reveal(){
  if(level===2&&!movie.seeking&&movie.currentTime>=start()&&movie.currentTime<start()+7)movie.classList.add('active')
}
movie.addEventListener('seeked',reveal)
movie.addEventListener('loadeddata',reveal)
movie.addEventListener('ended',guard)
movie.addEventListener('timeupdate',guard)
function checkFrame(){
  guard()
  if(level===2&&!movie.paused)movie.requestVideoFrameCallback(checkFrame)
}
movie.onplay=()=>movie.requestVideoFrameCallback?.(checkFrame)
function toggle(){
  playing=!playing
  if(level===2){
    if(playing)movie.play().catch(()=>{playing=false})
    else movie.pause()
  }
  last=0;redraw()
}
function seek(sign){
  if(!level){
    hover=-1
    const i=featured.indexOf(focus)
    setLevel(0,featured[(Math.max(0,i)+sign+8)%8])
    return
  }
  playing=false
  if(level===2){
    movie.pause()
    movie.currentTime=start()+((movie.currentTime-start()+7+sign*.25)%7)
  }else phase=(phase+1+sign/28)%1
  redraw()
}
function hit(x,y){
  for(const [a,b,rx,ry,id] of labels)if(Math.abs(a-x)<=rx&&Math.abs(b-y)<=ry)return id
  if(level)return -1
  let best=22,id=-1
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
    if(delta>45)setLevel(level-1)
    else if(delta< -45&&level===1)setLevel(2)
    return
  }
  const id=hit(x,y)
  if(d<0&&id>=0&&zoom>=.85){
    delta+=d
    if(delta<= -45)setLevel(1,id)
    return
  }
  const old=zoom
  zoom=clamp(zoom*Math.exp(clamp(-d*.0035,-.45,.45)),.5,6)
  tx=clamp(tx+(x-w/2-tx)*(1-zoom/old),-w*zoom,w*zoom)
  ty=clamp(ty+(y-h/2-ty)*(1-zoom/old),-h*zoom,h*zoom)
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
    else if(id>=0)setLevel(1,id)
    else if(level===1&&clipFor(focus)>=0)setLevel(2)
    else if(level)toggle()
  }
  drag=null
}
canvas.onpointercancel=e=>{pointers.delete(e.pointerId);drag=null}
addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return
  if(e.key==='Escape'||e.key==='-')setLevel(Math.max(0,level-1))
  else if(e.key==='Enter'||e.key==='+'){if(level<2)setLevel(level+1)}
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight')seek(e.key==='ArrowRight'?1:-1)
  else if(e.code==='Space'){e.preventDefault();if(level)toggle();else setLevel(1)}
  else if(e.key==='0'){zoom=1;tx=ty=0;setLevel(0)}
  else if(e.key==='i')location.href='joints.html#lesson-'+(focus+1)
})
addEventListener('resize',resize)
resize()
const initial=location.hash.match(/^#(lesson|film|map)-(\d+)$/)
if(initial&&slides[initial[2]-1])setLevel(initial[1]==='film'?2:initial[1]==='lesson'?1:0,initial[2]-1)
else setLevel(0)
gate=0
