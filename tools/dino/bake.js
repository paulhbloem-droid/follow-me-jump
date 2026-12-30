// node tools/dino/bake.js [quality 1-4] [--install]: sculpts Red Dino and (with --install) puts the picture into index.html
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage();
  p.on("console", m => console.log(m.text())); p.on("pageerror", e => console.log(e));
  await p.goto("file://" + path.join(__dirname, "sculpt.html"));
  p.setDefaultTimeout(0);
  const r = await p.evaluate(q => bake(q), +process.argv[2] || 3); await b.close();
  fs.writeFileSync("/tmp/dino-atlas.png", Buffer.from(r.png.split(",")[1], "base64"));
  console.log(r.w, r.h, "webp KB", r.webp.length / 1024 | 0);
  if (process.argv.includes("--install")) {
    const f = path.join(__dirname, "../../index.html"); let h = fs.readFileSync(f, "utf8");
    h = h.replace(/(\/\*DINO-ART\*\/)[\s\S]*?(\/\*END-DINO-ART\*\/)/, (_, a, c) => a + "const DINO_PARTS = " + JSON.stringify(r.meta) + ",\n  DINO_ART = \"" + r.webp + "\";" + c);
    fs.writeFileSync(f, h);
  }
})();
