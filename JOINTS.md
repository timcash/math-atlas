# Why can a weld bend after it cools?

[Run the three joint comparisons](https://timcash.github.io/math-atlas/joints.html) or press **J** in Math Atlas. Use **1**, **2** and **3** to switch between joints. **↑ / ↓** changes energy per unit length. Use **Space** to pause, drag the timeline to compare the same instant, **I** for dependencies and **R** to replay. The native app solves the equations in Blood. The web page uses synchronized Blood films and sampled results.

The experiment asks how the shape of an already bonded steel cross section affects bending under localized heating. Compare the red elastic–plastic calculation to the white elastic calculation. They use exactly the same heat field. The earlier [plate and clamps experiment](VALIDATION.md) measures transverse bow with a different model. Here the assembly is free of external loads and we measure longitudinal bow along the seam.

For a matched comparison with rotation restraint, try the [fixture tests](FIXTURES.md). They use the same material and heat solver with a different mechanical boundary condition.

## Results to investigate

At 225 J/mm, after 1,200 s of simulated time, the vertical displacement of both ends relative to the middle of the 240 mm span is as follows. Display precision helps compare calculations. No physical accuracy at this precision has been established.

| Two-piece section | Peak cell °C | Hottest at 1,200 s °C | Elastic (mm) | With yielding (mm) | Finer check (mm) | Sideways with yielding (mm) |
|---|---:|---:|---:|---:|---:|---:|
| Butt | 638 | 26 | 0.0000 | +0.1567 | +0.1470 | 0.0000 |
| Lap | 432 | 27 | +0.0001 | +0.0259 | +0.0251 | −0.0107 |
| T | 438 | 24 | +0.0000 | −0.0104 | −0.0101 | −0.0017 |

Positive vertical bow means the ends rise. The upright web in the T-section puts metal high above the heat source. The through-height strain gradient reverses sign relative to the butt case in this model. In the lap joint the overlap also breaks lateral symmetry. The three specimens contain different amounts of steel, so comparing them includes both geometry and thermal mass.

- **Change only the material law.** At 3 s the butt case gives −0.228 mm elastically and −0.050 mm with yielding. On cooling, elastic curvature vanishes as temperature becomes uniform. The plastic calculation retains a strain gradient. At 1,200 s the specimens are still slightly warm, so the reported shapes are snapshots.
- **Change only the line energy.** At 150, 225 and 300 J/mm, the butt case predicts +0.150, +0.157 and +0.088 mm of end rise. The 1 mm check gives +0.141, +0.147 and +0.088 mm. Bow depends on the distribution of irreversible strain through the thickness. Peak temperature alone cannot determine it. The nonmonotonic result is a model prediction, not a welding recommendation.
- **Follow the graph.** Start at [plastic return](https://timcash.github.io/math-atlas/joints.html#lesson-322), follow the strain decomposition input, then open three-bar restraint, residual stress and the joint examples. [Section heat equation](https://timcash.github.io/math-atlas/joints.html#lesson-328) is the bridge from thermal diffusion to these simulations. The native scene and public slides use the same lesson text and directed dependencies.

## What is taken from the literature?

| Source | Use and limits |
|---|---|
| [Heat-flow equation and moving sources in welding](https://www.mdpi.com/2075-4701/8/11/951) and [analytical fillet heat flow](https://link.springer.com/article/10.1007/s40194-018-0667-6) | Use conservation of energy with a moving source and conduction. Reduce it to a time-dependent transverse slice. The Gaussian widths and joint-specific contact conductance are illustrative. We do not predict weld-pool dimensions. |
| [NIST Technical Note 1842, Table 4.1](https://nvlpubs.nist.gov/nistpubs/TechnicalNotes/NIST.TN.1842.pdf#page=60) | Interpolate the tabulated carbon steel reduction factors for Young’s modulus and effective yield strength. The source concerns structural fire behavior. Treating these as an elastic slope and a perfect plastic cap under rapid welding cycles is an approximation. |
| [Analytical welding residual stress and the three-bar model](https://link.springer.com/article/10.1007/s00170-022-10247-7) | Use axial compatibility, thermal expansion, compressive yielding on heating and possible tensile re-yielding on cooling. The equal-area three-bar limiting case below is an analytic check. |
| [Longitudinal shrinkage and bending in fillet-welded T-joints](https://www.jstage.jst.go.jp/article/qjjws/21/1/21_1_81/_article/-char/en) | Compare longitudinal bending from a distributed strain history and its section moments. The paper motivates the quantity of interest. Its specimens and inherent-force calibration are not copied into this model. |

## Reconstructing the calculation

**1. Define the assembly.** Let x run along the seam, y across its width and z up from the underside. All dimensions are in millimeters. The 2 mm grid covers only the steel in the following rectangles.

| Case | First piece (y, z) | Second piece (y, z) | Source (y, z) |
|---|---|---|---|
| Butt | [−60, 0] × [0, 8] | [0, 60] × [0, 8] | (0, 8) |
| Lap | [−60, 20] × [0, 8] | [−20, 60] × [8, 16] | (−20, 8) |
| T | [−60, 60] × [0, 8] | [−4, 4] × [8, 56] | (−4, 8) |

**2. Follow one slice of the passing source.** The steel starts at 20 °C. Neglect longitudinal diffusion, take a unit length of seam and solve

$$
\rho c\,\partial_t T = k(\partial_{yy}T+\partial_{zz}T)+q(y,z,t).
$$

Use constant k = 0.042 W/(mm K), volumetric capacity ρc = 0.0043175 J/(mm³ K) and surface loss 0.000030 W/(mm² K) on every exposed edge. A normalized Gaussian in steel has standard deviations of 4 mm across and 3 mm vertically. Axial width 4 mm at 8 mm/s gives a 0.5 s temporal width. Normalize the pulse over the first 5 s, centered at 2.5 s, so all cell inputs sum to Q = P/v per millimeter of seam. The three absorbed powers are 1,200, 1,800 and 2,400 W. They characterize a numerical experiment.

Each interior face transfers G(Tⱼ − Tᵢ)Δt to one cell and removes it from its neighbor. The butt interface and the T root conduct like the parent steel. In the lap joint, the first 6 mm of overlap conducts like steel. Elsewhere across the overlap use G = A/(Δ/k + 1/h) with assumed h = 0.002 W/(mm² K), face area A and spacing Δ. The thermal contact law is separate from the mechanical assumption of a perfectly composite section.

**3. Solve mechanical equilibrium.** The two-dimensional cells represent parallel fibers running the length of the specimen. A plane of axial strain gives each fiber a compatible extension. Use α = 12 × 10⁻⁶/K, E₀ = 200 GPa and Y₀ = 355 MPa.

$$
\varepsilon_i=a+b y_i+c z_i,\qquad
\sigma_i^{tr}=E(T_i)[\varepsilon_i-\alpha(T_i-20)-\varepsilon_i^p].
$$

For the elastic comparison keep plastic strain zero and use the trial stress directly. For the plastic model clip trial stress to [−Y(T), Y(T)]. Solve for a, b and c by requiring

$$
\sum_i A_i\sigma_i(1,y_i,z_i)^T=0.
$$

Each Newton update uses the elastic modulus of the fibers that have not exceeded the cap. After equilibrium, store the excess strain as plastic strain. On cooling the code starts from this stored value. No fixed percentage of shrinkage is imposed. The zero-stiffness branch at 1,200 °C carries no stress. None of the nine cases reaches it.

**4. Convert strain gradient to shape.** For small slopes, vertical curvature is −c and lateral curvature is −b. With zero center slope, the end offset is −cL²/8 vertically and −bL²/8 sideways. The [PGA camera](src/motors.blood) projects the computed geometry at 1×. The separate film chart magnifies height 60× and the web comparison charts use 120×. The moving nozzle indicates local passage through the central slice. Extending its curvature uniformly over 240 mm neglects start and stop effects. The colored section maps show the actual cell states.

## Checks that can be run without hardware

1. **Analytic heat pulse.** On an insulated uniform strip, a Gaussian with starting variance 64 mm² has variance 64 + 2kt/(ρc). The test at 2 s requires variance error below 0.0001 mm² and pointwise error below 0.08 K. The finite strip extends far beyond the pulse.
2. **Exact mechanics.** A linear temperature gradient fully accommodated by a plane produces zero stress. Three equal-area bars with constant properties, constrained to equal length with no net force, are heated only in the center to thermal strain 2Y/E. At peak the center reaches −Y and each outer bar carries +Y/2. After cooling, the center carries +Y/3 and the outer bars −Y/6 each. The [Blood tests](src/joint_tests.blood) check these limits and the zero lateral bow of the symmetric butt joint.
3. **Same discretization.** Across [108 snapshots](https://github.com/timcash/math-atlas/blob/80213428514b4ab26fdb72007a8ebe33a1f1ada6/bench/joints.csv), the largest absolute heat discrepancy is below 2.2 × 10⁻¹² J/mm. The maximum of axial force and moments divided by 60 mm stays below 2.8 × 10⁻¹⁰ N. [Independent verification](accel/verify_joints.py) assembles a sparse graph matrix, fits elastic strains by weighted least squares and solves the nonlinear balance using SciPy. Maximum vertical plastic bow difference from Blood is below 3 × 10⁻¹⁵ mm. Both calculations share the physical assumptions.
4. **Different integration and resolution.** Blood advances heat by 0.05 s and updates mechanical history every 0.05 s through 10 s, 0.5 s through 60 s and 5 s thereafter. The offline checks use Crank–Nicolson with a midpoint source and steps of 0.025, 0.25 and 1 s in those intervals. At 225 J/mm the butt prediction changes from 0.1567 to 0.1583 mm on the same grid, then to 0.1470 mm at 1 mm spacing. See [all 27 calculations](https://github.com/timcash/math-atlas/blob/80213428514b4ab26fdb72007a8ebe33a1f1ada6/bench/joint-refinement.csv). Two grids do not establish convergence.

**Limits.** These are simulations of localized heating in already joined material. All predicted cell peaks are below steel fusion temperatures. There is no alloy-specific validation, melting, filler addition, phase transformation, hardening, creep, weld sequence, sliding, clamp load, local plate buckling or full three-dimensional stress solution. The two-piece models cannot predict weld quality, structural safety or actual fabrication tolerances. The single-plate clamp benchmark remains a separate experiment.

## Reproduce on the Mac

Use the repository toolchain and Python with NumPy and SciPy. The Mac app itself has no Python dependency.

```sh
mkdir -p build/ga
blood check
blood lint
BLOOD_NO_VERDICT_CACHE=1 blood test
BLOOD_NO_VERDICT_CACHE=1 blood test --release
blood build --release atlas.ga.main -o build/ga/bench
build/ga/bench joints 2>bench/joints.csv
build/ga/bench joint-links 2>build/ga/lessons.tsv
VECLIB_MAXIMUM_THREADS=1 OPENBLAS_NUM_THREADS=1 python3 accel/verify_joints.py
python3 accel/joint_site.py
blood build --release atlas.movie.main -o build/ga/atlas-film
build/ga/atlas-film butt,lap,tee Weld-Joints.mp4 1080 60 14
build/ga/atlas-film butt150,lap150,tee150 Joints150.mp4 1080 30 14
build/ga/atlas-film butt300,lap300,tee300 Joints300.mp4 1080 30 14
```
