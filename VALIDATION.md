# What does the welding simulation predict?

The observable is **signed bow at midspan**, in millimeters. At x = 0, average the heights at y = ±150 mm and subtract the height at y = 0. Positive values mean the edges sit above the center. The display gain only magnifies the shape. The three readings remove a common height offset and linear tilt.

Press **D**, then **V** to see held and free solutions at the same instant, the energy ledger and the pad forces. **V** closes that view. **C** toggles restraint at fixed temperature. **X** moves the clamp pairs to another set of holes. **R** restores automatic release. The dashed profile shows the unrestrained solution in white. The red trace shows the current solution. The unloading animation changes effective stiffness at fixed time and has no inertial dynamics.

## Result at 1,200 seconds

A 600 × 300 × 8 mm plate starts at 20 °C. The simulation deposits 3,600 W of net heat over 480 mm in 60 seconds and then cools for 1,140 seconds. The model and its material parameters are illustrative. No physical measurements were supplied.

| Longitudinal stations | Held bow | Released bow | Springback |
|---|---:|---:|---:|
| ±100 mm | 0.077 mm | 0.433 mm | 0.356 mm |
| ±140 mm | 0.133 mm | 0.433 mm | 0.300 mm |
| ±180 mm | 0.234 mm | 0.433 mm | 0.199 mm |
| ±220 mm | 0.328 mm | 0.433 mm | 0.105 mm |
| ±260 mm | 0.383 mm | 0.433 mm | 0.050 mm |

The constant final column of released bow follows from an assumption. Peak temperature determines the retained strain. Pad forces have no effect on that strain or on heat transfer. Removing all elastic restraints therefore recovers the same free shape at each station. The result cannot tell us whether clamps permanently reduce distortion or when to release them.

The [study of clamp release timing on 304 stainless butt welds](https://orbit.dtu.dk/en/publications/investigation-of-the-effect-of-clamping-on-residual-stresses-and-/) found final angular distortion sensitive to the timing of release. [Wang, Zhou and Yi](https://www.sciencedirect.com/science/article/abs/pii/S1755581722000323) measured buckling in thin dissimilar butt-welded plates and modeled the clamping conditions with large deformations. Those studies suggest ways to challenge this model. Neither provides matching data for the virtual plate. A reproducible difference between free and previously held specimens after cooling would expose a limitation of the present strain rule.

## What the calculation checks

1. **Known solutions.** Uniform heating and zero input leave the free plate flat. With just the top layer 20 K warmer, the model gives κ = −20 × 12 × 10⁻⁶ / 6 mm⁻¹. A constant curvature gives w(150) − w(0) = κ × 150² / 2 = −0.450 mm. Swapping the layers changes the sign. A cosine profile also checks the discrete heat decay factor.
2. **Conservation.** Across [120 combinations](bench/clamps.csv) of power, time and station, the largest absolute discrepancy between deposited energy and stored plus lost heat was about 1.02 × 10⁻⁹ J. The nominal pass deposits 216 kJ. The thermal ledger excludes mechanical work.
3. **Contact.** Posts use the actual 40 mm fixture lattice at y = ±180 mm. Each pad at y = ±125 mm resists lift relative to a centerline support at the same x. We assume stiffness k = 10,000 N/mm per pad, E = 200 GPa and ν = 0.30. With B mapping the displacement coefficients to relative lift, K the half-plate stiffness and q₀ the free solution, solve (I/k + BK⁻¹Bᵀ)F = Bq₀ on the touching pads. Drop a pad if it would pull, and check F = k max(0, lift). The worst force residual was below 7 × 10⁻¹² N. At ±180 mm each pad of the left pair carries about 774 N and each of the right pair about 786 N. The inputs lack a measured force versus displacement curve.
4. **Independent implementation.** [The NumPy check](accel/verify_plate.py) exchanges paired fluxes between cells, uses an eigenbasis for late cooling, and solves the full restrained stiffness system for each contact subset. On the same baseline grid it reproduces Blood’s displacements and reactions within the script's 10⁻⁸ absolute and relative tolerances. Both implementations use the same physical assumptions.
5. **Resolution sensitivity.** [The refinement study](bench/refinement.csv) varies time step, heat mesh, layers and polynomial degree. The last row is a sensitivity comparison, with several parameters changed together. It is not a convergence bound.

| In-plane pitch | Layers | Step | Max degree per axis | Peak cell | Held | Released | Springback |
|---|---:|---:|---:|---:|---:|---:|---:|
| 5 mm | 3 | 0.125 s | 4 | 1,549 °C | 0.234 mm | 0.433 mm | 0.199 mm |
| 5 mm | 3 | 0.125 s | 8 | 1,549 °C | 0.293 mm | 0.476 mm | 0.182 mm |
| 1.67 mm | 9 | 0.01389 s | 8 | 2,236 °C | 0.335 mm | 0.544 mm | 0.209 mm |

The released prediction shifts about 26% and the held prediction about 43%. The peak temperature is particularly sensitive. This solver omits melting, latent heat, temperature-dependent properties and stress-dependent plastic flow. Use the results to study mechanisms. Do not use these values for fabrication tolerances, weld settings or weld quality decisions.

## Physical validation still needed

- Record the initial transverse profile, dimensions, steel grade, support elevations, effective pad stiffness, absorbed heat estimate and independent near-seam temperature histories. Keep a fixed coordinate system, time origin and stated instrument uncertainty. Compare measured temperature histories at corresponding locations before fitting mechanical parameters. Electrical power and net absorbed power differ.
- Use a calibration group to estimate heat source width, losses and shrinkage. Freeze those parameters. Regenerate the predictions if they change. Reserve independent specimens, including free controls and a different station or power, for validation. Use at least three replicates per condition as an initial check on variability.
- For restrained holdouts, record initial, held and immediately released heights at the three midspan locations. Compare at the same elapsed time and thermal state. Record longer-term cooling separately. Check for asymmetric deformation and buckling with additional profile points. The center metric alone can miss both.
- Copy the [empty template](bench/coupons-template.csv). Each row represents a distinct specimen. Minus, center and plus correspond to y = −150, 0 and +150 mm. Station is the positive magnitude. The scorer matches power, elapsed time and station to the [prediction file](bench/clamps.csv), removes each initial bow and reports prediction minus measurement, bias, MAE and RMSE in millimeters. Use a separate file per held-out condition. Set an acceptable error and uncertainty budget before comparing. No measured pass or fail is claimed.

## Reproduce

From this repository with Blood available, run the following. Python with NumPy is used only for independent verification. The measurement scorer uses the Python standard library.

```sh
blood check
blood lint
BLOOD_NO_VERDICT_CACHE=1 blood test
BLOOD_NO_VERDICT_CACHE=1 blood test --release
blood build --release atlas.ga.main -o build/ga/bench
build/ga/bench thermal 2>bench/thermal.csv
build/ga/bench clamps 2>bench/clamps.csv
VECLIB_MAXIMUM_THREADS=1 OPENBLAS_NUM_THREADS=1 python3 accel/verify_plate.py
# After recording real holdouts
python3 accel/compare_coupons.py measurements.csv
```
