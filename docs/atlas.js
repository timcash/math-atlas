import {clipFor,lessons,graphData} from './film.js?v=span1'
const $=s=>document.querySelector(s),canvas=$('canvas'),c=canvas.getContext('2d'),movie=$('video')
// The same module runs at the personal homepage and at /math-atlas/.
const asset=file=>new URL(file,import.meta.url).href
import {pass,renderSpan} from './span.js'
import {sample} from './columns.js'
const slides=lessons(),{points,zones,samples,source,relations}=graphData()
const N=slides.length,F=N+samples.length,red='#ff344b',tau=2*Math.PI
const spanFilm=points.findIndex(p=>p.title==='Between the clamps')
const spanLab=points.findIndex(p=>p.title==='Clamp spacing lab')
let span=null
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const mix=(x,y,t)=>x+(y-x)*t
function fade(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const glyphs=['r ∧ J','v · n','−kx','Δp','τ','RaR̃','T(s)','∇²T','σ','ΔL','M','κᵣ','s²','ε','κ','κᵧ','κᵣ','Q','εₚ','Δb','g(x)','∂T/∂x','∇²T']
const inbound=points.map(()=>[]),outbound=points.map(()=>[])
for(const edge of relations){inbound[edge.dst].push(edge);outbound[edge.src].push(edge)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const sheet=new Image()
sheet.src=asset('previews.jpg?v=span1')
let w,h,portrait,pts,labels=[],focus=228,level=0,depth=0,phase=0,playing=true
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
  if(old&&!level){if(results)filter();else home()}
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
const coreZone=zones.findIndex(z=>z.title==='Category theory')
let yaw=0,pitch=0,bundle=.9,flat=false,page=0
const globeRadius=()=>Math.min(w*(portrait?.445:.32),h*(w/h<1.27?.217:.397))
function rotate([x,y,z]){
  const d=z*Math.cos(yaw)-x*Math.sin(yaw)
  return [x*Math.cos(yaw)+z*Math.sin(yaw),y*Math.cos(pitch)-d*Math.sin(pitch),y*Math.sin(pitch)+d*Math.cos(pitch)]
}
function globePt(v){
  const [x,y,z]=rotate(v),r=globeRadius()
  return [w/2+r*x,h*.48+r*y,z]
}
function wireframe(){
  const [x,y]=mapPoint(globePt([0,0,0])),r=globeRadius()*cam.z
  const glow=c.createRadialGradient(x,y,0,x,y,r)
  glow.addColorStop(0,'#221115');glow.addColorStop(.32,'#101012');glow.addColorStop(1,'#171719')
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=glow;c.fill();c.strokeStyle='#747478';c.lineWidth=1;c.stroke()
  for(let j=0;j<15;j++){
    c.beginPath()
    for(let k=0;k<=96;k++){
      const t=tau*k/96,lat=(j-11)/4,a=tau*j/16,scale=Math.sqrt(1-lat*lat)
      const v=j<8?[Math.sin(t)*Math.cos(a),Math.cos(t),Math.sin(t)*Math.sin(a)]:[scale*Math.cos(t),lat,scale*Math.sin(t)]
      const q=mapPoint(globePt(v))
      if(k)c.lineTo(...q);else c.moveTo(...q)
    }
    c.strokeStyle='#ffffff1a';c.lineWidth=.86;c.stroke()
  }
}
function callouts(hubs){
  for(const [i,{title,legend}] of zones.entries()){
    if(i===coreZone)continue
    const [side,v]=legend,[a,b]=hubs[i],hot=hover===points.length+i
    const size=portrait?clamp(w*.032,10,14):clamp(w*.013,12,20)
    const narrow=portrait||w/h<1.27
    const x=w*(side?.968:.032),y=v*h
    const mx=side?-1:1,span=Math.min(size*11,w*.158)
    if(narrow){
      const index=Math.round((v-.137)*(side?8:7)/.695)
      const yy=(side?.725:.11)*h+Math.floor(index/3)*h*.048
      const xx=w*((index%3+.5)/3)
      text(title,xx,yy,size,hot?red:'#ddd',false,w*.297)
      labels.push([xx,yy,w*.155,h*.023,points.length+i])
      if(hot)line([xx,yy],[a,b],red)
    }else{
      const end=x+mx*(span+12)
      line([end,y],[a,b],hot?red:'#ffffff30',hot?1.5:.7)
      dot(end,y,hot?3.4:2,hot?red:'#888')
      c.textAlign=side?'right':'left';c.textBaseline='middle';c.font='500 '+size+'px system-ui'
      c.fillStyle=hot?red:'#eee';c.fillText(title,x,y,span)
      labels.push([x+mx*span/2,y,span*.58,h*.035,points.length+i])
    }
    dot(a,b,hot?4:2.4,hot?red:'#fff')
  }
  const [x,y]=hubs[coreZone],sz=clamp(w*.015,14,24)
  c.fillStyle='#0c0b0cf7'
  c.fillRect(x-4.8*sz,y+.37*sz,9.6*sz,1.55*sz)
  text('Category theory',x,y+1.09*sz,sz,'#fff')
  dot(x,y,5,red)
  labels.push([x,y+sz*.5,sz*4.7,sz*1.45,points.length+coreZone])
}
function zoneAt(i){
  if(!flat)return globePt(zones[i].world)
  return portrait?[w*(.261+i%2*.478),h*(.125+Math.floor(i/2)*.69/(Math.ceil(zones.length/2)-1)+(i%2)*.012)]:[zones[i].x*w,zones[i].y*h]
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
  zoom=1;tx=ty=0;hover=-1;yaw=pitch=0;focus=228
  history.replaceState(null,'','#map-337')
  redraw()
}
function project(){
  const f=fade(1,2.4,cam.z),k=.39+.61*f
  pts=points.map(({x,y,zone},i)=>{
    const [a,b]=zoneAt(zone)
    if(!flat){
      const [gx,gy,depth]=globePt(points[i].world)
      return [mix(gx,a+x*w,f),mix(gy,b+y*h*(portrait?.95:1),f),depth]
    }
    const jitter=i<N?0:clamp(w*.01,5,14)*(1-f)
    return [a+x*w*k+jitter*Math.sin(i*2.4),b+y*h*k*(portrait?.57+.38*f:1)+jitter*Math.cos(i*2.4)]
  })
}
const search=$('#search')
let results=null,staged=false,medium=false
const index=points.map(({title,zone},id)=>[
  title,points[id].kind,points[id].label,zones[zone].title,points[id].template?.keywords||'',id<N?'concept '+slides[id].text.slice(1,3).join(' '):points[id].kind==='simulation'?'simulator simulation lab':'video film bloodshot'
].join(' ').toLowerCase())
function filter(){
  const q=search.value.trim().toLowerCase()
  if(!q){results=null;home();return}
  const terms=q.split(/\s+/)
  const weight=i=>{
    const name=points[i].title.toLowerCase()
    return name===q?4:name.startsWith(q)?3:name.includes(q)?2:1
  }
  results=[...points.keys()].filter(i=>terms.every(t=>index[i].includes(t))).sort((a,b)=>weight(b)-weight(a))
  hover=-1
  if(results.length){
    focus=results[0]
    const {zone,x,y}=points[focus]
    region(zone)
    tx-=w*x*zoom
    ty-=h*y*zoom*(portrait?.95:1)
  }
  redraw()
}
search.oninput=filter
search.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='Escape'){search.value='';filter();search.blur()}
  if(e.key==='Enter'&&results?.length){search.blur();open(results[0],true)}
}
function algebra(id,x,y,r,a,detail=false){
  const b=Math.cos(a),d=Math.sin(a),area=id>=243&&id<=246
  const project=(i,j)=>detail?[x+r*(.96*i+.28*j),y+r*(.2*i-.68*j)]:[x+r*i,y-r*j]
  if(area)x-=r*.5
  const o=project(0,0),A=project(1,0),B=project(b,d),C=project(1+b,d)
  const width=clamp(r*.02,1.45,3.5)
  if(detail)for(let i=-8;i<=8;i++){
    line(project(i/4,-1.65),project(i/4,1.65),'#ffffff12')
    line(project(-2,i/4),project(2,i/4),'#ffffff12')
  }
  c.beginPath()
  for(let j=0;j<=72;j++)c.lineTo(...project(Math.cos(tau*j/72),Math.sin(tau*j/72)))
  c.lineWidth=1;c.strokeStyle='#fff6';c.stroke()
  if(area){
    c.beginPath();for(const p of [o,A,C,B])c.lineTo(...p)
    c.fillStyle='#ff183c42';c.fill()
    for(let j=1;j<10;j++)line(project(b*j/10,d*j/10),project(1+b*j/10,d*j/10),'#ff344b80')
    line(B,C,'#ddd',width);line(A,C,red,width)
  }
  const arrow=(v,ink)=>{
    line(o,v,ink,width)
    const t=Math.atan2(v[1]-o[1],v[0]-o[0])
    for(const u of [t-.42,t+.42])line(v,[v[0]-width*3*Math.cos(u),v[1]-width*3*Math.sin(u)],ink,width)
  }
  arrow(A,'#fff')
  if(id===246){
    line(B,project(b,0),'#bbb')
    line(o,project(b,0),red,width*2)
  }
  const double=id===247||id===248
  if(double)line(project(-b,-d),B,'#aaa',width)
  if(id===249)arrow(project(Math.cos(a/2),Math.sin(a/2)),'#aaa')
  const tip=double?project(Math.cos(2*a),Math.sin(2*a)):B
  arrow(tip,red)
  c.save();c.shadowColor=red;c.shadowBlur=width*5;dot(...tip,width*1.7,red);c.restore()
  if(detail){
    text('a',A[0]+14,A[1]+8,19,'#eee',true)
    text(double||id===249?'a′':'b',tip[0],tip[1]-19,20,red,true)
    const value=id===242?'‖b‖ = 1':id===249?'θ / 2 = '+Math.round(a*90/Math.PI)+'°':double?'2θ = '+Math.round(a*360/Math.PI)+'°':(id===246?'a · b = '+b.toFixed(2)+'     ':'')+'a ∧ b = '+d.toFixed(2)+' I'
    text(value,w*.5,h*.815,clamp(w*.019,16,28),red,true,w*.9)
  }
}
const pageSize=()=>Math.max(3,Math.floor(h*.59/(portrait?41:49)))
const pages=()=>Math.max(1,Math.ceil(Math.max(inbound[focus].length,outbound[focus].length)/pageSize()))
function connections(u){
  const [x,y]=mapPoint(pts[focus]),cx=mix(x,w/2,u),cy=mix(y,h*.51,u)
  const r=u*Math.min(w*.125,h*.19),size=pageSize()
  page=Math.min(page,pages()-1)
  c.save();c.globalAlpha=u
  if(focus>=N&&sheet.naturalWidth){
    c.drawImage(sheet,144*(Math.floor(phase*16)%16),81*(focus-N),144,81,cx-r,cy-r*9/16,2*r,2*r*9/16)
  }else micro(focus,cx,cy,r,phase*tau)
  for(const side of [-1,1]){
    const all=side<0?inbound[focus]:outbound[focus]
    const list=all.length<=size?all:all.slice(page*size,(page+1)*size)
    const mx=w*(.5+side*.342),step=Math.min(portrait?46:55,h*.59/Math.max(1,list.length))
    const top=h*.51-step*list.length/2,span=w*.266
    text((side<0?'INPUTS   ':'OUTPUTS   ')+all.length,mx,top-17,clamp(w*.011,10,14),'#aaa',false,span)
    if(!list.length)text(all.length?'—':side<0?'Starting point':'Endpoint',mx,top+15,13,'#888',false,span)
    list.forEach((edge,j)=>{
      const id=side<0?edge.src:edge.dst,[ox,oy]=mapPoint(pts[id])
      const a=mix(ox,mx,u),my=mix(oy,top+step*(j+.5),u)
      const end=mx-side*span*.52,inner=cx+side*w*.153
      c.beginPath();c.moveTo(end,my)
      c.bezierCurveTo((end+inner)/2,my,(end+inner)/2,cy,inner,cy)
      c.strokeStyle='#ffffff43';c.lineWidth=1;c.stroke()
      const ax=side<0?inner:end,ay=side<0?cy:my
      for(const dy of [-3,3])line([ax-5,ay+dy],[ax,ay],'#aaa')
      text((id>=F?'▷  ':id>=N?'∿  ':'')+points[id].title,a,my-6,clamp(w*.014,12,18),'#fff',false,span)
      text(edge.label,a,my+12,clamp(w*.009,10,13),'#aaa',false,span)
      labels.push([a,my,span/2,step/2,id])
    })
  }
  if(pages()>1){
    text('‹     '+(page+1)+' / '+pages()+'     ›',w/2,h*.842,16,'#eee')
    labels.push([w/2-32,h*.842,32,19,-2],[w/2+32,h*.842,32,19,-3])
  }
  c.restore()
}
function gaussian(id,x,y,r,t){
  const a=.65*Math.sin(t),sample=Math.exp(-6*a*a),u=id===267?a:0
  const width=id===336?6+4*Math.cos(t):6
  line([x-r,y+r*.5],[x+r,y+r*.5],'#888')
  const curve=(g,origin,k,ink)=>{
    c.beginPath()
    for(let j=-32;j<=32;j++){
      const z=k*j/32
      c.lineTo(x+r*(z+origin),y+r*(.5-g(z)))
    }
    c.strokeStyle=ink;c.lineWidth=2;c.stroke()
  }
  curve(z=>Math.exp(-width*(z-u)**2)*Math.sqrt(width/6),0,1,id===336?red:'#eee')
  if(id===268||id===269)curve(z=>sample*(1-12*a*z+(id===269?(72*a*a-6)*z*z:0)),a,.27,red)
  if(id!==336){
    const pt=[x+r*a,y+r*(.5-(id===267?1:sample))]
    line(pt,[pt[0],y+r*.5],'#ff344b88')
    dot(...pt,clamp(r*.02,2,6),red)
  }
}
function matrix(id,x,y,r,t){
  const f=.5-.5*Math.cos(t),cursor=Math.floor(t*3/tau)%3
  for(let i=0;i<9;i++){
    const row=Math.floor(i/3),col=i%3
    const a=(col-1)*.61*r,b=(row-1)*.61*r,swap=id===71&&i===2
    const active=id===71?swap:id===72||id===88?row===col&&row<=cursor:col===cursor||(id===93&&row===cursor)
    dot(x+(swap?mix(a,b,clamp(2*f)):a),y+(swap?mix(b,a,clamp(2*f-1)):b),r*(active?.19:.096),active?red:'#eee')
  }
  for(const d of [-1,1]){
    const xx=x+d*r*.96
    line([xx,y-.91*r],[xx,y+.91*r],'#ccc')
    for(const yy of [y-.91*r,y+.91*r])line([xx,yy],[xx-d*r*.15,yy],'#ccc')
  }
}
// The small symbol and full lesson share the same phase and geometry.
// Zoom 6 can inspect the exact Blood source captured by the graph compiler.
let reader,returnMedium=false
function inspectCode(id){
  const p=points[id].template
  reader?.remove()
  gate=performance.now()+450
  reader=document.createElement('section')
  reader.id='source'
  reader.setAttribute('aria-label','Blood source')
  reader.style.cssText='position:fixed;inset:0;background:#0a0a0b;z-index:5;display:flex;flex-direction:column;padding:4vh 4vw 2vh;touch-action:auto'
  reader.innerHTML=`<style>
    #source button,#source a{font:inherit;cursor:pointer;color:#ccc;border:none;background:none;padding:4px;text-decoration:none}
    #source button:hover,#source a:hover,#source .selected{color:#ff455b}
    #source nav{display:flex;gap:1.2em;overflow:auto;flex-shrink:0;margin:1.3em 0;white-space:nowrap;font:clamp(12px,1.15vw,16px) monospace}
    #source pre{outline:none;flex:1;min-height:0;overflow:auto;margin:0;user-select:text;touch-action:pan-x pan-y;font:clamp(13px,1.37vw,22px)/1.59 Menlo,monospace;color:#89898e;overscroll-behavior:contain}
    #source pre span{display:block;width:max-content;min-width:100%;padding-right:2em}
    #source pre span:before{content:attr(data-n);display:inline-block;width:3em;color:#74747a;text-align:right;margin-right:1.6em}
    #source pre .active{color:#fff;background:#201316;box-shadow:inset 3px 0 #ff344b}
    #source pre .active:before{color:#ff5669}
    @media(max-width:700px){
      #source nav{display:grid;grid-template-columns:repeat(3,1fr);gap:.5em}
      #source nav button{font-size:clamp(10px,2.7vw,13px);padding:5px 0}
      #source pre span{width:100%;white-space:pre-wrap;overflow-wrap:anywhere;padding-right:0;padding-left:3em;text-indent:-3em}
      #source pre span:before{text-indent:0;width:2em;margin-right:1em}
    }
    #source pre b{font-weight:500;color:#ff6274}
  </style><div><button style="float:right">↩ Back</button><a target="_blank" rel="noopener">src/columns.blood ↗</a></div><nav></nav><pre tabindex="0"></pre>`
  reader.querySelector('button').onclick=back
  reader.querySelector('a').href='https://github.com/timcash/math-atlas/blob/main/src/columns.blood#L'+(p.first+1)+'-L'+(p.last+1)
  const nav=reader.querySelector('nav'),pre=reader.querySelector('pre')
  points.forEach(({template:t},i)=>{
    if(!t?.code)return
    const btn=document.createElement('button')
    btn.textContent=t.code
    btn.onclick=()=>{open(i,true,true);inspectCode(i)}
    if(id===i)btn.className='selected'
    nav.append(btn)
  })
  for(const [i,str] of source.trimEnd().split('\n').entries()){
    const row=document.createElement('span')
    row.dataset.n=i+1
    if(i>=p.first&&i<=p.last)row.className='active'
    for(const token of str.split(/(\b(?:priv|pub|fn|return|if|for|let|in|match)\b)/)){
      if(row.className&&/^(priv|pub|fn|return|if|for|let|in|match)$/.test(token)){
        const b=document.createElement('b');b.textContent=token;row.append(b)
      }else row.append(token)
    }
    if(!str)row.append('\n')
    pre.append(row)
  }
  document.body.append(reader)
  reader.querySelector('nav .selected').scrollIntoView({inline:'center',block:'nearest'})
  pre.scrollTop=pre.children[p.first].offsetTop-pre.offsetTop-parseFloat(getComputedStyle(pre).lineHeight)*2
  pre.focus({preventScroll:true})
  pre.addEventListener('wheel',e=>{if(!e.ctrlKey&&e.deltaY>0&&pre.scrollHeight-pre.clientHeight-pre.scrollTop>1)gate=performance.now()+320})
  playing=false
  history.replaceState(null,'','#template-'+p.slug+'-6')
}
function dataDiagram(kind,x,y,r,t,full){
  if(r<1)return
  const w2=full?r*1.58:r*.96, pen=clamp(r*.017,1,3)
  const frame=Math.min(200,Math.floor(t*201)),k=Math.floor(t*4)
  const caption=(s,xx,yy,color='#ddd',max=2*w2)=>text(s,xx,yy,clamp(r*.116,11,22),color,false,max)
  if(kind==='scan'){
    const pos=i=>[x+w2*(i/100-1),y+r*(.16-3.1*sample(1,2,0,i))]
    for(let j=0;j<=5;j++){
      const b=y+r*(.78-.31*j)
      line([x-w2,b],[x+w2,b],'#343436')
      if(full)caption(((j-2)/10).toFixed(1),x-w2-r*.16,b,'#aaa',r*.28)
    }
    for(let i=1;i<=200;i++)line(pos(i-1),pos(i),i<=frame?red:'#888',pen)
    const [a,b]=pos(frame)
    line([a,y+r*.86],[a,b],red,1);dot(a,b,pen*2,'white')
    if(full){
      caption('FREE BUTT JOINT    /    BOW  (mm)',x,y-r*1.06)
      caption('Frame '+frame+'    ·    '+sample(1,0,0,frame).toFixed(2)+' s    ·    '+sample(1,2,0,frame).toFixed(4)+' mm',x,y+r*1.09,red)
    }
    return
  }
  if(kind==='word'){
    const bytes=['41','54','43','31']
    bytes.forEach((b,i)=>{
      const a=x+(i-1.5)*w2*.5,active=i<=k
      c.fillStyle=i===k?'#621724':'#242426';c.fillRect(a-w2*.23,y-.38*r,w2*.46,r*.6)
      text(b,a,y-.08*r,r*.27,active?'#fff':'#777')
      if(full)caption(String.fromCharCode(parseInt(b,16)),a,y-.63*r,i===k?red:'#bbb')
    })
    if(full)caption('0x'+bytes.slice(0,k+1).reverse().join('').padStart(8,'0'),x,y+.68*r,red)
    return
  }
  const names=['time','heat','bow','moment','stress','held']
  const off=kind==='pack'||kind==='check'
  for(let j=0;j<6;j++){
    const cx=x+w2*((j+.5)/3-1)
    if(full)caption(names[j],cx,y-r*.93,j===2?red:'#ccc',w2*.3)
    for(let i=0;i<8;i++){
      const active=kind==='columns'?j===2&&i<=t*8:kind==='roundtrip'?i<=t*8: j*8+i<=t*48
      const dx=w2*.27,dy=r*.142,cy=y+(i-3.5)*r*.2
      c.fillStyle=active?red:'#39393e'
      c.fillRect(cx-dx*.5,cy-dy*.5,dx,dy)
      if(kind==='roundtrip'&&active)dot(cx,cy,pen,'white')
    }
  }
  if(full)caption(kind==='columns'?'k = 2    /    start at 7,236':off?'16 B header   +   86,832 B payload':'compare 21,708 float32 values',x,y+1.03*r)
}

function construction(kind,cx,cy,r,phase,cycles,full=false){
  if(['columns','pack','word','check','scan','roundtrip'].includes(kind))return dataDiagram(kind,cx,cy,r,phase,full)
  const a=phase*tau*cycles
  if(kind==='rotation')return algebra(249,cx,cy,r,a,full)
  if(kind==='matrix')return matrix(71,cx,cy,r,a)
  if(kind==='diffusion'||kind==='moving')return gaussian(kind==='diffusion'?336:267,cx,cy,r,a)
  if(kind==='release'||kind==='bend')return micro(kind==='release'?342:332,cx,cy,r,a)
  c.save();c.translate(cx,cy)
  const pen=clamp(r*.017,1.4,3)
  if(kind==='projection'){
    const x=full?-1.85*r:0, start=x+1.4*r, length=3.4*r
    const tip=[x+r*Math.cos(a),-r*Math.sin(a)]
    if(full){
      for(let i=0;i<=4;i++){
        const u=start+length*i/4,v=r*(i/2-1)
        line([u,-r],[u,r],'#fff3');line([start,v],[start+length,v],'#fff3')
      }
      for(let j=1;j<=160;j++){
        const pt=u=>[start+length*u,-r*Math.sin(u*tau*cycles)]
        line(pt((j-1)/160),pt(j/160),j/160<=phase?red:'#777',pen)
      }
      const mark=[start+length*phase,tip[1]]
      c.setLineDash([4,5]);line(tip,mark,'#fff9');c.setLineDash([])
      dot(...mark,pen*2.3,red)
      text('θ = '+Math.round(360*cycles*phase)+'°',x,r+29,15,'#ddd',true)
      text('y / A = '+Math.sin(a).toFixed(3),start+length/2,r+29,17,red,true)
    }
    c.beginPath();c.arc(x,0,r,0,tau);c.strokeStyle='#aaa';c.lineWidth=pen*.7;c.stroke()
    line([x-r,0],[x+r,0],'#888');line([x,0],tip,'#fff',pen)
    line([tip[0],0],tip,red,pen*1.4);dot(...tip,pen*2,red)
  }else if(kind==='collision'){
    const d=r*(.21+.57*Math.abs(Math.cos(a)))
    line([-r,0],[r,0],'#777')
    dot(-d,0,r*.21,Math.cos(a)>0?red:'#eee');dot(d,0,r*.21,Math.cos(a)<=0?red:'#eee')
  }else if(kind==='cradle'){
    const ball=.175*r
    for(let j=0;j<5;j++){
      const x=2*(j-2)*ball,turn=j===0?Math.min(0,Math.sin(a)*.55):j===4?Math.max(0,Math.sin(a)*.55):0
      const end=[x+Math.sin(turn)*r,r*(Math.cos(turn)-.53)]
      line([x,-.53*r],end,'#ddd',pen);dot(...end,ball*.98,turn?red:'#bbb')
    }
  }else if(kind==='lever'){
    const v=r*.29*Math.sin(a)
    line([-r,-v],[r,v],'#ddd',pen*2);dot(0,0,r*.07,'#fff');dot(-r,-v,r*.083,red)
  }else if(kind==='seam'){
    const pt=x=>[r*x,r*.32*Math.sin(x*3)]
    for(let i=-30;i<30;i++)line(pt(i/30),pt((i+1)/30),'#ddd',pen)
    const x=-Math.cos(a),[u,v]=pt(x),s=.96*Math.cos(3*x)
    const d=r*.4/Math.hypot(1,s)
    line([u-d,v-d*s],[u+d,v+d*s],red,pen*1.6);dot(u,v,pen*2,red)
  }
  c.restore()
}
function micro(id,x,y,size,t=clock*.002){
  const spec=points[id].template
  if(spec)return construction(spec.symbol,x,y,size,(t/tau)%1,spec.cycles)
  if(id>=267&&id<=269||id===336){gaussian(id,x,y,size,t);return}
  if([70,71,72,87,88,93,231].includes(id)){matrix(id,x,y,size,t);return}
  if([215,62,40,236].includes(id)){algebra(242,x,y,size,t);return}
  if([64,65,74].includes(id)){algebra(243,x,y,size,t);return}
  if(id>=224&&id<=235){
    const p=[-1,1].flatMap(d=>[-1,1].map(i=>[x+size*i*.8,y+size*d*.6]))
    const f=t%tau/Math.PI
    for(const [a,b] of [[0,1],[0,2],[1,3],[2,3]]){
      line(p[a],p[b],'#aaa',1.5)
      if((a===0)===(f<1))dot(...p[a].map((v,i)=>mix(v,p[b][i],f%1)),size*.14,red)
    }
    for(const v of p)dot(...v,size*.105,'#fff')
    return
  }
  if(id===276){
    for(let j=-2;j<=2;j++){
      const yy=y+size*j*.13
      line([x-size,yy],[x+size*(.71-.43*Math.cos(t)),yy],j===2?red:'#ccc',2)
    }
    return
  }
  if(id>=242&&id<=249){algebra(id,x,y,size,t);return}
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
  const lit=hover>=0?hover:results?results[0]:focus
  const homeZone=results?.length?points[results[0]].zone:near(w*.5,h*.5)
  if(level===0){
    const area=z<1.74?null:zones[homeZone]
    $('h1').textContent=area?.title||'Math Atlas'
    $('#math').textContent=area?area.count+' '+area.kind:N+' concepts   ·   '+(samples.length+1)+' simulators   ·   '+(points.length-F-1)+' films'
    if(results){
      $('h1').textContent=points[results[0]]?.title||'No matches'
      $('#math').textContent=results.length+' found'
    }
    $('footer').textContent=z<1.7&&!flat?'Drag to rotate    ·    Scroll to zoom':'Scroll to zoom    ·    Drag to pan'
  }
  c.save();c.globalAlpha=1-u
  if(!flat&&z<2.5){c.save();c.globalAlpha*=(1-fade(1.35,2.45,z));wireframe();c.restore()}
  const blend=1-bundle*(1-.38*fade(2,6,z))
  for(const {src:i,dst:j,properties} of relations){
    if(results&&!results.includes(i)&&!results.includes(j))continue
    const [x,y]=screen[i],[xx,yy]=screen[j],a=points[i].zone,b=points[j].zone
    if(z>3&&a!==homeZone&&b!==homeZone)continue
    const [hx,hy]=hubs[a],[kx,ky]=hubs[b]
    if(Math.max(x,xx,hx,kx)<0||Math.min(x,xx,hx,kx)>w||Math.max(y,yy,hy,ky)<0||Math.min(y,yy,hy,ky)>h)continue
    const active=i===lit||j===lit
    c.beginPath();c.moveTo(x,y)
    if(!bundle)c.lineTo(xx,yy)
    else if(a===b)c.quadraticCurveTo(mix(hx,(x+xx)/2,.66),mix(hy,(y+yy)/2,.66),xx,yy)
    else{
      const u=mix(hx,x,blend),v=mix(hy,y,blend),s=mix(kx,xx,blend),t=mix(ky,yy,blend)
      const ax=(u+s)/2+(t-v)*.18,ay=(v+t)/2-(s-u)*.18
      c.quadraticCurveTo(u,v,(u+ax)/2,(v+ay)/2)
      c.quadraticCurveTo(ax,ay,(ax+s)/2,(ay+t)/2)
      c.quadraticCurveTo(s,t,xx,yy)
    }
    c.strokeStyle=active?'#ff344beb':z>2?'#bbbbbb15':a===b?'#cccccc37':properties.featured===false?'#cccccc09':'#cccccc1e'
    c.lineWidth=active?1.3:.72;c.stroke()
  }
  for(const [id,[x,y]] of screen.entries()){
    if(results&&!results.includes(id))continue
    if(x<0||x>w||y<0||y>h||z>3&&points[id].zone!==homeZone)continue
    const front=flat?1:(pts[id][2]+1)/2
    dot(x,y,(id<N?clamp(w/570,1.45,2.45):clamp(w/320,2.2,3.6))*(.66+.44*front),id===lit?red:id>=N?'#fff':front<.4?'#999':'#eee')
  }
  if(markers<1){
    c.globalAlpha=(1-u)*(1-markers)
    if(!flat)callouts(hubs)
    else zones.forEach(({title,kind,count},i)=>{
      const [x,y]=hubs[i],size=portrait?clamp(w*.035,11,16):clamp(w*.014,13,24)
      const yy=y+(portrait?h*.027:h*.055)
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
    const ids=[...(results||points.keys())].sort((a,b)=>(b===lit)-(a===lit)||(b>=N)-(a>=N))
    for(const id of ids){
      const [x,y]=screen[id],p=points[id],film=id>=N
      if(x<9||x>w-9||y<66||y>h-54||z>3&&p.zone!==homeZone)continue
      const span=film?clamp(w*z*.057,52,154):clamp(w*.12,70,136)
      if(y>h-95&&Math.abs(x-w/2)<190+span/2||y<117&&x<Math.min(360,w*.8))continue
      if(taken.some(([a,b,k])=>Math.abs(a-x)<(span+k)*.515&&Math.abs(b-y)<34+eq*19+anim*65))continue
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
  const i=focus===267?5:focus===268||focus===269?0:clipFor(focus),angle=tau*phase,t=i===5?phase:(1-Math.cos(angle))/2
  const [x,y]=mapPoint(pts[focus]),cx=mix(x,w/2,u),cy=mix(y,h*.515,u)
  const k=u*Math.min(w*.372,h*.56)
  const project=(a,b,z)=>[cx+k*(.917*a+.399*b),cy+k*(.122*a-.279*b-.953*z)]
  c.save();c.globalAlpha=u
  const spec=points[focus].template
  if(focus===225||focus===228){
    const r=u*Math.min(w*.29,h*.31),y=cy-r*.23,f=clamp(phase*1.27-.12)
    line([cx-r,y],[cx+r,y],'#ddd',2.3)
    c.beginPath();c.moveTo(cx-r,y);c.quadraticCurveTo(cx,y+1.6*r,cx+r,y);c.strokeStyle=red;c.lineWidth=2.6;c.stroke()
    for(const i of [-1,0,1]){
      const x=cx+i*r
      dot(x,y,8,'#fff')
      text(['A','B','C'][i+1],x,y-41,24,'#fff',true)
      if(i>=0)for(const dy of [-7,7])line([x-21,y+dy],[x-9,y],'#ddd',2)
    }
    line([cx+r-20,y+13],[cx+r-6,y+10],red,2);line([cx+r-5,y+24],[cx+r-6,y+10],red,2)
    text('f',cx-.5*r,y-23,22,'#ddd',true);text('g',cx+.5*r,y-23,22,'#ddd',true)
    text('g ∘ f',cx,y+.8*r+28,25,red,true)
    dot(cx+(2*f-1)*r,y,10,red);dot(cx+(2*f-1)*r,y+3.2*r*f*(1-f),8,'#fff')
  }else if(spec){
    const extent=spec.scene==='projection'?w*.153:spec.code?w*.24:w*.31
    construction(spec.scene,cx,cy,u*Math.min(extent,h*.247),phase,spec.cycles,true)
  }else if(focus===268||focus===269){
    gaussian(focus,cx,cy,u*Math.min(.34*w,.39*h),angle)
  }else if(focus>=242&&focus<=249){
    algebra(focus,cx,cy,u*Math.min(w*.238,h*.303),angle,true)
  }else if(i<0){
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
  if(span){
    if(playing&&!document.hidden)span.t=(span.t+dt*4)%48
    c.clearRect(0,0,w,h)
    renderSpan(c,w,h,span)
    if(playing)redraw()
    return
  }
  const goal=level?1:0,e=reduced?1:1-Math.exp(-dt*10)
  depth=mix(depth,goal,e)
  if(Math.abs(depth-goal)<.002)depth=goal
  cam={x:mix(cam.x,tx,e),y:mix(cam.y,ty,e),z:mix(cam.z,zoom,e)}
  labels=[]
  c.clearRect(0,0,w,h)
  project()
  if(depth<1)graph(depth)
  if(depth>0&&(focus<N||medium)){
    if(playing&&level===1&&!document.hidden)phase=(phase+dt/7)%1
    if(medium)connections(depth);else shape(depth)
    if(level===1)$('footer').textContent=focus>=N?'Zoom in to open this '+points[focus].kind:slides[focus].text[3+(medium?0:Math.floor(phase*3))]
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
function setSpan(key){
  if(key==='m'){span.trueScale=!span.trueScale;span.heat=false}
  else if(key==='h')span.heat=!span.heat
  else{span.pads=Number(key);span.heat=false}
  $('#math').textContent=span.heat?'Top and bottom layers':span.pads+' stations · '+320/(span.pads-1)+' mm apart'
  $('footer').textContent=span.heat?'Red follows the heat. The top warms first.':'The steel stays against the table at each pad. The red gap shows lift between pads.'
  $('#sample [value="m"]').textContent=span.trueScale?'Enlarge':'True scale'
  for(const b of $('#sample').children)b.style.color=(span.heat?b.value==='h':Number(b.value)===span.pads)?red:'#bbb'
  redraw()
}
function spanButton(value,label,action){
  const button=document.createElement('button')
  button.textContent=label
  button.value=value
  button.style.cssText='pointer-events:auto;background:#121212;color:#eee;font:14px system-ui;padding:8px 11px;border:0;cursor:pointer'
  button.onclick=()=>{button.blur();action(value)}
  $('#sample').append(button)
}
function startSpan(){
  span={t:0,solve:pass(),pads:2,heat:false}
  $('h1').textContent='Between the clamps'
  $('#next').textContent=''
  $('footer').className=''
  $('footer').style.bottom='max(13vh,56px)'
  $('#sample').replaceChildren()
  for(const key of ['2','3','5','h'])spanButton(key,key==='h'?'Heat':key,setSpan)
  spanButton('m','True scale',setSpan)
  spanButton('back','↩ Film',()=>{if(priorClip)back();else open(spanFilm)})
  setSpan('2')
}
function showMedia(row,t=0){
  media={...row}
  if(focus>=N+8&&focus<=N+10)media.file='joints-'+[150,225,300][choice]+'.mp4'
  if(focus===N+11)media.start=choice*14
  movie.muted=true
  const src=asset(media.file)
  if(movie.src!==src){
    movie.src=src
    movie.load()
  }
  movie.currentTime=media.start+t
  movie.setAttribute('aria-label',row.title||points[focus].title)
  if(playing)movie.play().catch(e=>{if(e.name!=='AbortError')playing=false})
  if(movie.readyState>=2)reveal()
  $('#sample').replaceChildren()
  if(focus===spanFilm){
    spanButton('lab','Try the clamps',descend)
    return
  }
  if(media.file==='workshop.mp4'){
    const sound=document.createElement('button')
    sound.style.cssText='color:white;background:#191919;border:none;font:inherit;padding:8px 12px;pointer-events:auto;cursor:pointer'
    sound.textContent='Play with narration'
    sound.onclick=()=>{
      movie.muted=!movie.muted
      if(!movie.muted){
        if(sound.textContent==='Play with narration')movie.currentTime=0
        movie.play().then(()=>playing=true).catch(()=>playing=false)
      }
      sound.textContent=movie.muted?'Unmute':'Mute'
      sound.blur()
    }
    $('#sample').append(sound)
    return
  }
  $('#sample').textContent=focus>=N&&focus<F?'Simulation replay   ·   '+labHint():''
}
function open(id,steps=false,full=false){
  if(id<0)return
  search.blur()
  if(id>=points.length){region(id-points.length);return}
  const old=level
  if(span){span=null;$('footer').style.bottom=''}
  if(old===2){$('#sample').replaceChildren();movie.pause();movie.classList.remove('active')}
  if(!level||focus!==id)phase=0
  page=0
  const inspecting=steps&&!full
  if(id<N||inspecting){staged=steps;medium=inspecting}
  else if(!old){staged=false;medium=false}
  origin=old===1&&id>=N&&!inspecting?1:0
  if(origin){originLesson=focus;returnMedium=medium}
  if(id>=N&&!inspecting)medium=false
  focus=id;level=id<N||inspecting?1:2;hover=-1;delta=0;gate=performance.now()+400
  playing=!reduced
  document.body.classList.remove('overview')
  if(level===1){
    const [title,,eq]=id<N?slides[id].text:[points[id].title,null,points[id].kind]
    $('h1').textContent=title;$('#math').textContent=eq
    $('#next').textContent=!medium&&points[id].template?.code?'↳  src/columns.blood   /   '+points[id].template.code:staged&&!medium&&points[id].feature!=null?'▷  '+points[F+points[id].feature].title:''
    $('footer').className=''
  }else{
    choice=id===N+11?0:1
    if(id===spanLab)startSpan()
    else showMedia(id<F?samples[id-N]:points[id])
  }
  const hash=id<N||medium?(medium?'links-':'lesson-')+(id+1):id<F?'sim-'+(id-N+1):'video-'+(id-F+1)
  history.replaceState(null,'',id===spanLab&&!medium?'#clamps':'#'+hash)
  last=0;redraw()
}
function back(){
  if(span){span=null;$('footer').style.bottom='';$('#sample').replaceChildren()}
  if(reader){reader.remove();reader=null;open(focus,true,true);return}
  if(!level){if(results){search.value='';filter()}else home();return}
  if(level===1&&staged&&!medium){open(focus,true);return}
  if(level===2){
    movie.pause();movie.classList.remove('active');$('#sample').textContent=''
    if(priorClip){
      const prev=priorClip;priorClip=null
      open(prev.id);origin=prev.origin
      if(prev.time!=null)movie.currentTime=prev.time
      return
    }
    if(origin){open(originLesson,staged,!returnMedium);return}
  }
  staged=false;level=0;hover=-1;delta=0;gate=performance.now()+325
  document.body.classList.add('overview')
  $('#next').textContent=''
  $('footer').className='hint'
  history.replaceState(null,'',zoom<1.7?'#map-337':'#area-'+(near(w/2,h/2)+1))
  last=0;redraw()
}
let originLesson=336,priorClip=null
function descend(){
  if(level===0){
    if(hover>=0&&hover<points.length)open(hover,true)
    else if(results){if(results.length)open(results[0],true)}
    else if(zoom<1.8)region(hover>=points.length?hover-points.length:coreZone)
    else{
      const id=hit(w/2,h/2)
      open(id>=0?id:points.findIndex(p=>p.zone===near(w/2,h/2)),true)
    }
  }else if(level===2&&focus===spanFilm){
    priorClip={id:focus,origin,time:movie.currentTime}
    open(spanLab)
  }else if(level===2 && !staged && points[focus].lab<samples.length){
    priorClip={id:focus,origin}
    open(N+points[focus].lab)
  }else if(level===1){
    if(medium){phase=0;open(focus,true,true);return}
    if(points[focus].template?.code){inspectCode(focus);return}
    const clip=staged||points[focus].template?(points[focus].feature??-1):focus>=267&&focus<=269?focus-267+8:clipFor(focus)
    const id=clip>=0?F+clip:points.findIndex((p,i)=>i>=N&&p.inputs.includes(focus))
    if(id>=N){originLesson=focus;open(id)}
  }
}
function guard(){
  if(span||level!==2||movie.seeking||!playing)return
  if(movie.currentTime>=media.start+media.seconds-1/60||movie.ended){
    movie.currentTime=media.start
    movie.play().catch(()=>{playing=false})
  }
}
function reveal(){
  if(!span&&level===2&&!movie.seeking&&movie.currentTime>=media.start&&movie.currentTime<media.start+media.seconds)movie.classList.add('active')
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
  if(level===2&&!span){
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
  if(span){span.t=clamp(span.t+sign*.2,0,48);redraw();return}
  if(level===2){
    movie.pause()
    movie.currentTime=media.start+(movie.currentTime-media.start+media.seconds+sign*.25)%media.seconds
  }else phase=(phase+1+sign/28)%1
  redraw()
}
function hit(x,y){
  for(const [a,b,rx,ry,id] of labels)if(Math.abs(a-x)<=rx&&Math.abs(b-y)<=ry)return id
  if(level)return -1
  if(cam.z<1.7){
    const i=near(x,y),[a,b]=mapPoint(zoneAt(i))
    return Math.hypot(x-a,y-b)<globeRadius()*.21?points.length+i:-1
  }
  let best=20,id=-1
  pts.forEach((pt,i)=>{
    if(results&&!results.includes(i)||cam.z>3&&points[i].zone!==near(w/2,h/2))return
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
    if(level===1&&medium&&pages()>1&&!portrait&&(x<w*.29||x>w*.71)){
      page=clamp(page+Math.sign(d),0,pages()-1);gate=now+240;redraw();return
    }
    delta+=d
    if(delta>45)back()
    else if(delta< -45)descend()
    return
  }
  let id=hit(x,y)
  if(results&&id<0&&hit(w/2,h/2)>=0){x=w/2;y=h/2;id=hit(x,y)}
  if(d<0&&id>=points.length){[x,y]=mapPoint(zoneAt(id-points.length))}
  const old=zoom
  const z=clamp(zoom*Math.exp(clamp(-d*.005,-.38,.38)),1,14)
  if(d<0&&id>=0&&id<points.length&&cam.z>=3.4&&z>=4.9){open(id,true);return}
  zoom=z
  if(z===1){home();return}
  tx=clamp(tx+(x-w/2-tx)*(1-z/old),-w*z,w*z)
  ty=clamp(ty+(y-h/2-ty)*(1-z/old),-h*z,h*z)
  redraw()
}
addEventListener('wheel',e=>{
  if(reader){
    const pre=reader.querySelector('pre')
    if(e.ctrlKey&&e.deltaY>0||e.deltaY>45&&(!e.target.closest('pre,nav')||pre.scrollTop+pre.clientHeight>=pre.scrollHeight-1)){
      e.preventDefault()
      if(performance.now()>gate)back()
    }
    return
  }
  e.preventDefault()
  wheel(e.deltaY*(e.deltaMode?18:e.ctrlKey?6:1),e.clientX,e.clientY)
},{passive:false})
const gap=()=>Math.hypot(...[0,1].map(k=>[...pointers.values()][0][k]-[...pointers.values()][1][k]))
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,[e.clientX,e.clientY])
  if(pointers.size===2){gesture=gap();drag=null}
  else drag={time:span?.t??movie.currentTime,x:e.clientX,y:e.clientY,tx,ty,phase,yaw,pitch,moved:false}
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
    if(!level&&!flat&&zoom<1.36){yaw=drag.yaw+dx*.007;pitch=clamp(drag.pitch-dy*.007,-1.55,1.55)}
    else if(!level){tx=clamp(drag.tx+dx,-w*zoom,w*zoom);ty=clamp(drag.ty+dy,-h*zoom,h*zoom);cam.x=tx;cam.y=ty}
    else if(span){playing=false;span.t=clamp(drag.time+48*dx/w,0,48)}
    else if(level===2&&focus===spanFilm){playing=false;movie.pause();movie.currentTime=clamp(drag.time+128*dx/w,0,127.96)}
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
    else if(id===-2||id===-3){page=(page+(id===-2?-1:1)+pages())%pages();redraw()}
    else if(id>=0)open(id,true)
    else if(level)descend()
  }
  drag=null
}
canvas.onpointercancel=e=>{pointers.delete(e.pointerId);drag=null}
addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return
  if(reader){if(['Escape','-'].includes(e.key))back();return}
  if(!level&&['2','6'].includes(e.key)){flat=e.key==='6';search.value='';results=null;home();return}
  if(!level&&e.key==='b'){bundle=bundle>=.99?0:Math.min(1,bundle+.25);redraw();return}
  if(level===1&&medium&&['ArrowUp','ArrowDown'].includes(e.key)){page=(page+(e.key==='ArrowUp'?-1:1)+pages())%pages();redraw();return}
  if(e.key==='Escape'||e.key==='-')back()
  else if(e.key==='Enter'||e.key==='+')descend()
  else if(span&&['2','3','5','h','m'].includes(e.key.toLowerCase()))setSpan(e.key.toLowerCase())
  else if(level===2&&focus===spanFilm&&['ArrowUp','ArrowDown'].includes(e.key)){
    const section=Math.floor(movie.currentTime/8)
    movie.currentTime=8*((section+(e.key==='ArrowDown'?1:15))%16)
  }
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight')seek(e.key==='ArrowRight'?1:-1)
  else if(e.code==='Space'){e.preventDefault();toggle()}
  else if(e.key==='0'){priorClip=null;origin=0;staged=false;back();search.value='';filter()}
  else if(level===2&&focus>=N+8&&focus<F&&['ArrowUp','ArrowDown'].includes(e.key)){
    const t=clamp(movie.currentTime-media.start,0,13.9)
    choice=clamp(choice+(e.key==='ArrowUp'?1:-1),0,focus===N+11?5:2)
    showMedia(samples[focus-N],t)
  }
  else if(level===2&&focus===N+7&&e.key.toLowerCase()==='c'){
    movie.pause();playing=false;movie.currentTime=movie.currentTime>=18?13.5:23.1
  }
  else if(e.key==='i')location.href=asset('joints.html#lesson-'+(focus<N?focus+1:points[focus].inputs[0]+1))
})
addEventListener('resize',resize)
resize()
// Preview exactly one level without adding a toolbar to the graph.
const preview=location.hash.match(/^#template-([a-z][a-z0-9-]*)-([1-6])$/)
if(preview){
  const id=points.findIndex(p=>p.template?.slug===preview[1]),n=Number(preview[2])
  if(id>=0){
    focus=id
    const {zone,x,y,feature}=points[id]
    if(n>=2){
      zoom=n===2?1.96:3.55
      const [ox,oy]=zoneAt(zone)
      tx=(w/2-ox-w*x)*zoom
      ty=(h/2-oy-h*y*(portrait?.95:1))*zoom
      cam={x:tx,y:ty,z:zoom}
    }
    if(n>=4){open(id,true,n>=5);depth=1}
    if(n===6)descend()
    history.replaceState(null,'',preview[0])
  }
}
if(location.hash==='#clamps'){region(points[spanLab].zone,true);open(spanLab)}
const initial=location.hash.match(/^#(lesson|links|film|video|sim|area)-(\d+)$/)
if(initial){
  const i=Number(initial[2])-1,kind=initial[1]
  if(kind==='area'&&zones[i])region(i,true)
  else{
    const id=kind==='video'?F+i:kind==='sim'?N+i:kind==='film'&&clipFor(i)>=0?F+clipFor(i):i
    if(points[id]){
      region(points[id].zone,true)
      if(kind==='links'&&id<N){
        tx-=w*points[id].x*zoom;ty-=h*points[id].y*zoom*(portrait?.95:1)
        cam={x:tx,y:ty,z:zoom}
      }
      open(id,kind==='links')
      if(kind==='film'){originLesson=i;origin=1}
    }
  }
}
gate=0
