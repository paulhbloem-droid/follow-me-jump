// The GPS map of Gulf Harbour: the round map in the corner with the name of the street you are on, and what gps.js needs to know about this place.
// The picture is the real aerial photo with the water drawn over it; closer in, a sharper one is taken of the 3D place itself. On land the way follows the streets, in a boat it follows the water (S.sea tells which, and may change on the way).
import * as T from "./three.js";
import * as Gps from "./gps.js";
import { CSS } from "./city.js";
import { guide } from "./taxi.js";
import { M } from "./gulf.js";
import { height, HALF } from "./world.js";
import { seaNet } from "./gulfnet.js";
import { land, sea as wetPlaces } from "./gulfplaces.js";
const hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t;

function picture(small) {   // the aerial photo, with sea, jetties and boats on it
  const n = small ? 1536 : 2048, k = n / HALF / 2, G = Math.round(Math.sqrt(M.c.length)), R = Math.round(Math.sqrt(M.h.length)), c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(M.img, 0, 0, n, n);
  const w = document.createElement("canvas"); w.width = w.height = G; const q = w.getContext("2d"), D = q.createImageData(G, G), d = D.data; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const o = j * G + i, h = (M.h[j * R + i] + M.h[j * R + i + 1] + M.h[j * R + R + i] + M.h[j * R + R + i + 1]) / 4; if (M.c[o] !== 2 || h > 0.25) continue; const u = clamp(-h / 3.2, 0, 1); d[o * 4] = mix(92, 22, u); d[o * 4 + 1] = mix(152, 104, u); d[o * 4 + 2] = mix(150, 128, u); d[o * 4 + 3] = 255 * clamp(0.62 + (0.1 - h) * 0.9, 0, 1); }
  q.putImageData(D, 0, 0); g.drawImage(w, 0, 0, n, n); w.width = w.height = 1; g.setTransform(k, 0, 0, k, n / 2, n / 2); g.lineCap = "butt"; for (const [dx, col] of [[0.7, "rgba(8,24,32,.45)"], [0, "#c3b9a6"]]) { g.strokeStyle = col; for (const p of M.piers) { g.lineWidth = Math.max(p.w * 2, 1); g.beginPath(); g.moveTo(p.a[0] + dx, p.a[1] + dx); g.lineTo(p.b[0] + dx, p.b[1] + dx); g.stroke(); } }
  for (const b of M.boats) { g.save(); g.translate(b.x, b.z); g.rotate(b.a); const l = b.l / 2, v = b.w / 2, hull = () => { g.beginPath(); g.moveTo(-l, -v * 0.85); g.lineTo(l * 0.25, -v); g.quadraticCurveTo(l * 0.75, -v * 0.6, l, 0); g.quadraticCurveTo(l * 0.75, v * 0.6, l * 0.25, v); g.lineTo(-l, v * 0.85); g.closePath(); g.fill(); }; g.translate(0.5, 0.5); g.fillStyle = "rgba(8,24,32,.4)"; hull(); g.translate(-0.5, -0.5); g.fillStyle = "#f3f5f6"; hull(); g.fillStyle = b.sail ? "#b8bfc4" : "#5d7180"; g.fillRect(-l * 0.35, -v * 0.45, l * 0.65, v * 0.9); g.restore(); }
  g.setTransform(1, 0, 0, 1, 0, 0); return c;
}

// a sharp picture of the 3D place from above, for close by. tile: metres in one go
export function camera(S, tile = 160) {
  return function shoot(g, x0, z0, w, h, ppm) {
    const ren = S.ren, scene = S.scene, fog = scene.fog, f = [fog.near, fog.far], water = S.sea || S.coast, keep = new Set([S.things, S.trees, S.ground, water]), seen = scene.children.map(q => [q, q.visible]), nx = Math.ceil(w / tile), nz = Math.ceil(h / tile), pw = Math.ceil(w * ppm / nx), ph = Math.ceil(h * ppm / nz), tw = pw / ppm, th = ph / ppm, up = new T.OrthographicCamera(-tw / 2, tw / 2, th / 2, -th / 2, 1, 600), far = S.trees.far && S.trees.far.mesh, on = far && far.visible; up.up.set(0, 0, -1);
    try { for (const [q] of seen) if (!q.isLight && !keep.has(q)) q.visible = false; fog.near = 5000; fog.far = 6000; if (far) far.visible = false; ren.setPixelRatio(1); ren.setSize(pw, ph, false);
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + (i + 0.5) * tw, z = z0 + (j + 0.5) * th; up.position.set(x, 80, z); up.lookAt(x, 0, z); up.updateMatrixWorld(); S.trees.update(up, S.t, hyp(tw, th) / 2 + 5); S.ground.update(up); if (water) { up.position.y = 1500; water.update(up, x, z); } /* seen from high up, or the sun shines back in every square of the sea */ up.position.y = 300; up.updateMatrixWorld(); ren.render(scene, up); g.drawImage(ren.domElement, i * pw, j * ph); }
    } finally { fog.near = f[0]; fog.far = f[1]; if (far) far.visible = on; for (const [q, v] of seen) q.visible = v; S.size(); }
  };
}
// the round map in the corner: the ground round the rider, the way to go, and the rider in the middle
export function corner(S, gps, cv, fill, zoom = 0.95) {
  const x = cv.getContext("2d"), pic = gps.picture, k = pic.width / HALF / 2, Z = zoom; 
  return function mini() {
    const b = S.b, R = 160 / Z, sx = (b.x + HALF - R) * k, sz = (b.z + HALF - R) * k; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = fill; x.fillRect(0, 0, 300, 300); x.translate(150, 150); x.rotate(-S.ca - Math.PI / 2); x.scale(Z, Z); { const x0 = Math.max(0, sx), z0 = Math.max(0, sz), x1 = Math.min(pic.width, sx + 2 * R * k), z1 = Math.min(pic.width, sz + 2 * R * k); if (x1 > x0 && z1 > z0) x.drawImage(pic, x0, z0, x1 - x0, z1 - z0, (x0 - sx) / k - R, (z0 - sz) / k - R, (x1 - x0) / k, (z1 - z0) / k); }
    if (gps.way) { Gps.trail(x, gps.way.L.map(q => [q[0] - b.x, q[1] - b.z]), 8, "#fff", "#2f8bff"); let [u, v] = gps.end; u -= b.x; v -= b.z; const l = hyp(u, v), r = 140; if (l > r) { u *= r / l; v *= r / l; } x.fillStyle = "#2f8bff"; x.strokeStyle = "#fff"; x.lineWidth = 3.5; x.beginPath(); x.arc(u, v, 10, 0, 7); x.fill(); x.stroke(); }
    x.rotate(b.a); x.scale(1.45, 1.45); x.fillStyle = "#fff"; x.strokeStyle = "#15171b"; x.lineWidth = 2; x.beginPath(); x.moveTo(12, 0); x.lineTo(-8, 8); x.lineTo(-4, 0); x.lineTo(-8, -8); x.closePath(); x.fill(); x.stroke();
  };
}

export function open(S, small) {
  const el = S.o.el; if (!document.getElementById("c3cityCss")) { const s = document.createElement("style"); s.id = "c3cityCss"; s.textContent = CSS; document.head.appendChild(s); } if (!document.getElementById("c3gulfCss")) { const s = document.createElement("style"); s.id = "c3gulfCss"; s.textContent = OWN; document.head.appendChild(s); }
  const net = S.things.signs.net; let sea = null; const water = () => sea || (sea = seaNet(M, { height, HALF })), group = new T.Group(); S.scene.add(group); const lead = guide(S, group);

  // ----- for gps.js: places, the way there, names on the map -----
  const dry = land(M, HALF).map(q => Object.assign({ icon: "", big: true, stops: [] }, q)), wet = wetPlaces(M, HALF).map(q => Object.assign({ icon: "", big: true, stops: [] }, q)), roads = new Map(); for (const r of M.roads) if (r.name && r.kind < 3) { let l = 0; for (let i = 1; i < r.pts.length; i++) l += hyp(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]); const o = roads.get(r.name); if (!o || l > o.l) roads.set(r.name, { l, r }); }
  const lanes = [...roads].map(([name, { l, r }]) => { const [x, z] = net.step(r.pts, 0, 1, l / 2); return { what: "street", name, icon: "", x, z, stops: [] }; }).sort((a, b) => a.name < b.name ? -1 : 1);
  function find(q, hx, hz) {   // q.w: what was worked out for the streets (0) and for the water (1)
    const b = S.b, on = S.sea ? 1 : 0, W = q.w || (q.w = []); if (!W[on]) { const g = on ? water().near(q.x, q.z) : net.near(q.x, q.z, q.what !== "spot"); W[on] = { g, F: on ? sea.field(g) : net.field(g) }; } const { g, F } = W[on]; q.stop = { x: g.x, z: g.z }; q.fin = [g.x, g.z]; const d = hyp(g.x - b.x, g.z - b.z), w = on ? sea.way(F, b.x, b.z) : net.way(F, b.x, b.z, hx, hz, q.roads); if (!on && w) q.roads = new Set(w.R.slice(0, 14).filter(Boolean).map(e => e.r)); return w || { P: [[b.x, b.z], q.fin], L: [[b.x, b.z], q.fin], len: d };
  }
  const tap = (x, z) => { if (S.sea) return { what: "spot", name: "This spot", icon: "📍", x, z, stops: [] }; const n = net.near(x, z), named = n.e.r.name || (() => { const o = net.near(n.x, n.z, true, true); return o && o.d < 45 ? "Near " + o.e.r.name : "This spot"; })(); return { what: "spot", name: named, icon: "📍", x: n.x, z: n.z, stops: [] }; };
  const lines = [...new Set(M.roads.filter(r => r.name && r.kind < 3))].map(r => { let l = 0; for (let i = 1; i < r.pts.length; i++) l += hyp(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]); return { r, l }; }).sort((a, b) => b.l - a.l);
  function names({ X, Z, V, hits, word, measure }) {   // along the street, where it is straight and long enough for the word
    const px = clamp(V.s * 5, 10, 14), put = [], wide = {}; for (const { r, l } of lines) { const w = wide[r.name] || (wide[r.name] = measure(r.name, px)); if (l * V.s < w * 0.9) continue; const n = Math.max(1, Math.floor(l * V.s / 420)); for (let i = 0; i < n; i++) { let best = null; for (const o of [0, -0.12, 0.12, -0.25, 0.25]) { const s = l * ((i + 0.5 + o) / n), h = w / 2 / V.s, p = net.step(r.pts, 0, 1, Math.max(0, s - h)), q = net.step(r.pts, 0, 1, Math.min(l, s + h)), m = net.step(r.pts, 0, 1, s), a = X((p[0] + q[0] + m[0] * 2) / 4), b = Z((p[1] + q[1] + m[1] * 2) / 4), chord = hyp(q[0] - p[0], q[1] - p[1]) * V.s; if (a < -40 || b < -40 || a > V.w + 40 || b > V.h + 40 || chord < w * 0.8) continue; let t = Math.atan2(q[1] - p[1], q[0] - p[0]); if (t > Math.PI / 2) t -= Math.PI; if (t < -Math.PI / 2) t += Math.PI; const c = Math.cos(t), d = Math.sin(t); let bad = put.some(k => k.t === r.name && hyp(k.a - a, k.b - b) < 260); for (let e = -2; e < 3 && !bad; e++) { const u = a + c * w * e / 4, v = b + d * w * e / 4; bad = hits.some(k => hyp(k.a - u, k.c - v) < 21 || V.s > 2 && Math.abs(k.a - u) < 55 && Math.abs(k.c + 22 - v) < 13) || put.some(k => k.dots.some(j => hyp(j[0] - u, j[1] - v) < px * 1.3)); } if (!bad) { best = { a, b, t, c, d }; break; } } if (best) { const { a, b, t, c, d } = best; word(r.name, a, b, px, Math.abs(t) < 1e-3 ? 0 : t); put.push({ t: r.name, a, b, dots: [-2, -1, 0, 1, 2].map(e => [a + c * w * e / 4, b + d * w * e / 4]) }); } } }
  }
  const shoot = camera(S);

  // ----- the round map -----
  const box = document.createElement("div"), btn = document.createElement("button"), cv = document.createElement("canvas"), road = document.createElement("span"); box.className = "c3city"; btn.type = "button"; btn.className = "c3mini"; btn.setAttribute("aria-label", "Open the map"); cv.width = cv.height = 300; cv.setAttribute("aria-hidden", "true"); btn.append(cv); road.className = "c3road"; road.hidden = true; box.append(btn, road); el.append(box); el.classList.add("cityon");
  const geo = { half: HALF - 5, area: HALF, label: "Map of Gulf Harbour", places: () => S.sea ? wet : dry, streets: () => S.sea ? [] : lanes, find, tap, picture, names, near: () => S.sea ? 14 : 9 }, gps = S.gps = Gps.open({ S, chase: { on: false, stop: false }, taxi: { wait: [], job: null, way: null, flag: lead.flag, lead: lead.lead }, law: null, shoot, small, map: btn, geo }); gps.photo();
  const mini = corner(S, gps, cv, "#3f7180"); let wait = 0, ask = 0;
  return { tick(dt) { gps.tick(dt); if (!gps.on && S.arrows.visible) S.arrows.show(false, S.t, dt, S.cam); if ((wait -= dt) < 0) { wait = 0.08; mini(); } if ((ask -= dt) < 0) { ask = 0.35; let t = ""; if (!S.sea) { const n = net.near(S.b.x, S.b.z, true, true); if (n && n.d < n.e.r.w / 2 + 5) t = n.e.r.name; } if (road.textContent !== t) { road.textContent = t; road.hidden = !t; } } }, net, water, shoot,
    end() { gps.stop(); lead.end(); box.remove(); el.classList.remove("cityon"); S.gps = null; } };
}
const OWN = `#c3d .c3road { max-width: 170px; box-sizing: border-box; padding: 2px 9px; border-radius: 6px; border: 1.5px solid #f4f6f4; background: #174a8c; color: #fff; font: 700 12px/1.3 -apple-system, Roboto, Arial, sans-serif; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
@media (max-height: 480px) { #c3d .c3road { font-size: 11px; padding: 1px 7px; } }
@media (min-width: 700px) and (min-height: 600px) { #c3d .c3road { font-size: 15px; max-width: 230px; padding: 3px 12px; } }`;
