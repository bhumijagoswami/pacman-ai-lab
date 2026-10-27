import { manhattan, legalMoves, directionTo } from "./common.js";
import { astar } from "./astar.js";
// Triangular memberships, with shoulder triangles at the two domain edges.
export function triangle(x, a, b, c) {
  if (x === b) return 1;
  if (x <= a || x >= c) return 0;
  return x < b ? (x - a) / (b - a) : (c - x) / (c - b);
}
export function infer(distance, power = 0) {
  const d = Math.min(40, Math.max(0, distance));
  const memberships = {
    near: triangle(d, 0, 0, 10),
    medium: triangle(d, 4, 12, 22),
    far: triangle(d, 14, 40, 40),
  };
  const rules = [
    {
      label: "Near → retreat",
      strength: memberships.near * (1 - power),
      output: 0.12,
    },
    {
      label: "Medium → cautious chase",
      strength: memberships.medium * (1 - power),
      output: 0.55,
    },
    {
      label: "Far → pursue",
      strength: memberships.far * (1 - power),
      output: 0.95,
    },
    { label: "Power active → retreat", strength: power, output: 0.02 },
  ];
  // Zero-order Sugeno inference: weighted average of singleton consequents.
  const weight = rules.reduce((s, r) => s + r.strength, 0);
  const aggression = weight
    ? rules.reduce((s, r) => s + r.strength * r.output, 0) / weight
    : 0;
  return { distance: d, power, memberships, rules, aggression };
}
export const fuzzyBrain = {
  name: "Fuzzy inference",
  decide(state, ghost) {
    const fuzzy = infer(
      manhattan(ghost.pos, state.pac.pos),
      state.frightened > 0 ? 1 : 0,
    );
    const target =
      ghost.mode === "scatter" || fuzzy.aggression <= 0.5
        ? ghost.corner
        : state.pac.pos;
    const debug = { ...astar(ghost.pos, target, legalMoves(ghost)), fuzzy };
    return {
      dir: debug.path[1] && directionTo(ghost.pos, debug.path[1]),
      debug,
    };
  },
};
