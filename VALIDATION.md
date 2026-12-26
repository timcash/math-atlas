# What the clamps change

Press **D** for two passes. The first plate rests directly on the table. A fresh plate receives the same heat under four pads. Both start at 20 °C. The moving source deposits 3,600 W over 480 mm in 60 s and cooling continues to 1,200 s. Screw release is quasi-static at the final temperature. **C** toggles restraint, **X** changes station, **V** opens the checks and **R** replays the comparison. The 3D geometry uses millimeters along all three axes. **G** changes the bottom plot alone.

## Two measurements, two models

Bow is the mean of the two edge heights minus the center height on the transverse section at x = 0. Maximum lift is the largest underside gap over the whole sampled surface. A flat middle can hide lifted ends. The [interactive plots](https://timcash.github.io/math-atlas/#lab) use the [profiles](https://github.com/timcash/math-atlas/blob/80213428514b4ab26fdb72007a8ebe33a1f1ada6/bench/plate-profiles.csv) from the 3,600 W run.

| Fixture | Ritz bow (mm) | Element bow (mm) | Ritz max lift (mm) | Element max lift (mm) |
|---|---:|---:|---:|---:|
| Free or released | 0.431 | 0.520 | 1.249 | 1.315 |
| Held at ±100 mm | 0.009 | 0.035 | 0.366 | 0.755 |
| Held at ±140 mm | 0.070 | 0.159 | 0.177 | 0.468 |
| Held at ±180 mm | 0.197 | 0.292 | 0.202 | 0.292 |
| Held at ±220 mm | 0.317 | 0.405 | 0.323 | 0.407 |
| Held at ±260 mm | 0.405 | 0.485 | 0.411 | 0.503 |

The default ±180 mm reduces modeled midspan bow by 54% in the live approximation and 44% with 10 mm elements. The two methods disagree on which fixture position minimizes maximum lift. Neither certifies fixture placement. Both impose identical retained strain in the two passes, so they return to the free shape on release. Neither can establish permanent improvement.

[Experiments on fixture loads](https://publications.lib.chalmers.se/records/fulltext/137979/local_137979.pdf) and [a study of release timing on stainless butt welds](https://orbit.dtu.dk/en/publications/investigation-of-the-effect-of-clamping-on-residual-stresses-and-/) motivate separating in-fixture displacement from residual distortion. Those studies use other specimens. A repeatable difference between released and never-clamped coupons would challenge this model. Capturing that effect requires a history-dependent plasticity model or a calibrated strain rule that responds to restraint.

## How the model works

- **Heat and geometry.** [The thermal solver](DISTORTION.md) uses 3D finite volumes. A heuristic retained shortening and the through-thickness strain moment supply preferred curvature. Projective geometric algebra positions the camera and torch and projects each deformed point. A rigid motor preserves distances. Bending comes from a field of heights.
- **Live mechanics.** A symmetric half of the 600 × 300 × 8 mm plate has 13 elastic Ritz amplitudes, height and pitch. Use E = 200 GPa, ν = 0.30, density 7,850 kg/m³ and gravity 9.81 m/s². Minimize bending energy plus gravitational and spring potential. The table is a rigid frictionless plane, including over the visual bore pattern. At 3,751 half-plate vertices, underside gap w and upward support reaction R satisfy w ≥ 0, R ≥ 0 and wR = 0 to numerical tolerance. A central contact alone may leave pitch indeterminate on this grid. Choose a horizontal central tangent when feasible.
- **Clamping.** Posts occupy 40 mm grid holes at y = ±180 mm. Pads act as point forces at y = ±125 mm. Each assumed spring has stiffness k = 10,000 N/mm. A 0.05 mm preset gives 500 N on cold flat steel. For screw travel s, unloaded offset g = s − 0.05 mm and force F = k max(0, w − g). Retraction removes compression, then opens a gap. Neither the stiffness nor the preset comes from a measured fixture. Thermal losses ignore contact pressure.
- **Equilibrium.** [Blood](src/contact.blood) eliminates the elastic coordinates via compliance, solves for reactions plus height and pitch, drops pulling contacts and adds violated constraints. Reactions balance pad loads and weight in force and moment. The table diagonal regularization corresponds to 10⁻¹³ mm/N. The stopping tolerance is 2 × 10⁻⁹ mm. Rendering clips negative numerical noise at the tabletop. The 5 mm sample test does not constrain every point between vertices.
- **Independent finite elements.** [The offline reference](accel/contact_reference.py) uses rectangular bicubic Hermite plate elements with common nodal height, two slopes and twist. Integrate stiffness with 4 × 4 Gauss points per element and thermal load with 2 × 2 points per piecewise constant heat cell. A sparse convex quadratic program enforces the same 5 mm table constraints and pad law. The 10 mm half mesh has 900 elements and 3,782 mechanical degrees of freedom. It can resolve local bends beyond the global Ritz basis. Both methods share the simplified heat and strain model. Neither simulates the weld pool or elastic-plastic stress history.

## Numerical checks

1. Zero and symmetric heating leave the plate flat. A 20 K top-layer rise gives −0.450 mm of unconstrained preferred bow. Swapping the layers changes the sign. A discrete cosine checks thermal decay. A constant-curvature patch test verifies the Hermite element interpolation and elastic load vector.
2. The [120 trials](https://github.com/timcash/math-atlas/blob/80213428514b4ab26fdb72007a8ebe33a1f1ada6/bench/clamps.csv) span three powers, eight times and five stations. The nominal heat input is 216 kJ. Maximum thermal balance error is 1.02 × 10⁻⁹ J and maximum pad spring residual is below 2 × 10⁻¹⁰ N. The thermal ledger excludes mechanical work. The default held pad loads are approximately 1,073 and 1,086 N per pad on the two station pairs.
3. [Independent heat integration and a primal quadratic program](accel/verify_plate.py) reproduce the same Ritz approximation at [68 release samples](https://github.com/timcash/math-atlas/blob/80213428514b4ab26fdb72007a8ebe33a1f1ada6/bench/release-curve.csv) within 8 × 10⁻¹⁰ mm of bow and 0.000015 N of pad force. The native sweep additionally checks balance at 405 time and station combinations. These tests verify calculations.
4. [Finite element refinement](https://github.com/timcash/math-atlas/blob/80213428514b4ab26fdb72007a8ebe33a1f1ada6/bench/plate-methods.csv) at ±180 mm gives held bow of 0.291, 0.292, 0.292 and 0.292 mm at 50, 30, 15 and 10 mm patch sizes. The thermal grid stays fixed. [Refining heat and Ritz together](https://github.com/timcash/math-atlas/blob/80213428514b4ab26fdb72007a8ebe33a1f1ada6/bench/refinement.csv) from 5 mm, three layers, degree four to 1.67 mm, nine layers, degree eight changes free bow from 0.431 to 0.541 mm and held bow from 0.197 to 0.326 mm. Peak temperature changes from 1,549 to 2,236 °C. Melting and temperature-dependent material properties are missing. Display precision is for comparison only.

## Physical validation still needed

- Record the initial transverse profile, dimensions, steel grade, support elevations, effective pad stiffness, absorbed heat estimate and independent near-seam temperature histories. Keep a fixed coordinate system, time origin and stated instrument uncertainty. Compare measured temperature histories at corresponding locations before fitting mechanical parameters. Electrical power and net absorbed power differ.
- Use a calibration group to estimate heat source width, losses and shrinkage. Freeze those parameters. Regenerate the predictions if they change. Reserve independent specimens, including free controls and a different station or power, for validation. Use at least three replicates per condition as an initial check on variability.
- For restrained holdouts, record initial, held and immediately released heights at the three midspan locations. Compare at the same elapsed time and thermal state. Record longer-term cooling separately. Check for asymmetric deformation and buckling with additional profile points. The center metric alone can miss both.
- Copy the [empty template](https://github.com/timcash/math-atlas/blob/80213428514b4ab26fdb72007a8ebe33a1f1ada6/bench/coupons-template.csv). Each row represents a distinct specimen. Minus, center and plus correspond to y = −150, 0 and +150 mm. Station is the positive magnitude. The scorer matches power, elapsed time and station to the [prediction file](https://github.com/timcash/math-atlas/blob/80213428514b4ab26fdb72007a8ebe33a1f1ada6/bench/clamps.csv), removes each initial bow and reports prediction minus measurement, bias, MAE and RMSE in millimeters. Use a separate file per held-out condition. Set an acceptable error and uncertainty budget before comparing. No measured pass or fail is claimed.

## Reproduce

From this repository with Blood available, run the following. The offline check uses NumPy, SciPy and Clarabel. It regenerates the comparison CSVs, web profiles and native reference table. The measurement scorer uses the Python standard library.

```sh
blood check
blood lint
BLOOD_NO_VERDICT_CACHE=1 blood test
BLOOD_NO_VERDICT_CACHE=1 blood test --release
blood build --release atlas.ga.main -o build/ga/bench
build/ga/bench thermal 2>bench/thermal.csv
build/ga/bench clamps 2>bench/clamps.csv
build/ga/bench release-curve 2>bench/release-curve.csv
python3 -m pip install numpy scipy clarabel
VECLIB_MAXIMUM_THREADS=1 OPENBLAS_NUM_THREADS=1 python3 accel/verify_plate.py
# After recording real holdouts
python3 accel/compare_coupons.py measurements.csv
```
