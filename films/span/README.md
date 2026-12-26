# Between the clamps

[Watch 16 panels](https://timcash.github.io/#video-37) · [Try the live strip](https://timcash.github.io/#clamps) · [Explore the inputs](https://timcash.github.io/#links-416)

Pause when the white dot reaches the middle of the strip. Switch from two clamp stations to three. At the new station the gap has to be zero. Now rewind to eight seconds of simulated time. The torch is partway across the first span and the strip can still lift there. Hold the time fixed and switch to five stations. Press **M** to see the actual proportions.

The [Bloodshot scene](main.blood) and [Metal illustrations](ink.metal) start with counting intervals and return to the same ruler. Each chapter lasts eight seconds. **↑ ↓** move by one chapter, **← →** scrub and **Space** pauses. Zoom in or press **Enter** on the film to start the experiment. In the experiment, **2**, **3** and **5** change the number of pad pairs. **H** isolates temperature rise and **M** switches between true scale and a 240× vertical enlargement of the gap. The website also accepts taps and horizontal drags. **Escape** backs out.

## What the strip predicts

The [Blood model](../../src/span.blood) follows a longitudinal strip 320 mm long, 40 mm wide and 6 mm thick. Each station represents a pair of edge pads at a common longitudinal position. An ideal pad fixes vertical position while allowing rotation and sliding. A rigid table can push up wherever the strip touches it. All pads stay down for the entire experiment.

1. A Gaussian heat footprint with a 12 mm standard deviation travels at 8 mm/s. The model spreads an assumed 960 W across the width, equivalent to 120 J/mm of effective heating. It normalizes the applied power within the strip, including at the ends. Heating lasts 40 s, followed by eight seconds of redistribution.
2. Two 3 mm layers exchange heat vertically and along the strip. The explicit finite-volume update uses 4 mm longitudinal cells, half cells at the ends, 0.025 s steps, conductivity 0.045 W/(mm K), volumetric heat capacity 0.0039 J/(mm³ K) and insulated boundaries. Both layers start at 20 °C.
3. For uniform free expansion the length change is ΔL = α L ΔT. With the assumed coefficient α = 0.000012/K, warming 320 mm by 100 K adds 0.384 mm. That introductory example is separate from the moving heat pass.
4. The slope between the layer centers gives a preferred curvature magnitude κ = α (Tupper − Tlower) / 3 mm. The upper surface wants to be longer. Upward gap w is measured from the table, so a hot top favors a negative second derivative of w.
5. For uniform bending stiffness the elastic solution minimizes the sum of squared errors (wᵢ₋₁ − 2wᵢ + wᵢ₊₁ + κᵢ Δx²)² over interior points. The solver holds w = 0 at the pads, enforces w ≥ 0 at every other node and removes table contacts that would have to pull down. The common bending stiffness factor cancels in this displacement problem.

For background see the [University of Minnesota treatment of thermal gradients and beam curvature](https://conservancy.umn.edu/server/api/core/bitstreams/e671349c-3851-4bf7-ac2f-d8186812d3af/content#page=64) and the [NSRP welding distortion workbook on clamp placement](https://www.nsrp.org/wp-content/uploads/2015/09/Deliverable-2005-337AR29-Weld_Curriculum_Appendix5-Ingalls.pdf#page=40). The geometry and thermal inputs are teaching assumptions.

## Numerical checks

The largest gap anywhere on the strip is sampled every 0.2 s. Each row reaches its maximum at a different time.

| Stations | Spacing | Blood peak | Time of first sampled maximum | Independent 2 mm grid |
|---:|---:|---:|---:|---:|
| 2 | 320 mm | 0.239917 mm | 20.4 s | 0.239800 mm |
| 3 | 160 mm | 0.074159 mm | 7.8 s | 0.073494 mm |
| 5 | 80 mm | 0.029926 mm | 3.8 s | 0.029386 mm |

[Tests](../../src/span_tests.blood) check heat conservation, zero displacement at the prescribed stations, table contact and the closed-form parabola for constant curvature. [Independent SciPy calculations](../../accel/check_span.py) solve nonnegative least squares on the original grid and again with both spacing and time step halved. The original-grid peak differences were below 10⁻⁸ mm. The largest change under refinement was 0.000666 mm. The film draws 21 points along the profile and reads the peak from all 81 nodes. The [browser implementation](../../docs/span.js) recomputes the full profile when you change the spacing or time.

These are predictions of reversible bending during a pass. Width averaging removes the local weld pool and lateral twisting. The model omits melting, plasticity, gravity, clamp compliance, heat loss into the table and residual deformation. A vanishing gap in this insulated model means the layers have nearly equal temperatures. The strip can still be hot. No physical weld measurements were used.

## Rebuild

Run from the repository root on Apple silicon with the Atlas toolchain, Node and FFmpeg. The optional panel book uses ReportLab. The independent check requires NumPy and SciPy. Use a fresh build/span-film directory for a new render.

```sh
./films/span/render.sh
python3 films/span/book.py
cp build/span-film/between-clamps.mp4 docs/
python3 templates/compose.py --previews
build/ga/bench span
python3 accel/check_span.py
node accel/check-span.mjs https://timcash.github.io/
```

The output directory contains the chaptered 1080p master, its smaller web encode, 16 PNG illustrations, a ZIP and the eight-page book.
