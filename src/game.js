import {
  PAC_START,
  BASE,
  same,
  makePellets,
  key,
  step,
  walkable,
} from "./maze.js";
import { createGhosts } from "./ghost.js";
import { autopilot } from "./ai/autopilot.js";
import { legalMoves, flee } from "./ai/common.js";
export const TICK_SECONDS = 0.16;
export function createGame() {
  const pellets = makePellets();
  return {
    pac: {
      pos: { ...PAC_START },
      prev: { ...PAC_START },
      dir: "left",
      queued: "left",
    },
    pellets,
    initialPellets: pellets.size,
    score: 0,
    lives: 3,
    elapsed: 0,
    status: "ready",
    ghosts: createGhosts(),
    base: BASE,
    ticks: 0,
    autopilot: false,
    depth: 6,
    showAI: true,
    frightened: 0,
    modeClock: 0,
    mode: "scatter",
    combo: 0,
    invulnerable: 0,
  };
}
export function movePac(game) {
  const p = game.pac;
  p.prev = { ...p.pos };
  if (walkable(step(p.pos, p.queued))) p.dir = p.queued;
  if (walkable(step(p.pos, p.dir))) p.pos = step(p.pos, p.dir);
  const pellet = game.pellets.get(key(p.pos));
  if (pellet) {
    game.pellets.delete(key(p.pos));
    game.score += pellet === "o" ? 50 : 10;
    if (pellet === "o") {
      game.frightened = 8;
      game.combo = 0;
    }
  }
}
export function resetPositions(game) {
  Object.assign(game.pac, {
    pos: { ...PAC_START },
    prev: { ...PAC_START },
    dir: "left",
    queued: "left",
  });
  for (const g of game.ghosts) {
    g.pos = { ...g.spawn };
    g.prev = { ...g.pos };
    g.dir = "up";
    g.mode = game.mode;
    g.allowReverse = true;
    g.debug = {};
  }
  game.frightened = 0;
  game.invulnerable = 2;
}
export function collide(game, ghost) {
  if (!ghost.enabled || ghost.mode === "eaten" || game.invulnerable > 0)
    return false;
  if (ghost.mode === "frightened") {
    ghost.mode = "eaten";
    ghost.allowReverse = true;
    game.score += 200 * 2 ** Math.min(game.combo++, 3);
    return false;
  }
  ghost.stats.catches++;
  game.lives--;
  if (game.lives <= 0) game.status = "lost";
  else resetPositions(game);
  return true;
}
export function tick(game) {
  if (game.status !== "running") return;
  game.elapsed += TICK_SECONDS;
  game.ticks++;
  game.invulnerable = Math.max(0, game.invulnerable - TICK_SECONDS);
  game.frightened = Math.max(0, game.frightened - TICK_SECONDS);
  if (!game.frightened) {
    game.modeClock += TICK_SECONDS;
    if (game.modeClock >= (game.mode === "scatter" ? 7 : 20)) {
      game.mode = game.mode === "scatter" ? "chase" : "scatter";
      game.modeClock = 0;
    }
  }
  if (game.autopilot) game.pac.queued = autopilot(game);
  movePac(game);
  for (const ghost of game.ghosts) {
    ghost.prev = { ...ghost.pos };
    if (!ghost.enabled) continue;
    const mode =
      ghost.mode === "eaten"
        ? "eaten"
        : game.frightened > 0
          ? "frightened"
          : game.mode;
    if (mode !== ghost.mode) {
      ghost.mode = mode;
      ghost.allowReverse = true;
    }
    if (same(game.pac.pos, ghost.pos) && collide(game, ghost)) return;
    // Pac-Man gets an occasional extra tile, making pursuit escapable.
    if (
      ghost.mode !== "eaten" &&
      game.ticks % (ghost.mode === "frightened" ? 2 : 5) === 0
    )
      continue;
    let decision;
    if (ghost.mode === "frightened") decision = flee(game, ghost);
    else if (ghost.mode === "eaten") {
      const queue = [{ p: ghost.pos, dir: null }],
        seen = new Set([key(ghost.pos)]);
      for (const item of queue) {
        if (same(item.p, BASE)) {
          decision = {
            dir: item.dir,
            debug: { nodes: seen.size, path: [], explored: [], target: BASE },
          };
          break;
        }
        for (const n of legalMoves({ pos: item.p, allowReverse: true }))
          if (!seen.has(key(n))) {
            seen.add(key(n));
            queue.push({ p: n, dir: item.dir || n.dir });
          }
      }
    } else decision = ghost.brain.decide(game, ghost);
    const movement =
      ghost.mode === "eaten" ? { ...ghost, allowReverse: true } : ghost;
    const next =
      legalMoves(movement).find((n) => n.dir === decision?.dir) ||
      legalMoves(movement)[0];
    if (next) {
      ghost.pos = { x: next.x, y: next.y };
      ghost.dir = next.dir;
    }
    ghost.allowReverse = false;
    ghost.debug = decision?.debug || {};
    ghost.stats.decisions++;
    ghost.stats.totalNodes += ghost.debug.nodes || 0;
    ghost.history.push(ghost.debug.nodes || 0);
    if (ghost.history.length > 30) ghost.history.shift();
    if (ghost.mode === "eaten" && same(ghost.pos, BASE)) {
      ghost.mode = game.frightened > 0 ? "frightened" : game.mode;
      ghost.allowReverse = true;
    }
    if (
      (same(game.pac.pos, ghost.pos) ||
        (same(game.pac.prev, ghost.pos) && same(game.pac.pos, ghost.prev))) &&
      collide(game, ghost)
    )
      return;
  }
  if (game.pellets.size === 0) game.status = "won";
}
