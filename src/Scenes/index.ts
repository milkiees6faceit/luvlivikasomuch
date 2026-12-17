import { Photos } from "./photos";
import { published, refresh, offline } from "../SaveSystem/mail";
import { Letter } from "./letter";
import { Online } from "./online";
import { snow } from "../Locations/winter";
import Phaser from "phaser";
import { paint, locations } from "../Locations";
import { person } from "../Characters";
import { save, write, persistent } from "../SaveSystem";
import { unlock, ding, audio } from "../Audio";
import { read } from "../Dialogue";
import chapters from "../Story/chapters.json";
import { line, use, c, star, heart, box, glow, R, sin } from "../Assets/pixel";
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
  | "photos"
  | "album"
  | "settings"
  | "play"
  | "embrace"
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
  chat = new Online();
  photos = new Photos();
  letter?: Letter;
  fromMenu = false;
  t = 0;
  age = 0;
  selection = 0;
  chapter = 0;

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
  get available() {
    return chapters.some((ch) => ch.id === save.chapter);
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
    let swipe: { id: number; x: number; y: number } | undefined;
    canvas.onpointerdown = (e) => {
      e.preventDefault();
      unlock();
      canvas.setPointerCapture(e.pointerId);
      const [x, y] = point(e);
      if (
        this.mode === "play" &&
        this.ch.id !== "online" &&
        y > 226 &&
        x < 134
      ) {
        this.moves.set(e.pointerId, x < 68 ? -1 : 1);
        return;
      }
      if (this.mode === "photos" && y > 50 && y < 238) {
        swipe = { id: e.pointerId, x, y };
        return;
      }
      let hit = find(e);
      if (hit) hit.run();
      else if (this.mode === "play" && this.ch.id === "online") this.advance();
      else if (["dialogue", "memory"].includes(this.mode)) this.advance();
    };
    canvas.onpointermove = (e) => {
      if (e.pointerType === "mouse") {
        const hit = find(e);
        canvas.style.cursor = hit ? "pointer" : "default";
        if (hit?.index !== undefined) this.selection = hit.index;
      }
    };
    canvas.onpointerup = (e) => {
      this.moves.delete(e.pointerId);
      if (this.mode === "photos" && swipe?.id === e.pointerId) {
        const [x, y] = point(e),
          dx = x - swipe.x;
        if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(y - swipe.y))
          this.photos.turn(dx < 0 ? 1 : -1, this.t);
        else if (Math.abs(dx) < 10 && Math.abs(y - swipe.y) < 10)
          find(e)?.run();
        swipe = undefined;
      }
    };
    canvas.onlostpointercapture = canvas.onpointercancel = (e) => {
      this.moves.delete(e.pointerId);
      if (swipe?.id === e.pointerId) swipe = undefined;
    };
    window.onblur = () => {
      this.keys.clear();
      this.moves.clear();
    };
    window.onkeyup = (e) => {
      this.keys.delete(e.code);
    };
    window.onkeydown = (e) => {
      if (document.querySelector(".reply")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      unlock();
      const k = e.code;
      this.keys.add(k);
      if (e.repeat) return;
      if (k === "Escape") {
        this.back();
        return;
      }
      if (this.mode === "photos") {
        if (["ArrowLeft", "KeyA"].includes(k)) this.photos.turn(-1, this.t);
        if (["ArrowRight", "KeyD", "Enter", "KeyE", "Space"].includes(k))
          this.photos.turn(1, this.t);
        return;
      }
      if (this.mode === "ending" && ["ArrowLeft", "ArrowRight"].includes(k)) {
        this.letter?.turn(k === "ArrowRight" ? 1 : -1);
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
    if (this.mode === "photos") {
      if (this.photos.zoom >= 0) this.photos.zoom = -1;
      else {
        this.setMode("menu");
        this.selection = 3;
      }
      return;
    }
    if (this.mode === "ending")
      this.setMode(this.replay && !this.fromMenu ? "album" : "menu");
    else if (this.mode === "play") this.setMode("pause");
    else if (this.mode === "pause") this.setMode("play");
    else if (["settings", "album", "confirm"].includes(this.mode))
      this.setMode("menu");
  }
  start(i: number, replay = false) {
    this.chapter = i;
    if (this.ch.id === "online") {
      this.chat = new Online();
      this.dir = 0;
    }
    this.replay = replay;
    this.x = 64;
    this.cam = 0;
    this.fade = 1;
    if (!replay) {
      save.chapter = this.ch.id;
      write();
    }
    this.setMode("play");
  }
  finish() {
    if (!save.album.includes(this.ch.id)) save.album.push(this.ch.id);
    if (!this.replay) save.chapter = chapters[this.chapter + 1]?.id || "";
    write();
    if (this.chapter === chapters.length - 1) this.showLetter();
    else this.setMode("memory");
  }
  showLetter(fromMenu = false) {
    this.fromMenu = fromMenu;
    this.letter = new Letter(fromMenu ? published : null);
    this.dir = 0;
    this.setMode("ending");
  }
  advance() {
    if (this.mode === "play") {
      if (this.ch.id === "online") {
        if (this.chat.next()) this.finish();
        return;
      }
      this.auto = true;
      return;
    }
    if (this.mode === "dialogue") {
      const length = this.lines[this.line][1].length;
      if (this.letters < length) {
        this.letters = length;
        return;
      }
      if (++this.line < this.lines.length) {
        this.letters = 0;
        return;
      }
      if (this.ch.kiss) this.setMode("embrace");
      else this.finish();
    } else if (this.mode === "memory" && this.age > 0.4) {
      if (this.replay) this.setMode("album");
      else this.start(this.chapter + 1);
    } else if (this.mode === "ending" && this.age > 0.35) this.letter?.action();
  }
  row(
    i: number,
    label: string,
    x: number,
    y: number,
    run: () => void,
    enabled = true,
    h = 28,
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
    if (this.mode === "photos") {
      this.photos.draw(
        this.t,
        this.age,
        (x, y, w, h, run) => this.hits.push({ x, y, w, h, run }),
        () => this.back(),
      );
      return;
    }
    const g = c.createLinearGradient(0, 0, 320, 0);
    g.addColorStop(0, "#160e2ace");
    g.addColorStop(0.45, "#211131a6");
    g.addColorStop(1, "#20103100");
    c.fillStyle = g;
    c.fillRect(0, 0, 320, 288);
    if (this.mode === "menu") {
      if (!document.hidden) void refresh();
      if (published)
        this.row(5, "От Ливики", 93, 266, () => {
          this.chapter = chapters.length - 1;
          this.replay = true;
          this.x = this.ch.meetX! - 21;
          this.cam = 404;
          this.showLetter(true);
        });
      else if (offline) text("Почта недоступна", 93, 269, 12);
      else if (this.selection > 4) this.selection = 0;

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
      this.row(0, "Начать историю", 93, 126, () =>
        this.available ? this.setMode("confirm") : this.start(0),
      );
      this.row(
        1,
        "Продолжить",
        93,
        154,
        () => this.start(chapters.findIndex((ch) => ch.id === save.chapter)),
        this.available,
      );
      this.row(2, "Воспоминания", 93, 182, () => this.setMode("album"));
      this.row(3, "Альбом", 93, 210, () => {
        this.photos.spread = 0;
        this.photos.turnAt = -1;
        this.setMode("photos");
      });
      this.row(4, "Настройки", 93, 238, () => this.setMode("settings"));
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
      const unlocked = save.album.includes(chapters[chapters.length - 1].id);
      const count = chapters.length + Number(unlocked);
      const gap = Math.min(28, 146 / count);
      chapters.forEach((ch, i) => {
        const ok =
          save.album.includes(ch.id) ||
          (ch.id === "online" && save.album.includes("kiss"));
        this.row(
          i,
          ok ? ch.title : "• • •",
          154,
          77 + i * gap,
          () => this.start(i, true),
          ok,
          gap,
        );
      });
      if (unlocked)
        this.row(
          chapters.length,
          "Письмо Ливике",
          154,
          77 + chapters.length * gap,
          () => {
            this.chapter = chapters.length - 1;
            this.replay = true;
            this.x = this.ch.meetX! - 21;
            this.cam = 404;
            this.showLetter();
          },
          true,
          gap,
        );
      this.row(count, "Назад", 154, 235, () => this.back());
    } else {
      text("Начать заново?", 256, 80, 20, pink, true);
      text("Воспоминания сохранятся", 256, 110, 14, cream, true);
      this.row(0, "Назад", 170, 160, () => this.back());
      this.row(1, "Начать", 170, 197, () => this.start(0));
    }
  }
  world(dt: number) {
    if (this.ch.id === "online") {
      if (this.mode === "play" && this.chat.tick(dt)) this.finish();
      this.chat.draw(this.t);
      this.controls();
      if (this.mode === "memory") this.result();
      return;
    }
    const place = locations[this.ch.place],
      last = this.ch.meetX!;
    const held = (a: string, b: string) =>
      Number(this.keys.has(a) || this.keys.has(b));
    if (
      this.moves.size ||
      [...this.keys].some((k) =>
        ["KeyD", "KeyA", "ArrowRight", "ArrowLeft"].includes(k),
      )
    )
      this.auto = false;
    this.dir = this.auto
      ? 1
      : this.mode === "play"
        ? ([...this.moves.values()].at(-1) ??
          held("KeyD", "ArrowRight") - held("KeyA", "ArrowLeft"))
        : 0;
    this.x = Phaser.Math.Clamp(this.x + this.dir * dt * 103, 20, last - 21);
    if (this.mode === "play" && this.x >= last - 21) {
      this.dir = 0;
      this.lines = read(this.ch.dialogue!);
      this.letters = 0;
      this.line = 0;
      this.setMode("dialogue");
    }
    const winter = this.ch.place === "winter";
    if (this.mode === "embrace" && this.age > (winter ? 5 : 2.3)) this.finish();
    const cinema = this.mode !== "play" && this.mode !== "pause";
    const goal = Phaser.Math.Clamp(this.x - (cinema ? 239 : 173), 0, 404);
    this.cam =
      R((this.cam + (goal - this.cam) * (1 - Math.exp(-dt * 5))) * 100) / 100;
    paint(place, this.t, this.cam, false, true);
    const ax = this.x - this.cam,
      bx = last - this.cam;
    if (winter) {
      const center = (ax + bx) / 2;
      const zoom = cinema
        ? this.mode === "dialogue"
          ? Math.min(1, this.age / 0.65)
          : 1
        : 0;
      const size = 1.5 + zoom;
      const pose =
        this.mode === "embrace" ? this.age : this.mode === "ending" ? 5 : 0;
      const ease = (n: number) =>
        Phaser.Math.Easing.Sine.InOut(Phaser.Math.Clamp(n, 0, 1));
      const hug = ease(pose / 0.9);
      const kiss = ease((pose - 2.1) / 0.75) * ease((4.65 - pose) / 0.6);
      const gap = (7 - 1.3 * hug - 0.8 * kiss) * size;
      const left = cinema ? center - gap : ax,
        right = cinema ? center + gap : bx;
      const y = 213 - zoom * 6;
      person(
        left,
        y,
        false,
        this.t,
        this.dir,
        false,
        size,
        "winter",
        kiss > 0.8,
      );
      person(right, y, true, this.t, 0, false, size, "winter", kiss > 0.8);
      if (hug > 0) {
        for (const sign of [-1, 1]) {
          const x = sign === 1 ? left : right;
          const shoulder = y - (sign === 1 ? 14 : 12) * size;
          const reach = x + sign * gap * 1.6 * hug;
          const end = shoulder + (1 - hug) * 14 + sign * 3;
          line(x - 3, shoulder, reach - 3, end, "#070913", 8);
          line(x - 2, shoulder + 1, reach - 2, end + 1, "#303340", 5);
          box(reach - 2, end + 1, 5, 5, "#ffc097");
        }
        if (pose > 2.55) heart(center - 8, 118 + sin(this.t * 3) * 2, 2);
      }
      snow(this.t, this.cam, true);
    } else {
      if (cinema) {
        glow(bx - 10, 177, 63, "#ff976f4b");
        if (this.age > 0.45) heart(bx - 18, 139 + sin(this.t * 3) * 2, 2);
      }
      const seated = cinema && this.ch.id === "kiss";
      const y = seated ? 201 : 213;
      const embrace = this.mode === "embrace";
      const lean = embrace
        ? Phaser.Math.Easing.Sine.InOut(
            Phaser.Math.Clamp(Math.min(this.age, 2.3 - this.age) / 0.65, 0, 1),
          )
        : 0;
      person(
        ax + lean * 3,
        y,
        false,
        this.t,
        this.dir,
        false,
        1.5,
        "",
        lean > 0.85,
      );
      person(
        bx - lean * 3,
        y,
        true,
        this.t,
        0,
        false,
        1.5,
        this.ch.outfit,
        lean > 0.85,
      );
    }
    if (!cinema && bx < 490) text("Ливика", bx, 158, 13, cream, true);
    if (this.mode === "embrace") {
      for (let i = 0; i < 3; i++) {
        const t = this.age - (winter ? 2.6 : 0.4) - i * 0.28;
        if (t > 0 && t < 1.35) {
          c.globalAlpha = Math.min(1, (1.35 - t) * 3);
          heart(bx - 15 + (i - 1) * t * 24, (winter ? 120 : 147) - t * 39);
          c.globalAlpha = 1;
        }
      }
    }
    if (cinema) {
      const k = Math.min(1, this.age * 1.8);
      box(0, 0, 512, 16 * k, ink);
      if (this.mode === "dialogue") box(0, 288 - 6 * k, 512, 6 * k, ink);
    }
    this.controls();
    if (this.mode === "pause") return;
    if (this.mode === "play") {
      if (bx < 512)
        this.hits.push({
          x: bx - 36,
          y: 133,
          w: 72,
          h: 88,
          run: () => this.advance(),
        });
      if (matchMedia("(pointer:coarse)").matches || navigator.maxTouchPoints) {
        for (const [x, l] of [
          [14, "<"],
          [74, ">"],
          [450, "E"],
        ] as const) {
          frame(x, 231, 48, 44);
          text(l, x + 24, 253, 21, this.auto && l === "E" ? pink : cream, true);
        }
        this.hits.push({
          x: 420,
          y: 219,
          w: 92,
          h: 69,
          run: () => this.advance(),
        });
      } else
        text(
          "A / D   Движение      E   Идти к Ливике      Esc   Пауза",
          256,
          264,
          12,
          cream,
          true,
        );
    } else if (this.mode === "dialogue") {
      const [who, s] = this.lines[this.line];
      this.letters = Math.min(
        s.length,
        this.letters + dt * (save.fast ? 88 : 28),
      );
      frame(21, 211, 470, 70);
      if (who) text(who, 37, 225, 13, who === "Ливика" ? pink : "#95ceff");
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
    } else if (this.mode === "ending") {
      this.letter?.draw(
        this.t,
        dt,
        this.age,
        (x, y, w, h, run) => this.hits.push({ x, y, w, h, run }),
        () => this.back(),
      );
    } else if (this.mode !== "embrace") {
      this.result();
    }
  }
  result() {
    box(0, 0, 512, 288, "#140f2a72");
    glow(256, 80, 55, "#fa708654");
    heart(240, 65, 4);
    text(this.ch.title, 256, 108, 23, cream, true);
    text(
      this.replay ? "К воспоминаниям" : "Воспоминание открыто   >",
      256,
      245,
      15,
      pink,
      true,
    );
  }
  controls() {
    if (this.mode === "pause") {
      frame(131, 68, 250, 152);
      text("Пауза", 256, 96, 20, pink, true);
      this.row(0, "Продолжить", 185, 141, () => this.back());
      this.row(1, "В меню", 185, 178, () => this.setMode("menu"));
    }
    if (this.mode === "play") {
      box(11, 10, 183, 27, "#19132ee3");
      box(11, 10, 3, 27, pink);
      text(this.ch.title, 21, 24, 14);
      frame(465, 10, 36, 34);
      box(478, 20, 3, 13, cream);
      box(485, 20, 3, 13, cream);
      this.hits.push({ x: 454, y: 0, w: 58, h: 58, run: () => this.back() });
    }
  }
  update(_: number, delta: number) {
    let dt = Math.min(0.06, delta / 1000);
    this.t += dt;
    this.age += dt;
    this.hits = [];
    const menu = ["menu", "photos", "album", "settings", "confirm"].includes(
      this.mode,
    );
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
