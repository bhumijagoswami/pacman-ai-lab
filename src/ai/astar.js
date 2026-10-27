import { key, same, neighbors, step } from "../maze.js";
import {
  manhattan,
  reconstruct,
  directionTo,
  legalMoves,
  targetFor,
  nearestTile,
} from "./common.js";
export class MinHeap {
  data = [];
  less(a, b) {
    return a.f < b.f || (a.f === b.f && a.h < b.h);
  }
  push(value) {
    const a = this.data;
    a.push(value);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.less(a[i], a[p])) break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop() {
    const a = this.data,
      top = a[0],
      last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      while (true) {
        let c = i * 2 + 1;
        if (c >= a.length) break;
        if (c + 1 < a.length && this.less(a[c + 1], a[c])) c++;
        if (!this.less(a[c], a[i])) break;
        [a[c], a[i]] = [a[i], a[c]];
        i = c;
      }
    }
    return top;
  }
  get size() {
    return this.data.length;
  }
}
export function astar(start, target, firstMoves = null, cost = () => 1) {
  const open = new MinHeap(),
    scores = new Map([[key(start), 0]]),
    parent = new Map([[key(start), null]]),
    closed = new Set(),
    explored = [];
  open.push({
    p: start,
    g: 0,
    h: manhattan(start, target),
    f: manhattan(start, target),
  });
  while (open.size) {
    const { p, g } = open.pop(),
      k = key(p);
    if (closed.has(k)) continue;
    closed.add(k);
    explored.push(p);
    if (same(p, target))
      return {
        path: reconstruct(parent, p),
        explored,
        nodes: explored.length,
        target,
        cost: g,
      };
    for (const n of same(p, start) && firstMoves ? firstMoves : neighbors(p)) {
      const ng = g + cost(n),
        nk = key(n);
      if (closed.has(nk) || ng >= (scores.get(nk) ?? Infinity)) continue;
      // f(n)=g(n)+h(n). Manhattan is admissible with four-way moves and costs >=1.
      scores.set(nk, ng);
      parent.set(nk, p);
      const h = manhattan(n, target);
      open.push({ p: n, g: ng, h, f: ng + h });
    }
  }
  return { path: [], explored, nodes: explored.length, target, cost: Infinity };
}
export const astarBrain = {
  name: "A* ambush",
  decide(state, ghost) {
    let ahead = { ...state.pac.pos };
    for (let i = 0; i < 4; i++) ahead = step(ahead, state.pac.dir);
    const target = targetFor(state, ghost, nearestTile(ahead)),
      debug = astar(ghost.pos, target, legalMoves(ghost));
    return {
      dir: debug.path[1] && directionTo(ghost.pos, debug.path[1]),
      debug,
    };
  },
};
