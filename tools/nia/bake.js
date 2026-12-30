// node tools/nia/bake.js [quality 1-4] [--install]: sculpts Nia, teal and black editions, and (with --install) puts the pictures into index.html
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), out = [];
  for (const dark of [0, 1]) {
    const p = await b.newPage(); p.on("pageerror", e => console.log(e)); p.setDefaultTimeout(0);
    await p.goto("file://" + path.join(__dirname, "sculpt.html"));
    const r = await p.evaluate(([q, d]) => bake(q, d), [+process.argv[2] || 3, dark]); out.push(r); await p.close();
    fs.writeFileSync("/tmp/nia-atlas" + dark + ".png", Buffer.from(r.png.split(",")[1], "base64"));
    console.log(r.w, r.h, "webp KB", r.webp.length / 1024 | 0);
  }
  await b.close();
  if (process.argv.includes("--install")) {
    const f = path.join(__dirname, "../../index.html"); let h = fs.readFileSync(f, "utf8");
    h = h.replace(/(\/\*NIA-ART\*\/)[\s\S]*?(\/\*END-NIA-ART\*\/)/, (_, a, c) => a + "const NIA_PARTS = " + JSON.stringify(out[0].meta) + ",\n  NIA_ART = [\"" + out[0].webp + "\",\n  \"" + out[1].webp + "\"];" + c);
    fs.writeFileSync(f, h);
  }
})();
