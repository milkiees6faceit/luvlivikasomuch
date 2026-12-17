import {
  published,
  refresh,
  writeLetter,
  offline,
  type Published,
} from "../SaveSystem/mail";
import { box, c, glow, heart, line, oval, R, sin, star } from "../Assets/pixel";
import { ding } from "../Audio";
import { message } from "../Dialogue/lines.json";
import "./reply.css";

const ink = "#542c43",
  cream = "#fff0cc",
  rose = "#cf4967";
const smooth = (n: number) => {
  const k = Math.max(0, Math.min(1, n));
  return k * k * (3 - 2 * k);
};
function label(s: string, x: number, y: number, size: number, color = cream) {
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = "500 " + size + 'px "Pixelify Sans"';
  c.fillStyle = color;
  c.fillText(s, R(x), R(y));
}
function sheet() {
  box(-181, -102, 362, 208, "#311c3c");
  box(-178, -102, 356, 204, "#d78e79");
  box(-178, -102, 356, 200, cream);
  for (const y of [-94, 91]) box(-169, y, 338, 1, "#cd9278");
  for (const x of [-170, 169]) box(x, -94, 1, 186, "#cd9278");
  for (const x of [-169, 168]) for (const y of [-93, 91]) star(x, y, 3, rose);
}
function pages(content: string) {
  c.font = '500 15px "Pixelify Sans"';
  const result: string[][] = [];
  for (const section of (content.trim() || "Для тебя…").split(/\n{2,}/)) {
    const lines: string[] = [];
    for (const paragraph of section.split("\n")) {
      let row = "";
      for (const word of paragraph.split(" ")) {
        const next = row ? row + " " + word : word;
        if (c.measureText(next).width <= 300) {
          row = next;
          continue;
        }
        if (row) lines.push(row);
        row = "";
        for (const ch of word) {
          if (c.measureText(row + ch).width > 300) {
            lines.push(row);
            row = "";
          }
          row += ch;
        }
      }
      lines.push(row);
    }
    for (let i = 0; i < lines.length; i += 6)
      result.push(lines.slice(i, i + 6));
  }
  return result;
}
function envelope(t: number, elapsed: number) {
  const open = smooth(elapsed / 0.65),
    rise = smooth((elapsed - 0.55) / 0.5),
    expand = smooth((elapsed - 1) / 0.58);
  const y = R(118 + sin(t * 2.2) * 3 + open * 19 + expand * 180);
  c.save();
  c.translate(256, y);
  box(-84, -3, 168, 102, ink);
  box(-81, 0, 162, 96, "#b74966");
  function flap() {
    const height = R(Math.cos(Math.PI * open) * 58);
    for (let j = 0; j <= Math.abs(height); j++) {
      const width = 81 - R((j / Math.max(1, Math.abs(height))) * 79);
      box(
        -width,
        j * Math.sign(height),
        width * 2,
        1,
        height > 0 ? "#ffd6b4" : "#ee857f",
      );
    }
    line(-81, 0, 0, height, "#ffe2bc", 2);
    line(80, 0, 0, height, "#ffe2bc", 2);
  }
  if (open > 0.49) flap();
  if (rise > 0 && expand === 0) {
    c.save();
    c.translate(0, 49 - 92 * rise);
    c.scale(0.41, 0.41);
    sheet();
    heart(-12, -20, 3);
    c.restore();
  }
  for (let i = 0; i < 96; i++) {
    const w = Math.min(81, R(i * 1.47));
    box(-81, i, w, 1, "#ffab99");
    box(81 - w, i, w, 1, "#f39991");
    if (i >= 42)
      box(-R((i - 42) * 1.5), i, R((i - 42) * 1.5) * 2, 1, "#ffc4a1");
  }
  if (open <= 0.49) flap();
  if (open < 0.32) {
    oval(0, 57, 18, 18, "#9a3453");
    oval(0, 55, 16, 16, "#d93e61");
    oval(0, 55, 13, 13, "#ad2449");
    heart(-8, 48, 2);
  }
  c.restore();
  if (expand > 0) {
    c.save();
    c.translate(256, 94 + expand * 24);
    const size = 0.41 + 0.59 * expand;
    c.scale(size, size);
    sheet();
    c.restore();
  }
}
const key = "our-story:reply:1";
export function reply(existing: Published | null, done: () => void) {
  if (document.querySelector(".reply")) return;
  const root = document.createElement("div");
  root.className = "reply";
  root.innerHTML = `
<section role="dialog" aria-modal="true" aria-label="Ответ Артёму">
<header>Ответ Артёму<button aria-label="Закрыть">×</button></header>
<textarea aria-label="Твой ответ" placeholder="Напиши здесь…" maxlength="5000"></textarea>
<div class="access" hidden><label>Код Ливики<input type="password" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Введи код"></label></div>
<output aria-live="polite"></output>
<footer><button>Черновик</button><button>Скопировать</button><button>Поделиться</button><button>Опубликовать</button></footer>
<footer hidden><button>Назад</button><button>Снять</button><button>Всем на сайте</button></footer>
</section>`;
  document.body.append(root);
  const input = root.querySelector("textarea")!,
    status = root.querySelector("output")!,
    code = root.querySelector("input")!;
  const [close, save, copy, share, publish, back, remove, submit] = Array.from(
    root.querySelectorAll("button"),
  );
  const [edit, confirm] = Array.from(root.querySelectorAll("footer"));
  const access = root.querySelector<HTMLElement>(".access")!;
  const warning = "После публикации ответ увидят все посетители сайта.";
  status.value = warning;
  if (existing) publish.textContent = "Изменить";
  remove.hidden = !existing;
  let busy = false;
  const resize = () => {
    const v = window.visualViewport;
    root.style.height = (v?.height ?? innerHeight) + "px";
    root.style.top = (v?.offsetTop ?? 0) + "px";
  };
  resize();
  visualViewport?.addEventListener("resize", resize);
  visualViewport?.addEventListener("scroll", resize);
  try {
    input.value = existing?.body ?? localStorage.getItem(key) ?? "";
  } catch {
    input.value = existing?.body ?? "";
    status.value = "Хранилище недоступно. Скопируй ответ.";
  }
  const update = () => {
    for (const b of [copy, save, share, publish])
      b.disabled = !input.value.trim();
  };
  input.oninput = () => {
    update();
    status.value = warning;
  };
  update();
  function dismiss() {
    if (busy) return;
    code.value = "";
    visualViewport?.removeEventListener("resize", resize);
    visualViewport?.removeEventListener("scroll", resize);
    input.blur();
    root.remove();
    ding();
  }
  close.onclick = dismiss;
  root.onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === "Escape") dismiss();
  };
  save.onclick = () => {
    try {
      localStorage.setItem(key, input.value);
      status.value = "Черновик сохранён только на этом устройстве.";
      ding();
    } catch {
      status.value = "Не удалось сохранить. Скопируй ответ.";
    }
  };
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(input.value);
      status.value = "Ответ скопирован.";
    } catch {
      input.focus();
      input.select();
      status.value = "Текст выделен. Выбери «Копировать».";
    }
  };
  share.hidden = !navigator.share;
  share.onclick = async () => {
    try {
      await navigator.share({ text: input.value });
    } catch {
      status.value = "Отправка отменена. Ответ можно скопировать.";
    }
  };

  function stage(verify: boolean) {
    edit.hidden = verify;
    confirm.hidden = !verify;
    access.hidden = !verify;
    input.readOnly = verify;
    status.value = verify
      ? existing
        ? "Это заменит письмо для всех посетителей сайта."
        : "Письмо будет видно всем. Код нужен для публикации."
      : warning;
    if (verify) code.focus();
    else {
      code.value = "";
      input.focus();
    }
  }
  publish.onclick = () => stage(true);
  back.onclick = () => stage(false);
  async function submitReply(deleting: boolean) {
    if (busy) return;
    if (!code.value.trim()) {
      status.value = "Введи код Ливики.";
      code.focus();
      return;
    }
    if (deleting && !window.confirm("Снять письмо с публикации для всех?"))
      return;
    busy = true;
    for (const btn of [submit, back, remove, close]) btn.disabled = true;
    status.value = "Сохраняю…";
    try {
      await writeLetter(
        code.value,
        deleting ? null : input.value.trim(),
        existing?.revision ?? null,
      );
      busy = false;
      dismiss();
      done();
    } catch (e) {
      const error = e instanceof Error ? e.message : "";
      if (error === "reply_changed") {
        await refresh(true);
        status.value =
          "Ответ уже изменён. Скопируй текст и открой письмо заново.";
      } else
        status.value =
          error === "invalid_code"
            ? "Неверный код. Попробуй ещё раз."
            : "Не удалось подтвердить запись. Проверь связь и обнови страницу.";
    } finally {
      busy = false;
      for (const btn of [submit, back, remove, close]) btn.disabled = false;
    }
  }
  submit.onclick = () => void submitReply(false);
  remove.onclick = () => void submitReply(true);
  input.focus();
}
type Button = (
  x: number,
  y: number,
  w: number,
  h: number,
  action: () => void,
) => void;
export class Letter {
  elapsed = -1;
  page = 0;
  sheets: string[][];
  notice = "";
  constructor(private entry: Published | null = null) {
    this.sheets = pages(entry?.body ?? message);
    void refresh(true);
  }
  edit() {
    reply(this.entry, () => {
      this.entry = published;
      this.sheets = pages(this.entry?.body ?? message);
      this.page = 0;
      this.notice = offline
        ? "Сохранено. Обнови страницу."
        : published
          ? "Ответ опубликован"
          : "Ответ снят с публикации";
    });
  }
  open() {
    if (this.elapsed === -1) {
      this.elapsed = 0;
      ding();
    }
  }
  turn(dir: number) {
    if (this.elapsed < 1.58) return;
    this.page = Math.max(0, Math.min(this.sheets.length - 1, this.page + dir));
    ding();
  }
  action() {
    if (this.elapsed < 0) this.open();
    else if (this.elapsed >= 1.58) {
      if (this.page < this.sheets.length - 1) this.turn(1);
      else this.edit();
    }
  }
  draw(t: number, dt: number, age: number, hit: Button, exit: () => void) {
    if (this.entry && !offline && this.entry.revision !== published?.revision) {
      this.entry = published;
      this.page = 0;
      this.sheets = pages(this.entry?.body ?? message);
    }
    if (this.elapsed >= 0) this.elapsed += dt;
    const ready = this.elapsed >= 1.58;
    c.save();
    c.globalAlpha = smooth(age / 0.5);
    box(0, 0, 512, 288, "#140e32cf");
    glow(256, 131, 160, "#f7899455");
    for (let i = 0; i < 20; i++) {
      const x = 22 + ((i * 73) % 472),
        y = 40 + ((i * 41) % 210);
      star(x, y + 4 * sin(t + i), sin(t * 2 + i) > 0.4 ? 2 : 1, "#ffd6a6");
    }
    if (!ready) {
      envelope(t, this.elapsed);
      if (this.elapsed < 0) {
        label(this.entry ? "От Ливики" : "Для Ливики", 256, 65, 23);
        label("Нажми, чтобы открыть", 256, 247 + sin(t * 3) * 2, 15);
        if (age > 0.35) hit(55, 42, 402, 230, () => this.open());
      }
    } else {
      c.save();
      c.translate(256, 118);
      sheet();
      c.restore();
      label(this.entry ? "Артёму" : "Ливике", 256, 47, 19, ink);
      heart(252, 61);
      const rows = this.sheets[this.page];
      rows.forEach((s, i) =>
        label(s, 256, 129 + (i - (rows.length - 1) / 2) * 19, 15, ink),
      );
      if (this.sheets.length > 1) {
        label(this.page + 1 + " / " + this.sheets.length, 256, 198, 12, rose);
        for (const dir of [-1, 1]) {
          if (!this.sheets[this.page + dir]) continue;
          const x = 256 + dir * 135;
          label(dir === 1 ? ">" : "<", x, 194, 20, ink);
          hit(x - 23, 173, 46, 46, () => this.turn(dir));
        }
      }
      if (this.page === this.sheets.length - 1)
        label(this.entry ? "Ливика" : "Артём", 388, 197, 14, rose);
      const alternate = this.entry || published;
      const x = alternate ? 72 : 159;
      box(x, 232, 194, 40, ink);
      box(x, 229, 194, 39, cream);
      box(x + 2, 231, 190, 35, "#ac385e");
      heart(x + 13, 242, 2);
      label(this.entry ? "Изменить ответ" : "Оставить ответ", x + 107, 249, 16);
      hit(x, 224, 194, 48, () => this.edit());
      if (alternate) {
        box(275, 229, 166, 39, cream);
        box(277, 231, 162, 35, ink);
        label(this.entry ? "Письмо Ливике" : "От Ливики", 358, 249, 15);
        hit(275, 224, 166, 48, () => {
          this.entry = this.entry ? null : published;
          this.page = 0;
          this.elapsed = -1;
          this.notice = "";
          this.sheets = pages(this.entry?.body ?? message);
          ding();
        });
      }
      if (this.notice) label(this.notice, 256, 280, 12);
    }
    box(465, 10, 36, 34, cream);
    box(467, 12, 32, 30, ink);
    line(476, 20, 489, 33, cream, 2);
    line(489, 20, 476, 33, cream, 2);
    hit(455, 0, 57, 53, exit);
    c.restore();
  }
}
