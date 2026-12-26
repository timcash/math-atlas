// Scene units are millimetres. Camera rays pass through the actual
// 240 x 120 x 8 section. Magnification belongs to the thin trace only.
struct Shot {
    int id;
    float t, u, value, load, open;
    float tilt, yaw, scale, base, torch, strength;
};
float sq(float x){return x*x;}
float block(float3 p,float3 b,float r){
    float3 q=abs(p)-b+r;
    return length(max(q,0.f))+min(0.f,max(q.x,max(q.y,q.z)))-r;
}
float tube(float3 p,float r,float h){
    float2 d=abs(float2(length(p.xz),p.y))-float2(r,h);
    return min(0.f,max(d.x,d.y))+length(max(d,0.f));
}
float noise2(float2 p){
    uint2 q=as_type<uint2>(int2(floor(p)));
    return float(bm_hash(q.x+q.y*114007u)&65535u)/65535.f;
}
float surface(float x,Shot a){
    return a.id<2?0.f:a.value*sq(clamp(x/120.f,-1.f,1.f));
}
float2 nearest(float2 a,float d,float tag){return d<a.x?float2(d,tag):a;}
float gaussian(float x,float sigma){
    return 8.f/sigma*exp(-.5f*sq(x/sigma));
}
float2 scene(float3 p,Shot a){
    if(a.id==0||a.id>=8){
        // Each fin samples the same Gaussian with conserved integral.
        float x0=clamp(round(p.x/4.f),-30.f,30.f);
        float2 hit=float2(999.f,0.f);
        for(int i=-1;i<=1;i++){
            float x=clamp(x0+float(i),-30.f,30.f)*4.f;
            float h=4.f+(a.id==0?80.f*gaussian(x,a.value):64.f*exp(-.5f*sq((x-(a.id==8?a.value:0.f))/24.f)));
            float d=block(p-float3(x,h*.5f,0),float3(1.74f,h*.5f,34),.32f);
            hit=nearest(hit,d,1.f);
        }
        return float2(min(hit.x,5.f+max(0.f,abs(p.x)-122.f)),hit.y);
    }
    if(a.id==1){
        float e=30.f*a.value;
        float2 hit=float2(block(p-float3(e-23.f,0,0),float3(120.f+e,12.f,30.f),1.3f),1.f);
        return nearest(hit,block(p+float3(147,0,0),float3(4,21,39),1.f),2.f);
    }
    if(a.id==6){
        // Explode a cropped view of the transverse section. The front
        // faces represent 2 mm cells. The z extrusion shows seam direction.
        float pitch=2.03f+.38f*a.u;
        float dy=2.04f+.65f*a.u;
        float ix=clamp(floor(abs(p.x)/pitch),0.f,5.f);
        float row=clamp(floor(p.y/dy)+2.f,0.f,3.f);
        float3 q=float3(abs(p.x)-(ix+.5f)*pitch,p.y-(row-1.5f)*dy,p.z);
        return float2(block(q,float3(1,1,4),.053f),6.f+ix+6.f*row);
    }
    float3 q=p;
    q.y-=surface(p.x,a);
    float2 hit=float2(block(q,float3(120,4,60),.64f),1.f);
    if(a.id>=5){
        float ripple=cos(3.9f*q.x+1.4f*cos(q.z*.8f));
        float seam=length(float2(q.z,(q.y-3.65f)*1.35f))-1.45f-.095f*ripple;
        hit=nearest(hit,max(abs(q.x)-119.8f,seam)*.72f,3.f);
        if(a.id==5){
            float3 t=p-float3(a.torch,4.9f+120.f*smoothstep(.78f,.99f,a.t),0);
            t.x-=t.y*.13f;
            float tool=tube(t-float3(0,5,0),.78f,4.8f);
            tool=min(tool,tube(t-float3(0,16,0),6.4f,10));
            tool=min(tool,tube(t-float3(0,28,0),7.1f,2));
            tool=min(tool,tube(t-float3(0,39,0),8.2f,9));
            tool=min(tool,tube(t-float3(0,51,0),9.8f,3));
            tool=min(tool,tube(t-float3(0,128,0),8.7f,74));
            hit=nearest(hit,tool*.91f,4.f);
        }
    }
    if(abs(p.x)>80.f){
        // Pairs of jaws follow the end tangent. The separating motion is
        // an illustration of a quasistatic removal of the end couple.
        float pull=smoothstep(.43f,1.f,a.open);
        float gap=7.f*smoothstep(0.f,.42f,a.open);
        float dx=abs(p.x)-112.f-100.f*pull;
        float y=p.y-surface(112.f,a);
        float slope=2.f*a.value*112.f/14400.f;
        float3 g=float3(dx+y*slope,abs(y-dx*slope)-gap,abs(p.z)-40.f);
        float jaw=block(g-float3(0,7,0),float3(8,3,12),.85f);
        jaw=min(jaw,tube(g-float3(0,11,0),6,1.4f));
        jaw=min(jaw,tube(g-float3(0,16,0),4.4f,4));
        jaw=min(jaw,block(g-float3(7,22,0),float3(16,3.4f,9),.9f));
        jaw=min(jaw,block(float3(g.x-19.6f,g.y+gap,g.z),float3(3.4f,22.f+gap,9),.9f));
        hit=nearest(hit,jaw*.93f,2.f);
    } else {hit.x=min(hit.x,14.f);}
    return hit;
}
float3 normalAt(float3 p,Shot a){
    float3 e=float3(.105f,0,0);
    return normalize(float3(scene(p+e.xyz,a).x-scene(p-e.xyz,a).x,
                            scene(p+e.yxz,a).x-scene(p-e.yxz,a).x,
                            scene(p+e.yzx,a).x-scene(p-e.yzx,a).x));
}
float3 steel(float3 p,float3 ray,Shot a,float tag){
    float3 n=normalAt(p,a);
    float3 r=reflect(ray,n);
    float edge=powr(saturate(1.f+dot(n,ray)),3.f);
    float2 uv=float2(p.x+.3f*p.z,p.z+1.47f*p.y);
    float grain=noise2(uv*float2(.045f,5.f))*.09f+noise2(uv*4.f)*.06f;
    float card=r.x+.0042f*p.x+.003f*p.z;
    float lum=.07f+.18f*saturate(n.y)+.085f*n.x-.018f*n.z;
    lum+=.97f*exp(-sq((card+.45f)/.19f))+.23f*exp(-sq((card-.25f)/.14f));
    lum+=2.f*exp(-sq((r.y-.78f)/.095f))+.62f*exp(-sq((r.z-.43f)/.16f));
    lum*=.33f+.76f*abs(n.y)+.15f*abs(n.z);
    lum=lum*(.9f+grain)+.05f*edge;
    lum*=.36f+.22f*powr(abs(dot(r,normalize(float3(.4f,.76f,-.4f)))),4.f);
    float fine=noise2(uv*float2(.012f,3.f))-.5f;
    lum*=1.f+fine*.18f;
    float sheen=exp(-sq((r.x+.0032f*p.x-.0028f*p.z+.27f)/.07f));
    lum+=sheen*(.52f+.38f*fine);
    float3 red=float3(.6f,.0001f,.004f);
    float3 rgb=float3(lum);
    if(tag==2.f || tag==4.f){
        float3 q=tag==2.f?float3(abs(p.x)-112.f,abs(p.y)-7.f*smoothstep(0.f,.42f,a.open),abs(p.z)-40.f):p-float3(a.torch,4.9f,0);
        float grip=smoothstep(12.f,13.f,q.y)*(1.f-smoothstep(19.f,20.f,q.y));
        float rings=.7f+.3f*cos(6.f*q.y);
        float shine=exp(-sq((r.x-.4f)/.11f));
        float g=.24f*lum+.015f+.035f*edge+.67f*shine;
        return float3(g*(1.f-grip*.5f)+grip*rings*.14f);
    }
    if(a.id==0||a.id>=8){
        float x=round(p.x/4.f)*4.f;
        float heat=a.id==0?gaussian(x,a.value):a.id==8?exp(-.5f*sq((x-a.value)/24.f)):(abs(x-a.value)<(a.id==9?4.f:9.f)?.9f:0.f);
        float mask=smoothstep(.01f,.27f,heat);
        rgb*=.47f+max(0.f,n.y)*.4f;
        rgb=mix(rgb,(.12f+.6f*lum+1.6f*heat)*red,mask);
        rgb+=max(0.f,n.y)*mask*(.25f+2.2f*heat)*red;
        rgb+=float3(1.3f)*smoothstep(.82f,1.f,heat)*saturate(n.y);
        rgb*=.48f+.52f*smoothstep(0.f,16.f,p.y);
    } else if(a.id==1){
        float u=(p.x+143.f)/(240.f+60.f*a.value);
        float band=abs(fract(u*24.f+.5f)-.5f);
        rgb*=.83f-.55f*(1.f-smoothstep(.012f,.036f,band));
        rgb=mix(rgb,red*(lum*.6f+.8f),a.u*.78f);
        if(p.x>97.f) rgb+=red*.84f;
    } else {
        float h=p.y-surface(p.x,a);
        float ao=exp(-.011f*(sq(abs(p.x)-112.f)+sq(abs(p.z)-40.f)));
        rgb*=1.f-.91f*ao*(1.f-a.open);
        if(a.id<5){
            float strain=abs(h)/4.f*a.load;
            float yielded=smoothstep(1.f,1.035f,strain);
            float face=smoothstep(.75f,.99f,n.z);
            float core=1.f-smoothstep(.08f,.24f,abs(h));
            float marks=1.f-smoothstep(.08f,.24f,abs(p.x-10.f*round(p.x/10.f)));
            rgb*=1.f-.6f*marks*face;
            rgb=mix(rgb,float3(1.56f),core*face);
            rgb=mix(rgb,red*(.5f+.8f*lum),yielded*(.54f+.44f*face)*(1.f-.38f*a.open));
            rgb+=red*(1.f-smoothstep(.05f,.42f,abs(p.z-58.f)));
        } else {
            float2 q=float2(p.x-a.torch,p.z);
            float heat=a.strength*exp(-sq(q.y/7.f)-sq(q.x/(q.x<0.f?21.f:7.f)));
            if(tag==3.f) rgb=rgb*.45f+float3(.04f+.07f*cos(3.9f*p.x+1.4f*cos(p.z*.8f)));
            rgb=mix(rgb,red*(1.f+heat*2.f),saturate(heat*2.f));
            rgb+=8.f*float3(1.f,.34f,.33f)*heat*heat*heat;
        }
    }
    return rgb;
}
float lineAt(float2 p,float2 a,float2 b,float w){
    float2 d=b-a;
    return 1.f-smoothstep(w,w+.58f,length(p-a-d*saturate(dot(p-a,d)/max(.001f,dot(d,d)))));
}
float3 measure(float3 rgb,float2 uv,Shot a){
    float3 crimson=float3(.95f,.0001f,.012f);
    float3 silver=float3(.84f);
    float x=uv.x-480.f;
    float start=120.f,end=840.f,base=429.f;
    if(a.id>=8){
        float r=a.value/24.f,g=exp(-.5f*r*r);
        float slope=-64.f*r*g/24.f;
        float2 pivot=float2(480+a.value*3.f,360.f-(4.f+64.f*(a.id==8?1.f:g))*3.f);
        if(a.id==9){
            float2 v=normalize(float2(1,-slope))*85.f;
            rgb+=silver*lineAt(uv,pivot-v,pivot+v,.85f);
        } else if(a.id==10){
            for(int i=-12;i<12;i++){
                float2 x=float2(i,i+1)*1.5f;
                float2 y=x*slope+32.f*g*(r*r-1.f)*x*x/576.f;
                rgb+=silver*lineAt(uv,pivot+3.f*float2(x.x,-y.x),pivot+3.f*float2(x.y,-y.y),.85f);
            }
        }
        return rgb+silver*(1.f-smoothstep(3.f,4.f,length(uv-pivot)));
    }
    if(a.id==0){
        start=480.f-a.value*a.scale;
        end=960.f-start;
        base=405.f;
    } else if(a.id==1){
        start=480.f+97.f*a.scale;
        end=start+60.f*a.value*a.scale;
        base=365.f;
        float dash=step(3.f,fmod(uv.y,7.f));
        rgb+=silver*lineAt(uv,float2(start,190),float2(start,base),.27f)*dash;
        rgb+=crimson*lineAt(uv,float2(end,307),float2(end,base),.25f);
    } else if(a.id==5 || a.id==6) return rgb;
    if(a.id<2){
        if(a.id==0) rgb+=silver*lineAt(uv,float2(480,base-4),float2(480,base+4),.55f);
        rgb+=crimson*lineAt(uv,float2(start,base),float2(end,base),.66f);
        for(int j=0;j<2;j++){float xx=j==0?start:end; rgb+=silver*lineAt(uv,float2(xx,base-6),float2(xx,base+6),.52f);}
    } else {
        float k=a.id==7?180.f:4.f;
        float b=base-3.f*k*a.value*sq(x/360.f);
        float line=(1.f-smoothstep(.62f,1.3f,abs(uv.y-b)))*step(abs(x),360.f);
        rgb+=silver*.35f*lineAt(uv,float2(start,base),float2(end,base),.12f);
        rgb+=crimson*line;
        rgb+=silver*lineAt(uv,float2(end+7,base),float2(end+7,base-3.f*k*a.value),.31f);
        float radius=length(float2(abs(x)-360.f,uv.y-b));
        rgb+=1.5f*(1.f-smoothstep(1.8f,2.5f,radius));
        rgb+=silver*(1.f-smoothstep(2.f,2.7f,length(float2(x,uv.y-base))));
    }
    return rgb;
}
kernel void atlas_steel(device half4 *img [[buffer(0)]], constant BmCustomUni &u [[buffer(1)]], uint2 p [[thread_position_in_grid]]) {
    if(p.x>=u.w || p.y>=u.h) return;
    float2 uv=(float2(p)+.5f)*960.f/float(u.w);
    Shot a;
    a.id=int(u.params[0]); a.t=u.params[1]; a.u=u.params[2]; a.value=u.params[3];
    a.load=u.params[4]; a.open=u.params[5];
    a.strength=saturate((a.load-20.f)/530.f);
    a.torch=a.id==5?mix(-20.f,20.f,smoothstep(.08f,.92f,a.t)):20.f;
    a.tilt=.36f; a.yaw=.27f; a.scale=2.75f; a.base=244.f;
    if(a.id==0||a.id>=8){
        a.base=333.f; a.scale=3.14f; a.tilt=.27f+.17f*a.u; a.yaw=.24f*(1.f-a.u);
    } else if(a.id==1){
        a.base=264.f; a.scale=2.73f; a.tilt=.48f; a.yaw=0.f;
    } else if(a.id<=4){
        float f=a.id==2?a.u:1.f;
        float g=a.id==3?a.u:(a.id==4?1.f:0.f);
        a.yaw=.35f-.22f*f-.13f*g;
        a.tilt=.39f-.21f*f-.13f*g;
        a.scale=2.48f+.32f*f+.27f*g;
        a.base=237.f-7.f*f;
    } else {
        float u2=a.id==7?smoothstep(0.f,.35f,a.t):0.f;
        a.tilt=.55f-.35f*u2; a.yaw=.33f*(1.f-u2);
        a.scale=2.51f+.5f*u2; a.base=276.f-51.f*u2;
    }
    if(a.id==6){
        a.tilt=.28f-.17f*a.u; a.yaw=.29f-.18f*a.u;
        a.scale=27.f-1.f*a.u; a.base=264.f;
        a.strength=0.f;
    }
    if(a.id>=11 && a.value>0.f){
        img[p.y*u.stride+p.x]=half4(half3(projectionScene(uv,a.t,a.value)),1);
        return;
    }
    if(a.id>=253 && a.id<=260){
        img[p.y*u.stride+p.x]=half4(half3(algebra(uv,a.id-253,a.t)),1);
        return;
    }
    if(a.id>=11){
        float3 rgb=float3(.004f);
        for(int i=0;i<3;i++){
            float2 p=uv-float2(180.f+i*300.f,253.f);
            float drive=saturate(1.f-abs(a.u*2.f-i));
            float3 col=mix(float3(.45f),float3(1.f,.006f,.015f),drive);
            float r=43.f+14.f*drive;
            for(int k=0;k<9;k++){
                float rad=float(k)*.349066f+a.t*3.141593f;
                float2 q=float2(cos(rad)*p.x+sin(rad)*p.y,cos(rad)*p.y-sin(rad)*p.x);
                rgb+=col*(1.f-smoothstep(.45f,1.2f,abs(length(q*float2(1,1.9))-r)))*.7f;
            }
            if(i<2)rgb+=col*lineAt(p,float2(66,0),float2(232,0),.52f);
        }
        rgb+=float3(2.f,.03f,.04f)*exp(-.008f*sq(length(uv-float2(180.f+600.f*a.u,253.f))));
        img[p.y*u.stride+p.x]=half4(half3(rgb),1);
        return;
    }
    if(a.id>=8){a.tilt=0.f;a.yaw=0.f;a.scale=3.f;a.base=360.f;}
    float3 eye=float3(sin(a.yaw)*cos(a.tilt),sin(a.tilt),cos(a.yaw)*cos(a.tilt));
    float3 right=float3(cos(a.yaw),0,-sin(a.yaw));
    float3 up=cross(eye,right);
    float3 origin=eye*190.f+((uv.x-480.f)*right+(a.base-uv.y)*up)/a.scale;
    float2 q=(uv-float2(480,a.base))/float2(485,255);
    float3 rgb=float3(.0015f+.013f*exp(-1.4f*dot(q,q)));
    float travel=0.f;
    for(int i=0;i<85;i++){
        float3 pos=origin-eye*travel;
        float2 d=scene(pos,a);
        if(d.x<.042f){
            if(a.id==6){
                int code=int(d.y)-6;
                uint pair=uint(u.params[4+code/2]);
                float intensity=float((pair>>((code%2)*12))&4095u)/4095.f;
                float3 n=normalAt(pos,a);
                float shine=.055f+.23f*max(0.f,n.y)+.028f*n.z+.014f*n.x;
                float3 base=float3(shine+.018f*cos(pos.y*2.f+pos.x*.65f));
                float3 signal=float3(.62f,.0004f,.012f)*(.4f+intensity*1.4f+n.y*.35f);
                rgb=mix(base,signal,smoothstep(.004f,.36f,intensity));
                rgb+=1.3f*powr(saturate(dot(n,normalize(float3(.15f,.69f,.71f)))),32.f);
            } else rgb=steel(pos,-eye,a,d.y);
            break;
        }
        travel+=d.x*.91f;
        if(travel>364.f) break;
    }
    if(a.id==5){
        float3 source=float3(a.torch,5.f,0);
        float2 spot=float2(480,a.base)+float2(dot(source,right),-dot(source,up))*a.scale;
        float2 d=uv-spot;
        float on=smoothstep(.13f,.34f,a.t)*(1.f-smoothstep(.65f,.8f,a.t));
        float3 flame=float3(1.f,.018f,.034f);
        rgb+=on*(flame*1.3f*exp(-length(d)*.055f)+float3(27.f)*exp(-.017f*dot(d,d)));
        rgb+=on*exp(-abs(d.y)*1.5f-abs(d.x)*.016f)*float3(2.f,.3f,.32f);
        if(dot(d,d)<32000.f && on>0.f){
            for(uint i=1;i<=24;i++){
                float f=fract(a.t*13.f+float(i)*.618f);
                float2 velocity=float2(sin(float(i)*3.81f)*112.f,-40.f-119.f*fract(float(i)*.413f));
                float2 end=f*velocity+float2(0,142.f*f*f);
                float2 tail=end-(velocity+float2(0,284.f*f))*.052f;
                rgb+=on*lineAt(d,tail,end,.35f)*float3(4.f,1.8f,1.8f)*sq(1.f-f);
            }
        }
    }
    rgb=measure(rgb,uv,a);
    float cut = a.id==0 ? 1.f : smoothstep(0.f,.048f,a.t);
    if(a.id==2 || a.id==3 || a.id==4) cut = a.id==2 ? cut : 1.f;
    if(a.id!=2 && a.id!=3) cut*=1.f-smoothstep(.946f,1.f,a.t);
    img[p.y*u.stride+p.x]=half4(half3(rgb*cut),1);
}
