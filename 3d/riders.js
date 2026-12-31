// The riders of the 3D drive: every hero of the game, sculpted in tools/heroes, nia, dino and beasts and turned into 3D by tools/cruise3d/mesh.js (3d/<hero>.bin).
// makeRider puts a hero on a bike, pose() bends every joint so hands and feet reach the bars and pegs. Joints are always worked out inside the bike's own space,
// never through the world: the bike has already moved on since the last picture, and that would pull the limbs off (Paul's photo, 2026-12-31).
import * as T from "./three.js";
const V = (x, y, z) => new T.Vector3(x, y, z), clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, ease = (r, dt) => 1 - Math.exp(-r * dt), PI = Math.PI;
const K = 1.2;   // riders are drawn a little bigger than the bike's own units
export const HEROES = ["floyd", "nia", "niablack", "kenji", "juniper", "dino", "rover", "kit", "fireman", "officer", "sprocket", "owlivia", "azure", "ptero", "spino", "raptor", "galli"];
const HEAD = { floyd: 1.12, nia: 1.14, niablack: 1.14, kenji: 1.12, juniper: 1.14, rover: 1.22, kit: 1.22, fireman: 1.12, officer: 1.1, sprocket: 1.16, owlivia: 1.2, azure: 1.12 };
// dinos: size, hips on the seat, how far the body, neck and head tip up, length of thigh, shin and ankle, hip and shoulder joints, base of the neck, neck length, tail (length, curve)
const DINO = {
  dino: { k: 0.78, hip: [-17, 101], pitch: 0.42, head: -0.42, leg: [26, 22, 14], at: [2, 0, 9.5], arm: [34, 4, 11], skull: [54, 38], tail: [112, 17, 6, 0.16] },
  raptor: { k: 1.04, hip: [-22, 98], pitch: 0.52, neckA: 0.5, head: -0.72, leg: [20, 22, 16], at: [0, 0, 6.5], arm: [29, 1, 6.5], neck: [35, 9], neckL: 25, tail: [78, 8, 0, 0.15] },
  galli: { k: 0.84, hip: [-17, 99], pitch: 0.46, neckA: 0.72, head: -1.0, leg: [30, 30, 24], at: [0, 0, 7], arm: [33, 1, 7.5], neck: [41, 11], neckL: 46, tail: [76, 8, 0, 0.13] },
  spino: { k: 0.78, hip: [-20, 100], pitch: 0.42, neckA: 0.42, head: -0.62, leg: [24, 22, 15], at: [0, 0, 8.5], arm: [42, 0, 9], neck: [52, 10], neckL: 32, tail: [90, 10, 0, 0.12] },
  ptero: { k: 1.12, hip: [-18, 96], pitch: 0.7, neckA: 0.45, head: -0.95, leg: [13, 15, 4], at: [-6, -3, 5.5], arm: [16, 5, 8], neck: [24, 6], neckL: 17, peg: [-10, 63, 15] }
};
const _x = V(), _y = V(), _z = V(), _m = new T.Matrix4(), _c = V(), _d = V();
function bone(m, from, to, fwd) { _y.copy(from).sub(to).normalize(); _x.copy(fwd).addScaledVector(_y, -fwd.dot(_y)).normalize(); _z.crossVectors(_x, _y); _m.makeBasis(_x, _y, _z); m.quaternion.setFromRotationMatrix(_m); m.position.copy(from); }   // a limb hangs down its own y, front along x
// two bones from a joint to a goal, the elbow or knee towards pole. Returns where the end really is, and always keeps the bones joined
function reach(a, b, from, to, l1, l2, pole, end) {
  _d.copy(to).sub(from); let d = _d.length(); const max = (l1 + l2) * 0.997, min = Math.abs(l1 - l2) * 1.05 + 0.5; if (d < 1e-3) { _d.set(0, -1, 0); d = 1; } _d.divideScalar(d); d = clamp(d, min, max);
  const e = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - e * e)); _c.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize(); const mid = V().copy(from).addScaledVector(_d, e).addScaledVector(_c, h), tip = V().copy(from).addScaledVector(_d, d); end = end || pole; bone(a, from, mid, end); bone(b, mid, tip, end); return tip;
}

// ----- joining and bending shapes -----
function join(list) {   // [[shape, matrix], ...] into one shape
  let n = 0, k = 0; for (const [g] of list) { n += g.attributes.position.count; k += g.index.count; } const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Uint8Array(n * 4), E = new Uint8Array(n * 4), X = new Uint16Array(k); let o = 0, i = 0; const v = V();
  for (const [g, m] of list) { const p = g.attributes.position, q = g.attributes.normal, c = p.count, x = g.index.array; for (let j = 0; j < c; j++) { v.fromBufferAttribute(p, j).applyMatrix4(m).toArray(P, (o + j) * 3); v.fromBufferAttribute(q, j).transformDirection(m).toArray(N, (o + j) * 3); } C.set(g.attributes.aC.array, o * 4); E.set(g.attributes.aE.array, o * 4); for (let j = 0; j < x.length; j++) X[i++] = x[j] + o; o += c; }
  return shape(P, N, C, E, X);
}
function shape(P, N, C, E, X) { const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3)); g.setAttribute("aC", new T.BufferAttribute(C, 4, true)); g.setAttribute("aE", new T.BufferAttribute(E, 4, true)); g.setIndex(new T.BufferAttribute(X, 1)); return g; }
const place = (x, y, z, rx, ry, rz, s) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0, "ZYX")), V(1, 1, 1).multiplyScalar(s == null ? 1 : s));
function sheet(len, w0, w1, nx, nz, col, rough, wave) {   // a piece of cloth lying back along -x, two sided
  const P = [], N = [], C = [], E = [], X = []; for (const s of [1, -1]) { const o = P.length / 3; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const u = i / nx, v = j / nz * 2 - 1, w = mix(w0, w1, Math.pow(u, 0.7)), f = Math.cos(v * PI * 2.5) * wave * u, df = -Math.sin(v * PI * 2.5) * PI * 2.5 * wave * u / w; P.push(-u * len + (i === nx ? (1 - v * v) * -2.5 : 0), f + s * 0.12, v * w); const l = Math.hypot(1, df); N.push(0, s / l, -s * df / l); const k = s > 0 ? 1 : 0.62; for (const c of col) C.push(Math.round(255 * Math.sqrt(c * k))); C.push(Math.round(255 * (0.72 + 0.28 * (0.5 + 0.5 * Math.cos(v * PI * 2.5))))); E.push(Math.round(rough * 255), 0, 0, 0); }
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = o + i * (nz + 1) + j, b = a + nz + 1; s > 0 ? X.push(a, a + 1, b, a + 1, b + 1, b) : X.push(a, b, a + 1, a + 1, b, b + 1); } }
  return shape(new Float32Array(P), new Float32Array(N), new Uint8Array(C), new Uint8Array(E), new Uint16Array(X));
}
// something soft lying along -x from its root: a tail, a braid, a cape. It hangs, streams out in the wind and swings when the bike turns or jumps.
// o: len, n (joints), a (angle at the root: PI is straight back, less is up), curl (how much each joint turns), wind (0..1), swing, wave, root() gives its root in the parent's space
function makeBend(geo, mat, parent, scale, o) {
  const g = shape(geo.attributes.position.array.slice(), geo.attributes.normal.array.slice(), geo.attributes.aC.array, geo.attributes.aE.array, geo.index.array), P0 = geo.attributes.position.array, N0 = geo.attributes.normal.array, P = g.attributes.position.array, N = g.attributes.normal.array, cnt = P.length / 3, m = new T.Mesh(g, mat); g.attributes.position.setUsage(T.DynamicDrawUsage); g.attributes.normal.setUsage(T.DynamicDrawUsage); m.castShadow = true; m.frustumCulled = false; m.scale.setScalar(scale); parent.add(m);
  const n = o.n, F = new Float32Array((n + 1) * 12); let yaw = 0, yawV = 0, bob = 0, bobV = 0;
  return { m, step(w, dt) {
    yawV += ((-w.turn * 0.32 * o.swing - yaw) * 60 - yawV * 7) * dt; yaw = clamp(yaw + yawV * dt, -1.1, 1.1); bobV += ((clamp(-w.vy * 0.045, -0.5, 0.5) * o.swing - bob) * 70 - bobV * 7) * dt; bob = clamp(bob + bobV * dt, -0.9, 0.9);
    const wind = Math.min(1, w.v / 15) * o.wind; let x = 0, y = 0, z = 0; for (let i = 0; i <= n; i++) { const u = i / n, th = mix(o.a - o.curl * i, PI + (o.fly || 0), wind) + bob * u + Math.sin(w.t * (3 + 9 * wind) - i * 0.62 + o.phase) * o.wave * (0.25 + u) * (0.35 + wind), ph = yaw * u * 1.2 + Math.sin(w.t * (2.2 + 6 * wind) - i * 0.55 + o.phase * 2) * o.wave * u * (0.5 + 0.6 * wind), ct = Math.cos(th), st = Math.sin(th), cp = Math.cos(ph), sp = Math.sin(ph), q = i * 12, h = o.len / n;
      F[q] = x; F[q + 1] = y; F[q + 2] = z; F[q + 3] = ct * cp; F[q + 4] = st; F[q + 5] = -ct * sp; F[q + 6] = st * cp; F[q + 7] = -ct; F[q + 8] = -st * sp; F[q + 9] = sp; F[q + 10] = 0; F[q + 11] = cp; x += ct * cp * h; y += st * h; z += -ct * sp * h; }
    for (let i = 0; i < cnt; i++) { const a = i * 3, s = -P0[a] / o.len * n, j = clamp(Math.floor(s), 0, n - 1), f = s - j, q = j * 12, r = q + 12, g1 = clamp(f, 0, 1), px = P0[a + 1], pz = P0[a + 2], nx = -N0[a], ny = N0[a + 1], nz = N0[a + 2], sm = g1; const out = f < 0 ? f * o.len / n : f > 1 ? (f - 1) * o.len / n : 0, e = f > 1 ? r : q;
      for (let c = 0; c < 3; c++) { const A = mix(F[q + 6 + c], F[r + 6 + c], sm), B = mix(F[q + 9 + c], F[r + 9 + c], sm); P[a + c] = mix(F[q + c], F[r + c], g1) + F[e + 3 + c] * out + A * px + B * pz; N[a + c] = mix(F[q + 3 + c], F[r + 3 + c], sm) * nx + A * ny + B * nz; } }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; } };
}
const bendy = o => ({ n: 9, curl: 0, wind: 1, swing: 1, wave: 0.1, phase: 0, ...o });

// ----- putting a hero together -----
// tools: skin and flipZ from the bike's side
export function makeRider(id, M, body, tools) {
  const { skin, flipZ } = tools, g = new T.Group(), beast = DINO[id], cloth = skin({ envMapIntensity: 0.8, cloth: beast ? 0 : 1 }), plain = skin({ envMapIntensity: 0.8 }), mesh = (q, p, m) => { const o = new T.Mesh(q, m || cloth); o.castShadow = true; p.add(o); return o; }; body.add(g);
  const R = { id, g, L: {}, soft: [], open: 0, beast, mats: [cloth, plain] }, pair = (n, geo, m) => { R.L[n] = [geo, flipZ(geo)].map(q => { const o = mesh(q, g, m); o.scale.setScalar(beast ? beast.k * 1 : K); return o; }); };
  beast ? beastParts(R, M, mesh, pair, plain) : heroParts(R, M, mesh, pair, plain); return R;
}
function heroParts(R, M, mesh, pair, plain) {
  const { id, g } = R, hips = R.hips = new T.Group(), chest = R.chest = new T.Group(), head = R.head = new T.Group(), Q = PI / 2; g.add(hips); hips.scale.setScalar(K); const pel = mesh(M.pelvis, hips); pel.rotation.y = Q; pel.position.y = 2; chest.position.y = 10; hips.add(chest); mesh(M.torso, chest).rotation.y = Q; head.position.set(0.5, 38, 0); chest.add(head);
  const hm = R.hm = mesh(M.head, head); hm.rotation.y = Q; hm.position.set(1.8, 10.4, 0); hm.scale.setScalar(HEAD[id] || 1.12); for (const n of ["uarm", "farm", "thigh", "shin", "foot"]) pair(n, M[n]);
  const back = (geo, dir, x, y, z, slide, s) => { const o = mesh(geo, chest); o.quaternion.setFromUnitVectors(V(1, 0, 0), V(...dir).normalize()); if (s) o.scale.setScalar(s); o.position.set(x, y, z).addScaledVector(V(...dir).normalize(), slide || 0); return o; };   // carried on the back
  const soft = (geo, root, o, m, s) => { const b = makeBend(geo, m || plain, g, K * (s || 1), bendy(o)); R.soft.push({ b, root }); return b; }, inHead = (x, y, z) => v => v.set(x, y, z).applyMatrix4(head.matrix).applyMatrix4(chest.matrix).applyMatrix4(hips.matrix), inHips = (x, y, z) => v => v.set(x, y, z).applyMatrix4(hips.matrix), inChest = (x, y, z) => v => v.set(x, y, z).applyMatrix4(chest.matrix).applyMatrix4(hips.matrix);
  if (id === "kenji") { back(M.item, [-0.12, -0.72, -0.62], -13.5, 37, 9); R.scarf = [0x4a2f9c, 0x6242c0]; }
  if (id === "floyd") { back(M.item, [-0.1, 0.8, 0.62], -10.2, 21, 0); back(M.item, [-0.1, 0.8, -0.62], -13.6, 21, 0); R.scarf = [0xc9ccd8, 0xf4f5f8]; }
  if (id === "juniper") { back(M.item, [-0.08, 0.82, -0.6], -10.5, 22, 0); soft(M.bend, inHead(-8.2, 8, 0), { len: 60, n: 12, a: PI + 1.15, curl: -0.01, fly: 0.12, wave: 0.09, swing: 1.2 }, null, 0.94); }
  if (id === "rover") {
    R.ears = [1, -1].map(s => { const e = new T.Group(); e.position.set(s * 6.9, 7.6, -0.8); hm.add(e); const o = mesh(M.item, e); o.rotation.y = s * Q; return { e, s }; });
    soft(M.bend, inHips(-7, 1, 0), { len: 30, a: PI - 0.75, curl: 0.09, wind: 0.45, wave: 0.28 }); soft(sheet(56, 7.5, 21, 14, 14, [0.022, 0.085, 0.42], 0.72, 0.9), inChest(-7.4, 34, 0), { len: 56, n: 10, a: PI + 0.68, curl: 0.012, wind: 0.9, fly: 0.1, wave: 0.1, swing: 0.8 });
  }
  if (id === "kit") soft(M.bend, inHips(-7, -1, 0), { len: 68, n: 14, a: PI - 0.35, curl: 0.115, wind: 0.6, wave: 0.12, swing: 1.3 });
  if (id === "fireman") { const o = mesh(M.item, chest); o.position.set(-14.5, 16, 0); o.rotation.y = 0.3; const a = mesh(M.bend, hips); a.position.set(-3, 3, -12.5); a.rotation.set(0.12, 0, -0.35); a.scale.setScalar(0.85); }
  if (id === "sprocket") { const o = mesh(M.item, chest); o.position.set(-15, 19, 0); o.rotation.y = Q; }
  if (id === "officer") { const o = mesh(M.item, hips); o.position.set(-3, -1, -12); o.rotation.set(0, 0, -1.75); o.scale.setScalar(0.8); }
  if (id === "owlivia") R.wings = [1, -1].map(s => { const w = new T.Group(); w.position.set(-6.5, 31, s * 5); chest.add(w); return { s, w, f: [0, 1, 2].map(i => { const o = mesh(s > 0 ? M.item : flip(M.item), w, plain); o.position.set(-i * 0.4, 0, s * i * 0.35); return o; }) }; });
  if (id.startsWith("nia")) {
    for (const s of [1, -1]) back(M.sword, [-0.1, -0.74, s * 0.66], s > 0 ? -9.6 : -12, 20, 0, -17, 1.02);
    R.panels = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([f, s]) => { const p = new T.Group(); p.position.set(f * 5.4, -0.5, s * 4.2); hips.add(p); const o = mesh(M.panel, p); o.rotation.y = f * Q; o.scale.set(0.8, 1.08, 1); return { p, f, s }; });
    const L = []; for (let i = 0; i < 12; i++) { const k = 1.12 - 0.045 * i; L.push([M.plait, place(-2.6 - i * 4.05 * (1 - i * 0.008), 0, 0, 0, 0, Q * 1, k)]); } soft(join(L), inHead(-8.6, 16, 0), { len: 50, n: 11, a: PI + 1.0, curl: -0.008, fly: 0.1, wave: 0.09, swing: 1.2 });
  }
}
function flip(g) { const f = g.clone(); for (const k of ["position", "normal"]) { const a = f.attributes[k].array; for (let i = 2; i < a.length; i += 3) a[i] = -a[i]; } const x = f.index.array; for (let i = 0; i < x.length; i += 3) { const t = x[i]; x[i] = x[i + 1]; x[i + 1] = t; } return f; }
function beastParts(R, M, mesh, pair, plain) {
  const { id, g, beast: B } = R, bod = R.hips = new T.Group(), neck = R.neck = new T.Group(), head = R.head = new T.Group(), k = B.k; g.add(bod); bod.scale.setScalar(k); const mv = (geo, x, y) => { const q = geo.clone(); q.applyMatrix4(new T.Matrix4().makeTranslation(x, y, 0)); return q; };
  mesh(M.body, bod).position.y = id === "dino" ? -56 : 0; R.chest = bod;
  if (B.neck) { neck.position.set(B.neck[0], B.neck[1], 0); bod.add(neck); mesh(M.neck, neck); head.position.set(B.neckL, 0, 0); neck.add(head); } else { head.position.set(B.skull[0], B.skull[1], 0); bod.add(head); }
  mesh(M.skull, head); R.jaw = mesh(M.jaw, head); if (M.sail) mesh(M.sail, bod).position.y = 8.5; if (M.crest) mesh(M.crest, head).position.set(-1, 5.5, 0);
  for (const n of ["thigh", "shin", "ankle", "foot", "arm"]) if (M[n]) pair(n, M[n]); if (M.claw) R.L.foot.forEach((f, i) => { const c = mesh(i ? flip(M.claw) : M.claw, f); c.position.set(4, 2, i ? 3.6 : -3.6); c.scale.setScalar(0.8); });
  const hang = M.hand.clone(); if (id !== "ptero") hang.applyMatrix4(new T.Matrix4().makeRotationZ(-PI / 2)); pair("hand", hang); R.arm = id === "ptero" ? [15, 17] : id === "dino" ? [12, 11.5] : [10.8, 10.6]; R.fit = id === "ptero" ? 1 : 1.35;   // little dino arms are made a bit longer, so they can hold the bars
  if (M.plume0) { const pl = (i, m) => [M["plume" + i] || M.plume0, m]; R.L.hand.forEach((h, s) => { const o = mesh(join([0, 1, 2, 3].map(i => pl(i % 3, place(-1.5, -1 - i * 2.2, 0, 0, 0, PI + 0.55 - i * 0.12, 0.62 + i * 0.04)))), h, plain); }); const q = mesh(join([[-0.2, 0.3, 0], [-1.6, 0.55, 1], [-3, 0.8, 2]].map(([x, a, i]) => pl(i, place(x, 6 + x * 0.3, 0, 0, 0, PI - a, 0.72)))), head, plain); q.position.set(id === "galli" ? 0.5 : -1, 3, 0); }
  if (B.tail) { const [len, x, y, w] = B.tail; let t = id === "dino" ? mv(M.tail, 18, -62) : M.tail; if (M.plume0) t = join([[t, new T.Matrix4()], ...[-0.55, 0, 0.55].map((a, i) => [M["plume" + i] || M.plume0, place(-len + 6, 0, 0, PI / 2, 0, PI, 1.1).multiply(place(0, 0, 0, 0, 0, a))])]); const lx = id === "dino" ? -18 : 2; R.soft.push({ b: makeBend(t, plain, g, k, bendy({ len, n: 12, a: PI + B.pitch * 0.2 - 0.1, curl: 0.022, wind: 0.25, wave: w, swing: 1.4 })), root: v => v.set(lx, y, 0).applyMatrix4(bod.matrix) }); }
  if (id === "ptero") { R.fingers = [M.finger, flip(M.finger)].map(q => { const o = mesh(q, g); o.scale.setScalar(k); return o; }); R.skins = [1, -1].map(s => { const n = 5, P = new Float32Array(n * n * 3), N = new Float32Array(n * n * 3), X = [], C = new Float32Array(n * n * 3); for (let i = 0; i < n - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j; X.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); } for (let i = 0; i < n * n; i++) { const u = (i % n) / (n - 1); C.set([mix(0.36, 0.74, u), mix(0.27, 0.45, u), mix(0.95, 0.98, u)], i * 3); } const q = new T.BufferGeometry(); q.setAttribute("position", new T.BufferAttribute(P, 3)); q.setAttribute("normal", new T.BufferAttribute(N, 3)); q.setAttribute("color", new T.BufferAttribute(C, 3)); q.setIndex(X); const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: T.DoubleSide, envMapIntensity: 0.7 }); R.mats.push(m); const o = mesh(q, g, m); o.frustumCulled = false; return { s, n, q, o }; }); }
}

// ----- one moment of riding -----
// o: up (0 sitting, 1 standing), lean, steer, look, bump, tuck, feet (heel clicker), hands. w: t, dt, v, vy, turn, air
// ----- stances: how the rider sits, kneels, stands or lets go. Everything glides from one to the next, and the arms and legs are always worked out from the joints, so nothing can come apart -----
// hip: hips on the bike; bend: how far the back leans forward; tip: the hips lean too; roll, yaw: sideways; hand, foot: null = on the bar or peg, else where it goes (hands from the shoulder, feet on the bike); knee: which way the knees point; toe: tilt of the feet; nose: dinos tip their body this much
const SIT = [-20, 97, 0], Q90 = Math.PI / 2, onBoard = (o = {}) => Object.assign({ hip: [-2, 61, -6], yaw: -Q90, turn: 0.42, fyaw: -1.42, bend: 0.42, foot: [[-20, 9.5, 0], [20, 9.5, 0]], knee: [0, 0.25, 1], toe: 0, hand: [[-27, -9, 12], [25, -5, 15]] }, o), grab = (i, at, o) => onBoard(Object.assign({ hip: [0, 47, -12], bend: 1.3, knee: [0, 1, 0.8], grab: at, hand: i ? [[-26, 14, 4], null] : [null, [26, 14, 4]] }, o)), ST = {
  // on the snowboard: sideways, knees bent, arms out. Grabs: one hand holds the edge, the nose or the tail of the board
  board: () => onBoard(), press: () => onBoard({ hip: [-15, 63, -4], hand: [[-24, 2, 14], [27, 8, 10]] }), tuck: () => onBoard({ hip: [0, 48, -6], bend: 0.8 }),
  indy: () => grab(0, [-2, 6, 12]), melon: () => grab(1, [2, 6, -12], { hip: [0, 45, -17], bend: 0.85 }), nose: () => grab(1, [47, 9, 6], { hip: [12, 46, -11] }), tail: () => grab(0, [-47, 9, 6], { hip: [-12, 46, -11] }), method: () => grab(1, [14, 7, -12], { hip: [3, 47, -19], bend: 0.6 }),
  sit: () => ({}),
  knee: () => ({ hip: [-34, 123, 0], bend: 0.8, tip: 0.1, foot: [[-66, 99, 9], [-66, 99, -9]], knee: [0.8, -1], toe: -1.5, nose: -0.35 }),
  seat: () => ({ hip: [-40, 126, 0], bend: 0.85, tip: 0.25, foot: [[-34, 93, 8], [-34, 93, -8]], knee: [1, 0.5], toe: 0.1, nose: -0.3 }),
  hand1: s => ({ bend: 0.2, hand: s > 0 ? [[4, 34, 26], null] : [null, [4, 34, -26]] }),
  nohand: () => ({ bend: 0.02, hand: [[2, 20, 38], [2, 20, -38]] }),
  nofeet: () => ({ hip: [-20, 98, 0], bend: 0.35, foot: [[22, 92, 58], [22, 92, -58]], toe: 0.5 }),
  cross: () => ({ hip: [-30, 99, 0], bend: 0.3, foot: [[24, 116, -7], [30, 119, 7]], knee: [0.5, 1], toe: 0.7 }),
  saddle: s => ({ hip: [-26, 100, s * 4], yaw: -s * 0.6, bend: 0.4, foot: s > 0 ? [[6, 44, 22], [-6, 50, 25]] : [[-6, 50, -25], [6, 44, -22]] }),
  drag1: s => ({ hip: [-42, 97, 0], bend: 0.85, foot: s > 0 ? ["ground", null] : [null, "ground"], toe: 0.2 }),
  drag2: () => ({ hip: [-44, 97, 0], bend: 0.9, foot: ["ground", "ground"], toe: 0.2 }),
  donut: s => ({ hip: [-14, 97, s * 5], bend: 0.45, roll: s * 0.1, foot: s > 0 ? [[14, 34, 46], null] : [null, [14, 34, -46]], toe: 0.1 }),
  helm: () => ({ hip: [-24, 72, 0], bend: 0.12, foot: [[27, 38, 12], [27, 38, -12]], knee: [0.35, 1], toe: 0.25 }),   // behind the wheel of a boat
  tow: () => onBoard({ hip: [-9, 58, -4], bend: 0.3, turn: 0.75, grab: [35, 82, -3], hand: [null, null] }),   // on the rope behind the ski boat
  fish: s => ({ hip: [-16, 99, s * 2], yaw: -s * 1.15, turn: 0.1, fyaw: -s * 1.15, bend: 0.12, foot: [[-2, 38, 7], [-12, 38, -7]], knee: [0.3, 0.2, s * 0.9], toe: 0 }),   // standing up, facing the side with the rod
  // on the stand-up jet ski: there is no seat, the feet are in the tray
  tray: () => ({ hip: [-30, 97, 0], bend: 0.42, foot: [[-14, 33, 8], [-38, 33, -8]], knee: [1, 0.2], toe: 0 }),
  kneel: () => ({ hip: [-40, 74, 0], bend: 0.95, foot: [[-78, 38, 9], [-78, 38, -9]], knee: [1, -0.4], toe: -1.3, nose: -0.2 }),
  oneleg: () => ({ hip: [-28, 98, 0], bend: 0.95, tip: 0.1, foot: [[-20, 33, 1], [-92, 112, -9]], knee: [0.8, -0.2], toe: -0.5, nose: -0.2 }),
  crossed: () => ({ hip: [-28, 98, 0], bend: 0.36, foot: [[-24, 33, -6], [-12, 33, 7]], knee: [1, 0.2], toe: 0 }),
  sideon: s => ({ hip: [-28, 97, 0], yaw: -s * 0.75, bend: 0.3, foot: [[-16, 33, 7], [-34, 33, -7]], knee: [0.8, 0.2], hand: s > 0 ? [[4, 26, 34], null] : [null, [4, 26, -34]] }),
  super: () => ({ hip: [-44, 140, 0], bend: 0.35, tip: 1.05, foot: [[-108, 152, 8], [-108, 148, -8]], knee: [0.2, -1], toe: -1.5, nose: -0.75 })
};
const BEAST = (k, id) => { const sole = { ptero: 3, dino: 6 }[id] || 8, low = k !== "board" && k !== "press"; return { hip: [-22, low ? 60 : 69, 0], foot: [[13, sole, 5], [-19, sole, -5]], knee: [1, 0.2], toe: 0, nose: low ? -0.25 : 0, hand: low ? [[14, -16, 6], [14, -16, -6]] : [[8, 2, 24], [8, 2, -24]] }; };
function stance(R, o, dt) {
  const g = o.own || (o.board && R.beast ? BEAST(o.stance, R.id) : ST[o.stance || "sit"](o.side || 1)), q = R.st || (R.st = { hip: SIT.slice(), bend: 0, tip: 0, roll: 0, yaw: 0, nose: 0, on: 0, toe: 0.05, knee: [1, 0.1], hw: [0, 0], fw: [0, 0], turn: 0.8, fyaw: 0, kz: 0, grab: [0, 6, 12], hand: [[4, 30, 26], [4, 30, -26]], foot: [[-6, 34.5, 15.5], [-6, 34.5, -15.5]] }), e = ease(o.own ? 17 : o.stance === "super" ? 13 : 9, dt), to = (a, b) => a + (b - a) * e, on = o.own || o.stance && o.stance !== "sit" ? 1 : 0;
  q.on = to(q.on, on); if (o.board && !q.init) { q.init = 1; q.hip = g.hip.slice(); q.hw = [1, 1]; q.fw = [1, 1]; q.foot = g.foot.map(f => f.slice()); q.hand = g.hand.map(h => h ? h.slice() : [0, 0, 0]); q.on = 1; q.yaw = g.yaw || 0; q.fyaw = g.fyaw || 0; q.free = 1; } q.hip = q.hip.map((v, i) => to(v, (g.hip || SIT)[i])); q.knee = q.knee.map((v, i) => to(v, (g.knee || [1, 0.1])[i])); q.toe = to(q.toe, g.toe == null ? 0.05 : g.toe); for (const k of ["tip", "roll", "yaw", "nose", "fyaw"]) q[k] = to(q[k], g[k] || 0); q.turn = to(q.turn, g.turn == null ? 0.8 : g.turn); q.kz = to(q.kz, g.knee && g.knee[2] || 0); q.pole = to(q.pole || 0, g.knee && g.knee.length > 2 ? 1 : 0); if (g.grab) q.grab = q.grab.map((v, i) => to(v, g.grab[i])); q.holds = g.grab ? 1 : 0; q.bend = to(q.bend, g.bend == null ? 0 : g.bend); q.free = to(q.free || 0, g.bend == null ? 0 : 1);
  const dn = [-Math.sin(o.wa || 0), -Math.cos(o.wa || 0)], axle = [-62, 31];   // which way is down on the bike in a wheelie, for feet that drag on the ground
  for (const i of [0, 1]) { const s = i ? -1 : 1, h = g.hand && !(o.at && o.at[i]) && g.hand[i], f0 = g.foot && g.foot[i]; let f = f0; if (f === "ground") { const up = -((q.hip[0] - axle[0]) * dn[0] + (q.hip[1] - axle[1]) * dn[1]) + 31, l = Math.min(66, up - 5); f = [q.hip[0] + dn[0] * l, q.hip[1] + dn[1] * l, s * 20]; q.low = up - 5; } if (h) q.hand[i] = q.hand[i].map((v, j) => to(v, h[j])); if (f) q.foot[i] = q.foot[i].map((v, j) => q.fw[i] < 0.02 ? mix(v, f[j], 0.5) : to(v, f[j])); q.hw[i] = to(q.hw[i], h ? 1 : 0); q.fw[i] = to(q.fw[i], f ? 1 : 0); }
  return q;
}
export function poseRider(R, p, o, w) { stance(R, o, w.dt); const e = ease(7, w.dt); R.open += ((w.air ? 1 : 0) - R.open) * e; (R.beast ? poseBeast : poseHero)(R, p, o, w); const v = V(); for (const s of R.soft) { s.root(v); s.b.m.position.copy(v); s.b.step(w, w.dt); } }
const local = (o, x, y, z) => V(x, y, z).applyMatrix4(o.matrix), upd = L => L.forEach(q => q.updateMatrix());
// p.pose: a race bike, where the rider lies forward on low bars. o.hang: off the seat into the bend, with the knee out
function poseHero(R, p, o, w) {
  const q = R.st, low = p.pose, hang = low ? clamp((o.hang || 0) * 1.15, -1, 1) * (1 - q.on) : 0, up = o.up * (1 - q.on) * (low ? 0.4 : 1), hx = mix(-20, -14, up) + q.hip[0] + 20 + (low ? low.back * (1 - q.free) : 0), hy = Math.min(q.on > 0.02 ? 999 : 101, mix(97, 101, up) + o.bump * 0.6 + q.hip[1] - 97), bend = mix(mix(low ? low.bend : 0.34, 0.72 + (low ? 0.3 : 0), up) + o.tuck * (low ? 0.42 : 0.3) * (1 - q.on), q.bend, q.free);  R.hips.position.set(hx, hy, (low ? hang * 9 : -o.lean * 5) + q.hip[2]); R.hips.rotation.set(-o.lean * 0.12 + hang * 0.2 + q.roll, q.yaw, -bend * 0.35 - q.tip); R.chest.rotation.set((low ? 0.14 : -0.18) * o.lean, -o.steer * 0.25 - q.yaw * q.turn, -bend * 0.65); R.head.rotation.set(-o.lean * 0.45, -o.look - (o.board ? q.yaw * (1 - q.turn) * 0.92 : 0), bend * 0.86 + q.tip * 0.75 - 0.05);
  upd([R.hips, R.chest, R.head]); const P = p.steer.matrix, legs = [], grips = [0, 1].map(i => HOLD(p, i ? -1 : 1, 21.5).applyMatrix4(P).add(V(-3.5, 2.5, (i ? -1 : 1) * 1.5))).map((v, i) => o.at && o.at[i] ? V(...o.at[i]) : o.board ? V(...q.grab) : v), shoulder = i => local(R.chest, 0, 32, i ? -13 : 13).applyMatrix4(R.hips.matrix);
  for (let n = 0; n < 3 && q.on > 0.02 && !o.own && (!o.board || q.holds); n++) { let far = 0; const pull = V(); for (const i of [0, 1]) if (q.hw[i] < 0.5) { const d = grips[i].clone().sub(shoulder(i)), l = d.length() - 36.2 * K; if (l > far) { far = l; pull.copy(d.setLength(l)); } } if (!far) break; R.hips.position.addScaledVector(pull, q.on); R.hips.updateMatrix(); }   // hands that hold on keep hold: the body comes forward if the arms are too short
  for (const i of [0, 1]) { const s = i ? -1 : 1, sh = shoulder(i), grip = grips[i]; if (q.hw[i] > 0.001) grip.lerp(V(sh.x + q.hand[i][0], sh.y + q.hand[i][1] + 2.5 * Math.sin(w.t * 9 + i * 2), sh.z + q.hand[i][2]), q.hw[i]); reach(R.L.uarm[i], R.L.farm[i], sh, grip, 19.5 * K, 17 * K, V(-0.25, 0.25, s), V(0.5, -0.6, s * 0.15));
    const hip = local(R.hips, 0, -2, s * 5.2), out = Math.max(0, s * hang), peg = PED(o, i, low ? V(low.peg[0], low.peg[1], s * low.peg[2]) : V(-6, 34.5, s * 15.5)).lerp(_z.fromArray(q.foot[i]), q.fw[i]); if (o.feet) peg.lerp(V(34, 128, s * 32), o.feet); if (o.kick && !i) peg.lerp(V(26, 126, -s * 30), o.kick); const k = q.fw[i], f = reach(R.L.thigh[i], R.L.shin[i], hip, peg, 30 * K, 26.5 * K, V(mix(1, q.knee[0], k), mix(0.1, q.knee[1], k), mix(s * (0.34 + 2.4 * out), q.kz, q.pole))); const ft = R.L.foot[i]; ft.position.copy(f); ft.rotation.set(0, q.pole > 0.5 ? q.fyaw : -s * 0.12, o.feet * 0.9 + mix(0.05, q.toe, k)); legs.push(R.L.thigh[i]); }
  if (R.ears) for (const { e, s } of R.ears) { const f = Math.min(1, w.v / 16); e.rotation.set(f * 0.95 + Math.sin(w.t * (4 + 9 * f) + s) * (0.05 + 0.1 * f) - clamp(w.vy * 0.05, -0.5, 0.4), 0, s * (0.22 + 0.25 * R.open)); }
  if (R.wings) { const k = R.open, fl = Math.sin(w.t * 11) * 0.28 * k + Math.sin(w.t * 2) * 0.02; for (const { s, w: q, f } of R.wings) { q.rotation.set(-s * (0.12 + 1.12 * k + fl), 0, -0.12 - 0.1 * k); f.forEach((m, i) => { m.rotation.z = -i * 0.42 * k; m.scale.setScalar(1 + 0.12 * k * i); }); } }
  if (R.panels) for (const { p: q, f, s } of R.panels) { const fl = Math.sin(w.t * (5 + Math.min(9, w.v * 0.5)) + s * 1.3 + f) * (0.03 + Math.min(0.1, w.v * 0.006)); if (f > 0) { const t = legs[s > 0 ? 0 : 1].quaternion, d = V(0, -1, 0).applyQuaternion(t), a = Math.atan2(d.x, -d.y); q.rotation.set(-s * 0.16, 0, clamp(a, 0.2, 1.45) + bend * 0.35 + 0.16 + fl); } else q.rotation.set(-s * 0.22, 0, -0.95 - Math.min(0.35, w.v * 0.02) + fl); }
}
const PED = (o, i, p) => { if (o.pedal == null) return p; const a = -o.pedal, s = i ? -9 : 9; p.x += Math.cos(a) * s; p.y += 6 + Math.sin(a) * s; return p; };   // feet that go round with the pedals of the water bike
const HOLD = (p, s, z) => p.pose ? V(p.pose.grip[0] - 57, p.pose.grip[1] - 76, s * (p.pose.grip[2] - (z < 21 ? 1 : 0))) : p.hold ? V(p.hold[0], p.hold[1], s * p.hold[2]) : V(33 - 57, 122.5 - 76, s * z);   // where a hand holds the bars or the steering wheel, from the point they turn round
function poseBeast(R, p, o, w) {
  const B = R.beast, k = B.k, air = o.up * 0.12 + o.tuck * 0.25; const q = R.st; R.hips.position.set(B.hip[0] + o.up * 3 + (q.hip[0] + 20) * 0.6, Math.min(B.hip[1] + 2, B.hip[1] + o.up * 1.5 + o.bump * 0.4) + (q.hip[1] - 97) * 0.8, (p.pose ? o.lean * 6 : -o.lean * 4) + q.hip[2]); const pit = B.pitch - air - (p.pose ? 0.16 : 0) + q.nose; R.hips.rotation.set(-o.lean * 0.22 + q.roll, -o.steer * 0.12 + q.yaw * 0.6, pit);
  const nod = Math.sin(w.t * 1.7) * 0.03 - clamp(w.vy * 0.015, -0.12, 0.12); if (B.neck) { R.neck.rotation.set(0, -o.look * 0.5, B.neckA + nod + air * 0.6 - q.nose * 0.5); R.head.rotation.set(-o.lean * 0.35, -o.look * 0.6, B.head + air * 0.5 - nod - q.nose * 0.4); } else R.head.rotation.set(-o.lean * 0.35, -o.look * 0.8, B.head + air + nod - q.nose * 0.8);
  R.jaw.rotation.z = -(0.07 + 0.34 * R.open + 0.03 * Math.sin(w.t * 3)); upd([R.hips, R.neck, R.head]); const P = p.steer.matrix, [t1, t2, t3] = B.leg.map(q => q * k), al = (R.arm[0] + R.arm[1]) * k * R.fit * 1.2;
  for (let n = 0; n < 3 && q.on > 0.02 && !o.own && (!o.board || q.holds); n++) { let far = 0; const pull = V(); for (const i of [0, 1]) if (q.hw[i] < 0.5) { const s = i ? -1 : 1, d = (o.at && o.at[i] ? V(...o.at[i]) : HOLD(p, s, 20.5).applyMatrix4(P)).add(V(-2.5, 2, 0)).sub(local(R.hips, B.arm[0], B.arm[1], s * B.arm[2])), l = d.length() - al; if (l > far) { far = l; pull.copy(d.setLength(l)); } } if (!far) break; R.hips.position.addScaledVector(pull, q.on); R.hips.updateMatrix(); }
  for (const i of [0, 1]) { const s = i ? -1 : 1, hip = local(R.hips, B.at[0], B.at[1], s * B.at[2]), peg = B.peg ? V(B.peg[0], B.peg[1], s * B.peg[2]) : p.pose ? V(p.pose.peg[0], p.pose.peg[1] + 2, s * (p.pose.peg[2] + 1)) : PED(o, i, V(-6, 36.5, s * 16.5)), long = (goal, l) => { const f = clamp(hip.distanceTo(goal) / (l * 0.97), 1, 1.5); for (const n of ["thigh", "shin"]) R.L[n][i].scale.set(k, k * f, k); return f; }; if (q.fw[i] > 0.001) peg.lerp(_z.fromArray(q.foot[i]), q.fw[i]); if (o.feet) peg.lerp(V(30, 112, s * 34), o.feet); if (o.kick && !i) peg.lerp(V(26, 116, -s * 32), o.kick); const L = R.L, kp = V(mix(1, q.knee[0], q.fw[i]), mix(0.35, q.knee[1], q.fw[i]), s * 0.3);
    if (L.ankle) { const a = 0.62 + 0.2 * o.up, hock = V(peg.x - Math.sin(a) * t3, peg.y + Math.cos(a) * t3 * (1 - 0.7 * o.feet), peg.z - s * 0.8), lf = long(hock, t1 + t2), got = reach(L.thigh[i], L.shin[i], hip, hock, t1 * lf, t2 * lf, kp); _y.copy(peg).sub(hock).setLength(t3); const end = got.clone().add(_y); bone(L.ankle[i], got, end, V(1, 0, 0)); L.foot[i].position.copy(end); }
    else { const lf = long(peg, t1 + t2), f = reach(L.thigh[i], L.shin[i], hip, peg, t1 * lf, t2 * lf, kp); L.foot[i].position.copy(f); }
    L.foot[i].rotation.set(0, -s * 0.12, o.feet * 0.7 + mix(0.05, q.toe, q.fw[i]));
    const sh = local(R.hips, B.arm[0], B.arm[1], s * B.arm[2]), grip = (o.at && o.at[i] ? V(...o.at[i]) : HOLD(p, s, 20.5).applyMatrix4(P)).add(_z.set(-2.5, 2, 0)); if (q.hw[i] > 0.001) grip.lerp(V(sh.x + q.hand[i][0] * 0.7, sh.y + q.hand[i][1] * 0.7 + 2 * Math.sin(w.t * 9 + i * 2), sh.z + q.hand[i][2] * 0.7), q.hw[i]); const l = (R.arm[0] + R.arm[1]) * k, f = clamp(sh.distanceTo(grip) / (l * 0.96), 1, R.fit * 1.25), a1 = R.arm[0] * k * f, a2 = R.arm[1] * k * f; L.arm[i].scale.set(k * 1.1, k * f, k * 1.1); L.hand[i].scale.set(k * 1.1, k * f, k * 1.1);
    const end = reach(L.arm[i], L.hand[i], sh, grip, a1, a2, V(-0.4, -0.5, s), V(0.6, 0.6, s * 0.1));
    if (R.fingers) { const q = R.open, F = R.fingers[i], fl = Math.sin(w.t * 9) * 0.22 * q, dir = V(mix(-0.86, -0.42, q), mix(0.34, 0.3, q) + fl, s * mix(0.4, 0.95, q)).normalize(), el = L.hand[i].position; F.position.copy(end); F.quaternion.setFromUnitVectors(V(1, 0, 0), dir); const tip = end.clone().addScaledVector(dir, 61 * k), root = local(R.hips, -10, 1, s * 6), sk = R.skins[i], A = sk.q.attributes.position.array, n = sk.n;
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const u = a / (n - 1), v = b / (n - 1), top = u < 0.34 ? sh.clone().lerp(el, u / 0.34) : u < 0.5 ? el.clone().lerp(end, (u - 0.34) / 0.16) : end.clone().lerp(tip, (u - 0.5) / 0.5), low = sh.clone().lerp(root, 0.35 + 0.65 * (1 - u)).lerp(tip, u * u); top.lerp(low, v); top.y += Math.sin(v * PI) * Math.sin(u * PI) * (3 - 6 * q + Math.sin(w.t * 12 + u * 5) * 1.2); top.toArray(A, (a * n + b) * 3); } sk.q.attributes.position.needsUpdate = true; sk.q.computeVertexNormals(); }
  }
}
export function neckOf(R) { return R.head.localToWorld(V(-7, 8, 0)); }   // for the scarf; only after the whole bike has been moved
