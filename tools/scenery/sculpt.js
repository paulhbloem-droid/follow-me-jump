// node tools/scenery/sculpt.js <sheet|all> [--only=a,b] [--k=0.5] [--ss=1]: sculpts a sheet of props or animals from props.js / animals.js.
// Full runs write art/s/<sheet>.webp and art/s/meta.json; --only or --k runs just write /tmp/s/<sheet>.png for a quick look.
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
(async () => {
  const arg = n => (process.argv.find(a => a.startsWith("--" + n + "=")) || "").split("=")[1], SH = Object.fromEntries(["props", "props2", "animals", "critters"].filter(q => fs.existsSync(__dirname + "/" + q + ".js")).flatMap(q => Object.entries(require("./" + q + ".js"))).filter(e => Array.isArray(e[1]) && e[1].length));
  const which = process.argv[2] === "all" ? Object.keys(SH) : process.argv[2].split(","), only = (arg("only") || "").split(",").filter(Boolean), k = +(arg("k") || 1), ss = +(arg("ss") || (only.length || k < 1 ? 1 : 2)), quick = only.length || arg("k");
  const out = path.join(__dirname, "../../art/s"); fs.mkdirSync(out, { recursive: true }); fs.mkdirSync("/tmp/s", { recursive: true });
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), core = fs.readFileSync(__dirname + "/core.glsl", "utf8");
  for (const id of which) {
    const t = Date.now(), p = await b.newPage(); p.setDefaultTimeout(0); p.on("pageerror", e => console.log(String(e))); await p.goto("file://" + __dirname + "/sculpt.html");
    const list = SH[id].filter(s => !only.length || only.some(o => s.n === o || s.n.startsWith(o + "."))), aw = quick ? 1100 : 1400;
    const r = await p.evaluate(([c, l, k, ss, aw]) => sheet(c, l, k, ss, aw), [core, list, k, ss, aw]); await p.close();
    r.errs.forEach(e => console.log("ERR", e)); fs.writeFileSync("/tmp/s/" + id + ".png", Buffer.from(r.png.split(",")[1], "base64"));
    console.log(id, r.w + "x" + r.h, (r.webp.length * 0.75 / 1024 | 0) + "KB", list.length, ((Date.now() - t) / 1000).toFixed(1) + "s"); if (quick) continue;
    fs.writeFileSync(path.join(out, id + ".webp"), Buffer.from(r.webp.split(",")[1], "base64")); const mf = path.join(out, "meta.json"), meta = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf)) : {}; meta[id] = r.meta; fs.writeFileSync(mf, JSON.stringify(meta));
  }
  await b.close();
})();
