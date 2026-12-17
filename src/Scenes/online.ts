import {
  box,
  oval,
  line,
  c,
  glow,
  star,
  heart,
  reset,
  rnd,
  sin,
  R,
} from "../Assets/pixel";
import { person } from "../Characters";
import messages from "../Story/messages.json";
import { ding } from "../Audio";
const ink = "#18142d",
  gold = "#ffe3a5";
function city(x: number, y: number, w: number) {
  for (let i = x; i < x + w; i += 22) {
    const roof = y - rnd(37);
    box(i, roof, 23, 88, "#32294f");
    box(i + 4, roof - 4, 7, 5, ink);
    for (let j = roof + 5; j < y + 50; j += 8)
      for (let k = 3; k < 20; k += 6)
        box(i + k, j, 3, 4, rnd() > 0.62 ? gold : "#655482");
  }
}
function street(t: number, late: number) {
  const sky = c.createLinearGradient(0, 0, 0, 195);
  sky.addColorStop(0, "#161742");
  sky.addColorStop(0.57, "#745095");
  sky.addColorStop(1, "#ff967e");
  c.fillStyle = sky;
  c.fillRect(0, 0, 256, 288);
  box(0, 0, 256, 210, "rgba(11,20,68," + late * 0.74 + ")");
  for (let i = 0; i < 70; i++) box(rnd(256), rnd(137), 1, 1, "#ffead6");
  oval(205, 123 - 45 * late, 12, 12, gold);
  glow(205, 123 - 45 * late, 45, "#ffeac159");
  city(0, 177, 256);
  box(0, 203, 256, 85, "#48416a");
  for (let i = 0; i < 95; i++)
    box(rnd(256), 206 + rnd(60), rnd(19), 2, "#575181");
  for (let x = 0; x < 256; x += 24) box(x, 180, 3, 33, ink);
  box(0, 179, 256, 4, ink);
  box(0, 180, 256, 1, "#be88ae");
  box(0, 193, 256, 2, ink);
  box(31, 108, 6, 109, ink);
  box(26, 211, 16, 8, ink);
  box(24, 94, 20, 25, ink);
  box(27, 97, 14, 18, gold);
  box(21, 92, 26, 4, ink);
  oval(34, 91, 8, 4, ink);
  glow(34, 106, 77 + sin(t) * 3, "#ffb64fbb");
  glow(35, 215, 48, "#ffb96a72");
  oval(114, 231, 39, 5, "#28243f");
  person(112, 231, false, t, 0, false, 3);
}
function room(t: number) {
  box(256, 0, 256, 288, "#693c60");
  for (let x = 259; x < 512; x += 13) box(x, 0, 2, 218, "#784463");
  box(275, 70, 112, 114, ink);
  box(279, 74, 104, 101, "#363165");
  city(280, 143, 98);
  for (let x = 0; x < 3; x++) box(280 + x * 50, 74, 4, 104, ink);
  box(276, 120, 111, 4, ink);
  box(268, 177, 126, 6, "#bd797a");
  for (let x of [266, 370]) {
    box(x, 61, 23, 121, "#b65978");
    for (let j = 0; j < 3; j++) box(x + j * 8, 62, 3, 119, "#924465");
  }
  box(257, 215, 255, 73, "#4a2847");
  box(268, 190, 48, 48, "#422139");
  box(266, 189, 52, 5, "#b15a5e");
  box(288, 153, 5, 35, ink);
  box(280, 185, 21, 4, ink);
  for (let i = 0; i < 19; i++)
    box(278 - i * 0.35, 142 + i, 25 + i * 0.7, 1, gold);
  glow(291, 157, 82, "#ffad57c9");
  for (let x = 257; x < 512; x++) {
    const y = 7 + 19 * Math.abs(sin(((x - 257) * Math.PI) / 127));
    box(x, y, 1, 1, ink);
    if (x % 17 === 0) {
      box(x - 1, y, 3, 5, gold);
      glow(x, y + 3, 13 + 2 * sin(t + x), "#ffc341ae");
    }
  }
  box(482, 140, 26, 110, "#43203d");
  box(486, 145, 17, 91, "#a75b64");
  box(312, 221, 190, 29, "#472138");
  box(317, 248, 11, 10, ink);
  box(484, 248, 11, 10, ink);
  box(309, 200, 184, 34, "#f1b7c5");
  oval(452, 195, 32, 17, "#ffe4ce");
  // Livika sits with her legs tucked under the duvet.
  person(411, 224, true, t, 0, false, 3, "hoodie");
  box(309, 209, 163, 28, "#ad486d");
  for (let i = 0; i < 8; i++) oval(321 + i * 19, 207, 13, 6, "#d56a87");
  box(309, 210, 162, 11, "#d56a87");
  for (let i = 0; i < 6; i++) heart(317 + i * 27, 216);
  box(309, 229, 163, 3, "#873859");
}
function phone(x: number, y: number, d: number, t: number, active: boolean) {
  y += R(sin(t * 3) * 1.3);
  const arm = d === 1 ? "#686096" : "#ff869f";
  line(x - 26 * d - 4, 187, x - 6 * d - 4, y + 5, ink, 11);
  line(x - 26 * d - 2, 189, x - 6 * d - 2, y + 7, arm, 7);
  box(x - 7, y - 12, 14, 23, ink);
  box(x - 5, y - 10, 10, 18, "#8ce1ff");
  box(x - 4, y - 8, 6, 3, "#ffffff");
  box(x - 2, y - 3, 6, 3, "#77aafa");
  box(x - 6 * d - 3, y + 3, 6, 7, "#ffbf90");
  glow(x, y, active ? 39 : 24, "#82ddff88");
  if (active) box(x - 4, y + 1 + sin(t * 8) * 2, 4, 3, "#ffedbf");
}
function bubble(right: boolean, msg: string, k: number) {
  const x = right ? 385 : 127,
    phoneX = right ? 378 : 145;
  const color = right ? "#ffe2ed" : "#d7f2ff";
  c.font = '500 14px "Pixelify Sans"';
  let rows = [""];
  for (const word of msg.split(" ")) {
    const i = rows.length - 1,
      next = (rows[i] + " " + word).trim();
    if (c.measureText(next).width > 192) rows.push(word);
    else rows[i] = next;
  }
  const w =
    Math.ceil(Math.max(...rows.map((s) => c.measureText(s).width))) + 24;
  const h = rows.length * 17 + 15;
  c.save();
  c.translate(phoneX, 163);
  c.scale(0.45 + 0.55 * k, 0.45 + 0.55 * k);
  c.translate(-phoneX, -163);
  const y = R(163 - 46 * k) - h;
  for (let i = 0; i < 2; i++) {
    const pad = i ? 0 : 2,
      col = i ? color : ink;
    box(x - w / 2 + 4, y - pad, w - 8, h + 2 * pad, col);
    box(x - w / 2 - pad, y + 4, w + 2 * pad, h - 8, col);
    for (let j = 0; j < 8; j++)
      box(
        phoneX - 6 + j * 0.5 - pad,
        y + h - 2 + j,
        12 - j + pad * 2,
        1 + pad,
        col,
      );
  }
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = ink;
  rows.forEach((s, i) => c.fillText(s, x, y + 16 + i * 17));
  c.restore();
}
export class Online {
  index = 0;
  elapsed = 0;
  tick(dt: number) {
    this.elapsed += dt;
    if (
      this.elapsed >=
      Math.max(3.1, messages[this.index][1].length * 0.085 + 1.3)
    )
      return this.next();
    return false;
  }
  next() {
    if (this.elapsed < 0.22) return false;
    if (this.index === messages.length - 1) return true;
    this.index++;
    this.elapsed = 0;
    ding();
    return false;
  }
  draw(t: number) {
    reset(31);
    c.save();
    c.beginPath();
    c.rect(0, 0, 256, 288);
    c.clip();
    street(t, this.index / (messages.length - 1));
    c.restore();
    room(t);
    box(254, 0, 4, 288, ink);
    const right = this.index % 2 === 1;
    phone(145, 176, 1, t, !right);
    phone(378, 171, -1, t, right);
    if (this.index > 0) bubble(!right, messages[this.index - 1][1], 1);
    const k = Math.min(1, this.elapsed / 0.52);
    bubble(right, messages[this.index][1], 1 - (1 - k) ** 3);
    box(0, 257, 512, 31, ink);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = '500 14px "Pixelify Sans"';
    c.fillStyle = "#a4dcff";
    c.fillText("Артём", 124, 273);
    c.fillStyle = "#ffafc5";
    c.fillText("Ливика", 388, 273);
    c.fillStyle = gold;
    c.fillText(messages[this.index][0], 256, 273);
    heart(248, 140 + sin(t * 2) * 2, 2);
  }
}
