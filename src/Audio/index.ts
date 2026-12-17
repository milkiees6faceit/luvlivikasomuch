import { save } from "../SaveSystem";
let ctx: AudioContext | undefined, bed: GainNode, filter: BiquadFilterNode;
let next = 0,
  index = 0,
  foot = 0,
  voice = 0,
  bird = 0;
export function unlock() {
  if (!window.AudioContext) return;
  if (!ctx) {
    ctx = new AudioContext();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    let a = buf.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buf;
    source.loop = true;
    filter = ctx.createBiquadFilter();
    bed = ctx.createGain();
    bed.gain.value = 0;
    source.connect(filter).connect(bed).connect(ctx.destination);
    source.start();
  }
  if (ctx.state !== "running") void ctx.resume();
}
function tone(hz: number, duration: number, volume: number, end = hz) {
  if (!ctx) return;
  const o = ctx.createOscillator(),
    g = ctx.createGain(),
    now = ctx.currentTime;
  o.frequency.value = hz;
  o.frequency.exponentialRampToValueAtTime(end, now + duration);
  g.gain.value = 0;
  g.gain.linearRampToValueAtTime(volume, now + 0.018);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  o.connect(g).connect(ctx.destination);
  o.start();
  o.stop(now + duration);
}
export function ding() {
  if (save.sound) tone(784, 0.36, 0.045);
}
export function audio(
  notes: number[],
  water: boolean,
  walking: boolean,
  talking: boolean,
) {
  if (!ctx) return;
  let t = ctx.currentTime;
  bed.gain.setTargetAtTime(
    save.sound ? 0.038 + 0.012 * Math.sin(t) : 0,
    t,
    0.12,
  );
  filter.frequency.value = (water ? 860 : 330) + 100 * Math.sin(t * 0.64);
  if (t >= next && save.music) {
    let n = [0, 2, 3, 4, 6, 4, 3, 2, 1, 3, 4, 5, 4, 3, 2, 3][index % 16];
    const freq = (i: number) => 440 * 2 ** ((notes[i] - 69) / 12);
    tone(freq(n), 2.4, 0.064);
    tone(freq(n) * 2, 1, 0.009);
    if (index % 4 === 0)
      tone(freq([0, 1, 2, 1][(index / 4) % 4]) / 2, 3.5, 0.06);
    index++;
    next = t + 0.43 + (notes[0] % 5) * 0.032;
  }
  if (!save.sound) return;
  if (t > bird) {
    bird = t + 8 + Math.random() * 9;
    tone(1350, 0.19, 0.009, 2290);
  }
  if (walking && t > foot) {
    foot = t + 0.27;
    tone(115, 0.12, 0.087, 43);
  }
  if (talking && t > voice) {
    voice = t + 0.087;
    tone(380 + Math.random() * 120, 0.06, 0.02, 305);
  }
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) void ctx?.suspend();
  else void ctx?.resume();
});
