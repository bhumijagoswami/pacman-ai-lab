# Pac-Man AI Lab — report map

A fully observable, discrete grid environment with deterministic tick-based transitions. The human or auto-pilot controls Pac-Man; four independent agents control the ghosts. Rendering and input are separate from pure AI functions. No backend is required.

| Syllabus topic                   | Implementation                               | What to demonstrate                                                                        |
| -------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Agents and environments          | `src/game.js`, `src/ghost.js`, `src/maze.js` | State, legal actions, score, terminal conditions, four agent policies                      |
| Blind search                     | `src/ai/bfs.js`                              | FIFO frontier, visited set, shortest unit-cost route, explored tiles                       |
| Heuristic search                 | `src/ai/astar.js`                            | Binary min-heap; f = g + Manhattan h; tie-break on smaller h; four-tile ambush target      |
| Adversarial search / game theory | `src/ai/minimax.js`                          | Ghost MIN, Pac-Man MAX, depth 2–8 plies, alpha-beta bounds, root scores and two-level tree |
| Fuzzy sets, rules and inference  | `src/ai/fuzzy.js`                            | Near/medium/far triangular memberships, power override, weighted singleton output          |
| Explainable AI                   | `src/ui/render.js`, `src/ui/panel.js`        | Per-agent paths, expanded nodes, targets, live averages, tree and membership plots         |
| Autonomous agents                | `src/ai/autopilot.js`                        | Nearest pellet by maze distance, A* with a four-tile ghost danger cost                     |

## Search and comparison

BFS is O(V + E) time and O(V) space. A* uses a binary heap, with O((V + E) log V) worst-case time on this grid. Manhattan distance is admissible and consistent for four-direction movement with edge costs at least one. Pinky's projected target is snapped to the closest walkable tile when it falls inside a wall or outside the maze.

The search-efficiency chart runs BFS and A* from the **same** current Blinky tile to the **same** Pac-Man tile with unrestricted first moves. Paths have equal shortest length. A* often expands fewer nodes, but no strict reduction is guaranteed for every trip (including start = goal). Per-ghost live statistics reflect actual, differently targeted decisions. Live averages cover the last 30 decisions; end-game averages cover the entire run, including scatter, frightened and return-home navigation.

## Minimax utility and pruning

Utility is from Pac-Man's perspective: `Manhattan(Pac-Man, Inky) + 0.4 * pelletProximityBonus`, or `-10000` on capture. The bonus is 1 on a pellet, 0.5 adjacent to one, and 0 otherwise. The roadmap's negative-distance expression contradicts its specified MAX-survival / MIN-pursuit objectives; this sign is corrected so Pac-Man prefers distance and Inky prefers capture.

The local model alternates an Inky move and a Pac-Man move, ignoring other ghosts and future mode changes. Pellet proximity is a leaf heuristic using the current pellet map; it does not simulate pellet consumption. Each root candidate uses an independent alpha-beta window so the displayed root scores are exact. When Show AI is on, a second unpruned search measures the actual number of visited nodes saved. Counts exclude the synthetic root. Grey × nodes denote branches skipped within the displayed two levels; many cutoffs occur deeper and therefore appear only in the cutoff count. During scatter Inky uses A* to its corner; its minimax tree appears in chase mode.

## Fuzzy model

Distance domain: 0–40 Manhattan tiles. Near triangle: (0,0,10); medium: (4,12,22); far: (14,40,40). End triangles have shoulder peaks. Singleton consequents are 0.12, 0.55, and 0.95. Power suppresses those rules and fires a 0.02 retreat rule. Aggression is the strength-weighted average (zero-order Sugeno inference). Above 0.5 Clyde pursues with A*; otherwise it retreats to its corner. Global scatter/frightened/eaten modes take precedence. The panel displays current input memberships even while these overrides apply.

## Timing and rules

The simulation advances every 160 ms; requestAnimationFrame interpolates entities between tiles. Ghosts skip every fifth ordinary movement tick; frightened ghosts move every other tick. Scatter lasts 7 seconds, chase 20 seconds; the cycle pauses during 8-second frightened intervals. Mode changes permit reversal, as do dead ends (to avoid a stuck agent). Eaten ghosts use unrestricted BFS home. Collisions include crossing edges. A lost life resets positions and grants two seconds of collision grace. Pausing, tab hiding, and slow motion affect simulation time, not just drawing.

## Acceptance and verification

`npm test` checks maze connectivity, pellet/win logic, lives/lose, frightened behavior, mode timing, return-home routing, complete no-ghost auto-pilot clearance, shortest paths, heap ordering, pruning equivalence, and fuzzy outputs. `npm run test:browser` covers browser controls, responsive bounds and frame cadence. Frame rates depend on device, browser, display refresh, and depth; the live FPS readout permits projector-machine verification. Wall rendering is cached; DOM statistics update at roughly 5 Hz rather than every frame.
