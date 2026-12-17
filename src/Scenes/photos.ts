/// <reference types="vite/client" />
import { box, c, heart, line, oval, R, sin, star } from "../Assets/pixel";
import { ding } from "../Audio";
import album from "../Assets/photos/album.json";

const files = import.meta.glob("../Assets/photos/*.{jpg,jpeg,png,webp}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;
const ink = "#44233a",
  paper = "#ffecc9",
  cream = "#fff8e4";
function label(s: string, x: number, y: number, size: number, color = ink) {
  c.font = "500 " + size + 'px "Pixelify Sans"';
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = color;
  c.fillText(s, x, y);
}
function photo(
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const k = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const a = R(img.naturalWidth * k),
    b = R(img.naturalHeight * k);
  c.save();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  c.drawImage(img, R(x + (w - a) / 2), R(y + (h - b) / 2), a, b);
  c.restore();
}
function camera(tint: string) {
  box(-12, -12, 24, 5, ink);
  box(-20, -8, 40, 24, ink);
  box(-18, -6, 36, 20, cream);
  box(-18, 0, 36, 10, "#a46472");
  box(12, -4, 4, 2, "#de7182");
  oval(0, 4, 10, 10, ink);
  oval(0, 4, 8, 8, tint);
  oval(0, 4, 6, 6, "#69435e");
  box(-4, 0, 3, 3, cream);
  box(-16, -11, 5, 3, ink);
}
function page(i: number, img: HTMLImageElement | undefined, t: number) {
  const entry = album[i],
    right = i % 2;
  const x = right ? 353 : 159;
  box(x - 96, 48, 192, 183, "#cd896b");
  box(x - 96, 45, 192, 183, "#f6ce9d");
  box(x - 96, 43, 192, 182, paper);
  for (let j = 0; j < 7; j++)
    box(
      right ? 257 + j : 254 - j,
      43,
      1,
      182,
      "rgba(121,57,55," + (0.18 - j * 0.023) + ")",
    );
  for (let y = 52; y < 223; y += 8)
    for (let u = 0; u < 22; u++) box(x - 86 + u * 8, y, 1, 1, "#e6bc91");
  if (!entry) {
    heart(x - 20, 100 + sin(t * 2) * 2, 5);
    star(x - 39, 105, 3, "#bf6578");
    star(x + 36, 123, 2, "#bf6578");
    label("Артём и Ливика", x, 155, 16);
    return;
  }
  c.save();
  c.translate(x, 131);
  c.rotate((right ? 1 : -1) * 0.034);
  if (img?.naturalWidth && img.naturalHeight > img.naturalWidth) {
    const hw = Math.max(
      66,
      Math.round((62 * img.naturalWidth) / img.naturalHeight) + 7,
    );
    box(2 - hw, -72, hw * 2, 157, "#c68e73");
    box(-hw, -75, hw * 2, 157, cream);
    box(5 - hw, -70, hw * 2 - 10, 124, entry.tint);
    photo(img, 5 - hw, -70, hw * 2 - 10, 124);
    label(entry.title, 0, 68, 13);
    star(-hw - 9, -26, 3, "#bf6578");
    star(hw + 10, 18, 2, "#bf6578");
  } else {
    box(-78, -67, 161, 145, "#c68e73");
    box(-80, -70, 160, 145, cream);
    box(-74, -64, 148, 109, entry.tint);
    if (img?.naturalWidth) photo(img, -74, -64, 148, 109);
    else {
      c.save();
      c.translate(0, -22);
      camera(entry.tint);
      c.restore();
      label("Скоро здесь будет фото", 0, 15, 11);
      star(-39, -30, 3, cream);
      star(37, -14, 2, cream);
    }
    label(entry.title, 0, 60, 14);
  }
  c.save();
  c.translate(0, -69);
  c.rotate(right ? -0.07 : 0.08);
  box(-24, -5, 48, 11, entry.tape);
  for (let j = -21; j < 24; j += 6) box(j, 0, 2, 2, "#fff7df9c");
  c.restore();
  c.restore();
  const badge = x + (right ? 78 : -78);
  heart(badge - 8, 204 + sin(t * 2 + i), 2);
  label("0" + (i + 1), x, 217, 10, "#a56d62");
}
export class Photos {
  spread = 0;
  zoom = -1;
  before = 0;
  turnAt = -1;
  images = album.map((entry) => {
    const url = files["../Assets/photos/" + entry.file];
    if (!url) return;
    const image = new Image();
    image.src = url;
    return image;
  });
  turn(dir: number, t: number) {
    if (this.zoom >= 0) {
      const i = this.zoom + dir;
      if (this.images[i]?.naturalWidth) {
        this.zoom = i;
        this.spread = Math.floor(i / 2);
        ding();
      }
      return;
    }
    if (
      t - this.turnAt < 0.44 ||
      this.spread + dir < 0 ||
      (this.spread + dir) * 2 >= album.length
    )
      return;
    this.before = this.spread;
    this.spread += dir;
    this.turnAt = t;
    ding();
  }
  draw(
    t: number,
    age: number,
    hit: (x: number, y: number, w: number, h: number, fn: () => void) => void,
    close: () => void,
  ) {
    box(0, 0, 512, 288, "#140e30c9");
    if (this.zoom >= 0) {
      const img = this.images[this.zoom]!;
      const width = Math.min(
        416,
        R((222 * img.naturalWidth) / img.naturalHeight),
      );
      const x = 256 - R(width / 2);
      box(x - 8, 11, width + 16, 238, ink);
      box(x - 5, 14, width + 10, 232, cream);
      photo(img, x, 19, width, 222);
      label(album[this.zoom].title, 256, 266, 16, cream);
      hit(30, 46, 450, 198, close);
    } else {
      label("Наш альбом", 256, 18, 19, cream);
      heart(173, 11, 2);
      heart(323, 11, 2);
      c.save();
      c.translate(0, R(13 * (1 - Math.min(1, age * 4)) ** 2));
      box(50, 39, 412, 205, ink);
      box(53, 36, 406, 204, "#8b3954");
      box(56, 38, 400, 198, "#ca5e71");
      box(59, 41, 394, 192, ink);
      box(244, 220, 24, 22, "#913654");
      const k = Math.min(1, (t - this.turnAt) / 0.44);
      const forward = this.spread > this.before;
      for (const side of [0, 1]) {
        const i =
          (side === Number(forward) || k >= 0.5 ? this.spread : this.before) *
            2 +
          side;
        page(i, this.images[i], t);
        if (k >= 1 && this.images[i]?.naturalWidth)
          hit(66 + side * 194, 53, 184, 162, () => {
            this.zoom = i;
            ding();
          });
      }
      if (k < 1) {
        const old = k < 0.5;
        const i =
          (old ? this.before : this.spread) * 2 + Number(old === forward);
        c.save();
        c.translate(256, 0);
        c.scale(Math.abs(Math.cos(k * Math.PI)), 1);
        c.translate(-256, 0);
        page(i, this.images[i], t);
        box(
          i % 2 ? 257 : 63,
          43,
          192,
          186,
          "rgba(93,42,52," + 0.32 * sin(k * Math.PI) + ")",
        );
        c.restore();
      }
      for (let y = 60; y < 221; y += 29) {
        for (const a of [247, 265]) oval(a, y, 4, 4, ink);
        box(246, y - 2, 20, 5, "#8e5663");
        box(246, y - 2, 20, 2, "#ffda8d");
        box(249, y - 2, 8, 1, cream);
      }
      c.restore();
      label(
        this.spread + 1 + " / " + Math.ceil(album.length / 2),
        256,
        264,
        14,
        cream,
      );
    }
    for (const dir of [-1, 1]) {
      const ok =
        this.zoom >= 0
          ? this.images[this.zoom + dir]?.naturalWidth
          : this.spread + dir >= 0 && (this.spread + dir) * 2 < album.length;
      if (!ok) continue;
      const x = 256 + dir * (this.zoom >= 0 ? 174 : 68);
      box(x - 22, 249, 44, 31, cream);
      box(x - 20, 251, 40, 27, "#a0385d");
      line(x - dir * 3, 258, x + dir * 4, 264, cream, 2);
      line(x + dir * 4, 264, x - dir * 3, 270, cream, 2);
      hit(x - 29, 241, 58, 47, () => this.turn(dir, t));
    }
    box(465, 9, 36, 34, cream);
    box(467, 11, 32, 30, ink);
    line(476, 19, 489, 32, cream, 2);
    line(489, 19, 476, 32, cream, 2);
    hit(454, 0, 58, 50, close);
  }
}
