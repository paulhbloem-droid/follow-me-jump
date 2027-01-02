// Taxi jobs in the city of the 3D drive (city.js): people wave at the kerb, hop on, tell you where to go and pay when you get there.
// open(K) gets the tools of the city: S, C (the plan), folk, hud el and helpers. Gives { tick, route, marks, end }.
import * as T from "./three.js";
import { height, PL } from "./world.js";

export const NAME = "Jump Taxi";
export const FARE = { low: 12, high: 24, quick: 8, smooth: 8, bump: 2, stop: 4 };   // coins: the fare goes by distance, then a tip for being quick and one for a smooth ride. Agreed with the garage: about 40 coins a minute
const hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, ease = (r, dt) => 1 - Math.exp(-r * dt), RING = 4.6;
export const WORDS = { BAKERY: ["the bakery", "🥐"], "TOY BOX": ["the toy shop", "🧸"], PIZZA: ["the pizza shop", "🍕"], BOOKS: ["the book shop", "📚"], "PET SHOP": ["the pet shop", "🐶"], BIKES: ["the bike shop", "🚲"], "ICE CREAM": ["the ice cream shop", "🍦"], FLOWERS: ["the flower shop", "💐"], park: ["the park", "🌳"], lot: ["the car park", "🅿️"], plaza: ["the fountain", "⛲"], CAFE: ["the café", "☕"], SWEETS: ["the sweet shop", "🍬"], MUSIC: ["the music shop", "🎸"], GAMES: ["the games shop", "🎲"], SUSHI: ["the sushi bar", "🍣"], SHOES: ["the shoe shop", "👟"], ART: ["the art shop", "🎨"], FRUIT: ["the fruit shop", "🍎"], fair: ["the funfair", "🎡"], market: ["the market", "🕰️"], site: ["the building site", "🏗️"], skate: ["the skate park", "🛹"] };

// ----- what leads the way: the marks on the road and the gold arrows. The taxi, the police and the map (gps.js, also in Gulf Harbour) all use it. N remembers when to show the arrows: at the start, before a bend, when you go the wrong way or get nowhere
export function guide(S, group) {
  const top = (x, z) => PL.map ? Math.max(height(x, z), 0.2) : height(x, z);   // in Gulf Harbour the marks float on the water
  function along(r, s) { const P = r.P; for (let n = 1; n < P.length; n++) { const dx = P[n][0] - P[n - 1][0], dz = P[n][1] - P[n - 1][1], l = hyp(dx, dz); if (l < 0.01) continue; if (s <= l || n === P.length - 1) { const u = Math.min(1, s / l), k = n === 1 ? 0 : r.off == null ? 2.6 : r.off; return [P[n - 1][0] + dx * u + dz / l * k, P[n - 1][1] + dz * u - dx / l * k, dx / l, dz / l]; } s -= l; } return [P[0][0], P[0][1], 1, 0]; }
  function turnIn(r) { if (r.turn) return r.turn.s; const P = r.P; let s = 0; for (let n = 1; n < P.length - 1; n++) { const ax = P[n][0] - P[n - 1][0], az = P[n][1] - P[n - 1][1], bx = P[n + 1][0] - P[n][0], bz = P[n + 1][1] - P[n][1], a = hyp(ax, az), b = hyp(bx, bz); s += a; if (a > 1 && b > 6 && (ax * bx + az * bz) / a / b < 0.6) return s; } return 1e9; }   // metres to the next bend
  const cv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; }, tx = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }, flat = (map, o) => new T.MeshBasicMaterial(Object.assign({ map, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }, o));
  const ringOf = (col, rgb) => { const [c, g] = cv(256, 256); g.translate(128, 128); g.lineWidth = 20; g.strokeStyle = "#23304a"; g.beginPath(); g.arc(0, 0, 112, 0, 7); g.stroke(); g.lineWidth = 12; g.strokeStyle = col; g.beginPath(); g.arc(0, 0, 112, 0, 7); g.stroke(); const q = g.createRadialGradient(0, 0, 20, 0, 0, 106); q.addColorStop(0, "rgba(" + rgb + ",.08)"); q.addColorStop(1, "rgba(" + rgb + ",.42)"); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 104, 0, 7); g.fill(); return tx(c); };
  const beamOf = rgb => { const [c, g] = cv(4, 128), l = g.createLinearGradient(0, 0, 0, 128); l.addColorStop(0, "rgba(" + rgb + ",0)"); l.addColorStop(1, "rgba(" + rgb + ",.34)"); g.fillStyle = l; g.fillRect(0, 0, 4, 128); return tx(c); };
  const downOf = cols => { const [c, g] = cv(128, 128), l = g.createLinearGradient(0, 8, 0, 120); l.addColorStop(0, cols[0]); l.addColorStop(0.45, cols[1]); l.addColorStop(1, cols[2]); g.translate(128, 0); g.rotate(Math.PI / 2); g.beginPath(); [[26, 12], [66, 12], [108, 64], [66, 116], [26, 116], [66, 64]].forEach((q, i) => g[i ? "lineTo" : "moveTo"](...q)); g.closePath(); g.lineJoin = "round"; g.lineWidth = 15; g.strokeStyle = "#23304a"; g.stroke(); g.fillStyle = l; g.fill(); return tx(c); };
  const disc = new T.PlaneGeometry(RING * 2, RING * 2), tube = new T.CylinderGeometry(RING * 0.93, RING * 0.93, 3.2, 28, 1, true), card = new T.PlaneGeometry(1, 1); disc.rotateX(-Math.PI / 2);
  function mark(m, q, sign, x, z) { m.g.visible = !!q; if (!q) return; m.g.position.set(q.x, top(q.x, q.z), q.z); const k = 1 + 0.05 * Math.sin(S.t * 4); m.a.scale.set(k, 1, k); m.c.material = sign || m.down; const y = sign ? 2.75 : 3.6 + 0.35 * Math.sin(S.t * 4.5), d = hyp(S.cam.position.x - x, S.cam.position.z - z), s = clamp(d / 16, 1, 3.4); m.c.position.set(x - q.x, y + s * 0.3, z - q.z); m.c.scale.set(sign ? 1.5 * s : 1.5 * s, sign ? 0.75 * s : 1.5 * s, 1); m.c.quaternion.copy(S.cam.quaternion); }
  // the place you chose on the map (gps.js): the same marker in blue. bare: only the arrow, for on top of a jump
  let gps = null; const far = { polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -60 }; function flag(q, bare) { if (!gps) { if (!q) return; const g = new T.Group(), r = flat(ringOf("#2f8bff", "47,139,255"), far), l = flat(beamOf("90,170,255")), d = flat(downOf(["#d6ecff", "#2f8bff", "#1257c0"])), a = new T.Mesh(disc, r), b = new T.Mesh(tube, l), c = new T.Mesh(card, d); a.position.y = 0.06; b.position.y = 1.6; b.renderOrder = 4; c.renderOrder = 5; g.add(a, b, c); group.add(g); gps = { g, a, b, c, mats: [r, l, d], down: d }; } gps.a.visible = gps.b.visible = !bare; mark(gps, q, false, q && q.x, q && q.z); if (q && bare) gps.c.position.y += 2; }
  function lead(way, N, far, dt) {
    if (S.gps && S.gps.on && N !== S.gps.N()) return; const b = S.b, v = hyp(b.vx, b.vz), g = along(way, 14), gx = g[0] - b.x, gz = g[1] - b.z, gl = hyp(gx, gz) || 1, on = v < 1 ? 0 : (b.vx * gx + b.vz * gz) / v / gl; N.wrong = on < -0.15 && v > 1.5 ? N.wrong + dt : 0; if (way.len < N.best - 3) { N.best = way.len; N.still = 0; } else N.still += dt; if (way.len > N.best + 25) N.best = way.len; if (N.wrong > 1 || N.still > 5 || (turnIn(way) < 34 && v > 0.5)) N.on = Math.max(N.on, 1.2); N.on -= dt;
    const show = N.on > 0 && far; if (show || S.arrows.visible) { const fx = Math.cos(S.ca), fz = Math.sin(S.ca), first = along(way, 7), front = ((first[0] - b.x) * fx + (first[1] - b.z) * fz) / (hyp(first[0] - b.x, first[1] - b.z) || 1), lead = 6.5 + Math.min(6, v * 0.35), e = S.arrows.visible ? ease(12, dt) : 1; S.arrows.at.forEach((p, i) => { let x, z, dx, dz, r = 0.35, y; if (front > 0.35) { [x, z, dx, dz] = along(way, lead + i * 2.6); y = top(x, z) + 2.5 + i * 0.4; } else { const s = -(first[0] - b.x) * fz + (first[1] - b.z) * fx >= 0 ? 1 : -1; dx = -fz * s; dz = fx * s; x = b.x + fx * 5 + dx * (i - 1) * 1.6; z = b.z + fz * 5 + dz * (i - 1) * 1.6; y = b.y + 1.7; r = 0; } p.x = mix(p.x, x, e); p.y = mix(p.y, y, e); p.z = mix(p.z, z, e); p.dx = mix(p.dx, dx, e); p.dz = mix(p.dz, dz, e); p.rise = mix(p.rise, r, e); }); }
    S.arrows.show(show, S.t, dt, S.cam);
  }
  return { along, turnIn, cv, tx, flat, ringOf, beamOf, downOf, disc, tube, card, mark, flag, lead, end() { for (const q of gps ? gps.mats : []) { q.map.dispose(); q.dispose(); } } };
}

export function open({ S, C, folk, newPerson, walkAt, hiddenFrom, chase, crowdOf, pm, models, net, SHOPS }) {
  const { line, nearLine, node, DIR, STEP, NL, edgeId } = net, R = Math.random, el = S.o.el, group = new T.Group(); S.scene.add(group);

  // --- places to stop: three along every side of every block, but not where a recovery truck or a ramp stands ---
  const spots = []; for (const b of C.blocks) for (let k = 0; k < 4; k++) { if (C.closed.has(k === 0 ? "h" + b.i + "," + b.j : k === 2 ? "h" + b.i + "," + (b.j + 1) : k === 1 ? "v" + (b.i + 1) + "," + b.j : "v" + b.i + "," + b.j) || C.busy.has(b.i + "," + b.j + "," + k)) continue; for (const o of [-4.7, 0, 4.7]) { const n = [[0, -1], [1, 0], [0, 1], [-1, 0]][k], x = b.x + (n[0] ? n[0] * 32 : o), z = b.z + (n[1] ? n[1] * 32 : o), what = b.kind === "houses" ? shopAt(b, n, o) : b.kind; if (what) spots.push({ b, k, o, n, x, z, what, axis: n[0] ? 1 : 0 }); } }
  function shopAt(b, n, o) {   // the name on the shop front right there (worked out the same way as the picture on the wall in city.js)
    const x = n[0] ? b.x + n[0] * 24 : b.x + o, z = n[1] ? b.z + n[1] * 24 : b.z + o, q = (C.by[b.i + "," + b.j] || []).find(q => n[0] ? Math.abs(q.x + n[0] * q.w - x) < 0.5 && Math.abs(q.z - z) < q.l - 1.5 : Math.abs(q.z + n[1] * q.l - z) < 0.5 && Math.abs(q.x - x) < q.w - 1.5); if (!q) return null;
    const h = q.x * 0.013 + q.z * 0.029 + n[0] * 0.13 + n[1] * 0.31, at = (n[0] ? z - q.z + q.l : x - q.x + q.w) + 8 * Math.floor((h - Math.floor(h)) * 16), u = (n[0] > 0 || n[1] < 0 ? -at : at) / 128; return SHOPS[Math.floor((u - Math.floor(u)) * 16) % 16][0]; }

  // --- the way there along the streets, without the closed ones ---
  const ends = q => q.axis ? [[nearLine(q.x), q.b.j], [nearLine(q.x), q.b.j + 1]] : [[q.b.i, nearLine(q.z)], [q.b.i + 1, nearLine(q.z)]];
  function route(x, z, hx, hz, q) {   // from a point, looking along hx,hz: a list of points and its length
    const li = nearLine(x), lj = nearLine(z), dx = Math.abs(x - line(li)), dz = Math.abs(z - line(lj)), ax = dx < dz ? 1 : 0, sx = ax ? line(li) : x, sz = ax ? z : line(lj), P = [[x, z]]; if (Math.min(dx, dz) > 8) P.push([sx, sz]);
    if (ax === q.axis && (ax ? li === nearLine(q.x) : lj === nearLine(q.z)) && (ax ? Math.abs(z - q.b.z) < 40 : Math.abs(x - q.b.x) < 40)) { P.push([q.x, q.z]); return done(P); }
    const from = []; if (Math.max(dx, dz) < 14) from.push([li, lj]); else if (ax) { const j = clamp(Math.floor((z - line(0)) / STEP), 0, NL - 2); from.push([li, j], [li, j + 1]); } else { const i = clamp(Math.floor((x - line(0)) / STEP), 0, NL - 2); from.push([i, lj], [i + 1, lj]); }
    let best = null; for (const [i, j] of from) for (const [a, b] of ends(q)) { const D = C.D[node(i, j) * NL * NL + node(a, b)]; if (D > 90) continue; const gx = line(i) - x, gz = line(j) - z, back = gx * hx + gz * hz < -4 ? 30 : 0, len = hyp(line(i) - sx, line(j) - sz) + D * STEP + hyp(line(a) - q.x, line(b) - q.z) + back; if (!best || len < best.len) best = { len, i, j, a, b }; } if (!best) { P.push([q.x, q.z]); return done(P); }
    let { i, j } = best; P.push([line(i), line(j)]); const goal = node(best.a, best.b); for (let n = 0; n < 40 && node(i, j) !== goal; n++) { const now = C.D[node(i, j) * NL * NL + goal]; for (let d = 0; d < 4; d++) { const a = i + DIR[d][0], b = j + DIR[d][1]; if (a < 0 || b < 0 || a >= NL || b >= NL || C.closed.has(edgeId(i, j, d)) || C.D[node(a, b) * NL * NL + goal] !== now - 1) continue; i = a; j = b; break; } P.push([line(i), line(j)]); } P.push([q.x, q.z]);
    const k = P.findIndex((o, n) => n > 0 && hyp(o[0] - line(best.i), o[1] - line(best.j)) < 0.1); if (k > 0 && Math.max(dx, dz) < 14) P.splice(1, k); return done(P);   // on a crossing: straight on to the next one, never back to its middle
  }
  function done(P) { let len = 0; for (let n = 1; n < P.length; n++) len += hyp(P[n][0] - P[n - 1][0], P[n][1] - P[n - 1][1]); return { P, len }; }

  // --- what marks the spot: a gold ring on the road, a soft light, and a taxi sign or an arrow above ---
  const G = guide(S, group), { cv, tx, flat, ringOf, beamOf, downOf, disc, tube, card, flag, lead } = G, ringTex = ringOf("#ffc526", "255,197,38"), beamTex = beamOf("255,206,66"), downTex = downOf(["#fff3b8", "#ffc526", "#e08a00"]), mark = (m, q, sign, x, z) => G.mark(m, q, sign ? ms : md, x, z);
  const signTex = (() => { const [c, g] = cv(256, 128); g.fillStyle = "#ffc526"; g.strokeStyle = "#23304a"; g.lineWidth = 12; g.beginPath(); g.roundRect(8, 8, 240, 96, 24); g.fill(); g.stroke(); g.beginPath(); g.moveTo(104, 102); g.lineTo(152, 102); g.lineTo(128, 124); g.closePath(); g.fillStyle = "#23304a"; g.fill(); g.font = "800 66px 'Baloo 2', Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TAXI!", 128, 61); return tx(c); })();
  const mr = flat(ringTex, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), mb = flat(beamTex), md = flat(downTex), ms = flat(signTex);
  const marks = [0, 1, 2].map(() => { const g = new T.Group(), a = new T.Mesh(disc, mr), b = new T.Mesh(tube, mb), c = new T.Mesh(card, ms); a.position.y = 0.05; b.position.y = 1.6; b.renderOrder = 4; c.renderOrder = 5; g.add(a, b, c); g.visible = false; group.add(g); return { g, a, b, c }; });

  // --- the passenger behind you: one figure that sits on the bike itself, so it never lags behind ---
  const seat = {}; for (const k of ["man", "woman"]) { const P = seat[k] = crowdOf(group, models[k], pm, 1, ["aA", "aB", "aD", "aF"]); P.m.visible = false; P.m.setMatrixAt(0, new T.Matrix4()); P.m.instanceMatrix.needsUpdate = true; }
  function sit(p, up) { for (const k in seat) { const P = seat[k], on = !!p && p.k === k && !S.p.car; P.m.visible = on; P.m.count = on ? 1 : 0; if (!on) continue; if (P.m.parent !== S.p.body) S.p.body.add(P.m); P.m.position.set(-56, 31, 0); P.m.scale.setScalar(0.95); P.m.rotation.z = 0.05; [p.cA, p.cB, p.cD, p.cF].forEach((c, i) => { P.at[i].array.set(c, 0); P.at[i].array[3] = [S.t * 0.6 % 1, up, 9, 0][i]; P.at[i].needsUpdate = true; }); } }

  // --- people who want a ride ---
  const wait = []; let job = null, rest = 2, rider = null, hold = 0, warned = -9, told = false, nudge = null, look = 0, way = null, seen = -9, hug = 0;
  const taken = q => wait.some(p => p.stop === q || hyp(p.stop.x - q.x, p.stop.z - q.z) < 45);
  function invite(first) { const b = S.b, L = spots.filter(q => { const d = hyp(q.x - b.x, q.z - b.z); return d > (first ? 32 : 40) && d < 135 && !taken(q) && (first || hiddenFrom(q.x, q.z, 40)); }); if (!L.length) return; const q = L[(R() * L.length) | 0], p = newPerson(); p.s = 0.95 + R() * 0.08; Object.assign(p, { o: 1.7, dir: 1, bx: q.b.x, bz: q.b.z, u: q.k + (q.n[1] < 0 || q.n[0] > 0 ? 0.5 + q.o / 51.8 : 0.5 - q.o / 51.8), stop: q, wait: true, guest: true, leap: null, cheer: 0, y: 0 }); const [x, z] = walkAt(p); Object.assign(p, { x, z, hx: x, hz: z, a: Math.atan2(q.n[1], q.n[0]) }); folk.push(p); wait.push(p); }
  function drop(p) { const n = folk.indexOf(p); if (n >= 0) folk.splice(n, 1); const w = wait.indexOf(p); if (w >= 0) wait.splice(w, 1); }
  function choose(q) { let L = spots.filter(o => { const d = Math.abs(o.x - q.x) + Math.abs(o.z - q.z); return d > 120 && d < 300 && o.what !== q.what; }); if (!L.length) L = spots.filter(o => o !== q); return L[(R() * L.length) | 0]; }
  function start(p) {
    const to = choose(p.stop), b = S.b, r = route(p.stop.x, p.stop.z, Math.cos(b.a), Math.sin(b.a), to), w = WORDS[to.what]; drop(p); for (const o of wait.slice()) if (o !== p) { o.wait = false; o.guest = "gone"; wait.splice(wait.indexOf(o), 1); }   // the others walk on
    job = { p, to, fare: Math.round(clamp(6 + r.len / 18, FARE.low, FARE.high)), par: 7 + r.len / 11, t: 0, smooth: FARE.smooth, hop: 0, x: p.x, z: p.z }; nudge = { on: 4.5, wrong: 0, still: 0, best: r.len }; look = 0; S.say("“Hi! To " + w[0] + ", please!” " + w[1], 3000); S.o.snd.tone("sine", 620, 930, 0.14, 0.05);
  }
  const quick = () => Math.round(FARE.quick * clamp(1 - (job.t - job.par) / job.par, 0, 1));
  function arrive() {
    const q = job.to, p = job.p, tip = quick() + job.smooth, n = job.fare + tip, b = S.b; const [hx, hz] = [q.x - q.n[0] * 4.4, q.z - q.n[1] * 4.4]; Object.assign(p, { bx: q.b.x, bz: q.b.z, u: q.k + (q.n[1] < 0 || q.n[0] > 0 ? 0.5 + q.o / 51.8 : 0.5 - q.o / 51.8), wait: false, guest: "gone", x: b.x, z: b.z, y: 0, cheer: 0, up: 0, a: Math.atan2(-q.n[1], -q.n[0]), leap: { t: 0, x: b.x, z: b.z, dx: hx - b.x, dz: hz - b.z } }); folk.push(p);
    S.say("“Thank you!” 🚕 Fare " + job.fare + (tip ? ", tip " + tip : "") + S.pay(n, "taxi", NAME), 4200); S.snd.star(); job = null; rest = 3.5; sit(null); hud(null);
  }
  function stopJob() { if (!job) return; const p = job.p, b = S.b; Object.assign(p, { wait: false, guest: "gone", x: b.x, z: b.z, y: 0, leap: null, cheer: 0, up: 0 }); if (job.hop >= 1) folk.push(p); else folk.push(p); const L = C.blocks.slice().sort((m, n) => hyp(m.x - b.x, m.z - b.z) - hyp(n.x - b.x, n.z - b.z))[0]; p.bx = L.x; p.bz = L.z; p.u = nearestU(p); job = null; rest = 3; sit(null); hud(null); S.say("“No problem, I'll walk from here!” 👋", 2200); }
  function nearestU(p) { let b = 0, d = 1e9; for (let u = 0; u < 4; u += 0.1) { p.u = u; const [x, z] = walkAt(p), q = hyp(x - p.x, z - p.z); if (q < d) { d = q; b = u; } } return b; }

  // the arrows on the way. N remembers when to show them: at the start, before a bend, when you go the wrong way or get nowhere
  const quiet = dt => { if (!(S.gps && S.gps.on)) S.arrows.show(false, S.t, dt, S.cam); };   // the trip chosen on the map has the arrows (gps.js)
  const words = (x, z) => { let q = null, n = 1e9; for (const o of spots) { const d = hyp(o.x - x, o.z - z); if (d < n) { n = d; q = o; } } return WORDS[q.what][0]; };   // the nearest shop, park or square

  // --- one moment ---
  function tick(dt) {
    const b = S.b, v = hyp(b.vx, b.vz), slow = v < 2.6 && b.ground && !b.fall && !S.foot; rest = Math.max(0, rest - dt);
    for (const p of wait.slice()) if (hyp(p.x - b.x, p.z - b.z) > 190 && hiddenFrom(p.x, p.z)) drop(p);
    if (!job && !rest && wait.length < 3) invite(S.t < 4);
    if (!job) {
      const p = wait.find(p => hyp(p.stop.x - b.x, p.stop.z - b.z) < RING + 0.6); hold = p && slow && !p.leap ? hold + dt : 0; if (p && slow && chase.on) { hold = 0; if (S.t - warned > 5) { warned = S.t; S.say("“Get away from the police first!” 🚨", 1800); } } if (hold > 0.35 && !chase.stop) { hold = 0; start(p); }
      if (!told && wait.length && S.t > 7 && !chase.on && !S.foot) { const n = wait.find(p => hyp(p.x - b.x, p.z - b.z) < 60); if (n) { told = true; S.say("🚕 Someone wants a ride! Stop in the gold ring.", 3400); } }
    }
    wait.forEach((p, i) => { const m = marks[i]; mark(m, p.stop, true, p.x, p.z); m.c.position.y += (p.s - 0.7) * 0.5; }); for (let i = job ? 0 : wait.length; i < 3; i++) mark(marks[i], null);
    if (!job) { quiet(dt); way = null; return; }
    // the passenger: hops on, holds on, throws the arms up in a big jump
    job.hop = Math.min(1, job.hop + dt / 0.6); if (job.hop >= 1) { job.t += dt; hug = mix(hug, !b.ground && b.air > 0.35 && !b.trick ? 0.8 : 0, ease(9, dt)); } sit(job.hop >= 1 ? job.p : null, hug); mark(marks[0], job.to, false, job.to.x, job.to.z);
    if (S.t - b.bumpAt < 0.06 && b.bumpAt !== seen) { seen = b.bumpAt; if (job.smooth) { job.smooth = Math.max(0, job.smooth - FARE.bump); hud(job, true); } } if (chase.stop && !job.fined) { job.fined = true; job.smooth = Math.max(0, job.smooth - FARE.stop); } if (!chase.stop) job.fined = false;
    // the way there
    const hx = v > 1 ? b.vx / v : Math.cos(b.a), hz = v > 1 ? b.vz / v : Math.sin(b.a); if (!way || (look -= dt) < 0) { look = 0.2; way = route(b.x, b.z, hx, hz, job.to); }
    const d = hyp(job.to.x - b.x, job.to.z - b.z); lead(way, nudge, d > 15 && !chase.stop, dt);
    hold = d < RING + 0.6 && slow && job.hop >= 1 ? hold + dt : 0; if (hold > 0.35 && chase.on) { hold = 0; if (S.t - warned > 5) { warned = S.t; S.say("“Get away from the police first!” 🚨", 1800); } } else if (hold > 0.35 && !chase.stop) { hold = 0; arrive(); return; }
    hud(job);
  }

  // --- on the screen ---
  if (!document.getElementById("c3taxiCss")) { const s = document.createElement("style"); s.id = "c3taxiCss"; s.textContent = CSS; document.head.appendChild(s); }
  const box = document.createElement("div"), t1 = document.createElement("span"), t2 = document.createElement("small"), bar = document.createElement("i"), fill = document.createElement("b"), x = document.createElement("button"); box.className = "c3taxi"; box.hidden = true; bar.append(fill); x.type = "button"; x.textContent = "✕"; x.setAttribute("aria-label", "End the taxi ride"); x.addEventListener("click", e => { e.stopPropagation(); stopJob(); }); const txt = document.createElement("div"); txt.append(t1, bar, t2); box.append(txt, x); el.append(box);
  const put = (n, s) => { if (n.textContent !== s) n.textContent = s; };
  function hud(j, shake) { box.hidden = !j; el.classList.toggle("taxion", !!j); if (!j) return; const w = WORDS[j.to.what], m = way ? Math.round(way.len / 10) * 10 : 0, tip = quick() + j.smooth; put(t1, w[1] + " " + w[0].replace(/^the /, "").replace("cream shop", "cream").replace(/^./, c => c.toUpperCase()) + " · " + m + " m"); put(t2, "Fare " + j.fare + " + tip " + tip + " 🪙 " + (j.smooth > 5 ? "😊" : j.smooth > 2 ? "😬" : "😵‍💫")); fill.style.width = Math.round(100 * tip / (FARE.quick + FARE.smooth)) + "%"; if (shake) { box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake"); } }
  return { lead, quiet, flag, words, tick, spots, wait, route, start, stopJob, get job() { return job; }, get way() { return job && way; }, person(draw) { if (job && job.hop < 1) { const u = job.hop, p = job.p, b = S.b; draw(p.k, mix(job.x, b.x, u), S.p.car ? 0 : Math.sin(u * Math.PI) * 0.7 + u * 0.35, mix(job.z, b.z, u), Math.atan2(b.z - job.z, b.x - job.x), p.s, 0.25, 0.3 * Math.sin(u * Math.PI), 0.5, p); } }, end() { box.remove(); el.classList.remove("taxion"); for (const q of [mr, mb, md, ms]) { q.map.dispose(); q.dispose(); } G.end(); } };
}
const CSS = `#c3d .c3taxi { position: absolute; z-index: 1; left: var(--il); top: var(--tt); width: 230px; box-sizing: border-box; padding: 6px 6px 7px 12px; border-radius: 14px; background: rgba(16,22,44,.7); border: 2px solid #ffc526; color: #fff; font-family: var(--display); font-weight: 800; font-size: 16px; line-height: 1.2; display: flex; align-items: center; gap: 6px; pointer-events: none; } #c3d .c3taxi[hidden] { display: none; }
#c3d .c3taxi.law { border-color: #6ea8ff; padding: 6px 12px 7px; } #c3d .c3taxi.law b { background: #58d06a; } #c3d .c3taxi.law small { color: #cfe0ff; } #c3d .c3taxi div { flex: 1; min-width: 0; } #c3d .c3taxi span { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } #c3d .c3taxi small { display: block; font-size: 13px; color: #ffe08a; } #c3d .c3taxi i { display: block; height: 7px; margin: 3px 0; border-radius: 7px; background: rgba(255,255,255,.22); overflow: hidden; } #c3d .c3taxi b { display: block; height: 100%; border-radius: 7px; background: #ffc526; }
#c3d .c3taxi button { pointer-events: auto; flex: none; width: 44px; height: 44px; min-height: 0; padding: 0; border-radius: 50%; border: 0; box-shadow: none; background: rgba(255,255,255,.16); color: #fff; font-size: 17px; }
#c3d.taxion .c3chase { top: calc(var(--tt) + 78px); }
@media (max-width: 699px), (max-height: 480px) { #c3d .c3taxi { width: 214px; font-size: 15px; } }
#c3d .c3taxi.shake { animation: c3tx .35s; } @keyframes c3tx { 25% { margin-top: -5px; } 75% { margin-top: 5px; } } #c3d.garage .c3taxi, #c3d:not(.ready) .c3taxi { display: none; }`;
