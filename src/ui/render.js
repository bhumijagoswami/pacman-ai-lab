import { MAZE, WIDTH, HEIGHT } from "../maze.js";
export const TILE = 28,
  SIZE = WIDTH * TILE;
let mazeLayer;
function mazeBackground() {
  if (mazeLayer) return mazeLayer;
  mazeLayer = document.createElement("canvas");
  mazeLayer.width = SIZE * 2;
  mazeLayer.height = HEIGHT * TILE * 2;
  const c = mazeLayer.getContext("2d");
  c.scale(2, 2);
  c.fillStyle = "#090e1b";
  c.fillRect(0, 0, SIZE, SIZE);
  MAZE.forEach((row, y) =>
    [...row].forEach((tile, x) => {
      if (tile === "#") {
        c.fillStyle = "#101e36";
        c.strokeStyle = "#254b77";
        c.lineWidth = 1;
        c.beginPath();
        c.roundRect(x * TILE + 3, y * TILE + 3, TILE - 6, TILE - 6, 5);
        c.fill();
        c.stroke();
        c.fillStyle = "#172b47";
        c.fillRect(x * TILE + 8, y * TILE + 5, TILE - 16, 1);
      }
    }),
  );
  return mazeLayer;
}
const center = (p) => ({ x: (p.x + 0.5) * TILE, y: (p.y + 0.5) * TILE });
export function render(canvas, game, alpha = 1, options = {}) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== SIZE * ratio) {
    canvas.width = SIZE * ratio;
    canvas.height = SIZE * ratio;
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.drawImage(mazeBackground(), 0, 0, SIZE, SIZE);
  if (options.showAI)
    for (const g of game.ghosts.filter((g) => g.enabled)) {
      const toggles = options.overlays[g.id],
        debug = g.debug;
      if (toggles.explored) {
        ctx.fillStyle = g.color + "22";
        for (const p of debug.explored || [])
          ctx.fillRect(p.x * TILE + 3, p.y * TILE + 3, TILE - 6, TILE - 6);
      }
      if (toggles.path && debug.path?.length) {
        ctx.strokeStyle = g.color + "aa";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        debug.path.forEach((p, i) => {
          const c = center(p);
          if (i) ctx.lineTo(c.x, c.y);
          else ctx.moveTo(c.x, c.y);
        });
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (toggles.target && debug.target) {
        const p = center(debug.target);
        ctx.strokeStyle = g.color;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(p.x - 7, p.y - 7, 14, 14);
        ctx.beginPath();
        ctx.moveTo(p.x - 10, p.y);
        ctx.lineTo(p.x + 10, p.y);
        ctx.moveTo(p.x, p.y - 10);
        ctx.lineTo(p.x, p.y + 10);
        ctx.stroke();
      }
    }
  for (const [k, type] of game.pellets) {
    const [x, y] = k.split(",").map(Number);
    ctx.fillStyle = type === "o" ? "#ffe99c" : "#b3c1d3";
    ctx.beginPath();
    ctx.arc(
      (x + 0.5) * TILE,
      (y + 0.5) * TILE,
      type === "o" ? 5 + Math.sin(options.time / 180 || 0) : 1.8,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  const interpolate = (e) => ({
    x: (e.prev.x + (e.pos.x - e.prev.x) * alpha + 0.5) * TILE,
    y: (e.prev.y + (e.pos.y - e.prev.y) * alpha + 0.5) * TILE,
  });
  for (const g of game.ghosts.filter((g) => g.enabled)) {
    const p = interpolate(g),
      fright = g.mode === "frightened";
    ctx.save();
    ctx.translate(p.x, p.y);
    if (g.mode !== "eaten") {
      ctx.fillStyle = fright
        ? game.frightened < 2 && Math.floor(options.time / 180) % 2
          ? "#e7ecff"
          : "#5969e8"
        : g.color;
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 9;
      ctx.beginPath();
      ctx.arc(0, -1, 10, Math.PI, 0);
      ctx.lineTo(10, 10);
      ctx.lineTo(5, 7);
      ctx.lineTo(0, 10);
      ctx.lineTo(-5, 7);
      ctx.lineTo(-10, 10);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.fillStyle = "#f9fbff";
    for (const x of [-4, 4]) {
      ctx.beginPath();
      ctx.ellipse(x, -1, 3, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#111b35";
    for (const x of [-4, 4]) {
      ctx.beginPath();
      ctx.arc(
        x + (g.dir === "left" ? -1 : g.dir === "right" ? 1 : 0),
        -1 + (g.dir === "up" ? -1 : g.dir === "down" ? 1 : 0),
        1.6,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.restore();
  }
  const p = interpolate(game.pac),
    angle = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[
      game.pac.dir
    ];
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(angle);
  ctx.globalAlpha =
    game.invulnerable > 0 && Math.floor(options.time / 100) % 2 ? 0.45 : 1;
  ctx.fillStyle = "#ffda57";
  ctx.shadowColor = "#ffda57";
  ctx.shadowBlur = 12;
  const mouth = 0.15 + 0.28 * Math.abs(Math.sin(options.time / 100 || 0));
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 10, mouth, Math.PI * 2 - mouth);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
