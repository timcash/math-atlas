# What stays bent when the grips open?

[Try the six experiments](https://timcash.github.io/math-atlas/fixtures.html) or press **F** on the Mac. Pick an answer, then compare the two states on either side of release. The equations below give independent checks for some examples. The others are predictions about an idealized model. None uses measured deformation.

| Fixture | Predict first | What would indicate a bug? |
|---|---|---|
| [Bend a solid strip](https://timcash.github.io/math-atlas/fixtures.html#case-1) | Up to first yield an unloaded strip returns to flat. At twice first yield the strip keeps 5/16 of its bend. | Lasting bow below yield or failure to approach 5/16 with finer layers. |
| [Butt joint heated from above](https://timcash.github.io/math-atlas/fixtures.html#case-2) | A closed rotation fixture can hold zero vertical bow while exerting a moment. | A nonzero prescribed-flat bow or an external couple remaining after opening. |
| [Heat from below](https://timcash.github.io/math-atlas/fixtures.html#case-3) | Reflecting the source in a symmetric strip reverses bow and grip moment at each instant. | A change in magnitude, including in the hot part of the cycle. |
| [Heat both faces](https://timcash.github.io/math-atlas/fixtures.html#case-4) | Simultaneous equal heating produces no vertical bow by symmetry. Local stress can survive. | Bow or grip moment even though geometry, heat and restraints are symmetric. |
| [Lap joint](https://timcash.github.io/math-atlas/fixtures.html#case-5) | The offset plates break symmetry. Check whether restraint changes the free shape. | A temperature jump at the instant of opening, since grips add no thermal path here. |
| [T-joint](https://timcash.github.io/math-atlas/fixtures.html#case-6) | The web changes the lever arms. Compare bow direction during heating and cooling. | Unbalanced forces or moments in the released section. |

The grip symbols stand for equal and opposite end couples. This experiment isolates rotation restraint. The [table and four screw clamps](DISTORTION.md) are a separate contact problem with gravity and finite pad force. The two scenes measure different directions of bending.

## A known answer for springback

Take a rectangular strip 240 mm long, 120 mm wide and 8 mm thick. Use pure bending, small strain, linear elastic unloading, no hardening and a symmetric yield limit. The [beam mechanics text, §8.7](https://escholarship.org/content/qt72w2g65n/qt72w2g65n.pdf#page=182) and [plastic bending tutorial](https://eng.libretexts.org/Bookshelves/Materials_Science/TLP_Library_I/07%3A_Bending_and_Torsion_of_Beams/7.8%3A_Plastic_deformation_during_beam_bending) explain this limiting case.

With half-depth $d=4$ mm, stiffness $E=200000$ MPa and yield stress $Y=355$ MPa, the first-yield curvature is $\kappa_y=Y/(Ed)$. Let $r=\kappa/\kappa_y$ be the applied curvature ratio. The elastic core extends to $d/r$ for $r>1$. Integrating the capped stress times distance from the center over the rectangle gives

$$
M_y=EI\kappa_y,\qquad
\frac{M}{M_y}=
\begin{cases}
 r & 0\le r\le1,\\
 (3-r^{-2})/2 & r>1.
\end{cases}
$$

Unloading removes curvature $M/(EI)$. At $r=2$ the retained fraction is $(2-11/8)/2=5/16$. End rise relative to the center is $b=\kappa L^2/8$ under the small-slope assumption. The 128-layer [Blood calculation](src/springback.blood) solves equilibrium on release using the stored plastic strains. It uses the formula only to display the reference answer.

| Peak curvature / first yield | Loaded rise (mm) | Theory after release (mm) | Blood after release (mm) |
|---|---:|---:|---:|
| 0.5 | 1.5975 | 0 | 0 |
| 1 | 3.1950 | 0 | 0 |
| 2 | 6.3900 | 1.996875 | 1.996802 |

The last error is about 0.000073 mm. This is numerical error against an ideal beam, independent of any welding assumptions. The [tests](src/spring_tests.blood) check the stresses after unloading and require error to fall by at least 74% at each doubling from 8 to 128 layers. Midpoint quadrature samples just inside the surface, so the displayed maximum stress at first yield is 352 MPa.

## Grips and thermal history

Use the [joint heat equation and fiber law](JOINTS.md) with 225 J/mm total absorbed heat. Take axial strain $a+by+cz$. Locking the vertical end rotations in the uniform-curvature model prescribes $c=0$. The grips allow axial extension and lateral bending, so the solver still enforces zero axial force and zero lateral bending moment. The remaining resultant $-\sum z_i A_i\sigma_i$ is the applied bending moment at one end in N·mm. Divide by 1,000 for N·m.

At opening, keep temperature and the previous plastic history, remove the prescribed curvature and solve all three equilibrium equations again. New yielding is allowed. Pairs of frames 79/80 and 159/160 isolate release at exactly 5 and 1,200 seconds. The animation shows successive equilibria without modeling vibration. It holds the final frame before looping. The red profiles use 6×, 120× or 500× height gain as labeled. Compare signed values in mm across cases.

### Vertical end rise after 1,200 seconds

The left value in each cell uses 2 mm fibers in Blood. The right value uses 1 mm fibers, different time steps and Crank–Nicolson heat integration in SciPy. Positive values put the ends above the center.

| Heat location | Always free (mm) | Open at 5 s (mm) | Open at 1,200 s (mm) |
|---|---:|---:|---:|
| Butt, top | +0.1567 / +0.1470 | +0.1470 / +0.1393 | +0.1419 / +0.1335 |
| Lap, toe | +0.0259 / +0.0251 | +0.0299 / +0.0285 | +0.0298 / +0.0285 |
| T, web root | −0.0104 / −0.0101 | −0.0114 / −0.0111 | −0.0114 / −0.0111 |

- **Try the upper face.** At 1,200 s the late grips supply −18.92 N·m while holding the ends level. On opening the moment vanishes and the ends rise by 0.142 mm. The change in final rise compared with the free path is only about 0.015 mm.
- **Try both faces.** The section remains straight while the computed peak local stress magnitude reaches the 355 MPa ideal yield cap. Zero bow alone cannot certify a stress-free specimen.
- **Compare geometry.** Late restraint reduced absolute bow in the butt joint and increased it slightly in the lap and T models on both grids. The early versus late differences in lap and T are much smaller than the change under refinement. Treat their ordering as unresolved.

The [independent matrix calculation](accel/verify_fixtures.py) checks all nine 2 mm endpoints for bow, stress magnitude and plastic strain. The largest bow difference is below $10^{-14}$ mm. See [the refinement data](https://github.com/timcash/math-atlas/blob/80213428514b4ab26fdb72007a8ebe33a1f1ada6/bench/fixture-refinement.csv) and [all 3,618 display samples](https://github.com/timcash/math-atlas/blob/80213428514b4ab26fdb72007a8ebe33a1f1ada6/bench/fixtures.csv). The same-grid comparison tests implementation. Two resolutions cannot establish physical accuracy.

### How far can we trust it?

[Choobi and colleagues](https://orbit.dtu.dk/en/publications/investigation-of-the-effect-of-clamping-on-residual-stresses-and-/) studied release timing in stainless butt joints. [Schenk and colleagues](https://doi.org/10.1016/j.commatsci.2009.01.004) considered overlap and T geometries, including thermal contact. They motivate these comparisons. Their materials, restraints and distortion measures differ from this experiment. The numbers above have no calibration to either paper.

This model heats a section of steel already bonded along its length. The specimens are still slightly warm at 1,200 s (hottest cells about 24–27 °C, ambient 20 °C). No melting, filler deposition, hardening, phase change, contact heat sink, slippage, finite grip stiffness, buckling or spatially varying curvature is included. These examples do not establish a fabrication procedure, required clamp force, weld strength or shop tolerance.

## Reproduce

From the Math Atlas checkout with Blood, Python, NumPy, SciPy and ffmpeg available, use a fresh output path for the film.

```sh
mkdir -p build/ga
blood check
blood lint
BLOOD_NO_VERDICT_CACHE=1 blood test
BLOOD_NO_VERDICT_CACHE=1 blood test --release
blood build --release atlas.ga.main -o build/ga/bench
build/ga/bench fixtures 2>bench/fixtures.csv
build/ga/bench joint-links 2>build/ga/lessons.tsv
VECLIB_MAXIMUM_THREADS=1 OPENBLAS_NUM_THREADS=1 python3 accel/verify_fixtures.py
python3 accel/joint_site.py
blood build --release atlas.movie.main -o build/ga/atlas-film
build/ga/atlas-film bend,top,bottom,balanced,grip-lap,grip-tee Fixture-Tests.mp4 1080 30 14
ffmpeg -i Fixture-Tests.mp4 -c:v libx264 -preset fast -crf 19 -pix_fmt yuv420p -movflags +faststart -an docs/fixtures.mp4
```
