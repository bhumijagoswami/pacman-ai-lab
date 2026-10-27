import { neighbors, OPPOSITE, key, same, tiles } from "../maze.js";
export const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export function legalMoves(ghost) {
  const all = neighbors(ghost.pos);
  const forward = all.filter((n) => n.dir !== OPPOSITE[ghost.dir]);
  // A cul-de-sac is the sole exception: reversing prevents a permanently stuck agent.
  return ghost.allowReverse || !forward.length ? all : forward;
}
export function nearestTile(target) {
  return tiles.reduce(
    (best, p) => (manhattan(p, target) < manhattan(best, target) ? p : best),
    tiles[0],
  );
}
export function reconstruct(parent, end) {
  const path = [];
  let p = end;
  while (p) {
    path.push({ x: p.x, y: p.y });
    p = parent.get(key(p));
  }
  return path.reverse();
}
export const directionTo = (from, to) =>
  neighbors(from).find((n) => same(n, to))?.dir;
export function targetFor(state, ghost, chaseTarget = state.pac.pos) {
  return ghost.mode === "eaten"
    ? state.base
    : ghost.mode === "scatter"
      ? ghost.corner
      : chaseTarget;
}
export function flee(state, ghost) {
  const moves = legalMoves(ghost).sort(
    (a, b) => manhattan(b, state.pac.pos) - manhattan(a, state.pac.pos),
  );
  return {
    dir: moves[0]?.dir,
    debug: {
      path: [ghost.pos, moves[0]].filter(Boolean),
      explored: [],
      nodes: 0,
      target: moves[0],
      note: "Fleeing powered Pac-Man",
    },
  };
}
export const randomBrain = {
  name: "Random walk",
  decide(state, ghost) {
    const moves = legalMoves(ghost),
      next = moves[Math.floor(Math.random() * moves.length)];
    return {
      dir: next?.dir,
      debug: { nodes: 0, path: next ? [ghost.pos, next] : [], explored: [] },
    };
  },
};
