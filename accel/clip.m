// The Blood window owns input. Keep decoded video in AVFoundation, above
// the Metal surface, without copying pixels or intercepting scroll events.
#import <AppKit/AppKit.h>
#import <AVFoundation/AVFoundation.h>
#import <QuartzCore/QuartzCore.h>

@interface AtlasProjection : NSView
@end
@implementation AtlasProjection
- (NSView *)hitTest:(NSPoint)point { return nil; }
- (CALayer *)makeBackingLayer { return [AVPlayerLayer layer]; }
@end

static AVQueuePlayer *player;
static AVPlayerLooper *repeat;
static AtlasProjection *screen;
static int current = -1;
static double target;

static void dismiss(void) {
    [player pause];
    [repeat disableLooping];
    [player removeAllItems];
    repeat = nil;
    player = nil;
    AtlasProjection *old = screen;
    screen = nil;
    current = -1;
    [NSAnimationContext runAnimationGroup:^(NSAnimationContext *ctx) {
        ctx.duration = 0.23;
        old.animator.alphaValue = 0;
    } completionHandler:^{ [old removeFromSuperview]; }];
}

// A composition gives each example a local zero time. Loop replicas
// cannot display a neighboring chapter, even when scrubbing near the cut.
static BOOL project(NSView *root, int chapter) {
    NSString *file = [NSBundle.mainBundle pathForResource:@"why-welds-bend" ofType:@"mp4"];
    if (!file) file = @"docs/why-welds-bend.mp4";
    if (!root || ![NSFileManager.defaultManager fileExistsAtPath:file]) return NO;
    AVURLAsset *movie = [AVURLAsset URLAssetWithURL:[NSURL fileURLWithPath:file] options:nil];
    AVMutableComposition *cut = [AVMutableComposition composition];
    CMTimeRange span = CMTimeRangeMake(CMTimeMake(chapter * 7, 1), CMTimeMake(7, 1));
    NSError *error = nil;
    if (![cut insertTimeRange:span ofAsset:movie atTime:kCMTimeZero error:&error]) {
        NSLog(@"Math Atlas film: %@", error);
        return NO;
    }
    player = [AVQueuePlayer queuePlayerWithItems:@[]];
    player.muted = YES;
    repeat = [AVPlayerLooper playerLooperWithPlayer:player templateItem:[AVPlayerItem playerItemWithAsset:cut]];
    screen = [[AtlasProjection alloc] initWithFrame:root.bounds];
    screen.autoresizingMask = NSViewWidthSizable | NSViewHeightSizable;
    screen.wantsLayer = YES;
    AVPlayerLayer *layer = (AVPlayerLayer *)screen.layer;
    layer.backgroundColor = NSColor.blackColor.CGColor;
    layer.player = player;
    [root addSubview:screen];
    for (NSString *key in @[@"opacity", @"transform.scale"]) {
        CABasicAnimation *anim = [CABasicAnimation animationWithKeyPath:key];
        anim.fromValue = [key isEqual:@"opacity"] ? @0 : @0.78;
        anim.toValue = @1;
        anim.duration = 0.42;
        anim.timingFunction = [CAMediaTimingFunction functionWithName:kCAMediaTimingFunctionEaseInEaseOut];
        [layer addAnimation:anim forKey:key];
    }
    current = chapter;
    target = 0;
    return YES;
}

int atlas_clip(int chapter, int play, int step, int hidden) {
    if (chapter < 0) { if (screen) dismiss(); return 1; }
    if (current != chapter) {
        if (screen) dismiss();
        if (!project(NSApp.mainWindow.contentView ?: NSApp.keyWindow.contentView ?: NSApp.windows.firstObject.contentView, chapter)) return 0;
    }
    screen.hidden = hidden;
    if (player.rate > 0) target = CMTimeGetSeconds(player.currentTime);
    if (!play || hidden) [player pause];
    if (step) {
        target = fmod((isfinite(target) ? target : 0) + 7 + step * 0.25, 7);
        [player seekToTime:CMTimeMakeWithSeconds(target, 600) toleranceBefore:kCMTimeZero toleranceAfter:kCMTimeZero];
    }
    if (play && !hidden) [player play];
    return 1;
}

#ifdef ATLAS_CLIP_TEST
static void pump(double t) {
    [NSRunLoop.currentRunLoop runUntilDate:[NSDate dateWithTimeIntervalSinceNow:t]];
}
int main(void) {
    @autoreleasepool {
        [NSApplication sharedApplication];
        NSWindow *window = [[NSWindow alloc] initWithContentRect:NSMakeRect(0,0,640,360)
            styleMask:NSWindowStyleMaskTitled backing:NSBackingStoreBuffered defer:NO];
        [window makeKeyAndOrderFront:nil];
        pump(0.25);
        for (int chapter=0; chapter<8; chapter++) {
            if (!atlas_clip(chapter,1,0,0)) return 1;
            pump(0.55);
            if (![(AVPlayerLayer *)screen.layer isReadyForDisplay] || CMTimeGetSeconds(player.currentTime)<=0) return 2;
            atlas_clip(chapter,0,-1,0);
            pump(0.15);
            if (fabs(CMTimeGetSeconds(player.currentTime)-target)>0.02) return 3;
            atlas_clip(chapter,0,0,1);
            if (!screen.hidden || player.rate) return 4;
            atlas_clip(chapter,1,0,0);
            printf("chapter %d at %.2f / %.2f s\n",chapter+1,target,CMTimeGetSeconds(player.currentItem.duration));
        }
        pump(7.1);
        if (repeat.loopCount!=1) return 5;
        atlas_clip(-1,0,0,0);
        pump(0.4);
        return screen || player || repeat || window.contentView.subviews.count ? 6 : 0;
    }
}
#endif
