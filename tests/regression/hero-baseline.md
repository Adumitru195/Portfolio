# Hero sculpture pointer metric: baseline and thresholds

Measured 2026-12-09 with Edge (channel msedge, `--use-gl=angle --enable-unsafe-swiftshader`), Playwright 1.48.2,
viewport 1440x900, preview at `http://localhost:4199/Portfolio/`, clip `{x:800,y:200,w:500,h:500}`.

## What the metric is
`diff(x,y)` = mean absolute difference of the **red channel** over the 500x500 clip, in 0-255 units per pixel
(`sum|R1-R2| / pixels`). Frames: `rest` (a, pointer parked at (100,800), outside the canvas host which spans
x 691-1440, y 0-864), `moved` (b, after 15-step move to (1000,450) + 1.2 s), `after_leave` (c, after 10-step move
back + 2.5 s). `moved_vs_rest = diff(a,b)`, `after_leave_vs_rest = diff(a,c)`. a to c is about 4.0 s of wall time.

## Why the raw values are large (about 6.5 to 7 hover, 9 to 10.5 after leave)
The sculpture is **never still** unless reduced motion is on. `HeroSculptureScene.tsx` advances `uTime` by the frame dt
every frame (30 fps while the pointer is away); `WAVES` in `src/lib/sculpture.ts` have phase speeds 0.09-0.21 rad/s,
so the folds drift continuously (slow loop, tens of seconds). Time is not frozen or seeded in the test (it starts at
`restTime` = 8 s at mount and runs on). So `X_vs_rest` is dominated by idle drift, which grows with elapsed time between
the two frames. The pointer dent is a small perturbation (amplitude 0.2, sigma about 0.5 sheet units) on top.

## Measurements (N = 10-12 fresh pages each)
Idle drift, no pointer, same page, diff(frame at t=0, frame at t):

| elapsed t | mean | std | min | max |
|---|---|---|---|---|
| 1.42 s | 6.07 | 0.03 | 6.01 | 6.12 |
| 4.05 s | 9.83 | 0.07 | 9.64 | 9.87 |
| 6.16 s | 11.82 | 0.02 | 11.80 | 11.87 |
| 8.28 s | 13.27 | 0.04 | 13.23 | 13.36 |

Idle-vs-idle at exactly the script's a-to-c interval (about 4.02 s): mean 9.80, std 0.04, min 9.71, max 9.84 (n=10).
Pointer runs of the unmodified script (n=10): moved_vs_rest 6.48 (std 0.04), after_leave_vs_rest 8.76 (std 0.08).
After a longer settle (n=10): +2 s 9.81, +4 s 10.49 (idle drift keeps growing; it never "converges" to a number).
So raw readings such as 10.28 (after leave) and 6.83 (hover) are **normal idle drift**: they sit on the idle curve (idle 4.0 s = 9.8, 4.5 s about 10.3;
idle 1.4-1.7 s = 6.1-6.9). The slight spread between runs is elapsed-time jitter (the pointer run's mouse moves
add 0.3-0.4 s). They do not indicate a failure to return to rest. Absolute thresholds on them are meaningless.

Cross-page comparison at equal elapsed time is NOT usable (control vs control 0.04-5.3, mean 1.3): page-load phase differs.

### Matched control design (used by qa.mjs), 12 pairs
Control page runs the identical schedule but moves the mouse only outside the host (to (400,450)). Paired delta
(pointer run minus control run, same frame):

| frame | control mean/std | pointer mean/std | delta mean | delta std | delta min | delta max |
|---|---|---|---|---|---|---|
| moved (hover) | 6.602 / 0.066 | 6.843 / 0.043 | +0.241 | 0.057 | +0.135 | +0.312 |
| after_leave 2.5 s | 10.313 / 0.041 | 10.300 / 0.025 | -0.014 | 0.049 | -0.100 | +0.068 |
| after_leave 4.5 s | 12.095 / 0.058 | 12.072 / 0.026 | -0.023 | 0.055 | -0.149 | +0.045 |

Reduced motion (sculpture is a still, no pointer response): moved and after_leave vs rest are exactly 0.000 in 10/10 runs.

## Thresholds
| check | rule | basis |
|---|---|---|
| pointer responds | hover_delta >= 0.10 | min observed 0.135, mean 0.241; floor is mean - 2.5 std |
| returns to rest | abs(leave_delta) <= 0.20 | observed range -0.15..+0.07, std 0.05; 0.20 is about 4 std |
| reduced motion still | reducedDiff <= 0.01 | observed exactly 0.000 |

Caveat: the hover signal (+0.24) is only about 4-5 std above the noise, so the hover check is sensitive but not wide-margin;
the dent is subtle in this metric. A pointer-effect rule that ignores idle drift would mis-fire. Re-derive these numbers if
the shader dent, camera, clip, or GPU path (SwiftShader) changes.

## Implementation note (qa.mjs)
A single control/pointer pair is too noisy (hover delta 0.046 and 0.069 in two of three trial runs), so qa.mjs runs 3 interleaved
control/pointer pairs and checks the **mean** delta. Three full runs then passed: hover_delta_mean 0.263, 0.232, 0.225;
leave_delta_mean -0.023, -0.013, -0.025; reducedDiff 0.000.
