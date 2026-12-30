// node tools/wheels/bake.js [pixels per unit] [skate,police,...|all] [--install] [--ss=3]: sculpts the Road Trip vehicles. With --install it writes
// art/wheels/<vehicle>.webp and puts the layer positions into index.html (RD_ART). Without it, a quick look lands in /tmp/wheels-<vehicle>.png.
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
(async () => {
  const root = path.join(__dirname, "../.."), args = process.argv.slice(2), inst = args.includes("--install"), ss = +((args.find(a => a.startsWith("--ss=")) || "--ss=3").slice(5));
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const all = ["skate", "scooter", "bike", "ebike", "moto", "kart", "mx", "police", "fire", "monster", "rocket"], names = !args[1] || args[1] === "all" || args[1][0] === "-" ? all : args[1].split(",");
  const got = {}, q = names.slice(); await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) {
    const id = q.shift(), p = await b.newPage(); p.setDefaultTimeout(0); await p.goto("file://" + path.join(__dirname, "sculpt.html"));
    const r = await p.evaluate(([id, k, s]) => bake(id, k, s), [id, +args[0] || 2.4, ss]).catch(e => { console.log(id, String(e).split('at mk')[0].slice(0, 600)); return null; }); await p.close(); if (!r) continue;
    fs.writeFileSync("/tmp/wheels-" + id + ".png", Buffer.from(r.png.split(",")[1], "base64")); fs.writeFileSync("/tmp/wheels-" + id + ".json", JSON.stringify(r.meta)); console.log(id, r.w, r.h, "webp KB", r.webp.length * 0.75 / 1024 | 0); got[id] = r;
  } }));
  if (inst && names.length === all.length) {   // the little garage pictures, all in one file
    const p = await b.newPage(), url = await p.evaluate(async L => { const c = document.createElement("canvas"); c.width = 4 * 212; c.height = 3 * 136; const g = c.getContext("2d");
      const WH = { skate: [-28, 28, 7, 7], scooter: [-46, 46, 11, 11], bike: [-50, 54, 29, 29], ebike: [-50, 54, 30, 30], moto: [-58, 64, 29, 29], kart: [-56, 60, 21, 18], mx: [-62, 72, 31, 32], police: [-90, 96, 26, 26], fire: [-106, 106, 31, 31], monster: [-84, 88, 54, 54], rocket: [-84, 88, 29, 24] };
      for (let i = 0; i < L.length; i++) { const { id, png, meta: m } = L[i], im = new Image(); im.src = png; await im.decode(); const q = [m.back, m.front, m.low].filter(Boolean), W = WH[id], x0 = Math.min(W[0] - W[2], ...q.map(a => a[4])), x1 = Math.max(W[1] + W[3], ...q.map(a => a[4] + a[6])), y0 = Math.min(...q.map(a => a[5])), k = Math.min(200 / (x1 - x0), 126 / -y0);
        g.save(); g.translate(i % 4 * 212 + 106, (i / 4 | 0) * 136 + 131); g.scale(k, k); g.translate(-(x0 + x1) / 2, 0); g.imageSmoothingQuality = "high";
        const put = (a, dx, dy) => a && g.drawImage(im, a[0], a[1], a[2], a[3], a[4] + (dx || 0), a[5] + (dy || 0), a[6], a[7]), wh = () => { put(m.w0, W[0], -W[2]); put(m.w1 || m.w0, W[1], -W[3]); };
        if (m.front) { put(m.back); put(m.low); put(m.front); wh(); } else { wh(); put(m.low); put(m.back); } g.restore(); } return c.toDataURL("image/webp", 0.9); }, all.map(id => ({ id, png: got[id].png, meta: got[id].meta })));
    fs.mkdirSync(path.join(root, "art/wheels"), { recursive: true }); fs.writeFileSync(path.join(root, "art/wheels/thumbs.webp"), Buffer.from(url.split(",")[1], "base64"));
  }
  await b.close(); if (!inst) return;
  fs.mkdirSync(path.join(root, "art/wheels"), { recursive: true }); const f = path.join(root, "index.html"); let h = fs.readFileSync(f, "utf8");
  for (const id in got) { fs.writeFileSync(path.join(root, "art/wheels", id + ".webp"), Buffer.from(got[id].webp.split(",")[1], "base64")); const re = new RegExp("(/\\*WHEELS " + id + "\\*/).*"); if (!re.test(h)) throw new Error("no slot for " + id); h = h.replace(re, (_, a) => a + " " + id + ": " + JSON.stringify(got[id].meta) + ","); }
  fs.writeFileSync(f, h);
})();
