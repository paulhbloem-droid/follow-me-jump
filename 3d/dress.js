// What heroes wear in the 3D games: the hats, glasses, extras, belts and shoes of the dress up room (index.html, object dress), as 3D shapes from 3d/dress/<name>.bin
// (sculpted in tools/dress/items.glsl, made with: node tools/cruise3d/mesh.js dress). Who wears what, which colours, and where things sit on a dino's head come from window.fmjDress.
// const wear = await outfit(hero, W) loads what is needed; makeRider(id, M, body, { skin, flipZ, wear }) puts it on. Without the files (no internet the first time) the hero simply goes without.
import * as T from "./three.js";
import { flipZ, load } from "./bikes.js";
import { kitParts, kitShapes, vest } from "./kit.js";
const Q = Math.PI / 2, files = {}, get = n => files[n] || (files[n] = load("dress/" + n + ".bin").catch(e => { delete files[n]; console.warn("dress", n, e.message); return null; }));
const game = () => window.fmjDress, HIDE = { cap: 1, beanie: 1, cowboy: 1, tophat: 1, wizard: 1, swimcap: 1, helmet: 1 };   // hats that hair has to be under
export const mine = h => game() ? game().of(h) : {};
export async function outfit(h, W) {   // W: { hat: [name, colour], ... }, or the text a friend's phone sent
  if (!game()) return null; W = typeof W === "string" ? game().parse(h, W) : W ? game().tidy(h, W, true) : {}; const list = Object.keys(W).filter(s => s !== "kit").map(s => W[s]).filter(([n]) => n !== "cape"); if (!Object.keys(W).length) return null;
  const G = {}, kit = W.kit ? await kitShapes(h, W) : null; if (W.kit && !kit && !(game().AT[h] && W.kit[0] !== "own")) delete W.kit; await Promise.all([...list.map(async ([n]) => { G[n] = await get(n); }), (W.hat || W.kit) && (h === "fireman" || h === "officer") ? get(h).then(g => { G.bare = g; }) : null]); for (const s in W) if (s !== "kit" && W[s][0] !== "cape" && !G[W[s][0]]) delete W[s]; return { W, G, kit };
}
const LC = new T.Color();
export function dye(g, hex) {   // the same shape with its painted places in this colour
  const f = new T.BufferGeometry(); for (const k of ["position", "normal", "aE"]) f.setAttribute(k, g.attributes[k]); f.setIndex(g.index); const c = g.attributes.aC.array.slice(), e = g.attributes.aE.array, k = [(LC.set(hex), LC.r), LC.g, LC.b].map(Math.sqrt); for (let i = 0; i < c.length; i += 4) if (e[i + 2] === 1) for (let j = 0; j < 3; j++) c[i + j] = Math.round(c[i + j] * k[j]); f.setAttribute("aC", new T.BufferAttribute(c, 4, true)); return f;
}
const moved = (g, m) => { const f = g.clone(); f.applyMatrix4(m); return f; }, mat = (x, y, z, rx, ry, rz, s) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0, "ZYX")), new T.Vector3().setScalar(s || 1));
function under(g, [x, y, z]) {   // hair pressed flat under a hat that sits at x, y with size z
  const f = g.clone(), P = f.attributes.position.array; for (let i = 0; i < P.length; i += 3) { const a = (P[i] - x) / z, b = (P[i + 1] - y) / z, c = P[i + 2] / z; if (b < 4.6 + 0.08 * c) continue; const u = a / 7.9, v = (b - 4.2) / 8, w = (c + 1.3) / 9.2, k = Math.hypot(u, v, w); if (k > 1) { P[i] = x + a / k * z; P[i + 1] = y + (4.2 + (b - 4.2) / k) * z; P[i + 2] = (-1.3 + (c + 1.3) / k) * z; } } return f;
}
// the hero's own parts, changed by what they wear (shoes, boots, hair under a hat), before the hero is put together
export function dressParts(id, M, wear, join, beast) {
  if (!wear) return M; const { W, G, kit } = wear, I = new T.Matrix4(); if (kit && !beast) M = kitParts(id, M, W, kit); const N = Object.assign({}, M);
  if (W.shoes) { const g = G[W.shoes[0]], c = W.shoes[1], k = beast ? game().AT[id].foot : id === "sprocket" ? 1.12 : 1; N.foot = moved(dye(g.foot, c), beast ? mat(id === "dino" ? 1.5 : 0.5, id === "dino" ? 0.6 : -0.4, 0, 0, 0, 0, k) : mat(0, 0, 0, 0, 0, 0, k)); N.claw = null; if (g.shaft && !beast && id !== "azure") N.shin = join([[M.shin, I], [dye(g.shaft, c), mat(0, 0, 0, 0, 0, 0, k)]]); }
  if (G.bare) N.head = G.bare.head; if (W.hat && !beast) { if (HIDE[W.hat[0]] && id !== "kit" && id !== "owlivia") N.head = under(N.head, seat(id)); }
  return N;
}
const seat = id => { const f = (game().FIT || {})[id] || [0, 0, 1]; return [f[0], -f[1], f[2]]; };
// the things themselves, each hung on the part of the body it belongs to. at: { head, chest, hips } meshes
export function dressOn(R, wear, mesh, at) {
  if (!wear) return; const { W, G } = wear, id = R.id, put = (g, c, p, m) => { const o = mesh(dye(g, c), p); if (m) { m.decompose(o.position, o.quaternion, o.scale); } return o; };
  if (W.hat) { const [x, y, z] = seat(id); put(G[W.hat[0]].hat, W.hat[1], at.head, mat(x, y, 0, 0, 0, 0, z)); }
  if (W.glass) { const g = G[W.glass[0]]; put(g[id] || g.person, W.glass[1], at.head); }
  if (W.belt) { const o = put(G[W.belt[0]].belt, W.belt[1], at.hips), k = id === "azure" || id === "fireman" || id === "sprocket" ? 1.1 : id.startsWith("nia") ? 0.94 : 1; o.scale.set(k, 1, k); }
  const e = W.extra; if (e && e[0] !== "cape") { const g = G[e[0]]; put(g.bow || g.medal || g.scarf || g.pack, e[1], at.chest); if (g.scarf) { LC.set(e[1]); R.scarf = [LC.clone().multiplyScalar(0.55).getHex(), LC.getHex()]; } }
}
// dinos: bod is the body (hips at 0), off how far its shape was moved down
export function dressBeast(R, wear, mesh, at) {
  if (!wear) return; const { W, G } = wear, id = R.id, A = game().AT[id], put = (g, c, p, m) => { const o = mesh(dye(g, c), p); m.decompose(o.position, o.quaternion, o.scale); return o; }, S = at.skull.attributes.position.array, B = at.body.attributes.position.array;
  if (W.kit) { const B = at.def; vest(id, W, at.body, mesh, at.bodyMesh, B.arm[0] + (id === "dino" ? 0 : 0), B.at[0]); }
  if (W.hat) { const [x, y, r, z] = A.hat; put(G[W.hat[0]].hat, W.hat[1], at.head, mat(x, -y, 0, 0, 0, -r).multiply(mat(0, 0, 0, 0, Q, 0, z)).multiply(mat(0, -4.4, 1.2))); }
  if (W.glass) { const [x, y, z] = A.eye; let w = 0; for (let i = 0; i < S.length; i += 3) if (Math.hypot(S[i] - x, S[i + 1] + y) < 3) w = Math.max(w, Math.abs(S[i + 2])); for (const s of [1, -1]) { const o = mesh(s > 0 ? dye(G[W.glass[0]].side, W.glass[1]) : flipZ(dye(G[W.glass[0]].side, W.glass[1])), at.head); o.position.set(x, -y, s * (w + 0.5)); o.scale.setScalar(z); } }
  const dx = id === "ptero" ? -2 : 0, slab = (x0, d) => { let lo = 1e9, hi = -1e9, w = 0; for (let i = 0; i < B.length; i += 3) if (Math.abs(B[i] - x0) < d && Math.abs(B[i + 2]) > 2.5) { lo = Math.min(lo, B[i + 1]); hi = Math.max(hi, B[i + 1]); w = Math.max(w, Math.abs(B[i + 2])); } return [lo, hi, w]; };
  if (W.belt) { const x = A.belt[0] + dx, [lo, hi, w] = slab(x, 3), o = put(G[W.belt[0]].belt, W.belt[1], at.bodyMesh, mat(x, (lo + hi) / 2, 0, 0, 0, Q).multiply(mat(0, -2.4, 0))), k = (hi - lo) / 2 / 10; o.scale.set(k, Math.min(1.25, k), w / 8.5); o.position.x = x + 2.4 * o.scale.y; }
  const e = W.extra; if (e) { const g = G[e[0]]; if (g.pack) { if (A.back) { const x = A.back[0] + 9 + dx, [, hi] = slab(x, 3), z = A.back[3] * 0.85; put(g.pack, e[1], at.bodyMesh, new T.Matrix4().makeBasis(new T.Vector3(0, 0, -z), new T.Vector3(z, 0, 0), new T.Vector3(0, -z, 0)).setPosition(x - 21 * z, hi - 8.2 * z, 0)); } } else {   // round the neck, as wide as the neck is there; what hangs from it hangs down
    const N = at.neck, c = N ? [5, 0, 0] : [47, 87, 0.8], P = (N ? N.geometry : at.body).attributes.position.array, ux = Math.cos(c[2]), uy = Math.sin(c[2]); let lo = 1e9, hi = -1e9, w = 0; for (let i = 0; i < P.length; i += 3) { const a = P[i] - c[0], b = P[i + 1] - c[1], n = b * ux - a * uy; if (Math.abs(a * ux + b * uy) < 3 && Math.abs(n) < 15 && Math.abs(P[i + 2]) > 1) { lo = Math.min(lo, n); hi = Math.max(hi, n); w = Math.max(w, Math.abs(P[i + 2])); } }
    const m = (lo + hi) / 2, q = g.bow ? 5.3 : 4.5, kx = w / q, kz = (hi - lo) / 2 / q, ky = Math.min(kx, kz), tilt = g.medal ? 0.55 : g.scarf ? 0.25 : 0; const o = put(g.bow || g.medal || g.scarf, e[1], N || at.bodyMesh, new T.Matrix4()); o.quaternion.setFromRotationMatrix(new T.Matrix4().makeRotationZ(c[2] + tilt).multiply(new T.Matrix4().makeBasis(new T.Vector3(0, 0, -1), new T.Vector3(1, 0, 0), new T.Vector3(0, -1, 0)))); o.scale.set(kx, ky, kz); o.position.set(c[0] - uy * m, c[1] + ux * m, 0).addScaledVector(new T.Vector3(Math.cos(c[2] + tilt), Math.sin(c[2] + tilt), 0), -37 * ky);
  } }
}
