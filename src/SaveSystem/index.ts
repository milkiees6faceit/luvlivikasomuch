const key = "our-story:1";
const defaults = {
  chapter: "",
  step: 0,
  album: [] as string[],
  music: true,
  sound: true,
  fast: false,
};
export let persistent = true;
export const save = { ...defaults };
try {
  const data = JSON.parse(localStorage.getItem(key) || "{}");
  for (const [k, v] of Object.entries(defaults)) {
    if (Array.isArray(v) ? Array.isArray(data[k]) : typeof data[k] === typeof v)
      Object.assign(save, { [k]: data[k] });
  }
} catch {
  persistent = false;
}
export function write() {
  try {
    localStorage.setItem(key, JSON.stringify(save));
  } catch {
    persistent = false;
  }
}
