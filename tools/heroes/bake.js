// node tools/heroes/bake.js [quality 1-4] [hero,hero|all] [--install]: sculpts the two-legged heroes and (with --install) writes
// art/<hero>.webp and puts the part positions into index.html. --only=head,torso bakes just those parts for a quick look (no install).
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
(async () => {
  const root = path.join(__dirname, "../.."), args = process.argv.slice(2), inst = args.includes("--install"), only = (args.find(a => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const names = !args[1] || args[1] === "all" || args[1][0] === "-" ? ["floyd", "kenji", "juniper", "rover", "kit", "fireman", "sprocket", "owlivia", "officer", "azure"] : args[1].split(",");
  await Promise.all(names.map(async id => {
    const p = await b.newPage(); p.on("pageerror", e => console.log(String(e))); p.setDefaultTimeout(0);
    await p.goto("file://" + path.join(__dirname, "sculpt.html"));
    const r = await p.evaluate(([q, id, o]) => bake(q, id, o), [+args[0] || 3, id, only.length ? only : null]).catch(e => { console.log(String(e).slice(0, 900)); return null; });
    await p.close(); if (!r) return;
    fs.writeFileSync("/tmp/hero-" + id + ".png", Buffer.from(r.png.split(",")[1], "base64"));
    console.log(id, r.w, r.h, "webp KB", r.webp.length * 0.75 / 1024 | 0);
    if (!inst || only.length) return;
    fs.mkdirSync(path.join(root, "art"), { recursive: true });
    fs.writeFileSync(path.join(root, "art", id + ".webp"), Buffer.from(r.webp.split(",")[1], "base64"));
    const f = path.join(root, "index.html"), h = fs.readFileSync(f, "utf8"), re = new RegExp("(/\\*ART " + id + "\\*/).*");
    if (!re.test(h)) throw new Error("no slot for " + id); fs.writeFileSync(f, h.replace(re, (_, a) => a + " " + id + ": " + JSON.stringify(r.meta) + ","));
  }));
  await b.close();
})();
