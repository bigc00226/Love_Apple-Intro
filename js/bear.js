/* bear.js — the two bears: sculpt, faces, hands, and the rig that poses them. */
(() => {
  const S = window.Story, { D, sculpt, decal, stroke, kit, toy, group, G, col, INK, clamp, lerp, seg, smooth, once } = S;
  const { sin, cos, abs, sqrt, max, min, PI } = Math, T3 = THREE;
  const WHITE = '#fffdfa', PINK = '#f7a6a8', SUIT = '#46464d', LAPEL = '#55555e', NAVY = '#2f2f35', RED = '#ea4a36', TONGUE = '#f9a7a0', TIE = '#2b7cd0';
  const mixc = (() => { const c = new T3.Color(); return (a, b, k) => c.copy(col(a)).lerp(col(b), k); })();

  /* ---------- sculpts ---------- */
  const headF = (x, y, z) => {
    const ax = abs(x), sx = sqrt(x * x + 0.012);
    let d = D.smin(D.ell(x, y - 0.04, z, 0.74, 0.6, 0.61), D.ell(sx - 0.29, y + 0.17, z - 0.05, 0.48, 0.42, 0.49), 0.25);
    d = D.smin(d, D.ell(x, y + 0.13, z - 0.55, 0.17, 0.12, 0.11), 0.14);
    d = D.smin(d, D.ell(ax - 0.5, y - 0.5, z + 0.02, 0.215, 0.215, 0.14), 0.07);
    return D.smax(d, -D.ell(ax - 0.52, y - 0.525, z - 0.222, 0.15, 0.15, 0.115), 0.05);
  };
  const headC = (x, y, z) => {
    const ax = abs(x);
    if (z > 0) { const e = sqrt(((ax - 0.385) / 0.17) ** 2 + ((y + 0.135) / 0.105) ** 2); return mixc('#ffa7a9', WHITE, smooth(seg(e, 0.1, 1.05))); }
    return col(WHITE);
  };
  const furF = (x, y, z) => {
    let d = D.smin(D.ell(x, y - 0.7, z, 0.47, 0.46, 0.41), D.ell(x, y - 1.05, z, 0.36, 0.3, 0.31), 0.2);
    return D.smin(d, len3(x, y - 0.5, z + 0.43) - 0.1, 0.06);
  };
  const len3 = (x, y, z) => sqrt(x * x + y * y + z * z);
  const suitF = (x, y, z) => {
    const fl = 1 + 0.1 * clamp((0.75 - y) / 0.4);
    let d = D.smin(D.ell(x / fl, y - 0.74, z / fl, 0.5, 0.52, 0.43), D.ell(x, y - 1.06, z, 0.4, 0.3, 0.33), 0.2);
    return D.smax(d, 0.4 - y, 0.06);
  };
  const seatF = (x, y, z) => D.smin(D.ell(x, y - 0.46, z, 0.43, 0.24, 0.36), 9, 0.1);

  const hands = {
    mitt: (x, y, z) => D.smin(D.ell(x, y - 0.07, z, 0.135, 0.165, 0.12), D.cap(x, y, z, 0.05, 0.02, 0.05, -0.12, 0.1, 0.08, 0.055, 0.05), 0.05),
    flat: (x, y, z) => {
      let d = D.ell(x, y - 0.06, z, 0.058, 0.15, 0.12);
      for (let i = 0; i < 4; i++) d = D.smin(d, D.cap(x, y, z, 0, 0.08, 0.07 - i * 0.048, 0, 0.25 - abs(i - 1.2) * 0.022, 0.06 - i * 0.042, 0.036), 0.022);
      return D.smin(d, D.cap(x, y, z, 0.01, 0.02, 0.1, 0.0, 0.16, 0.13, 0.036), 0.02);
    },
    fist: (x, y, z) => {
      let d = D.ell(x, y - 0.06, z, 0.145, 0.145, 0.115);
      for (let i = 0; i < 4; i++) d = D.smin(d, D.cap(x, y, z, -0.1 + i * 0.066, 0.13, 0.04, -0.1 + i * 0.066, 0.04, 0.095, 0.042), 0.014);
      return D.smin(d, D.cap(x, y, z, -0.12, 0.0, 0.06, 0.02, -0.02, 0.115, 0.042), 0.014);
    },
    thumb: (x, y, z) => {
      let d = D.ell(x - 0.02, y - 0.05, z, 0.14, 0.15, 0.11);
      for (let i = 0; i < 4; i++) d = D.smin(d, D.cap(x, y, z, 0.05, 0.13 - i * 0.062, 0.075, -0.1 + i * 0.006, 0.13 - i * 0.062, 0.075, 0.04), 0.012);
      return D.smin(d, D.cap(x, y, z, 0.05, 0.14, 0.0, 0.02, 0.33, 0.01, 0.06, 0.052), 0.04);
    },
    point: (x, y, z) => {
      let d = D.ell(x, y - 0.05, z, 0.135, 0.14, 0.11);
      for (let i = 1; i < 4; i++) d = D.smin(d, D.cap(x, y, z, -0.08 + i * 0.064, 0.13, 0.04, -0.08 + i * 0.064, 0.04, 0.095, 0.042), 0.014);
      d = D.smin(d, D.cap(x, y, z, -0.12, 0.02, 0.06, 0.03, 0.01, 0.125, 0.04), 0.014);
      return D.smin(d, D.cap(x, y, z, -0.075, 0.12, 0.02, -0.085, 0.36, 0.02, 0.05, 0.046), 0.03);
    },
    ok: (x, y, z) => {
      let d = D.ell(x - 0.04, y - 0.03, z, 0.12, 0.13, 0.09);
      d = D.smin(d, D.torus(x + 0.085, y - 0.13, z - 0.045, 0.078, 0.04), 0.03);
      [[0.0, 0.36], [0.085, 0.37], [0.17, 0.33]].forEach(([a, b], i) => { d = D.smin(d, D.cap(x, y, z, 0.005 + i * 0.05, 0.1, 0, a, b, 0.0, 0.045, 0.042), 0.018); });
      return d;
    },
    open: (x, y, z) => {
      let d = D.ell(x, y - 0.06, z, 0.14, 0.14, 0.085);
      [[-0.09, 0.27], [-0.012, 0.31], [0.068, 0.295], [0.14, 0.235]].forEach(([a, b], i) => { d = D.smin(d, D.cap(x, y, z, -0.075 + i * 0.05, 0.12, 0, a, b, 0, 0.044), 0.02); });
      return D.smin(d, D.cap(x, y, z, -0.08, 0.03, 0.02, -0.2, 0.12, 0.03, 0.044), 0.03);
    },
  };
  const pad = (x, y, z) => {
    if (z < 0.02) return col(WHITE);
    const e = sqrt((x / 0.075) ** 2 + ((y - 0.05) / 0.065) ** 2);
    return mixc(PINK, WHITE, smooth(seg(e, 0.8, 1.1)));
  };
  const parts = {
    head: () => once('head', () => sculpt(headF, [-0.86, -0.72, -0.74], [0.86, 0.82, 0.78], 34, headC)),
    ears: () => once('ears', () => { const k = kit(); [-1, 1].forEach((s) => k.add(decal(shape((q) => q.absellipse(s * 0.522, 0.53, 0.122, 0.122, 0, PI * 2)), headF, S.lite ? 0.017 : 0.006, PINK, { edge: 0.05 }))); return k.geo(); }),
    fur: () => once('fur', () => sculpt(furF, [-0.56, 0.16, -0.62], [0.56, 1.42, 0.5], 24, WHITE)),
    suit: () => once('suit', () => sculpt(suitF, [-0.66, 0.3, -0.56], [0.66, 1.44, 0.56], 26, SUIT)),
    seat: () => once('seat', () => sculpt(seatF, [-0.5, 0.18, -0.42], [0.5, 0.74, 0.42], 16, NAVY)),
    hand: (n) => once('h' + n, () => {
      const k = kit().add(sculpt(hands[n], [-0.3, -0.16, -0.2], [0.3, 0.46, 0.24], 30, n === 'open' ? pad : WHITE));
      return k.geo();
    }),
    lines: (n) => once('l' + n, () => {
      const k = kit(), w = (p) => k.add(stroke(p, 0.0075, INK, hands[n], 0.002, 0.4));
      if (n === 'fist') [-0.067, -0.001, 0.065].forEach((x) => w([[x, 0.135], [x, 0.09], [x, 0.045]]));
      if (n === 'point') [0.016, 0.08].forEach((x) => w([[x, 0.135], [x, 0.09], [x, 0.045]]));
      if (n === 'thumb') [0.099, 0.037, -0.025].forEach((y) => w([[-0.082, y], [-0.03, y], [0.03, y]]));
      return k.geo();
    }),
  };

  /* ---------- face ---------- */
  function shape(fn) { const s = new T3.Shape(); fn(s); return s; }
  const MY = -0.185;
  const mouthShape = (g, tongue) => shape((s) => {
    if (tongue) { s.moveTo(-0.052, MY - 0.125); s.quadraticCurveTo(0, MY - 0.075, 0.052, MY - 0.125); s.quadraticCurveTo(0.035, MY - 0.182, 0, MY - 0.184); s.quadraticCurveTo(-0.035, MY - 0.182, -0.052, MY - 0.125); return; }
    s.moveTo(-0.098 - g, MY + g); s.quadraticCurveTo(-0.045, MY - 0.045 + g, 0, MY - 0.006 + g); s.quadraticCurveTo(0.045, MY - 0.045 + g, 0.098 + g, MY + g);
    s.bezierCurveTo(0.09 + g, MY - 0.12, 0.055 + g, MY - 0.195 - g, 0, MY - 0.197 - g); s.bezierCurveTo(-0.055 - g, MY - 0.195 - g, -0.09 - g, MY - 0.12, -0.098 - g, MY + g);
  });
  const EX = 0.215, EY = -0.02;
  const faceParts = () => once('face', () => {
    const z = S.onSurface(headF, EX, EY, 1.2), f = {};
    const at = (g) => g.translate(0, 0, 0);
    f.z = z;
    const eye = (s) => { const k = kit(); k.add(G.ball(), '#1b1518', [0, 0, 0], [0, s * 0.3, 0], [0.054, 0.071, 0.03]); k.add(G.ball(), '#ffffff', [-0.016, 0.026, 0.024], [0, 0, 0], [0.02, 0.022, 0.012]); k.add(G.ball(), '#ffffff', [0.018, -0.024, 0.025], [0, 0, 0], [0.009, 0.01, 0.007]); return k.geo(); };
    const rel = (g, cx, cy) => at(g).translate(-cx, -cy, -z);
    const st = (pts, cx) => rel(stroke(pts.map(([x, y]) => [cx + x, EY + y]), 0.0165, INK, headF, 0.004), cx, EY);
    f.eye = {};
    [-1, 1].forEach((s) => {
      const c = s * EX, k = kit();
      k.add(st([[0.05 * s, 0.048], [0, 0.026], [-0.048 * s, 0.002]], c)); k.add(st([[0.05 * s, -0.044], [0, -0.022], [-0.048 * s, 0.002]], c));
      f.eye[s] = { open: eye(s), squint: k.geo(), closed: st([[-0.07, 0.012], [-0.036, -0.022], [0, -0.032], [0.036, -0.022], [0.07, 0.012]], c), smile: st([[-0.062, -0.026], [-0.034, 0.014], [0, 0.028], [0.034, 0.014], [0.062, -0.026]], c) };
    });
    f.brow = stroke([[-0.032, 0], [0, 0.008], [0.032, 0]], 0.0105, INK);
    const nz = S.onSurface(headF, 0, -0.098, 1.2), n = kit();
    n.add(G.ball(), '#1b1518', [0, -0.098, nz], [0, 0, 0], [0.05, 0.036, 0.03]); n.add(G.ball(), '#ffffff', [-0.013, -0.086, nz + 0.026], [0, 0, 0], [0.012, 0.007, 0.005]);
    n.add(stroke([[-0.105, MY + 0.012], [-0.062, MY - 0.026], [-0.024, MY - 0.016], [0, MY + 0.014]], 0.0115, INK, headF, 0.004));
    n.add(stroke([[0.105, MY + 0.012], [0.062, MY - 0.026], [0.024, MY - 0.016], [0, MY + 0.014]], 0.0115, INK, headF, 0.004));
    f.nose = n.geo();
    const m = kit(); m.add(decal(mouthShape(0.016), headF, 0.004, INK)); m.add(decal(mouthShape(0), headF, 0.009, RED)); m.add(decal(mouthShape(0, 1), headF, 0.013, TONGUE));
    f.mouth = m.geo().translate(0, -MY, 0);
    return f;
  });

  /* ---------- suit artwork ---------- */
  const poly = (...p) => shape((s) => { p.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); });
  const suitArt = () => once('suitArt', () => {
    const k = kit(), o = { z0: 1 }, put = (sh, off, c) => k.add(decal(sh, suitF, off, c, o));
    put(poly([-0.24, 1.3], [0.24, 1.3], [0.014, 0.69], [-0.014, 0.69]), 0.004, '#ffffff');
    [-1, 1].forEach((s) => {
      const q = (a) => a.map(([x, y]) => [x * s, y]);
      const lap = q([[0.2, 1.32], [0.33, 1.2], [0.36, 1.06], [0.285, 1.035], [0.315, 0.985], [0.02, 0.66], [0.012, 0.7]]);
      put(poly(...lap), 0.013, LAPEL);
      k.add(stroke([...q([[0.36, 1.06], [0.285, 1.035]])], 0.008, INK, suitF, 0.014)); k.add(stroke(q([[0.285, 1.035], [0.315, 0.985]]), 0.008, INK, suitF, 0.014));
      k.add(stroke(q([[0.315, 0.985], [0.17, 0.82], [0.02, 0.66]]), 0.009, INK, suitF, 0.012)); k.add(stroke(q([[0.21, 1.3], [0.12, 1.0], [0.012, 0.69]]), 0.009, INK, suitF, 0.012));
      k.add(stroke(q([[0.33, 1.2], [0.36, 1.06]]), 0.008, INK, suitF, 0.014));
      put(poly(...q([[0.02, 1.17], [0.2, 1.3], [0.17, 1.02]])), 0.02, '#ffffff'); k.add(stroke(q([[0.025, 1.17], [0.17, 1.025]]), 0.007, INK, suitF, 0.022));
    });
    put(poly([-0.062, 1.17], [0.062, 1.17], [0.04, 1.08], [-0.04, 1.08]), 0.034, TIE);
    put(poly([-0.034, 1.08], [0.034, 1.08], [0.07, 0.8], [0, 0.71], [-0.07, 0.8]), 0.026, TIE);
    [[[-0.034, 1.08], [-0.052, 0.94], [-0.07, 0.8]], [[-0.07, 0.8], [0, 0.71]], [[0.07, 0.8], [0, 0.71]], [[0.034, 1.08], [0.052, 0.94], [0.07, 0.8]], [[-0.04, 1.08], [0.04, 1.08]], [[-0.062, 1.17], [-0.04, 1.08]], [[0.062, 1.17], [0.04, 1.08]]].forEach((p) => k.add(stroke(p, 0.0075, INK, suitF, 0.028)));
    k.add(stroke([[0, 0.67], [0.004, 0.55], [0.012, 0.42]], 0.008, INK, suitF, 0.004));
    [0.6, 0.5].forEach((y) => k.add(G.ball(), '#26262b', [0.05, y, S.onSurface(suitF, 0.05, y, 1)], [0, 0, 0], [0.022, 0.022, 0.012]));
    put(poly([0.24, 0.9], [0.34, 0.915], [0.335, 0.945], [0.3, 0.935], [0.27, 0.965], [0.245, 0.925]), 0.008, '#ffffff');
    return k.geo();
  });

  /* ---------- arm: a soft tube re-shaped every frame ---------- */
  const RINGS = 10, SIDES = 12;
  function armMesh(color) {
    const g = new T3.BufferGeometry(), n = (RINGS + 1) * SIDES, c = col(color), idx = [], cc = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) cc.set([c.r, c.g, c.b], i * 3);
    for (let i = 0; i < RINGS; i++) for (let j = 0; j < SIDES; j++) { const a = i * SIDES + j, b = i * SIDES + ((j + 1) % SIDES); idx.push(a, b, a + SIDES, b, b + SIDES, a + SIDES); }
    g.setAttribute('position', new T3.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new T3.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new T3.BufferAttribute(cc, 3)); g.setIndex(idx);
    const m = toy(g); m.frustumCulled = false; m.userData.ink.frustumCulled = false; return m;
  }
  const a0 = new T3.Vector3(), a1 = new T3.Vector3(), a2 = new T3.Vector3(), tg = new T3.Vector3(), nx = new T3.Vector3(), ny = new T3.Vector3(), pt = new T3.Vector3(), UP = new T3.Vector3(0.13, 0.05, 1).normalize();
  function bendArm(mesh, sh, wr, side, L, r0, r1, dir) {
    const d = sh.distanceTo(wr), b = sqrt(max(0.004, L * L - d * d)) * 0.62;
    a1.addVectors(sh, wr).multiplyScalar(0.5); a1.x += side * b * 0.62; a1.y -= b * 0.75; a1.z -= b * 0.12;
    const P = mesh.geometry.attributes.position, N = mesh.geometry.attributes.normal;
    for (let i = 0; i <= RINGS; i++) {
      const t = i / RINGS, u = 1 - t, A = u * u, B = 2 * u * t, C = t * t;
      pt.set(A * sh.x + B * a1.x + C * wr.x, A * sh.y + B * a1.y + C * wr.y, A * sh.z + B * a1.z + C * wr.z);
      tg.set(u * (a1.x - sh.x) + t * (wr.x - a1.x), u * (a1.y - sh.y) + t * (wr.y - a1.y), u * (a1.z - sh.z) + t * (wr.z - a1.z)).normalize();
      nx.crossVectors(UP, tg).normalize(); ny.crossVectors(tg, nx);
      const r = lerp(r0, r1, smooth(t));
      for (let j = 0; j < SIDES; j++) {
        const q = (j / SIDES) * PI * 2, c = cos(q), s = sin(q), k = i * SIDES + j;
        const x = nx.x * c + ny.x * s, y = nx.y * c + ny.y * s, z = nx.z * c + ny.z * s;
        P.setXYZ(k, pt.x + x * r, pt.y + y * r, pt.z + z * r); N.setXYZ(k, x, y, z);
      }
    }
    dir.copy(tg); P.needsUpdate = N.needsUpdate = true;
  }

  /* ---------- poses: [hand, out, up, front, rx, ry, rz, size], mirrored for the left ---------- */
  const rest = ['mitt', 0.57, 0.66, 0.14, 0.1, 0, -2.85, 1];
  const POSE = {
    stand: { L: rest, R: rest },
    run: { L: ['fist', 0.55, 0.86, 0.3, 0.5, 0, -0.4, 1], R: ['fist', 0.55, 0.86, 0.3, 0.5, 0, -0.4, 1], body: [0.14, 0, 0], head: [-0.06, 0, 0] },
    pray: { L: ['flat', 0.052, 0.86, 0.66, 0.2, 0, 0.03, 1.22], R: ['flat', 0.052, 0.86, 0.66, 0.2, 0, 0.03, 1.22], head: [0.05, 0, 0] },
    bow: { L: ['flat', 0.052, 0.86, 0.66, 0.2, 0, 0.03, 1.22], R: ['flat', 0.052, 0.86, 0.66, 0.2, 0, 0.03, 1.22], body: [0.3, 0, 0], head: [0.22, 0, 0] },
    heart: { L: ['mitt', 0.5, 0.8, 0.72, 0.1, 0.3, 0.55, 1.3], R: ['mitt', 0.5, 0.8, 0.72, 0.1, 0.3, 0.55, 1.3], body: [-0.05, 0, 0] },
    chin: { R: ['fist', 0.05, 0.92, 0.76, -0.1, 0, 0.3, 1.3], L: ['mitt', -0.06, 0.74, 0.52, 0.2, 0, 1.45, 1.05], head: [0.02, 0.1, 0.1] },
    thumbs: { L: ['fist', 0.42, 0.72, 0.42, 0.4, 0, 0.6, 1], R: ['thumb', 0.82, 0.98, 0.5, 0, -0.1, -0.08, 1.5], body: [-0.04, 0, 0], head: [-0.05, 0, 0.1] },
    point: { L: ['point', 0.8, 1.06, 0.45, 0, 0, -0.1, 1.42], R: ['fist', 0.46, 0.62, 0.32, 0.6, 0, 0.6, 1.05], head: [-0.06, 0, -0.07] },
    clasp: { L: ['mitt', 0.125, 0.76, 0.58, 0.35, 0, 0.62, 1.15], R: ['mitt', 0.125, 0.76, 0.58, 0.35, 0, 0.62, 1.15], head: [0.1, 0, 0] },
    claspBow: { L: ['mitt', 0.125, 0.76, 0.58, 0.35, 0, 0.62, 1.15], R: ['mitt', 0.125, 0.76, 0.58, 0.35, 0, 0.62, 1.15], body: [0.26, 0, 0], head: [0.24, 0, 0] },
    type: { L: ['mitt', 0.22, 0.7, 0.72, 1.35, 0, 0.12, 1.05], R: ['mitt', 0.22, 0.7, 0.72, 1.35, 0, 0.12, 1.05], body: [0.06, 0, 0], head: [0.04, 0, 0] },
    magnify: { L: ['fist', 0.6, 0.86, 0.9, 0, 0, 0.02, 1.25], R: ['mitt', 0.55, 0.62, 0.2, 0.1, 0, -2.7, 1], body: [0.12, 0, 0], head: [0.0, -0.08, -0.06] },
    ok: { L: ['ok', 0.88, 1.16, 0.46, 0, 0, -0.12, 1.5], R: ['mitt', 0.5, 0.62, 0.24, 0.2, 0, -2.4, 1], head: [-0.04, 0, -0.1] },
    fist: { L: ['fist', 1.0, 1.72, 0.42, 0, 0, -0.12, 1.45], R: ['fist', 0.5, 0.72, 0.36, 0.5, 0, 0.3, 1.05], body: [-0.06, 0, 0], head: [-0.12, 0, 0.05] },
    cheer: { L: ['fist', 0.98, 1.56, 0.4, 0, 0, -0.4, 1.1], R: ['fist', 0.98, 1.56, 0.4, 0, 0, -0.4, 1.1], body: [-0.04, 0, 0], head: [-0.1, 0, 0] },
    wave: { L: ['mitt', 0.5, 0.66, 0.3, 0.2, 0, -2.4, 1], R: ['open', 0.92, 1.42, 0.38, 0, 0, -0.2, 1.4], head: [-0.03, 0, 0.09] },
    hold: { L: ['mitt', 0.3, 0.8, 0.62, 0.9, 0, 0.5, 1.1], R: ['mitt', 0.3, 0.8, 0.62, 0.9, 0, 0.5, 1.1] },
    offer: { L: ['mitt', 0.26, 0.92, 0.86, 1.1, 0, 0.3, 1.1], R: ['mitt', 0.26, 0.92, 0.86, 1.1, 0, 0.3, 1.1], body: [0.1, 0, 0] },
    show: { L: ['mitt', 0.5, 0.66, 0.3, 0.2, 0, -2.4, 1], R: ['open', 0.88, 1.1, 0.36, 0, 0, -0.9, 1.3], head: [-0.02, 0.12, 0.06] },
    showL: { R: ['mitt', 0.5, 0.66, 0.3, 0.2, 0, -2.4, 1], L: ['open', 0.88, 1.1, 0.36, 0, 0, -0.9, 1.3], head: [-0.02, -0.12, -0.06] },
    press: { L: ['mitt', 0.22, 0.7, 0.72, 1.35, 0, 0.12, 1.05], R: ['point', 0.98, 1.4, 0.4, 0, 0, -0.35, 1.3], body: [-0.06, 0, 0], head: [-0.06, 0, 0.08] },
    gasp: { L: ['open', 0.6, 1.0, 0.5, 0, 0, -0.35, 1.15], R: ['open', 0.6, 1.0, 0.5, 0, 0, -0.35, 1.15], body: [-0.1, 0, 0], head: [-0.08, 0, 0] },
  };

  class Bear {
    constructor(kind) {
      const suit = kind === 'client'; this.kind = kind; this.suit = suit;
      this.root = group(); this.sq = group(); this.hip = group(); this.neck = group(); this.head = group();
      this.root.add(this.sq); this.sq.add(this.hip); this.hip.add(this.neck); this.neck.add(this.head);
      this.neck.position.y = 1.12; this.head.position.y = 0.56;
      if (suit) { this.hip.add(toy(parts.suit()), toy(parts.seat())); const a = new T3.Mesh(suitArt(), S.plain); a.receiveShadow = true; this.hip.add(a); }
      else this.hip.add(toy(parts.fur()));
      this.head.add(toy(parts.head()), new T3.Mesh(parts.ears(), S.plain));
      /* face */
      const f = faceParts(); this.f = f; this.eyes = {};
      [-1, 1].forEach((s) => {
        const e = group(); e.position.set(s * EX, EY, f.z); this.eyes[s] = { g: e };
        for (const k in f.eye[s]) { const m = new T3.Mesh(f.eye[s][k], S.plain); e.add(m); this.eyes[s][k] = m; }
        const b = new T3.Mesh(f.brow, S.plain); b.position.set(s * 0.2, 0.135, S.onSurface(headF, s * 0.2, 0.135, 1.2) + 0.004); b.rotation.y = s * 0.25; this.head.add(e, b); this.eyes[s].brow = b;
      });
      this.head.add(new T3.Mesh(f.nose, S.plain)); this.mouth = new T3.Mesh(f.mouth, S.plain); this.mouth.position.y = MY; this.head.add(this.mouth);
      /* legs */
      this.legs = [-1, 1].map((s) => {
        const g = group(), k = kit();
        k.add(G.ball(), suit ? '#26262b' : WHITE, [0, 0.115, 0.07], [0, 0, 0], [0.175, 0.125, 0.235]);
        const foot = toy(k.geo()); g.add(foot);
        if (!suit) { const p = kit(); p.add(G.ball(), PINK, [0, 0.12, 0.293], [0, 0, 0], [0.075, 0.055, 0.02]); g.add(new T3.Mesh(p.geo(), S.plain)); }
        const leg = armMesh(suit ? NAVY : WHITE); this.sq.add(g, leg); return { s, g, leg, dir: new T3.Vector3() };
      });
      /* arms and hands */
      this.arms = [-1, 1].map((s) => {
        const arm = armMesh(suit ? SUIT : WHITE), h = group(), sh = {};
        const flip = group(); flip.scale.x = s; h.add(flip);
        for (const n in hands) { const m = toy(parts.hand(n)); if (/fist|point|thumb/.test(n)) m.add(new T3.Mesh(parts.lines(n), S.plain)); m.visible = false; flip.add(m); sh[n] = m; }
        this.hip.add(arm, h); let cuff = null;
        if (suit) { cuff = toy(once('cuff', () => { const k = kit(); k.add(G.cyl(0.125, 0.125, 0.09, 0.03, 24), '#ffffff', [0, -0.03, 0]); k.add(G.cyl(0.145, 0.15, 0.1, 0.035, 24), SUIT, [0, -0.11, 0]); return k.geo(); })); this.hip.add(cuff); }
        return { s, arm, h, sh, cuff, wrist: new T3.Vector3(), shoulder: new T3.Vector3(s * 0.31, 1.0, 0.02), dir: new T3.Vector3() };
      });
      this.root.traverse((o) => { if (o.isMesh && !o.userData.ink && o.material === S.plain) o.receiveShadow = true; });
    }
    hand(s) { return this.arms[s < 0 ? 0 : 1].h; }
    /* cues: [{t, p, d}] sorted. returns nothing; stores blended values */
    pose(cues, t) {
      let i = 0; while (i < cues.length - 1 && t >= cues[i + 1].t) i++;
      const b = POSE[cues[i].p], a = POSE[i ? cues[i - 1].p : cues[i].p], u = seg(t, cues[i].t, cues[i].t + (cues[i].d || 0.5)), k = S.ease.back(u, 1.25), arc = sin(PI * u);
      const Z = [0, 0, 0], A = a.body || Z, B = b.body || Z, C = a.head || Z, E = b.head || Z;
      const v = (this.v = { body: B.map((q, j) => lerp(A[j], q, k)), head: E.map((q, j) => lerp(C[j], q, k)), u });
      ['L', 'R'].forEach((key, n) => {
        const p = a[key], q = b[key], same = p[0] === q[0], arm = this.arms[n];
        arm.shape = same || u > 0.4 ? q[0] : p[0];
        arm.o = [1, 2, 3, 4, 5, 6, 7].map((j) => lerp(p[j], q[j], k));
        arm.o[2] += arc * 0.12; if (!same) arm.o[6] *= 1 - 0.22 * sin(PI * seg(u, 0.1, 0.8));
      });
    }
    /* final assembly. o: {x,y,z,yaw,phase,run,squash,lean,look:[x,y],tilt,eyes,mouth,brow,browY,blink,swayL,swayR} */
    apply(o) {
      const v = this.v, R = o.run || 0, ph = o.phase || 0;
      this.root.position.set(o.x, o.y || 0, o.z); this.root.rotation.y = o.yaw || 0;
      const q = o.squash || 1; this.sq.scale.set(1 / sqrt(q), q, 1 / sqrt(q));
      this.hip.position.y = R * abs(sin(ph)) * 0.09; this.hip.rotation.set(v.body[0] + (o.bend || 0), v.body[1] + R * sin(ph) * 0.1, v.body[2] + (o.lean || 0) + R * cos(ph) * 0.05);
      const l = o.look || [0, 0];
      this.neck.rotation.set(v.head[0] + l[1] + R * sin(ph * 2) * 0.03, v.head[1] + l[0], v.head[2] + (o.tilt || 0) - R * cos(ph) * 0.05);
      /* legs */
      this.legs.forEach((g, i) => {
        const p = ph + i * PI, z = R * sin(p) * 0.3, y = R * max(0, cos(p)) * 0.2;
        g.g.position.set(g.s * 0.22, y, z + 0.01); g.g.rotation.x = R * (cos(p) > 0 ? 0.55 * cos(p) : 0) - R * sin(p) * 0.25;
        a0.set(g.s * 0.2, 0.52 + this.hip.position.y, 0); a2.set(g.s * 0.22, 0.12 + y, z);
        bendArm(g.leg, a0, a2, 0, 0.42, 0.2, this.suit ? 0.155 : 0.165, g.dir);
      });
      /* arms */
      this.arms.forEach((a, i) => {
        const w = a.o, s = a.s, sw = R * sin(ph + (i ? 0 : PI)), ex = o[i ? 'R' : 'L'] || [0, 0, 0];
        a.h.position.set(s * w[0] + ex[0], w[1] + ex[1] + sw * 0.05, w[2] + ex[2] + sw * 0.3);
        a.h.rotation.set(w[3] + (ex[3] || 0), -s * w[4], s * w[5] + (ex[4] || 0)); a.h.scale.setScalar(w[6]);
        for (const n in a.sh) a.sh[n].visible = n === a.shape;
        a.wrist.set(0, -0.035, 0).applyQuaternion(a.h.quaternion).add(a.h.position);
        bendArm(a.arm, a.shoulder, a.wrist, s, 0.72, this.suit ? 0.175 : 0.16, this.suit ? 0.138 : 0.115, a.dir);
        if (a.cuff) { a.cuff.position.copy(a.wrist); a.cuff.quaternion.setFromUnitVectors(tg.set(0, 1, 0), a.dir); }
      });
      /* face */
      const eyes = o.eyes || 'open', bl = clamp(o.blink || 0);
      [-1, 1].forEach((s) => {
        const e = this.eyes[s]; for (const k in this.f.eye[s]) e[k].visible = k === eyes;
        e.open.scale.y = max(0.12, 1 - bl); e.open.position.x = clamp(l[0], -0.4, 0.4) * 0.03;
        e.brow.rotation.z = s * (o.brow || 0); e.brow.position.y = 0.128 + (o.browY || 0);
      });
      const m = o.mouth === undefined ? 0 : o.mouth; this.mouth.visible = m > 0.04; this.mouth.scale.set(0.72 + 0.28 * min(1, m), max(0.05, m), 1);
    }
  }
  S.Bear = Bear; S.POSE = POSE; S.parts = parts; S.warm = [parts.head, parts.ears, parts.fur, parts.suit, parts.seat, faceParts, suitArt, ...Object.keys(hands).map((n) => () => parts.hand(n))];
})();
