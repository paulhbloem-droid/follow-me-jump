// Camels in the desert places of the 3D drive (Paul, 2027-01-02: "Can we add camels to the desert maps", and "Ride on them if I want").
// A caravan walks its round, others rest at the camp, drink at the oasis or wander. The ones with a saddle can be ridden: stop next to one and a button comes up, the camel kneels, the rider climbs on and it stands up.
// The ride you had waits where you left it. Nobody is ever hurt: camels step aside, and if you get too close you are only held back softly.
// The shape is camel.bin (tools/cruise3d/camel.glsl): one skin that is bent at the joints in BONES by the graphics chip. cruise.js calls openCamels() and step(dt) once for every picture.
import * as T from "./three.js";
import { load, skin } from "./bikes.js";
const U = 1 / 80, hyp = Math.hypot, R = Math.random, PI = Math.PI, clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, ease = (r, dt) => 1 - Math.exp(-r * dt), turn = a => Math.atan2(Math.sin(a), Math.cos(a)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const CAMEL = { track: 12.5, grass: 12.5, mud: 7, water: 4 };   // top speeds, metres a second: a camel runs about 45 km/h
export const camelLand = PL => !!(PL.sand || PL.canyon);

// ----- the joints. Every bone: [parent, x, y] where it turns when the camel stands. Front leg: upper, lower, foot; back leg: thigh, shin, lower, foot; 1 and -1 side -----
const BONES = [[-1, 0, 0], [0, 54, 110], [1, 87, 124], [2, 99, 186], [0, 33.5, 98], [4, 36, 51], [5, 34.8, 12.5], [0, 33.5, 98], [7, 36, 51], [8, 34.8, 12.5], [0, -42, 116], [10, -33, 88], [11, -51, 53], [12, -47.4, 12.5], [0, -42, 116], [14, -33, 88], [15, -51, 53], [16, -47.4, 12.5], [0, -63, 125]], NB = BONES.length;
const NECK = [[50, 116], [84, 92], [88, 136], [98, 186]], seg = (a, b) => hyp(BONES[a][1] - BONES[b][1], BONES[a][2] - BONES[b][2]), ang = (a, b) => Math.atan2(BONES[b][1] - BONES[a][1], BONES[a][2] - BONES[b][2]);   // ang: 0 is straight down, more is forwards
const F1 = seg(4, 5), F2 = seg(5, 6), FA = ang(4, 5), FB = ang(5, 6), H1 = seg(10, 11), H2 = seg(11, 12), H3 = seg(12, 13), HA = ang(10, 11), HB = ang(11, 12), HC = ang(12, 13), SOLE = 12.5;
function weigh(g) {   // which bones hold each point of the skin
  const P = g.attributes.position.array, n = P.length / 3, I = new Uint8Array(n * 4), W = new Float32Array(n * 4), curve = []; for (let i = 0; i <= 24; i++) { const t = i / 24, s = 1 - t; curve.push([0, 1].map(k => s * s * s * NECK[0][k] + 3 * s * s * t * NECK[1][k] + 3 * s * t * t * NECK[2][k] + t * t * t * NECK[3][k])); }
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], az = Math.abs(z), w = [[0, 1]], on = (b, k) => { if (k <= 0) return; for (const q of w) q[1] *= 1 - k; w.push([b, k]); };   // each joint takes its share from the ones above it
    if (x < -61 && y > 64 && y < 130) on(18, sm(-61, -67, x) * sm(129, 119, y));
    else if (x > 14 && x < 56 && y < 106) { const s = z > 0 ? 4 : 7, k = sm(104, 86, y) * sm(21, 14, Math.abs(x - 34)) * (y > 76 ? sm(2, 7, az) : 1); on(s, k); if (k > 0.5) { on(s + 1, sm(58, 44, y)); on(s + 2, sm(17, 8, y)); } }
    else if (x < -8 && y < 124) { const s = z > 0 ? 10 : 14, k = sm(122, 98, y) * sm(-8, -20, x) * (y > 76 ? sm(0, 8, az) : 1); on(s, k); if (k > 0.5) { on(s + 1, sm(96, 80, y)); on(s + 2, sm(60, 46, y)); on(s + 3, sm(17, 8, y)); } }
    if (x > 50 && y > 84) { let u = 0, bd = 1e9; curve.forEach(([a, b], j) => { const d = hyp(a - x, b - y); if (d < bd) { bd = d; u = j / 24; } }); on(1, sm(0.04, 0.34, u)); on(2, sm(0.36, 0.7, u)); on(3, sm(174, 187, y + (x - 98) * 0.7) * sm(0.8, 0.9, u)); }
    w.sort((a, b) => b[1] - a[1]); let t = 0; for (let k = 0; k < 4; k++) t += w[k] ? w[k][1] : 0; for (let k = 0; k < 4; k++) { I[i * 4 + k] = w[k] ? w[k][0] : 0; W[i * 4 + k] = w[k] ? w[k][1] / t : 0; }
  }
  g.setAttribute("aB", new T.BufferAttribute(I, 4)); g.setAttribute("aW", new T.BufferAttribute(W, 4)); g.boundingSphere = null; g.computeBoundingSphere(); g.boundingSphere.radius *= 1.35; return g;
}
const HEAD = "attribute vec4 aB; attribute vec4 aW; uniform mat4 bones[" + NB + "]; mat4 bend(){ return bones[int(aB.x+.5)]*aW.x+bones[int(aB.y+.5)]*aW.y+bones[int(aB.z+.5)]*aW.z+bones[int(aB.w+.5)]*aW.w; }\n";
const FUR = `float hc(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); } float nc(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hc(i),hc(i+vec3(1,0,0)),f.x),mix(hc(i+vec3(0,1,0)),hc(i+vec3(1,1,0)),f.x),f.y),mix(mix(hc(i+vec3(0,0,1)),hc(i+vec3(1,0,1)),f.x),mix(hc(i+vec3(0,1,1)),hc(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fur(vec3 p){ return nc(vec3(p.x*1.1+p.y*.25,p.y*.28,p.z*1.1))*.6+nc(vec3(p.x*2.7+p.y*.5,p.y*.6,p.z*2.7)+5.)*.4; }\n`;
function coat(tint) {   // the camel's own skin: bent by the bones, with fine hair drawn on it
  const B = { value: Array.from({ length: NB }, () => new T.Matrix4()) }, m = new T.MeshStandardMaterial({ roughness: 1, metalness: 0, envMapIntensity: 0.6 }), c = { value: new T.Color(tint) }; m.customProgramCacheKey = () => "camel";
  m.onBeforeCompile = s => { s.uniforms.bones = B; s.uniforms.tint = c;
    s.vertexShader = HEAD + "attribute vec4 aC; attribute vec4 aE; varying vec4 vC; varying vec4 vE; varying vec3 vO;\n" + s.vertexShader.replace("#include <beginnormal_vertex>", "mat4 bm=bend(); vec3 objectNormal=mat3(bm)*normal;").replace("#include <begin_vertex>", "vec3 transformed=(bm*vec4(position,1.)).xyz; vC=aC; vE=aE; vO=position;");
    s.fragmentShader = "varying vec4 vC; varying vec4 vE; varying vec3 vO; uniform vec3 tint;\n" + FUR + s.fragmentShader.replace("#include <color_fragment>", "float hf=step(vE.z*255.,1.5); diffuseColor.rgb=vC.rgb*vC.rgb*mix(vec3(1.),tint*(.74+.84*fur(vO)),hf);").replace("#include <roughnessmap_fragment>", "float roughnessFactor=clamp(vE.x,.06,1.);").replace("#include <aomap_fragment>", "float ao=mix(.25,1.,vC.a); reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao;"); };
  const deep = new T.ShaderMaterial({ uniforms: { bones: B }, vertexShader: HEAD + "void main(){ gl_Position=projectionMatrix*modelViewMatrix*bend()*vec4(position,1.); }", fragmentShader: "void main(){ gl_FragColor=vec4(1.); }" });   // for its shadow
  return { m, deep, B: B.value };
}

// ----- one moment of a camel: where every joint is. Lengths in the model's units -----
// q: k (0 stands, 1 lies down), ph (steps), amp (0 stands still, 1 walks), v, low (0..1 drinking), look, nod, air; gy[i]: the ground under each foot, above or below the camel's own place. Gives the place of the back in q.at = [x, y, lean]
const fold = (k, a, b) => mix(a, b, k), LIE = { f: [1.5, -1.52], b: [1.16, -1.34, 1.5] };
function two(x0, y0, x1, y1, a, b, side) {   // two bones from a joint to a goal: the angles of both. side: 1 bends forwards, -1 backwards
  const dx = x1 - x0, dy = y0 - y1, d = clamp(hyp(dx, dy), Math.abs(a - b) + 1, (a + b) * 0.999), to = Math.atan2(dx, dy), h = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), t1 = to + side * h, kx = x0 + Math.sin(t1) * a, ky = y0 - Math.cos(t1) * a; return [t1, Math.atan2(x0 + Math.sin(to) * d - kx, ky - (y0 - Math.cos(to) * d))];
}
const M1 = new T.Matrix4(), M2 = new T.Matrix4(), EU = new T.Euler();
function pose(B, q, t) {
  const kf = sm(0, 0.62, q.k), kb = sm(0.38, 1, q.k), v = q.v, L = 1.3 + 0.3 * v, part = mix(0.64, 0.36, clamp(v / 10, 0, 1)), span = L * part / U, amp = q.amp, run = clamp((v - 3) / 7, 0, 1), lift = mix(9, 24, run), c1 = Math.sin(q.ph * 2 * PI), c2 = Math.cos(q.ph * 4 * PI);
  const foot = (i, off) => { const p = ((q.ph + off) % 1 + 1) % 1, s = p < part; const u = s ? p / part : (p - part) / (1 - part), x = s ? 0.5 - u : sm(0, 1, u) - 0.5, y = s ? 0 : Math.sin(u * PI); return [x * span * amp + (q.air || 0) * (i < 2 ? 16 : -18), y * lift * amp + (q.gy ? q.gy[i] : 0) + (q.air || 0) * 14, s ? 0 : Math.sin(u * PI) * (1 - u)]; };
  const lag = mix(0.18, 0.06, run), at = [foot(0, lag), foot(1, 0.5 + lag), foot(2, 0), foot(3, 0.5)];   // a camel paces: both legs of one side go together
  // how low the front and the back are: from how far the legs are folded
  const fa = fold(kf, FA, LIE.f[0]), fb = fold(kf, FB, LIE.f[1]), ba = fold(kb, HA, LIE.b[0]), bb = fold(kb, HB, LIE.b[1]), bc = fold(kb, HC, LIE.b[2]), yf = Math.max(F1 * Math.cos(fa) + F2 * Math.cos(fb) + SOLE * mix(1, 0.3, kf), 13), yb = Math.max(H1 * Math.cos(ba) + H2 * Math.cos(bb) + H3 * Math.cos(bc) + SOLE * mix(1, 0.35, kb), 20), st = 1 - q.k, g = q.gy || [0, 0, 0, 0];
  const bob = amp * st * (mix(1.4, 4.5, run) * c2 - mix(1, 5, run)) + Math.sin(t * 1.5 + q.seed) * 0.35, low = Math.min(0, (g[0] + g[1]) / 2, (g[2] + g[3]) / 2) * 0.7, df = yf - 98 + bob + low - 9 * q.low, db = yb - 116 + bob + low, pit = Math.atan2(df - db, 75.5) + amp * st * 0.02 * Math.sin(q.ph * 4 * PI + 1), roll = amp * st * mix(0.035, 0.02, run) * c1, oy = df - Math.sin(pit) * 33.5 - (1 - Math.cos(pit)) * -98, ox = Math.sin(pit) * 98 * 0.5;
  q.at = [ox, oy, pit, roll]; const Z = B, set = (i, a, yaw, x, y) => { const [p, jx, jy] = BONES[i]; M1.makeRotationFromEuler(EU.set(0, yaw || 0, a, "YZX")); M2.makeTranslation(jx + (x || 0), jy + (y || 0), 0).multiply(M1).multiply(M1.makeTranslation(-jx, -jy, 0)); p < 0 ? Z[i].copy(M2) : Z[i].multiplyMatrices(Z[p], M2); };
  Z[0].makeRotationFromEuler(EU.set(roll, 0, pit, "ZYX")); Z[0].setPosition(ox, oy, 0);
  // legs: worked out in the camel's own upright space, then told to the bones one after the other
  const C = Math.cos(pit), S = Math.sin(pit), J = (x, y) => [ox + x * C - y * S, oy + x * S + y * C];
  for (const i of [0, 1]) { const s = i ? 7 : 4, [x, y] = J(33.5, 98), f = at[i], [a1, b1] = two(x, y, 34.8 + f[0], SOLE + f[1], F1, F2, 1), a = mix(a1, fa, sm(0, 0.35, kf)), b = mix(b1, fb, sm(0, 0.35, kf)); set(s, a - FA - pit); set(s + 1, b - FB - (a - FA)); set(s + 2, -(b - FB) + mix(-f[2] * 1.1 - (q.air || 0) * 0.5, -1.35, kf)); }
  for (const i of [0, 1]) { const s = i ? 14 : 10, [x, y] = J(-42, 116), f = at[i + 2], reachx = (-47.4 + f[0] - x + 5.4) / 104, a0 = HA + clamp(reachx * 0.85 + f[1] * 0.006, -0.5, 0.75), a = mix(a0, ba, sm(0, 0.35, kb)), kx = x + Math.sin(a) * H1, ky = y - Math.cos(a) * H1, [b1, d1] = two(kx, ky, -47.4 + f[0], SOLE + f[1], H2, H3, -1), b = mix(b1, bb, sm(0, 0.35, kb)), d = mix(d1, bc, sm(0, 0.35, kb)); set(s, a - HA - pit); set(s + 1, b - HB - (a - HA)); set(s + 2, d - HC - (b - HB)); set(s + 3, -(d - HC) + mix(-f[2] * 1.1 - (q.air || 0) * 0.6, 1.35, kb)); }
  // neck and head: it nods with every step, reaches forwards when it runs, and bends right down to drink
  const nod = amp * st * mix(0.05, 0.09, run) * Math.sin(q.ph * 4 * PI + 0.6) + Math.sin(t * 0.9 + q.seed) * 0.02, lo = q.low, y = q.look || 0; set(1, -lo * 1.3 - run * 0.34 * st + nod - pit * 0.7 + q.k * 0.1, y * 0.35); set(2, -lo * 0.98 - run * 0.12 * st + nod * 0.6, y * 0.35); set(3, lo * 1.05 + run * 0.42 * st - nod * 1.3 + Math.sin(t * 0.7 + q.seed * 2) * 0.03 + (q.nod || 0), y * 0.5);
  set(18, Math.sin(t * 1.9 + q.seed) * 0.1 - run * 0.5 * st + q.k * 0.5, Math.sin(t * 2.3 + q.seed) * 0.35);
}

// ----- a camel. It has the same handles as a bike, so the riding code can treat it like one -----
const SEAT = [13, 86];   // from where the seat of a bike is to the saddle
function makeCamel(M, saddled, size, tint) {
  const N = () => new T.Group(), root = N(), yaw = N(), tip = N(), spin = N(), wheelie = N(), bike = N(), body = N(), arm = N(), steer = N(), low = N(), wb = N(), wf = N(), back = N(); bike.scale.setScalar(U * size); root.add(yaw); yaw.add(tip); tip.add(spin); spin.add(wheelie); wheelie.add(bike); bike.add(body, arm, low, back); arm.add(wb); low.add(wf); body.add(steer); steer.position.set(6, 99, 0);
  const K = coat(tint), mesh = new T.Mesh(M.camel, K.m); mesh.castShadow = mesh.receiveShadow = true; mesh.customDepthMaterial = K.deep; bike.add(mesh); let sd = null; if (saddled) { sd = new T.Mesh(M.saddle, M.cloth); sd.castShadow = sd.receiveShadow = true; back.add(sd); }
  const q = { k: 0, kw: 0, ph: R(), amp: 0, v: 0, low: 0, look: 0, air: 0, seed: R() * 9, gy: [0, 0, 0, 0], at: [0, 0, 0, 0] };
  const show = t => { pose(K.B, q, t); const [x, y, a, r] = q.at, C = Math.cos(a), S = Math.sin(a); back.position.set(x, y, 0); back.rotation.set(r, 0, a, "ZYX"); body.position.set(x + SEAT[0] * C - SEAT[1] * S, y + SEAT[0] * S + SEAT[1] * C, 0); body.rotation.set(r, 0, a, "ZYX"); };
  const p = { id: "camel", camel: true, calm: true, car: true, far: 1.3, tall: 1.05, eye: 3.15, wide: 24, hold: [0, 0, 4.5], ski: false, root, yaw, tip, spin, wheelie, bike, body, arm, steer, low, wb, wf, axis: new T.Vector3(0, 1, 0), q, size, show, mesh, setPaint() {}, setFit() {}, dress() {}, tick() {}, heat() {}, steerWheels() { if (p.now) p.now(); }, dispose() { root.removeFromParent(); K.m.dispose(); K.deep.dispose(); } };
  return p;
}
function stepLegs(q, v, dt) { q.v += (v - q.v) * ease(8, dt); q.ph += q.v / (1.3 + 0.3 * q.v) * dt; q.amp += ((v > 0.12 ? 1 : 0) - q.amp) * ease(v > 0.12 ? 7 : 4, dt); }

// ----- the herd -----
// where: the ways of the caravan (a loop), resting places and wandering places, for each desert
function plan(W) {
  const P = W.PL; if (P.sand) { const [cx, cz] = P.camp, o = P.pond, way = []; for (const [x, z] of [[10, -14], [52, -30], [92, -10], [128, 30], [122, 72], [84, 92], [44, 92], [14, 66], [-24, 44], [-44, 10], [-24, -14]]) way.push([x, z]); return { way, n: 4, rest: [[cx + 12, cz - 4, -0.7], [cx - 4, cz + 15, -0.7]], drink: [[o.x - o.r + 0.6, o.z - 3], [o.x - 3, o.z - o.r]], roam: [[-30, 60], [o.x + 26, o.z + 22]], calf: [-27, 57], more: P.herd }; }   // more: the ones at the palm lake far away
  const r = z => W.canyonAt(z), way = []; for (let z = -150; z <= 150; z += 15) way.push([r(z) + 4.5, z]); for (let z = 150; z >= -150; z -= 15) way.push([r(z) - 4.5, z]); return { way, n: 4, off: 0.94, rest: [[r(150) + 10, 150, 2.4], [r(20) - 10, 20, 0.6]], drink: [], roam: [[r(120) + 9, 120], [r(-60) - 8, -60]], calf: [r(117) + 7, 117] };
}
function smooth(L, clear) {   // a round path through the points, with a mark every metre, led round whatever stands in the way
  const n = L.length, out = [], at = i => L[(i + n) % n]; for (let i = 0; i < n; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], m = Math.max(4, hyp(c[0] - b[0], c[1] - b[1]) | 0); for (let j = 0; j < m; j++) { const t = j / m; out.push([0, 1].map(k => b[k] + 0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k]))))); } }
  for (let r = 0; r < 14; r++) { for (const p of out) clear(p); const o = out.map(p => p.slice()); out.forEach((p, i) => { const a = o[(i + out.length - 1) % out.length], b = o[(i + 1) % out.length]; for (const k of [0, 1]) p[k] = (a[k] + b[k] + 2 * o[i][k]) / 4; }); } return out;
}
const TINT = [0xffffff, 0xe6cdb2, 0xfff2dc, 0xcda98c, 0xf2d9b8];

export async function openCamels(S, W, { small, still }) {
  const me = S, M = await load("camel.bin"); if (me.gone) return null; weigh(M.camel); M.cloth = skin({ envMapIntensity: 0.5, cloth: 1 });
  const scene = S.scene, el = S.o.el, height = W.height, herd = [], A = plan(W), hits = (x, z, r) => S.near(x, z).some(q => q.box ? hyp(x - q.x, z - q.z) < Math.hypot(q.w, q.l) + r : hyp(x - q.x, z - q.z) < q.r + r);
  const clear = p => { for (const q of S.near(p[0], p[1])) { const r = (q.box ? hyp(q.w, q.l) : q.r) + 1.5, dx = p[0] - q.x, dz = p[1] - q.z, d = hyp(dx, dz) || 0.1; if (d < r) { p[0] = q.x + dx / d * r; p[1] = q.z + dz / d * r; } } }, way = smooth(A.way, clear), LEN = way.length;
  // a soft shade under each of them: the sharp shadows of the sun only reach a few metres round the rider
  const sh = document.createElement("canvas"); sh.width = sh.height = 64; { const g = sh.getContext("2d"), q = g.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, "rgba(40,22,10,.62)"); q.addColorStop(0.55, "rgba(40,22,10,.34)"); q.addColorStop(1, "rgba(40,22,10,0)"); g.fillStyle = q; g.fillRect(0, 0, 64, 64); } const shTex = new T.CanvasTexture(sh), flat = new T.PlaneGeometry(1, 1).rotateX(-PI / 2), dim = new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 });
  const shade = (c, x, y, z, a, pit, on) => { const k = 1 - 0.35 * c.p.q.k, n = c.size || 1; c.dark.visible = on; c.dark.position.set(x - W.SUN.x * 0.5, y + 0.05, z - W.SUN.z * 0.5); c.dark.rotation.set(0, -a, pit, "YXZ"); c.dark.scale.set(3.1 * n, 1, 1.9 * n * k); };
  const add = (o, x, z, a) => { const p = makeCamel(M, o.saddle, o.size || 1, TINT[herd.length % TINT.length]), c = Object.assign({ p, x, z, a, v: 0, w: 0, px: 0, pz: 0, t: R() * 6, pit: 0, home: [x, z, a], lie: 0, hum: 4 + R() * 20, aside: 0 }, o); c.dark = new T.Mesh(flat, dim); c.dark.renderOrder = 1; scene.add(p.root, c.dark); herd.push(c); return c; };
  const start = still ? 0 : (R() * LEN) | 0; for (let i = 0; i < (small ? 3 : A.n); i++) { const s = (start + LEN - i * 5) % LEN, [x, z] = way[s]; add({ job: "walk", s, saddle: i < 3, size: [1.03, 0.98, 1, 0.94][i] }, x, z, 0); }
  A.rest.forEach(([x, z, a], i) => { const c = add({ job: "rest", saddle: true }, x, z, a); c.p.q.k = c.lie = i ? 0 : 1; }); (small ? A.drink.slice(0, 1) : A.drink).forEach(([x, z]) => add({ job: "drink", saddle: false, size: 0.97 }, x, z, Math.atan2(W.pondAt(x, z).z - z, W.pondAt(x, z).x - x))); (small ? A.roam.slice(0, 1) : A.roam).forEach(([x, z]) => add({ job: "roam", saddle: false }, x, z, R() * 6)); add({ job: "roam", saddle: false, size: 0.6, mum: herd[herd.length - (small ? 1 : 2)] }, A.calf[0], A.calf[1], 1);
  if (A.more && !small) { A.more.rest.forEach(([x, z, a], i) => { const c = add({ job: "rest", saddle: true }, x, z, a); c.p.q.k = c.lie = i; }); A.more.drink.forEach(([x, z]) => add({ job: "drink", saddle: false, size: 0.97 }, x, z, Math.atan2(W.pondAt(x, z).z - z, W.pondAt(x, z).x - x))); A.more.roam.forEach(([x, z]) => add({ job: "roam", saddle: false }, x, z, R() * 6)); }

  // --- the button and the sign above a camel you can ride ---
  const css = document.getElementById("c3foundCss") || document.head.appendChild(Object.assign(document.createElement("style"), { id: "c3foundCss", textContent: (await import("./found.js")).CSS })), btn = document.createElement("button"); btn.type = "button"; btn.className = "c3swap"; btn.hidden = true; el.append(btn); let now = null, home = null, mine = null, told = 0, hoof = 0, rest = 0;
  const go = () => { if (!now || S.garage || S.map) return; now === home ? back() : mount(now); }, press = e => { e.preventDefault(); e.stopPropagation(); go(); }, key = e => { if (e.code === "KeyE" && !btn.hidden) go(); }; btn.addEventListener("pointerdown", press); btn.addEventListener("click", e => { if (e.detail === 0) press(e); }); window.addEventListener("keydown", key);
  const offer = q => { if (q === now) return; now = q; btn.hidden = !q; if (q) btn.textContent = q === home ? "🏍️ Back to my ride" : "🐪 Ride the camel"; };
  const pic = document.createElement("canvas"); pic.width = pic.height = 128; { const g = pic.getContext("2d"); g.fillStyle = "#23304a"; g.beginPath(); g.moveTo(44, 98); g.lineTo(84, 98); g.lineTo(64, 124); g.fill(); g.beginPath(); g.arc(64, 56, 52, 0, 7); g.fill(); g.fillStyle = "#fffaf0"; g.beginPath(); g.arc(64, 56, 45, 0, 7); g.fill(); g.font = "56px system-ui, 'Apple Color Emoji', 'Noto Color Emoji', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#000"; g.fillText("🐪", 64, 60); } const tex = new T.CanvasTexture(pic); tex.colorSpace = T.SRGBColorSpace; const sign = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, fog: false })); sign.renderOrder = 5; sign.visible = false; scene.add(sign);

  const hum = (q, k) => { const d = hyp(q.x - S.b.x, q.z - S.b.z), g = k * clamp(1 - d / 32, 0, 1); if (g < 0.01) return; const f = (q.size || 1) < 0.8 ? 1.7 : 0.9 + R() * 0.2; try { const t = S.o.snd.tone; t("sawtooth", 92 * f, 128 * f, 0.35, 0.05 * g); t("sawtooth", 128 * f, 74 * f, 0.7, 0.045 * g, { at: 0.33 }); t("triangle", 184 * f, 150 * f, 0.9, 0.04 * g, { at: 0.1 }); } catch (e) {} };   // the low grumble of a camel

  // --- climbing on and off ---
  function mount(q) {
    const b = S.b, foot = S.foot; if (b.fall || mine && !foot || foot && foot.tip) return; const was = foot ? foot.ride : b, kept = mine && home; if (mine) leave();   /* on foot, from one camel to another: your own ride still waits where it was */
    home = kept || { p: S.p, id: S.ride, board: !!S.board, own: !S.loan, x: was.x, z: was.z, a: was.a }; offer(null); mine = q; q.v = q.w = 0; q.px = q.pz = 0; q.lie = 1; q.up = 0;
    if (!foot) { home.p.root.position.set(b.x, height(b.x, b.z) - 0.012, b.z); home.p.tip.rotation.set(0.09, 0, home.p.tip.rotation.z, "ZXY"); home.p.wheelie.rotation.set(0, 0, 0); }   // the ride waits on its stand
    q.p.now = ride; S.swapRide(Object.assign({ p: q.p, id: "camel", board: false, own: false, camel: true }), { x: q.x, z: q.z, a: q.a }); el.classList.add("camel"); S.say("Up you get! Hold on while the camel stands up 🐪", 3000); hum(q, 1);
  }
  const leave = () => { const q = mine; q.p.now = null; const at = q.now || q; q.x = at.x; q.z = at.z; q.a = at.a; q.now = null; q.v = 0; q.t = 14; q.was = q.job; q.job = "wait"; q.lie = 0; mine = null; home = null; offer(null); el.classList.remove("camel"); return q; };
  function back(snap) { if (!home) return false; const h = home, near = hyp(h.x - S.b.x, h.z - S.b.z) < 30 && !snap, to = near ? h : snap ? null : { x: S.b.x - Math.sin(S.b.a) * 2.4, z: S.b.z + Math.cos(S.b.a) * 2.4, a: S.b.a }; leave(); S.swapRide(h, to); if (!snap) S.say("Thank you, camel! 🐪", 1800); return true; }

  // the camel under the rider: the legs follow the ride, and it kneels while the rider climbs on
  function ride() {
    const b = S.foot ? S.foot.ride : S.b, q = mine.p.q, dt = clamp(S.t - (mine.seen || S.t), 0, 0.05); mine.seen = S.t; mine.now = { x: b.x, z: b.z, a: b.a }; const up = b.fall || S.foot; if (up && !S.foot) mine.up = 0.25; else mine.up = Math.max(0, (mine.up || 0) - dt); const lie = up && !S.foot || mine.up > 0 ? 1 : 0; q.k = clamp(q.k + (lie > q.k ? 1.9 : -0.85) * (lie === q.k ? 0 : 1) * dt, 0, 1);
    stepLegs(q, b.ground ? Math.abs(b.f || 0) : q.v, dt); q.air += ((b.ground || b.air < 0.08 ? 0 : 1) - q.air) * ease(9, dt); q.look += (clamp(-b.steer * 1.5, -0.7, 0.7) - q.look) * ease(5, dt); q.low *= Math.exp(-4 * dt); feet(q, b.x, b.y, b.z, b.a, b.pitch || 0, b.ground ? 1 : 0); mine.p.show(S.t); shade(mine, b.x, b.y, b.z, b.a, b.pitch || 0, b.ground);
    const s = Math.floor(q.ph * 2); if (s !== hoof) { hoof = s; if (b.ground && q.v > 0.6 && dt) { try { S.o.snd.tone("sine", 96, 48, 0.1, 0.03 + Math.min(0.05, q.v * 0.004)); } catch (e) {} if (q.v > 2) for (let i = 0; i < 3; i++) S.dust.add(b.x + (R() - 0.5), b.y + 0.08, b.z + (R() - 0.5), (R() - 0.5) * 1.2, 0.4 + R() * 0.5, (R() - 0.5) * 1.2, 0.9, 0.2, 1.1, W.PL.canyon ? [0.66, 0.38, 0.25] : [0.8, 0.63, 0.42], 0.2, 1.8, -0.1); } }
  }
  const AT = [[34.8, 11.6], [34.8, -11.6], [-47.4, 11], [-47.4, -11]];
  function feet(q, x, y, z, a, pit, on) { const c = Math.cos(a), s = Math.sin(a), t = Math.tan(pit); AT.forEach(([u, w], i) => { const X = u * U, Z = w * U, g = on ? clamp((height(x + c * X - s * Z, z + s * X + c * Z) - y) / U - u * t, -16, 16) : 0; q.gy[i] = g; }); }

  // --- what the others do ---
  function think(c, dt) {
    const b = S.b, q = c.p.q, d = hyp(b.x - c.x, b.z - c.z), v = hyp(b.vx, b.vz); let want = 0, to = c.a; c.t -= dt;
    if (c.job === "walk") { const L = c.ahead, [tx, tz] = way[(c.s + 3) % LEN], e = hyp(tx - c.x, tz - c.z); if (e < 2.6) c.s = (c.s + 1) % LEN; to = Math.atan2(tz - c.z, tx - c.x); want = L && L.job === "walk" && L !== mine ? clamp(1.25 + (hyp(L.x - c.x, L.z - c.z) - 5) * 0.5, 0, 2.2) : 1.25; if (L && L.job === "walk" && ((L.s - c.s + LEN) % LEN) > LEN / 2) want = 0; c.lie = 0; q.low *= Math.exp(-3 * dt); }
    else if (c.job === "wait") { q.low *= Math.exp(-3 * dt); if (c.t < 0 && d > 14) { c.job = c.was; if (c.job === "walk") { let n = 0, bd = 1e9; way.forEach(([x, z], i) => { const e = hyp(x - c.x, z - c.z); if (e < bd) { bd = e; n = i; } }); c.s = n; c.ahead = null; } else { c.goal = c.home; } } }   // after a rest it goes back to what it was doing
    else {
      if (c.t < 0) { c.t = 7 + R() * 12; const r = R(); if (c.job === "drink") { c.sip = r < 0.65; c.goal = null; } else if (c.job === "rest") { c.lie = r < 0.7 ? 1 : 0; c.sip = false; } else if (c.mum) { const a = R() * 6.3; c.goal = [c.mum.x + Math.cos(a) * 3.4, c.mum.z + Math.sin(a) * 3.4]; } else if (r < 0.5) { for (let i = 0; i < 8; i++) { const a = R() * 6.3, e = 5 + R() * 13, x = c.home[0] + Math.cos(a) * e, z = c.home[1] + Math.sin(a) * e; if (!hits(x, z, 1.6) && Math.abs(height(x, z) - height(c.x, c.z)) < 4 && !(o => hyp(x - o.x, z - o.z) < o.r + 2)(W.pondAt(x, z))) { c.goal = [x, z]; break; } } c.lie = 0; c.sip = false; } else if (r < 0.75) { c.sip = true; c.goal = null; c.lie = 0; } else { c.lie = 1; c.sip = false; c.goal = null; } }   // it nibbles at dry grass, or lies down for a while
      if (c.goal) { const e = hyp(c.goal[0] - c.x, c.goal[1] - c.z); if (e < 0.8) { c.goal = null; if (c.job !== "roam") to = c.home[2]; } else { to = Math.atan2(c.goal[1] - c.z, c.goal[0] - c.x); want = c.lie || q.k > 0.02 ? 0 : Math.min(1.15, e); c.lie = 0; } } else if (c.job !== "roam" && hyp(c.x - c.home[0], c.z - c.home[1]) > 2.2 && !c.aside) c.goal = c.home; else if (c.job === "drink" && !c.goal) { to = c.home[2]; if (Math.abs(turn(to - c.a)) > 0.15) want = 0.35; }
      q.low += ((c.sip && !c.goal && q.k < 0.02 ? 1 : 0) - q.low) * ease(1.6, dt);
    }
    // out of the way of a rider who comes towards it
    const ux = c.x - b.x, uz = c.z - b.z, al = v > 1.5 ? (ux * b.vx + uz * b.vz) / v : -1, la = v > 1.5 ? (ux * -b.vz + uz * b.vx) / v : 9, danger = al > -1 && al < Math.max(6, v * 2) && Math.abs(la) < 2.8; c.aside = danger ? 1 : Math.max(0, (c.aside || 0) - dt); let hop = 0; if (c.aside && v > 1.5) { const s = la < 0 ? -1 : 1, x = -b.vz / v * s, z = b.vx / v * s; hop = (danger ? 3.4 : 0) * (hits(c.x + x * 2, c.z + z * 2, 0.9) ? 0 : 1); c.px += (x * hop - c.px) * ease(5, dt); c.pz += (z * hop - c.pz) * ease(5, dt); if (danger && !c.lie) want = Math.max(want, 0.5); if (danger && c.lie && al < v * 1.6) c.lie = 0; } else { c.px *= Math.exp(-4 * dt); c.pz *= Math.exp(-4 * dt); }
    const e = turn(to - c.a), slow = q.k > 0.03 ? 0 : 1; if (Math.abs(e) > 1.2) want = Math.min(want, 0.7); c.w += (clamp(e * 1.6, -0.8, 0.8) * (want > 0.05 ? 1 : 0) * slow - c.w) * ease(4, dt); c.a += c.w * dt; c.v += (want * slow - c.v) * ease(2.5, dt); const wx = Math.cos(c.a) * c.v + c.px * slow, wz = Math.sin(c.a) * c.v + c.pz * slow; c.x += wx * dt; c.z += wz * dt;
    for (const o of herd) if (o !== c && o !== mine) { const dx = c.x - o.x, dz = c.z - o.z, D = hyp(dx, dz) || 0.1, m = 2.1 * Math.min(1, (c.size || 1) + (o.size || 1) - 1); if (D < m) { c.x += dx / D * (m - D) * ease(3, dt); c.z += dz / D * (m - D) * ease(3, dt); } }
    q.k = clamp(q.k + (c.lie > q.k ? 0.45 : c.lie < q.k ? -0.55 : 0) * dt, 0, 1); stepLegs(q, hyp(wx, wz) / (c.size || 1), dt);
    // a friendly look at whoever comes by
    const see = d < 12 && !c.goal && q.low < 0.3 ? clamp(-turn(Math.atan2(b.z - c.z, b.x - c.x) - c.a), -1.25, 1.25) : Math.sin(S.t * 0.31 + q.seed) * 0.35; q.look += (see - q.look) * ease(2, dt); c.hum -= dt; if (c.hum < 0) { c.hum = 12 + R() * 26; hum(c, 0.8); }
  }
  // never through each other: whoever rides or walks is held back softly
  function hold(c) {
    const b = S.b; if (b.fall) return; const C = Math.cos(c.a), Z = Math.sin(c.a), z = c.size || 1, me1 = mine ? 0.75 : S.foot ? 0.3 : 0.55; for (const o of [-0.5, 0, 0.55]) { const x = c.x + C * o * z, y = c.z + Z * o * z; for (const f of mine ? [1, -0.4] : [0]) { const bx = b.x + Math.cos(b.a) * f, bz = b.z + Math.sin(b.a) * f, dx = bx - x, dz = bz - y, d = hyp(dx, dz) || 0.01, r = 0.5 * z + me1; if (d >= r || b.y - height(c.x, c.z) > 2.3 * z) continue; const nx = dx / d, nz = dz / d, into = -(b.vx * nx + b.vz * nz); b.x += nx * (r - d); b.z += nz * (r - d); if (into > 0) { b.vx += nx * into * 1.05; b.vz += nz * into * 1.05; if (into > 2 && S.t - (c.hey || -9) > 2.5) { c.hey = S.t; b.vx *= 0.6; b.vz *= 0.6; S.say("Mind the camel! 🐪", 1300); hum(c, 1); } } } }
  }
  herd.forEach((c, i) => { c.ahead = c.job === "walk" && i ? herd[i - 1] : null; if (c.job === "walk") { const [x, z] = way[(c.s + 2) % LEN]; c.a = Math.atan2(z - c.z, x - c.x); } });
  let n = 0;
  return { herd, way, get riding() { return mine; }, mount, back, giveBack() { return back(true); },
    step(dt) {
      const b = S.b; if (!(dt > 0)) return; dt = Math.min(dt, 0.05); n++; let best = null, bd = 5;
      // got off with the walking button (walk.js): the camel stands where it was left, and is free again
      if (mine && !S.foot && S.p !== mine.p) leave();
      for (const [i, c] of herd.entries()) {
        if (c === mine) continue; const d = hyp(c.x - b.x, c.z - b.z), far = d > 90; if (far && (n + i) % 4) { c.late = (c.late || 0) + dt; continue; } const h = dt + (c.late || 0); c.late = 0; think(c, Math.min(h, 0.2)); if (d < 9) hold(c);
        const C = Math.cos(c.a), Z = Math.sin(c.a), e = 0.5, y = height(c.x, c.z), f = height(c.x + C * e, c.z + Z * e), g = height(c.x - C * e, c.z - Z * e); c.pit += (Math.atan((f - g) / (2 * e)) * 0.8 - c.pit) * ease(4, h); const z = (f + g) / 2 * 0.6 + y * 0.4; c.p.root.position.set(c.x, z, c.z); c.p.yaw.rotation.y = -c.a; c.p.tip.rotation.set(0, 0, c.pit); if (d < 45) feet(c.p.q, c.x, z, c.z, c.a, c.pit, 1 - c.p.q.k); c.p.root.visible = d < 420; if (d < 420) c.p.show(S.t); shade(c, c.x, z, c.z, c.a, c.pit, d < 160);
        if (c.saddle && d < bd) { bd = d; best = c; }
      }
      const v = hyp(b.vx, b.vz), calm = v < 2.6 && !(S.parked && S.parked.offers) && b.ground && !b.fall && !b.trick && !S.race; rest = mine && v < 0.7 && mine.p.q.k < 0.02 ? rest + dt : 0; if (mine) { const near = home && hyp(home.x - b.x, home.z - b.z) < (S.foot ? 4.5 : 7), r = S.foot && S.foot.ride; offer(!calm || !home || S.foot && S.foot.tip ? null : S.foot ? near ? home : best && bd < hyp(r.x - b.x, r.z - b.z) ? best : null : mine.p.q.k < 0.05 && (near || rest > 1.2) ? home : null); } else offer(calm && !(S.foot && S.foot.tip) ? best : null);
      // the sign stands above the nearest camel with a saddle
      let s = null, sd = 46; if (!mine && !b.fall) for (const c of herd) if (c.saddle) { const d = hyp(c.x - b.x, c.z - b.z); if (d < sd) { sd = d; s = c; } } sign.visible = !!s && sd > 1.5; if (s) { const c = S.cam.position, cd = hyp(c.x - s.x, c.z - s.z), z = clamp(cd / 17, 0.55, 1.5); if (cd < 3.5) sign.visible = false;   /* never right in front of the eyes */ sign.scale.setScalar(z); sign.position.set(s.x, s.p.root.position.y + 2.75 - 1.05 * s.p.q.k + z * 0.5 + 0.06 * Math.sin(S.t * 3), s.z); sign.quaternion.copy(S.cam.quaternion); if (sd < 26 && !told && S.t > 6) { told = 1; S.say("🐪 Look, a camel! Stop next to it if you want to ride.", 3400); } }
    },
    end() { btn.remove(); el.classList.remove("camel"); window.removeEventListener("keydown", key); for (const c of herd) c.p.dispose(); M.camel.dispose(); M.saddle.dispose(); M.cloth.dispose(); tex.dispose(); shTex.dispose(); dim.dispose(); flat.dispose(); sign.material.dispose(); sign.geometry.dispose(); sign.removeFromParent(); } };
}
export { makeCamel, weigh };   // for tools/scenery/camel.js, which makes the pictures for the 2D Road Trip
