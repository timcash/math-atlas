// Single caller on the Blood UI thread or benchmark thread. No buffers
// borrowed from Blood survive a synchronous call.
#import <Foundation/Foundation.h>
#import <CoreML/CoreML.h>
#import <Metal/Metal.h>
static MLModel *model;
static id<MTLDevice> device;
static id<MTLCommandQueue> queue;
static id<MTLComputePipelineState> pipeline;
static id<MTLBuffer> input,output,weights;
static unsigned count,channels;
static int cached=-1;
static NSURL *asset(NSString *name) {
    NSURL *root=NSBundle.mainBundle.resourceURL;
    if(![NSBundle.mainBundle.bundlePath hasSuffix:@".app"])
        root=[NSBundle.mainBundle.executableURL URLByDeletingLastPathComponent];
    return [root URLByAppendingPathComponent:name];
}
int atlas_init(int kind,int n,int gpu) {
    @autoreleasepool {
        if(kind<0||kind>5||(kind==5 && (gpu||n!=4096))||(n!=1024&&n!=2048&&n!=4096&&n!=8192&&n!=16384&&n!=32768))return 0;
        int key=kind+gpu*10;
        if(cached==key && n==count)return 1;
        cached=-1;
        count=n;channels=kind>=4?16:8;
        NSError *error=nil;
        NSString *op=@[@"gp",@"wedge",@"dot",@"sandwich",@"step",@"seam"][kind];
        if(gpu){
            device=MTLCreateSystemDefaultDevice();
            queue=[device newCommandQueue];
            NSString *src=[NSString stringWithContentsOfURL:asset(@"tensor.metal") encoding:NSUTF8StringEncoding error:&error];
            if(!src)return 0;
            id<MTLLibrary> lib=[device newLibraryWithSource:src options:nil error:&error];
            id<MTLFunction> fn=[lib newFunctionWithName:kind==4?@"stepNet":op];
            if(!fn){NSLog(@"Metal %@",error);return 0;}
            pipeline=[device newComputePipelineStateWithFunction:fn error:&error];
            input=[device newBufferWithLength:16*n*4 options:MTLResourceStorageModeShared];
            output=[device newBufferWithLength:channels*n*4 options:MTLResourceStorageModeShared];
            if(kind==4){
                NSData *data=[NSData dataWithContentsOfURL:asset(@"weights.bin")];
                if(data.length!=512*4)return 0;
                weights=[device newBufferWithBytes:data.bytes length:data.length options:MTLResourceStorageModeShared];
            }
            if(!pipeline||!input||!output||!queue)return 0;
        }else{
            MLModelConfiguration *config=[MLModelConfiguration new];
            config.computeUnits=MLComputeUnitsCPUAndNeuralEngine;
            NSURL *url=asset([NSString stringWithFormat:@"%@%d.mlmodelc",op,n]);
            model=[MLModel modelWithContentsOfURL:url configuration:config error:&error];
            if(!model){NSLog(@"Core ML %@",error);return 0;}
        }
        cached=key;
        return 1;
    }
}
static MLMultiArray *view(float *p,unsigned c){
    return [[MLMultiArray alloc] initWithDataPointer:p shape:@[@1,@(c),@(count/32),@32]
        dataType:MLMultiArrayDataTypeFloat32 strides:@[@(count*c),@(count),@32,@1]
        deallocator:nil error:nil];
}
int atlas_run(float *x,uint64_t nx,float *y,uint64_t ny) {
    if(cached<0 || nx!=16*count || ny<channels*count)return 0;
    @autoreleasepool {
        if(cached>=10){
            memcpy(input.contents,x,input.length);
            id<MTLCommandBuffer> cmd=[queue commandBuffer];
            id<MTLComputeCommandEncoder> enc=[cmd computeCommandEncoder];
            [enc setComputePipelineState:pipeline];
            [enc setBuffer:input offset:0 atIndex:0];
            [enc setBuffer:output offset:0 atIndex:1];
            [enc setBytes:&count length:4 atIndex:2];
            if(cached==14)[enc setBuffer:weights offset:0 atIndex:3];
            [enc dispatchThreads:MTLSizeMake(count,1,1) threadsPerThreadgroup:MTLSizeMake(128,1,1)];
            [enc endEncoding]; [cmd commit]; [cmd waitUntilCompleted];
            if(cmd.status!=MTLCommandBufferStatusCompleted)return 0;
            memcpy(y,output.contents,output.length);
            return 1;
        }
        NSError *error=nil;
        MLMultiArray *a=view(x,16), *b=view(y,channels);
        if(!a||!b)return 0;
        MLDictionaryFeatureProvider *in=[[MLDictionaryFeatureProvider alloc] initWithDictionary:@{@"x":a} error:&error];
        MLPredictionOptions *opts=[MLPredictionOptions new];
        opts.outputBackings=@{@"y":b};
        id<MLFeatureProvider> out=[model predictionFromFeatures:in options:opts error:&error];
        MLMultiArray *got=[out featureValueForName:@"y"].multiArrayValue;
        if(!got||got.dataPointer!=y){NSLog(@"Core ML backing unavailable %@",error);return 0;}
        return 1;
    }
}
int atlas_verify(const double *w,uint64_t n) {
    @autoreleasepool {
        NSData *data=[NSData dataWithContentsOfURL:asset(cached==5?@"seam.bin":@"weights.bin")];
        if(n!=512||data.length!=n*4)return 0;
        const float *p=data.bytes;
        for(int i=0;i<n;i++)if((float)w[i]!=p[i])return 0;
        return 1;
    }
}
