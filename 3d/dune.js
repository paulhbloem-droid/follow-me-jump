// Dune buggies and dune trucks in the 3D drive (Paul, 2027-01-02: "Can we add dune buggies and dune trucks"). Their bodies and wheels are sculptures (tools/cruise3d/dune.glsl), their rows are in BIKES (bikes.js).
// Here: the arms and springs between the body and the four wheels, and how every wheel follows the ground by itself.
import * as T from "./three.js";
const U = 1 / 80, clamp = (x, a, b) => x < a ? a : x > b ? b : x, V = (x, y, z) => new T.Vector3(x, y, z);
export const DUNE = { track: 35, grass: 34, mud: 25, water: 12 };   // top speeds in metres a second
export const LIFT = 15, DROOP = -11;   // how far a wheel can go up and hang down, in the sculpture's units

// D.axle: [back x, wheel radius, metres out / U, front x, radius, out]. D.links: { b, f } each { arms: [[x, y, z], ...] on the body, top: [x, y, z] of the spring, hub: how far inside the wheel the arms end }
export function makeSwing(D) {
  const [xb, rb, zb, xf, rf, zf] = D.axle, pieces = [], P = [], N = [], C = [], E = [], I = [];
  const add = (geo, col, zone, me, ro, of) => { const p = geo.attributes.position, n = geo.attributes.normal, x = geo.index.array, from = P.length / 3; for (let i = 0; i < p.count; i++) { P.push(0, 0, 0); N.push(0, 1, 0); C.push(...col.map(v => Math.round(255 * Math.sqrt(v))), 235); E.push(ro * 255, me * 255, zone, 0); } for (const i of x) I.push(i + from); pieces.push({ p: p.array.slice(), n: n.array.slice(), c: p.count, from, of }); geo.dispose(); };
  const bar = (r0, r1, k) => { const g = new T.CylinderGeometry(r1, r0, 1, k || 10, 1); g.translate(0, 0.5, 0); return g; };
  const coil = () => { const n = 84, m = 6, turns = 7, R = 4.5, w = 1.15, p = [], q = [], id = []; for (let i = 0; i <= n; i++) { const a = i / n * turns * 6.2832; for (let j = 0; j <= m; j++) { const b = j / m * 6.2832, c = Math.cos(b), s = Math.sin(b); p.push(Math.cos(a) * (R + w * c), 0.14 + 0.66 * i / n + w * s / 34, Math.sin(a) * (R + w * c)); q.push(Math.cos(a) * c, s, Math.sin(a) * c); if (i < n && j < m) { const o = i * (m + 1) + j; id.push(o, o + m + 1, o + 1, o + 1, o + m + 1, o + m + 2); } } } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(q, 3)); g.setIndex(id); return g; };
  const cap = (y0, y1, r) => { const g = new T.CylinderGeometry(r, r, y1 - y0, 14, 1); g.translate(0, (y0 + y1) / 2, 0); return g; };
  const STEEL = [0.05, 0.052, 0.058], CHROME = [0.78, 0.8, 0.83], SPRING = [0.82, 0.3, 0.02];
  for (const [k, x, r, z] of [["b", xb, rb, zb], ["f", xf, rf, zf]]) for (const s of [-1, 1]) {
    const L = D.links[k], id = (k === "b" ? 0 : 2) + (s > 0 ? 1 : 0), hub = V(x, r, s * (z - L.hub));
    for (const [ax, ay, az, hy] of L.arms) add(bar(2.5, 2.1), STEEL, 3, 0.35, 0.36, { id, a: V(ax, ay, s * az), b: hub.clone().add(V(0, hy || 0, 0)) });
    add(bar(3.4, 3.4, 14), STEEL, 3, 0.35, 0.4, { id, a: hub.clone().add(V(0, -9, 0)), b: hub.clone().add(V(0, 11, 0)), rides: 1 });   // the upright the wheel turns on
    add(bar(2, 2), CHROME, 0, 1, 0.2, { id, a: V(x < 0 ? x + 20 : x - 16, r + 2, s * 12), b: hub });   // the axle that drives it
    const top = V(L.top[0], L.top[1], s * L.top[2]), foot = V(...L.arms[0].slice(0, 2), s * L.arms[0][2]).lerp(hub, 0.72);
    for (const [g, c, zone, me, ro] of [[coil(), SPRING, 4, 0.1, 0.35], [bar(1.9, 1.9), CHROME, 0, 1, 0.15], [cap(0.5, 0.97, 2.9), STEEL, 0, 0.5, 0.35], [cap(0.1, 0.14, 5.9), STEEL, 0, 0.5, 0.4], [cap(0.8, 0.85, 5.9), STEEL, 0, 0.5, 0.4]]) add(g, c, zone, me, ro, { id, a: foot, b: top, foot: 1 });
  }
  const geo = new T.BufferGeometry(), pos = new T.BufferAttribute(new Float32Array(P), 3), nor = new T.BufferAttribute(new Float32Array(N), 3); pos.setUsage(T.DynamicDrawUsage); nor.setUsage(T.DynamicDrawUsage); geo.setAttribute("position", pos); geo.setAttribute("normal", nor); geo.setAttribute("aC", new T.BufferAttribute(new Uint8Array(C), 4, true)); geo.setAttribute("aE", new T.BufferAttribute(new Uint8Array(E), 4, true)); geo.setIndex(new T.BufferAttribute(new Uint16Array(I), 1));
  const a = V(), b = V(), d = V(), q = new T.Quaternion(), UP = V(0, 1, 0), v = V(); let was = "";
  // w: how far each wheel is up, body: how far the body itself moved, in the same units. Order: back left, back right, front left, front right
  const move = (w, body) => {
    const key = w.map(x => x.toFixed(1)).join() + body.toFixed(1); if (key === was) return; was = key; const A = pos.array, B = nor.array;
    for (const k of pieces) { const o = k.of, up = w[o.id]; a.copy(o.a); b.copy(o.b); if (o.rides) { a.y += up; b.y += up; } else if (o.foot) { a.y += body * 0.28 + up * 0.72; b.y += body; } else { a.y += body; b.y += up; } d.copy(b).sub(a); const l = d.length() || 1; q.setFromUnitVectors(UP, d.divideScalar(l)); for (let i = 0, j = k.from * 3; i < k.c * 3; i += 3, j += 3) { v.set(k.p[i], k.p[i + 1] * l, k.p[i + 2]).applyQuaternion(q).add(a).toArray(A, j); v.set(k.n[i], k.n[i + 1], k.n[i + 2]).applyQuaternion(q).toArray(B, j); } }
    pos.needsUpdate = nor.needsUpdate = true;
  };
  move([0, 0, 0, 0], 0); return { geo, move };
}

// every wheel looks for the ground under it. b: the ride, height(x, z), body: how far the body sank. Gives the four heights, smoothed
export function follow(D, b, height, now, dt) {
  const [xb, , zb, xf, , zf] = D.axle, c = Math.cos(b.a), s = Math.sin(b.a), tp = Math.tan(clamp(b.pitch, -1.2, 1.2)), tl = Math.tan(clamp(b.lean, -1, 1)), k = 1 - Math.exp(-(b.ground ? 30 : 9) * Math.min(0.05, dt)), nose = b.wheelie > 0.08;
  [[xb, -zb], [xb, zb], [xf, -zf], [xf, zf]].forEach(([x, z], i) => { let to = DROOP; if (b.ground && !(nose && i > 1)) { const X = x * U, Z = z * U; to = clamp((height(b.x + c * X - s * Z, b.z + s * X + c * Z) - (b.y + X * tp - Z * tl)) / U, DROOP, LIFT); } now[i] += (to - now[i]) * k; });
  return now;
}
