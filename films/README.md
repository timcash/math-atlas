# Why welds bend

[Watch the film](https://timcash.github.io/math-atlas/film.html). Click the image or press Space to pause, F for fullscreen and ← or → to scrub. The chapter index and links to the Math Atlas graph are below the film. Each linked lesson has a **Watch animation** shortcut back to the relevant chapter.

[Bloodshot](https://github.com/anomalyco/bloodshot/tree/d3585dc2473cb2bb86b89c405bec1aa82001fc01) owns the timeline, frame sampling, type, compositing, grading and native movie writer. The [Blood film](weld/main.blood) prepares the physics once at startup. A [Metal shader](weld/plate.metal) renders signed distance fields with an orthographic camera. The scene is silent. It contains no recorded interface.

## Build on Apple silicon

Use macOS 15+ with the Xcode command line tools, Git and FFmpeg. Run these commands in the Math Atlas root.

```sh
./films/bloodshot.sh
./films/bloodshot.sh --still target/arc.png --at 38.8s
./films/bloodshot.sh --preview
./films/render.sh
```

The first build fetches a pinned Bloodshot revision into the ignored directory `build/bloodshot`. Its setup checks the hashes of the Blood 0.0.23 downloads. The build stages the existing [section equations](../src/joint.blood), [fixture histories](../src/springback.blood) and their shared constants and vector type in the Bloodshot workspace. Editing the original Blood sources changes the next film build. It leaves the Mac app and its compiler installation alone.

`bloodshot.sh` runs the default frame check. Extra arguments go to the compiled film in the Bloodshot checkout. The preview has Bloodshot's own transport controls. The rendered video is clean. To make a single chapter, use an absolute path for the MP4 or a path relative to the checkout.

```sh
./films/bloodshot.sh --fps 60 --shutter-samples 2 --from 28s --to 35s -o target/springback.mp4
```

`render.sh` writes eight 1080p60 shots with two shutter samples and concatenates them without re-encoding in `build/weld-film/Why-Welds-Bend.mp4`. Each shot runs in a separate process. It checks Mac memory pressure before starting each one. Retry an interrupted render in the same folder or pass a new folder as the first argument for another cut. For the smaller web copy, use the following command with a fresh destination.

```sh
ffmpeg -i build/weld-film/Why-Welds-Bend.mp4 -threads 4 -c:v libx264 -preset fast -crf 19 \
  -force_key_frames 'expr:gte(t,n_forced*7)' -pix_fmt yuv420p -movflags +faststart -an web.mp4
```

## Render from the graph

From the repository root, supply a one-based lesson number and a fresh output directory. The renderer reads the lesson data from the same Atlas catalog used online.

```sh
./films/topic.sh 268 build/gaussian
./films/topic.sh 247 build/product
./films/topic.sh weld build/weld-path
./films/topic.sh algebra build/algebra-path
```

The weld path renders eleven seven-second chapters and joins them into **From-Heat-to-Welding.mp4**. The first three use a Gaussian with σ = 24 mm. The moving peak gives way to its local tangent and then a quadratic approximation of the same cross-section. This is the one-dimensional Laplacian for a field constant in the other two axes. The next eight are the chapters below. The combined film links to the welding table simulation.

The algebra path uses [a projected Euclidean plane](weld/algebra.metal) for lessons 243–250. The eight shots cover unit vectors, oriented area, exterior product, bivectors, geometric product, squaring the plane, reflection and rotors. The direction of the second vector follows θ. The scalar component of the geometric product is cos θ and the oriented area coefficient is sin θ. The rotor uses a half-angle. **Geometric-Algebra.mp4** contains these eight scenes. **From-Vectors-to-Motion.mp4** adds the four experiments from the existing physics reel. Copy that 84-second cut to `docs/vectors-motion.mp4` for the Atlas.

These nineteen topics and the projection study in lesson 348 have dedicated Metal scenes. The other lesson numbers produce a short graph animation from one input through the lesson's operation to a connected application or output lesson. Those animations explain the relationship and contain no new physical predictions.

After changing the catalog or films, regenerate both host layouts and the preview sheet before packaging. The graph generator reads the command-line export of the current Blood graph. Run these commands with FFmpeg and Python 3 available.

```sh
python3 templates/compose.py --previews
node accel/check-graph.mjs
bash accel/check-clips.sh
bash accel/package.sh
```

## Reading the pictures

| Start | Lesson | What drives the shot |
|---|---|---|
| 0 s | [Diffusion length](https://timcash.github.io/math-atlas/joints.html#lesson-337) | The fins sample a Gaussian temperature profile. Its variance grows as σ₀² + 2kt/(ρc). The bracket marks ±σ. Height encodes temperature rise. |
| 7 s | [Thermal expansion](https://timcash.github.io/math-atlas/joints.html#lesson-277) | Free length change αLΔT in a 240 mm bar. Axial growth alone is shown at 60×. |
| 14 s | [Signed bow](https://timcash.github.io/math-atlas/joints.html#lesson-333) | A uniform strip bends to first yield. End rise is κL²/8 for small slopes. |
| 21 s | [First yield](https://timcash.github.io/math-atlas/joints.html#lesson-340) | As curvature doubles, the red outer regions cross the ideal 355 MPa yield limit. A white line locates the neutral axis. |
| 28 s | [Springback](https://timcash.github.io/math-atlas/joints.html#lesson-343) | The grip moment is removed. The loaded and unloaded equilibria give 6.390 and 1.997 mm of rise. The separate red profile exaggerates height 4×. |
| 35 s | [Line energy](https://timcash.github.io/math-atlas/joints.html#lesson-309) | The torch illustrates passage over a bonded butt joint at 225 J/mm. The number is the peak cell temperature at that instant in the modeled transverse slice. Sparks, seam texture and glow are illustrative. |
| 42 s | [Plastic return](https://timcash.github.io/math-atlas/joints.html#lesson-322) | The central 24 mm of the section separates into 12 columns and 4 layers for inspection. Red encodes absolute plastic strain during cooling. Values are mirrored about the symmetric seam and packed at 12 bits per cell for display. |
| 49 s | [Release history](https://timcash.github.io/math-atlas/joints.html#lesson-346) | The ideal grips open at 1,200 s. The steel rises 0.142 mm at its ends. The red profile magnifies that rise 180×. |

The strip and bonded joint are separate experiments. The film interpolates grip motion between solved equilibria and compresses cooling time. It does not calculate the speed of release. The [benchmark notes](../FIXTURES.md) distinguish the closed-form beam check from the uncalibrated weld prediction. The model omits melting, clamp contact mechanics and buckling.

## Narrated workshop

[Play the workshop](https://timcash.github.io/math-atlas/workshop.mp4). Its [Blood script](../src/workshop.blood) pairs each teaching point with a live Atlas view or rendered simulation. The projection is a [Bloodshot Metal scene](weld/projection.metal). The workshop compositor captures Chrome with Playwright, narrates with the macOS Samantha voice, then uses FFmpeg to combine the captures and existing rendered shots.

From the root, run `python3 templates/compose.py` and serve `docs/` on port 49876. In a second terminal with Chrome installed, run the following.

```sh
npm install --prefix build/browser --no-save playwright
export NODE_PATH="$PWD/build/browser/node_modules"
node accel/check-templates.mjs
node films/workshop.mjs
```

The film lands at `build/workshop/workshop.mp4`. Review it, copy the approved cut to `docs/workshop.mp4`, set its length in `src/templates.blood` and rerun `python3 templates/compose.py --previews`. Use `./films/oscillations.sh build/new-oscillations` to regenerate the separate circle-to-pendulums example in a fresh directory.

## Inside category theory

[Watch the 14-second cut](https://timcash.github.io/#video-36). From the repository root with Node installed and the Atlas graph composed, render the master with

```sh
ATLAS_GLOBE=1 ./films/bloodshot.sh --fps 30 --shutter-samples 1 -o "$PWD/build/category-sphere.mp4"
```

[globe.mjs](globe.mjs) reads the published graph geometry, keeps a representative route per directed neighborhood pair and preserves the links at the focal lesson, excluding the film itself. [globe.blood](globe.blood) animates the camera and unfolds the graph into the composition diagram. The master is 2560 × 1440 at 30 fps. The web player uses a 1080p H.264 copy.
