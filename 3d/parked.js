// Rides that stand parked in the open desert of the 3D drive (Paul, 2027-01-02: "Leave a dune buggy parked in the desert so the rider can swap out").
// A dune buggy waits on the sand just ahead of the start, a dune truck at the camp. Stop next to one and a button comes up; the rider runs over and climbs in, and the ride you had stays where you left it, with a badge above it
// that shows from far away. Borrowed rides are free and never become yours; going back to the start or into the garage gives your own back. The same handles as the roadside rides of the city (found.js).
import * as T from "./three.js";
import { height, PL } from "./world.js";
import { BIKES, loadBike, makeBike } from "./bikes.js";
import { CSS } from "./found.js";
const hyp = Math.hypot, NEAR = 5.2, SLOW = 3.4;   // metres to the middle of the ride, and how slow you must be

export function openParked(S, still, small) {
  const el = S.o.el, scene = S.scene, rides = []; let now = null, home = null, gone = false, told = 0; const skip = !!(S.board || S.race || S.sea);
  const tilt = (x, z, a, l, w) => { const c = Math.cos(a), s = Math.sin(a); return [Math.atan((height(x + c * l, z + s * l) - height(x - c * l, z - s * l)) / (2 * l)), -Math.atan((height(x - s * w, z + c * w) - height(x + s * w, z - c * w)) / (2 * w))]; };
  // the flattest free spot between r0 and r1 metres from (x, z), at most `wide` to either side of the direction a
  function spot(x, z, a, wide, r0, r1) {
    let best = null; for (let r = r0; r <= r1; r += 2) for (let i = -6; i <= 6; i++) { const k = a + i / 6 * wide, X = x + Math.cos(k) * r, Z = z + Math.sin(k) * r, h = height(X, Z); if (h < 0.9) continue; let free = true; for (const [p, q] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]]) if (still(X + p, Z + q).some(o => hyp(o.x - X, o.z - Z) < (o.box ? hyp(o.w, o.l) : o.r) + 3.4)) free = false; if (!free) continue;
      let bad = 0; for (const [p, q] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) bad += Math.abs(height(X + p, Z + q) - h); bad += Math.abs(i) * 0.03; if (!best || bad < best.bad) best = { x: X, z: Z, bad }; } return best;
  }

  const badges = {}, plane = new T.PlaneGeometry(1, 1);
  function badge(icon) { if (!badges[icon]) { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#23304a"; g.beginPath(); g.moveTo(44, 98); g.lineTo(84, 98); g.lineTo(64, 124); g.fill(); g.beginPath(); g.arc(64, 56, 52, 0, 7); g.fill(); g.fillStyle = "#fffaf0"; g.beginPath(); g.arc(64, 56, 45, 0, 7); g.fill(); g.font = "56px system-ui, 'Apple Color Emoji', 'Noto Color Emoji', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#000"; g.fillText(icon, 64, 60); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; badges[icon] = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false }); } const m = new T.Mesh(plane, badges[icon]); m.renderOrder = 5; m.visible = false; scene.add(m); return m; }
  const iconOf = q => BIKES[q.id].kind === "dune" ? "🚙" : "🏍️", nameOf = q => BIKES[q.id].name;
  // at rest: wheels straight, standing on the slope of the sand; a bike leans on its stand
  function park(q, x, z, a) {
    const p = q.p, car = !!p.dune; Object.assign(q, { x, z, a, near: true }); q.b = badge(iconOf(q)); const [pitch, lean] = tilt(x, z, a, car ? 1.3 : 0.8, car ? 0.8 : 0.5), y = height(x, z);
    p.spin.position.set(0, 0, 0); p.spin.rotation.set(0, 0, 0); p.wheelie.position.set(0, 0, 0); p.wheelie.rotation.set(0, 0, 0); p.bike.position.set(0, 0, 0); p.bike.rotation.z = 0; p.body.position.y = p.lift || 0; p.body.rotation.z = 0; p.arm.position.y = 42; p.arm.rotation.z = 0; p.steer.quaternion.identity(); p.low.quaternion.identity(); p.steerWheels(0); p.heat(0, 0);
    p.root.position.set(x, y - 0.012, z); p.yaw.rotation.y = -a; p.tip.rotation.set(car ? lean : p.wide ? lean : lean * 0.5 - 0.13, 0, pitch); if (car) p.links({ x, y, z, a, pitch, lean, ground: true, wheelie: 0 }, height, 0, 9); p.root.visible = true; rides.push(q);
  }

  if (!document.getElementById("c3foundCss")) { const s = document.createElement("style"); s.id = "c3foundCss"; s.textContent = CSS; document.head.appendChild(s); }
  const btn = document.createElement("button"); btn.type = "button"; btn.className = "c3swap"; btn.hidden = true; el.append(btn);
  const press = e => { e.preventDefault(); e.stopPropagation(); if (now) swap(now); }, key = e => { if (e.code === "KeyE" && now && !S.garage && !S.map) swap(now); }; btn.addEventListener("pointerdown", press); btn.addEventListener("click", e => { if (e.detail === 0) press(e); }); window.addEventListener("keydown", key);
  function offer(q) { if (q === now) return; now = q; btn.hidden = !q; if (q) btn.textContent = iconOf(q) + " " + (q.mine ? "Back to my " : "Take the ") + nameOf(q); }

  const lift = q => { rides.splice(rides.indexOf(q), 1); q.b.removeFromParent(); q.b = null; }, under = () => ({ p: S.p, id: S.ride, board: false, own: !S.loan });
  function swap(q) {
    const b = S.b; if (b.fall || S.garage || S.map) return; let hips = null; if (S.p.camel) { hips = S.R.hips.getWorldPosition(new T.Vector3()); S.camels.giveBack(); }   /* from a camel: it is free again, and your own ride comes along to stand here */
    const old = home && S.p === home.p ? home : under(); offer(null); if (!home) { home = old; home.mine = true; } lift(q); const r = S.foot ? S.foot.ride : b, was = { x: r.x, z: r.z, a: r.a };   // on foot your ride stays where you got off
    S.swapRide(hips ? Object.assign({ hips }, q) : q, { x: q.x, z: q.z, a: q.a }); park(old, was.x, was.z, was.a);
    S.say(q === home ? "Welcome back to your " + nameOf(q) + "! 🙂" : "You borrowed the " + nameOf(q) + "! Your ride waits right here.", 2800); S.snd.trick();
  }
  // straight back onto your own ride: at the start again, or before the garage opens. The borrowed one stays where it is
  function giveBack() { if (!home || S.p === home.p) return false; const b = S.foot ? S.foot.ride : S.b, at = { x: b.x, z: b.z, a: b.a }, old = under(); offer(null); lift(home); S.swapRide(home, null); park(old, at.x, at.z, at.a); home.mine = false; home = null; return true; }

  async function stand(id, at, a) { if (!at || gone) return; try { const M = await loadBike(id); if (gone) return; const p = makeBike(M, id, {}, {}); scene.add(p.root); park({ p, id, board: false, own: false }, at.x, at.z, a); } catch (e) { console.error("parked ride", id, e); } }   // one that can't be fetched is simply not there
  async function fill() { const [x, z, a] = PL.start, free = (...L) => L.find(k => k !== S.ride), at = spot(x, z, a, 0.45, 20, 34); await stand(free("rail", "beach"), at, a + 0.9); if (!small) { const [X, Z] = PL.camp, c = spot(X, Z, Math.atan2(z - Z, x - X), 1.2, 13, 21); await stand(free("trophy", "pickup"), c, Math.atan2(z - Z, x - X) + 0.7); for (const [A, B, r0, r1] of PL.parked || []) await stand(free("beach", "rail"), spot(A, B, 0, 3, r0, r1), 2.4); } }   // and one far away, at the camp by the palm lake
  const ready = skip || !PL.start || !PL.camp ? Promise.resolve() : fill().catch(e => console.error("parked rides", e));

  function tick() {
    const b = S.b, v = hyp(b.vx, b.vz), cam = S.cam; let best = null, bd = NEAR;
    for (const q of rides) {
      const d = hyp(q.x - b.x, q.z - b.z); q.p.root.visible = d < 260; if (d > 5.5) q.near = false; if (d < bd) { bd = d; best = q; } q.b.visible = d > 2 && d < (q.mine ? 600 : 170) && !b.fall;
      if (q.b.visible) { const s = Math.min(q.mine ? 9 : 4.5, Math.max(0.6, hyp(cam.position.x - q.x, cam.position.z - q.z) / 18)); q.b.scale.setScalar(s); q.b.position.set(q.x, height(q.x, q.z) + (q.p.dune ? 2.35 : 1.6) + s * 0.55 + 0.06 * Math.sin(S.t * 3), q.z); q.b.quaternion.copy(cam.quaternion); }
      if (!told && !q.mine && d < 60 && S.t > 6.5 && !b.fall) { told = 1; S.say("🚙 A dune " + (q.p.craft === "rail" || q.p.craft === "beach" ? "buggy" : "truck") + " is parked here! Stop next to it to take it for a drive.", 3800); }
    }
    offer(best && v < SLOW && b.ground && !b.fall && !b.trick ? best : null);
  }
  // what you can bump into. A ride you have just climbed off is not in the way until you have left it
  const near = (x, z) => { const L = still(x, z); let M = null; for (const q of rides) if (!q.near && hyp(q.x - x, q.z - z) < 7) (M || (M = L.slice())).push({ box: 1, x: q.x, z: q.z, a: -q.a, w: q.p.dune ? 1.75 : 0.95, l: q.p.wide ? (q.p.wide + 12) / 80 : 0.25, h: q.p.dune ? 1.7 : 1.1, kind: "car" }); return M || L; };
  return { tick, giveBack, ready, rides, swap, get offers() { return now; }, near, get own() { return rides.find(q => q.mine); }, icon: iconOf, name: nameOf, end() { gone = true; btn.remove(); window.removeEventListener("keydown", key); plane.dispose(); for (const k in badges) { badges[k].map.dispose(); badges[k].dispose(); } } };
}
