// The shark (Paul, 2026-12-31: "Can we add an very occasional shark that needs to be avoided"). Free ride at sea only, once every several minutes.
// It makes three passes: from ahead, or alongside and then swerving in. Steer away, jump over it or reach shallow water and it misses. It can turn only slowly, so there is always a way out.
// Nobody is ever bitten or hurt, and it hunts nobody: if it gets to you it only bumps the ride (S.nudge in cruise.js) and swims off. Its mouth stays shut.
import * as T from "./three.js";
import { load } from "./bikes.js";
import { wave } from "./sea.js";
import { drawn, swims } from "./dolphins.js";
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, ease = (r, dt) => 1 - Math.exp(-r * dt), turn = a => Math.atan2(Math.sin(a), Math.cos(a)), R = Math.random;
const SIZE = 1.6, PASSES = 3, FIRST = [170, 280], NEXT = [300, 520];   // times larger than a dolphin; seconds of riding before the first visit and between visits
// a shark beats its tail from side to side
const SWISH = "attribute vec4 aB; attribute vec4 aW; attribute vec2 aT; vec3 bendy(vec3 p,inout vec3 n){ float t=max(0.,(34.-p.x)/134.), h=max(0.,(p.x-34.)/66.), a=aB.x-t*2.3, w=22.*aB.y; float z=w*(sin(a)*t*t-.14*sin(aB.x+.5)*h*h)+aB.w*p.x*p.x*.01, dz=-w*(2.*t*sin(a)-2.3*t*t*cos(a))/134.+aB.w*p.x*.02; float y=-aB.z*p.x*p.x*.01, dy=-aB.z*p.x*.02; n=normalize(vec3(n.x-dy*n.y-dz*n.z,n.y,n.z)); return p+vec3(0.,y,z); }\n";
const COAT = `float eyeAt(vec3 p){ return length(vec3(p.xy,abs(p.z))-vec3(70.,3.4,10.6)); }
vec3 coat(vec3 p,float tone){ float z=abs(p.z), nz=ns1(p*.13)*.6+ns1(p*.4)*.4-.5; vec3 back=vec3(.115,.135,.150), white=vec3(.68,.68,.65);
 float line=-3.2+1.4*sin(p.x*.09)+2.2*smoothstep(50.,80.,p.x)+nz*3.4; float w=smoothstep(1.3,-1.3,p.y-line); w*=1.-smoothstep(17.5,20.5,z)*step(-14.,p.x)*step(p.x,60.)*step(-34.,p.y)*step(0.,p.y+11.+(z-17.)*.5);
 w*=smoothstep(-80.,-70.,p.x); vec3 c=mix(back*(1.+.45*smoothstep(12.,-2.,p.y)),white,w); c*=1.-.28*smoothstep(38.,47.,p.y); c*=1.-.35*smoothstep(43.,52.,z);
 for(int i=0;i<5;i++){ float x=37.+float(i)*3.6; c*=1.-.72*smoothstep(1.,.25,abs(p.x-x-.12*p.y))*smoothstep(10.,7.5,abs(p.y+1.5))*step(6.,z); }
 float j=length(vec2(p.x-72.,z*.95))-8.6; c=mix(c,vec3(.10,.07,.07),smoothstep(1.,.3,abs(j))*smoothstep(66.,71.,p.x+z*.35)*step(p.y,-2.)*.9);
 c=mix(c,vec3(.03),smoothstep(1.3,.6,length(vec3(p.x-85.,p.y+1.2,z-5.2))));   // nostril
 c*=.9+.24*nz; float e=eyeAt(p); c=mix(c,back*.6,smoothstep(3.4,2.1,e)*.7); return e<2.05?vec3(.006):c*tone; }
`;
const CSS = `#c3d .c3shark { position: absolute; z-index: 1; pointer-events: none; left: var(--il); top: var(--tt); display: flex; align-items: center; gap: 6px; padding: 0 12px 0 10px; height: 30px; box-sizing: border-box; border-radius: 15px; background: rgba(16,22,44,.66); color: #fff; font-family: var(--display); font-weight: 800; font-size: 15px; white-space: nowrap; } #c3d .c3shark[hidden] { display: none; } #c3d .c3shark svg { width: 18px; height: 18px; } #c3d .c3shark.near { background: #c23a2e; }`;
export async function makeShark(S, scene, W, FOAM, small) {
  const geo = (await load("shark.bin")).shark, pic = drawn(scene, geo, 1, "shark", COAT, SWISH, new Float32Array([1, 0]));
  const q = { i: 0, s: SIZE / 80, big: 2, on: false, r: 2.1, x: 0, z: 0, y: -40, v: 0, vy: 0, a: 0, w: 0, pitch: 0, roll: 0, ph: 0, beat: 0.5, arch: 0, side: 0, see: 0 }; S.herd.push(q);   // dolphins and orcas simply make room for it
  const box = S.o.el, style = document.createElement("style"), pill = document.createElement("div"); style.textContent = CSS; pill.className = "c3shark"; pill.hidden = true; pill.innerHTML = '🦈 <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 18-8-4.5L4 20z" fill="currentColor"/></svg><span></span>'; box.append(style, pill); (S.off = S.off || []).push(() => { style.remove(); pill.remove(); }); const arrow = pill.querySelector("svg"), far = pill.querySelector("span");
  let st = "away", t = 0, wait = mix(FIRST[0], FIRST[1], R()), pass = 0, side = 1, kind = "", beat = 0, dodged = 0, warm = 3, told = 0;
  const bed = (x, z) => W.height(x, z), deep = (x, z) => bed(x, z) < -2, ramp = (x, z) => (W.PL.floats || []).some(f => Math.hypot(x - f[0], z - f[1]) < f[4] * 0.6 + 4), go = s => { st = s; t = 0; };
  const drum = k => { try { S.o.snd.tone("sine", 74, 46, 0.17, 0.05 + 0.09 * k); S.o.snd.tone("sine", 66, 42, 0.15, 0.04 + 0.06 * k, { at: 0.2 }); } catch (e) {} };   // a heart beat, faster when it is near
  const spray = (n, k) => { const y = wave(q.x, q.z); for (let i = 0; i < n; i++) { const a = R() * 6.28, u = (0.4 + R()) * k; S.dust.add(q.x + Math.cos(a) * 0.5, y + 0.05, q.z + Math.sin(a) * 0.5, Math.cos(a) * u, (1 + R() * 2) * k, Math.sin(a) * u, 0.8, 0.12, 0.7, FOAM, 0.5, 1, 8); } };
  function end(next) { st = "away"; t = 0; q.on = false; q.see = 0; q.y = -40; pass = 0; wait = next === undefined ? mix(NEXT[0], NEXT[1], R()) : next; pill.hidden = true; pic.show(false); }
  function place(b, v) {   // where the next pass starts: always in front or beside, where you can see it come
    const h = v > 2.4 ? Math.atan2(b.vz, b.vx) : b.a; for (let k = 0; k < 10; k++) { kind = v < 5 ? "ahead" : k > 5 ? "ahead" : (pass + (k > 2 ? 1 : 0)) % 2 ? "side" : "ahead"; side = R() < 0.5 ? -1 : 1; const a = kind === "ahead" ? h + side * (0.12 + R() * 0.3 + k * 0.05) : h + side * 1.15, d = kind === "ahead" ? clamp(v * 2.7, 24, 58) : 9.5, x = b.x + Math.cos(a) * d, z = b.z + Math.sin(a) * d;
      if (deep(x, z) && deep((x + b.x) / 2, (z + b.z) / 2) && !ramp(x, z)) { q.x = x; q.z = z; q.y = Math.max(wave(x, z) - 3.4, bed(x, z) + 0.8); q.vy = 0; q.a = kind === "ahead" ? Math.atan2(b.z - z, b.x - x) : h; q.v = kind === "ahead" ? 4 : v; q.w = q.pitch = q.roll = q.see = 0; return true; } } return false;
  }
  function miss(b, text) { dodged++; if (text) S.say(text, 1500); go("dive"); }
  const me = { q, get state() { return st; }, get dodged() { return dodged; }, call() { wait = 0; },
    step(dt) {
      const b = S.b; if (!b || !(dt > 0)) return; if (warm > 0 && !--warm && !q.on) pic.show(false); if (!S.sea || !swims(W.PL)) { if (st !== "away") end(60); return; }
      dt = Math.min(dt, 0.05); t += dt; const v = Math.hypot(b.vx, b.vz), O = S.pod && S.pod.orcas, calm = !!S.fish && S.fish.calm, busy = b.fall || S.foot || (O && O.on) || calm;   // nobody is bothered while they are fishing or at anchor
      if (st === "away") { if (v > 3.5) wait -= dt; if (wait > 0 || busy || v < 4 || !deep(b.x, b.z) || !place(b, v)) return; q.on = true; dodged = 0; go("rise"); pic.show(true); if (S.t - told > 1) { told = S.t; S.say("A shark! Steer out of its way 🦈", 2600); } beat = 0; }
      const dx = b.x - q.x, dz = b.z - q.z, d = Math.hypot(dx, dz), y0 = wave(q.x, q.z), C = Math.cos(b.a), Z = Math.sin(b.a), hot = st === "rise" || st === "pace" || st === "rush"; let want = q.v, to = q.a, quick = 1, level = -0.5;   // back just under the water, the fin above it
      if (hot && (b.fall || S.foot || calm)) go("dive"); else if (hot && bed(b.x, b.z) > -1.5) { S.say("Shallow water, you're safe! 👍", 1800); pass = PASSES; go("dive"); }
      if (st === "rise") { if (t > 0.7) go(kind === "side" ? "pace" : "rush"); if (kind === "side") { want = v; to = v > 1 ? Math.atan2(b.vz, b.vx) : q.a; } else { want = 7; to = Math.atan2(dz, dx); } q.see = Math.min(1, q.see + dt * 2.5); }
      else if (st === "pace") {   // beside you, a little ahead, for you to see
        const h = v > 1 ? Math.atan2(b.vz, b.vx) : b.a, tx = b.x + Math.cos(h) * 5.5 - Math.sin(h) * side * 7.5, tz = b.z + Math.sin(h) * 5.5 + Math.cos(h) * side * 7.5, ux = b.vx + (tx - q.x) * 1.4, uz = b.vz + (tz - q.z) * 1.4; want = Math.min(34, Math.hypot(ux, uz)); to = Math.atan2(uz, ux); quick = 2.4; if (t > 1.9) go("rush"); }
      else if (st === "rush") {
        level = -0.42; const ahead = Math.cos(q.a) * dx + Math.sin(q.a) * dz, lead = clamp(d / (q.v + v + 1), 0, 1.2) * (kind === "side" ? 0.85 : 0.8); if (d > (kind === "side" ? 3.4 : 9)) to = Math.atan2(dz + b.vz * lead, dx + b.vx * lead); quick = kind === "side" ? 1.25 : 0.5; want = kind === "side" ? v + 2.5 : 8.5;   // close by it no longer steers: that is your chance
        const o = S.boat ? 1.7 : 0.4; let near = 99; for (const u of [0.9, 0.2, -0.6]) for (const k of [-o, 0, o]) near = Math.min(near, Math.hypot(q.x + Math.cos(q.a) * u * SIZE - b.x - C * k, q.z + Math.sin(q.a) * u * SIZE - b.z - Z * k));
        if (near < (S.boat ? 1.45 : 1.05) && b.y - y0 < 0.95) { const n = d || 1; S.nudge(b, dx / n, dz / n); spray(small ? 10 : 18, 1.6); S.say(S.boat ? "Bonk! It only bumped the boat 🦈" : "Bonk! Only a bump. Climb back on 🦈", 2400); pass = PASSES; dodged = -9; go("dive"); }
        else if (t > 1 && ahead < -1.5 || t > (kind === "side" ? 3.6 : 9) || d > 75) miss(b, pass < PASSES - 1 ? ["Nicely dodged!", "Missed you! Keep going"][pass % 2] : ""); else if (!deep(q.x + Math.cos(q.a) * 4, q.z + Math.sin(q.a) * 4) || ramp(q.x + Math.cos(q.a) * 4, q.z + Math.sin(q.a) * 4) || S.near(q.x, q.z).some(p => Math.hypot(p.x - q.x, p.z - q.z) < (p.r || 1) + 2)) miss(b, "");
      } else if (st === "dive") { level = -4; want = 7; const k = Math.sign(Math.cos(q.a) * -dz + Math.sin(q.a) * dx) || 1; to = q.a + k * 0.6; quick = 1.2; if (t > 0.5) q.see = Math.max(0, q.see - dt * 1.4); if (t > 1.6) { pass++; if (pass >= PASSES) { if (dodged >= PASSES) S.say("The shark gave up. Well dodged! 🎉", 2400); return end(); } if (busy) return end(90); if (t > 3 + R()) { pass %= PASSES; if (deep(b.x, b.z) && place(b, v)) go("rise"); else return end(90); } else pass--; } }
      const e = turn(to - q.a); q.w += (clamp(e * 3, -quick, quick) - q.w) * ease(7, dt); q.a += q.w * dt; q.v += clamp(want - q.v, -9 * dt, 14 * dt); q.x += Math.cos(q.a) * q.v * dt; q.z += Math.sin(q.a) * q.v * dt;
      const y1 = wave(q.x, q.z); q.y += y1 - y0;   // up and down with the swell
      const lo = Math.max(level, Math.min(-0.5, bed(q.x, q.z) - y1 + 0.9)), rel = q.y - y1; q.vy += ((lo - rel) * 12 - q.vy * 5.6) * dt; q.y += q.vy * dt; q.pitch += (clamp(Math.atan2(q.vy, Math.max(q.v, 4)), -0.6, 0.5) - q.pitch) * ease(6, dt); q.roll += (clamp(-q.w * 0.35, -0.5, 0.5) - q.roll) * ease(4, dt); q.side += (clamp(q.w * 0.14, -0.2, 0.2) - q.side) * ease(5, dt); q.beat += (clamp(0.35 + (want - q.v) * 0.05 + q.v * 0.02, 0.35, 0.95) - q.beat) * ease(5, dt); q.ph += (4 + Math.min(9, q.v * 0.5)) * dt;
      if (rel > -0.75 && q.v > 2 && R() < dt * (small ? 22 : 38)) { const o = R() < 0.5 ? 1 : -1; S.dust.add(q.x + Math.cos(q.a) * 0.35, y0 + 0.05, q.z + Math.sin(q.a) * 0.35, Math.cos(q.a) * q.v * 0.3 - Math.sin(q.a) * o * 1.3, 0.5 + R() * 0.7, Math.sin(q.a) * q.v * 0.3 + Math.cos(q.a) * o * 1.3, 0.8, 0.12, 0.6, FOAM, 0.55, 1.2, 5); }   // the fin cuts through the water
      const now = st === "rise" || st === "pace" || st === "rush"; if (pill.hidden === now) pill.hidden = !now; if (now) { const c = S.cam.matrixWorld.elements, view = Math.atan2(-c[10], -c[8]), a = turn(Math.atan2(-dz, -dx) - view); arrow.style.transform = "rotate(" + (a * 57.3).toFixed(0) + "deg)"; const m = Math.max(1, Math.round(d)) + " m"; if (far.textContent !== m) far.textContent = m; pill.classList.toggle("near", d < 14); beat -= dt; if (beat < 0) { const k = clamp(1.2 - d / 45, 0, 1); drum(k); beat = mix(1.05, 0.5, k); } }
      pic.draw([q], S.t);
    } };
  q.see = 0; pic.draw([q], 0); return me;
}
