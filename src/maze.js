export const MAZE = [
  "#####################",
  "#o........#........o#",
  "#.###.###.#.###.###.#",
  "#...................#",
  "#.###.#.#####.#.###.#",
  "#.....#...#...#.....#",
  "#####.###.#.###.#####",
  "#...#.#.......#.#...#",
  "#.#.#.#.## ##.#.#.#.#",
  "#.#.....#   #.....#.#",
  "#...###.     .###...#",
  "#.#.....#   #.....#.#",
  "#.#.#.#.#####.#.#.#.#",
  "#...#.#.......#.#...#",
  "#####.#.#####.#.#####",
  "#.....#...#...#.....#",
  "#.###.###.#.###.###.#",
  "#...#..... .....#...#",
  "#.#.#.###.#.###.#.#.#",
  "#o........#........o#",
  "#####################",
];
export const WIDTH = MAZE[0].length,
  HEIGHT = MAZE.length;
export const DIRS = {
  up: { x: 0, y: -1 },
  left: { x: -1, y: 0 },
  down: { x: 0, y: 1 },
  right: { x: 1, y: 0 },
};
export const OPPOSITE = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};
export const key = (p) => `${p.x},${p.y}`;
export const same = (a, b) => a.x === b.x && a.y === b.y;
export const walkable = (p) =>
  p.y >= 0 && p.y < HEIGHT && p.x >= 0 && p.x < WIDTH && MAZE[p.y][p.x] !== "#";
export const step = (p, dir) => ({
  x: p.x + DIRS[dir].x,
  y: p.y + DIRS[dir].y,
});
export const neighbors = (p) =>
  Object.keys(DIRS)
    .map((dir) => ({ ...step(p, dir), dir }))
    .filter(walkable);
export const tiles = MAZE.flatMap((row, y) =>
  [...row].flatMap((c, x) => (c === "#" ? [] : [{ x, y }])),
);
export const PAC_START = { x: 10, y: 17 },
  BASE = { x: 10, y: 10 };
export function makePellets() {
  return new Map(
    MAZE.flatMap((row, y) =>
      [...row].flatMap((c, x) =>
        c === "." || c === "o" ? [[key({ x, y }), c]] : [],
      ),
    ),
  );
}
