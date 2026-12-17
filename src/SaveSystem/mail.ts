const base = "https://lrbbbxbmnlwjsfcybdfa.supabase.co/rest/v1";
const apikey = "sb_publishable_t7lsJuVUlWPvi81HMEEXJg_cKvytA__";
export type Published = { body: string; revision: string };
export let published: Published | null = null;
export let offline = false;
let generation = 0,
  lastRead = -Infinity;
async function request(path: string, data?: object) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const response = await fetch(base + path, {
      method: data ? "POST" : "GET",
      headers: data
        ? { apikey, "Content-Type": "application/json" }
        : { apikey },
      body: data ? JSON.stringify(data) : undefined,
      signal: ctrl.signal,
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "no-referrer",
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message);
    return result;
  } finally {
    clearTimeout(timer);
  }
}
export async function refresh(force = false) {
  if (!force && performance.now() - lastRead < 30000) return;
  lastRead = performance.now();
  const id = ++generation;
  try {
    const rows = await request("/story_reply?select=body,revision&limit=1");
    if (!Array.isArray(rows)) throw Error();
    if (id === generation) {
      published = rows[0] ?? null;
      offline = false;
    }
  } catch {
    if (id === generation) offline = true;
  }
}
export async function writeLetter(
  code: string,
  content: string | null,
  expected: string | null,
) {
  const result = await request("/rpc/publish_story_reply", {
    access_code: code.trim().toUpperCase(),
    content,
    expected,
  });
  if (result !== "ok") throw Error();
  await refresh(true);
}
window.addEventListener("online", () => void refresh(true));
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) void refresh(true);
});
