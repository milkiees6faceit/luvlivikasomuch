export let c: CanvasRenderingContext2D;
export function use(ctx: CanvasRenderingContext2D) {
  c = ctx;
  c.imageSmoothingEnabled = false;
}
export const { sin, cos, round: R, floor: F } = Math;
let seed = 4;
export function reset(n = 4) {
  seed = n;
}
export function rnd(n = 1) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return (seed / 4294967296) * n;
}
export function box(x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(R(x), R(y), R(w), R(h));
}
export function line(
  x: number,
  y: number,
  u: number,
  v: number,
  color: string,
  w = 1,
) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(u - x), Math.abs(v - y))));
  for (let i = 0; i <= n; i++)
    box(x + ((u - x) * i) / n, y + ((v - y) * i) / n, w, w, color);
}
export function oval(x: number, y: number, w: number, h: number, col: string) {
  for (let j = -F(h); j <= h; j++) {
    let d = R(w * Math.sqrt(1 - (j * j) / h / h));
    box(x - d, y + j, d * 2 + 1, 1, col);
  }
}
export function glow(x: number, y: number, r: number, color: string) {
  let g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + "00");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
export function sprite(
  x: number,
  y: number,
  pattern: string[],
  colors: string[],
  s = 1,
) {
  pattern.forEach((row, j) =>
    [...row].forEach((a, i) => {
      if (+a) box(x + i * s, y + j * s, s, s, colors[+a - 1]);
    }),
  );
}
export function heart(x: number, y: number, s = 1) {
  sprite(
    x,
    y,
    [
      "01100110",
      "12311331",
      "13333331",
      "13333331",
      "01333310",
      "00133100",
      "00011000",
    ],
    ["#c63362", "#fff7cd", "#ff6785"],
    s,
  );
}
export function star(x: number, y: number, r = 2, col = "#fffad0") {
  box(x - r, y, r * 2 + 1, 1, col);
  box(x, y - r, 1, r * 2 + 1, col);
}
