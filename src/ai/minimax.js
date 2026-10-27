import { neighbors, key, same, OPPOSITE } from "../maze.js";
import { manhattan, legalMoves, directionTo } from "./common.js";
import { astar } from "./astar.js";
export function minimax(state, ghost, depth = 6, pruning = true) {
  let nodes = 0,
    cutoffs = 0;
  const tree = { label: "Inky · MIN", children: [] },
    rootScores = [];
  const moveCache = new Map();
  function moves(p) {
    const k = key(p);
    if (!moveCache.has(k)) moveCache.set(k, neighbors(p));
    return moveCache.get(k);
  }
  // Utility belongs to MAX (Pac-Man): distance and nearby food are good;
  // capture is very bad. MIN (Inky) therefore seeks smaller utility.
  // The roadmap's -distance would invert these stated player objectives.
  function evaluate(p, g) {
    if (same(p, g)) return -10000;
    const food = state.pellets.has(key(p))
      ? 1
      : moves(p).some((n) => state.pellets.has(key(n)))
        ? 0.5
        : 0;
    return manhattan(p, g) + food * 0.4;
  }
  function search(p, g, dir, remaining, maximizing, alpha, beta, preview) {
    nodes++;
    if (remaining === 0 || same(p, g)) return evaluate(p, g);
    let options = moves(maximizing ? p : g);
    if (!maximizing) {
      const forward = options.filter((n) => n.dir !== OPPOSITE[dir]);
      if (forward.length) options = forward;
    }
    let value = maximizing ? -Infinity : Infinity;
    for (let i = 0; i < options.length; i++) {
      const n = options[i],
        branch = preview ? { label: n.dir, children: [] } : null;
      if (branch) preview.children.push(branch);
      const score = search(
        maximizing ? n : p,
        maximizing ? g : n,
        maximizing ? dir : n.dir,
        remaining - 1,
        !maximizing,
        alpha,
        beta,
        null,
      );
      if (branch) branch.score = score;
      value = maximizing ? Math.max(value, score) : Math.min(value, score);
      if (maximizing) alpha = Math.max(alpha, value);
      else beta = Math.min(beta, value);
      // No descendant of this branch can change an ancestor's decision.
      if (pruning && beta <= alpha) {
        cutoffs++;
        if (preview)
          for (const skipped of options.slice(i + 1))
            preview.children.push({ label: skipped.dir, pruned: true });
        break;
      }
    }
    return Number.isFinite(value) ? value : evaluate(p, g);
  }
  let best = Infinity,
    dir,
    chosen;
  for (const n of legalMoves(ghost)) {
    const branch = { label: n.dir, children: [] };
    tree.children.push(branch);
    const cutoffsBefore = cutoffs;
    // Independent root windows keep every displayed root move score exact.
    const score = search(
      state.pac.pos,
      n,
      n.dir,
      depth - 1,
      true,
      -Infinity,
      Infinity,
      branch,
    );
    branch.score = score;
    branch.cutoffs = cutoffs - cutoffsBefore;
    rootScores.push({ dir: n.dir, score });
    if (score < best) {
      best = score;
      dir = n.dir;
      chosen = n;
    }
  }
  return {
    dir,
    debug: {
      nodes,
      cutoffs,
      tree,
      rootScores,
      score: best,
      path: chosen ? [ghost.pos, chosen] : [],
      explored: [],
      target: state.pac.pos,
      depth,
    },
  };
}
export const minimaxBrain = {
  name: "Minimax + αβ",
  decide(state, ghost) {
    if (ghost.mode === "scatter") {
      const debug = astar(ghost.pos, ghost.corner, legalMoves(ghost));
      debug.note = "Scatter: navigating to corner";
      return {
        dir: debug.path[1] && directionTo(ghost.pos, debug.path[1]),
        debug,
      };
    }
    const result = minimax(state, ghost, state.depth, true);
    if (state.showAI) {
      const plain = minimax(state, ghost, state.depth, false);
      result.debug.totalNodes = plain.debug.nodes;
      result.debug.pruned = plain.debug.nodes - result.debug.nodes;
    }
    return result;
  },
};
