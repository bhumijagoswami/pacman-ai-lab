import { fuzzyBrain } from "./ai/fuzzy.js";
import { minimaxBrain } from "./ai/minimax.js";
import { astarBrain } from "./ai/astar.js";
import { bfsBrain } from "./ai/bfs.js";
import { BASE } from "./maze.js";
import { randomBrain } from "./ai/common.js";
export class Ghost {
  constructor(id, name, color, corner, brain = randomBrain) {
    Object.assign(this, {
      id,
      name,
      color,
      corner,
      brain,
      enabled: true,
      mode: "scatter",
      dir: "up",
      allowReverse: true,
      debug: {},
      stats: { decisions: 0, totalNodes: 0, catches: 0 },
      history: [],
    });
    this.spawn = {
      x: BASE.x + (id === 0 ? -1 : id === 1 ? 1 : 0),
      y: BASE.y + (id === 2 ? -1 : id === 3 ? 1 : 0),
    };
    this.pos = { ...this.spawn };
    this.prev = { ...this.pos };
  }
}
export function createGhosts() {
  return [
    new Ghost(0, "Blinky", "#ff657a", { x: 19, y: 1 }, bfsBrain),
    new Ghost(1, "Pinky", "#ff9fd8", { x: 1, y: 1 }, astarBrain),
    new Ghost(2, "Inky", "#5ce2e6", { x: 19, y: 19 }, minimaxBrain),
    new Ghost(3, "Clyde", "#ffb45e", { x: 1, y: 19 }, fuzzyBrain),
  ];
}
