import { bfs } from "../ai/bfs.js";
import { astar } from "../ai/astar.js";
import { infer, triangle } from "../ai/fuzzy.js";
import { manhattan } from "../ai/common.js";
const algorithms = [
  "BREADTH-FIRST SEARCH",
  "A* · PREDICTIVE SEARCH",
  "MINIMAX · ALPHA–BETA",
  "FUZZY LOGIC",
];
const descriptions = [
  "The pursuer. Finds the shortest route to you.",
  "The ambusher. Aims four tiles ahead.",
  "The strategist. Anticipates your next move.",
  "The wildcard. Balances pursuit and retreat.",
];
export function mountPanel(container, game, options, onChange) {
  container.innerHTML = game.ghosts
    .map(
      (g) => `<article class="ghost-card" style="--ghost:${g.color}">
    <div class="card-heading"><span class="ghost-icon">♟</span><div><h3>${g.name}<span id="mode-${g.id}" class="mode-tag">scatter</span></h3><p class="algorithm">${algorithms[g.id]}</p></div><label class="switch"><input aria-label="Enable ${g.name}" type="checkbox" data-enable="${g.id}" checked><span></span></label></div>
    <p class="description">${descriptions[g.id]}</p>
    <div class="metrics" id="metrics-${g.id}"></div>
    <div class="overlay-controls">${["path", "explored", "target"].map((t) => `<label><input type="checkbox" data-ghost="${g.id}" data-overlay="${t}" ${options.overlays[g.id][t] ? "checked" : ""}>${t === "explored" ? "Nodes" : t[0].toUpperCase() + t.slice(1)}</label>`).join("")}</div>
    ${g.id === 2 ? '<label class="depth-label" for="depth">Search depth <span><output id="depth-value">6</output> plies</span></label><input id="depth" aria-label="Minimax search depth" type="range" min="2" max="8" step="1" value="6"><div id="minimax-view" class="detail-view"></div>' : ""}
    ${g.id === 3 ? '<div id="fuzzy-view" class="detail-view"></div>' : ""}
  </article>`,
    )
    .join("");
  container.addEventListener("change", (e) => {
    const el = e.target;
    if (el.dataset.enable !== undefined)
      onChange("enable", {
        id: Number(el.dataset.enable),
        enabled: el.checked,
      });
    if (el.dataset.overlay)
      options.overlays[el.dataset.ghost][el.dataset.overlay] = el.checked;
  });
  container.querySelector("#depth").addEventListener("input", (e) => {
    onChange("depth", Number(e.target.value));
    document.querySelector("#depth-value").textContent = e.target.value;
  });
}
function membershipGraph(name, a, b, c, distance, value) {
  const points = Array.from(
    { length: 41 },
    (_, x) => `${4 + x * 2.3},${37 - triangle(x, a, b, c) * 28}`,
  ).join(" ");
  return `<div class="membership"><span>${name} <b>${value.toFixed(2)}</b></span><svg viewBox="0 0 100 46" role="img" aria-label="${name} membership ${value.toFixed(2)} at distance ${distance}"><path d="M4 9V37H96" fill="none" stroke="#344259"/><polyline points="${points}" fill="none" stroke="#ffb45e" stroke-width="2"/><path d="M${4 + distance * 2.3} 6V39" stroke="#fff" stroke-dasharray="2 2"/></svg></div>`;
}
export function updatePanel(game, options) {
  for (const g of game.ghosts) {
    document.querySelector(`#mode-${g.id}`).textContent = g.enabled
      ? g.mode
      : "disabled";
    const avg = g.history.length
      ? Math.round(g.history.reduce((a, b) => a + b, 0) / g.history.length)
      : 0;
    document.querySelector(`#metrics-${g.id}`).innerHTML =
      `<div><b>${g.debug.nodes ?? "—"}</b><span>nodes / decision</span></div><div><b>${avg}</b><span>avg · last 30</span></div><div><b>${g.debug.path?.length ? g.debug.path.length - 1 : "—"}</b><span>path tiles</span></div>`;
  }
  const debug = game.ghosts[2].debug;
  document.querySelector("#minimax-view").innerHTML = !options.showAI
    ? "<p>Enable Show AI to compare pruning.</p>"
    : !debug.tree
      ? `<p>${debug.note || "Tree appears during chase mode."}</p>`
      : `<div class="prune-stats"><span><b>${debug.nodes}</b> visited</span><span><b>${debug.totalNodes ?? "—"}</b> without αβ</span><span><b>${debug.pruned ?? "—"}</b> saved</span></div><div class="tree-root">MIN · ${debug.score.toFixed(1)}</div><div class="tree">${debug.tree.children.map((c) => `<div class="tree-branch"><div class="tree-node">${c.label} <b>${c.score.toFixed(1)}</b></div><div class="tree-leaves">${c.children.map((n) => `<span class="${n.pruned ? "pruned" : ""}" title="Pac-Man ${n.label}${n.pruned ? " · pruned" : ""}">${n.label[0].toUpperCase()} ${n.pruned ? "×" : n.score.toFixed(0)}</span>`).join("")}</div>${c.cutoffs ? `<div class="pruned-summary">× ${c.cutoffs} deeper cuts</div>` : ""}</div>`).join("")}</div><p>MIN → MAX · first 2 plies · ${debug.cutoffs} cutoffs; grey × = pruned</p>`;
  const clyde = game.ghosts[3],
    f = infer(manhattan(clyde.pos, game.pac.pos), game.frightened > 0 ? 1 : 0);
  document.querySelector("#fuzzy-view").innerHTML =
    `<div class="fuzzy-heading"><span>Distance <b>${f.distance}</b> · power <b>${f.power}</b></span><span>Aggression <b>${f.aggression.toFixed(2)}</b></span></div><div class="membership-row">${membershipGraph("Near", 0, 0, 10, f.distance, f.memberships.near)}${membershipGraph("Medium", 4, 12, 22, f.distance, f.memberships.medium)}${membershipGraph("Far", 14, 40, 40, f.distance, f.memberships.far)}</div><div class="rules">${f.rules
      .filter((r) => r.strength > 0)
      .map((r) => `<span>${r.label}<b>${r.strength.toFixed(2)}</b></span>`)
      .join("")}</div>`;
  if (options.showAI) {
    const start = game.ghosts[0].pos,
      target = game.pac.pos,
      b = bfs(start, target),
      a = astar(start, target),
      max = Math.max(b.nodes, a.nodes, 1);
    document.querySelector("#comparison").innerHTML =
      `<div class="bar-row"><span>BFS</span><div><i style="width:${(b.nodes / max) * 100}%;background:#ff657a"></i></div><b>${b.nodes}</b></div><div class="bar-row"><span>A*</span><div><i style="width:${(a.nodes / max) * 100}%;background:#ff9fd8"></i></div><b>${a.nodes}</b></div><p>Same trip: Blinky → Pac-Man · ${Math.max(0, b.path.length - 1)} tiles<br>Unrestricted first move; fewer expanded nodes is better.</p>`;
  } else
    document.querySelector("#comparison").innerHTML =
      "<p>Enable Show AI for a matched search comparison.</p>";
}
