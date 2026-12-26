// Ink drawing in 960 x 540 page coordinates, in linear light.
constant float3 redInk=float3(.98,.016,.033);
constant float3 ivory=float3(.94,.92,.865);
constant float3 coal=float3(.006,.006,.007);
float edgeInk(float d){return 1.f-smoothstep(-.34f,.34f,d);}
float boxInk(float2 p,float x,float y,float w,float h){
    float2 d=abs(p-float2(x,y))-float2(w,h);
    return edgeInk(max(d.x,d.y));
}
float rule(float2 p,float x,float y,float a,float b,float r){
    float2 d=float2(a-x,b-y),q=p-float2(x,y);
    return edgeInk(length(q-d*saturate(dot(q,d)/max(.001f,dot(d,d))))-r);
}
float disc(float2 p,float x,float y,float r){return edgeInk(length(p-float2(x,y))-r);}
float screenDot(float2 p,float radius){
    float2 q=float2(p.x+p.y,p.x-p.y)*.7071f;
    return edgeInk(length(fract(q/4.5f)-.5f)*4.5f-radius);
}
float hatch(float2 p){return smoothstep(.69f,.8f,fract((p.x+p.y)*.125f));}
float3 barInk(float3 c,float2 p,float left,float right,float y,float h){
    float x=(left+right)*.5f,w=(right-left)*.5f;
    c=mix(c,ivory,boxInk(p,x,y,w,h));
    float tint=.19f+.13f*cos(p.x*.034f)+.045f*hatch(p);
    c=mix(c,ivory*tint,boxInk(p,x,y,w-1.4f,h-1.4f));
    c=mix(c,coal,boxInk(p,x,y+h*.48f,w-1.35f,h*.48f));
    c+=ivory*.16f*boxInk(p,x,y+h*.48f,w-2.f,h*.44f)*screenDot(p,1.f);
    return c;
}
float3 pad(float3 c,float2 point,float x,float y){
    float2 p=point-float2(x,y);
    c=mix(c,ivory,boxInk(p,0,-34,5,25));
    c=mix(c,(.06f+.34f*fract((p.y+p.x*.35f)/4.f))*ivory,boxInk(p,0,-34,4,25));
    c=barInk(c,p,-14,14,-53,6);
    c=barInk(c,p,-18,18,-23,8);
    c=mix(c,ivory,boxInk(p,0,-6,11,5));
    c=mix(c,coal,boxInk(p,0,-6,9,4));
    c+=ivory*boxInk(p,-4,-6,1,4)*.34f;
    return c;
}
float3 bench(float3 c,float2 p,float y){
    c=mix(c,ivory*.4f,boxInk(p,480,y+18,374,18));
    c=mix(c,coal,boxInk(p,480,y+18,373,17));
    c+=ivory*(.012f+.045f*hatch(p))*boxInk(p,480,y+18,372,16);
    c+=ivory*.65f*boxInk(p,480,y+1,374,.85f);
    return c;
}
float3 weldScene(float3 c,float2 page,float t){
    // Oblique projection of a perforated table and two edge-gripped halves.
    float2 p=page-float2(480,283);
    float2 b=float2(p.x+.62f*p.y,p.y);
    float2 q=abs(b)-float2(398,91);
    float skin=edgeInk(max(q.x,q.y));
    float2 d=float2(p.x+.62f*(p.y-26.f),p.y-26.f);
    c=mix(c,ivory*.32f,edgeInk(max(abs(d.x)-398.f,abs(d.y)-91.f)));
    float2 side=abs(float2(p.x+.62f*(p.y-25.f),p.y-25.f))-float2(397,90);
    c=mix(c,ivory*(.024f+.014f*hatch(p)),edgeInk(max(side.x,side.y)));
    if(p.y>91.f&&p.y<117.f && p.x> -398.f-.62f*91.f && p.x<398.f-.62f*91.f)c=ivory*(.035f+.026f*hatch(p));
    float2 hole=float2(b.x,b.y*2.f);
    hole-=round(hole/80.f)*80.f;
    float h=length(hole);
    float3 surface=ivory*(.068f+.028f*sin(p.x*.021f)+.025f*screenDot(p,1.35f));
    surface=mix(surface,ivory*.53f,edgeInk(h-11.7f));
    surface=mix(surface,coal,edgeInk(h-10.3f));
    c=mix(c,ivory*.55f,skin);
    c=mix(c,surface,edgeInk(max(q.x,q.y)+1.15f));
    // Grain follows the stock along the travel direction.
    float2 a=float2(p.x+.62f*(p.y+12.f),p.y+12.f);
    float2 z=abs(a)-float2(320,20);
    c=mix(c,coal,boxInk(b,0,6,329,26)*.62f);
    c=barInk(c,p,-332,308,14,6);
    c=mix(c,ivory,edgeInk(max(z.x,z.y)));
    float gloss=.24f+.35f*powr(.5f+.5f*cos(a.x*.019f+a.y*.02f),5.f)+.04f*sin(a.y*5.f);
    c=mix(c,ivory*gloss,edgeInk(max(z.x,z.y)+1.25f));
    float x=640.f*t-320.f;
    c=mix(c,a.x<x?ivory*(.52f+.21f*cos(1.8f*a.x)):coal,boxInk(a,0,0,320,a.x<x?2.3f:1.f));
    for(int j=0;j<2;j++){
        float loc=j?320.f:-320.f;
        for(int i=0;i<2;i++){
            float sign=i?1.f:-1.f;
            float2 v=float2(loc-10.f*sign,-12.f+sign*16.f);
            c=barInk(c,p,v.x-21.f,v.x+21.f,v.y+sign*22.f,5.f);
            c=pad(c,p,v.x,v.y);
        }
    }
    float2 s=p-float2(x,-13.f);
    s.x+=.22f*s.y;
    c=barInk(c,s,-4,4,-15,10);
    c=barInk(c,s,-11,11,-40,20);
    c=barInk(c,s,-16,16,-82,24);
    c=barInk(c,s,-12,12,-148,42);
    for(int i=0;i<4;i++) c+=ivory*.5f*boxInk(s,0,-66.f-6.f*i,16,.6f);
    s=p-float2(x,-13.f);
    float on=smoothstep(0.f,.05f,t)*(1.f-smoothstep(.95f,1.f,t));
    c+=on*redInk*(2.2f*exp(-length(s)*.054f)+exp(-abs(s.y)-abs(s.x)*.015f));
    if(dot(s,s)<13900.f){
        for(int j=0;j<17;j++){
            float a=fract(t*18.f+float(j)*.618f);
            float2 v=float2(102.f*sin(float(j)*4.91f),-125.f*fract(.317f*j)-23.f);
            float2 e=v*a+float2(0.f,a*a*93.f);
            c+=on*(ivory+redInk)*rule(s,e.x,e.y,e.x-v.x*.08f,e.y-(v.y+186.f*a)*.08f,.6f)*(1.f-a);
        }
    }
    return c+ivory*on*6.f*exp(-dot(s,s)/57.f);
}
float gapInk(int j,constant BmCustomUni &u){
    return float((uint(u.params[4+j/2])>>uint((j%2)*12))&4095u)/16000.f;
}
kernel void span_ink(device half4 *img [[buffer(0)]],constant BmCustomUni &u [[buffer(1)]],uint2 px [[thread_position_in_grid]]){
    if(px.x>=u.w||px.y>=u.h)return;
    float2 p=(float2(px)+.5f)*960.f/float(u.w);
    int id=int(u.params[0]);
    float t=u.params[1],s=u.params[2],r=u.params[3];
    float x=p.x,y=p.y;
    float2 q=abs(p-float2(480,275))-float2(440,165);
    float d=max(q.x,q.y);
    float3 c=coal;
    if(d<1.f){
        float vign=saturate((abs(x-480.f)*.6f+abs(y-275.f)-138.f)/235.f);
        c=ivory*(.01f+.009f*(1.f-vign)+screenDot(p,1.42f*vign)*.037f);
        float3 bg=c;
        float a=clamp((x-160.f)/640.f,0.f,1.f);
        float mid=4.f*a*(1.f-a);
        if(id<=2||id==15){
            float prog=id==15?1.f-smoothstep(.51f,.98f,t):id==0?s:1.f;
            float loc=160.f+640.f*prog;
            float stations=id==15?1.f-smoothstep(.15f,.43f,t):0.f;
            c=mix(c,ivory*.115f,rule(p,160,270,800,270,.6f));
            c=mix(c,ivory,rule(p,160,270,loc,270,1.4f));
            for(int i=0;i<=8;i++){
                float pos=160.f+i*80.f;
                float v=1.f-smoothstep(0.f,10.f,pos-loc);
                c=mix(c,ivory*.18f,disc(p,pos,270,3.f));
                if(id==1){
                    float h=9.f+19.f*exp(-abs(s*8.f-i));
                    c=mix(c,ivory,boxInk(p,pos,270,.82f,h));
                    for(int j=1;j<4&&i<8;j++)c+=ivory*.3f*boxInk(p,pos+20.f*j,270,.5f,5);
                }
                c=mix(c,ivory,disc(p,pos,270,5.f)*v);
                if(stations>0.f&&i%2==0)c=mix(c,pad(c,p,pos,259.f),stations);
            }
            if(id==1){
                c+=redInk*rule(p,160,224,240,224,1.3f);
                c+=ivory*(boxInk(p,160,224,.7f,6)+boxInk(p,240,224,.7f,6));
            }
            float at=id==2?160.f+640.f*r:loc;
            if(id==2)c+=redInk*boxInk(p,at,270,.8f,49.f);
            if(id==1)at=160.f+640.f*s;
            c=mix(c,coal,disc(p,at,270,11.f));
            c=mix(c,redInk,disc(p,at,270,8.f));
        }else if(id==3){
            float end=750.f+76.8f*s;
            c=barInk(c,p,110,end,276,28);
            c=mix(c,redInk,boxInk(p,(750.f+end)*.5f,276,(end-750.f)*.5f,27));
            c+=ivory*boxInk(p,750,276,.7f,63)*step(.5f,fract(y/8.f));
            c+=redInk*rule(p,750,333,end,333,1.1f);
            c+=ivory*boxInk(p,end,333,.7f,5);
        }else if(id==4||id==5){
            float up=id==4?82.f*s:82.f;
            float base=331.f;
            if(id==5)c=bench(c,p,base);
            float dy=y+mid*up;
            float2 v=float2(x,dy);
            c=barInk(c,v,160,800,base-15,15);
            c=mix(c,redInk,boxInk(v,480,base-26,320,4));
            if(id==5){
                for(int i=0;i<2;i++)c=pad(c,p,160.f+640.f*i,base-30.f-69.f*(1.f-s));
            }
        }else if(id==6){
            c=weldScene(c,p,r);
        }else if(id==7){
            int ax=clamp(int((x-172.f)/31.f),0,20);
            int row=y>270.f?1:0,index=row*21+ax;
            float temp=float((uint(u.params[2+index/3])>>(8*(index%3)))&255u);
            float2 m=p-float2(187.5f+31.f*ax,230.f+85.f*row);
            c=mix(c,ivory*.38f,boxInk(m,0,0,14.5f,36));
            c=mix(c,mix(ivory*.058f,redInk,saturate(temp/153.f)),boxInk(m,0,0,13.6f,35));
            float spot=187.5f+310.f*smoothstep(.09f,.82f,t);
            c+=ivory*disc(p,spot,170,4.2f);
            c+=ivory*.8f*boxInk(p,spot,181,.6f,7);
        }else if(id==8){
            for(int j=0;j<2;j++){
                float h=u.params[3+j]*4.5f;
                c=mix(c,j==0?redInk:ivory,boxInk(p,182.f+h*.5f,226.f+85.f*j,h*.5f,13));
            }
            float h=182.f+u.params[4]*4.5f;
            float w=182.f+u.params[3]*4.5f;
            c+=ivory*smoothstep(.3f,.52f,t)*(rule(p,h,269,w,269,.8f)+boxInk(p,h,269,.7f,5)+boxInk(p,w,269,.7f,5));
        }else if(id!=13){
            int i=min(int(a*20.f),19);
            float rise=mix(gapInk(i,u),gapInk(i+1,u),a*20.f-i)*480.f;
            float base=351.f;
            c=bench(c,p,base);
            c=mix(c,redInk*(.18f+.16f*screenDot(p,1.15f)),boxInk(p,480,base-rise*.5f,320,rise*.5f));
            c=barInk(c,float2(x,y+rise),160,800,base-8,8);
            c=mix(c,redInk,boxInk(p,480,base-rise,320,1.25f));
            int gaps=id==11?2:id==12?4:1;
            for(int j=0;j<=gaps;j++) c=pad(c,p,160.f+j*640.f/gaps,base-16.f);
            if(id==9){
                float h=480.f*gapInk(10,u);
                c+=ivory*rule(p,480,base,480,base-h*s,.85f);
                c+=ivory*boxInk(p,480,base-h*s,7,.72f);
                c+=ivory*boxInk(p,480,base,7,.72f);
            }else if(id!=14){
                float loc=160.f+640.f*r;
                c+=ivory*disc(p,loc,156,4);
                c+=ivory*.28f*boxInk(p,loc,219,.52f,54)*step(.6f,fract(y/6.f))*step(y,base-rise-21.f);
                c+=ivory*.18f*boxInk(p,480,156,320,.48f);
            }
        }else{
            for(int j=0;j<3;j++){
                float h=u.params[4+j]*1760.f*smoothstep(.045f+.18f*j,.3f+.18f*j,t);
                float level=201.f+j*83.f;
                c+=ivory*.16f*boxInk(p,471,level,220,.45f);
                c=mix(c,redInk,boxInk(p,251.f+h*.5f,level,h*.5f,10.f));
                c+=ivory*boxInk(p,251.f+h,level,.85f,12.f);
            }
        }
        if(id!=0&&id!=15)c=mix(bg,c,smoothstep(0.f,.055f,t)*(1.f-smoothstep(.93f,1.f,t)));
        c=mix(c,ivory*.52f,edgeInk(abs(d)-.6f));
    }
    img[px.y*u.stride+px.x]=half4(half3(c),1);
}
