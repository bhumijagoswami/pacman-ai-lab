# Project: Pac-Man, Ghosts With Different AI Brains

Static web game (no backend) for an AI course. The human plays Pac-Man. Each ghost hunts using a different AI technique. A debug overlay shows how each ghost "thinks" (search paths, explored nodes, minimax tree, fuzzy rules), so the game doubles as an algorithm visualizer.

## Rules for Codex

- Stack: Vite + vanilla JS (ES modules) + HTML Canvas. No frameworks, no game engines.
- Keep AI pure and separate from rendering: `/ai` has no DOM/canvas access.
- Fixed-timestep game loop (tick-based on a grid), rendering interpolated for smoothness.
- Work phase by phase; run and fix after each phase; do not skip ahead.
- Comment the algorithm math/logic (the report maps to it).
- Must run with `npm install && npm run dev` and build with `npm run build`.

## Structure

```
/src
  main.js            # loop, input, wiring
  game.js            # state, tick(), collisions, scoring, modes
  maze.js            # grid map, helpers (neighbors, walkable)
  /ai
    bfs.js           # Ghost 1
    astar.js         # Ghost 2
    minimax.js       # Ghost 3 (alpha-beta)
    fuzzy.js         # Ghost 4
    common.js        # heuristics, path utils
  /ui
    render.js        # maze, entities, overlays
    panel.js         # side panel: ghost stats, toggles
  style.css
index.html
```

## Phase 1: Maze and Pac-Man

- Grid maze (about 21x21, classic-style, `#` wall, `.` pellet, `o` power pellet, ` ` empty), defined as a string array in `maze.js`.
- Pac-Man moves tile-to-tile via arrow keys/WASD, with queued turns. Eats pellets, score, 3 lives, tunnel wrap optional.
- Win: all pellets eaten. Lose: lives = 0.

## Phase 2: Ghost framework

- Ghost class: `{id, color, pos, dir, mode, brain}`. Modes: `chase`, `scatter`, `frightened`, `eaten`.
- `brain.decide(gameState)` returns the next direction and a `debug` object (path, explored nodes, etc.).
- Ghosts never reverse direction unless the mode changes (classic rule).
- Mode timer: scatter 7s, chase 20s, repeating. Power pellet gives frightened for 8s (ghosts flee, edible, return to base when eaten).
- Start with all ghosts using a random-walk brain to test collisions and modes.

## Phase 3: Ghost 1, Blinky (red): BFS

- Shortest path to Pac-Man's current tile; take the first step.
- Debug: explored node set, final path, node count.

## Phase 4: Ghost 2, Pinky (pink): A*

- Target = the tile 4 steps ahead of Pac-Man's heading (ambush).
- Heuristic: Manhattan distance. Priority queue (binary heap).
- Debug: explored set, path, node count (should be visibly lower than BFS for the same trip).

## Phase 5: Ghost 3, Inky (cyan): Minimax with alpha-beta

- Adversarial model: ghost = MIN player (minimizes distance), Pac-Man = MAX player (maximizes survival/distance and pellets).
- Depth-limited (default 6 plies, slider 2-8), over the local game state (Pac-Man pos, this ghost pos).
- Eval: `-(manhattanDist) + pelletProximityBonus(Pac-Man)`; huge negative if caught.
- Track nodes visited with and without pruning (run both in debug mode once per decision, or estimate by a counter).
- Debug: root move scores, nodes expanded, nodes pruned.

## Phase 6: Ghost 4, Clyde (orange): Fuzzy logic

- Inputs: `distance` to Pac-Man (near/medium/far, triangular membership), `pacmanPower` (0/1).
- Output: `aggression` (low/medium/high, defuzzified by centroid or weighted average).
- Rules (example):
  - IF distance is far THEN aggression high
  - IF distance is near THEN aggression low (retreats to scatter corner, the classic Clyde)
  - IF distance is medium THEN aggression medium
- Aggression > 0.5 means chase via greedy/A* step, otherwise move toward the scatter corner.
- Debug: membership values, rules fired with strengths, final aggression.

## Phase 7: Debug overlay and side panel

- Toggle per ghost: show path (colored line), explored nodes (faded tiles), target tile marker.
- Side panel per ghost: name, algorithm, nodes explored per decision (live average), path length, mini bar chart comparing BFS vs A* explored counts.
- Minimax view: small tree preview (top 2 levels), with pruned branches greyed.
- Fuzzy view: three tiny membership graphs with a vertical line at the current distance, plus the fired rules.
- Global toggles: Show AI, Slow-mo (0.25x/0.5x/1x), Pause.

## Phase 8: Game modes

- **Play**: human controls Pac-Man.
- **Auto-pilot**: Pac-Man controlled by an AI (A* to the nearest pellet, avoids ghosts within 4 tiles), so the demo can run hands-free.
- **Ghost select**: enable or disable each ghost (so the examiner can face one algorithm at a time).
- Stats screen at game end: time survived, pellets eaten, per-ghost "catches" and average nodes explored.

## Phase 9: Polish and deploy

- Dark neon theme, smooth movement interpolation, simple sounds optional (off by default).
- Responsive canvas scale; projector-friendly fonts.
- `npm run build` outputs a static `dist/`; set the Vite `base` for GitHub Pages; short README (run, build, deploy, controls).
- `REPORT_MAP.md` mapping features to the syllabus:
  - Agents/environments: ghost and Pac-Man agents, game environment
  - Search (blind/heuristic): BFS, A*
  - Adversarial search/game theory: minimax, alpha-beta
  - Fuzzy sets/rules/inference: Clyde
  - Explainable AI: debug overlay showing why each ghost moved

## Acceptance checklist

- [x] Pac-Man plays smoothly; pellets, power pellets, lives, win/lose work
- [x] 4 ghosts run with the 4 distinct brains and visibly different behavior
- [x] BFS and A* paths drawn; A* explores fewer nodes (shown on the panel)
- [x] Minimax depth slider works; pruned vs total node counts are shown
- [x] Fuzzy panel shows memberships and rules updating live
- [x] Per-ghost toggles, slow-mo, and auto-pilot work
- [x] Holds 60 fps with all overlays on
- [x] `npm run build` succeeds

## Implementation notes

All nine phases implemented and validated. Browser verification measured approximately 60 FPS with every overlay enabled at minimax depth 8. Minimax utility uses positive distance to match Pac-Man MAX and ghost MIN; see REPORT_MAP.md. Optional sound and tunnel wrap are omitted. GitHub Pages workflow is supplied; publishing is opt-in via the ENABLE_PAGES repository variable.
