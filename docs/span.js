// Browser equivalent of src/span.blood. Track temperatures on both layers
// while trying different pad layouts at exactly the same instant.
export function pass(){
  const row=()=>new Float64Array(81)
  let top=row(),base=row(),next=row(),lower=row(),tick=0
  const q=row(),r=.045*.025/.0039
  function heat(end){
    if(end<tick){top.fill(0);base.fill(0);tick=0}
    while(tick<end){
      let sum=0
      for(let i=0;i<=80;i++){
        const d=(4*i-.2*(tick+.5))/12
        q[i]=Math.exp(-.5*d*d)
        sum+=q[i]*(i===0||i===80?.5:1)
      }
      const pulse=tick<1600?960*.025/(sum*4*40*3*.0039):0
      for(let i=0;i<=80;i++){
        const a=i===0?1:i-1,b=i===80?79:i+1
        const exchange=r*(top[i]-base[i])/9
        next[i]=top[i]+pulse*q[i]-exchange+r*(top[a]+top[b]-2*top[i])/16
        lower[i]=base[i]+exchange+r*(base[a]+base[b]-2*base[i])/16
      }
      const up=top,down=base
      top=next;base=lower;next=up;lower=down;tick++
    }
  }
  const w=row(),d=row(),l=row(),m=row(),rhs=row(),fixed=row()
  return (end,stations)=>{
    heat(end)
    const stride=80/(stations-1)
    for(let i=0;i<=80;i++){
      fixed[i]=i%stride===0
      q[i]=i===0||i===80?0:12e-6*(top[i]-base[i])*16/3
    }
    for(let k=0;k<200;k++){
      for(let i=1;i<80;i++){
        if(fixed[i]){w[i]=l[i]=m[i]=d[i]=rhs[i]=0;continue}
        const b=m[i]=i>2&&!fixed[i-2]?1/d[i-2]:0
        const a=l[i]=fixed[i-1]?0:(-4-b*d[i-2]*l[i-1])/d[i-1]
        d[i]=(i===1||i===79?5:6)-a*a*d[i-1]-(b?b*b*d[i-2]:0)
        rhs[i]=2*q[i]-q[i-1]-q[i+1]-a*rhs[i-1]-(b?b*rhs[i-2]:0)
      }
      let worst=1e-10,j=0
      for(let i=79;i>0;i--){
        if(fixed[i])continue
        w[i]=rhs[i]/d[i]-l[i+1]*w[i+1]-(i<79?m[i+2]*w[i+2]:0)
        if(-w[i]>worst){j=i;worst=-w[i]}
      }
      if(j){fixed[j]=1;continue}
      for(let i=1;i<80;i++){
        if(!fixed[i]||i%stride===0)continue
        const reaction=4*(w[i-1]+w[i+1])+2*q[i]-q[i-1]-q[i+1]-(w[i-2]||0)-(w[i+2]||0)
        if(reaction>worst){worst=reaction;j=i}
      }
      if(!j){
        for(let i=1;i<80;i++)w[i]=Math.max(0,w[i])
        return {top,base,w,peak:Math.max(...w)}
      }
      fixed[j]=0
    }
    throw Error('Table contact did not converge')
  }
}

export function renderSpan(c,width,height,s){
  const {w,peak,top,base}=s.solve(Math.round(s.t*40),s.pads)
  const red='#ff3544',paper='#f3f1e9'
  const scale=Math.min(width/960,height/540),wide=width>640
  c.save()
  c.translate(width/2,height/2)
  c.scale(scale,scale)
  c.translate(-480,-270)
  const box=(x,y,a,b,ink)=>{c.fillStyle=ink;c.fillRect(x,y,a,b)}
  const stroke=(points,ink,size)=>{
    c.beginPath()
    for(const [x,y] of points)c.lineTo(x,y)
    c.strokeStyle=ink;c.lineWidth=size;c.stroke()
  }
  const text=(str,x,y,ink,size)=>{
    c.fillStyle=ink;c.font='500 '+size+'px system-ui';c.textAlign='center';c.fillText(str,x,y)
  }
  c.textBaseline="alphabetic"
  const label=wide?17:29
  box(40,110,880,330,'#1b1a1a')
  for(let i=0;i<880;i+=6)for(let j=0;j<330;j+=6)
    if(Math.abs(i-440)>295)box(i+40,j+110,1.3,1.3,'#434141')
  c.strokeStyle='#767573';c.lineWidth=1.4;c.strokeRect(40,110,880,330)
  if(s.heat){
    for(let i=0;i<=80;i++){
      for(const [v,y] of [[top[i],186],[base[i],274]]){
        box(176+i*8,y,7,76,'rgba(255,53,68,'+Math.min(1,.11+v/156)+')')
      }
    }
    text('Top',111,235,paper,label)
    text('Base',111,320,paper,label)
  }else{
    box(108,351,744,30,'#444')
    box(108,351,744,2,paper)
    const pts=Array.from(w,(v,i)=>[160+8*i,351-v*(s.trueScale?2:480)])
    c.beginPath()
    for(const [x,y] of pts)c.lineTo(x,y)
    c.closePath();c.fillStyle='#8f1721';c.fill()
    stroke(pts.map(([x,y])=>[x,y-6]),'#979491',12)
    stroke(pts.map(([x,y])=>[x,y-12]),paper,1.6)
    stroke(pts,red,3)
    for(let j=0;j<s.pads;j++){
      const x=160+640*j/(s.pads-1)
      box(x-5,275,10,56,paper)
      box(x-3,275,6,56,'#646260')
      box(x-17,273,34,7,paper)
      box(x-15,320,30,19,paper)
      box(x-14,322,28,8,'#424244')
    }
  }
  box(160,153,640,1.2,'#666')
  if(s.t<=40){
    const x=160+s.t*16
    c.beginPath();c.arc(x,153,5,0,2*Math.PI);c.fillStyle=paper;c.fill()
  }
  text(s.t.toFixed(1)+' s',130,420,paper,label)
  text(s.heat?'Layer temperature rise':peak.toFixed(3)+' mm',480,420,red,wide?23:33)
  text(s.heat?'°C':s.trueScale?'Gap ×1':'Gap ×240',815,420,paper,label)
  c.restore()
  box(0,height-4,width*s.t/48,4,red)
  return peak
}
