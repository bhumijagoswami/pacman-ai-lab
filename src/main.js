import "./style.css";
import { createGame, tick, TICK_SECONDS } from "./game.js";
import { render } from "./ui/render.js";
import { mountPanel, updatePanel } from "./ui/panel.js";
let game = createGame();
const options = {
  showAI: true,
  speed: 1,
  overlays: game.ghosts.map(() => ({
    path: true,
    explored: false,
    target: true,
  })),
};
document.querySelector("#app").innerHTML = `
<header class="topbar"><a class="brand" href="./"><span class="brand-mark"></span>PAC-MAN <span class="brand-slash">/</span> <span class="brand-light">AI LAB</span></a><span class="course-label"><i></i> INTERACTIVE ALGORITHM LAB</span><a class="source-link" href="./REPORT_MAP.md" target="_blank">Field notes ↗</a></header>
<main><section class="intro"><div><div class="eyebrow">ONE MAZE. FOUR MINDS.</div><h1>Outsmart the algorithms<span>.</span></h1><p>Every ghost thinks differently. Play the maze. Watch their decisions.</p></div><span class="experiment-tag">EXPERIMENT 001 <span>AGENTS & SEARCH</span></span></section>
<div class="workspace"><section class="game-column" aria-label="Game">
<div class="scoreboard"><div><span>SCORE</span><strong id="score">00000</strong></div><div><span>LIVES</span><strong id="lives" class="life-icons">● ● ●</strong></div><div><span>PELLETS</span><strong id="pellets">0 / 0</strong></div><div><span>TIME</span><strong id="timer">00:00</strong></div></div>
<div class="board-wrap"><canvas id="maze" tabindex="0" aria-label="Pac-Man maze. Use arrow keys or WASD to move; Space pauses."></canvas><div id="game-message" class="game-message"><div><span class="eyebrow">READY WHEN YOU ARE</span><h2>Meet your opponents.</h2><p>Four algorithms. Three lives. Your move.</p><button id="start" class="primary">Start game <span>→</span></button><small>ARROW KEYS / WASD TO MOVE</small></div></div></div>
<div class="board-status"><span><i id="status-dot"></i><b id="game-status">Ready to play</b></span><span id="mode-clock">SCATTER · 7.0s</span></div>
<div class="toolbar"><div class="segmented" aria-label="Game mode"><button id="play-mode" class="active" aria-pressed="true">Play</button><button id="auto-mode" aria-pressed="false">Auto-pilot</button></div><button id="pause" class="secondary">Pause</button><button id="restart" class="secondary" aria-label="Restart game">↻ Restart</button><label class="speed-label">Speed <select id="speed" aria-label="Simulation speed"><option value="1">1×</option><option value="0.5">0.5×</option><option value="0.25">0.25×</option></select></label></div>
<div class="touch-controls" aria-label="Touch movement"><button data-dir="left" aria-label="Move left">←</button><button data-dir="up" aria-label="Move up">↑</button><button data-dir="down" aria-label="Move down">↓</button><button data-dir="right" aria-label="Move right">→</button></div>
<div class="below-board"><div class="comparison-card"><div class="section-heading"><h3>Search efficiency</h3><span>MATCHED ROUTE</span></div><div id="comparison"></div></div><div class="how-to"><h3>A little head start.</h3><p>Collect every pellet to win. Power pellets turn the hunters into prey for 8 seconds.</p><div><kbd>↑ ↓ ← →</kbd><span>move</span><kbd>Space</kbd><span>pause</span></div><p class="quiet">Paths show intent · squares mark targets<br><span id="fps">— fps</span> · fixed-step simulation</p></div></div>
</section><aside class="ai-column"><div class="section-heading ai-heading"><div><span class="eyebrow">INSIDE THE BLACK BOX</span><h2>Ghost intelligence <span>04</span></h2></div><label class="ai-toggle"><input id="show-ai" type="checkbox" checked> Show AI</label></div><div id="ghost-panel"></div><p class="panel-footnote">Switch ghosts off to study one brain at a time.<br>Scatter: 7s · Chase: 20s · Repeat.</p></aside></div>
<footer><span>BUILT TO PLAY. DESIGNED TO EXPLAIN.</span><span>BFS / A* / MINIMAX / FUZZY LOGIC</span></footer></main>`;
const canvas = document.querySelector("#maze"),
  message = document.querySelector("#game-message");
mountPanel(
  document.querySelector("#ghost-panel"),
  game,
  options,
  (type, value) => {
    if (type === "depth") game.depth = value;
    else if (type === "enable") game.ghosts[value.id].enabled = value.enabled;
    updatePanel(game, options);
  },
);
function start() {
  game.status = "running";
  message.hidden = true;
  canvas.focus();
  sync();
}
document.querySelector("#start").onclick = start;
function pause() {
  if (game.status === "running") {
    game.status = "paused";
    message.innerHTML =
      '<div><span class="eyebrow">TAKE A BREATHER</span><h2>Simulation paused.</h2><p>Press Space or Resume to continue.</p></div>';
    message.hidden = false;
  } else if (game.status === "paused") {
    game.status = "running";
    message.hidden = true;
    canvas.focus();
  }
  sync();
}
document.querySelector("#pause").onclick = pause;
document.querySelector("#restart").onclick = () => {
  const old = game;
  game = createGame();
  game.depth = old.depth;
  game.autopilot = old.autopilot;
  game.showAI = options.showAI;
  game.ghosts.forEach((g, i) => (g.enabled = old.ghosts[i].enabled));
  accumulator = 0;
  start();
};
document.querySelector("#speed").onchange = (e) =>
  (options.speed = Number(e.target.value));
document.querySelector("#show-ai").onchange = (e) => {
  options.showAI = e.target.checked;
  game.showAI = options.showAI;
  updatePanel(game, options);
};
function setAuto(enabled) {
  game.autopilot = enabled;
  document.querySelector("#auto-mode").classList.toggle("active", enabled);
  document.querySelector("#play-mode").classList.toggle("active", !enabled);
  document
    .querySelector("#auto-mode")
    .setAttribute("aria-pressed", String(enabled));
  document
    .querySelector("#play-mode")
    .setAttribute("aria-pressed", String(!enabled));
  if (game.status === "ready") start();
  canvas.focus();
}
document.querySelector("#auto-mode").onclick = () => setAuto(true);
document.querySelector("#play-mode").onclick = () => setAuto(false);
const keys = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  a: "left",
  s: "down",
  d: "right",
};
function steer(dir) {
  game.pac.queued = dir;
  if (game.status === "ready") start();
  canvas.focus();
}
window.addEventListener("keydown", (e) => {
  if (
    ["INPUT", "SELECT", "BUTTON", "A"].includes(document.activeElement.tagName)
  )
    return;
  const dir = keys[e.key] || keys[e.key.toLowerCase()];
  if (dir) {
    e.preventDefault();
    steer(dir);
  }
  if (e.code === "Space") {
    e.preventDefault();
    if (game.status === "ready") start();
    else pause();
  }
});
document
  .querySelectorAll("[data-dir]")
  .forEach((el) => (el.onpointerdown = () => steer(el.dataset.dir)));
function showResults() {
  if (message.dataset.result === game.status) return;
  message.dataset.result = game.status;
  message.hidden = false;
  message.innerHTML = `<div class="results"><span class="eyebrow">RUN COMPLETE</span><h2>${game.status === "won" ? "Maze mastered." : "The ghosts caught up."}</h2><p>${Math.floor(game.elapsed)} seconds survived · ${game.initialPellets - game.pellets.size} pellets · ${game.score} points</p><table><thead><tr><th>Ghost</th><th>Catches</th><th>Avg nodes</th></tr></thead><tbody>${game.ghosts.map((g) => `<tr><td style="color:${g.color}">${g.name}</td><td>${g.stats.catches}</td><td>${g.stats.decisions ? Math.round(g.stats.totalNodes / g.stats.decisions) : 0}</td></tr>`).join("")}</tbody></table><button id="play-again" class="primary">Play again →</button></div>`;
  document.querySelector("#play-again").onclick = () =>
    document.querySelector("#restart").click();
}
function sync() {
  if (game.status === "won" || game.status === "lost") showResults();
  else delete message.dataset.result;
  document.querySelector("#score").textContent = String(game.score).padStart(
    5,
    "0",
  );
  document.querySelector("#lives").textContent =
    "● ".repeat(game.lives).trim() || "—";
  document.querySelector("#pellets").textContent =
    `${game.initialPellets - game.pellets.size} / ${game.initialPellets}`;
  document.querySelector("#timer").textContent =
    `${String(Math.floor(game.elapsed / 60)).padStart(2, "0")}:${String(Math.floor(game.elapsed % 60)).padStart(2, "0")}`;
  document.querySelector("#game-status").textContent =
    game.status === "running"
      ? "Simulation live"
      : game.status === "ready"
        ? "Ready to play"
        : game.status === "paused"
          ? "Paused"
          : game.status === "won"
            ? "Maze cleared"
            : "Game over";
  document.querySelector("#mode-clock").textContent = game.frightened
    ? `POWER · ${game.frightened.toFixed(1)}s`
    : `${game.mode.toUpperCase()} · ${((game.mode === "scatter" ? 7 : 20) - game.modeClock).toFixed(1)}s`;
  document.querySelector("#pause").textContent =
    game.status === "paused" ? "Resume" : "Pause";
  updatePanel(game, options);
}
let last = 0,
  accumulator = 0,
  lastPanel = 0,
  fpsTime = 0,
  frames = 0;
function frame(time) {
  const dt = last ? Math.min((time - last) / 1000, 0.1) : 0;
  last = time;
  if (game.status === "running") {
    accumulator += dt * options.speed;
    while (accumulator >= TICK_SECONDS) {
      tick(game);
      accumulator -= TICK_SECONDS;
    }
  }
  render(
    canvas,
    game,
    game.status === "running" ? accumulator / TICK_SECONDS : 1,
    { ...options, time },
  );
  if (time - lastPanel > 180) {
    sync();
    lastPanel = time;
  }
  frames++;
  if (time - fpsTime >= 1000) {
    document.querySelector("#fps").textContent =
      `${Math.round((frames * 1000) / (time - fpsTime))} fps`;
    fpsTime = time;
    frames = 0;
  }
  requestAnimationFrame(frame);
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden && game.status === "running") pause();
  last = 0;
});
sync();
requestAnimationFrame(frame);
