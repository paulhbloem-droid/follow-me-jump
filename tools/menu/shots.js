// node tools/menu/shots.js [id,id]: bakes the pictures of the menu, art/menu/*.webp, from the game itself: places of the 3D drive, games and heroes (hero-<id>).
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), root = path.join(__dirname, "../.."), want = process.argv[2] && process.argv[2].split(",");
const T3 = { city: { role: "bike" }, dirt: { n: 75 }, downhill: {}, mud: { hero: "rover", ride: "quad", n: 75 }, stunt: { hero: "juniper" }, circuit: { ride: "apex" }, slalom: {}, pipe: { hero: "officer" }, jumps: { hero: "juniper" }, arena: { hero: "fireman" }, snowtrack: { hero: "juniper" }, snowslalom: { board: true }, snowpipe: { board: true, hero: "juniper" }, snowjumps: { board: true, hero: "kit" }, bay: { craft: "jet" }, lake: { craft: "fisher", hero: "rover" }, river: { craft: "boat", hero: "officer" }, swell: { craft: "jet", hero: "juniper" }, gulf: { n: 330, hero: "juniper" }, gulfsea: { craft: "jet", n: 60 } };
const NEAR = { rescue: "game.x = game.pups[0].x - 90", safari: "game.x = saf.an.find(a => a.kind === \"lion\" || a.kind === \"elephant\").x - 120" };   // where to stand for the picture
const T2 = { rescue: "rover", safari: "juniper", road: "kit", maze: "sprocket", free: "kenji", coin: "kenji", sky: "owlivia", parkour: "juniper", survivor: "fireman", simon: "kit" };
(async () => {
  const mime = { html: "text/html", js: "text/javascript", webp: "image/webp", woff2: "font/woff2" };
  const sv = http.createServer((q, r) => { let u = path.normalize(decodeURIComponent(q.url.split("?")[0])); if (u === "/") u = "/index.html"; fs.readFile(path.join(root, u), (e, d) => { r.writeHead(e ? 404 : 200, { "content-type": mime[u.split(".").pop()] || "application/octet-stream" }); if (!e && u === "/index.html") d = String(d).replace("if (/[?&]debug\\b/", "window.fmjEval = t => eval(t); if (/[?&]debug\\b/"); r.end(e ? "" : d); }); }).listen(0); await new Promise(r => sv.once("listening", r));
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), url = "http://localhost:" + sv.address().port + "/?debug", save = (id, d) => { const q = Buffer.from(d.split(",")[1], "base64"); fs.writeFileSync(path.join(root, "art/menu", id + ".webp"), q); console.log(id, (q.length / 1024).toFixed(1) + " KB"); };
  const page = async (width, height) => { const c = await b.newContext({ viewport: { width, height }, serviceWorkers: "block" }), p = await c.newPage(); p.on("pageerror", e => console.log("error", e.message)); await p.goto(url); await p.waitForTimeout(800); return p; };
  const yes = id => !want || want.includes(id);
  const three = async id => {   // riding along for a few seconds, seen from behind and a little from the side
    const p = await page(960, 540), d = await p.evaluate(async ([id, q]) => {
      const el = document.getElementById("c3d"), M = await import("/3d/cruise.js"); el.hidden = false; el.classList.add("ready"); const none = () => {};
      const g = await M.start(Object.assign({ el, hero: "kenji", who: "", place: id, still: true, small: false, leave: none, change: none, snd: { ac: none, out: none, on: () => false, noise: none, loop: none, volt: {}, voices: {}, tone: none, hiss: none, sfx: { pop: none, bonk: none, star: none } } }, q)), S = g.S;
      S.look.x = q.x == null ? 0.6 : q.x; S.look.y = -0.06; S.look.on = true; S.scene.remove(S.arrows); const go = q.go || 1; for (let i = 0; i < (q.n || 150); i++) g.step(1 / 60, { x: 0, go, wheelie: false }); for (let i = 0; i < 40; i++) g.draw(1 / 20);
      const c = document.createElement("canvas"); c.width = 480; c.height = 270; c.getContext("2d").drawImage(S.ren.domElement, 200, 110, 560, 315, 0, 0, 480, 270); return c.toDataURL("image/webp", 0.8);
    }, [id, T3[id]]); save(id, d); await p.context().close();
  }, flat = async id => {
    const p = await page(720, 460); await p.evaluate(([g, h]) => fmjEval(`setHero("${h}"); menu.stage("${g}"); nudge.draw = () => {}; begin("${g}", false)`), [id, T2[id]]); await p.waitForTimeout(2500); if (NEAR[id]) await p.evaluate(t => { const go = () => { fmjEval(t); requestAnimationFrame(go); }; go(); }, NEAR[id]); await p.waitForTimeout(1500);
    const d = await p.evaluate(left => { const s = document.getElementById("stage"), c = document.createElement("canvas"), k = s.width * 0.62, h = k * 9 / 16; c.width = 480; c.height = 270; c.getContext("2d").drawImage(s, s.width * left, Math.max(0, s.height * 0.76 - h), k, h, 0, 0, 480, 270); return c.toDataURL("image/webp", 0.8); }, { simon: 0.33, rescue: 0.12, safari: 0.12, sky: 0 }[id] || 0); save(id, d); await p.context().close();
  };
  const todo = [...Object.keys(T3).map(k => [three, k]), ...Object.keys(T2).map(k => [flat, k])].filter(q => yes(q[1])); await Promise.all([1, 2, 3].map(async () => { while (todo.length) { const [f, k] = todo.shift(); await f(k).catch(e => console.log(k, "FAILED", e.message.slice(0, 200))); } }));
  const p = await page(760, 420); const all = await p.evaluate(() => fmjEval("HERO_ORDER.slice()"));
  for (const h of all) if (yes("hero-" + h)) {   // standing, cut out
    await p.evaluate(h => fmjEval(`heroOpen["${h}"] = true; setHero("${h}")`), h); await p.waitForTimeout(2500);
    save("hero-" + h, await p.evaluate(() => { fmjEval("ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H); drawAnyHero(performance.now())"); const s = document.getElementById("stage"), x = s.getContext("2d"), D = x.getImageData(0, 0, s.width, s.height).data; let l = s.width, r = 0, t = s.height, b = 0; for (let y = 0; y < s.height; y++) for (let i = 0; i < s.width; i++) if (D[(y * s.width + i) * 4 + 3] > 150) { l = Math.min(l, i); r = Math.max(r, i); t = Math.min(t, y); b = Math.max(b, y); }
      const n = Math.max(r - l, b - t) * 1.04, c = document.createElement("canvas"); c.width = c.height = 220; c.getContext("2d").drawImage(s, (l + r - n) / 2, (t + b - n) / 2, n, n, 0, 0, 220, 220); return c.toDataURL("image/webp", 0.85); }));
  }
  await b.close(); sv.close();
})().catch(e => { console.error(e); process.exit(1); });
