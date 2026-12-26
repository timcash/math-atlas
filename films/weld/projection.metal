// A point on a circle and its height plotted against elapsed time.
float3 projectionScene(float2 uv,float t,float count) {
    float2 center=float2(217,282);
    float r=116.f, start=405.f, end=895.f;
    float omega=6.2831853f*count;
    float2 v=float2(cos(omega*t),-sin(omega*t));
    float2 tip=center+r*v, mark=float2(mix(start,end,t),tip.y);
    float3 red=float3(1.12f,.035f,.075f);
    float3 rgb=float3(.002f);
    float2 p=uv-center;
    float d=length(p);
    float h=fract((atan2(p.y,p.x)+3.1415927f)*7.639437f);
    rgb+=.53f*(1.f-smoothstep(.45f,1.45f,abs(d-r)));
    rgb+=.48f*step(abs(h-.5f),.046f)*step(r+4.f,d)*step(d,r+10.f);
    rgb+=.27f*lineAt(uv,center-float2(0,r),center+float2(0,r),.5f);
    rgb+=.27f*lineAt(uv,float2(center.x-r,center.y),float2(end,center.y),.5f);
    for(int i=0;i<5;i++){
        float x=mix(start,end,float(i)*.25f);
        rgb+=.18f*lineAt(uv,float2(x,center.y-r),float2(x,center.y+r),.45f);
        float y=center.y+r*(.5f*i-1.f);
        rgb+=.13f*lineAt(uv,float2(start,y),float2(end,y),.45f);
    }
    float u=(uv.x-start)/(end-start);
    if(u>=0.f && u<=1.f){
        float slope=r*omega*cos(omega*u)/(end-start);
        float dist=abs(p.y+r*sin(omega*u))*rsqrt(1.f+slope*slope);
        rgb+=(u<t ? red : float3(.33f))*(1.f-smoothstep(.55f,1.8f,dist));
    }
    rgb+=.94f*beam(uv,center,tip);
    rgb+=.4f*step(.5f,fract(uv.x/8.f))*lineAt(uv,tip,mark,.55f);
    rgb+=red*lineAt(uv,float2(tip.x,center.y),tip,1.45f);
    rgb+=red*lineAt(uv,float2(mark.x,center.y-r),float2(mark.x,center.y+r),.45f)*.55f;
    rgb+=red*(pulse(uv,tip)+pulse(uv,mark));
    return rgb;
}
