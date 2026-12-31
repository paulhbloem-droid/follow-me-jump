// The bikes of the 3D drive: their models, and everything the garage (garage.js) can change on them.
// A new bike: add its sculpture to tools/wheels, its meshes to tools/cruise3d/mesh.js (body, bars, arm, fork, wheelB, wheelF) and an entry to BIKES.
// Every point of a model knows its paint zone (ZONES, third byte of aE). paint = { zone: "#rrggbb" }; fit = { name, number, finish, tyre, rim, guards, mud, flag, glow, decal, exhaust, engine, turbo }.
// Anything missing from paint or fit keeps the factory look. Saved on the device in localStorage "fmj-bikes": { bike, paint: { id: paint }, fit: { id: fit }, coins, bikes: [ids], parts: [names] }.
// Coins (Paul, 2026-12-31): play coins earned with tricks in the 3D drive, spent in the garage. Never real money. A part is bought once and fits every bike; a sold bike gives half its price back and keeps its paint in case it is bought again.
import * as T from "./three.js";
import { DECALS, EXHAUST, ENGINE, DECAL_HEAD, DECAL, makeDecal, partShape, makeFire } from "./mods.js";   // decals, exhausts, motors and turbos
const V = (x, y, z) => new T.Vector3(x, y, z), U = 1 / 80;   // 80 of the game's units are one metre
export const ZONES = ["", "body", "letters", "forks", "spring", "wheels", "grips", "frame", "seat", "tyres", "decal"];   // decal: the colour of the picture on the body, not a part of the model
export const FINISH = { gloss: [0.24, 0], matt: [0.82, 0], metal: [0.3, 0.92], glitter: [0.3, 0.55] }, TYRES = ["street", "knobbly"], RIMS = ["spokes", "star", "disc"];
// colours: what each zone looks like from the factory (for the garage's buttons). side: the lettering [x, y, z, width, height, tilt]; plates: number plates on the sides [x, y, z, size]; front: the front plate [x, y, z, width, height, lean]; bars, tail: how far the hand guards and the flag move from where the Volt has them
export const BIKES = {
  volt: { name: "Volt", price: 100, file: "volt.bin", text: "VOLT", number: "1", colours: { body: "#1b1b1e", letters: "#2f7bff", forks: "#f7c860", spring: "#f58220", wheels: "#303136", grips: "#26262a", frame: "#34353a", seat: "#35353a", tyres: "#222224" }, side: [26, 79.5, 12.1, 34, 8.5, 0.06], plates: [-22, 76, 9.7, 13], front: [64.4, 101, 0, 9.5, 10.5, -0.2], pivot: [57, 76], bars: [0, 0, 0], tail: [0, 0, 0] },
  max: { name: "MAX", price: 400, file: "max.bin", text: "MAX", number: "", colours: { body: "#1c1c1f", letters: "#f4f5f7", forks: "#f7c860", spring: "#ced0d5", wheels: "#eeeff1", grips: "#26262a", frame: "#34353a", seat: "#35353a", tyres: "#222224" }, side: [29, 71, 10.95, 60, 15, 0], plates: null, front: [64.4, 98.2, 0, 7.6, 8.2, -0.28], pivot: [57, 76], bars: [0, 0, 0], tail: [6, 12, 0] },
  street: { name: "Ember", price: 350, file: "street.bin", text: "", number: "", colours: { body: "#1d1d20", letters: "#f4f5f7", forks: "#f7c860", spring: "#404045", wheels: "#303136", grips: "#fb7c1c", frame: "#fb7c1c", seat: "#35353a", tyres: "#222224" }, side: [22, 71, 7.75, 40, 10, 0], plates: null, front: [63.6, 92, 0, 12, 12, -0.3], pivot: [57, 76], bars: [0, 0, 0], tail: [8, 6, 0] },
  quad: { name: "Boulder", price: 500, file: "quad.bin", wide: 36, pipe: -22, text: "BOULDER", number: "", colours: { body: "#cb2418", letters: "#f4f5f7", forks: "#f7c860", spring: "#f58220", wheels: "#eeeff1", grips: "#26262a", frame: "#34353a", seat: "#35353a", tyres: "#222224" }, side: [42, 87.5, 13.75, 40, 10, -0.02], plates: null, front: [53.6, 118, 0, 9, 9, 0.4], pivot: [57, 76], bars: [0, 0, 0], tail: [-4, 0, 14] }
};   // pipe: how much higher the exhausts sit than on the Volt. wide: a quad, with wheels this far out on both sides. ski: a ski in front and a track behind, no wheels
export const partFits = (id, k) => !(BIKES[id].ski && (k === "tyre" || k === "rim" || k === "mud")) && !(BIKES[id].wide && (k === "mud" || k === "tyre" || k === "rim"));   // which of the garage's parts can go on a bike

export const SHOP = true;   // false: everything in the garage is free and no coins are shown
export const PRICES = { "finish.metal": 50, "finish.glitter": 80, "tyre.street": 40, "tyre.knobbly": 60, "rim.spokes": 60, "rim.star": 80, "rim.disc": 80, "guards": 50, "mud": 40, "flag": 30, "glow": 120, ...Object.fromEntries(Object.keys(DECALS).map(k => ["decal." + k, 60])), "exhaust.sport": 100, "exhaust.twin": 160, "exhaust.drag": 130, "engine.sport": 150, "engine.race": 300, "turbo": 350 };   // paint, matt, names and numbers are free
export const partOf = (k, v) => !SHOP || v == null || v === false ? "" : PRICES[k] ? k : PRICES[k + "." + v] ? k + "." + v : "";   // the name in PRICES of a choice in fit, or "" when it is free
export const priceOf = id => BIKES[id].price || 300, sellFor = id => Math.floor(priceOf(id) / 2);

// ----- what is saved -----
let memo = null; const clampCoins = n => Math.max(0, Math.min(999999, Math.round(n))), HEX = /^#[0-9a-f]{6}$/i, KEY = "fmj-bikes";
export const cleanName = t => String(t).toUpperCase().replace(/[^\p{L}\p{N} !?&.\-]/gu, "").replace(/^ +/, "").slice(0, 8), cleanNumber = t => String(t).replace(/[^0-9]/g, "").slice(0, 2);
export function saved() {
  let d = memo; if (!d) try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} const words = a => Array.isArray(a) ? [...new Set(a.filter(q => typeof q === "string"))] : null, old = !d || !words(d.parts), o = { bike: "volt", paint: {}, fit: {}, coins: d && Number.isFinite(d.coins) ? clampCoins(d.coins) : 0, bikes: words(d && d.bikes) || [], parts: words(d && d.parts) || [] };
  if (old && d && typeof d.bike === "string") o.bikes.push(...new Set(["volt", d.bike]));   // and so does the bike they were riding
  if (!o.bikes.some(b => Object.hasOwn(BIKES, b))) o.bikes.push("volt"); const have = SHOP ? o.bikes.filter(b => Object.hasOwn(BIKES, b)) : Object.keys(BIKES); o.bike = d && have.includes(d.bike) ? d.bike : have[0];
  for (const id in BIKES) { const p = d && d.paint && d.paint[id] || {}, f = d && d.fit && d.fit[id] || {}, P = o.paint[id] = {}, F = o.fit[id] = {};
    for (const z of ZONES) if (z && HEX.test(p[z])) P[z] = p[z]; if (typeof f.name === "string") F.name = cleanName(f.name); if (typeof f.number === "string") F.number = cleanNumber(f.number);
    if (Object.hasOwn(FINISH, f.finish)) F.finish = f.finish; if (TYRES.includes(f.tyre)) F.tyre = f.tyre; if (RIMS.includes(f.rim)) F.rim = f.rim; for (const [k, q] of [["decal", DECALS], ["exhaust", EXHAUST], ["engine", ENGINE]]) if (typeof f[k] === "string" && Object.hasOwn(q, f[k])) F[k] = f[k]; for (const k of ["guards", "mud", "flag", "turbo"]) if (f[k]) F[k] = true; if (HEX.test(f.glow)) F.glow = f.glow;
    for (const k in F) { const q = partOf(k, F[k]); if (q && !o.parts.includes(q)) { if (old) o.parts.push(q); else delete F[k]; } } }   // what was on a bike before there was a shop stays the rider's
  return o;
}
export function save(o) { if (!SHOP) o = { bike: o.bike, paint: o.paint, fit: o.fit }; try { localStorage.setItem(KEY, JSON.stringify(o)); memo = null; return true; } catch (e) { memo = JSON.parse(JSON.stringify(o)); return false; } }   // a device that can't save keeps it until the page closes
export function earn(n) { if (!SHOP) return 0; const o = saved(); o.coins = clampCoins(o.coins + (Number.isFinite(n) ? Math.max(0, n) : 0)); save(o); return o.coins; }   // coins for a landed trick; gives back the new total

// ----- models -----
export async function load(name) {
  const r = await fetch(new URL("./" + name, import.meta.url)); if (!r.ok) throw new Error(name + " " + r.status); const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true), list = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n, out = {};
  for (const m of list) { const p = new Int16Array(b, o + m.p, m.v * 4), P = new Float32Array(m.v * 3); for (let i = 0; i < m.v; i++) for (let j = 0; j < 3; j++) P[i * 3 + j] = p[i * 4 + j] / 32767 * m.k;
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(P, 3)); const q = new Int8Array(b, o + m.q, m.v * 4), N = new Float32Array(m.v * 3); for (let i = 0; i < m.v; i++) for (let j = 0; j < 3; j++) N[i * 3 + j] = q[i * 4 + j] / 127; g.setAttribute("normal", new T.BufferAttribute(N, 3));
    g.setAttribute("aC", new T.BufferAttribute(new Uint8Array(b, o + m.c, m.v * 4), 4, true)); g.setAttribute("aE", new T.BufferAttribute(new Uint8Array(b, o + m.e, m.v * 4), 4, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(b, o + m.x, m.i), 1)); out[m.n] = g; }
  return out;
}
export function flipZ(g) { const f = g.clone(); for (const k of ["position", "normal"]) { const a = f.attributes[k].array; for (let i = 2; i < a.length; i += 3) a[i] = -a[i]; } const x = f.index.array; for (let i = 0; i < x.length; i += 3) { const t = x[i]; x[i] = x[i + 1]; x[i + 1] = t; } return f; }   // the other arm or leg
// glitter paint: tiny flakes that each face their own way (switched on for a point by the last byte of aE)
const GLITTER = "if(vE.w>.5){ vec3 gc=floor(vQ*4.2); vec3 gr=fract(sin(vec3(dot(gc,vec3(12.99,78.23,37.72)),dot(gc,vec3(39.35,11.14,83.16)),dot(gc,vec3(73.16,52.24,9.15))))*4375.5)-.5; normal=normalize(normal+gr*.5); }";
export function skin(o) {   // colours, shine, metal and shade are kept in the points of the model
  const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 1, envMapIntensity: o.envMapIntensity }); m.customProgramCacheKey = () => "skin" + (o.cloth ? "c" : o.paint ? "p" : ""); m.onBeforeCompile = s => {
    if (o.decal) Object.assign(s.uniforms, o.decal.U);
    if (o && (o.cloth || o.paint)) { s.fragmentShader = "varying vec3 vQ;\n" + s.fragmentShader; s.vertexShader = "varying vec3 vQ;\n" + s.vertexShader.replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n vQ=position;"); }
    s.vertexShader = "attribute vec4 aC; attribute vec4 aE; varying vec4 vC; varying vec4 vE;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vC=aC; vE=aE;");
    s.fragmentShader = "varying vec4 vC; varying vec4 vE;\n" + (o.paint ? DECAL_HEAD : "") + s.fragmentShader.replace("#include <normal_fragment_maps>", o && o.cloth ? "vec3 cq=vQ; vec3 cn=vec3(sin(cq.y*5.1+cq.x*3.+2.*sin(cq.z*1.7)),sin(cq.x*4.7+cq.z*2.3+2.*sin(cq.y*1.3)),sin(cq.z*5.3+cq.y*2.9))*.5+vec3(sin(cq.y*21.),sin(cq.x*23.+cq.z*19.),sin(cq.z*22.))*.35; normal=normalize(normal+cn*.11*smoothstep(.45,.8,vE.x)*(1.-vE.y));" : o && o.paint ? GLITTER : "").replace("#include <color_fragment>", "diffuseColor.rgb*=vC.rgb*vC.rgb;" + (o.paint ? DECAL : "")).replace("#include <roughnessmap_fragment>", "float roughnessFactor=clamp(vE.x,.06,1.);").replace("#include <metalnessmap_fragment>", "float metalnessFactor=vE.y;").replace("#include <aomap_fragment>", "float ao=mix(.25,1.,vC.a); reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao;"); }; return m;
}
const kept = {}, once = name => kept[name] || (kept[name] = load(name).catch(e => { delete kept[name]; throw e; }));
export const loadBike = id => once(BIKES[id].file);
const needs = (f, id) => (f.tyre || f.rim || f.mud) && partFits(id, "tyre") || f.guards;   // the extra parts are only fetched when a bike uses them

const lin = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, light = h => { const c = lin(h); return 0.21 * c[0] + 0.72 * c[1] + 0.07 * c[2]; };
function sign(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }); return { m, draw(f) { const g = c.getContext("2d"); g.clearRect(0, 0, w, h); f(g); t.needsUpdate = true; } }; }
function own(g) { const n = new T.BufferGeometry(); for (const k of ["position", "normal"]) n.setAttribute(k, g.attributes[k]); for (const k of ["aC", "aE"]) n.setAttribute(k, new T.BufferAttribute(g.attributes[k].array.slice(), 4, true)); n.setIndex(g.index); n.userData.raw = g; return n; }   // same shape, its own colours
function half(g, tyre) { const x = g.index.array, e = g.attributes.aE.array, out = []; for (let i = 0; i < x.length; i += 3) { const t = e[x[i] * 4 + 2] === 9 && e[x[i + 1] * 4 + 2] === 9 && e[x[i + 2] * 4 + 2] === 9; if (t === tyre) out.push(x[i], x[i + 1], x[i + 2]); } const n = own(g); n.setIndex(new T.BufferAttribute(new Uint16Array(out), 1)); return n; }   // only the tyre of a wheel, or everything but the tyre

export function makeBike(M, id, paint, fit) {
  const D = BIKES[id], root = new T.Group(), yaw = new T.Group(), tip = new T.Group(), spin = new T.Group(), wheelie = new T.Group(), bike = new T.Group(), decal = makeDecal(), mat = skin({ envMapIntensity: 1.7, paint: 1, decal }), parts = new Set(), mesh = (g, p) => { const m = new T.Mesh(g, mat); m.castShadow = true; p.add(m); parts.add(m); return m; };
  bike.scale.setScalar(U); root.add(yaw); yaw.add(tip); tip.add(spin); spin.add(wheelie); wheelie.add(bike);
  const body = new T.Group(), arm = new T.Group(), steer = new T.Group(), low = new T.Group(), wb = new T.Group(), wf = new T.Group(); bike.add(body, arm, low); mesh(own(M.body), body); arm.position.set(0, 42, 0); mesh(own(M.arm), arm).position.set(0, -42, 0); wb.position.set(-62, 31 - 42, 0); arm.add(wb);
  const PV = V(D.pivot[0], D.pivot[1], 0); steer.position.copy(PV); body.add(steer); mesh(own(M.bars), steer).position.copy(PV).negate(); low.position.copy(PV); if (M.fork) mesh(own(M.fork), low).position.copy(PV).negate(); wf.position.set(72, 32, 0).sub(PV); low.add(wf);
  const turn = D.wide ? [-1, 1].map(s => { const k = new T.Group(), w = new T.Group(); k.position.set(72, 32, s * D.wide); k.add(w); arm.parent.add(k); return { k, w, s }; }) : null;   // the front wheels of a quad each turn on their own spot
  const word = sign(512, 128), num = sign(128, 128), plates = []; let P = {}, F = {}, wheelKey = null, off = false, shown = {};
  for (const s of [-1, 1]) { const [x, y, z, w, h, r] = D.side, m = new T.Mesh(new T.PlaneGeometry(w, h), word.m); m.position.set(x, y, s * z); m.rotation.set(0, s < 0 ? Math.PI : 0, s * r); body.add(m); if (D.plates) { const [a, b, c, k] = D.plates, q = new T.Mesh(new T.PlaneGeometry(k, k), num.m); q.position.set(a, b, s * c); q.rotation.y = s < 0 ? Math.PI : 0; body.add(q); plates.push(q); } }
  if (D.front) { const [x, y, z, w, h, r] = D.front, pl = new T.Mesh(new T.PlaneGeometry(w, h), num.m); pl.position.set(x, y, z).sub(PV); pl.rotation.set(0, Math.PI / 2, 0); pl.rotation.order = "YXZ"; pl.rotation.x = r; steer.add(pl); plates.push(pl); }

  function colour(m) {   // write the chosen colours into the points of one mesh
    const raw = m.geometry.userData.raw.attributes, C0 = raw.aC.array, E0 = raw.aE.array, C = m.geometry.attributes.aC, E = m.geometry.attributes.aE, want = ZONES.map(z => P[z] ? lin(P[z]).map(v => Math.round(255 * Math.sqrt(v))) : null), fin = FINISH[F.finish]; C.array.set(C0); E.array.set(E0);
    for (let i = 0; i < C0.length; i += 4) { const z = E0[i + 2]; if (!z) continue; const c = want[z]; if (c) { C.array[i] = c[0]; C.array[i + 1] = c[1]; C.array[i + 2] = c[2]; } if (z === 1 && fin) { E.array[i] = fin[0] * 255; E.array[i + 1] = fin[1] * 255; E.array[i + 3] = F.finish === "glitter" ? 255 : 0; } }
    C.needsUpdate = E.needsUpdate = true;
  }
  const drop = m => { if (!m) return; m.removeFromParent(); m.geometry.dispose(); parts.delete(m); };
  function letters() {
    const c = P.letters || D.colours.letters, edge = F.decal ? light(c) < 0.3 ? "#f4f5f7" : "#05060a" : light(c) < 0.045 || light(c) < 0.35 && light(P.body || D.colours.body) > 0.05 ? "#f4f5f7" : "#05060a", t = F.name == null ? D.text : F.name, n = F.number == null ? D.number : F.number;
    word.draw(g => { let s = 118; const font = () => { g.font = "italic 900 " + s + "px Arial Black, Arial, sans-serif"; }; font(); const w = g.measureText(t).width; if (w > 480) { s *= 480 / w; font(); } g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = Math.max(6, s / 11.8); g.strokeStyle = edge; g.strokeText(t, 256, 68); g.fillStyle = c; g.fillText(t, 256, 68); });
    num.draw(g => { g.fillStyle = "#f4f5f7"; g.beginPath(); g.roundRect(14, 6, 100, 116, 18); g.fill(); g.fillStyle = P.letters && light(c) < 0.6 ? c : "#1554d8"; g.font = "900 " + (n.length > 1 ? 66 : 104) + "px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(n, n.length > 1 ? 64 : 62, 70); }); for (const p of plates) p.visible = !!n;
  }
  function wheels(X) {
    if (D.ski) return; if (D.wide) { if (wheelKey) return; wheelKey = "quad"; for (const s of [-1, 1]) mesh(own(M.wheelB), wb).position.z = s * D.wide; for (const q of turn) mesh(own(M.wheelF), q.w); return; }
    const key = (X && F.tyre || "") + "/" + (X && F.rim || ""); if (key === wheelKey) return; wheelKey = key; for (const [g, own0, r] of [[wb, M.wheelB, 31], [wf, M.wheelF, 32]]) { for (const m of [...g.children]) drop(m); if (key === "/") { mesh(own(own0), g); continue; } const k = r / 31; for (const [n, tyre] of [[F.tyre, true], [F.rim, false]]) { const m = mesh(n ? own(X[n]) : half(own0, tyre), g); if (n) m.scale.set(k, k, 1); } }
  }
  const mods = {}; let fire = null;
  function engine() {   // exhaust, tuned motor and turbo
    for (const k of ["exhaust", "engine", "turbo"]) { const want = partFits(id, k) && F[k] || "", m = mods[k]; if ((m ? m.k : "") === want) continue; if (m) { m.o.removeFromParent(); mods[k] = null; } if (k === "exhaust") { if (fire) fire.dispose(); fire = want ? makeFire(want) : null; if (fire) { body.add(fire.g); fire.g.position.y = D.pipe || 0; } } if (want) { const o = new T.Mesh(partShape(k, want), mat); o.castShadow = true; if (k === "exhaust") o.position.y = D.pipe || 0; o.receiveShadow = body.children[0].receiveShadow; body.add(o); mods[k] = { k: want, o }; } }
    if (mods.turbo) mods.turbo.k = F.turbo; decal.set(F.decal, P.decal);
  }
  const extra = { guards: null, mud: null };
  function extras(X) {
    const put = (k, on, make) => { if (on && !extra[k]) extra[k] = make(); else if (!on && extra[k]) { drop(extra[k]); extra[k] = null; } };
    put("guards", X && F.guards, () => { const m = mesh(own(X.guards), steer); m.position.copy(PV).negate().add(_v.set(...D.bars)); return m; }); put("mud", X && F.mud && partFits(id, "mud"), () => { const m = mesh(own(X.mud), arm); m.position.copy(wb.position); return m; });
    if (F.flag && !shown.flag) { const g = shown.flag = new T.Group(), pole = new T.Mesh(new T.CylinderGeometry(0.45, 0.7, 62, 6), new T.MeshStandardMaterial({ color: 0xe8eaee, roughness: 0.35 })), geo = new T.PlaneGeometry(27, 15, 9, 1); geo.translate(-13.5, 0, 0); const cloth = new T.Mesh(geo, new T.MeshStandardMaterial({ roughness: 0.8, side: T.DoubleSide })); pole.position.y = 31; cloth.position.y = 53; pole.castShadow = cloth.castShadow = true; g.position.set(-88 + D.tail[0], 97 + D.tail[1], 5 + D.tail[2]); g.rotation.z = 0.16; g.add(pole, cloth); g.cloth = cloth; body.add(g); } else if (!F.flag && shown.flag) { shown.flag.removeFromParent(); shown.flag.traverse(m => { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } }); shown.flag = null; }
    if (shown.flag) shown.flag.cloth.material.color.set(P.letters || D.colours.letters);
    if (F.glow && !shown.glow) { const vs = "varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", m = shown.glow = new T.Mesh(new T.PlaneGeometry(2.9, 1.7), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, uniforms: { c: { value: new T.Color() }, k: { value: 1 } }, vertexShader: vs, fragmentShader: "varying vec2 q; uniform vec3 c; uniform float k; void main(){ float d=1.-smoothstep(.0,1.,length(q)); gl_FragColor=vec4(c*1.6,d*d*.95*k);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}" })); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; const h = shown.under = new T.Group(); h.position.y = 0.035; h.add(m); yaw.add(h); const bar = shown.bar = new T.Group(), bm = new T.MeshBasicMaterial(); for (const s of [-1, 1]) { const b = new T.Mesh(new T.BoxGeometry(44, 1.1, 1.1), bm); b.position.set(14, 24.4, s * 9.6); bar.add(b); } bar.mat = bm; body.add(bar); } else if (!F.glow && shown.glow) { for (const g of [shown.under, shown.bar]) { g.removeFromParent(); g.traverse(m => { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } }); } shown.glow = shown.under = shown.bar = null; }
    if (shown.glow) { shown.glow.material.uniforms.c.value.set(F.glow); shown.bar.mat.color.set(F.glow).lerp(_c.set("#ffffff"), 0.25); }
  }
  const _v = V(), _c = new T.Color(); let X = null, ask = 0;
  const all = () => { wheels(X); extras(X); engine(); for (const m of parts) colour(m); letters(); };
  async function dress(p, f) { P = Object.assign({}, p); F = Object.assign({}, f); const n = ++ask; if (needs(F, id) && !X) { all(); try { const got = await once("parts.bin"); X = got; } catch (e) { console.error("bike parts", e); } if (off || n !== ask) return; } all(); }
  const me = { id, wide: D.wide || 0, ski: !!D.ski, steerWheels(a) { if (turn) for (const q of turn) { q.k.rotation.y = a; q.w.rotation.z = wf.rotation.z; } }, root, yaw, tip, spin, wheelie, bike, body, arm, steer, low, wb, wf, mat, axis: V(-0.338, 0.941, 0).normalize(), setPaint: p => dress(p, F), setFit: f => dress(P, f), dress,
    heat(k, t) { if (fire) fire.set(k, t); },   // the flame of the turbo, 0 to 1
    tick(t, v, slope, lift) {   // the flag waves; the glow stays on the ground under the bike
      if (shown.flag) { const a = shown.flag.cloth.geometry.attributes.position, k = Math.min(1, 0.35 + v / 12); for (let i = 0; i < a.count; i++) { const x = -a.getX(i) / 27; a.setZ(i, Math.sin(x * 6.5 - t * (6 + v * 0.7)) * 3.4 * x * k); a.setY(i, (i < a.count / 2 ? 7.5 : -7.5) * (1 - 0.55 * x) - x * x * 7 * (1 - k)); } a.needsUpdate = true; shown.flag.cloth.geometry.computeVertexNormals(); shown.flag.rotation.z = 0.16 + Math.min(0.35, v * 0.014) + Math.sin(t * 9) * 0.02; }
      if (shown.glow) { shown.under.rotation.z = slope; shown.under.position.y = 0.035 - lift; shown.glow.material.uniforms.k.value = Math.max(0, 1 - lift / 0.9) * (0.92 + 0.08 * Math.sin(t * 5)); }
    },
    dispose() { off = true; root.removeFromParent(); for (const k in mods) if (mods[k]) mods[k].o.removeFromParent(); decal.dispose(); root.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); } }); } };
  dress(paint, fit); return me;
}
