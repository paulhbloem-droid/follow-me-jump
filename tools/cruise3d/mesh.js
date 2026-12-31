// node tools/cruise3d/mesh.js [bike,wheels,hero|all]: turns the sculpted Volt bike and rider into 3D meshes for the 3D free cruise, 3d/volt.bin and 3d/kenji.bin.
// Needs meshoptimizer (npm i meshoptimizer@1.3.0 somewhere, and point NODE_PATH at its node_modules). Colours, metal and shine come from the same sculptures as the 2D pictures.
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), zlib = require("zlib"), os = require("os"), crypto = require("crypto");
const page = fs.readFileSync(path.join(__dirname, "mesh.html"), "utf8");
const root = path.join(__dirname, "../.."), read = f => fs.readFileSync(path.join(root, f), "utf8").match(/<script type="x-shader" id="fs">([\s\S]*?)<\/script>/)[1].replace(/^\s*/, "").replace("#version 300 es\n", "");
const MAIN = `
uniform sampler2D pts; uniform vec3 g0; uniform float gh,gz;
#if GRID
void main(){ O=vec4(map(g0+vec3(gl_FragCoord.xy-.5,gz)*gh).x); }
#else
layout(location=1) out vec4 O1; layout(location=2) out vec4 O2;
vec3 grad(vec3 p,float e){ vec2 k=vec2(e,-e); return normalize(k.xyy*map(p+k.xyy).x+k.yyx*map(p+k.yyx).x+k.yxy*map(p+k.yxy).x+k.xxx*map(p+k.xxx).x+1e-9); }
void main(){ vec3 p=texelFetch(pts,ivec2(gl_FragCoord.xy),0).xyz,p0=p; for(int i=0;i<5;i++){ float d=map(p).x; p-=grad(p,.05)*clamp(d,-.3*gh,.3*gh); } if(length(p-p0)>gh*1.2) p=p0;
 vec3 n=grad(p,.12); float o=0.,w=1.; for(int i=1;i<=5;i++){ float d=float(i)*float(i)*.42; o+=max(0.,d-map(p+n*d).x)*w; w*=.55; } float ao=clamp(1.-o*.2,0.,1.); float me=0.,ro=.5; vec3 a=look(p,n,me,ro); O=vec4(p,ao); O1=vec4(n,me+2.*ZN); O2=vec4(a,ro); }
#endif
`;
function wheels(src, steer) {   // steer: "only" the parts that turn with the bars, or "not"
  let s = src.slice(0, src.indexOf("vec3 V;\nvec4 shade(")); if (steer) s = s.split("\n").map(l => l.startsWith("/*steer*/") ? (steer === "only" ? l : "") : l).join("\n");
  if (steer === "only") { const a = s.indexOf("#elif VEH==6"), i = s.indexOf("#else", s.indexOf("#if LAYER==2", a)), j = s.indexOf(" #endif", i); s = s.slice(0, i) + "#else\n" + s.slice(i, j).split("\n").filter(l => l.startsWith("/*steer*/")).join("\n") + "\n" + s.slice(j); }
  return s + "float ZN=0.; vec3 look(vec3 p,vec3 n,inout float me,inout float ro){ float m=map(p).y; ZN=floor(m+.5)+1.; M k=mat(m,p,n); me=k.met; ro=k.ro*mix(1.,.62,k.coat*(1.-k.met)); return k.a; }\n" + MAIN; }
function heroes(src) {
  const a = src.indexOf("vec4 shade("), b = src.indexOf("vec3 L=normalize(key)", a), c = src.indexOf(" float ao=1.;", b);
  return src.slice(0, a) + "float ZN=0.; vec3 look(vec3 p,vec3 n,inout float me,inout float ro){ vec3 n0=n; vec2 m=map(p);\n" + src.slice(b, c) + " me=met; ro=M==4?.12:clamp(1.05-.95*sqrt(spec)-.004*gl,.16,.95); return glow>0.?C[6]*1.7:alb; }\n" + MAIN; }
(async () => {
  const { MeshoptSimplifier: S } = await import(require.resolve("meshoptimizer")); await S.ready;
  const args = process.argv.slice(2), want = args[0] || "all", b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const run = async jobs => { const q = jobs.slice(), got = {}; await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const J = q.shift(), t = Date.now(), key = path.join(os.tmpdir(), "mesh-" + crypto.createHash("sha1").update(JSON.stringify([J.src, J.vals, J.box, J.h, page])).digest("hex") + ".json"); let r;   // shapes already worked out are kept in the temp folder
      if (fs.existsSync(key)) r = JSON.parse(fs.readFileSync(key)); else { const p = await b.newPage(); p.setDefaultTimeout(0); await p.goto("file://" + path.join(__dirname, "mesh.html")); r = await p.evaluate(([s, v, x, h]) => mesh(s, v, x, h), [J.src, J.vals, J.box, J.h]); await p.close(); if (!r) throw new Error("empty " + J.n); fs.writeFileSync(key, JSON.stringify(r)); } got[J.n] = small(r, J); console.log(J.n, "points", r.n, "triangles", r.tris, "->", got[J.n].idx.length / 3, ((Date.now() - t) / 1000).toFixed(1) + "s"); } })); return jobs.map(J => got[J.n]); };
  function small(r, J) {
    const F = s => { const u = Buffer.from(s, "base64"), c = new Uint8Array(u); return c.buffer; }, pos = new Float32Array(F(r.pos)), nor = new Float32Array(F(r.nor)), col = new Float32Array(F(r.col)), idx = new Uint32Array(F(r.idx)), n = r.n;
    const P = new Float32Array(n * 3), A = new Float32Array(n * 9), Z = new Uint8Array(n); for (let i = 0; i < n; i++) { const zn = Math.floor(nor[i * 4 + 3] / 2); nor[i * 4 + 3] -= zn * 2; Z[i] = J.z && zn ? J.z[zn - 1] || 0 : 0;   // which paint zone (ZONES) this point belongs to
      for (let k = 0; k < 3; k++) { P[i * 3 + k] = pos[i * 4 + k]; A[i * 9 + k] = nor[i * 4 + k]; A[i * 9 + 6 + k] = Z[i] * [1, 3, 7][k] % 5 / 4; A[i * 9 + 3 + k] = Math.sqrt(Math.max(0, Math.min(1, col[i * 4 + k]))); } }
    let bad = 0; for (const x of A) if (!isFinite(x)) bad++; for (const x of P) if (!isFinite(x)) bad++; if (bad) console.log(J.n, 'bad numbers', bad);
    const [I, err] = S.simplifyWithAttributes(idx, P, 3, A, 9, [.25, .25, .25, J.cw || 1, J.cw || 1, J.cw || 1, .8, .8, .8], null, Math.min(idx.length, J.tris * 3), J.err || .02, []); const map = new Int32Array(n).fill(-1), keep = []; const out = new Uint32Array(I.length);
    for (let i = 0; i < I.length; i++) { const v = I[i]; if (map[v] < 0) { map[v] = keep.length; keep.push(v); } out[i] = map[v]; }
    if (process.env.DBG) console.log(J.n, 'err', err, S.simplify(idx, P, 3, 3000, .02)[0].length / 3);
    if (keep.length > 65535) throw new Error(J.n + " too many points"); return { n: J.n, keep, idx: out, pos, nor, col, Z };
  }
  function save(file, parts) {   // [length of the list][list as text][numbers]; places as 16 bits, directions, colours (square rooted), shine, metal and shade as 8 bits
    const list = [], bufs = []; let off = 0; const add = a => { let u = Buffer.from(a.buffer, a.byteOffset, a.byteLength); if (u.length % 4) u = Buffer.concat([u, Buffer.alloc(4 - u.length % 4)]); const o = off; bufs.push(u); off += u.length; return o; };
    for (const m of parts) { const n = m.keep.length; let k = 0; for (const v of m.keep) for (let j = 0; j < 3; j++) k = Math.max(k, Math.abs(m.pos[v * 4 + j])); const p = new Int16Array(n * 4), q = new Int8Array(n * 4), c = new Uint8Array(n * 4), e = new Uint8Array(n * 4), B = x => Math.round(255 * Math.max(0, Math.min(1, x)));
      m.keep.forEach((v, i) => { for (let j = 0; j < 3; j++) { p[i * 4 + j] = Math.round(m.pos[v * 4 + j] / k * 32767); q[i * 4 + j] = Math.round(m.nor[v * 4 + j] * 127); c[i * 4 + j] = B(Math.sqrt(Math.max(0, m.col[v * 4 + j]))); } c[i * 4 + 3] = B(m.pos[v * 4 + 3]); e[i * 4] = B(m.col[v * 4 + 3]); e[i * 4 + 1] = B(m.nor[v * 4 + 3]); e[i * 4 + 2] = m.Z[v]; });
      list.push({ n: m.n, k, v: n, i: m.idx.length, p: add(p), q: add(q), c: add(c), e: add(e), x: add(new Uint16Array(m.idx)) }); }
    let t = Buffer.from(JSON.stringify(list)); t = Buffer.concat([t, Buffer.alloc((4 - t.length % 4) % 4, 32)]); const h = Buffer.alloc(4); h.writeUInt32LE(t.length); const all = Buffer.concat([h, t, ...bufs]); fs.writeFileSync(path.join(root, "3d", file), all); console.log(file, (all.length / 1024 | 0) + " KB,", (zlib.gzipSync(all).length / 1024 | 0) + " KB zipped");
  }
  // paint zones for the garage (names in 3d/bikes.js), by the number of the sculpture's material: 1 body, 2 letters, 3 forks, 4 spring, 5 wheels, 6 grips, 7 frame, 8 seat, 9 tyres, 0 never painted
  const ZB = { 0: 1, 1: 2, 8: 3, 15: 4, 7: 8, 9: 7 }, ZH = { 0: 1, 1: 2, 8: 3, 2: 6, 12: 6 }, ZA = { 4: 7 }, ZW = { 2: 9, 5: 5, 9: 5, 14: 5 };
  const HEAD = "#version 300 es\n//MODE\n", O = s => s.replace("out vec4 O;", "layout(location=0) out vec4 O;");
  if (want === "all" || want === "bike") {
    const W = O(read("tools/wheels/sculpt.html")), def = (L, r) => HEAD + `#define VEH 6\n#define LAYER ${L}\n#define SPLIT 0\n#define WK 8\n#define SS 1\n#define FARW 0\n#define WR ${r}.0\n#define R0 31.0\n#define R1 32.0\n`, vals = { C0: [.010, .010, .012], C1: [.02, .10, .85] };
    save("volt.bin", await run([
      { n: "body", z: ZB, src: def(0, 31) + wheels(W, "not"), vals, box: [-112, 18, -20, 64, 112, 20], h: .7, tris: 15000 },
      { n: "bars", z: ZH, src: def(0, 31) + wheels(W, "only"), vals, box: [24, 50, -31, 116, 128, 31], h: .6, tris: 6200 },
      { n: "arm", z: ZA, src: def(2, 31) + wheels(W), vals, box: [-74, 20, -16, 6, 54, 16], h: .7, tris: 2600 },
      { n: "fork", z: ZA, src: def(2, 31) + wheels(W), vals, box: [50, 22, -16, 82, 72, 16], h: .6, tris: 1800 },
      { n: "wheelB", z: ZW, src: def(3, 31) + wheels(W), vals, box: [-33, -33, -9, 33, 33, 9], h: .55, tris: 6500 },
      { n: "wheelF", z: ZW, src: def(4, 32) + wheels(W), vals, box: [-34, -34, -9, 34, 34, 9], h: .55, tris: 6500 }
    ]));
  }
  if (want === "all" || want === "wheels") {   // the garage's tyres, rims (radius 31, scaled to fit), hand guards and mud guard, for every bike
    const W = O(read("tools/wheels/sculpt.html")), def = k => HEAD + `#define VEH 6\n#define LAYER 3\n#define SPLIT 0\n#define WK ${k}\n#define SS 1\n#define FARW 0\n#define WR 31.0\n#define R0 31.0\n#define R1 32.0\n`, vals = { C0: [.010, .010, .012], C1: [.02, .10, .85] };
    save("parts.bin", await run([...[["street", 20, 2600], ["knobbly", 21, 6000], ["spokes", 22, 4200], ["star", 23, 2400], ["disc", 24, 2400]].map(([n, k, tris]) => ({ n, z: ZW, src: def(k) + wheels(W), vals, box: [-33, -33, -9, 33, 33, 9], h: .5, tris })),
      { n: "guards", z: ZB, src: def(30) + wheels(W), vals, box: [24, 108, -36, 54, 132, 36], h: .5, tris: 1800 }, { n: "mud", z: ZB, src: def(31) + wheels(W), vals, box: [-40, -4, -13, 40, 40, 13], h: .5, tris: 2200 } ]));
  }
  if (want === "all" || want === "hero") {
    const H = O(read("tools/heroes/sculpt.html")), def = P => HEAD + `#define HERO 1\n#define PART ${P}\n#define BLINK 0\n#define OPEN 0\n#define SS 1\n#define DEPTH 0\n`, C = [[.075,.032,.235],[.016,.013,.026],[.6,.62,.72],[.016,.014,.024],[.72,.44,.30],[.02,.018,.03],[.42,.24,.92],[.5,.3,.95]];
    const vals = { "C[0]": C, "C": C, key: [.4, .8, .5], yaw: 0 }, J = (n, P, box, h, tris) => ({ n, src: def(P) + heroes(H), vals, box, h, tris });
    save("kenji.bin", await run([ J("head", 0, [-12, -15, -14, 12, 15, 13], .28, 6500), J("torso", 1, [-18, -8, -14, 18, 48, 14], .5, 4500), J("pelvis", 2, [-14, -18, -13, 14, 8, 14], .5, 2200), J("uarm", 4, [-8, -26, -8, 8, 7, 8], .45, 1000), J("farm", 5, [-6, -28, -6, 7, 6, 6], .4, 2200), J("thigh", 6, [-10, -37, -9, 10, 9, 9], .5, 1100), J("shin", 7, [-9, -32, -8, 9, 7, 8], .45, 1300), J("foot", 8, [-7, -6, -6, 14, 6, 6], .45, 900), J("item", 9, [-21, -9, -6, 53, 7, 6], .5, 1100) ]));
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
