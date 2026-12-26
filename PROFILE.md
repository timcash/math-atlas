# Math Atlas · Geometric algebra reel

Measured locally on an Apple M3 Pro using Blood 0.0.23 release builds. The supplied 16-second reel contains 960 frames at 1920×1080, H.264, 60 fps. The app renders offscreen with Metal and passes frames to AVFoundation for hardware encoding. The frame loop took **6.227 seconds**, about **154 exported frames/s** including encoder drain. The entire process took 6.65 seconds wall time and peaked at 116 MiB resident memory. Playback remains 60 fps.

## What costs time

| Phase | Frames | Average per frame |
| --- | ---: | ---: |
| Sphere and bundled graph | 270 | 10.987 ms |
| Dependency diagram and transitions | 258 | 4.603 ms |
| Rotor simulation | 432 | 4.773 ms |

Across all frames, sampling and updating state averaged 0.011 ms. Building the UI scene and submitting the Metal draw averaged 3.744 ms. Readback and writer submission averaged 2.718 ms. Blood measures elapsed host time around these calls. GPU completion may overlap other stages, so these are not isolated GPU kernel timings.

Before consolidating distant edges, a 960-frame version took 9.991 s. During the zoom, the renderer now shares one route per ordered neighborhood pair while keeping the local and focus edges. It rejects curve segments wholly outside the window. The ordinary map retains every edge. Timings are single runs, and the fade and zoom timing also changed between builds. The four-experiment film without the map rendered 1,680 frames in 8.159 s.

## Neural Engine experiment

The Blood trainer produced the 97-parameter model used in the reel. Sixteen poses of the wedge parallelogram fit in one 128×128 inference as independent 32×32 tiles. The pointwise model predicts coverage using signed geometric features and a previous mask. A single call supplies the animated cyan stippling during the zoom. The export rejects predictions with less than 90% pooled intersection over union against the exact mask. It uses the exact outline in every case.

| Core ML policy | Prediction and readback for 16 poses | Pooled mask IoU | Setup including model load and validation |
| --- | ---: | ---: | ---: |
| CPU only, comparison run | 220 µs | 4,361 / 4,439 | 3.091 ms |
| CPU and Neural Engine allowed, delivered reel | 652 µs | 4,362 / 4,438 | 81.889 ms |

The CPU-only comparison used the same input poses before the final title fade adjustment. Each timing includes the first inference and can vary with caching. Core ML chooses where to run this model. The policy allows Neural Engine use and does not establish hardware dispatch. The learned fill is a demonstration, with no measured speed benefit over direct geometry for this small problem. The simulation never waits for inference during playback.

See the [reproduction commands](README.md#reproduce-the-reel). Run `BLOOD_NO_VERDICT_CACHE=1 blood test --release` for the physics, navigation and film tests.
