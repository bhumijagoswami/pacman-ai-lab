import test from "node:test";
import assert from "node:assert/strict";
import { bfs } from "../src/ai/bfs.js";
import { neighbors, same } from "../src/maze.js";
test("BFS finds a valid shortest corridor path", () => {
  const result = bfs({ x: 1, y: 3 }, { x: 19, y: 3 });
  assert.equal(result.path.length, 19);
  result.path
    .slice(1)
    .forEach((p, i) =>
      assert.ok(neighbors(result.path[i]).some((n) => same(n, p))),
    );
});
test("A* matches BFS distance and explores fewer nodes on a matched trip", async () => {
  const { astar } = await import("../src/ai/astar.js");
  const a = { x: 1, y: 3 },
    b = { x: 19, y: 3 };
  const fast = astar(a, b),
    blind = bfs(a, b);
  assert.equal(fast.path.length, blind.path.length);
  assert.ok(fast.nodes < blind.nodes);
});
test("binary heap orders f scores", async () => {
  const { MinHeap } = await import("../src/ai/astar.js");
  const heap = new MinHeap();
  [4, 1, 8, 3, 2].forEach((f) => heap.push({ f, h: 0 }));
  assert.deepEqual(
    Array.from({ length: 5 }, () => heap.pop().f),
    [1, 2, 3, 4, 8],
  );
});
test("alpha-beta preserves minimax value while saving work", async () => {
  const { minimax } = await import("../src/ai/minimax.js");
  const state = { pac: { pos: { x: 8, y: 3 } }, pellets: new Map() };
  const ghost = { pos: { x: 5, y: 3 }, dir: "right", allowReverse: false };
  const pruned = minimax(state, ghost, 6, true),
    plain = minimax(state, ghost, 6, false);
  assert.equal(pruned.debug.score, plain.debug.score);
  assert.equal(pruned.dir, plain.dir);
  assert.ok(pruned.debug.nodes < plain.debug.nodes);
  assert.equal(pruned.dir, "right");
});
test("fuzzy near retreats, far chases, power overrides aggression", async () => {
  const { infer } = await import("../src/ai/fuzzy.js");
  assert.ok(infer(2).aggression < 0.5);
  assert.ok(infer(30).aggression > 0.5);
  assert.equal(infer(30, 1).aggression, 0.02);
  for (let d = 0; d <= 40; d++) assert.ok(Number.isFinite(infer(d).aggression));
});
