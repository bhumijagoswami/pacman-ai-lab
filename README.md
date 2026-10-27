# Pac-Man / AI Lab

A static Canvas game and algorithm visualizer: BFS Blinky, A* Pinky, alpha-beta Inky, and fuzzy Clyde. Vite + vanilla JavaScript; no backend or game engine.

## Run

Use Node.js 22 LTS (Node 20.19+ also supported).

```sh
npm install
npm run dev
```

Open the URL printed by Vite. `npm run build` creates `dist/`; `npm run preview` serves the production build locally. `npm test` runs the engine and algorithm tests.

## Controls

- Arrow keys / WASD: queue a turn. Space: pause/resume. Start game begins a run.
- Play / Auto-pilot: switch control during a run. Touch arrows are available on small screens.
- Ghost switches: enable/disable opponents independently.
- Show AI: toggle maze explanations and the extra unpruned minimax comparison.
- Path / Nodes / Target: toggle each ghost's overlays.
- Search depth: 2–8 plies; applies to Inky's chase decisions.
- Speed: 1×, 0.5×, or 0.25×. Restart preserves the current settings.

Eat every pellet to win. You have three lives. Power pellets make ghosts edible for eight simulation seconds. Auto-pilot avoids nearby threats using a risk cost; it is a demonstrator, not an unbeatable player. The final screen reports score, survival time, pellets, catches, and average node counts.

## Browser checks

```sh
npx playwright install chromium
npm run test:browser
```

To use installed Chrome instead: `PLAYWRIGHT_CHROME=1 npm run test:browser`.

## Deploy

The relative Vite base supports GitHub Pages subpaths. Push to a GitHub repository's `main` branch, select **Settings → Pages → Source → GitHub Actions**, then add the repository Actions variable `ENABLE_PAGES=true`. The included workflow tests, builds and deploys `dist/` when that variable is enabled; otherwise it only tests and builds. Alternatively upload `dist/` to any static host. The source repository is https://github.com/bhumijagoswami/pacman-ai-lab. No public deployment has been performed. GitHub Pages availability for a private repository depends on your GitHub plan.

See [REPORT_MAP.md](REPORT_MAP.md) for syllabus mapping, math, model limits, and the minimax sign correction. Optional sounds and tunnel wrapping are omitted. Fonts use an optional Google Fonts stylesheet with system fallbacks.
