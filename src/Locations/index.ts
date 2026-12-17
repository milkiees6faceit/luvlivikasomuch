import { park, snow, fireworks } from "./winter";
import {
  c,
  use,
  box,
  line,
  glow,
  star,
  oval,
  R,
  F,
  rnd,
  reset,
  sin,
  cos,
} from "../Assets/pixel";
import places from "./places.json";
import { person } from "../Characters";
export type Place = typeof places.river;
export const locations: Record<string, Place> = places;
const ink = "#17152e",
  deep = "#282044";
const cache = new Map<string, HTMLCanvasElement>();
function layer(key: string, x: number, draw: () => void) {
  let canvas = cache.get(key);
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 288;
    const ctx = c;
    use(canvas.getContext("2d")!);
    reset();
    draw();
    use(ctx);
    cache.set(key, canvas);
  }
  c.drawImage(canvas, R(x), 0);
}
function clouds(night: boolean) {
  for (let i = 0; i < 23; i++) {
    let x = rnd(910),
      y = 28 + rnd(102),
      size = 4 + rnd(14);
    if (y > 95 && x < 420 && x + size * 7 > 324) y -= 45;
    let lumps = Array.from({ length: 15 }, () => [
      x + rnd(size * 6),
      rnd(size) * 0.6,
      size * (0.25 + rnd(0.88)),
    ]);
    for (let k = 0; k < 3; k++)
      for (let [a, b, r] of lumps) {
        const col = (
          night
            ? ["#694579", "#453770", "#353064"]
            : ["#ffd298", "#ff9491", "#bf6696"]
        )[k];
        oval(a, y - b + k * 2, r * 1.6, r * 0.65, col);
      }
    for (let j = 0; j < 8; j++)
      box(
        x + rnd(100) - 20,
        y + rnd(6) + 4,
        3 + rnd(37),
        1,
        night ? "#794f82" : "#ffaf92",
      );
  }
}
function skyline() {
  for (let x = 0; x < 800; x++) {
    const h = R(10 + 7 * sin(x * 0.024) + 5 * sin(x * 0.06) + rnd(3));
    box(x, 163 - h, 1, h + 2, "#a25f86");
  }
  for (let x = 0; x < 810; x += F(10 + rnd(22))) {
    let w = F(9 + rnd(23)),
      y = F(134 + rnd(24));
    box(x, y, w, 166 - y, "#63426f");
    box(x + 2, y - 2, 5, 2, "#63426f");
    box(x, y, 2, 166 - y, "#a75a76");
    for (let j = y + 3; j < 160; j += 4)
      for (let a = x + 4; a < x + w - 2; a += 4)
        box(a, j, 2, 2, rnd() > 0.71 ? "#ffbf83" : "#503967");
    if (rnd() < 0.2) {
      box(x + 4, y - 11, 1, 10, deep);
      box(x + 4, y - 12, 1, 1, "#ff8869");
    }
  }
  for (let x = 0; x < 800; x += 3) oval(x, 165, 5, 3 + rnd(9), "#402e58");
}
function bridge(start: number, y: number) {
  for (let x = start; x < 940; x += 98) {
    box(x - 5, y, 12, 41, deep);
    box(x - 7, y + 3, 16, 5, ink);
    box(x - 4, y + 8, 2, 31, "#624067");
    for (let j = 0; j < 4; j++) {
      let a = x + j * 24;
      line(a, y, a + 12, y - 24, ink, 2);
      line(a + 12, y - 24, a + 24, y, ink, 2);
      box(a + 12, y - 24, 1, 25, deep);
    }
    box(x + 12, y - 24, 74, 2, ink);
    box(x + 12, y - 25, 74, 1, "#e47b75");
    box(x, y, 99, 5, ink);
    box(x, y - 1, 99, 1, "#ff9d78");
    for (let a = x; a < x + 98; a += 5) box(a, y - 4, 1, 4, deep);
    box(x, y - 4, 98, 1, deep);
  }
}
function bank(menu: boolean, night: boolean) {
  for (let x = 0; x < 945; x++) {
    const y = menu ? R(223 + 7 * sin(x * 0.03) + 3 * cos(x * 0.062)) : 213;
    box(x, y, 1, 80, ink);
    box(x, y, 1, rnd(8) + 3, night ? "#413363" : "#543359");
    for (let j = 0; j < 4; j++) box(x, y + rnd(61), 1 + rnd(5), 2, deep);
    line(x, y + 2, x + rnd(6) - 3, y - rnd(8), night ? "#574582" : "#935172");
  }
  for (let j = 0; j < 950; j++) {
    let x = rnd(935),
      y = 229 + rnd(61);
    line(x, y, x + rnd(7) - 3, y - rnd(10), rnd() > 0.5 ? deep : "#372650");
    if (rnd() < 0.17) {
      box(x - 1, y - 6, 3, 1, "#ff849b");
      box(x, y - 7, 1, 2, "#ffca9d");
    }
  }
}
function leaves(x: number, y: number, r: number) {
  for (let i = 0; i < 90; i++) {
    let a = rnd(6.28),
      d = rnd(r),
      u = x + cos(a) * d,
      v = y + sin(a) * d * 0.78;
    oval(u, v, 3 + rnd(10), 3 + rnd(7), d > r * 0.75 ? "#442357" : deep);
  }
  for (let i = 0; i < 130; i++) {
    let a = rnd(6.28),
      d = rnd(r * 1.1),
      u = x + cos(a) * d,
      v = y + sin(a) * d * 0.8;
    box(u, v, 1 + rnd(4), 1 + rnd(3), d < r * 0.7 ? ink : "#823b67");
  }
}
function tree(x: number, y: number) {
  line(x, y, x - 7, y - 88, ink, 9);
  for (let i = 0; i < 8; i++) {
    let a = x - 60 + rnd(120),
      b = y - 67 - rnd(70);
    line(x, y - 37, a, b, ink, 4);
    leaves(a, b, 26);
  }
}
function lamp(x: number, lit: boolean, t: number) {
  box(x - 2, 137, 4, 77, ink);
  box(x - 5, 131, 10, 13, deep);
  box(x - 7, 130, 14, 2, ink);
  if (lit) {
    box(x - 3, 133, 6, 9, "#fff7bd");
    glow(x, 139, 63 + sin(t * 3) * 3, "#ffb05598");
    glow(x, 207, 39, "#ffa14b62");
  }
}
function house() {
  box(333, 0, 600, 214, "#473454");
  for (let y = 0; y <= 162; y += 57) {
    box(333, y, 600, 2, deep);
    for (let x = 345; x < 900; x += 68) {
      box(x, y + 9, 35, 35, deep);
      box(x + 3, y + 12, 29, 29, rnd() < 0.45 ? "#ffc684" : "#635282");
      box(x + 15, y + 9, 3, 34, deep);
      box(x, y + 19, 35, 2, deep);
      box(x - 2, y + 42, 39, 3, "#9b6682");
    }
  }
  box(534, 130, 78, 83, deep);
  box(545, 143, 53, 70, "#282133");
  box(549, 148, 45, 60, "#4a4761");
  box(552, 176, 4, 10, "#e6b589");
  box(521, 126, 102, 9, ink);
  box(568, 135, 12, 4, "#ffe2a0");
  glow(574, 139, 43, "#ffba6677");
  for (let x of [478, 690]) {
    for (let y of [182, 188, 195]) {
      box(x - 36, y, 72, 5, ink);
      box(x - 35, y, 70, 3, "#b56757");
    }
    for (let a of [-29, 26]) box(x + a, 199, 4, 14, ink);
  }
}
function pipes() {
  for (let x = 0; x < 920; x += 126) {
    box(x, 110, 4, 90, deep);
    box(x + 1, 111, 1, 80, "#b59397");
    for (let j = 0; j < 126; j++)
      box(x + j, 113 + sin((j / 126) * Math.PI) * 7, 1, 1, deep);
  }
  for (let y of [174, 188]) {
    box(0, y, 930, 12, "#663e55");
    box(0, y, 930, 3, "#c8836d");
    box(0, y + 3, 930, 2, "#efa574");
    for (let x = 5; x < 930; x += 55) box(x, y - 1, 4, 14, "#4a374d");
  }
  for (let x = 0; x < 930; x += 32) {
    box(x, 164, 3, 50, deep);
    line(x, 167, x + 32, 209, "#6e4650", 2);
  }
  box(0, 163, 930, 3, "#853f44");
  box(0, 163, 930, 1, "#ffbc82");
  box(0, 213, 930, 22, "#957783");
  box(0, 213, 930, 3, "#e7b694");
  for (let i = 0; i < 700; i++)
    box(rnd(930), 217 + rnd(17), rnd(6), 1, "#644e67");
  for (let x = 0; x < 930; x += 70) line(x, 214, x + 13, 234, deep);
}
export function paint(
  p: Place,
  t: number,
  cam: number,
  menu = false,
  lit = false,
) {
  reset();
  const [sx, sy] = p.sun,
    night = ["stars", "house"].includes(p.art),
    key = p.art;
  const grad = c.createLinearGradient(0, 0, 0, 166);
  p.sky.forEach((v, i) => grad.addColorStop([0, 0.46, 0.76, 1][i], v));
  c.fillStyle = grad;
  c.fillRect(0, 0, 512, 288);
  if (key === "winter") {
    fireworks(t);
    layer("town", -cam * 0.24, skyline);
    layer("winter", -cam, park);
    snow(t, cam);
    return;
  }
  for (let i = 0; i < (night ? 400 : 135); i++) {
    let x = rnd(530) - cam * 0.04,
      y = rnd(night ? 140 : 84);
    c.globalAlpha = 0.55 + 0.4 * sin(t * 2 + i);
    if (i % 14 === 0) star(x, y, 1);
    else box(x, y, 1, 1, "#ffedd9");
  }
  c.globalAlpha = 1;
  glow(sx, sy, 97, night ? "#b4cdff60" : "#ffb23fff");
  oval(sx, sy, night ? 13 : 24, night ? 13 : 24, "#fff3b6");
  if (night) oval(sx - 5, sy - 4, 12, 12, "#343162");
  c.globalAlpha = night ? 0.37 : 0.75;
  layer("cloud" + night, -cam * 0.09 - ((t * 1.5) % 330), () => clouds(night));
  c.globalAlpha = 1;
  layer("town", -cam * 0.24, skyline);
  if (night) {
    box(0, 128, 512, 39, "#1e174450");
    let k = (t % 7) * 110;
    if (k < 220) {
      line(490 - k, 16 + k * 0.38, 520 - k, 5 + k * 0.38, "#ffeace");
      star(490 - k, 16 + k * 0.38);
    }
  }
  reset(8);
  for (let y = 166; y < 246; y++) {
    let d = y - 166;
    box(
      0,
      y,
      512,
      1,
      (night
        ? ["#766499", "#514989", "#353060", "#231e48"]
        : ["#f5948b", "#ba688c", "#734981", "#432f69"])[Math.min(3, F(d / 15))],
    );
    for (let i = 0; i < 21; i++) {
      let x = rnd(520) + sin(t * 1.6 + i + y) * 6;
      box(x, y, 2 + rnd(15), 1, rnd() < 0.5 ? "#29194744" : "#ffd4d135");
    }
    box(
      sx + sin(y * 42 + t) * d * 0.39 - rnd(16),
      y,
      rnd(27) + 4,
      1,
      night ? "#e0baff90" : "#ffe49e",
    );
  }
  if (key === "pipes")
    layer("valley", -cam * 0.37, () => {
      // Grassy strip, industrial blocks and the lattice mast in the panorama.
      box(0, 161, 710, 54, "#45575a");
      for (let x = 0; x < 750; x += 3) oval(x, 166, 5, 4 + rnd(12), "#365054");
      for (let x of [86, 464, 602]) {
        box(x, 116, 78, 40, "#947780");
        box(x, 115, 78, 3, deep);
        box(x + 54, 104, 15, 12, "#6c5264");
        for (let i = 5; i < 76; i += 9)
          for (let j = 121; j < 154; j += 11) box(x + i, j, 5, 6, "#403b56");
      }
      for (let y = 78; y < 154; y += 6) {
        line(361, y, 368, y + 6, deep);
        line(368, y, 361, y + 6, deep);
      }
      box(361, 78, 1, 78, deep);
      box(368, 78, 1, 78, deep);
      box(364, 62, 1, 17, deep);
    });
  if (key === "bridge")
    layer("bridge" + menu, menu ? 0 : -cam * 0.56, () =>
      bridge(menu ? 409 : 110, menu ? 150 : 147),
    );
  if (menu) {
    layer("menu", 0, () => {
      bank(true, false);
      tree(15, 218);
      tree(535, 209);
      leaves(33, 13, 65);
      leaves(508, 8, 53);
      leaves(482, 22, 32);
    });
    box(336, 220, 84, 10, deep);
    box(336, 220, 84, 2, "#cb736f");
    person(366, 222, false, t, 0, true, 2);
    person(391, 222, true, t, 0, true, 2);
  } else {
    layer("land" + key, -cam, () => {
      bank(false, night);
      tree(4, 213);
      tree(891, 213);
      if (key === "house") house();
      if (key === "pipes") pipes();
    });
    if (key === "house") lamp(210 - cam, lit, t);
  }
  // Tiny leaf clusters on a wind cycle above the static tree layers.
  reset(21);
  for (const base of menu ? [15, 535] : [4 - cam, 891 - cam]) {
    if (base < -91 || base > 603) continue;
    for (let i = 0; i < 84; i++) {
      let u = base + rnd(102) - 51,
        v = 95 + rnd(44);
      box(
        u + sin(t * 1.5 + v * 0.08) * 2,
        v + sin(t * 1.6 + i),
        2 + rnd(3),
        1 + rnd(2),
        i % 3 ? "#51265d" : "#823b67",
      );
    }
  }
  reset(13);
  for (let i = 0; i < 110; i++) {
    let x = rnd(520),
      y = 245 + rnd(45);
    line(x, y, x + sin(t * 2 + x) * 3, y - rnd(13), "#633963");
  }
  for (let i = 0; i < 34; i++) {
    let x = rnd(520) + sin(t * 0.6 + i) * 9,
      y = 141 + rnd(130) + cos(t + i) * 5;
    glow(x, y, 6, "#ffc54245");
    box(
      x,
      y,
      1 + (i % 2),
      1 + (i % 2),
      sin(t * 2 + i) > 0.1 ? "#ffe58d" : "#f19469",
    );
  }
}
