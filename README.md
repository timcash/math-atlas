# Math Atlas

[Watch the welding simulation and explore its math](https://timcash.github.io/math-atlas/) · [Read the validation report](VALIDATION.md)

A local Apple silicon app for exploring a directed graph of mathematical concepts. The lessons, physics, training and UI are written in Blood. A native Objective-C bridge handles the acceleration lab. The Blood UI package provides native macOS windowing, type and Metal rendering. The signed app bundle runs offline on this Mac without a compiler, browser, web server or WebAssembly runtime.

## Find simulations and movies

[Open the graph](https://timcash.github.io/math-atlas/). The starting view has 12 neighborhoods. Select [Welding lab](https://timcash.github.io/math-atlas/atlas.html#area-8) for the six welding simulators or [Weld films](https://timcash.github.io/math-atlas/atlas.html#area-7) for the path from a moving heat source to weld distortion. **Motion lab** has the other six simulators. **Physics films** and **Experiments** include the piano, learning, geometric algebra and earlier weld recordings.

Type **Geometric product**, **Springback** or **Diffusion length** in the search field. The map filters as you type and centers the strongest match. Combine terms like **weld simulator** or **motion film**. Clear the field to restore the whole map.

Scroll or pinch over a point. Its neighborhood dot gains a title, then a lightweight animated symbol. Zoom again for a larger construction with direct inputs on the left and outputs on the right. The wave marks a simulation and the triangle marks a recording. The next step opens a looping lesson. For the 60 concepts with a linked longer recording, one more step plays it. Try [Geometric product](https://timcash.github.io/math-atlas/atlas.html#links-247) for the path to [Vectors to motion](https://timcash.github.io/math-atlas/atlas.html#video-33), or [Springback](https://timcash.github.io/math-atlas/atlas.html#links-343) for six fixture comparisons.

Selecting a neighborhood centers the previews. Selecting a simulator or film opens it directly. **Escape** or zooming out retraces the path. **0** resets the map. **Left / right** scrub a focused example. **Space** resumes its loop.

Try [Heat to welding](https://timcash.github.io/math-atlas/atlas.html#video-32) and zoom in again or press **Enter** to enter the plate experiment. The Mac app runs the 12 solvers locally and plays the 33 film entries offline. The browser runs interactive replays of precomputed results. Try **C** to compare free and held frames of the plate, or **↑ ↓** to select heat input on a joint or switch fixture cases. The [plate controls and validation report](https://timcash.github.io/math-atlas/plate.html) remain available.

The [map generator](films/map.py) builds both catalogs. A [preview generator](films/previews.py) samples 16 frames per application into one shared image. Zooming does not launch dozens of simulations or video decoders. Bundles use the concept dependencies, four featured prerequisites per simulator, film inputs and film-to-lab routes. **I** opens the complete input list in the native app.

## Why welds bend

[Watch the fullscreen film](https://timcash.github.io/math-atlas/film.html). Eight seven-second chapters connect diffusion, thermal expansion, curvature, yielding and springback to a heated joint. Scroll below the picture to open each lesson. The [Bloodshot build](films/README.md) compiles the same Blood solver as the Mac lab and renders a separate film with Metal.

## What happens when the grips open?

Press **F** for [six fixture tests](https://timcash.github.io/math-atlas/fixtures.html). Choose **1–6** to compare strips, top and bottom heat, symmetric heating, a lap joint or a T-joint. **Space** pauses. **← / →** step between adjacent samples. **I** opens the linked math slides and **R** restarts. The [fixture notes](FIXTURES.md) distinguish closed-form springback and symmetry checks from uncalibrated welding predictions.

## Comparing two-piece weld joints

Press **J** on the map for the [joint lab](https://timcash.github.io/math-atlas/joints.html). **1 / 2 / 3** switch between butt, lap and T-joints at the same time. **↑ / ↓** change the heat per millimeter. **Space** pauses. Drag the timeline or use **← / →** to seek. **R** restarts. Each change recomputes the thermal and plastic history from cold if needed. **I** opens the 81 linked mathematical concepts for the current joint. Open a lesson and click the center to cycle through the three explanations.

The new simulations compare elasticity and temperature-dependent yielding in an already bonded section. See [equations, numerical checks and limits](JOINTS.md). The independent refinement runs use Python offline. The Mac app computes the three joints in Blood.

## Welding and deformation

Press **D** to explore the [thermal plate model](DISTORTION.md). The 3D plate is always at true scale. Use **G** to change only the cross-section plot, the arrow keys to change time or absorbed power, and the mouse to orbit and zoom. The original **W** scene remains the separate seam tracking experiment.

The live **D** scene loops automatically. Drag the timeline to seek, press **Space** to resume, and use **Back to map** at the top right to exit. A simplified table follows the same PGA camera into the full simulation. **C** releases or reapplies the pads, **X** moves their posts between fixture holes, **V** shows the numerical checks and **R** restarts automatic release. The [validation report](VALIDATION.md) separates numerical checks from the outstanding measurements.

The steel starts directly on the table. The loop runs the same weld without clamps and with four preloaded pads, then retracts them. At ±180 mm the live calculation predicts a drop in peak table gap from 1.249 to 0.202 mm. The [interactive comparison](https://timcash.github.io/math-atlas/#lab) shows all five fixture positions with both Ritz and finite-element profiles. These are uncalibrated simulations. **V** includes the offline finite-element result at the reference power and cooling time.

## Follow the learning graph

Press **I** on the map, on a lesson or inside a simulation. The index pauses playback. Select a name to follow a connection, use **← / →** for more results, **Enter** to open the selected lesson or simulation, **Esc** to retrace a step and **I** to return to the original state. The two sides of a lesson show which ideas it builds on and which lessons and simulations it helps explain. These are curated teaching relationships. The app does not record a learner’s personal activity.

The welding scene has 79 connections. Try **D → I → Elastic springback → Midspan bow → Ritz approximation** to work backward from a measured height to a model of the whole surface. Or follow **Rigid motors → Motor composition → Affine camera frame → Orthographic projection** to see how the geometry gets to the screen. The validation and benchmark entries describe checks performed outside the live simulation.

## One orbit, four views

Press **Q** on the map to follow the Geometry to algebra node into the unit circle. The pair view plots the solutions of **x² + y² = 1**. The square areas and the point share the same angle. After one turn the view opens into four panels. The sine and cosine plots drive the two coordinates. Adding time gives a helix, and projecting that helix onto the coordinate plane recovers the circle.

**2** holds the pair view and **4** holds the quad. Press **Space** to pause and use **← →** to move by five degrees. Press **Esc** to fly back to the same projection. Wheel zoom on the map eases around the cursor and reveals formulas near the closest zoom levels.

The interactive app and movie exporter both use STIX Two Math from macOS. To render the silent picture track after building, run

```sh
build/ga/atlas-film hype atlas-picture.mp4 1080 60 40
build/ga/atlas-film circle circle.mp4 1080 60 16
```

The 40-second edit moves from the Atlas and circle through training at 16 s, rollout at 22 s and synthetic welding at 28 s. It returns through the Rotors node. The delivered film adds an original instrumental score in a separate audio pass. To add a local score of the same duration, run

```sh
ffmpeg -n -i atlas-picture.mp4 -i score.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -af 'afade=t=out:st=39.4:d=0.6' -movflags +faststart Math-Atlas-Blood.mp4
```

## Training and welding films

Press **W** to watch a virtual torch track a curved joint. **Space** pauses, **← →** seek, **R** restarts and **Esc** returns. Open Tangents, Unit vectors, Geometric product or Rotors from the scene to explore the math.

Blood fits 16 nodal heights to 64 synthetic samples over 96 updates, then expresses the resulting piecewise linear curve as a ReLU network. Core ML evaluates 4,096 intermediate points in one batch. The error is the vertical distance in the plate plane from each prediction to the synthetic curve at the same x coordinate. A rotor points the torch along the local tangent with a fixed tilt. The bead and sparks are illustrations. This experiment models geometry only and has no connection to machinery.

After the build below, export the three silent clips with the following commands.

```sh
build/ga/atlas-film training training.mp4 1080 60 16
build/ga/atlas-film rollout rollout.mp4 1080 60 14
build/ga/atlas-film weld welding.mp4 1080 60 20
```

The training film slows down the optimizer updates for visibility. The rollout compares the learned spring model with the fp64 reference and switches periodic correction off and back on. Welding uses a separate model. Run `bash accel/trace.sh weld` to trace a fresh render. The captured [device plan](bench/weld-plan.csv) and [hardware events](bench/weld-events.csv) describe one run on this Mac.

## Neural lab

Open Math Atlas and press **N**. The camera follows the geometric algebra links into a side-by-side demonstration of a 3D spinning mass attached to a spring. Press **A** to turn correction on or off, **↑ ↓** to select one of the 58 visible bodies, **← →** to scrub the buffered rollout, **Space** to pause and **R** to retrain. Select one of the four prerequisite names above the drawing to return to its lesson. Press Escape to go back.

Blood runs the 480 Hz reference on the left. The right side uses a warmed Core ML residual network over 4,096 trajectories and an FP32 residual addition. The bright marker is the selected body, the short line is a rotated axis, and the ellipse is the instantaneous orbit implied by position and momentum. The graph below tracks component RMS across the entire population. It compares every eight ticks. With synchronization on, the CPU replaces the predicted batch after every 480 ticks. Wall-clock playback varies with the display and computer load.

[Benchmark report and accuracy tables](bench/REPORT.md) · [Layer plan](bench/plan.csv) · [Rail power](bench/power.csv) · [Runtime ANE events](bench/live-events.csv)

The app uses the learned path. The fixed tensor contractions are available in the accelerator benchmark and rotation drift runner. Blood implements the simulation, learning, UI and measurement loop. An Objective-C bridge wraps Blood memory as MLMultiArray input and preallocated output. The active model is retained. Core ML permits CPU and ANE only. Metal runs as a separate comparison path. Python generates the tensor expressions and model files at build time and Swift reads the layer plan. Neither interpreter nor the Swift profiler runs inside the app.

### Rebuild and reproduce

Use the Blood path under **Develop on macOS**, Xcode, and an isolated build interpreter with coremltools 9.0 and NumPy. Run from this repo. The export script also regenerates the checked-in Blood contractions.

```sh
uv venv --python 3.12 build/mlenv
uv pip install --python build/mlenv/bin/python coremltools==9.0 numpy==2.5.5
PY="$PWD/build/mlenv/bin/python" bash accel/build.sh
"build/Math Atlas.app/Contents/MacOS/MathAtlas" --neural-check
build/ga/atlas-film neural ~/Movies/atlas-neural.mp4 1080 60 9
BLOOD_NO_VERDICT_CACHE=1 blood test
BLOOD_NO_VERDICT_CACHE=1 blood test --release
```

The following runs replace the local CSV measurements. Run each separately with other workloads idle. The power sampler uses sudo in noninteractive mode solely for powermetrics. Collecting the layer plan and runtime traces requires Xcode.

```sh
python3 accel/measure.py
build/ga/bench drift 2>bench/drift.csv
bash accel/trace.sh
bash accel/trace.sh live
```

The delivered report is a snapshot of this M3 Pro. Device placement and timing can vary on another machine. The standalone exporter looks for step4096.mlmodelc, weights.bin, seam4096.mlmodelc and seam.bin alongside the executable. The signed application contains its own copies.

## First visit

Press **C**. The two rays on the left enclose 45°. Drag horizontally to rotate their image. The output on the right keeps the angle despite the change of size and direction. Press **Esc** and select the Unequal stretch lesson. Doubling just the horizontal coordinates takes 45° to about 26.6°. Drag to try other starting directions.

Press **G**. For unit vectors a and b in a Euclidean plane, the scalar term is cos θ and the signed area coefficient is sin θ. Drag horizontally to change θ or vertically to tilt the view. Press **Right** and **0**. At a quarter turn the geometric product is the unit bivector I, so its square is −1.

## Controls

| Input | Action |
| --- | --- |
| 6 | Neighborhood map with films and live simulators |
| 1, 2, 3, 4, 5 | Nested rings, sphere, projected 3-sphere, pyramid, clustered forces |
| N | Open the Neural Engine comparison |
| Drag map | Pan rings or forces, rotate the other projections |
| Scroll in / out | Move between the graph, lesson and application |
| B | Cycle between direct chords and bundled paths |
| Click point | Open a lesson |
| Return / Escape | Descend / ascend one level |
| I | Explore connections, including films and simulations |
| Left / Right | Scrub the focused example and pause. On the map, select a concept |
| Space | Pause or resume the focused loop |
| 0 | Recenter the map, or set the experiment angle to 90° |
| Control + Command + F | Toggle full screen |

The overview starts paused. Color follows the focused concept and its direct links. Zooming reveals neighborhoods and individual points. All 347 concepts share the same 938 dependencies across layouts. Eight geometric algebra lessons and six conformal geometry lessons have dedicated interactive displays. The remaining lessons use a shared view with explanations, an operation and up to seven neighbors on each side. Some captions describe a construction to imagine. The dependency list is curated and does not prove every prerequisite is present.

## Geometric algebra and physics

Press **G**, then **L** to move from the geometric product to a rotating arm. Use **I** to explore dependencies. Escape exits the experiment. Press P for the piano.

| Scene | Experiment | Direct mathematical inputs |
| --- | --- | --- |
| 1 · Rotor | Drag the point of impulse across the pivot | Exterior product, bivectors, geometric product, rotors |
| 2 · Impact | Drag the incoming trajectory vertically | Vectors, projections, dot products, unit vectors |
| 3 · Spring | Reduce the stiffness to zero to decouple the pendulums | Distance, scalar multiplication, vector length, rotors |
| 4 · Cradle | Release one, two or three balls | Adding vectors, dot products, measuring an angle, rotors |
| P · Piano | Change the initial force | Vectors, exterior product, bivectors, rotors |

Inside the four lab scenes use **1–4** to switch, **← →** to scrub, **↑ ↓** or the red slider to change the input, **Space** to pause and **R** to restart. Drag the timeline to replay a moment. Changing the input while paused recalculates the same instant. The animation is retimed for teaching. The simulation clock above the controls shows physical time.

For example, pause the rotor after 0.5 s and move the impulse to the right. The point of application is r = (1.12, 0) m and the impulse is J = (0, 3) N·s. Their wedge gives a signed angular impulse of 3.36 N·m·s. Dividing by the moment of inertia of 2 kg·m² gives 1.68 rad/s. At the pivot it falls to zero. Move equally far left and it becomes −1.68 rad/s. A rotor R updates the arm by a′ = R a R̃, preserving its length.

### Build a new experiment

The independent planar solver in `src/physics.blood` uses metres, kilograms and seconds. Create bodies, add circular collision shapes or distance links, apply impulses and step the world. For example, the following launches a solid disc and gives it clockwise spin.

```blood
let w=World {}
let id=puck(mut w,xy(0.0,0.0),1.0,0.5)
kick(mut w.bodies[id],xy(0.0,0.25),xy(1.0,0.0))
for _ in 0..HZ {simulate(mut w)}
```

An inverse mass of zero fixes translation. Zero inverse inertia locks rotation. A body can carry several local circle offsets. A Link with positive stiffness is a spring with optional damping. Zero stiffness on a Link means a rigid rod, so the uncoupled demo omits the spring entirely. The solver uses 480 steps per second, projected rod constraints and contact impulses with optional restitution and friction. It targets small scenes. Contact checks are pairwise and discrete, so objects can tunnel at high speeds. The piano retains its separate 2,400 Hz action model and shares the plane algebra.

Define initial conditions and timing in [lab.blood](src/lab.blood) and draw from that state in [lab_view.blood](src/lab_view.blood). Register four featured links and their purposes in [routes.blood](src/routes.blood) and the other inputs in [connections.blood](src/connections.blood). Twelve simulation endpoints have 529 links to the 347 lessons. Each connection supplies both navigation directions. The 938 concept edges in [course.blood](src/course.blood), [applied.blood](src/applied.blood) and [joint_course.blood](src/joint_course.blood) run from an earlier idea to a lesson it helps explain. The graph tests require forward edges, unique simulation inputs and reversible index navigation.

### Reproduce the reel

The native app and the Blood exporter share the dependency zoom and solver. The 16-second silent reel rotates the sphere, increases edge bundling, isolates the geometric algebra concepts, and scrubs the lever arm through zero. The final movement rewinds the timeline to return to the map. The model is optional. To render the learned stippled fill with the supplied weights, run from the repository root.

```sh
mkdir -p build
xcrun coremlcompiler compile ../AtlasMask.mlmodel build
ATLAS_MASK="$PWD/build/AtlasMask.mlmodelc" ../atlas-film reel ~/Movies/atlas-flight.mp4 1080 60 16
../atlas-film rotor,impact,pendulums,cradle ~/Movies/atlas-labs.mp4 1080 60 7
```

Set `ATLAS_CPU_ONLY=1` to compare Core ML policies. Without `ATLAS_MASK` the renderer draws exact geometry alone. The model only contributes the soft stippled fill to the reel. The live app, collision decisions, rotor, outlines and equations remain analytic. See [the profile](PROFILE.md) for timings and limitations.

## One piano key

Press **P** to try the silent piano mechanism. Click to strike again. **Up** and **Down** adjust the force and restart. **Left** and **Right** scrub the strike. **Space** or **Return** pauses or resumes. **M** opens the tutor with the piano selected. **Escape** from the piano returns to the previous lesson or map.

1. Start with the default 2.6 N. The finger pushes 0.25 m to the left of the pivot. The initial turning effect is 0.65 N·m. In the plane this is the signed coefficient of the bivector τ = r ∧ F.
2. The jack pushes up on the hammer until it slips away. Each arm rotates with a planar rotor, r′ = R r R̃. Watch the gap open while the hammer keeps moving.
3. Contact transfers an impulse J = ∫ F dt. The hammer bounces back and the string oscillates. Releasing the key lets the damper take energy out of the vibration.
4. Tap **Left** six times to reach 0.45 N. The hammer misses. Increase the force again and compare the time of impact and the impulse.

This is a small independent Blood model inspired by [the MuJoCo piano](https://mujoco.org/christmas-2026/). It has two hinge angles, simplified release and catch conditions and one vibrating string mode. The parameters are illustrative. No MuJoCo library or sound bank is required. `src/action.blood` advances the mechanism at 2,400 steps per simulated second. `src/piano.blood` draws the result with string motion magnified 2.4×. The seven-second movie stretches 0.9 seconds of simulated time, slowing down around release and impact.

## Develop on macOS

Use Blood 0.0.23 and Xcode Command Line Tools. In this workspace the compiler is available with the following command from the repository root.

```sh
export PATH="$PWD/../../work/blood/toolchains/v0.0.23:$PATH"
blood pkg fetch
blood check
blood lint
blood test
blood run --dev
```

For the Neural lab, follow **Rebuild and reproduce** above. Once the models exist, `bash accel/package.sh` rebuilds and checks the locally signed release bundle. A plain `blood run --dev` works for the other views and does not stage neural weights.

## Source

- `src/course.blood` contains the lessons, placement and links. Each row stores title, neighborhood, expression, three captions, input, operation and output. Only the first caption is used in geometric algebra.
- `src/math.blood` and `src/map.blood` implement the geometry, solver, edge paths and plane algebra.
- `src/main.blood`, `src/input.blood`, `src/view.blood` and `src/guides.blood` handle the native window, playback, gestures and drawing.
- `src/conformal.blood` and `src/detail.blood` render the experiments and dependency view.
- Tests include `src/atlas_tests.blood`, `src/action.blood` and `src/math.blood`.

## Export video

Run the standalone `atlas-film` binary from Terminal for an interactive prompt or supply a sequence and destination directly. The program refuses to overwrite files. It runs without the interactive app or an encoder subprocess.

```sh
blood build --release atlas.movie.main -o ../atlas-film
../atlas-film piano ~/Movies/piano.mp4 1080 60 7
../atlas-film product ~/Movies/product.mp4
../atlas-film rings,sphere,4d,pyramid,force ~/Movies/atlas.mp4 1080 60 4
../atlas-film conformal,stretch,223 ~/Movies/angles.mp4 2160 30 7 hevc
```

Arguments after the filename are height (720, 1080, 1440 or 2160), FPS (24, 30 or 60), seconds per shot (1–120) and codec (h264 or hevc). Defaults are 1080, 60, 7 and h264. Use a comma-separated list of scene names or 1-based lesson numbers. Output is a silent, 16:9 MP4. Up to 347 shots share one encoder.

The Blood timeline samples exact rational frame times. The CPU evaluates geometry, Metal draws it offscreen, and Blood reads BGRA pixels directly into a locked Core Video buffer. AVFoundation requires a hardware encoder. The renderer waits for writer capacity, drains temporary objects every frame and checks system memory pressure every 30 frames. Monitor disk space on long exports. MP4 output uses a temporary sibling and a hard link for safe publication on APFS.

For a new custom shot, follow `src/product.blood`, assign a shot key and add it to `plan`, `sample` and `Film.draw` in `src/movie.blood`. Keep geometry independent of the interactive clock. Force, piano and lab shots maintain state between samples. Other shots use direct time sampling.

## System and tutor

Press M or click System on the map. CPU ticks, Metal device activity, estimated physical memory use, memory pressure and free space on the data volume refresh about once per second. Core ML reports the Neural Engine core count and availability. The bars in that section are hardware inventory, not utilization. Escape returns to the previous screen.

The chat field uses the signed-in Codex CLI with a read-only sandbox and shell tools, plugins, apps and additional agents disabled. Each Send starts one ephemeral process with the question, selected title and at most three previous exchanges on stdin. It does not join an existing conversation. Hardware samples stay local. Stop cancels the current child. Clear removes the in-memory chat. Internet and a Codex login are required only for chat.

## A small learned rasterizer

The Blood trainer fits a 4→16→1 pixel classifier with Adam and outputs a Core ML neural network. Its inputs are the previous binary mask plus three geometric features of the next pose, computed from oriented wedge products. The target is the exact binary mask of the new parallelogram. The coordinates use the plane before projection. There is no training on photos, colors or text. One-step validation uses the true previous mask, not a chain of predictions.

```sh
mkdir -p build
blood run --release atlas.learn.main -- build/Mask.mlmodel
xcrun coremlcompiler compile build/Mask.mlmodel build
blood run --release atlas.infer.main -- build/Mask.mlmodelc
```

96 test poses at 128×128 on this M3 Pro yielded the following pooled intersection over union. The large step was 0.16 rad. The small step was 2π/420 rad. Core ML policy 3 allows the CPU and Neural Engine, so these timings do not prove individual operations ran on the accelerator.

| Increment | Prior mask | CPU model | CPU + Neural Engine allowed |
| --- | ---: | ---: | ---: |
| Large | 70.5% | 96.9% | 96.9% |
| Small | 96.4% | 97.3% | 97.3% |

For the small step, direct CPU rasterization took 13 µs. With policy 3 the model took 252 µs including readback, plus 20 µs for inputs. The comparison only covers the mask. Film rendering keeps the exact path. The model writer implements a small subset of Apple's Core ML protobuf format in Blood.
