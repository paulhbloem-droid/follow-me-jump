// node tools/cruise3d/mesh.js [bike|base|max|street|quad|snow|jet|standup|foil|hydro|boat|skiboat|fisher|wheels|city|heroes|<hero>,<hero>|all]: turns the sculpted Volt bike and the heroes into 3D meshes for the 3D free cruise, 3d/volt.bin (wheels: 3d/parts.bin) and 3d/<hero>.bin.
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
const between = (src, a, b) => { const i = src.indexOf(a, src.indexOf("vec4 shade(")), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("the sculpture changed: " + a); return src.slice(i, j); }, LOOK = "float ZN=0.; vec3 look(vec3 p,vec3 n,inout float me,inout float ro){ vec3 n0=n; vec2 m=map(p);\n", AO = " float ao=1.;", ROUGH = "clamp(1.05-.95*sqrt(spec)-.004*gl,.16,.95)";
// Floyd's hair is thousands of single strands in 2D. In 3D it is sculpted: short at the sides, longer on top, a messy fringe
const FLOYD = `vec2 mapB(vec3 p);
float floydHair(vec3 p){ float v=p.y-.12*p.z, k=smoothstep(2.,9.,v); float ro=atan(p.x,p.z+1.5), d=ell(p-vec3(0,4.1,-1.3),vec3(7.45,8.05,8.85))-.05-1.25*k; d+=(.16*sin(ro*31.+5.*ns(p*.35)+p.y*.5)+.12*sin(ro*67.+6.*ns(p*.5)))*k+.25*(ns(p*.55)-.5)*k; d=smax(d,-(v-1.2),1.2); d=smax(d,-ell(p-vec3(0,-2.6,8.9),vec3(7.0,10.6,8.4)),.8);
 for(int i=0;i<15;i++){ float f=float(i)/14., x=mix(-6.2,6.,f), r1=fract(sin(float(i)*12.99)*43758.5), r2=fract(sin(float(i)*78.23)*12543.7), r3=fract(sin(float(i)*39.4)*9731.3); vec3 a=vec3(x*.82,11.6-.045*x*x-r1*.8,3.2-r3*2.4), b=vec3(x+.9*(r2-.3),12.4-.05*x*x+r1*1.2,8.6-.05*x*x+r2), c=vec3(x+1.8*(r3-.25),6.9-.02*x*x-2.2*r2,9.3-.085*x*x+r1*.5); d=smin(d,lock(p,a,b,c,1.25,.14),.55); }
 for(int i=0;i<12;i++){ float r1=fract(sin(float(i)*51.7)*23421.6), r2=fract(sin(float(i)*17.3)*6543.2), x=mix(-4.6,4.6,r1), z=mix(-6.,3.,float(i)/11.); vec3 a=vec3(x,11.3-.06*x*x-.02*z*z,z), b=a+vec3((r2-.5)*2.,1.7,1.6), c=a+vec3((r2-.5)*4.,.9,3.6); d=smin(d,lock(p,a,b,c,1.15,.12),.6); }
 return d; }
// Azure Flames: a shaggy mop of tapering locks from the crown, short over the brow, longer at the sides and the neck
float azureEnd(float a){ float c=cos(a); return c>0.?mix(-2.6,4.2,smoothstep(.25,.8,c)):mix(-2.6,-7.2,smoothstep(0.,-.7,c)); }
float azureHair(vec3 p){ float d=ell(p-vec3(0,4.5,-1.4),vec3(7.75,8.2,9.0)); d=smax(d,-(p.y-mix(6.8,-3.,smoothstep(4.,-2.5,p.z))),1.);
 for(int j=0;j<3;j++){ int n=j==0?21:j==1?17:11; for(int i=0;i<n;i++){ float k=float(i)+float(j)*37., r1=fract(sin(k*12.99+1.)*43758.5), r2=fract(sin(k*78.23+2.)*12543.7), r3=fract(sin(k*39.4+3.)*9731.3), a=(float(i)+.5*float(j)+.7*(r1-.5))/float(n)*6.2832, e=azureEnd(a)+float(j)*2.1+(r2-.5)*2.4, out1=1.13+.05*float(j)+.08*r3; vec2 u=vec2(sin(a)*7.5,cos(a)*8.8), w=vec2(cos(a),-sin(a))*(r3-.5)*3.2;
  vec3 A=vec3(u.x*.34,12.-.25*float(2-j),u.y*.34-1.2), B=vec3(u.x*out1,10.2+float(j)*1.1,u.y*out1-1.2), C=vec3(u.x*(out1+.05)+w.x,e,u.y*(out1+.05)-1.2+w.y); d=smin(d,lock(p,A,B,C,1.55,.12),.35); } }
 return d; }
vec2 map(vec3 p){ vec2 r=mapB(p);
#if PART==0
#if HERO==9
 r=U(r,azureHair(p),30.);
#else
 r=U(r,floydHair(p),30.);
#endif
#endif
 return r; }
`;
function heroes(src) {
  const id = src.indexOf("vec4 shade("), cut = between(src, "vec3 L=normalize(key)", AO); let head = src.slice(0, id); const j = head.indexOf("vec2 map(vec3 p){"); if (j < 0) throw new Error("no map");
  head = head.slice(0, j) + "\n#if HERO==0||HERO==9\n" + FLOYD + "#define map mapB\n#endif\n" + head.slice(j).replace("float bmap(", "\n#undef map\nfloat bmap(");
  return head + LOOK + cut + " if(M==30){ alb=vec3(.15,.078,.038)*(.55+.9*ns(vec3(atan(p.x,p.z+1.5)*30.,p.y*.5,p.z*.6))); spec=.2; gl=14.; met=0.; glow=0.;\n#if HERO==9 && PART==0\n { float a=atan(p.x,p.z+1.2), e=azureEnd(a), st=ns(vec3(a*26.,p.y*.35,p.z*.5)), t=(p.y-e)/(11.5-e)+(st-.5)*.34; vec3 ice=mix(vec3(.36,.66,.98),vec3(.80,.84,.90),smoothstep(-.05,.35,t)); alb=mix(ice,vec3(.022,.020,.022),smoothstep(.5,.72,t))*(.62+.6*st); }\n#endif\n } me=met; ro=M==4?.12:" + ROUGH + "; return glow>0.?C[6]*1.7:alb; }\n" + MAIN; }
function nia(src) { const id = src.indexOf("vec4 shade("); return src.slice(0, id) + LOOK + between(src, "vec3 L=normalize(key)", AO) + " me=M==5||M==6?1.:0.; ro=M==4?.12:M==8?.08:M==1?.5:" + ROUGH + "; return alb; }\n" + MAIN; }
function beasts(src) { const id = src.indexOf("vec4 shade("); return src.slice(0, id) + LOOK + " vec3 q=vec3(p.xy,abs(p.z));" + between(src, " vec3 L=normalize(key),alb;", AO) + " me=0.; ro=M==4?.1:" + ROUGH + "; return alb; }\n" + MAIN; }
function dino(src, n) { const id = src.indexOf("vec4 shade("); return src.slice(0, id).replace("uniform int NSP;", "const int NSP=" + n + ";") + LOOK + between(src, " vec3 alb; float spec=.16,gl=22.;", AO) + " me=0.; ro=m.y>3.5&&m.y<4.5?.1:" + ROUGH + "; return alb; }\n" + MAIN; }
const tables = (f, names) => { const h = fs.readFileSync(path.join(root, f), "utf8"), a = h.lastIndexOf("<script>") + 8; return new Function(h.slice(a, h.lastIndexOf("</script>")) + "\nreturn {" + names + "};")(); };
(async () => {
  const { MeshoptSimplifier: S } = await import(require.resolve("meshoptimizer")); await S.ready;
  const args = process.argv.slice(2), want = args[0] || "all", b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  let busy = 0; const slot = async () => { while (busy >= 4) await new Promise(r => setTimeout(r, 60)); busy++; }, run = async jobs => { const q = jobs.slice(), got = {}; await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const J = q.shift(), t = Date.now(), key = path.join(os.tmpdir(), "mesh-" + crypto.createHash("sha1").update(JSON.stringify([J.src, J.vals, J.box, J.h, page])).digest("hex") + ".json"); let r;   // shapes already worked out are kept in the temp folder
      if (fs.existsSync(key)) r = JSON.parse(fs.readFileSync(key)); else { await slot(); const p = await b.newPage(); p.setDefaultTimeout(0); await p.goto("file://" + path.join(__dirname, "mesh.html")); r = await p.evaluate(([s, v, x, h]) => mesh(s, v, x, h), [J.src, J.vals, J.box, J.h]); await p.close(); busy--; if (!r) throw new Error("empty " + J.n); fs.writeFileSync(key, JSON.stringify(r)); } got[J.n] = small(r, J); console.log(J.n, "points", r.n, "triangles", r.tris, "->", got[J.n].idx.length / 3, ((Date.now() - t) / 1000).toFixed(1) + "s"); } })); return jobs.map(J => got[J.n]); };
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
  const join = (A, B) => { const open = b => { const n = b.readUInt32LE(0); return { list: JSON.parse(b.subarray(4, 4 + n)), data: b.subarray(4 + n) }; }, a = open(A), b = open(B), list = [], bufs = []; let off = 0;   // two model files in one; what is in both comes from the second
    for (const [f, L] of [[a, a.list.filter(m => !b.list.some(q => q.n === m.n))], [b, b.list]]) for (const m of L) { const q = { ...m }; for (const [k, l] of [["p", m.v * 8], ["q", m.v * 4], ["c", m.v * 4], ["e", m.v * 4], ["x", m.i * 2]]) { const l4 = Math.ceil(l / 4) * 4; q[k] = off; bufs.push(f.data.subarray(m[k], m[k] + l4)); off += l4; } list.push(q); }
    let t = Buffer.from(JSON.stringify(list)); t = Buffer.concat([t, Buffer.alloc((4 - t.length % 4) % 4, 32)]); const h = Buffer.alloc(4); h.writeUInt32LE(t.length); return Buffer.concat([h, t, ...bufs]); };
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
  const NEW = {   // bikes that only exist in 3D: tools/cruise3d/bikes.glsl. look: factory colours that differ from the Volt's
    max: { wk: 40, look: { "vec3(.92,.22,.015)": "vec3(.62,.63,.66)" }, vals: { C0: [.011, .011, .013], C1: [.9, .9, .9] }, body: { ...ZB, 14: 0 }, bars: { ...ZH, 14: 0 }, arm: { 9: 7, 5: 7 } },
    base: { wk: 40, look: { "vec3(.92,.22,.015)": "vec3(.05,.05,.06)" }, vals: { C0: [.86, .88, .91], C1: [.02, .02, .03] }, body: { ...ZB }, bars: { ...ZH }, arm: { 9: 7 } },
    street: { wk: 41, look: { "vec3(.90,.42,.08)": "vec3(.96,.20,.012)", "k.a=vec3(.032)*(.5+ns(p*7.))": "k.a=vec3(.96,.20,.012)", "vec3(.92,.22,.015)": "vec3(.05,.05,.06)" }, vals: { C0: [.012, .012, .014], C1: [.9, .9, .9] }, body: { ...ZB, 9: 0, 17: 7 }, bars: { ...ZH, 2: 0 }, arm: { 17: 7, 8: 3 } },
    quad: { wk: 42, look: { "vec3(.90,.42,.08)": "vec3(.035,.036,.04)" }, vals: { C0: [.60, .018, .010], C1: [.9, .9, .9] }, body: { ...ZB, 9: 0, 17: 7 }, bars: { ...ZH }, arm: { 4: 7 } },
    snow: { wk: 40, look: { "vec3(.92,.22,.015)": "vec3(.03,.22,.75)", "vec3(.90,.42,.08)": "vec3(.035,.036,.04)" }, vals: { C0: [.74, .80, .88], C1: [.03, .22, .75] }, body: { ...ZB, 14: 0 }, bars: { ...ZH, 14: 0 }, arm: { 0: 1, 2: 9, 15: 4, 17: 7 } },
    comet: { wk: 46, look: { "k.a=vec3(.86,.87,.89)": "k.a=vec3(.05,.052,.058)", "vec3(.92,.22,.015)": "vec3(.75,.03,.02)" }, vals: { C0: [.012, .085, .62], C1: [.88, .89, .92] }, body: { ...ZB }, bars: { ...ZH }, arm: { 9: 7, 0: 1, 8: 3 }, wheel: { 2: 9, 14: 5 } },
    thunder: { wk: 47, look: { "vec3(.92,.22,.015)": "vec3(.70,.71,.74)" }, vals: { C0: [.235, .006, .014], C1: [.80, .68, .42] }, body: { ...ZB }, bars: { ...ZH }, arm: { 9: 7, 0: 1, 4: 3, 2: 0 }, wheel: { 2: 9 } },
    rascal: { wk: 40, look: { "vec3(.92,.22,.015)": "vec3(.80,.62,.02)" }, vals: { C0: [.16, .60, .012], C1: [.86, .87, .90] }, body: { ...ZB, 1: 0 }, bars: { ...ZH, 1: 0 }, arm: { 4: 7, 0: 1 } },
    flash: { wk: 45, look: { "vec3(.92,.22,.015)": "vec3(.70,.71,.74)" }, vals: { C0: [.006, .062, .026], C1: [.80, .60, .22] }, body: { ...ZB, 23: 8 }, bars: { ...ZH, 23: 6 }, arm: { 9: 7, 0: 1, 4: 3 }, wheel: { 2: 9 } },
    pioneer: { wk: 60, look: { "k.a=vec3(.86,.87,.89)": "k.a=vec3(.05,.13,.09)", "vec3(.016,.016,.018)*(.8+.5*g)": "vec3(.72,.62,.44)*(.85+.3*g)", "vec3(.90,.42,.08)": "vec3(.04,.12,.08)", "vec3(.92,.22,.015)": "vec3(.70,.71,.74)" }, vals: { C0: [.035, .12, .075], C1: [.78, .66, .42] }, body: { ...ZB, 17: 7, 23: 8, 2: 0 }, bars: { ...ZH, 17: 7, 23: 6, 8: 0 }, arm: { 17: 7, 0: 1, 23: 0 }, wheel: { 2: 9, 14: 5 } },
    scooter: { wk: 61, look: { "k.a=vec3(.032)*(.5+ns(p*7.))": "k.a=vec3(.80,.76,.66)", "vec3(.030,.031,.036)": "vec3(.66,.70,.70)" }, vals: { C0: [.28, .68, .58], C1: [.86, .82, .72] }, body: { ...ZB, 5: 0 }, bars: { ...ZH }, arm: { 0: 1, 4: 7 }, wheel: { 2: 9, 5: 5 } },
    atlas: { wk: 40, look: { "vec3(.90,.42,.08)": "vec3(.80,.10,.02)", "vec3(.92,.22,.015)": "vec3(.80,.62,.02)" }, vals: { C0: [.74, .66, .50], C1: [.02, .021, .025] }, body: { ...ZB, 17: 7 }, bars: { ...ZH }, arm: { 9: 7 } },
    sunny: { wk: 62, look: { "k.a=vec3(.86,.87,.89)": "k.a=vec3(.80,.12,.10)", "vec3(.016,.016,.018)*(.8+.5*g)": "vec3(.80,.72,.55)*(.85+.3*g)", "vec3(.90,.42,.08)": "vec3(.10,.46,.62)", "k.a=vec3(.032)*(.5+ns(p*7.))": "k.a=vec3(.30,.13,.05)" }, vals: { C0: [.10, .46, .62], C1: [.88, .84, .74] }, body: { ...ZB, 17: 7, 23: 8, 2: 0 }, bars: { ...ZH, 17: 7, 23: 0 }, arm: { 17: 7, 0: 1 }, wheel: { 2: 9, 14: 5 } },
    halo: { wk: 63, look: { "k.a=mix(vec3(.30,.32,.36),vec3(.80,.83,.88),w)": "k.a=vec3(.10,.75,.95)", "k.e=vec3(.20,.19,.15)*w": "k.e=vec3(.05,.55,.75)" }, vals: { C0: [.80, .83, .87], C1: [.03, .032, .038] }, body: { ...ZB }, bars: { ...ZH, 0: 1 }, arm: { 0: 1 } },
    apex: { wk: 43, part: "racer", look: { "vec3(.90,.42,.08)": "vec3(.46,.47,.50)", "vec3(.92,.22,.015)": "vec3(.85,.62,.03)" }, vals: { C0: [.022, .07, .42], C1: [.9, .9, .9] }, body: { ...ZB, 9: 0, 17: 7 }, bars: { ...ZH, 2: 0 }, arm: { 0: 1, 17: 7 } },
    dart: { wk: 44, part: "racer", look: { "vec3(.90,.42,.08)": "vec3(.05,.05,.056)", "vec3(.92,.22,.015)": "vec3(.55,.56,.6)" }, vals: { C0: [.78, .20, .012], C1: [.9, .9, .9] }, body: { ...ZB, 9: 0, 17: 7 }, bars: { ...ZH, 2: 0 }, arm: { 0: 1, 17: 7 } },
    bullet: { wk: 45, look: { "vec3(.90,.42,.08)": "vec3(.05,.05,.056)", "vec3(.92,.22,.015)": "vec3(.70,.71,.74)" }, vals: { C0: [.66, .69, .73], C1: [.62, .02, .02] }, body: { ...ZB, 17: 7, 23: 8 }, bars: { ...ZH }, arm: { 0: 1, 17: 7 }, wheel: { 2: 9 } },
    pulse: { wk: 64, arms: "racer", look: { "vec3(.90,.42,.08)": "vec3(.05,.05,.056)", "vec3(.92,.22,.015)": "vec3(.03,.55,.75)", "k.a=mix(vec3(.30,.32,.36),vec3(.80,.83,.88),w)": "k.a=vec3(.10,.85,.75)", "k.e=vec3(.20,.19,.15)*w": "k.e=vec3(.05,.65,.55)" }, vals: { C0: [.030, .032, .038], C1: [.03, .72, .52] }, body: { ...ZB, 17: 7 }, bars: { ...ZH, 2: 0 }, arm: { 0: 1, 17: 7 } },
    badger: { wk: 42, look: { "vec3(.90,.42,.08)": "vec3(.75,.77,.80)" }, vals: { C0: [.86, .88, .91], C1: [.62, .02, .015] }, body: { ...ZB, 17: 7 }, bars: { ...ZH }, arm: { 4: 7 } },
    husky: { wk: 65, look: { "vec3(.90,.42,.08)": "vec3(.80,.52,.02)" }, vals: { C0: [.86, .54, .012], C1: [.02, .021, .025] }, body: { ...ZB, 17: 7 }, bars: { ...ZH, 7: 0 }, arm: { 2: 9 }, wheel: { 0: 1 } },
    // on the water: no wheels, no arms. The white hull is the "frame", the dark parts of the seat stay as they are
    jet: { wk: 50, look: {}, vals: { C0: [.93, .30, .012], C1: [.012, .035, .16] }, body: { 0: 1, 1: 2, 7: 8, 14: 7 }, bars: { 1: 2, 2: 6 } },
    foil: { wk: 51, look: {}, vals: { C0: [.80, .84, .88], C1: [.95, .22, .012] }, body: { 0: 1, 1: 2, 5: 7, 2: 8 } },
    hydro: { wk: 52, look: {}, vals: { C0: [.012, .52, .50], C1: [.012, .035, .16] }, body: { 0: 1, 1: 2, 7: 8, 14: 7 }, bars: { 0: 1, 2: 6 }, arm: {} },
    standup: { wk: 56, look: {}, vals: { C0: [.36, .80, .012], C1: [.012, .013, .016] }, body: { 0: 1, 1: 2, 14: 7 }, bars: { 1: 2, 2: 6 } },
    boat: { wk: 53, look: {}, vals: { C0: [.86, .035, .018], C1: [.012, .013, .016] }, body: { 0: 1, 1: 2, 7: 8, 14: 7 }, bars: { 1: 2, 2: 6 } } };
  NEW.skiboat = { ...NEW.boat, wk: 54, part: "boat", vals: { C0: [.012, .20, .62], C1: [.93, .30, .012] } }; NEW.fisher = { ...NEW.boat, wk: 55, part: "boat", vals: { C0: [.010, .30, .16], C1: [.80, .80, .78] } };
  NEW.runabout = { ...NEW.boat, wk: 57, part: "boat", look: { "k.a=mix(vec3(.62,.36,.16),vec3(.80,.07,.05),step(.36,s)*step(s,.64))*(.8+.3*ns(p*vec3(.4,6.,3.)))": "k.a=vec3(.80,.66,.42)" }, vals: { C0: [.26, .062, .016], C1: [.20, .012, .010] }, body: { 0: 1, 1: 7, 7: 8 } }; NEW.hover = { ...NEW.boat, wk: 58, part: "boat", look: { "k.a=mix(vec3(.30,.32,.36),vec3(.80,.83,.88),w)": "k.a=vec3(.10,.75,.95)", "k.e=vec3(.20,.19,.15)*w": "k.e=vec3(.05,.55,.75)" }, vals: { C0: [.80, .83, .87], C1: [.93, .30, .012] } };
  for (const id in NEW) if (want === "all" || want.split(",").includes(id)) {
    const N = NEW[id], G = fs.readFileSync(path.join(__dirname, "bikes.glsl"), "utf8").split(/^\/\/== (\w+)\n/m), part = n => { const i = G.indexOf(n); if (i < 0) throw new Error("no " + n + " in bikes.glsl"); return G[i + 1]; }; let W = O(read("tools/wheels/sculpt.html")); const i = W.indexOf("#elif VEH==6\n") + 13, j = W.indexOf("#elif VEH==5\n", i); W = W.slice(0, i) + (id === "snow" ? part(id) + part("max").split("\n #else\n")[1] : N.arms ? part(N.arms).split("\n #else\n")[0] + "\n #else\n" + part(id) : part(N.part || id)) + W.slice(j); W = W.replace("vec2 bodyMap(vec3 p)", () => part("shapes") + "vec2 bodyMap(vec3 p)"); W = W.replace("#elif WK>=20\n", () => part("wheels") + "#elif WK>=20\n"); for (const k in N.look) { if (!W.includes(k)) throw new Error("the sculpture changed: " + k); W = W.replace(k, () => N.look[k]); }
    const def = (L, r) => HEAD + `#define VEH 6\n#define LAYER ${L}\n#define SPLIT 0\n#define WK ${N.wk}\n#define SS 1\n#define FARW 0\n#define WR ${r}.0\n#define R0 31.0\n#define R1 32.0\n`, vals = N.vals;
    let L = [
      { n: "body", z: N.body, src: def(0, 31) + wheels(W, "not"), vals, box: [-104, 18, -20, 58, 126, 20], h: .7, tris: 14000 },
      { n: "bars", z: N.bars, src: def(0, 31) + wheels(W, "only"), vals, box: [24, 50, -34, 116, 132, 34], h: .6, tris: 7000 },
      { n: "arm", z: N.arm, src: def(2, 31) + wheels(W), vals, box: [-74, 20, -16, 6, 56, 16], h: .65, tris: 2800 },
      { n: "fork", z: N.arm, src: def(2, 31) + wheels(W), vals, box: [50, 22, -16, 82, 74, 16], h: .6, tris: 2000 },
      { n: "wheelB", z: N.wheel || ZW, src: def(3, 31) + wheels(W), vals, box: [-33, -33, -9, 33, 33, 9], h: .5, tris: id !== "street" && id !== "snow" ? 9000 : 4600 },
      { n: "wheelF", z: N.wheel || ZW, src: def(4, 32) + wheels(W), vals, box: [-34, -34, -9, 34, 34, 9], h: .5, tris: id !== "street" && id !== "snow" ? 9000 : 4600 }];
    const box = (n, b, tris) => { const q = L.find(q => q.n === n); q.box = b; if (tris) q.tris = tris; };
    if (id === "quad" || id === "badger") { L = L.filter(q => q.n !== "fork"); box("body", [-104, 20, -50, 116, 108, 50], 24000); box("bars", [24, 84, -34, 66, 132, 34]); box("arm", [-76, 18, -32, 4, 52, 32]); for (const n of ["wheelB", "wheelF"]) box(n, n === "wheelB" ? [-33, -33, -13, 33, 33, 13] : [-34, -34, -13, 34, 34, 13], 7000); }
    if (id === "comet") { box("body", [-104, 18, -20, 98, 130, 20], 17000); box("arm", [-102, 20, -16, 6, 70, 16], 3600); box("fork", [34, 22, -16, 112, 74, 16], 3600); }
    if (id === "thunder") { box("body", [-80, 18, -22, 60, 112, 22], 19000); box("bars", [22, 50, -34, 84, 142, 34], 8500); box("arm", [-106, 18, -18, 6, 74, 18], 5200); box("fork", [30, 22, -18, 114, 74, 18], 4600); }
    if (id === "flash") { box("body", [-94, 18, -20, 60, 112, 20], 17000); box("arm", [-102, 20, -16, 6, 70, 16], 3600); box("fork", [34, 22, -16, 112, 74, 16], 3600); box("bars", [22, 50, -36, 84, 130, 36], 7500); } if (id === "rascal") box("bars", [24, 50, -34, 118, 132, 34], 7500);
    if (id === "pioneer") { box("body", [-42, 20, -20, 56, 98, 20], 14000); box("bars", [24, 50, -34, 82, 126, 34], 6500); box("arm", [-102, 14, -14, 8, 82, 14], 3600); box("fork", [34, 26, -12, 112, 74, 12], 2600); }
    if (id === "scooter") { box("body", [-112, 18, -28, 54, 110, 28], 17000); box("bars", [24, 50, -36, 72, 142, 36], 7000); box("arm", [-76, 20, -16, 2, 52, 14], 1600); box("fork", [30, 24, -14, 114, 74, 16], 3000); for (const n of ["wheelB", "wheelF"]) L.find(q => q.n === n).tris = 5000; }
    if (id === "atlas") { box("body", [-102, 18, -36, 108, 142, 36], 20000); box("bars", [24, 50, -36, 62, 142, 36], 5500); box("arm", [-102, 20, -16, 6, 70, 16], 3400); box("fork", [34, 22, -16, 112, 74, 16], 3000); }
    if (id === "sunny") { box("body", [-46, 20, -22, 58, 102, 22], 11000); box("bars", [24, 50, -34, 94, 130, 34], 8000); box("arm", [-104, 20, -14, 12, 80, 14], 5200); box("fork", [32, 26, -14, 112, 74, 14], 2600); for (const n of ["wheelB", "wheelF"]) L.find(q => q.n === n).tris = 6000; }
    if (id === "halo") { box("body", [-98, 18, -22, 76, 114, 22], 15000); box("bars", [22, 50, -36, 70, 130, 36], 4200); box("arm", [-84, 10, -16, 6, 56, 16], 3000); box("fork", [50, 24, -16, 82, 72, 16], 1800); for (const n of ["wheelB", "wheelF"]) L.find(q => q.n === n).tris = 4200; }
    if (id === "bullet") { box("body", [-100, 13, -23, 116, 122, 23], 19000); box("bars", [32, 50, -35, 72, 108, 35], 3400); box("arm", [-102, 20, -16, 6, 70, 16], 3200); box("fork", [54, 24, -14, 80, 66, 14], 1200); for (const n of ["wheelB", "wheelF"]) L.find(q => q.n === n).tris = 6000; }
    if (id === "badger") { box("body", [-112, 20, -50, 110, 108, 50], 21000); box("bars", [24, 84, -34, 66, 132, 34], 5000); }
    if (id === "pulse") { box("body", [-102, 14, -30, 104, 126, 30], 20000); box("bars", [32, 50, -35, 72, 108, 35], 3600); box("arm", [-78, 18, -18, 6, 70, 18], 3400); box("fork", [30, 18, -16, 112, 78, 16], 3200); box("wheelB", [-33, -33, -11, 33, 33, 11], 5200); box("wheelF", [-34, -34, -9, 34, 34, 9], 5600); }
    if (id === "husky") { L = L.filter(q => q.n !== "fork" && q.n !== "wheelB"); box("body", [-128, 20, -40, 118, 118, 40], 20000); box("bars", [24, 84, -34, 58, 128, 34], 3600); box("arm", [-118, -2, -20, 36, 36, 20], 9000); const k = L.find(q => q.n === "wheelF"); k.n = "ski"; k.box = [-56, -36, -10, 64, 20, 10]; k.tris = 3200; k.h = .6; }
    if (id === "snow") { L = L.filter(q => !q.n.startsWith("wheel")); box("arm", [-128, -2, -15, 6, 58, 15], 11000); box("fork", [20, -3, -16, 126, 74, 16], 4500); }
    if (N.part === "racer") { box("body", [-106, 16, -26, 102, 128, 26], 22000); box("bars", [32, 50, -35, 72, 108, 35], 3600); box("arm", [-78, 18, -18, 6, 70, 18], 3400); box("fork", [30, 18, -16, 112, 78, 16], 3200); box("wheelB", [-33, -33, -11, 33, 33, 11], 5200); box("wheelF", [-34, -34, -9, 34, 34, 9], 5600); }
    if (id === "jet") { L = L.filter(q => q.n === "body" || q.n === "bars"); box("body", [-138, -2, -50, 138, 122, 50], 26000); box("bars", [24, 88, -36, 62, 130, 36], 4200); L[0].h = .95; }
    if (id === "standup") { L = L.filter(q => q.n === "body" || q.n === "bars"); box("body", [-116, -2, -34, 112, 116, 34], 22000); box("bars", [24, 104, -36, 60, 130, 36], 3400); L[0].h = .8; }
    if (id === "foil") { L = L.filter(q => q.n === "body"); box("body", [-76, -76, -56, 80, 12, 56], 12000); L[0].h = .55; }
    if (id === "hydro") { L = L.filter(q => q.n === "body" || q.n === "bars" || q.n === "arm"); box("body", [-72, -64, -64, 74, 104, 64], 19000); box("bars", [26, -50, -34, 118, 128, 34], 8000); box("arm", [-20, 16, -24, 14, 50, 24], 3200); L[2].n = "crank"; L[0].h = .8; }
    if (id === "boat" || N.part === "boat") { L = L.filter(q => q.n === "body" || q.n === "bars"); box("body", [-236, -4, -92, 194, 146, 92], 38000); box("bars", [0, 70, -24, 50, 118, 24], 2600); L[0].h = 1.4; L[0].cw = 4; if (id === "skiboat") { L[0].box = [-262, -4, -92, 194, 178, 92]; L[0].tris = 42000; } if (id === "runabout") { L[0].box = [-222, -4, -92, 196, 116, 92]; L[0].tris = 36000; L[0].h = 1.2; } if (id === "hover") { L[0].box = [-226, -72, -96, 194, 112, 96]; L[0].tris = 34000; } if (id === "fisher") { L[0].box = [-266, -8, -92, 194, 226, 92]; L[0].tris = 44000; } }
    save(id + ".bin", await run(L)); }
  if (want === "all" || want === "wheels") {   // the garage's tyres, rims (radius 31, scaled to fit), hand guards and mud guard, for every bike
    const W = O(read("tools/wheels/sculpt.html")), def = k => HEAD + `#define VEH 6\n#define LAYER 3\n#define SPLIT 0\n#define WK ${k}\n#define SS 1\n#define FARW 0\n#define WR 31.0\n#define R0 31.0\n#define R1 32.0\n`, vals = { C0: [.010, .010, .012], C1: [.02, .10, .85] };
    save("parts.bin", await run([...[["street", 20, 2600], ["knobbly", 21, 6000], ["spokes", 22, 4200], ["star", 23, 2400], ["disc", 24, 2400]].map(([n, k, tris]) => ({ n, z: ZW, src: def(k) + wheels(W), vals, box: [-33, -33, -9, 33, 33, 9], h: .5, tris })),
      { n: "guards", z: ZB, src: def(30) + wheels(W), vals, box: [24, 108, -36, 54, 132, 36], h: .5, tris: 1800 }, { n: "mud", z: ZB, src: def(31) + wheels(W), vals, box: [-40, -4, -13, 40, 40, 13], h: .5, tris: 2200 } ]));
  }
  if (want === "all" || want === "city") {   // traffic, a police car, a taxi and people for the city (tools/cruise3d/city.glsl). Each car comes twice: near, and simpler for far away
    const C = fs.readFileSync(path.join(__dirname, "city.glsl"), "utf8"), ID = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(k => [k - 1, k])), J = (n, k, box, h, tris, more) => ({ n, z: ID, src: `#version 300 es\n//MODE\n#define KIND ${k}\n#define FAR ${n.endsWith("Far") ? 1 : 0}\n` + C + MAIN, vals: {}, box, h, tris, ...more }), L = [];
    for (const [n, k, box, h, near, far] of [["sedan", 0, [-188, 12, -86, 188, 124, 86], 1.7, 5200, 700], ["small", 1, [-150, 12, -86, 150, 128, 86], 1.7, 4800, 650], ["van", 2, [-214, 12, -98, 216, 178, 98], 2.1, 4400, 650], ["police", 3, [-188, 12, -86, 190, 132, 86], 1.7, 7600, 1300], ["taxi", 4, [-188, 12, -86, 188, 130, 86], 1.7, 6200, 1000], ["bus", 5, [-430, 16, -116, 438, 254, 116], 3.4, 5200, 900]]) L.push(J(n, k, box, h, near), J(n + "Far", k, box, h, far, { err: .05 }));
    L.push(J("truck", 10, [-622, -3, -116, 292, 190, 116], 2.7, 9000), J("truckFar", 10, [-622, -3, -116, 292, 190, 116], 4.2, 1500, { err: .05 }));
    L.push(J("wheel", 6, [-28, -28, -11, 28, 28, 11], .9, 700)); for (const [n, k] of [["man", 7], ["woman", 8], ["cop", 9]]) L.push(J(n, k, [-18, -2, -32, 20, 146, 32], .75, 2600)); const only = process.env.ONLY && process.env.ONLY.split(","), F = path.join(root, "3d/city.bin"), was = only && fs.readFileSync(F); save("city.bin", await run(only ? L.filter(q => only.includes(q.n)) : L)); if (only) fs.writeFileSync(F, join(was, fs.readFileSync(F))); }   // ONLY=truck,truckFar: make just these again and keep the rest of the file
  const ALL = ["floyd", "nia", "niablack", "kenji", "juniper", "dino", "rover", "kit", "fireman", "officer", "sprocket", "owlivia", "azure", "ptero", "spino", "raptor", "galli"], ids = want === "all" || want === "heroes" ? ALL : want.split(",").filter(k => ALL.includes(k)), one = process.env.ONLY && process.env.ONLY.split(",");
  const V3 = [.4, .8, .5], quad = o => { const q = []; for (let i = 0; i < o.length; i += 4) q.push([o[i], o[i + 1], o[i + 2], o[i + 3]]); return q; }, up = (b, d) => [b[0] - 2, -b[3] - 2, -d, b[2] + 2, -b[1] + 2, d];   // the picture's box (y down) to a block of space (y up)
  const H = O(read("tools/heroes/sculpt.html")), HT = tables("tools/heroes/sculpt.html", "HEROES,EXTRA"), N = O(read("tools/nia/sculpt.html")), B = O(read("tools/beasts/sculpt.html")), BT = tables("tools/beasts/sculpt.html", "BEASTS,partsOf,cat,hex"), D = O(read("tools/dino/sculpt.html")), DT = tables("tools/dino/sculpt.html", "PARTS,BODY,SKULL,JAW,SPIKES,cat");
  const GRIP = n => n === "farm" ? "#define FARSIDE\n#define GRIP\n" : "";   // riders.js turns the forearm so that this side of the hand comes down on the handlebar, fingers closed round it
  const LIMBS = [["torso", 1, [-20, -8, -15, 20, 49, 15], .5, 4500], ["pelvis", 2, [-19, -19, -16, 19, 9, 17], .5, 2400], ["uarm", 4, [-10, -26, -10, 10, 10, 10], .45, 1000], ["farm", 5, [-7, -29, -7, 8, 7, 9], .3, 3000], ["thigh", 6, [-11, -37, -10, 11, 10, 10], .5, 1100], ["shin", 7, [-10, -32, -9, 10, 8, 9], .45, 1300], ["foot", 8, [-8, -7, -7, 15, 7, 7], .45, 900]];
  await Promise.all(ids.map(async id => { let L;
    if (HT.HEROES[id]) { const h = HT.HEROES[id], vals = { C: h.col, "C[0]": h.col, key: V3, yaw: 0 }, J = ([n, P, box, st, tris, err]) => ({ n, src: HEAD + `#define HERO ${h.H}\n#define PART ${P}\n#define BLINK 0\n#define OPEN 0\n#define SS 1\n#define DEPTH 0\n` + GRIP(n) + heroes(H), vals, box, h: st, tris, err }), e = HT.EXTRA[id] || {};
      L = [["head", 0, [-19, -16, -20, 19, 22, 24], .28, 7000], ...LIMBS]; if (e.item) L.push(["item", 9, up(e.item, 9), id === "owlivia" ? .35 : .5, id === "owlivia" ? 2600 : id === "rover" ? 500 : 1500]); if (e.bend) L.push(["bend", 10, up(e.bend, 7), .45, id === "juniper" ? 2600 : 900]); L = L.map(J); }
    else if (id.startsWith("nia")) { const vals = { key: V3, yaw: 0, dark: id === "nia" ? 0 : 1 }; L = [["head", 0, [-15, -16, -17, 15, 18, 16], .26, 7500], ...LIMBS, ["panel", 10, [-11, -24, -5, 11, 3, 7], .45, 700], ["plait", 11, [-5, -5, -3, 5, 5, 3], .35, 260], ["sword", 9, [-20, -7, -5, 54, 7, 5], .4, 1300]].map(([n, P, box, st, tris]) => ({ n, src: HEAD + `#define PART ${P}\n#define BLINK 0\n#define OPEN 0\n#define SS 1\n` + GRIP(n) + nia(N), vals, box, h: st, tris })); }
    else if (id === "dino") { const T = { body: 7000, tail: 4200, skull: 6500, jaw: 2600, thigh: 1500, shin: 800, ankle: 700, foot: 1500, claw: 500, arm: 500, hand: 1200 }, Z = { 0: 24, 1: 15, 2: 13, 3: 14 };
      L = DT.PARTS.filter(p => T[p.n]).map(p => { const vals = { key: V3, roll: 0 }; if (p.P < 3) { const [o, a, b] = DT.cat([DT.BODY, DT.SKULL, DT.JAW][p.P]); vals.Q = quad(o); vals.QX = [a, b]; } let box = up(p.box, Z[p.P] || 11), sp = []; if (p.n === "body") box = [-32, 34, -24, 68, 112, 24]; if (p.n === "tail") box = [-133, 40, -18, -16, 98, 18]; if (!p.P) { sp = DT.SPIKES.filter(k => p.n === "body" ? k[0] > -20 : k[0] < -20); vals.SP = sp; } return { n: p.n, src: HEAD + `#define PART ${p.P}\n#define SS 1\n` + dino(D, sp.length), vals, box, h: p.P < 1 ? .8 : p.P < 3 ? .4 : .5, tris: T[p.n] }; }); }
    else { const K = BT.BEASTS[id], T = { body: 3600, tail: 2600, neck: 1200, skull: 6000, jaw: 2200, thigh: 900, shin: 700, ankle: 400, foot: 1300, arm: 500, hand: 1200, sail: 2600, crest: 900, finger: 300 };
      L = BT.partsOf(id).filter(p => p.n !== "skullBlink").map(p => { const col = K.col.map(BT.hex); if (p.acc) col[3] = BT.hex(p.acc); const vals = { key: V3, D: K.leg, C: col, "C[0]": col }, k = K[p.n]; if (k) { const [o, a, b] = BT.cat(k); vals.Q = quad(o); vals.QX = [a, b]; } const big = p.n === "body" || p.n === "tail"; return { n: p.n, src: HEAD + `#define BEAST ${K.B}\n#define PART ${p.P}\n#define SS 1\n#define BLINK 0\n` + beasts(B), vals, box: up(p.box, big ? 17 : 12), h: big || p.n === "sail" ? .6 : p.n === "skull" || p.n === "jaw" ? .3 : .42, tris: T[p.n] || 120 }; }); }
    if (one) L = L.filter(j => one.includes(j.n)); L = L.map(j => ({ ...j, n: id + " " + j.n })); const r = await run(L); r.forEach(q => { q.n = q.n.split(" ")[1]; }); save(id + ".bin", r);
  }));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
