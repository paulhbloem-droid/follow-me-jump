// How an RC car drives: motor, tyres, springs, jumps and bumping into things. No pictures here. One unit is 10 cm, so 27 units a second looks like a real small RC car.
// Heading a: 0 looks along +x, more is to the right. u: speed forward, w: speed to the right. Everything is thrown out again as b.ev, for the sounds and the dust.
import { U, CARS, stats } from "./rccars.js";
import { floorAt, clamp, hyp } from "./rcworld.js";
const GRAV = 46, TOP = 26.5, ease = (r, dt) => 1 - Math.exp(-r * dt);
export function newCar(id, fit) {
  const D = CARS[id], st = stats(id, fit); return { id, st, x: 0, y: 0, z: 0, a: 0, u: 0, w: 0, vy: 0, vg: 0, yaw: 0, steer: 0, pitch: 0, roll: 0, ry: 0, sus: 0, susV: 0, ground: true, air: 0, soft: 0, d: null, boost: 0, lost: 0, stuck: 0, wet: false, ev: {}, front: D.axle[2] * U, back: D.axle[0] * U, side: (D.track[0] + D.track[2]) / 2 * U, len: D.half[0] * U, wide: Math.min(1.25, D.half[1] * U), step: id === "stomper" ? 1.35 : id === "billy" ? 1.1 : 0.72, tall: Math.min(3, D.roof[1] * U) };
}
export function put(b, x, y, z, a) { Object.assign(b, { x, y, z, a, u: 0, w: 0, vy: 0, vg: 0, yaw: 0, steer: 0, pitch: 0, roll: 0, ry: y, sus: 0, susV: 0, ground: true, air: 0, lost: 0, stuck: 0, boost: 0 }); }
export const topOf = (b, soft) => TOP * b.st.top * Math.max(0.42, 1 - 0.42 * soft / Math.pow(b.st.rough, 1.25));
const H = [0, 0, 0, 0];
// inp: { go 0..1, brake 0..1, steer -1..1, boost: true while the boost button is held and there is charge }
export function drive(W, b, inp, dt) {
  const ev = b.ev = {}, s = b.st, v0 = Math.abs(b.u); b.steer += (inp.steer - b.steer) * ease(inp.steer ? 9 : 14, dt);
  const grip = s.grip * (1 - 0.28 * b.soft), push = inp.boost ? 1.42 : 1, top = topOf(b, b.soft) * push;
  if (b.ground) {
    if (inp.brake) { if (b.u > 0.6) b.u = Math.max(0, b.u - 46 * dt); else b.u = Math.max(-11, b.u - 20 * dt); }
    else if (inp.go) { const pull = 25 * s.pull * (inp.boost ? 1.9 : 1); if (b.u < top) b.u = Math.min(top, b.u + pull * (b.u < 0 ? 2 : 1.12 - b.u / top * 0.85) * inp.go * dt); else b.u -= (b.u - top) * 1.6 * dt; }
    else b.u -= b.u * 0.75 * dt + Math.sign(b.u) * Math.min(Math.abs(b.u), 2 * dt);
    // steering: sharp when slow, as sharp as the tyres can hold when fast
    const r = Math.min(Math.abs(b.u) * 0.26, 60 * grip / Math.max(8, Math.abs(b.u)) * (1 + 0.14 * (s.slide - 1)), 3), want = b.steer * r * Math.sign(b.u || 1); b.yaw += (want - b.yaw) * ease(11, dt);
    const da = b.yaw * dt, c = Math.cos(da), n = Math.sin(da), u = b.u * c + b.w * n, w = b.w * c - b.u * n; b.a += da; b.u = u; b.w = w;
    const hold = 7.2 * grip / s.slide * (inp.brake && v0 > 10 && Math.abs(inp.steer) > 0.3 ? 0.35 : 1), slid = Math.abs(b.w); b.w *= Math.exp(-hold * dt); b.u += slid * (1 - Math.exp(-hold * dt)) * 0.42 * Math.sign(b.u || 1) * (inp.go ? 1 : 0.3); if (b.u > top) b.u -= (b.u - top) * 2 * dt;
  } else { b.yaw *= Math.exp(-1.2 * dt); b.a += b.yaw * dt * 0.7; b.air += dt; const da = b.yaw * dt * 0.7, c = Math.cos(da), n = Math.sin(da), u = b.u * c + b.w * n; b.w = b.w * c - b.u * n; b.u = u; }
  let cs = Math.cos(b.a), sn = Math.sin(b.a); b.x += (cs * b.u - sn * b.w) * dt; b.z += (sn * b.u + cs * b.w) * dt;
  bump(W, b, ev, dt); b.x = clamp(b.x, -309, 309); b.z = clamp(b.z, -309, 309); cs = Math.cos(b.a); sn = Math.sin(b.a);
  // the floor under the middle and under each wheel
  let F = floorAt(W, b.x, b.z, b.y, b.step); const mid = F.y, d = F.d, lat = F.lat; if (mid < -500 || b.y < -18) { b.lost += dt; b.vy -= GRAV * dt; b.y += b.vy * dt; b.ry = b.y; return; } b.lost = 0;
  if (d && d.deck && (d.rail || d.r) && b.y < mid + 2) { const lim = d.r ? d.r * 0.6 : d.half - b.wide - 0.15; if (Math.abs(lat) > lim) { const k = (Math.sign(lat) * lim - lat), nx = -d.dz / d.l, nz = d.dx / d.l; b.x += nx * k; b.z += nz * k; const vn = (cs * b.u - sn * b.w) * nx + (sn * b.u + cs * b.w) * nz; if (vn * lat > 0) { if (Math.abs(vn) > 4) ev.bump = Math.max(ev.bump || 0, Math.abs(vn)); kick(b, -vn * nx, -vn * nz); } const on = (cs * d.dx + sn * d.dz) / d.l, along = d.flow && on > -0.8 ? 1 : Math.sign(on) || 1, want = Math.atan2(d.dz * along, d.dx * along); b.a += Math.sin(want - b.a) * ease(d.r && !d.flow ? 2 : 7, dt); } }
  let soft = F.soft, cut = false; if (W.pond && hyp(b.x - W.pond[0], b.z - W.pond[1]) < W.pond[2] - 0.5 && b.y < 0.8) { soft = 1.25; if (!b.wet) ev.splash = Math.abs(b.u); b.wet = true; } else b.wet = false;
  for (let i = 0; i < 4; i++) { const f = i > 1 ? b.front : b.back, t = i % 2 ? b.side : -b.side, h = floorAt(W, b.x + cs * f - sn * t, b.z + sn * f + cs * t, b.y, b.step).y; if (h < mid - 1.3) cut = true; H[i] = clamp(h, mid - 1.3, mid + b.step + 0.3); }
  const y1 = Math.max(mid - 0.1, (H[0] + H[1] + H[2] + H[3]) / 4), sl = (H[2] + H[3] - H[0] - H[1]) / 2 / (b.front - b.back), sr = (H[1] + H[3] - H[0] - H[2]) / 4 / b.side;
  if (b.ground && b.y - y1 < 0.07 + Math.abs(b.u) * dt * 1.15) {
    const up = y1 - b.y; if (up > 0.25) { ev.step = up; b.susV -= up * 3; } b.y = y1; b.soft += (soft - b.soft) * ease(10, dt); b.d = d; if (!cut) b.vg = clamp(sl * b.u, -30, 30); b.u -= sl * GRAV * (b.id === "billy" || b.id === "stomper" ? 0.16 : 0.27) * dt; b.w -= sr * GRAV * 0.5 * dt; b.vy = b.vg; b.air = 0;
  } else {
    if (b.ground) { b.ground = false; b.air = 0; b.vy = b.vg > 1 ? b.vg * (0.9 + 0.1 * s.hop) : Math.min(0, b.vg); if (b.vy > 3) ev.jump = b.vy; }
    b.vy -= GRAV * dt; b.y += b.vy * dt; if (b.y <= y1) { const vg = cut ? 0 : sl * b.u, hit = vg - b.vy; b.y = y1; b.ground = true; b.soft = soft; b.d = d; b.vg = vg; ev.land = hit; ev.air = b.air; b.susV -= hit * 0.34 * Math.min(1.3, s.hop); if (hit > 16) b.u *= 0.94; b.vy = vg; }
  }
  // how it looks: springs, leaning, nose up when it pulls away
  b.ry = b.ground ? b.ry + (b.y - b.ry) * ease(26, dt) : b.y; b.susV += (-b.sus * 190 - b.susV * (15 - 4 * s.hop)) * dt; b.sus = clamp(b.sus + b.susV * dt, -0.38, 0.3);
  const p = b.ground ? Math.atan(sl) : clamp(Math.atan2(b.vy, Math.max(9, Math.abs(b.u))) * 0.6, -0.5, 0.6), q = b.ground ? -Math.atan(sr) : b.roll * 0.9; b.pitch += (p - b.pitch) * ease(b.ground ? 17 : 4, dt); b.roll += (q - b.roll) * ease(15, dt);
  b.acc = (b.acc || 0) + ((Math.abs(b.u) - v0) / dt - (b.acc || 0)) * ease(8, dt); b.stuck = inp.go && Math.abs(b.u) < 1.5 && !inp.brake ? b.stuck + dt : 0;
}
export function kick(b, kx, kz) { const c = Math.cos(b.a), s = Math.sin(b.a); b.u += kx * c + kz * s; b.w += kz * c - kx * s; }
function bump(W, b, ev, dt) {   // the car is two circles, front and back
  for (let e = 0; e < 2; e++) {
    const c = Math.cos(b.a), s = Math.sin(b.a), o = (e ? -1 : 1) * Math.max(0.3, b.len - b.wide), r = b.wide; let cx = b.x + c * o, cz = b.z + s * o;
    for (const q of W.solid.near(cx, cz)) {
      if (q.deck || q.flat || q.y0 >= b.y + b.tall || q.y1 <= b.y + b.step) continue; let nx, nz, k;
      if (q.r) { const dx = cx - q.x, dz = cz - q.z, l = hyp(dx, dz); k = q.r + r - l; if (k <= 0) continue; nx = l ? dx / l : 1; nz = l ? dz / l : 0; }
      else { const dx = cx - q.x, dz = cz - q.z, lx = dx * q.c + dz * q.s, lz = dz * q.c - dx * q.s, ix = q.hw - Math.abs(lx), iz = q.hd - Math.abs(lz); if (ix < -r || iz < -r) continue; let ax, az; if (ix >= 0 && iz >= 0) { if (ix < iz) { ax = Math.sign(lx) || 1; az = 0; k = ix + r; } else { ax = 0; az = Math.sign(lz) || 1; k = iz + r; } } else { const ex = Math.max(0, -ix) * Math.sign(lx), ez = Math.max(0, -iz) * Math.sign(lz), l = hyp(ex, ez); k = r - l; if (k <= 0 || !l) continue; ax = ex / l; az = ez / l; } nx = ax * q.c - az * q.s; nz = ax * q.s + az * q.c; }
      b.x += nx * k; b.z += nz * k; cx += nx * k; cz += nz * k; const vx = c * b.u - s * b.w, vz = s * b.u + c * b.w, vn = vx * nx + vz * nz; if (vn >= 0) continue; const hit = -vn; kick(b, nx * hit * 1.22, nz * hit * 1.22); if (hit > 3 && hit > (ev.bump || 0)) { ev.bump = hit; ev.bx = cx - nx * r; ev.bz = cz - nz * r; }
      if (!e && b.u > -1) { const t = Math.sign(c * -nz + s * nx) || 1, want = q.lead != null ? q.lead : Math.atan2(nx * t, -nz * t); b.a += Math.sin(want - b.a) * Math.min(0.5, hit * 0.02 + dt * 5); }   // the nose slides off along the wall
    }
  }
}
