# Weld distortion experiment

Press **D** in Math Atlas. A straight heat source travels along the top centerline of a 600 × 300 × 8 mm steel plate. The 2,000 × 2,000 mm fixture has a 50 × 50 array of nominal 16 mm bores, 40 mm center spacing, and a 20 mm margin to the outer centers. Only the workpiece deforms. The uncalibrated model is intended for exploring how the assumptions change bowing. It does not establish weld settings, fusion, dimensions for fabrication or weld quality.

| Control | Effect |
|---|---|
| I or Links | Inspect all math connections, then press I to resume |
| C / X / V | Toggle restraint, cycle stations, inspect numerical checks |
| Drag the bottom timeline | Seek and pause |
| Space or click | Pause or resume |
| ← / → | Seek through the accelerated simulation and pause |
| ↑ / ↓ | Recompute the history at ±450 W of absorbed power within 0–3,600 W |
| G | Change the midspan plot between 1× and 100× vertical scale. The plate stays at 1× |
| Drag / scroll | Orbit within the front quadrant or zoom |
| R / Esc | Replay at the selected power or return to the graph |

The first plate starts flat on the table without clamps. A fresh plate receives a nominal 500 N preload per pad before the second pass. The screws retract after cooling. Both trials use the same thermal schedule. See [the validation report](VALIDATION.md) for the hold-down equations, results, limitations and measurement protocol.

The red section crosses the seam at mid-length. The number is the signed vertical position of the outer edge minus the center position there. The maximum table gap is a separate reading across the entire underside. The timeline slows down the pass, accelerates cooling and holds the last result. In the film one pass takes 60 simulated seconds and cooling continues to 1,200 s from ignition.

## Geometry

The even subalgebra of Euclidean PGA is represented by dual quaternions. The real part is a unit rotor and the dual part is half the translation vector multiplied by that rotor. Products compose camera yaw, pitch and translation. Transforming the origin and axes once supplies the affine frame for every projected point. The torch uses a second motor in the workpiece frame. This is the rigid part of the model. The heat solver gives each sheet vertex its own displacement before projection. See [Gunn's PGA introduction](https://arxiv.org/abs/1901.05873) and [the Blood implementation](src/motors.blood).

## Thermal assumptions

The solver uses cell-centered finite volumes with explicit 0.125 s steps, 5 mm in-plane pitch and three equal layers through the thickness. It solves half the symmetric domain, 120 × 30 × 3 cells. Net input is a normalized Gaussian with 3.6 mm standard deviation moving 480 mm in 60 s. The initial and ambient temperatures are 20 °C. Example constants are conductivity 42 W/(m K), volumetric heat capacity 4.3175 MJ/(m³ K), and effective top and bottom heat transfer coefficients 30 and 85 W/(m² K). Sides are insulated. The table acts through the bottom loss coefficient. Pad reactions affect the elastic shape. The table and holes are rigid, and thermal losses remain independent of pad pressure. The color scale saturates at 1,520 °C.

The heat comparison in [thermal.csv](https://github.com/timcash/math-atlas/blob/80213428514b4ab26fdb72007a8ebe33a1f1ada6/bench/thermal.csv) uses the same mesh for three source powers. Each row checks absorbed joules against stored and lost heat. Agreement checks numerical bookkeeping. Cell peaks are sensitive to mesh and source width. There is no latent heat, molten pool, filler deposition, contact-dependent cooling, radiation law or temperature-dependent materials model. The decorative bead and sparks are drawn separately.

## From temperature to shape

Uneven contraction through the thickness can cause angular distortion, as described by [TWI](https://www.twi-global.com/technical-knowledge/job-knowledge/distortion-types-and-causes-033). For this example each layer uses the assumed local strain

    ε* = 12 × 10⁻⁶ ΔT − 0.32 max(0, 12 × 10⁻⁶ ΔT_peak − 0.0014).

The second term is an assumed retained shortening. It is a proxy for prior restraint and plasticity. Its factor and threshold need calibration. The first thickness moment gives the preferred curvature (ε_bottom − ε_top) / (6 mm). The live Ritz solve uses 13 smooth bending shapes at Poisson ratio 0.30. Two more coordinates let the workpiece settle under gravity. Contact is checked at every 5 mm mesh vertex against the plane of the table. The holes locate posts and are averaged over for support. Clamp pads can only press down. The plate can lift off the table. The solver omits membrane stresses, buckling, friction and evolving plastic yield. See [the independent plate element comparison](VALIDATION.md) for sensitivity to the choice of shapes.

To calibrate the model, compare measured top and underside temperature histories with the thermal solution, then fit the shrinkage term to cooled transverse profiles. Reserve a different coupon and pass for validation. Check convergence with finer meshes and time steps before interpreting peak temperatures.

## Reproduce on macOS

Run from the repository with the Blood toolchain on PATH. The exporter produces a silent film.

```sh
blood build --release atlas.ga.main -o build/ga/bench
build/ga/bench thermal 2>bench/thermal.csv
blood build --release atlas.movie.main -o build/ga/atlas-film
build/ga/atlas-film loop Weld-Atlas-Loop.mp4 1080 60 30
build/ga/atlas-film clamp Clamp-and-Release.mp4 1080 60 30
build/ga/atlas-film links Weld-Math-Links.mp4 1080 24 15
build/ga/atlas-film heat Weld-Distortion.mp4 1080 60 24
```
