// Real hair for Floyd: thousands of single strands grown from the scalp, combed by a style, bunched into locks, lit and drawn with a depth test
// over the sculpted head. Runs inside sculpt.html. Head space: y up, face towards +z.
const HAIR = (() => {
  const V = (x, y, z) => [x, y, z], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]);
  const nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const SC = [0, 4.1, -1.3], SR = [7.6, 8.2, 9.0];   // the skull
  const ell = (p, c, r) => Math.hypot((p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]);
  // how far outside the bare head a point is (the same shapes as faceD and hairline in the sculpt), and which way is out
  const sd = (p, cx, cy, cz, a, b, c) => { const x = p[0] - cx, y = p[1] - cy, z = p[2] - cz, k = Math.hypot(x / a, y / b, z / c), m = Math.hypot(x / a / a, y / b / b, z / c / c); return k * (k - 1) / Math.max(m, 1e-4); }, smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
  const neck = p => { const a = [0, -1, -3.0], d = [0, -11, 1.2], q = [p[0], p[1] - a[1], p[2] - a[2]], t = cl((q[1] * d[1] + q[2] * d[2]) / (d[1] * d[1] + d[2] * d[2])); return Math.hypot(q[0], q[1] - d[1] * t, q[2] - d[2] * t) - mix(5.3, 4.9, t); };
  const skull = p => smin(smin(sd(p, 0, 4, -1.2, 7.5, 7.9, 8.7), sd(p, 0, -1.3, 2.3, 6.3, 7.5, 6.1), 3), neck(p), 3);
  const out = p => { const e = .1, f = (x, y, z) => skull([p[0] + x, p[1] + y, p[2] + z]); return nrm([f(e, 0, 0) - f(-e, 0, 0), f(0, e, 0) - f(0, -e, 0), f(0, 0, e) - f(0, 0, -e)]); };
  const push = (p, g) => { const d = skull(p); if (d < g) { const n = out(p); for (let i = 0; i < 3; i++) p[i] += n[i] * (g - d); } return p; };
  const onScalp = (p, o) => { const x = Math.abs(p[0]); if (ell(p, [0, -2.9 - (o.low || 0), 8.6], [7.3, 9.9, 8.4]) < 1) return false; if (ell([x, p[1], p[2]], [7.6, -1.4, -.2], [1.9, 2.9, 2.2]) < 1) return false; return p[1] > (o.nape || -3.6) - .05 * p[2]; };
  // side: 0 on top of the head, 1 on the sides and back below the line where a barber would start the clippers
  const sideOf = p => ss(1.2, -1.2, p[1] - 7.4 + .12 * (p[2] + 2) + .0 * p[0]);
  // each style answers, for a root: how long, which way it grows, where it is combed, how much it droops, curls and bunches
  const STYLES = {
    swept: { name: "Swept back", n: 15000, g: 260, strand(p, r) { const s = sideOf(p), f = ss(-4, 7, p[2]); return { L: mix(8.5 + 4.5 * f, 2.6, s) * (.85 + .3 * r()), up: mix(.9 + .8 * f, .12, s), flow: [p[0] * .05 + (r() - .5) * .25, mix(.42 * f - .12, -.55, s), -1], turn: mix(.17, .5, s), grav: .012, wave: .35, clump: .7 }; } },
    crop: { name: "Messy crop", n: 17000, g: 340, low: -.3, strand(p, r) { const s = sideOf(p), f = ss(-6, 5, p[2]); return { L: mix(4.4 + 2.0 * f, 2.0, s) * (.75 + .5 * r()), up: mix(.95 - .35 * f, .15, s), flow: [(r() - .5) * 1.1 + .35, mix(.1 - .5 * f, -.9, s), mix(.8, -.35, s)], turn: .22, grav: mix(.03, .085, f), wave: .5, clump: .8 }; } },
    // short back and sides: a number 2 all over at the shortest (about 6 mm, the scalp just showing through), longer little by little going up,
    // neat and flat over the crown, and only the fringe at the front is long and messy. v: height up the head
    fade: { name: "Messy fringe, number 2 fade", n: 60000, g: 720, low: -.3, nape: -5.4, thin: p => { const v = p[1] - .12 * p[2]; return mix(ss(-5, -3.4, v) * mix(.6, 1, ss(-3, 5, v)), .7, ss(8, 11, v)); }, strand(p, r) {
      const v = p[1] - .12 * p[2], u = cl((v + 1) / 12.5), top = ss(4, 12.5, v), k = ss(1.2, 5, p[2]) * ss(5.8, 8.2, v), low = 1 - ss(-4, 7.5, v);
      return { L: mix(.5 + 2.1 * u ** 1.6, 6.6, k) * mix(.92 + .16 * r(), .55 + .85 * r(), k), up: mix(mix(.3, .14, u), .8 + 1.1 * r(), k), flow: [(r() - .5) * mix(.14, 2.6, k) + .35 * k, mix(mix(-.8, -.12, top), -.22, k), mix(mix(-.4, .9, top), .85, k)],
        turn: .22, grav: mix(.004, .06, k), wave: mix(.02, .5, k), clump: mix(.06 + .2 * top, .86, ss(.25, .9, k)), gap: mix(.12, 1, k), root: mix(.9, .5, Math.max(k, top * .7)), skin: .85 * low, lite: mix(.3, .12, top) * (1 - k) + .35 * k * (1 - ss(9, 11, v)), tip: .55 * (1 - k), see: mix(.26, 1, ss(-4, 7, v)), v, flat: (1 - k) * mix(1, .75, top) }; } },
    // Azure Flames: thick, choppy and messy, falling to the eyebrows with a loose parting, black at the roots and ice white to pale blue at the ends
    frost: { name: "Black with ice blue ends", n: 34000, g: 430, low: -.5, nape: -6, strand(p, r) {
      const f = ss(-1, 5, p[2]), hi = ss(3, 11, p[1]), x = p[0] + 1.2, sx = x > 0 ? 1 : -1, mid = Math.min(1, Math.abs(x) / 5);
      return { L: mix(mix(6.0, 10.5, hi), mix(5.6, 10.6, hi), f) * (.72 + .42 * r()), up: mix(.22, .75 + .4 * r(), hi) * (1 - .6 * ss(10, 12.5, p[1])), flow: [sx * mix(.12, .85, mid) + (r() - .5) * .7, mix(-1.1, -.45, hi), mix(-.6, 1.0, f) * mix(.5, 1, hi) + (r() - .5) * .35],
        turn: .16, grav: mix(.05, .12, hi), wave: .8, clump: .95, root: .75, frost: r() < .18 ? .66 + .2 * r() : .24 + .26 * r() }; } },
    knot: { name: "Samurai top knot", n: 16000, g: 200, knot: 1, strand(p, r) { const K = [0, 12.2, -8.0], d = [K[0] - p[0], K[1] - p[1], K[2] - p[2]], D = len(d); return { L: D * 1.12, up: .06, to: K, flow: nrm(d), turn: .4, grav: 0, wave: .12, clump: .4 }; } },
    long: { name: "Long and flowing", n: 20000, g: 250, strand(p, r) { const f = ss(-3, 6, p[2]), lo = ss(6, -2, p[1]); return { L: mix(16.5 + 3 * f, 10, lo) * (.85 + .3 * r()), up: (.75 + .5 * f) * ss(4, 11, p[1]) + .1, flow: [p[0] * .04 + (r() - .5) * .22, mix(-.02, -.7, lo), -1], turn: .17, grav: .062, wave: 1.2, clump: .74 }; } },
    tousled: { name: "Soft spikes", n: 17000, g: 170, strand(p, r) { const s = sideOf(p), f = ss(-5, 6, p[2]); return { L: mix(5.4 + 1.6 * f, 2.3, s) * (.8 + .4 * r()), up: mix(1.5, .18, s), flow: [p[0] * .08 + (r() - .5) * .55, mix(.6, -.5, s), mix(-.75 + .4 * f, -.9, s)], turn: .14, grav: .0, wave: .3, clump: .9 }; } },
    curls: { name: "Short curls", n: 26000, g: 760, strand(p, r) { const s = sideOf(p); return { L: mix(5.0, 2.8, s) * (.8 + .4 * r()), up: mix(1.1, .4, s), flow: [p[0] * .12 + (r() - .5) * .5, .35, (p[2] + 1) * .1 + (r() - .5) * .5], turn: .06, grav: .05, wave: .3, clump: .66, curl: mix(.8, .55, s) }; } }
  };
  const under = v => { const k = cl(ss(-4.2, 6.6, v)), a = ss(1, 7, v); return [0, 1, 2].map(i => mix([.74, .46, .32][i], mix([.27, .165, .105][i], [.15, .085, .048][i], a), k)); };   // colour of the stubbly scalp there
  const SEG = 18;
  function grow(root, q, r) {
    const n = out(root), f = nrm(q.flow); let d = nrm(add([f[0] * .5, f[1] * .5, f[2] * .5], n, q.up)), p = root.slice(); const P = [p.slice()], h = q.L / SEG, ph = r() * 6.3, gap = (.15 + .9 * r()) * (q.gap || 1);
    let e1 = nrm([n[1], -n[0], .2]), e2 = nrm([n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]]); const axis = p.slice(), hand = r() < .5 ? 1 : -1;
    for (let i = 1; i <= SEG; i++) {
      const t = i / SEG; let w = f; if (q.to) w = nrm(add(q.to, axis, -1)); d = nrm(add(d, add(w, d, -1), q.turn)); d[1] -= q.grav * (1 + t * 2); d = nrm(d); for (let k = 0; k < 3; k++) axis[k] += d[k] * h; push(axis, gap);
      if (q.curl) { const a = ph + hand * t * q.L * 1.6, R = q.curl * ss(0, .25, t); p = add(add(axis, e1, Math.cos(a) * R), e2, Math.sin(a) * R); push(p, .1); }
      else { const a = ph + t * q.L * .42; p = add(axis, e1, Math.sin(a) * q.wave * t); push(p, gap * .6); }
      P.push(p.slice());
    }
    return P;
  }
  function build(id) {
    const S = STYLES[id], r = rng(77), roots = k => { const L = []; while (L.length < k) { const u = nrm([r() * 2 - 1, r() * 2 - 1, r() * 2 - 1].map(x => x)); const p = [SC[0] + u[0] * 16, SC[1] + u[1] * 16, SC[2] + u[2] * 16]; for (let i = 0; i < 24; i++) { const d = skull(p); for (let k = 0; k < 3; k++) p[k] -= u[k] * d * .85; } if (S.thin && r() > S.thin(p)) continue; if (onScalp(p, S)) L.push(p); } return L; };
    const G = roots(S.g).map(p => { const q = S.strand(p, r); return { p, q, P: grow(p, q, r) }; }), out = [];
    for (const p of roots(S.n)) {
      let b = 1e9, g = null; for (const o of G) { const d = (o.p[0] - p[0]) ** 2 + (o.p[1] - p[1]) ** 2 + (o.p[2] - p[2]) ** 2; if (d < b) { b = d; g = o; } }
      const c = g.q.clump * (r() < .06 ? .3 : 1), o = add(p, g.p, -1), P = [], cut = (.72 + .28 * Math.sqrt(r())) * (g.q.gap ? Math.min(1, S.strand(p, r).L / g.q.L) : 1), jx = r() - .5, jy = r() - .5, jz = r() - .5, fr = .5 + r();
      for (let i = 0; i <= SEG; i++) { const t = i / SEG, u = t * cut * SEG, a = Math.min(SEG - 1, Math.floor(u)), m = u - a, A = g.P[a], B = g.P[a + 1], k = 1 - c * ss(0, .95, t), z = .55 * t * fr * (1 - .6 * c) * Math.min(1, g.q.L / 4);
        const w = [mix(A[0], B[0], m) + o[0] * k + jx * z, mix(A[1], B[1], m) + o[1] * k + jy * z, mix(A[2], B[2], m) + o[2] * k + jz * z]; P.push(push(w, S.thin ? .03 : .12)); }
      out.push({ P, tone: mix(.74 + .34 * r() + (g.q.L * 7 % 1) * .2, .68 + .72 * r() ** 1.5, g.q.flat || 0), wt: g.q.flat ? 1 - .93 * g.q.flat : 1, w: .085, root: g.q.root, frost: g.q.frost, skin: S.thin ? S.strand(p, r).skin : 0, see: S.thin ? S.strand(p, r).see : 1, tip: S.thin ? S.strand(p, r).tip : 0, lite: S.thin ? S.strand(p, r).lite : 0, under: under(p[1] - .12 * p[2]) });
    }
    if (S.knot) {   // the bun: a ball of wound hair, a tail of loose ends, held by a gold ring
      const K = [0, 12.6, -8.4], A = nrm([0, .62, -.78]), e1 = [1, 0, 0], e2 = nrm([0, A[2], -A[1]]);
      for (let i = 0; i < 4200; i++) { const a0 = r() * 6.3, tilt = (r() - .5) * 1.1, R = 2.5 + .6 * r(), v = (r() * 2 - 1), P = [], h0 = v * 2.0; for (let j = 0; j <= SEG; j++) { const a = a0 + j / SEG * 2.6, rr = Math.sqrt(Math.max(.05, 1 - (h0 / 3) ** 2)) * R, h = h0 + Math.sin(a + tilt * 3) * tilt * .8 + 2.4; P.push([0, 1, 2].map(k => K[k] + A[k] * h + e1[k] * Math.cos(a) * rr + e2[k] * Math.sin(a) * rr)); } out.push({ P, tone: .8 + .35 * r(), w: .085 }); }
      for (let i = 0; i < 900; i++) { const a = r() * 6.3, R = 1.3 * Math.sqrt(r()), P = [], l = 5 + 3 * r(), sx = (r() - .5) * 1.8; for (let j = 0; j <= SEG; j++) { const t = j / SEG; P.push([K[0] + Math.cos(a) * R * (1 + t * .5) + sx * t, K[1] + 3.6 + l * .35 * t - 6.5 * t * t, K[2] - 3.8 + Math.sin(a) * R - l * t]); } out.push({ P, tone: .85 + .3 * r(), w: .085 }); }
      for (let i = 0; i < 420; i++) { const s = i % 2 ? 1 : -1, P = [], g = r(), x0 = s * (4.2 + g * 1.6), l = 8 + 5 * r(), b = (r() - .5) * .9; for (let j = 0; j <= SEG; j++) { const t = j / SEG; P.push(push([x0 + s * ((2.9 - g * .9) * Math.sin(t * 2.0) + b * t * (1 - .5 * t)), 9.4 - g * 1.2 - (l + 2) * t, 5.2 - g * .8 + 1.7 * Math.sin(t * 2.6) + .5 * Math.sin(t * 7.) * t + b * .4], .2)); } out.push({ P, tone: .9 + .25 * r(), w: .08 }); }
      for (let i = 0; i < 5200; i++) { const a = i / 5200 * 6.2832, v = (i % 26) / 26 * 1.5, P = []; for (let j = 0; j <= SEG; j++) { const b = a + j * .006; P.push([0, 1, 2].map(k => K[k] + A[k] * (v - .9) + (e1[k] * Math.cos(b) + e2[k] * Math.sin(b)) * (2.05 + .25 * Math.sin(v / 1.5 * 3.14)))); } out.push({ P, tone: 1, w: .1, gold: 1 }); }
    }
    return out;
  }
  // head: colours (w*h*4, straight from the sculpt), depth: z of each pixel (-99 = empty), K = how many times finer than the final picture
  function draw(head, depth, w, h, box, yaw, id, base) {
    const S = build(id), px = w / (box[2] - box[0]), c = Math.cos(yaw), s = Math.sin(yaw), key = nrm([.42, .62, .72]), rim = nrm([-.7, .5, -.35]), Vw = [0, 0, 1];
    for (const o of S) o.P = o.P.map(p => [c * p[0] + s * p[2], p[1], -s * p[0] + c * p[2]]);
    const N = 96, B = .5, O = 24, vox = new Float32Array(N * N * N), at = (x, y, z) => { const i = Math.floor((x + O) / B), j = Math.floor((y + O - 4) / B), k = Math.floor((z + O) / B); return i < 0 || j < 0 || k < 0 || i >= N || j >= N || k >= N ? -1 : i + N * (j + N * k); };
    for (const o of S) for (const p of o.P) { const i = at(p[0], p[1], p[2]); if (i >= 0) vox[i] += STYLES[id].thin ? .8 * o.wt : 15000 / S.length; }
    { const tmp = new Float32Array(vox.length); for (const st of [1, N, N * N]) { for (let i = st; i < vox.length - st; i++) tmp[i] = (vox[i - st] + 2 * vox[i] + vox[i + st]) / 4; vox.set(tmp); } }
    const den = (x, y, z) => { x = (x + O) / B - .5; y = (y + O - 4) / B - .5; z = (z + O) / B - .5; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); if (i < 0 || j < 0 || k < 0 || i >= N - 1 || j >= N - 1 || k >= N - 1) return 0; const u = x - i, v = y - j, w = z - k, q = i + N * (j + N * k), l = (a) => mix(mix(vox[a], vox[a + 1], u), mix(vox[a + N], vox[a + N + 1], u), v); return mix(l(q), l(q + N * N), w); };
    const thick = (p, d, n, h0) => { let q = 0; for (let i = 1; i <= n; i++) { const t = h0 + i * .55; q += den(p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t); } return q; };
    const inSkull = p => { const q = [c * p[0] - s * p[2], p[1], s * p[0] + c * p[2]]; return ell(q, SC, SR) < .98; };
    // the hair shades the face a little
    const out = new Float32Array(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, z = depth[i]; if (z < -90) continue; const p = [box[0] + (x + .5) / px, -box[1] - (y + .5) / px, z], k = .62 + .38 * Math.exp(-.012 * thick(p, key, 12, .3)); for (let j = 0; j < 3; j++) out[i * 4 + j] = head[i * 4 + j] / 255 * k; out[i * 4 + 3] = head[i * 4 + 3] / 255; }
    const zb = Float32Array.from(depth); S.sort((a, b) => (a.tip || 0) - (b.tip || 0));   // solid hairs first, then the see-through ones
    for (const o of S) {
      const n = o.P.length - 1;
      for (let i = 0; i < n; i++) {
        const a = o.P[i], b = o.P[i + 1], t = i / n, T = nrm(add(b, a, -1)), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
        let sh = Math.exp(-.026 * thick(m, key, 14, .5)); { for (let q = 1; q < 9; q++) if (inSkull(add(m, key, q * 1.3))) { sh *= .25; break; } } if (o.lite) sh = mix(sh, 1, o.lite); const ao = Math.exp(-.014 * (thick(m, Vw, 7, .4) + thick(m, [0, 1, 0], 7, .4)));
        const tl = dot(T, key), dif = mix(Math.sqrt(Math.max(0, 1 - tl * tl)), 1, STYLES[id].thin ? .45 : 0), H = nrm(add(key, Vw)), th = dot(T, H) + .06 * (o.tone - 1), sp = Math.pow(Math.max(0, 1 - th * th), 60), sp2 = Math.pow(Math.max(0, 1 - (th + .13) ** 2), 14), tr = dot(T, rim), rm = Math.pow(Math.max(0, 1 - tr * tr), 6) * Math.exp(-.02 * thick(m, rim, 10, .5));
        const root = mix(o.root || .42, 1, ss(0, .55, t)), col = [0, 1, 2].map(k => { if (o.gold) { const g = [.78, .47, .10][k]; return g * (.25 + .75 * dif * sh) + sp * sh * g * 1.6 + .1 * g * rm; } const al = mix(o.frost ? mix(base[k], mix([.80, .84, .90][k], [.36, .66, .98][k], ss(.62, 1, t)), ss(o.frost, o.frost + .34, t)) * o.tone : base[k] * o.tone, o.under ? o.under[k] : 0, o.skin || 0) * root; return al * ([1.0, .96, .9][k] * dif * (.10 + .90 * sh) * .95 + [.20, .235, .30][k] * (.2 + .8 * ao)) + (sp * .26 * Math.min(1, base[k] * 1.5) + sp2 * .10 * base[k]) * sh * (1 - .9 * (o.skin || 0)) + rm * .10 * Math.min(1, base[k] * 2) * (1 - .8 * (o.skin || 0)) * [.8, .95, 1.15][k]; }).map(v => { v = v * (2.51 * v + .03) / (v * (2.43 * v + .59) + .14) * 1.02; return Math.pow(cl(v), 1 / 2.1); });
        const X0 = (a[0] - box[0]) * px, Y0 = (-box[1] - a[1]) * px, X1 = (b[0] - box[0]) * px, Y1 = (-box[1] - b[1]) * px, L = Math.max(1, Math.ceil(Math.hypot(X1 - X0, Y1 - Y0))), wd = Math.max(1, o.w * px * (o.gold ? 1 : mix(1, .35, t * t))), e = Math.max(0, wd / 2 - .5);
        for (let j = 0; j < L; j++) { const u = j / L, x = X0 + (X1 - X0) * u, y = Y0 + (Y1 - Y0) * u, z = a[2] + (b[2] - a[2]) * u; for (let yy = Math.floor(y - e); yy <= Math.floor(y + e); yy++) for (let xx = Math.floor(x - e); xx <= Math.floor(x + e); xx++) { if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const q = yy * w + xx; if (z > zb[q]) { const sv = (o.see ?? 1) * (1 - (o.tip || 0) * ss(.25, 1, t)), A = out[q * 4 + 3] > 0 && sv < 1 ? sv : 1; if (A === 1) zb[q] = z; for (let k = 0; k < 3; k++) out[q * 4 + k] = mix(out[q * 4 + k], col[k], A); out[q * 4 + 3] = Math.max(out[q * 4 + 3], sv); }/* the shortest hairs are see-through, so the skin fades into them */ } }
      }
    }
    return out;
  }
  function shrink(o, w, h, K) { const W = w / K, Hh = h / K, d = new ImageData(W, Hh); for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { let r = 0, g = 0, b = 0, a = 0; for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) { const q = ((y * K + j) * w + x * K + i) * 4, A = o[q + 3]; r += o[q] * A; g += o[q + 1] * A; b += o[q + 2] * A; a += A; } const k = (y * W + x) * 4; if (a) { d.data[k] = r / a * 255; d.data[k + 1] = g / a * 255; d.data[k + 2] = b / a * 255; d.data[k + 3] = a / (K * K) * 255; } } return d; }
  return { STYLES, draw, shrink };
})();
