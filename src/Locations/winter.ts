import {
  box,
  oval,
  glow,
  star,
  line,
  reset,
  rnd,
  sin,
  cos,
  c,
  R,
} from "../Assets/pixel";
const lights = ["#ff998b", "#fff3ac", "#9feaff", "#ffa6d9"];
function pine(x: number, y: number, h: number) {
  box(x - 4, y - 28, 8, 28, "#322947");
  for (let j = 3; j >= 0; j--) {
    const top = y - h + j * h * 0.16;
    for (let dy = 0; dy < h * (0.28 + j * 0.05); dy++) {
      const w = R(dy * 0.68);
      box(
        x - w,
        top + dy,
        2 * w + 1,
        1,
        dy < 6
          ? "#eef8ff"
          : dy < 10
            ? "#b1c7ef"
            : dy % 9 < 2
              ? "#1b425a"
              : "#16314c",
      );
      if (dy % 5 === 0)
        for (const d of [-1, 1]) box(x + d * w - 1, top + dy, 4, 2, "#98badd");
    }
  }
}
export function park() {
  box(0, 165, 960, 123, "#8199cb");
  for (let x = 0; x < 960; x += 28) pine(x, 180, 38 + rnd(48));
  for (let x = 0; x < 960; x += 15) oval(x, 189, 29, 8 + rnd(8), "#b1c4e5");
  box(0, 190, 960, 98, "#dbe8ff");
  for (let i = 0; i < 920; i++)
    box(
      rnd(960),
      193 + rnd(97),
      rnd(12) + 1,
      1,
      rnd() > 0.5 ? "#ffffff" : "#bbcdeb",
    );
  for (const x of [20, 300, 584, 870]) {
    box(x - 2, 104, 5, 95, "#282b4b");
    box(x - 6, 194, 13, 6, "#272543");
    box(x - 7, 91, 15, 18, "#262643");
    box(x - 5, 93, 11, 13, "#ffedac");
    box(x - 9, 89, 19, 3, "#292845");
    oval(x, 88, 9, 2, "#ffffff");
    glow(x, 100, 58, "#ffb65c99");
    oval(x, 202, 42, 5, "#fff1cf");
    if (x === 870) continue;
    for (let i = 0; i < 284; i++) {
      const y = 111 + sin((i / 284) * Math.PI) * 26;
      box(x + i, y, 1, 2, "#343350");
      if (i % 14 === 7) {
        box(x + i - 1, y + 2, 3, 4, lights[i % 4]);
        glow(x + i, y + 3, 9, "#ffcf7180");
      }
    }
  }
  for (const x of [147, 427, 784]) {
    oval(x, 199, 46, 6, "#8c9ac9");
    pine(x, 198, 131);
    for (let i = 0; i < 68; i++) {
      const dy = rnd(96) + 12,
        dx = (rnd(2) - 1) * dy * 0.29;
      box(x + dx, 67 + dy, 3, 3, lights[i % 4]);
      glow(x + dx + 1, 68 + dy, 7, lights[i % 4] + "96");
    }
    glow(x, 65, 25, "#ffdd6699");
    star(x, 65, 7, "#ffe495");
    star(x, 65, 3, "#ffffeb");
  }
  for (let i = 0; i < 48; i++)
    oval(i * 20, 270 + sin(i * 0.44) * 9, 41, 18, "#afc7ef");
}
export function snow(t: number, cam: number, front = false) {
  reset(front ? 47 : 20);
  for (let i = 0; i < (front ? 46 : 264); i++) {
    const v = front ? 2 : 1;
    const x =
      ((rnd(560) + 560 - cam * v * 0.53 + sin(t + i) * 6 + t * 6 * v) % 560) -
      24;
    const y = ((rnd(300) + t * v * (13 + rnd(16))) % 300) - 6;
    c.globalAlpha = front ? 0.76 : 0.42 + rnd(0.56);
    box(x, y, v, v, "#ffffff");
    if (front && i % 6 === 0) star(x, y, 1, "#ffffff");
  }
  c.globalAlpha = 1;
}
export function fireworks(t: number) {
  for (let i = 0; i < 3; i++) {
    const k = ((t + 1.5 * i) % 4.5) / 1.85;
    if (k > 1) continue;
    const x = 86 + i * 151,
      y = 51 + sin(i * 13) * 24;
    c.globalAlpha = 1 - k * k;
    for (let j = 0; j < 26; j++) {
      const a = (j * Math.PI) / 13,
        r = (j % 2 ? 47 : 34) * Math.sqrt(k);
      line(
        x + r * cos(a) * 0.87,
        y + r * sin(a) * 0.87 + k * k * 19,
        x + r * cos(a),
        y + r * sin(a) + k * k * 19,
        lights[(i + (j % 2)) % 4],
      );
    }
  }
  c.globalAlpha = 1;
}
