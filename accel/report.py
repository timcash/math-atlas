"""Regenerate the report for the recorded M3 Pro snapshot from its CSVs. Interpretive text describes this run only. No profiling privileges needed."""
import csv, statistics
from pathlib import Path
root=Path('bench')
def rows(name):
    with (root/name).open() as f:return list(csv.reader(f))
t={(r[0],int(r[1]),r[2]):list(map(float,r[3:])) for r in rows('throughput.csv')[1:]}
e={(r[1],int(r[2]),int(r[3])):float(r[4]) for r in rows('times.csv') if r[0]=='accuracy'}
plan=rows('plan.csv')[1:]
def trace(name):
    return [int(r[1])/1000 for r in rows(name)[1:] if 'Prediction' in r[2]]
events=trace('events.csv')
live=trace('live-events.csv')
assert len(e)==60 and len(t)==96
assert len(events)==667 and len(live)==961
assert len(plan)==132 and sum(r[3]=='ANE' for r in plan)==130
assert all(v[5]==0 for (_,_,backend),v in t.items() if backend!='coreml')
assert all((v[5]>0)==(k!='step' or n!=1024) for (k,n,dev),v in t.items() if dev=='coreml')
md=[f"""# Math Atlas · M3 Pro measurements

Apple M3 Pro · macOS 26.4.1 · Xcode 26.6 · Blood 0.0.23 release

At 32,768 items the Neural Engine beat the single-thread Blood FP64 reference on the wedge and rotor sandwich in this sweep. Metal was faster on both. The analytic oscillator was faster on the CPU than the learned approximation on Core ML at every tested size. At 4,096 bodies the ANE ran the learned model 3.67× as fast as the same MLP evaluated by Blood in FP64.

## Hardware evidence

- [Layer placement](plan.csv) records all {len(plan)} layers exposed by MLComputePlan. It preferred the ANE for 130. The two CPU layers belong to the 1,024-body learned model. The compiled plan exposes only the two convolutions for each MLP. The supported column lists capabilities. Our configuration excludes GPU execution for every Core ML prediction.
- [Instruments hardware intervals](events.csv) show {len(events)} ANE predictions, median {statistics.median(events):.2f} µs on-device. In the separate trace run each model made one validation prediction, 12 warmups and 10 measured predictions. 29 × 23 = 667. The 30th model used the CPU.
- [Installed app trace](live-events.csv) shows {len(live)} ANE predictions, median {statistics.median(live):.2f} µs. The signed app ran its own live update loop headlessly for one warmup plus 960 learned steps. This confirms execution independently of the placement predictions.
- [Power samples](power.csv) and [timestamped benchmark calls](times.csv) show nonzero ANE power in all 29 ANE cases and zero in the CPU fallback, Blood and Metal controls. At 4,096 bodies the learned path averaged 1,576.6 mW on the ANE rail. The largest mean was 2,411.2 mW on the 32,768-item sandwich.

## Timing and energy

The cells show **µs per batch / million items per second / estimated nJ per item**. An item is one product, sandwich or trajectory step. The Core ML column uses CPU + Neural Engine allowed. The starred entry ran on the CPU. The first CPU column for dynamics is the exact analytic update. The final column runs the same trained MLP as the accelerators.

| Operation | Batch | Blood FP64 | Metal FP32 | Core ML FP16 weights | ANE mW | Blood MLP FP64 |
|---|---:|---:|---:|---:|---:|---:|"""]
def cell(v):return f'{v[0]:.2f} / {v[1]:.2f} / {v[6]:.2f}'
names={'gp':'Geometric','wedge':'Wedge','dot':'Inner','sandwich':'Sandwich','step':'Dynamics'}
for k,n,dev in t:
    if dev!='blood':continue
    cpu,gpu,ml=[t[k,n,j] for j in ('blood','metal','coreml')]
    star=' †' if ml[5]==0 else ''
    mlp=cell(t[k,n,'blood_mlp']) if k=='step' else '—'
    md.append(f'| {names[k]} | {n:,} | {cell(cpu)} | {cell(gpu)} | {cell(ml)}{star} | {ml[5]:.1f} | {mlp} |')
md.append("""
† CPU fallback. Each path ran in its own serial window for at least 0.9 s after warmup. Times include synchronous completion, host overhead and the residual update. Metal also includes copies to and from shared Metal buffers. Core ML wraps Blood input and output arrays directly and verifies the returned output address. Driver-internal copies are unmeasured. The active model remains loaded across calls. The CPU results use a single Blood thread, including compiler optimizations. These are warm latency measurements on this Mac, not theoretical chip limits.

Power is the average of complete interior samples from powermetrics at approximately 100 ms intervals. The sampler collects only CPU, GPU and ANE rails. The energy estimate multiplies average active rail power by latency per item. This includes other system activity on the same rail, excludes other rails and is not incremental whole-system energy. See [all 96 timings, power windows and rail means](throughput.csv). For the fallback row the rail is CPU.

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
|---|---:|---:|---:|""")
for k,n,dev in t:
    if dev=='blood': md.append(f'| {names[k]} | {n:,} | {e[k,n,1]:.4g} | {e[k,n,2]:.4g} |')
md.append("""
### Dynamics at 480 Hz

The reference is a unit mass with a unit isotropic spring and a torque-free spherical rotor spinning at 1.5 rad/s in the e₁₂ plane. Blood evolves position, momentum and the four even rotor coefficients by the closed-form oscillator and rotor updates. Each learned step uses the current state, a sign-split ReLU hidden layer and a trained linear readout of the finite-difference rate, then adds the scaled residual on the CPU in FP32. Six zero lanes pad the 10 inputs to 16. This model covers the stated spring and spin, with no contact training.

Blood trained the readout on 38,400 exact state pairs over 240 updates. [Training loss](training.csv) measures rate MSE and fell from 0.250946 to 3.06 × 10⁻⁹. The app retrains this deterministic fit and verifies all 512 FP32 readout weights against the packaged export before running its compiled FP16 version. Changing the model requires a fresh export.

All 4,096 held-out trajectories run for 48,000 ticks. The anchor replaces the predicted state with the exact CPU state every second. The table samples just **before** correction. No extra rotor renormalization is applied. Energy is ½(‖x‖² + ‖p‖²), excluding the constant spin energy. Linear momentum changes under the spring force, so its error is measured against the reference. Orbital angular momentum x ∧ p is conserved. Norm, energy and angular momentum columns give maximum absolute deviations across bodies. RMS values are per component.

| Mode | Time | State RMS | Position RMS | Momentum RMS | Rotor norm | Energy | Angular momentum |
|---|---:|---:|---:|---:|---:|---:|---:|""")
def stamp(t):return '1 tick' if t=='1' else f'{int(t)//480} s'
for r in rows('drift.csv'):
    if r[0] in ['free','anchored']:md.append('| '+r[0]+' | '+stamp(r[1])+' | '+' | '.join(f'{float(j):.4g}' for j in r[3:])+' |')
md.append("""
### Uncorrected repeated geometric products

Separate 1,024-lane tests repeatedly compose a spinor by the geometric product and rotate a unit vector by the sandwich. Errors use the two active components against the analytic FP64 phase. The norm is a rotor norm for composition and a vector norm for the sandwich. Small norm drift can hide substantial phase error. The wedge and inner product have no time evolution of their own.

| Operation | Time | Active-component RMS | Worst norm deviation |
|---|---:|---:|---:|""")
for r in rows('drift.csv'):
    if r[0] in ['gp','sandwich']:md.append(f'| {names[r[0]]} | {stamp(r[1])} | {float(r[3]):.4g} | {float(r[6]):.4g} |')
md.append("""
## Verification

25/25 tests passed in each of the development and release builds, bypassing the verdict cache. The suite checks all 64 basis products, rotation direction, long-run FP64 state, training generalization, contact mechanics and all 24 simulation links. The native UI check exercised N, anchor toggling, body selection, pause, retrain and Escape. The nine-second comparison and ten-second legacy regression films decoded completely. [Reproduction steps](../README.md#neural-lab).
""")
(root/'REPORT.md').write_text('\n'.join(md))
