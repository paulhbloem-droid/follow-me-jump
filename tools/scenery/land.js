// node tools/scenery/land.js [look,look|all]: renders the landscapes and writes art/land/<look>-sky|far|near.webp and art/land/meta.json
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
(async () => {
  const out = path.join(__dirname, "../../art/land" + (process.argv.includes("--small") ? "-small" : "")); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await b.newPage(); p.on("pageerror", e => console.log(String(e))); p.setDefaultTimeout(0); await p.goto("file://" + path.join(__dirname, "land.html"));
  const small = process.argv.includes('--small'); const ids = !process.argv[2] || process.argv[2] === "all" ? await p.evaluate(() => Object.keys(LOOKS)) : process.argv[2].split(",");
  const mf = path.join(out, "meta.json"), meta = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf)) : {};
  for (const id of ids) {
    const t = Date.now(), r = await p.evaluate(([i, s]) => bake(i, .8, s), [id, small]); let kb = 0;
    for (const k of ["sky", "far", "near"]) { const d = Buffer.from(r[k].split(",")[1], "base64"); kb += d.length / 1024; fs.writeFileSync(path.join(out, id + "-" + k + ".webp"), d); }
    Object.assign(meta, fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf)) : {}); meta[id] = [r.top, r.farH, r.nearH]; fs.writeFileSync(mf, JSON.stringify(meta)); console.log(id, (kb | 0) + "KB", JSON.stringify(meta[id]), (Date.now() - t) / 1000 + "s", r.T);
  }
  await b.close();
})();
