import { key, same, neighbors } from "../maze.js";
import { reconstruct, directionTo, legalMoves, targetFor } from "./common.js";
export function bfs(start, target, firstMoves = null) {
  const queue = [start],
    parent = new Map([[key(start), null]]),
    explored = [];
  // A FIFO frontier explores unit-cost edges in increasing distance order.
  for (let head = 0; head < queue.length; head++) {
    const p = queue[head];
    explored.push(p);
    if (same(p, target))
      return {
        path: reconstruct(parent, p),
        explored,
        nodes: explored.length,
        target,
      };
    for (const n of head === 0 && firstMoves ? firstMoves : neighbors(p))
      if (!parent.has(key(n))) {
        parent.set(key(n), p);
        queue.push(n);
      }
  }
  return { path: [], explored, nodes: explored.length, target };
}
export const bfsBrain = {
  name: "Breadth-first search",
  decide(state, ghost) {
    const debug = bfs(ghost.pos, targetFor(state, ghost), legalMoves(ghost));
    return {
      dir: debug.path[1] && directionTo(ghost.pos, debug.path[1]),
      debug,
    };
  },
};
