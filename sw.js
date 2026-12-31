// Lets the game start and play with no internet (Paul 2026-12-30). Nothing here needs changing when pictures or code change.
//
// Online, the page itself always comes fresh from the server, so nobody gets stuck on an old version.
// The page (see "play without internet" at the end of index.html) saves a full copy of the game on the device:
//   fmj-<version>  files that are new or changed in that version, the page included
//   fmj-saved      everything carried over from before
//   fmj-meta       "done" = the version that is completely saved, "serving" = the version last opened
//   fmj-cam        the camera helper for Simon Says, kept once it has been used
// A new version only takes over offline once all of it is saved, so the page and its pictures always belong together.
const BASE = new URL("./", self.location).pathname;
const CAM = /^https:\/\/(cdn\.jsdelivr\.net\/npm\/@mediapipe\/|storage\.googleapis\.com\/mediapipe-models\/)/;   // addresses with a fixed version in them
const PAGE = BASE + "page";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

const look = (key, cacheName) => caches.match(key, { cacheName });
const getMeta = async k => { const r = await look(BASE + k, "fmj-meta"); return r ? r.text() : ""; };
const setMeta = async (k, v) => (await caches.open("fmj-meta")).put(BASE + k, new Response(v));
const saved = async (key, version) => (version && await look(key, "fmj-" + version)) || look(key, "fmj-saved");
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("slow")), ms))]);

async function freshPage(url) {   // read to the end before showing it, so a signal that drops half way can't leave half a game
  const r = await fetch(url, { cache: "no-cache", credentials: "same-origin" });
  if (!r.ok) throw new Error("page " + r.status);
  const body = await r.blob(), lm = r.headers.get("last-modified") || "", headers = { "content-type": "text/html; charset=utf-8" };
  if (lm) headers["last-modified"] = lm;
  return { version: String(Date.parse(lm) || ""), res: new Response(body, { headers }) };
}
async function page(e) {
  const done = await getMeta("done"), old = done && await saved(PAGE, done), net = freshPage(e.request.url);
  e.waitUntil(net.catch(() => {}));
  try {
    const p = await (old ? within(net, 5000) : net);
    await setMeta("serving", p.version).catch(() => {});   // a full disk must not stop the game opening
    return p.res;
  } catch (err) {
    if (!old) return fetch(e.request);
    await setMeta("serving", done).catch(() => {});
    return old;
  }
}
async function file(req) {
  const [done, serving] = await Promise.all([getMeta("done"), getMeta("serving")]);
  if (done && done === serving) return (await saved(req.url, done)) || fetch(req);
  const old = (await look(req.url, "fmj-" + serving)) || (await saved(req.url, done));   // this version is not all saved yet: the server knows best
  const net = fetch(req, { cache: "no-cache" });   // not a copy the browser kept from the last version
  if (!old) return net;
  try { const r = await within(net, 6000); return r.ok ? r : old; } catch (e) { return old; }
}
async function camera(req) {
  const old = await look(req.url, "fmj-cam"); if (old) return old;
  const r = await fetch(req);
  if (r.status === 200 && r.type === "cors") { const c = r.clone(); caches.open("fmj-cam").then(q => q.put(req.url, c)).catch(() => {}); }
  return r;
}

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  if (CAM.test(req.url)) { e.respondWith(camera(req)); return; }
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
  const path = url.pathname.slice(BASE.length);
  if (req.mode === "navigate" && (path === "" || path === "index.html")) e.respondWith(page(e));
  else if (!url.search && /^(art|fonts|icons|3d|sounds)\//.test(path)) e.respondWith(file(req));   // with a "?" it is the page saving files: straight to the server
});
