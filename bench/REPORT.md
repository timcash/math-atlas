# Math Atlas · M3 Pro measurements

Apple M3 Pro · macOS 26.4.1 · Xcode 26.6 · Blood 0.0.23 release

At 32,768 items the Neural Engine beat the single-thread Blood FP64 reference on the wedge and rotor sandwich in this sweep. Metal was faster on both. The analytic oscillator was faster on the CPU than the learned approximation on Core ML at every tested size. At 4,096 bodies the ANE ran the learned model 3.67× as fast as the same MLP evaluated by Blood in FP64.

## Hardware evidence

- [Layer placement](https://github.com/timcash/math-atlas/blob/80213428514b4ab26fdb72007a8ebe33a1f1ada6/bench/plan.csv) records all 132 layers exposed by MLComputePlan. It preferred the ANE for 130. The two CPU layers belong to the 1,024-body learned model. The compiled plan exposes only the two convolutions for each MLP. The supported column lists capabilities. Our configuration excludes GPU execution for every Core ML prediction.
- [Instruments hardware intervals](https://github.com/timcash/math-atlas/blob/80213428514b4ab26fdb72007a8ebe33a1f1ada6/bench/events.csv) show 667 ANE predictions, median 84.83 µs on-device. In the separate trace run each model made one validation prediction, 12 warmups and 10 measured predictions. 29 × 23 = 667. The 30th model used the CPU.
- [Installed app trace](https://github.com/timcash/math-atlas/blob/80213428514b4ab26fdb72007a8ebe33a1f1ada6/bench/live-events.csv) shows 961 ANE predictions, median 87.58 µs. The signed app ran its own live update loop headlessly for one warmup plus 960 learned steps. This confirms execution independently of the placement predictions.
- [Power samples](https://github.com/timcash/math-atlas/blob/80213428514b4ab26fdb72007a8ebe33a1f1ada6/bench/power.csv) and [timestamped benchmark calls](https://github.com/timcash/math-atlas/blob/80213428514b4ab26fdb72007a8ebe33a1f1ada6/bench/times.csv) show nonzero ANE power in all 29 ANE cases and zero in the CPU fallback, Blood and Metal controls. At 4,096 bodies the learned path averaged 1,576.6 mW on the ANE rail. The largest mean was 2,411.2 mW on the 32,768-item sandwich.

## Timing and energy

The cells show **µs per batch / million items per second / estimated nJ per item**. An item is one product, sandwich or trajectory step. The Core ML column uses CPU + Neural Engine allowed. The starred entry ran on the CPU. The first CPU column for dynamics is the exact analytic update. The final column runs the same trained MLP as the accelerators.

| Operation | Batch | Blood FP64 | Metal FP32 | Core ML FP16 weights | ANE mW | Blood MLP FP64 |
|---|---:|---:|---:|---:|---:|---:|
| Geometric | 1,024 | 4.60 / 222.77 / 37.47 | 117.75 / 8.70 / 194.33 | 276.62 / 3.70 / 296.65 | 1098.1 | — |
| Geometric | 2,048 | 22.15 / 92.46 / 58.80 | 117.29 / 17.46 / 108.89 | 193.04 / 10.61 / 147.09 | 1560.5 | — |
| Geometric | 4,096 | 66.00 / 62.06 / 77.86 | 123.50 / 33.17 / 45.98 | 154.07 / 26.59 / 63.90 | 1698.7 | — |
| Geometric | 8,192 | 129.51 / 63.25 / 78.58 | 132.12 / 62.00 / 33.51 | 209.11 / 39.18 / 46.06 | 1804.3 | — |
| Geometric | 16,384 | 259.17 / 63.22 / 78.69 | 147.98 / 110.72 / 21.18 | 377.52 / 43.40 / 46.89 | 2035.0 | — |
| Geometric | 32,768 | 532.95 / 61.48 / 83.97 | 188.89 / 173.48 / 14.68 | 648.16 / 50.55 / 42.37 | 2142.0 | — |
| Wedge | 1,024 | 2.60 / 394.02 / 21.35 | 118.04 / 8.68 / 235.79 | 298.22 / 3.43 / 237.02 | 813.9 | — |
| Wedge | 2,048 | 23.32 / 87.82 / 57.24 | 122.39 / 16.73 / 129.88 | 179.41 / 11.41 / 133.73 | 1526.6 | — |
| Wedge | 4,096 | 59.55 / 68.79 / 70.68 | 125.59 / 32.61 / 76.48 | 155.47 / 26.35 / 61.20 | 1612.3 | — |
| Wedge | 8,192 | 124.79 / 65.64 / 81.10 | 133.76 / 61.24 / 43.37 | 210.82 / 38.86 / 43.62 | 1695.1 | — |
| Wedge | 16,384 | 260.16 / 62.98 / 82.22 | 154.93 / 105.75 / 27.64 | 286.03 / 57.28 / 31.59 | 1809.6 | — |
| Wedge | 32,768 | 538.92 / 60.80 / 83.97 | 198.07 / 165.44 / 18.79 | 499.54 / 65.60 / 30.25 | 1984.0 | — |
| Inner | 1,024 | 2.45 / 417.33 / 20.47 | 121.05 / 8.46 / 490.41 | 293.27 / 3.49 / 314.79 | 1099.1 | — |
| Inner | 2,048 | 7.39 / 277.03 / 26.61 | 119.74 / 17.10 / 164.65 | 236.76 / 8.65 / 177.57 | 1536.0 | — |
| Inner | 4,096 | 17.58 / 232.99 / 33.45 | 130.76 / 31.32 / 107.26 | 160.62 / 25.50 / 63.44 | 1617.8 | — |
| Inner | 8,192 | 31.07 / 263.65 / 27.64 | 136.72 / 59.92 / 59.38 | 212.19 / 38.61 / 43.93 | 1695.9 | — |
| Inner | 16,384 | 197.62 / 82.91 / 58.13 | 157.38 / 104.10 / 33.44 | 287.33 / 57.02 / 31.55 | 1799.3 | — |
| Inner | 32,768 | 298.98 / 109.60 / 47.65 | 206.29 / 158.84 / 23.39 | 499.21 / 65.64 / 30.23 | 1984.3 | — |
| Sandwich | 1,024 | 18.13 / 56.49 / 99.53 | 121.72 / 8.41 / 376.18 | 300.92 / 3.40 / 273.98 | 932.3 | — |
| Sandwich | 2,048 | 47.58 / 43.05 / 120.68 | 122.34 / 16.74 / 194.49 | 176.45 / 11.61 / 141.69 | 1644.6 | — |
| Sandwich | 4,096 | 103.38 / 39.62 / 127.56 | 128.79 / 31.80 / 107.22 | 159.06 / 25.75 / 72.62 | 1870.1 | — |
| Sandwich | 8,192 | 216.00 / 37.93 / 129.03 | 138.23 / 59.26 / 59.69 | 229.06 / 35.76 / 56.90 | 2034.9 | — |
| Sandwich | 16,384 | 477.92 / 34.28 / 140.85 | 163.79 / 100.03 / 34.09 | 517.34 / 31.67 / 71.40 | 2261.2 | — |
| Sandwich | 32,768 | 1061.60 / 30.87 / 153.60 | 206.40 / 158.76 / 25.54 | 910.25 / 36.00 / 66.98 | 2411.2 | — |
| Dynamics | 1,024 | 2.63 / 389.40 / 19.66 | 132.37 / 7.74 / 418.02 | 35.85 / 28.56 / 191.80 † | 0.0 | 129.06 / 7.93 / 793.88 |
| Dynamics | 2,048 | 17.45 / 117.36 / 45.54 | 132.98 / 15.40 / 193.90 | 143.35 / 14.29 / 106.59 | 1522.8 | 280.77 / 7.29 / 821.64 |
| Dynamics | 4,096 | 36.62 / 111.84 / 46.51 | 140.41 / 29.17 / 92.11 | 168.81 / 24.26 / 64.98 | 1576.6 | 618.72 / 6.62 / 943.77 |
| Dynamics | 8,192 | 73.53 / 111.41 / 43.87 | 168.20 / 48.70 / 79.94 | 238.39 / 34.36 / 47.26 | 1623.9 | 1276.65 / 6.42 / 819.24 |
| Dynamics | 16,384 | 148.94 / 110.00 / 50.93 | 229.78 / 71.30 / 60.43 | 287.30 / 57.03 / 30.27 | 1726.4 | 2802.18 / 5.85 / 965.50 |
| Dynamics | 32,768 | 297.02 / 110.32 / 48.28 | 300.63 / 109.00 / 35.73 | 473.14 / 69.26 / 27.18 | 1882.3 | 5979.76 / 5.48 / 1245.97 |

† CPU fallback. Each path ran in its own serial window for at least 0.9 s after warmup. Times include synchronous completion, host overhead and the residual update. Metal also includes copies to and from shared Metal buffers. Core ML wraps Blood input and output arrays directly and verifies the returned output address. Driver-internal copies are unmeasured. The active model remains loaded across calls. The CPU results use a single Blood thread, including compiler optimizations. These are warm latency measurements on this Mac, not theoretical chip limits.

Power is the average of complete interior samples from powermetrics at approximately 100 ms intervals. The sampler collects only CPU, GPU and ANE rails. The energy estimate multiplies average active rail power by latency per item. This includes other system activity on the same rail, excludes other rails and is not incremental whole-system energy. See [all 96 timings, power windows and rail means](https://github.com/timcash/math-atlas/blob/80213428514b4ab26fdb72007a8ebe33a1f1ada6/bench/throughput.csv). For the fallback row the rail is CPU.

### Crossover

| Comparison | First measured ANE win | Interpretation |
|---|---:|---|
| Wedge vs exact CPU | 32,768 | Between 16,384 and 32,768 in this sweep |
| Sandwich vs exact CPU | 32,768 | Between 16,384 and 32,768 in this sweep |
| Geometric product, inner product, analytic dynamics | None | No win through 32,768 |
| Learned step vs Blood MLP | 2,048 | Smallest observed ANE batch. At 1,024 the model ran on CPU |

These are sampled thresholds from a single sweep. Near ties can change with load or clock speed.

## Numerical accuracy

The basis is 1, e₁, e₂, e₁₂, e₃, e₁₃, e₂₃, e₁₂₃. Each product gathers the participating blade pairs, multiplies them, then applies the sparse signed structure tensor. The wedge retains disjoint blades. The inner product uses the Hestenes convention, selecting the absolute grade difference for nonscalar operands. Sandwich means two full products with the reverse on the right. The tensor coefficients are exact. Floating-point evaluation and recurrent storage introduce error.

### One-call component RMS vs Blood FP64

The Metal and Core ML inputs come from the same FP64 samples rounded to FP32. Dynamics uses 10 active state components. The other rows measure all eight components. Core ML uses FP16 weights and FP32 input and output buffers. The internal accumulation precision is determined by Core ML.

| Operation | Batch | Metal RMS | Core ML RMS |
|---|---:|---:|---:|
| Geometric | 1,024 | 5.728e-08 | 0.0003689 |
| Geometric | 2,048 | 5.615e-08 | 0.0003639 |
| Geometric | 4,096 | 5.627e-08 | 0.0003646 |
| Geometric | 8,192 | 5.565e-08 | 0.000366 |
| Geometric | 16,384 | 5.878e-08 | 0.0003683 |
| Geometric | 32,768 | 6.177e-08 | 0.0003697 |
| Wedge | 1,024 | 3.235e-08 | 0.0002388 |
| Wedge | 2,048 | 3.248e-08 | 0.0002386 |
| Wedge | 4,096 | 3.187e-08 | 0.0002359 |
| Wedge | 8,192 | 3.125e-08 | 0.0002361 |
| Wedge | 16,384 | 3.334e-08 | 0.0002436 |
| Wedge | 32,768 | 3.412e-08 | 0.0002434 |
| Inner | 1,024 | 3.495e-08 | 0.0002582 |
| Inner | 2,048 | 3.546e-08 | 0.0002566 |
| Inner | 4,096 | 3.583e-08 | 0.0002556 |
| Inner | 8,192 | 3.508e-08 | 0.0002569 |
| Inner | 16,384 | 3.681e-08 | 0.0002578 |
| Inner | 32,768 | 3.762e-08 | 0.0002579 |
| Sandwich | 1,024 | 4.329e-08 | 0.0003305 |
| Sandwich | 2,048 | 4.314e-08 | 0.0003306 |
| Sandwich | 4,096 | 4.258e-08 | 0.0003284 |
| Sandwich | 8,192 | 4.308e-08 | 0.000329 |
| Sandwich | 16,384 | 4.343e-08 | 0.00033 |
| Sandwich | 32,768 | 4.358e-08 | 0.0003311 |
| Dynamics | 1,024 | 1.138e-07 | 1.459e-07 |
| Dynamics | 2,048 | 1.143e-07 | 3.233e-07 |
| Dynamics | 4,096 | 1.159e-07 | 3.232e-07 |
| Dynamics | 8,192 | 1.147e-07 | 3.232e-07 |
| Dynamics | 16,384 | 1.154e-07 | 3.225e-07 |
| Dynamics | 32,768 | 1.149e-07 | 3.217e-07 |

### Dynamics at 480 Hz

The reference is a unit mass with a unit isotropic spring and a torque-free spherical rotor spinning at 1.5 rad/s in the e₁₂ plane. Blood evolves position, momentum and the four even rotor coefficients by the closed-form oscillator and rotor updates. Each learned step uses the current state, a sign-split ReLU hidden layer and a trained linear readout of the finite-difference rate, then adds the scaled residual on the CPU in FP32. Six zero lanes pad the 10 inputs to 16. This model covers the stated spring and spin, with no contact training.

Blood trained the readout on 38,400 exact state pairs over 240 updates. [Training loss](https://github.com/timcash/math-atlas/blob/80213428514b4ab26fdb72007a8ebe33a1f1ada6/bench/training.csv) measures rate MSE and fell from 0.250946 to 3.06 × 10⁻⁹. The app retrains this deterministic fit and verifies all 512 FP32 readout weights against the packaged export before running its compiled FP16 version. Changing the model requires a fresh export.

All 4,096 held-out trajectories run for 48,000 ticks. The anchor replaces the predicted state with the exact CPU state every second. The table samples just **before** correction. No extra rotor renormalization is applied. Energy is ½(‖x‖² + ‖p‖²), excluding the constant spin energy. Linear momentum changes under the spring force, so its error is measured against the reference. Orbital angular momentum x ∧ p is conserved. Norm, energy and angular momentum columns give maximum absolute deviations across bodies. RMS values are per component.

| Mode | Time | State RMS | Position RMS | Momentum RMS | Rotor norm | Energy | Angular momentum |
|---|---:|---:|---:|---:|---:|---:|---:|
| free | 1 tick | 3.232e-07 | 3.645e-07 | 3.285e-07 | 1.344e-06 | 1.985e-06 | 2.898e-06 |
| free | 1 s | 6.921e-05 | 9.112e-05 | 4.059e-05 | 0.0003667 | 0.0003364 | 0.0004374 |
| free | 10 s | 0.0001659 | 0.0001486 | 0.0002167 | 0.0005482 | 0.001226 | 0.001222 |
| free | 100 s | 0.001114 | 0.001305 | 0.001315 | 0.0005891 | 0.01076 | 0.009736 |
| anchored | 1 tick | 3.232e-07 | 3.645e-07 | 3.285e-07 | 1.344e-06 | 1.985e-06 | 2.898e-06 |
| anchored | 1 s | 6.921e-05 | 9.112e-05 | 4.059e-05 | 0.0003667 | 0.0003364 | 0.0004374 |
| anchored | 10 s | 7.16e-05 | 9.033e-05 | 3.979e-05 | 0.0003293 | 0.0003792 | 0.000671 |
| anchored | 100 s | 6.885e-05 | 8.839e-05 | 4.055e-05 | 0.0003374 | 0.0003803 | 0.0004384 |

### Uncorrected repeated geometric products

Separate 1,024-lane tests repeatedly compose a spinor by the geometric product and rotate a unit vector by the sandwich. Errors use the two active components against the analytic FP64 phase. The norm is a rotor norm for composition and a vector norm for the sandwich. Small norm drift can hide substantial phase error. The wedge and inner product have no time evolution of their own.

| Operation | Time | Active-component RMS | Worst norm deviation |
|---|---:|---:|---:|
| Geometric | 1 tick | 0.0001701 | 0.0004023 |
| Geometric | 1 s | 0.007903 | 0.01829 |
| Geometric | 10 s | 0.01997 | 0.02045 |
| Geometric | 100 s | 0.1593 | 0.02008 |
| Sandwich | 1 tick | 0.0002711 | 0.0006226 |
| Sandwich | 1 s | 0.00824 | 0.01868 |
| Sandwich | 10 s | 0.03426 | 0.02044 |
| Sandwich | 100 s | 0.3154 | 0.0207 |

## Verification

25/25 tests passed in each of the development and release builds, bypassing the verdict cache. The suite checks all 64 basis products, rotation direction, long-run FP64 state, training generalization, contact mechanics and all 24 simulation links. The native UI check exercised N, anchor toggling, body selection, pause, retrain and Escape. The nine-second comparison and ten-second legacy regression films decoded completely. [Reproduction steps](../README.md#neural-lab).
