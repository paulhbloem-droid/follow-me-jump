// The camel for the 2D Road Trip (Paul, 2027-01-02): pictures of the 3D camel (3d/camels.js, 3d/camel.bin) from the side, so both games have the same animal.
// node tools/scenery/camel.js   writes art/wheels/camel.webp and its line in index.html (RD_ART). Needs playwright.
// Frames: 16 of a walk, 12 of a run, 8 from lying down to standing, then the saddle on its own. Each is [x, y, w, h in the picture, left, top in model units]; at: where the back is [x, y, lean], so that the saddle and the rider move with it.
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), root = path.join(__dirname, "../.."), PX = 1.45;
(async () => {
  const sv = http.createServer((q, r) => { const u = q.url.split("?")[0]; if (u === "/") { r.writeHead(200, { "content-type": "text/html" }); return r.end("<!DOCTYPE html>"); } fs.readFile(path.join(root, u), (e, d) => { r.writeHead(e ? 404 : 200, { "content-type": u.endsWith(".js") ? "text/javascript" : "application/octet-stream" }); r.end(d); }); }).listen(0);
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage(); p.on("pageerror", e => console.log("ERR", e.message)); p.on("console", m => console.log(m.text())); await p.goto("http://localhost:" + sv.address().port + "/");
  const out = await p.evaluate(async PX => {
    const T = await import("/3d/three.js"), B = await import("/3d/bikes.js"), C = await import("/3d/camels.js"), M = await B.load("camel.bin"); C.weigh(M.camel); M.cloth = B.skin({ envMapIntensity: 0.5, cloth: 1 });
    const X0 = -130, X1 = 190, Y0 = -44, Y1 = 236, SS = 2, W = Math.round((X1 - X0) * PX), H = Math.round((Y1 - Y0) * PX), R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setSize(W * SS, H * SS); R.toneMapping = T.ACESFilmicToneMapping; R.setClearColor(0, 0); R.shadowMap.enabled = true;
    const s = new T.Scene(), k = 1 / 80; s.add(new T.HemisphereLight(0xcfe0ff, 0xb98a58, 1.7)); const l = new T.DirectionalLight(0xfff0d8, 3.1); l.position.set(2.5, 5, 3.5); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); const sc = l.shadow.camera; sc.left = sc.bottom = -4; sc.right = sc.top = 4; l.shadow.normalBias = 0.03; l.shadow.bias = -0.0006; s.add(l);
    const cam = new T.OrthographicCamera(X0 * k, X1 * k, Y1 * k, Y0 * k, 0.1, 60); cam.position.set(0, 0.9, 20); cam.rotation.set(-0.045, 0, 0);
    const c = C.makeCamel(M, true, 1, 0xf6e2c8); s.add(c.root); c.root.rotation.y = -0.16; const back = c.bike.children.find(o => o.children[0] && o.children[0].geometry === M.saddle), q = c.q; q.seed = 0;
    const shots = [], snap = (t) => { c.show(t); R.render(s, cam); const a = document.createElement("canvas"); a.width = W; a.height = H; const x = a.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(R.domElement, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data; let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) if (d[(y * W + i) * 4 + 3] > 6) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } shots.push({ a, x0: x0 - 1, y0: y0 - 1, w: x1 - x0 + 3, h: y1 - y0 + 3, at: q.at.slice(0, 3).map((v, i) => +v.toFixed(i < 2 ? 1 : 3)) }); };
    back.visible = false;
    for (let i = 0; i < 16; i++) { Object.assign(q, { k: 0, amp: 1, v: 1.6, ph: i / 16, low: 0 }); snap(0); }
    for (let i = 0; i < 12; i++) { Object.assign(q, { k: 0, amp: 1, v: 9, ph: i / 12 }); snap(0); }
    for (let i = 0; i < 8; i++) { Object.assign(q, { k: 1 - i / 7, amp: 0, v: 0, ph: 0 }); snap(0); }
    Object.assign(q, { k: 0, amp: 0, v: 0 }); back.visible = true; c.mesh.visible = false; snap(0);
    const P = document.createElement("canvas"), WW = 2040; let x = 2, y = 2, row = 0; for (const f of shots) { if (x + f.w + 2 > WW) { x = 2; y += row + 2; row = 0; } f.x = x; f.y = y; x += f.w + 2; row = Math.max(row, f.h); } P.width = WW; P.height = y + row + 2; const g = P.getContext("2d"); for (const f of shots) g.drawImage(f.a, f.x0, f.y0, f.w, f.h, f.x, f.y, f.w, f.h);
    shots.slice(28, 36).forEach(f => { const under = Math.max(0, (f.y0 + f.h) / PX - Y1 - 5); f.up = under; f.at[1] = +(f.at[1] + under).toFixed(1); });   // getting up: nothing goes into the ground
    return { url: P.toDataURL("image/webp", 0.86), size: [P.width, P.height], f: shots.map(f => [f.x, f.y, f.w, f.h, +(X0 + f.x0 / PX).toFixed(1), +(-(Y1 - f.y0 / PX) - (f.up || 0)).toFixed(1)]), at: shots.map(f => f.at) };
  }, PX);
  fs.writeFileSync(path.join(root, "art/wheels/camel.webp"), Buffer.from(out.url.split(",")[1], "base64")); const line = '  /*WHEELS camel*/ camel: ' + JSON.stringify({ px: PX, f: out.f, at: out.at }) + ",\n";
  let h = fs.readFileSync(path.join(root, "index.html"), "utf8"); const old = h.match(/  \/\*WHEELS camel\*\/.*\n/); h = old ? h.replace(old[0], line) : h.replace("  /*WHEELS rocket*/", line + "  /*WHEELS rocket*/"); fs.writeFileSync(path.join(root, "index.html"), h);
  console.log(out.size, fs.statSync(path.join(root, "art/wheels/camel.webp")).size); await b.close(); sv.close();
})();
