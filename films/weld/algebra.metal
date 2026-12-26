// Oblique orthographic coordinates on the e1,e2 plane, in design pixels.
float2 planePoint(float2 o,float2 a){
    return o+178.f*float2(.969f*a.x+.247f*a.y,.188f*a.x-.737f*a.y);
}
float beam(float2 p,float2 a,float2 b){
    float2 d=normalize(b-a);
    float2 n=float2(-d.y,d.x);
    float2 q=p-b;
    float arrow=1.f-smoothstep(-.4f,.4f,max(abs(dot(q,n))+.42f*dot(q,d),-dot(q,d)-15.f));
    return max(lineAt(p,a,b-9.f*d,1.2f),arrow);
}
float pulse(float2 p,float2 a){
    float d=length(p-a);
    return .42f*exp(-.08f*d)+1.6f*(1.f-smoothstep(3.f,4.f,d));
}
float3 algebra(float2 uv,int kind,float t){
    float theta=t*6.2831853f;
    float2 a=float2(1,0), b=float2(cos(theta),sin(theta));
    bool area=kind>=1&&kind<=4;
    float2 o=float2(area?407:480,276);
    float2 p=(uv-o)/178.f;
    float2 q=float2(.737f*p.x+.247f*p.y,.188f*p.x-.969f*p.y)/.760589f;
    float r=length(q);
    float3 red=float3(.94f,.008f,.027f);
    float3 rgb=float3(.003f+.013f*exp(-r*r*.8f));
    float2 g=abs(fract(q*5.f+.5f)-.5f);
    float fade=1.f-smoothstep(1.2f,2.4f,r);
    rgb+=.06f*(1.f-smoothstep(.004f,.032f,min(g.x,g.y)))*fade;
    rgb+=.19f*(1.f-smoothstep(.001f,.006f,min(abs(q.x),abs(q.y))))*fade;
    rgb+=.48f*(1.f-smoothstep(.002f,.009f,abs(r-1.f)));
    rgb+=.37f*(1.f-smoothstep(.017f,.031f,abs(r-1.04f)))*(1.f-smoothstep(.0f,.034f,abs(fract(atan2(q.y,q.x)*11.459156f+.5f)-.5f)));
    float2 x=planePoint(o,a),y=planePoint(o,b);
    if(area){
        float2 tip=planePoint(o,a+b);
        float u=q.y/(abs(b.y)<.0001f?.0001f:b.y);
        float v=q.x-u*b.x;
        float inside=step(0.f,min(min(u,v),min(1.f-u,1.f-v)));
        float stripes=.28f+.72f*smoothstep(.92f,1.f,cos(75.f*(q.x+sign(b.y)*q.y)-theta*2.f));
        rgb+=red*inside*stripes;
        rgb+=red*(lineAt(uv,y,tip,.84f)+lineAt(uv,x,tip,.84f));
        rgb+=red*pulse(uv,tip);
        if(kind==4){
            float2 foot=planePoint(o,float2(b.x,0));
            rgb+=.6f*lineAt(uv,y,foot,.62f);
            rgb+=red*lineAt(uv,o,foot,4.2f);
        }
    }
    if(kind==6)rgb+=.52f*lineAt(uv,planePoint(o,-1.5f*b),planePoint(o,1.5f*b),.95f);
    if(kind==7){
        float2 halfAngle=float2(cos(theta*.5f),sin(theta*.5f));
        rgb+=.72f*lineAt(uv,o,planePoint(o,halfAngle),.85f);
        rgb+=.8f*pulse(uv,planePoint(o,halfAngle));
    }
    rgb+=.92f*beam(uv,o,x);
    if(kind!=7)rgb+=(area||kind>4?float3(.85f):red)*beam(uv,o,y);
    if(kind>=5||kind==0){
        float2 end=kind==5||kind==6?float2(cos(2.f*theta),sin(2.f*theta)):b;
        rgb+=red*(beam(uv,o,planePoint(o,end))+pulse(uv,planePoint(o,end)));
        for(int n=1;n<=16;n++){
            float f=float(n)/17.f;
            float t0=(kind==5||kind==6?2.f:1.f)*theta-f*1.12f;
            float2 tail=planePoint(o,float2(cos(t0),sin(t0)));
            rgb+=red*.4f*sq(1.f-f)*pulse(uv,tail);
        }
    }
    return rgb+pulse(uv,o);
}
