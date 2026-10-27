import { key, neighbors, same } from "../maze.js";
import { manhattan, directionTo } from "./common.js";
import { astar } from "./astar.js";
export function autopilot(state) {
  const threats = state.ghosts.filter(
    (g) => g.enabled && g.mode !== "frightened" && g.mode !== "eaten",
  );
  // BFS discovers the nearest pellet by maze distance (not through-wall distance).
  const queue = [state.pac.pos],
    seen = new Set([key(state.pac.pos)]);
  let target;
  for (const p of queue) {
    if (state.pellets.has(key(p))) {
      target = p;
      break;
    }
    for (const n of neighbors(p))
      if (!seen.has(key(n))) {
        seen.add(key(n));
        queue.push(n);
      }
  }
  if (!target) return state.pac.dir;
  // Add a steep risk cost inside a four-tile radius. A* remains admissible:
  // every edge still costs at least one. Prefer a safe first move when possible.
  const danger = (p) =>
    threats.reduce(
      (sum, g) => sum + Math.max(0, 5 - manhattan(p, g.pos)) ** 2 * 12,
      0,
    );
  const moves = neighbors(state.pac.pos),
    safe = moves.filter((p) => threats.every((g) => manhattan(p, g.pos) > 1));
  const path = astar(
    state.pac.pos,
    target,
    safe.length ? safe : moves,
    (p) => 1 + danger(p),
  ).path;
  const next = path[1];
  if (next) return directionTo(state.pac.pos, next);
  return moves.sort((a, b) => danger(a) - danger(b))[0]?.dir || state.pac.dir;
}
