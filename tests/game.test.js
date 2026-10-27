import test from "node:test";
import assert from "node:assert/strict";
import { MAZE, tiles, neighbors, key, PAC_START } from "../src/maze.js";
import { createGame, tick } from "../src/game.js";
test("maze is 21×21 and all floor tiles are reachable", () => {
  assert.equal(MAZE.length, 21);
  assert.ok(MAZE.every((r) => r.length === 21));
  const seen = new Set([key(PAC_START)]),
    queue = [PAC_START];
  for (const p of queue)
    for (const n of neighbors(p))
      if (!seen.has(key(n))) {
        seen.add(key(n));
        queue.push(n);
      }
  assert.equal(seen.size, tiles.length);
});
test("queued movement eats pellets and wins", () => {
  const g = createGame();
  g.status = "running";
  g.pellets = new Map([["9,17", "."]]);
  tick(g);
  assert.equal(g.score, 10);
  assert.equal(g.status, "won");
});
test("collision costs one life and resets with grace time", async () => {
  const { collide } = await import("../src/game.js");
  const g = createGame();
  g.status = "running";
  assert.equal(collide(g, g.ghosts[0]), true);
  assert.equal(g.lives, 2);
  collide(g, g.ghosts[0]);
  assert.equal(g.lives, 2);
});
test("frightened ghosts are edible and final life loses", async () => {
  const { collide } = await import("../src/game.js");
  const g = createGame();
  g.ghosts[0].mode = "frightened";
  collide(g, g.ghosts[0]);
  assert.equal(g.score, 200);
  assert.equal(g.ghosts[0].mode, "eaten");
  g.lives = 1;
  collide(g, g.ghosts[1]);
  assert.equal(g.status, "lost");
});
test("power pellet starts eight seconds of frightened mode", () => {
  const g = createGame();
  g.status = "running";
  g.pellets.set("9,17", "o");
  tick(g);
  assert.equal(g.frightened, 8);
  assert.ok(g.ghosts.every((ghost) => ghost.mode === "frightened"));
});
test("auto-pilot clears the entire maze without ghosts", () => {
  const g = createGame();
  g.status = "running";
  g.autopilot = true;
  g.ghosts.forEach((ghost) => (ghost.enabled = false));
  for (let i = 0; i < 2500 && g.status === "running"; i++) tick(g);
  assert.equal(g.status, "won");
  assert.equal(g.pellets.size, 0);
});
test("scatter and chase timers cycle", () => {
  const g = createGame();
  g.status = "running";
  g.ghosts.forEach((ghost) => (ghost.enabled = false));
  for (let i = 0; i < 44; i++) tick(g);
  assert.equal(g.mode, "chase");
  for (let i = 0; i < 125; i++) tick(g);
  assert.equal(g.mode, "scatter");
});
test("eaten ghost returns to base", () => {
  const g = createGame();
  g.status = "running";
  g.invulnerable = 100;
  g.ghosts.forEach((ghost) => (ghost.enabled = false));
  const ghost = g.ghosts[0];
  ghost.enabled = true;
  ghost.mode = "eaten";
  ghost.pos = { x: 1, y: 1 };
  let returned = false;
  for (let i = 0; i < 150; i++) {
    tick(g);
    if (ghost.mode !== "eaten") {
      returned = true;
      break;
    }
  }
  assert.ok(returned);
});
