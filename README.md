# Pulseboard

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](LICENSE)

An interactive gallery of 13 animated SVG widgets. Watch a ten-second tour, then pick a card to see how its motion works up close. CPU and memory share a card, so the grid holds twelve cards. All readings are simulated in the browser.

**[Try Pulseboard](https://4fuu.github.io/style-ref-pulseboard/)** · [Skip to the grid](https://4fuu.github.io/style-ref-pulseboard/#/grid)

<p align="center">
  <a href="examples/media/demo.mp4"><img src="examples/media/demo.gif" width="600" alt="The dashboard cuts to a contribution grid, a filling water tank, a CPU dial, a pull request and a completed build."></a>
</p>

<p align="center">
  <a href="examples/media/demo.mp4"><strong>Full demo (MP4)</strong></a> · 10 seconds · 1280 × 960 · 30 fps · <a href="examples/media/preview.png">Key frames</a>
</p>

## Explore the gallery

Click either dial to open it independently. In a close-up, use the left and right arrow keys to switch widgets, `Space` to pause and `Esc` to return to the grid. The controls are in Chinese and hide after a few seconds of inactivity.

| Mode | Shortcut | What happens |
| --- | --- | --- |
| Grid (网格) | `G` | Browse all twelve cards. Use the arrow keys to focus a card and `Enter` to open it. |
| Tour (导览) | `T` | Replay the opening sequence. The page starts on the grid if reduced motion is enabled. |
| Exhibition (展览) | `E` | Cycle through all thirteen widgets, spending 4.4 seconds on each. |

Each close-up has its own link, such as [water intake](https://4fuu.github.io/style-ref-pulseboard/#/w/water). See [STYLE.md](STYLE.md) for the timing, colour and layout choices and [src/widgets](src/widgets) for the React and TypeScript implementations.

## Run locally

Use Node.js 24 and pnpm 12.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL printed by Vite. `pnpm build` type-checks the project and generates a static site in `dist/`. Run `pnpm preview` to serve the build locally. [GitHub Actions](.github/workflows/pages.yml) publishes it to Pages on pushes to `main`.

## License

The original code and documentation use the [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE), `LicenseRef-MITNC-1.0`. Section 2 adds an exclusion to the standard MIT terms. Third-party marks and materials retain their own terms. [Inter](public/Inter-LICENSE.txt) and [JetBrains Mono](public/JetBrainsMono-LICENSE.txt) use the SIL Open Font License 1.1.
