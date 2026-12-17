import Phaser from "phaser";
import { paint, locations } from "../Locations";
import { person } from "../Characters";
import { save, write, persistent } from "../SaveSystem";
import { unlock, ding, audio } from "../Audio";
import { read } from "../Dialogue";
import chapters from "../Story/chapters.json";
import { use, c, star, heart, box, glow, R, sin } from "../Assets/pixel";
const cream = "#fff3cf",
  pink = "#ff94af",
  ink = "#171128";
function text(
  s: string,
  x: number,
  y: number,
  size = 14,
  color = cream,
  center = false,
) {
  c.font = "500 " + size + 'px "Pixelify Sans"';
  c.textAlign = center ? "center" : "left";
  c.textBaseline = "middle";
  c.fillStyle = ink;
  c.fillText(s, R(x) + 1, R(y) + 1);
  c.fillStyle = color;
  c.fillText(s, R(x), R(y));
}
function frame(x: number, y: number, w: number, h: number) {
  box(x, y + 2, w, h, ink);
  box(x, y, w, h, cream);
  box(x + 2, y + 2, w - 4, h - 4, ink);
  box(x + 4, y + 4, w - 8, h - 8, "#302044");
}
type Mode =
  | "menu"
  | "album"
  | "settings"
  | "play"
  | "dialogue"
  | "memory"
  | "ending"
  | "pause"
  | "confirm";
type Hit = {
  x: number;
  y: number;
  w: number;
  h: number;
  run: () => void;
  index?: number;
};
export default class Story extends Phaser.Scene {
  mode: Mode = "menu";
  t = 0;
  age = 0;
  selection = 0;
  chapter = 0;
  step = 0;
  x = 70;
  cam = 0;
  dir = 0;
  replay = false;
  auto = false;
  hits: Hit[] = [];
  keys = new Set<string>();
  moves = new Map<number, number>();
  lines: string[][] = [];
  line = 0;
  letters = 0;
  fade = 0;
  get ch() {
    return chapters[this.chapter];
  }
  get target() {
    return this.ch.objects[this.step];
  }
  get available() {
    return chapters.some((ch) => ch.id === save.chapter);
  }
  get close() {
    return Math.abs(this.x - Number(this.target[0])) <= 35;
  }
  create() {
    const tex = this.textures.createCanvas("screen", 512, 288)!;
    use(tex.context);
    this.add.image(0, 0, "screen").setOrigin(0);
    const canvas = this.game.canvas;
    const point = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      let x = (e.clientX - b.left) / b.width,
        y = (e.clientY - b.top) / b.height;
      if (matchMedia("(orientation:portrait)").matches) [x, y] = [y, 1 - x];
      return [x * 512, y * 288];
    };
    const find = (e: PointerEvent) => {
      const [u, v] = point(e);
      return this.hits.find(
        ({ x, y, w, h }) => u >= x && u < x + w && v >= y && v < y + h,
      );
    };
    canvas.onpointerdown = (e) => {
      e.preventDefault();
      unlock();
      canvas.setPointerCapture(e.pointerId);
      const [x, y] = point(e);
      if (this.mode === "play" && y > 226 && x < 134) {
        this.moves.set(e.pointerId, x < 68 ? -1 : 1);
        return;
      }
      let hit = find(e);
      if (hit) hit.run();
      else if (["dialogue", "memory", "ending"].includes(this.mode))
        this.advance();
    };
    canvas.onpointermove = (e) => {
      if (e.pointerType === "mouse") {
        const hit = find(e);
        canvas.style.cursor = hit ? "pointer" : "default";
        if (hit?.index !== undefined) this.selection = hit.index;
      }
    };
    canvas.onlostpointercapture =
      canvas.onpointercancel =
      canvas.onpointerup =
        (e) => {
          this.moves.delete(e.pointerId);
        };
    window.onblur = () => {
      this.keys.clear();
      this.moves.clear();
    };
    window.onkeyup = (e) => {
      this.keys.delete(e.code);
    };
    window.onkeydown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      unlock();
      const k = e.code;
      this.keys.add(k);
      if (e.repeat) return;
      if (k === "Escape") {
        this.back();
        return;
      }
      const n = this.hits.filter((h) => h.index !== undefined).length;
      if (n && ["ArrowDown", "KeyS", "ArrowUp", "KeyW"].includes(k)) {
        this.selection =
          (this.selection + (["KeyS", "ArrowDown"].includes(k) ? 1 : n - 1)) %
          n;
        ding();
      } else if (["Enter", "Space", "KeyE"].includes(k)) {
        const hit = this.hits.find((h) => h.index === this.selection);
        if (hit) hit.run();
        else this.advance();
      }
    };
  }
  setMode(mode: Mode) {
    this.auto = false;
    this.mode = mode;
    this.age = 0;
    this.selection = 0;
    this.moves.clear();
    this.hits = [];
    ding();
  }
  back() {
    if (this.mode === "play") this.setMode("pause");
    else if (this.mode === "pause") this.setMode("play");
    else if (["settings", "album", "confirm"].includes(this.mode))
      this.setMode("menu");
  }
  checkpoint() {
    if (!this.replay) {
      save.chapter = this.ch.id;
      save.step = this.step;
      write();
    }
  }
  start(i: number, step = 0, replay = false) {
    this.chapter = i;
    this.step = this.ch.objects[step] ? step : 0;
    this.replay = replay;
    this.x = this.step ? Number(this.ch.objects[this.step - 1][0]) - 12 : 64;
    this.cam = Math.max(0, this.x - 169);
    this.fade = 1;
    this.checkpoint();
    this.setMode("play");
  }
  advance() {
    if (this.mode === "play" && !this.close) {
      this.auto = true;
      return;
    }
    if (this.mode === "play" && this.close) {
      this.lines = read(String(this.target[2]));
      this.line = 0;
      this.letters = 0;
      this.setMode("dialogue");
    } else if (this.mode === "dialogue") {
      const length = this.lines[this.line][1].length;
      if (this.letters < length) {
        this.letters = length;
        return;
      }
      if (++this.line < this.lines.length) {
        this.letters = 0;
        return;
      }
      if (this.step + 1 < this.ch.objects.length) {
        this.step++;
        this.checkpoint();
        this.setMode("play");
      } else {
        if (!save.album.includes(this.ch.id)) save.album.push(this.ch.id);
        if (!this.replay) {
          save.chapter = chapters[this.chapter + 1]?.id || "";
          save.step = 0;
        }
        write();
        this.setMode(
          this.chapter === chapters.length - 1 ? "ending" : "memory",
        );
      }
    } else if (this.mode === "memory" && this.age > 0.4) {
      if (this.replay) this.setMode("album");
      else this.start(this.chapter + 1);
    } else if (this.mode === "ending" && this.age > 0.5) this.setMode("menu");
  }
  row(
    i: number,
    label: string,
    x: number,
    y: number,
    run: () => void,
    enabled = true,
    h = 29,
  ) {
    const on = this.selection === i;
    if (on) heart(x - 25 + sin(this.t * 4), y - 7, 2);
    text(label, x, y, 16, !enabled ? "#a39aba" : on ? "#ffb3b5" : cream);
    this.hits.push({
      x: x - 29,
      y: y - h / 2,
      w: 227,
      h,
      index: i,
      run: () => {
        if (enabled) run();
      },
    });
  }
  menu() {
    paint(locations.river, this.t, 0, true);
    const g = c.createLinearGradient(0, 0, 320, 0);
    g.addColorStop(0, "#160e2ace");
    g.addColorStop(0.45, "#211131a6");
    g.addColorStop(1, "#20103100");
    c.fillStyle = g;
    c.fillRect(0, 0, 320, 288);
    if (this.mode === "menu") {
      c.font = '28px "Press Start 2P"';
      c.textAlign = "left";
      c.textBaseline = "middle";
      for (let [y, col] of [
        [5, ink],
        [3, "#9b4865"],
        [1, "#ffa991"],
        [0, cream],
      ] as const) {
        c.fillStyle = col;
        c.fillText("Our Story", 42, 67 + y);
      }
      star(39, 44, 3);
      star(298, 78, 2);
      star(274, 39, 1);
      box(49, 100, 95, 1, "#e4a3a7");
      box(184, 100, 95, 1, "#e4a3a7");
      heart(156, 93, 2);
      this.row(0, "Начать историю", 93, 137, () =>
        this.available ? this.setMode("confirm") : this.start(0),
      );
      this.row(
        1,
        "Продолжить",
        93,
        167,
        () =>
          this.start(
            chapters.findIndex((ch) => ch.id === save.chapter),
            save.step,
          ),
        this.available,
      );
      this.row(2, "Воспоминания", 93, 197, () => this.setMode("album"));
      this.row(3, "Настройки", 93, 227, () => this.setMode("settings"));
      return;
    }
    frame(106, 27, 300, 234);
    if (this.mode === "settings") {
      text("Настройки", 256, 55, 20, pink, true);
      (["music", "sound", "fast"] as const).forEach((k, i) =>
        this.row(
          i,
          ["Музыка", "Звуки", "Быстрый текст"][i] +
            "   " +
            (save[k] ? "Вкл" : "Выкл"),
          155,
          99 + i * 32,
          () => {
            save[k] = !save[k];
            write();
            ding();
          },
        ),
      );
      this.row(3, "Назад", 155, 221, () => this.back());
    } else if (this.mode === "album") {
      text("Воспоминания", 256, 51, 19, pink, true);
      chapters.forEach((ch, i) => {
        const ok = save.album.includes(ch.id);
        this.row(
          i,
          ok ? ch.title : "• • •",
          154,
          81 + i * Math.min(29, 133 / chapters.length),
          () => this.start(i, 0, true),
          ok,
          Math.min(29, 133 / chapters.length),
        );
      });
      this.row(chapters.length, "Назад", 154, 226, () => this.back());
    } else {
      text("Начать заново?", 256, 80, 20, pink, true);
      text("Воспоминания сохранятся", 256, 110, 14, cream, true);
      this.row(0, "Назад", 170, 160, () => this.back());
      this.row(1, "Начать", 170, 197, () => this.start(0));
    }
  }
  world(dt: number) {
    const place = locations[this.ch.place],
      last = Number(this.ch.objects.at(-1)![0]);
    const held = (a: string, b: string) =>
      Number(this.keys.has(a) || this.keys.has(b));
    if (
      this.moves.size ||
      [...this.keys].some((k) =>
        ["KeyD", "KeyA", "ArrowRight", "ArrowLeft"].includes(k),
      )
    )
      this.auto = false;
    if (this.auto && this.close) {
      this.auto = false;
      this.advance();
    }
    this.dir = this.auto
      ? Math.sign(Number(this.target[0]) - this.x)
      : this.mode === "play"
        ? ([...this.moves.values()].at(-1) ??
          held("KeyD", "ArrowRight") - held("KeyA", "ArrowLeft"))
        : 0;
    this.x = Phaser.Math.Clamp(this.x + this.dir * dt * 103, 20, last - 21);
    let cinema =
      this.mode === "dialogue" ||
      this.mode === "memory" ||
      this.mode === "ending";
    const goal = Phaser.Math.Clamp(this.x - (cinema ? 239 : 173), 0, 404);
    this.cam =
      R((this.cam + (goal - this.cam) * (1 - Math.exp(-dt * 5))) * 100) / 100;
    paint(place, this.t, this.cam, false, this.step > 0 || cinema);
    const ax = this.x - this.cam,
      bx = last - this.cam;
    if (cinema && this.step === this.ch.objects.length - 1) {
      glow(bx - 10, 177, 63, "#ff976f4b");
      if (this.age > 0.45) heart(bx - 18, 139 + sin(this.t * 3) * 2, 2);
    }
    const seated = cinema && this.ch.id === "kiss" && this.step === 2;
    person(
      seated ? bx - 22 : ax,
      seated ? 201 : 213,
      false,
      this.t,
      this.dir,
      false,
      1.5,
    );
    person(bx, seated ? 201 : 213, true, this.t, 0, false, 1.5);
    if (cinema && this.step === this.ch.objects.length - 1) {
      const k = Math.min(1, this.age * 1.8);
      box(0, 0, 512, 16 * k, ink);
      if (this.mode === "dialogue") box(0, 288 - 6 * k, 512, 6 * k, ink);
      if (this.ch.id === "stars") {
        for (let j = 0; j < 5; j++) {
          const d = ((this.age + j * 0.64) % 3.2) * 104;
          if (d < 180) star(95 + j * 78 - d * 0.32, 30 + d * 0.5, 1, pink);
        }
      }
    }
    if (this.mode === "pause") {
      frame(131, 68, 250, 152);
      text("Пауза", 256, 96, 20, pink, true);
      this.row(0, "Продолжить", 185, 141, () => this.back());
      this.row(1, "В меню", 185, 178, () => this.setMode("menu"));
    } else if (this.mode === "play") {
      box(11, 10, 241, 43, "#19132ee3");
      box(11, 10, 3, 43, pink);
      text(this.ch.title, 21, 23, 14);
      text(String(this.target[1]), 21, 41, 12, pink);
      for (let i = 0; i < this.ch.objects.length; i++)
        if (i < this.step) heart(209 + i * 12, 20);
        else box(210 + i * 12, 21, 6, 5, "#655479");
      frame(465, 10, 36, 34);
      box(478, 20, 3, 13, cream);
      box(485, 20, 3, 13, cream);
      this.hits.push({ x: 454, y: 0, w: 58, h: 58, run: () => this.back() });
      let u = Number(this.target[0]) - this.cam,
        v = 145 + sin(this.t * 3) * 3;
      if (u > 490 || u < 20)
        text(u > 490 ? ">>" : "<<", u > 490 ? 473 : 13, 131, 17);
      else {
        glow(u, v, 22, "#ffbb5688");
        star(u, v, 4);
        if (this.close) {
          frame(u - 12, v - 37, 24, 24);
          text("E", u, v - 25, 15, cream, true);
        }
        this.hits.push({
          x: u - 40,
          y: 95,
          w: 80,
          h: 120,
          run: () => (this.close ? this.advance() : (this.auto = true)),
        });
      }
      if (matchMedia("(pointer:coarse)").matches || navigator.maxTouchPoints) {
        for (const [x, l] of [
          [14, "<"],
          [74, ">"],
          [450, "E"],
        ] as const) {
          frame(x, 231, 48, 44);
          text(
            l,
            x + 24,
            253,
            21,
            this.close && l === "E" ? pink : cream,
            true,
          );
        }
        this.hits.push({
          x: 420,
          y: 219,
          w: 92,
          h: 69,
          run: () => (this.close ? this.advance() : (this.auto = true)),
        });
      } else
        text(
          "A / D   Движение      E   Действие      Esc   Пауза",
          256,
          264,
          12,
          cream,
          true,
        );
      if (this.age < 2 && this.step === 0) {
        c.globalAlpha = Math.min(1, 2 - this.age);
        text(place.caption, 256, 90, 20, cream, true);
        c.globalAlpha = 1;
      }
    } else if (this.mode === "dialogue") {
      const [who, s] = this.lines[this.line];
      this.letters = Math.min(
        s.length,
        this.letters + dt * (save.fast ? 88 : 28),
      );
      frame(21, 211, 470, 70);
      if (who) text(who, 37, 225, 13, pink);
      let y = who ? 245 : 236,
        row = "";
      c.font = '500 14px "Pixelify Sans"';
      for (const word of s.slice(0, this.letters).split(" ")) {
        if (c.measureText(row + word).width > 419) {
          text(row, 37, y);
          y += 17;
          row = "";
        }
        row += word + " ";
      }
      text(row, 37, y);
      star(472, 265 + sin(this.t * 4), 2, pink);
    } else {
      box(0, 0, 512, 288, "#140f2a72");
      glow(256, 80, 55, "#fa708654");
      heart(240, 65, 4);
      text(
        this.mode === "ending" ? "Our Story" : this.ch.title,
        256,
        122,
        23,
        cream,
        true,
      );
      text(
        this.mode === "ending"
          ? "Вернуться в меню"
          : this.replay
            ? "К воспоминаниям"
            : "Воспоминание открыто   >",
        256,
        245,
        15,
        pink,
        true,
      );
    }
  }
  update(_: number, delta: number) {
    let dt = Math.min(0.06, delta / 1000);
    this.t += dt;
    this.age += dt;
    this.hits = [];
    const menu = ["menu", "album", "settings", "confirm"].includes(this.mode);
    if (menu) this.menu();
    else this.world(dt);
    if (!persistent) text("Сохранение недоступно", 256, 7, 10, pink, true);
    if (this.fade > 0) {
      c.globalAlpha = this.fade;
      box(0, 0, 512, 288, ink);
      c.globalAlpha = 1;
      this.fade -= dt * 2;
    }
    audio(
      menu ? chapters[0].music : this.ch.music,
      menu || this.ch.place === "river",
      !menu && !!this.dir,
      this.mode === "dialogue" &&
        this.letters < this.lines[this.line][1].length,
    );
  }
}
