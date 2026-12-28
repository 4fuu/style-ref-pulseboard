# Pulseboard style reference

Each widget pairs a readable number with a shape that explains it. The water level moves with the litre count, the CPU dial lights one segment at a time, and the pull request draws a branch before it merges. Pause a widget and the picture should still make sense.

![Grid and five close-ups](examples/media/preview.png)

## Make the grid disappear

The [stage](src/styles.css) uses a near-black background (`#050506`) with a faint grain layer. Leave the cards transparent. A border appears only on hover or keyboard focus. The landscape layout uses three columns on a 1600 × 1200 canvas. Portrait uses two columns on a 1000 × 1720 canvas.

Most widgets draw into a 440 × 232 SVG viewBox. Keep text and graphics in the same coordinate system so they scale together in a close-up. Use Inter with tabular figures for changing values and JetBrains Mono for build times and commit IDs. Give the unit less weight than the reading.

## Use colour to explain the measurement

| Example | Treatment |
| --- | --- |
| [CPU and RAM](src/widgets/Gauge.tsx) | Split the CPU dial into 60 rounded marks. Run the warm gradient along the lit marks only. Use a continuous mint arc for memory so the two dials differ in shape as well as colour. |
| [Water](src/widgets/Water.tsx) | Clip two offset curves to one capsule. End the cyan gradient at the moving front, and darken the ruler where the water covers it. |
| [Pull request](src/widgets/PrFlow.tsx) | Keep the main line visible. Draw the violet branch by path length, reveal each node as the tip passes it, then replace the last ring with a check. |
| [Build](src/widgets/Build.tsx) | Keep the diagonal stripes fixed. Move the fill underneath them and change the whole bar from amber to green on completion. |

## Time the cuts

The [tour](src/App.tsx) cuts from the grid to contributions at 1.60 s, water at 3.33 s, CPU at 5.13 s, the pull request at 6.40 s and the build at 8.00 s. At 10 s it returns to the interactive grid. Manual navigation uses a short entrance animation instead.

Use the [shared clock](src/lib/clock.ts) for values and geometry that must agree. Reserve CSS keyframes for secondary motion such as bubbles. The pause control stops both the clock and the widget keyframes.
