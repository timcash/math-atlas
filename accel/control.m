// Local, one-process camera remote. Only fixed numeric commands cross the port.
// The Cocoa event wakes a sleeping Blood window, even between animation frames.
#import <AppKit/AppKit.h>
#import <unistd.h>
typedef struct { int32_t op; float a,b; } Command;
static CFMessagePortRef port;
static Command pending;
static float latest[9];
static int siteCount;
static NSString *portName(void) {
    return [NSString stringWithFormat:@"io.github.timcash.math-atlas.live.v1.%u",getuid()];
}
static bool valid(Command q) {
    if(!isfinite(q.a)||!isfinite(q.b))return false;
    switch(q.op) {
        case 1: return fabs(q.a)<=360 && fabs(q.b)<=90;
        case 2: return q.a>=1 && q.a<=14;
        case 3: case 9: return q.a>=0 && q.a<=1;
        case 4: return q.a>=.5 && q.a<=1.6;
        case 5: return q.a>=1 && q.a<=siteCount && truncf(q.a)==q.a;
        case 6: case 7: case 8: return true;
        default: return false;
    }
}
static CFDataRef receive(CFMessagePortRef local,SInt32 kind,CFDataRef data,void *info) {
    if(kind==0)return CFDataCreate(NULL,(void *)latest,sizeof latest);
    uint8_t ok=0;
    if(!pending.op && data && CFDataGetLength(data)==sizeof(Command)) {
        Command q;
        memcpy(&q,CFDataGetBytePtr(data),sizeof q);
        NSWindow *w=NSApp.mainWindow ?: NSApp.keyWindow ?: NSApp.windows.firstObject;
        if(valid(q)&&w){
            pending=q;
            NSEvent *ev=[NSEvent keyEventWithType:NSEventTypeKeyDown location:NSZeroPoint
                modifierFlags:NSEventModifierFlagCommand timestamp:NSProcessInfo.processInfo.systemUptime
                windowNumber:w.windowNumber context:nil characters:@"j" charactersIgnoringModifiers:@"j"
                isARepeat:NO keyCode:38];
            [NSApp postEvent:ev atStart:NO];
            ok=1;
        }
    }
    return CFDataCreate(NULL,&ok,1);
}
int atlas_live(int op,float *values) {
    if(op==0){
        siteCount=(int)values[0];
        port=CFMessagePortCreateLocal(NULL,(__bridge CFStringRef)portName(),receive,NULL,NULL);
        if(!port)return 0;
        CFRunLoopSourceRef source=CFMessagePortCreateRunLoopSource(NULL,port,0);
        CFRunLoopAddSource(CFRunLoopGetMain(),source,kCFRunLoopCommonModes);
        CFRelease(source);
        return 1;
    }
    if(op==1){
        int cmd=pending.op;
        values[0]=pending.a;values[1]=pending.b;pending.op=0;
        return cmd;
    }
    if(op==2){memcpy(latest,values,sizeof latest);return 1;}
    return 0;
}
static NSData *sendMessage(CFMessagePortRef dest,Command q) {
    CFDataRef reply=NULL;
    NSData *msg=[NSData dataWithBytes:&q length:sizeof q];
    SInt32 result=CFMessagePortSendRequest(dest,q.op,(__bridge CFDataRef)msg,1,1,kCFRunLoopDefaultMode,&reply);
    return result==kCFMessagePortSuccess?CFBridgingRelease(reply):nil;
}
int atlas_command(void) {
    @autoreleasepool {
        NSArray *args=NSProcessInfo.processInfo.arguments;
        NSArray *names=@[@"status",@"orbit",@"zoom",@"bundle",@"spread",@"focus",@"in",@"back",@"home",@"phase"];
        NSUInteger i=args.count>2?[names indexOfObject:args[2]]:NSNotFound;
        siteCount=INT_MAX;
        Command q={.op=(int)i};
        int n=i==1?2:((i>=2&&i<=5)||i==9)?1:0;
        bool ok=i!=NSNotFound&&args.count==n+3;
        for(int j=0;j<n&&ok;j++){
            NSScanner *parser=[NSScanner scannerWithString:args[j+3]];
            ok=[parser scanFloat:j?&q.b:&q.a]&&parser.atEnd;
        }
        if(!ok||(i&&!valid(q))){
            fprintf(stderr,"MathAtlas --live status | orbit yawDeg pitchDeg | zoom 1..14 | bundle 0..1 | spread 0.5..1.6 | focus nodeNumber | in | back | home | phase 0..1\n");
            return 2;
        }
        CFMessagePortRef dest=CFMessagePortCreateRemote(NULL,(__bridge CFStringRef)portName());
        if(!dest){fprintf(stderr,"Open Math Atlas first.\n");return 3;}
        NSData *result=sendMessage(dest,(Command){0});
        if(result.length!=sizeof latest){CFRelease(dest);return 4;}
        memcpy(latest,result.bytes,sizeof latest);
        float seq=latest[8];
        if(i){
            NSData *response=sendMessage(dest,q);
            if(response.length!=1||!*(const uint8_t*)response.bytes){
                fprintf(stderr,"Busy or invalid node.\n");CFRelease(dest);return 5;
            }
            for(int j=0;j<80&&latest[8]==seq;j++){
                usleep(20000);
                result=sendMessage(dest,(Command){0});
                if(result.length!=sizeof latest)break;
                memcpy(latest,result.bytes,sizeof latest);
            }
            if(latest[8]==seq){fprintf(stderr,"Window has not acknowledged the command.\n");CFRelease(dest);return 6;}
        }
        CFRelease(dest);
        printf("node %.0f   level %.0f   yaw %.2f   pitch %.2f   zoom %.3f   bundle %.2f   spread %.2f   phase %.3f   revision %.0f\n",latest[0],latest[1],latest[2],latest[3],latest[4],latest[5],latest[6],latest[7],latest[8]);
        return 0;
    }
}
