import { c, box, sprite, R, sin } from "../Assets/pixel";
const boy = [
  "00001111110000",
  "00112222221100",
  "01132222222110",
  "01222212122210",
  "11222222222211",
  "01212222222210",
  "01222222221210",
  "00122222222100",
  "00111222211100",
  "00011555511000",
];
const girl = [
  "00000111100000",
  "00011333311000",
  "00133222223100",
  "01322222222310",
  "01322223222210",
  "01222222221210",
  "01222322222210",
  "01222222222210",
  "01222222222210",
  "01222222222210",
];
export function person(
  x: number,
  y: number,
  female: boolean,
  time: number,
  walk = 0,
  back = false,
  scale = 1,
) {
  c.save();
  c.translate(R(x), R(y));
  c.scale(scale * (walk < 0 || (!walk && female && !back) ? -1 : 1), scale);
  const bob = walk ? R(Math.abs(sin(time * 11)) * 2) : R(0.55 * sin(time * 2));
  const ink = "#181326",
    cloth = female ? "#ce5575" : "#443c68",
    rim = female ? "#ff9a8f" : "#8675aa";
  const palette = [
    ink,
    female ? "#602d46" : "#2a1d34",
    female ? "#b95351" : "#604054",
    cloth,
    "#ffba89",
  ];
  for (const side of [-1, 1]) {
    let d = walk ? R(side * sin(time * 11) * 3) : side * 2;
    box(d - 2, -9, 5, 9, ink);
    box(d - 1, -8, 2, 6, "#343053");
    box(d - 1, -2, 5, 1, "#bc91a0");
  }
  c.translate(0, -bob);
  box(-6, -18, 12, 11, ink);
  box(-5, -17, 10, 9, cloth);
  box(-5, -17, 1, 8, rim);
  box(-6, -16, 12, 3, rim);
  box(-4, -15, 9, 2, cloth);
  box(-5, -10, 10, 2, female ? "#923855" : "#332d51");
  let arm = walk ? R(sin(time * 11) * 3) : 0;
  box(-6 - arm, -15, 4, 7, ink);
  box(-5 - arm, -15, 2, 6, cloth);
  box(-5 - arm, -9, 2, 2, "#f6a47b");
  sprite(-7, -27, female ? girl : boy, palette);
  if (!back) {
    box(0, -22, 6, 5, ink);
    box(0, -22, 5, 5, "#ffbb90");
    box(3, -22, 1, 3, ink);
    box(0, -19, 2, 1, "#f58179");
    box(-1, -23, 2, 4, palette[1]);
  }
  if (female) {
    box(-6, -19, back ? 12 : 6, 7, ink);
    box(-5, -19, back ? 10 : 4, 6, palette[1]);
    box(-5, -19, 1, 4, palette[2]);
    box(-4, -22, 3, 1, "#ffdc98");
    box(-3, -23, 1, 3, "#fff2b8");
  }
  c.restore();
}
