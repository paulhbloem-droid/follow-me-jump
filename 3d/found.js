// Rides left along the street in the city of the 3D drive (Paul, 2026-12-31: "On the city roam, allow the player to find a bike or skateboard along side the road and switch to these if he wants to").
// Bikes and skateboards lean against the house walls. Stop next to one and a button comes up; the rider runs over and climbs on, and the ride you had waits in its place. Your own ride is always kept:
// it has a pin on both maps, and going back to the start or into the garage gives it back. Borrowed rides are free and never become yours.
// city.js calls open(K) and tick(dt); swapRide() in cruise.js changes what is under the rider.
import * as T from "./three.js";
import { height } from "./world.js";
import { BIKES, loadBike, makeBike, canRide } from "./bikes.js";
const hyp = Math.hypot, U = 1 / 80, NEAR = 4.4, SLOW = 3.2, LIFT = 5;   // NEAR: metres to the ride, far enough to stop at the kerb. LIFT: the deck is this much higher than a snowboard, for which the feet were made
const KINDS = ["dirt", "street", "cafe", "cruiser", "scooter", "race"];
const LOOKS = [["#ff5a3c", "#ffc526", "#fff3df", "#f4efe2"], ["#1f6ad0", "#37d0c0", "#ffffff", "#ff7a1a"], ["#7a35e0", "#ff5fa8", "#ffe45c", "#37d0c0"], ["#17191d", "#2f9a4a", "#d8f55c", "#d8322c"]];   // left and right end of the picture under the deck, the letters, the wheels

// ----- the skateboard: drawn here, no file. It has the same handles as a bike, so the riding code can treat it like one -----
export function makeSkate(look) {
  const N = () => new T.Group(), root = N(), yaw = N(), tip = N(), spin = N(), wheelie = N(), bike = N(), body = N(), arm = N(), steer = N(), low = N(), wb = N(), wf = N(), deck = N(), mats = []; bike.scale.setScalar(U); root.add(yaw); yaw.add(tip); tip.add(spin); spin.add(wheelie); wheelie.add(bike); bike.add(body, arm, low); arm.add(wb); low.add(wf); steer.position.set(57, 76, 0); body.add(steer, deck); body.position.y = LIFT; deck.position.y = -LIFT;
  const [c0, c1, ink, urethane] = LOOKS[look % LOOKS.length], mat = o => { const m = new T.MeshStandardMaterial(o); mats.push(m); return m; }, pic = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const grip = pic(512, 128, (g, w, h) => { g.fillStyle = "#1b1c1f"; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const v = Math.random(); g.fillStyle = v > 0.6 ? "rgba(255,255,255," + v * 0.16 + ")" : "rgba(0,0,0,.35)"; g.fillRect(Math.random() * w, Math.random() * h, 1.4, 1.4); } for (const x of [150, 362]) { const q = g.createRadialGradient(x, h / 2, 4, x, h / 2, 62); q.addColorStop(0, "rgba(150,146,138,.32)"); q.addColorStop(1, "rgba(150,146,138,0)"); g.fillStyle = q; g.fillRect(0, 0, w, h); } });   // worn where the feet stand
  const art = pic(512, 128, (g, w, h) => { const l = g.createLinearGradient(0, 0, w, h * 0.5); l.addColorStop(0, c0); l.addColorStop(1, c1); g.fillStyle = l; g.fillRect(0, 0, w, h); g.globalAlpha = 0.25; g.fillStyle = "#fff"; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 70 - 60, h); g.lineTo(i * 70 - 20, h); g.lineTo(i * 70 + 30, 0); g.lineTo(i * 70 - 10, 0); g.fill(); } g.globalAlpha = 1; g.translate(w, 0); g.scale(-1, 1); g.font = "italic 900 58px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 10; g.strokeStyle = "rgba(10,12,20,.75)"; g.strokeText("JUMP!", w / 2, h / 2 + 3); g.fillStyle = ink; g.fillText("JUMP!", w / 2, h / 2 + 3); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = "rgba(60,40,24,.28)"; g.lineWidth = 1.5; for (let i = 0; i < 16; i++) { const x = 120 + Math.random() * 270, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + Math.random() * 40, y + 4 - Math.random() * 8); g.stroke(); } });   // a few scratches from rails
  // the deck: thin maple, dished in the middle, nose and tail bent up
  const L = 38, half = x => { const k = Math.abs(x) / L; return 9.2 * (k > 0.72 ? Math.sqrt(Math.max(0, 1 - ((k - 0.72) / 0.28) ** 2)) : 1); }, up = (x, v) => { const k = Math.max(0, Math.abs(x) - 25); return 8.2 + 0.034 * k * k + 0.75 * v * v * (k ? Math.max(0, 1 - k / 9) : 1); };
  const sheet = (y, under) => { const n = 44, w = 8, p = [], uv = [], id = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= w; j++) { const x = -L * Math.cos(i / n * Math.PI), v = j / w * 2 - 1, z = v * half(x); p.push(x, up(x, v) + y, z); uv.push(x / 2 / L + 0.5, 0.5 - z / 19); if (i < n && j < w) { const a = i * (w + 1) + j; under ? id.push(a, a + w + 1, a + 1, a + 1, a + w + 1, a + w + 2) : id.push(a, a + 1, a + w + 1, a + 1, a + w + 2, a + w + 1); } } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); return g; };
  const add = (g, m, at, to) => { const q = new T.Mesh(g, m); q.castShadow = true; if (at) q.position.set(...at); (to || deck).add(q); return q; }; add(sheet(1), mat({ map: grip, roughness: 0.95 })); add(sheet(0, true), mat({ map: art, roughness: 0.38, envMapIntensity: 0.9 }));
  { const n = 88, p = [], id = []; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, x = -L * Math.cos(t), z = half(x) * (t > Math.PI ? -1 : 1); for (const y of [0, 1]) p.push(x, up(x, 1) + y, z); if (i < n) { const a = i * 2; id.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); add(g, mat({ color: 0xcf9d63, roughness: 0.6, side: T.DoubleSide })); }
  const steel = mat({ color: 0xb4b9c1, metalness: 0.92, roughness: 0.32 }), soft = mat({ color: urethane, roughness: 0.45 }), dark = mat({ color: 0x222327, roughness: 0.6, metalness: 0.4 }), bolt = new T.CylinderGeometry(0.42, 0.42, 0.3, 8), wheel = new T.CylinderGeometry(2.75, 2.75, 3.4, 20), hub = new T.CylinderGeometry(1.15, 1.15, 3.6, 12), axle = new T.CylinderGeometry(0.55, 0.55, 15.6, 8), turning = [], trucks = [];
  for (const s of [-1, 1]) { const x = s * 20.5; add(new T.BoxGeometry(8, 0.7, 5.4), dark, [x, 7.85, 0]); for (const a of [-2.6, 2.6]) for (const z of [-1.7, 1.7]) add(bolt, steel, [x + a, 9.42, z]);
    const k = N(); k.position.set(x, 2.8, 0); deck.add(k); trucks.push([k, s]); const h = add(new T.CylinderGeometry(1.5, 1.05, 11.4, 10), steel, [0, 0.15, 0], k); h.rotation.x = Math.PI / 2; add(new T.CylinderGeometry(0.3, 2.1, 5, 12), steel, [-s * 0.6, 2.2, 0], k); const ax = add(axle, steel, null, k); ax.rotation.x = Math.PI / 2;
    for (const z of [-1, 1]) { const w = N(); w.position.set(0, 0, z * 7.1); k.add(w); turning.push(w); for (const [g, m] of [[wheel, soft], [hub, dark]]) add(g, m, null, w).rotation.x = Math.PI / 2; } }
  return { id: "skate", board: true, skate: true, lift: LIFT, far: 1, wide: 0, ski: false, steerWheels() {}, root, yaw, tip, spin, wheelie, bike, body, arm, steer, low, wb, wf, axis: new T.Vector3(0, 1, 0), setPaint() {}, setFit() {}, dress() {}, tick() {}, heat() {},
    roll(lean, a) { deck.rotation.x = -lean * 0.72; for (const [k, s] of trucks) { k.rotation.x = -lean * 0.28; k.rotation.y = -s * lean * 0.35; } for (const w of turning) w.rotation.z = a * 31.5 / 2.75; },   // the rider leans, the deck a little, the wheels stay on the ground and steer
    dispose() { root.removeFromParent(); root.traverse(m => { if (m.geometry) m.geometry.dispose(); }); for (const m of mats) { if (m.map) m.map.dispose(); m.dispose(); } } };
}

// ----- where they stand and how you swap -----
// off(v): metres to the middle of the nearest street
export function open({ S, C, taxi, chase, off, small, edge }) {
  const R = Math.random, el = S.o.el, scene = S.scene, spots = [], rides = [], boxes = []; let told = {}, now = null, home = null, gone = false;
  const skip = !!(S.cab || S.police || S.board || S.race);   // in a taxi or on duty you stay with your ride
  // every stretch of wall along the pavement, away from ramps, parked cars and whatever else stands on the street
  const clearOf = (x, z) => !C.ramps.some(([rx, rz, a, w, u, , , t, d]) => { const c = Math.cos(a), s = Math.sin(a), al = (x - rx) * c + (z - rz) * s, la = Math.abs(-(x - rx) * s + (z - rz) * c); return al > -u - 9 && al < t + d + (d < 1 ? 28 : 9) /* room to land */ && la < w + 2.2; }) && !(C.parked || []).some(q => hyp(q.x - x, q.z - z) < 5.5) && !(C.props || []).some(q => hyp(q.x - x, q.z - z) < (q.r || 0) + 2) && !(C.jumps || []).some(q => hyp(q.x - x, q.z - z) < 7) && !(C.trucks || []).some(q => hyp(q.x - x, q.z - z) < 8) && !(C.goods || []).some(q => hyp(q.x - x, q.z - z) < 3.5);
  if (!skip) for (const b of C.box) for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const fx = b.x + nx * b.w, fz = b.z + nz * b.l, l = nx ? b.l : b.w, o = off(nx ? fx : fz); if (o < 11 || o > 13 || Math.max(Math.abs(fx), Math.abs(fz)) > edge) continue; for (const k of [-0.5, 0, 0.5]) { const x = fx + nz * k * l * 1.2, z = fz + nx * k * l * 1.2; if (clearOf(x + nx, z + nz)) spots.push({ x, z, nx, nz }); } }
  function choose(n) {   // the first two not far from where you start, the others all over the city
    const L = [], b = S.b, far = (q, d) => L.every(o => hyp(o.x - q.x, o.z - q.z) > d); for (let i = 0; i < n; i++) { let P = spots.filter(q => { const d = hyp(q.x - b.x, q.z - b.z); return i < 2 ? d > 16 && d < 62 && far(q, 24) : d > 60 && far(q, 62); }); if (!P.length) P = spots.filter(q => far(q, 40)); if (P.length) L.push(P[(R() * P.length) | 0]); } return L;
  }

  const badges = {}, plane = new T.PlaneGeometry(1, 1); function badge(icon) { if (!badges[icon]) { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#23304a"; g.beginPath(); g.moveTo(44, 98); g.lineTo(84, 98); g.lineTo(64, 124); g.fill(); g.beginPath(); g.arc(64, 56, 52, 0, 7); g.fill(); g.fillStyle = "#fffaf0"; g.beginPath(); g.arc(64, 56, 45, 0, 7); g.fill(); g.font = "56px system-ui, 'Apple Color Emoji', 'Noto Color Emoji', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#000"; g.fillText(icon, 64, 60); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; badges[icon] = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false }); } const m = new T.Mesh(plane, badges[icon]); m.renderOrder = 5; m.visible = false; scene.add(m); return m; }
  const iconOf = q => q.board ? "🛹" : "🏍️", nameOf = q => q.board ? "skateboard" : BIKES[q.id].name;
  // a ride at rest: a bike leans on the wall, a skateboard stands on its tail and shows the picture under the deck
  function park(q, at) { const p = q.p, along = Math.atan2(at.nx, -at.nz), d = q.board ? 0.24 : 0.5; Object.assign(q, { at, x: at.x + at.nx * d, z: at.z + at.nz * d }); q.a = q.board ? Math.atan2(at.nz, at.nx) : along; q.t = 0; p.spin.position.set(0, 0, 0); p.spin.rotation.set(0, 0, 0); p.wheelie.position.set(0, 0, 0); p.bike.position.set(0, 0, 0); p.bike.rotation.z = 0; p.body.position.y = p.lift || 0; p.body.rotation.z = 0; p.arm.position.y = 42; p.arm.rotation.z = 0; p.steer.quaternion.identity(); p.low.quaternion.identity(); p.steerWheels(0); if (p.roll) p.roll(0, 0); p.heat(0, 0); if (!q.b) q.b = badge(iconOf(q)); rides.push(q); pose(q, 1); }
  const turn = a => Math.atan2(Math.sin(a), Math.cos(a)), smooth = u => u * u * (3 - 2 * u);
  function pose(q, u) {   // u: from where it was left (q.from) to its place at the wall
    const f = q.from, k = smooth(u), p = q.p, x = f ? f.x + (q.x - f.x) * k : q.x, z = f ? f.z + (q.z - f.z) * k : q.z, a = f ? f.a + turn(q.a - f.a) * k : q.a, e = f ? smooth(Math.max(0, u * 2 - 1)) : 1; p.root.position.set(x, height(x, z) + (q.board ? 0.42 * e : -0.012), z); p.yaw.rotation.y = -a; if (q.board) p.tip.rotation.set(0, 0, 1.83 * e); else p.tip.rotation.set(((-Math.sin(a) * q.at.nx + Math.cos(a) * q.at.nz) > 0 ? -1 : 1) * 0.1 * e, 0, 0); if (f && !q.board) p.wb.rotation.z = p.wf.rotation.z = -k * hyp(q.x - f.x, q.z - f.z) / (31.5 * U);
  }

  // --- the button ---
  if (!document.getElementById("c3foundCss")) { const s = document.createElement("style"); s.id = "c3foundCss"; s.textContent = CSS; document.head.appendChild(s); }
  const btn = document.createElement("button"); btn.type = "button"; btn.className = "c3swap"; btn.hidden = true; el.append(btn); const press = e => { e.preventDefault(); e.stopPropagation(); if (now) swap(now); }, key = e => { if (e.code === "KeyE" && now && !S.garage && !S.map) swap(now); }; btn.addEventListener("pointerdown", press); btn.addEventListener("click", e => { if (e.detail === 0) press(e); }); window.addEventListener("keydown", key);
  function offer(q) { if (q === now) return; now = q; btn.hidden = !q; if (q) { btn.textContent = iconOf(q) + " " + (q.own ? "Back to my " : "Take the ") + nameOf(q); } }

  const under = () => ({ p: S.p, id: S.ride, board: !!S.board, own: !S.loan });
  function swap(q) {
    const b = S.b, old = under(), at = q.at, r = S.foot ? S.foot.ride : b, was = hyp(r.x - q.x, r.z - q.z) < 20 ? { x: r.x, z: r.z, a: r.a } : null; if (b.fall || S.garage || S.map) return; offer(null); rides.splice(rides.indexOf(q), 1); q.b.visible = false; if (old.own) home = old;
    let a = Math.atan2(at.nx, -at.nz); if (Math.cos(a - b.a) < 0) a += Math.PI; S.swapRide(q, { x: at.x + at.nx * 1.45, z: at.z + at.nz * 1.45, a }); old.b = null; old.from = was; park(old, at); pose(old, was ? 0 : 1); q.own = false;
    S.say(home && q.p === home.p ? "Welcome back to your " + nameOf(q) + "! 🙂" : q.board ? "Skateboard time! 🛹" : "You borrowed the " + nameOf(q) + "! Your ride waits here.", 2600); S.snd.trick();
  }
  // straight back onto your own ride, wherever it is: at the start again, or before the garage opens
  function giveBack() { if (!S.loan || !home) return false; const n = rides.findIndex(q => q.p === home.p), q = rides[n], old = under(); rides.splice(n, 1); q.b.visible = false; offer(null); S.swapRide(q, null); old.from = null; park(old, q.at); return true; }

  async function fill() {   // fetched while you already ride; a ride that can't be fetched is simply not there
    const me = S, sites = choose(small ? 8 : 13), free = Object.keys(BIKES).filter(id => KINDS.includes(BIKES[id].kind) && canRide(id) && id !== S.ride && !BIKES[id].only), models = []; for (let i = 0; i < (small ? 2 : 3) && free.length; i++) models.push(free.splice((R() * free.length) | 0, 1)[0]); const first = R() < 0.5 ? 0 : 1; let look = (R() * 4) | 0;
    for (const [i, at] of sites.entries()) { if (gone) return; if (i % 2 === first || !models.length) { park({ p: makeSkate(look++), id: "skate", board: true }, at); scene.add(rides[rides.length - 1].p.root); continue; }
      const id = models.shift(); try { const M = await loadBike(id); if (gone) return; const p = makeBike(M, id, {}, {}); scene.add(p.root); park({ p, id, board: false }, at); } catch (e) { console.error("roadside ride", id, e); } }
  }
  const ready = skip ? Promise.resolve() : fill().catch(e => console.error("roadside rides", e));

  function tick(dt) {
    if (skip) return; const b = S.b, v = hyp(b.vx, b.vz), cam = S.cam; let best = null, bd = NEAR; boxes.length = 0;
    for (const q of rides) {
      if (q.from) { q.t += dt / 0.8; pose(q, Math.min(1, q.t)); if (q.t >= 1) q.from = null; }
      const d = hyp(q.x - b.x, q.z - b.z), near = d < 95; q.p.root.visible = near; q.b.visible = d < 48 && d > 1.5 && !b.fall; if (!near) continue; if (d < bd) { bd = d; best = q; }
      if (q.b.visible) { const s = Math.min(1.5, Math.max(0.55, hyp(cam.position.x - q.x, cam.position.z - q.z) / 17)); q.b.scale.setScalar(s); q.b.position.set(q.x + q.at.nx * 0.35, height(q.x, q.z) + (q.board ? 1.15 : 1.6) + s * 0.55 + 0.06 * Math.sin(S.t * 3), q.z + q.at.nz * 0.35); q.b.quaternion.copy(cam.quaternion); }
      if (!q.board && !q.from && d < 12) boxes.push({ box: 1, x: q.x, z: q.z, a: -q.a, w: 0.95, l: 0.22, h: 1.1, kind: "car" });
      if (d < 26 && !told[q.board] && !taxi.job && !chase.on && S.t > 6 && !b.fall) { told[q.board] = 1; S.say(iconOf(q) + " Look, a " + (q.board ? "skateboard" : "bike") + "! Stop next to it to try it.", 3200); }
    }
    offer(best && v < SLOW && b.ground && !b.fall && !b.trick && !taxi.job && !chase.stop ? best : null);
  }
  return { tick, giveBack, ready, rides, boxes, swap, get own() { return rides.find(q => q.own); }, icon: iconOf, name: nameOf, end() { gone = true; btn.remove(); window.removeEventListener("keydown", key); plane.dispose(); for (const k in badges) { badges[k].map.dispose(); badges[k].dispose(); } } };
}
export const CSS = `#c3d .c3swap { position: absolute; z-index: 2; left: var(--il); top: calc(var(--tt) + 86px); min-height: 48px; max-width: min(300px, calc(100% - var(--il) - var(--ir) - 116px)); margin: 0; padding: 4px 16px; border: 2.5px solid #23304a; border-radius: 24px; background: #ffc526; color: #23304a; box-shadow: 0 2px 8px rgba(0,0,0,.35); font-family: var(--display); font-weight: 800; font-size: 17px; line-height: 1.15; text-align: left; text-shadow: none; -webkit-text-stroke: 0; touch-action: none; }
#c3d .c3swap[hidden], #c3d.garage .c3swap, #c3d.picking .c3swap, #c3d:not(.ready) .c3swap { display: none; }
@media (max-height: 480px) { #c3d .c3swap { top: calc(var(--tt) + 36px); min-height: 44px; } }
@media (min-width: 700px) and (min-height: 600px) { #c3d .c3swap { min-height: 58px; font-size: 21px; padding: 6px 22px; border-radius: 29px; } }`;
