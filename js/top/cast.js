/* cast.js — the characters of the opening film: the same bear, dressed as family, friends and partner. */
(() => {
  const S = window.Story, { D, G, kit, toy, group, stroke, once, col, INK, Bear, headF, arm, both, hang, addPose, EYE } = S, T3 = THREE, { PI, sin, cos } = Math;
  const on = (geo) => new T3.Mesh(geo, S.plain);

  /* ---------- things to wear ---------- */
  const scarf = (c, c2, tail = 1) => {
    const k = kit(); k.add(G.tor(0.375, 0.098), c, [0, 1.075, 0.005], [PI / 2, 0, 0], [1, 0.9, 1.05]);
    if (tail) { k.add(G.box(0.2, 0.42, 0.09, 0.045), c, [0.19, 0.85, 0.44], [-0.2, 0.25, 0.12]); k.add(G.box(0.205, 0.07, 0.096, 0.03), c2, [0.213, 0.71, 0.475], [-0.2, 0.25, 0.12]); k.add(G.box(0.19, 0.16, 0.13, 0.06), c, [0.17, 1.02, 0.41], [0, 0.3, 0.1]); }
    return k.mesh({ w: 0.8 });
  };
  const bow = (c, s = 1) => { const k = kit(); [-1, 1].forEach((q) => k.add(G.ball(), c, [q * 0.15 * s, 0, 0], [0, 0, q * 0.35], [0.15 * s, 0.105 * s, 0.07 * s])); k.add(G.ball(), '#ffffff', [0, 0, 0.03 * s], [0, 0, 0], [0.055 * s, 0.06 * s, 0.055 * s]); return k.mesh({ w: 0.8 }); };
  const flower = (c) => { const k = kit(); for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; k.add(G.ball(), c, [cos(a) * 0.1, sin(a) * 0.1, 0], [0, 0, 0], [0.085, 0.085, 0.045]); } k.add(G.ball(), '#ffc93c', [0, 0, 0.03], [0, 0, 0], [0.06, 0.06, 0.04]); return k.mesh({ w: 0.7 }); };
  const [EX, EY] = EYE, lash = () => { const k = kit(); [-1, 1].forEach((s) => [[0.052, 0.05, 0.1, 0.082], [0.066, 0.022, 0.118, 0.036]].forEach(([a, b, c, d]) => k.add(stroke([[s * (EX + a), EY + b], [s * (EX + (a + c) / 2), EY + (b + d) / 2 - 0.004], [s * (EX + c), EY + d]], 0.0105, INK, headF, 0.006)))); return on(k.geo()); };
  const glasses = () => { const k = kit(), z = S.onSurface(headF, EX, EY, 1.2) + 0.035; [-1, 1].forEach((s) => { k.add(G.tor(0.125, 0.0165), '#5a4a3f', [s * EX, EY - 0.005, z], [0, s * 0.22, 0]); k.add(G.cyl(0.013, 0.013, 0.4, 0.004, 8), '#5a4a3f', [s * (EX + 0.13), EY, z - 0.03], [-PI / 2, 0, s * -0.38]); }); k.add(stroke([[-0.095, EY + 0.01, z + 0.02], [0, EY + 0.035, z + 0.05], [0.095, EY + 0.01, z + 0.02]], 0.0135, '#5a4a3f')); return on(k.geo()); };
  /* a little heap of snow on the head */
  const snowcap = () => { const k = kit(); [[0, 0.66, 0.02, 0.36, 0.13, 0.32], [-0.24, 0.6, 0.06, 0.2, 0.11, 0.2], [0.25, 0.6, 0.02, 0.21, 0.11, 0.2], [0.04, 0.74, 0, 0.2, 0.12, 0.18]].forEach(([x, y, z, a, b, c]) => k.add(G.ball(), '#ffffff', [x, y, z], [0, 0, 0], [a, b, c])); return k.mesh({ line: '#a9bbdc', w: 0.8 }); };

  /* ---------- who is who ---------- */
  const wear = (b, where, m, x = 0, y = 0, z = 0, r = [0, 0, 0]) => { m.position.set(x, y, z); m.rotation.set(...r); b[where].add(m); return m; };
  S.cast = () => {
    const c = {}, stripes = (() => { const a = col('#ffd35c'), b = col('#ffffff'); return (x, y) => (sin(y * 34) > 0 ? a : b); })();
    c.client = new Bear('client'); c.me = new Bear('me');
    c.papa = new Bear('papa', { cloth: '#5a9a78', trim: '#f6e7c4' }); wear(c.papa, 'head', glasses());
    c.mama = new Bear('mama', { cloth: '#f3a3b3', trim: '#ffffff' }); wear(c.mama, 'head', flower('#ff7f93'), 0.5, 0.66, 0.16, [0, 0.2, -0.3]); wear(c.mama, 'head', lash());
    c.cub = new Bear('cub', { cloth: stripes, sleeve: '#ffd35c', trim: '#ffffff' }); c.cub.root.scale.setScalar(0.7); c.cub.head.scale.setScalar(1.12);
    c.girl = new Bear('girl', { cloth: '#ff9db2', trim: '#ffffff' }); wear(c.girl, 'head', bow('#e8505b'), 0.42, 0.72, 0.12, [0, 0.15, -0.42]); wear(c.girl, 'head', lash());
    { const k = kit(); [0.93, 0.76, 0.59].forEach((y) => k.add(G.ball(), '#ffffff', [0, y, S.onSurface(S.suitF, 0, y, 1)], [0, 0, 0], [0.038, 0.038, 0.02])); c.girl.hip.add(on(k.geo())); }
    c.brown = new Bear('brown', { fur: '#c98f60', snout: '#fbe6c8', pad: '#f3bfa0', cloth: '#5b9fe0', trim: '#ffffff' });
    c.rabbit = new Bear('rabbit', { ears: 'rabbit', fur: '#fff1e4', pad: '#ffb3b8', cloth: '#77c48a', trim: '#ffffff' });
    c.scarf = { client: wear(c.client, 'hip', scarf('#e8505b', '#ffffff')), rabbit: wear(c.rabbit, 'hip', scarf('#ffc93c', '#ffffff')), brown: wear(c.brown, 'hip', scarf('#f58d9b', '#ffffff')) };
    c.cap = { client: wear(c.client, 'head', snowcap()), rabbit: wear(c.rabbit, 'head', snowcap(), 0, -0.02, 0.1), brown: wear(c.brown, 'head', snowcap()) };
    return c;
  };
  S.wearables = { bow, flower, scarf };

  /* ---------- gestures this film adds. arm(hand, wrist [out, up, front], fingers, palm, elbow, reach) ---------- */
  const up = arm('open', [0.84, 1.36, 0.32], [0.3, 0.93, 0.14], [-0.2, -0.05, 0.98], [0.9, -0.45, -0.2], 0.72);
  addPose('banzai', both(up, { body: [-0.05, 0, 0], head: [-0.1, 0, 0] }));
  const rest = arm('relax', [0.33, 0.74, 0.55], [-0.35, 0.02, 0.94], [-0.12, -0.98, -0.05], [0.9, -0.4, -0.3]);
  addPose('table', both(rest, { body: [0.03, 0, 0] }));
  /* holding hands: client uses his left side arm (screen right), she the other one */
  const link = arm('grip', [0.66, 0.66, 0.24], [0.42, -0.72, 0.55], [-0.1, -0.6, 0.8], [0.4, 0.1, -1], 0.52), link2 = arm('relax', [0.66, 0.66, 0.24], [0.42, -0.72, 0.55], [0.1, 0.6, -0.8], [0.4, 0.1, -1], 0.52);
  addPose('linkR', { R: link, L: hang }); addPose('linkL', { L: link2, R: hang });
  /* one hand behind the back with the present, the other in hers; then both carry the box, each with the inner hand under it */
  addPose('hide', { R: link, L: arm('hold', [0.5, 0.66, -0.52], [-0.2, -0.5, -0.84], [-0.97, 0.1, 0.12], [0.8, 0.1, -0.6], 0.62) });
  const under = arm('palm', [0.42, 0.56, 0.5], [0.4, 0.12, 0.9], [-0.05, 0.99, -0.12], [0.7, -0.6, -0.4]); addPose('shareR', { R: under, L: hang }); addPose('shareL', { L: under, R: hang });
  addPose('push', { R: arm('point', [0.4, 1.3, 0.8], [-0.12, -0.52, 0.84], [-0.1, -0.85, -0.52], [0.95, -0.1, -0.3], 0.72), L: hang, body: [0.12, 0, 0], head: [0.04, 0, 0] });
  /* bracing for the crash: fists up at the cheeks, shoulders drawn in */
  addPose('brace', both(arm('fist', [0.46, 1.12, 0.5], [-0.42, 0.86, 0.3], [-0.55, -0.2, -0.8], [0.85, -0.6, -0.1], 0.72), { body: [0.1, 0, 0], head: [0.06, 0, 0] }));
  addPose('eureka', { R: arm('point', [0.72, 1.38, 0.34], [0.12, 0.98, 0.1], [-0.3, 0, 0.95], [0.9, -0.5, -0.2], 0.72), L: arm('fist', [0.5, 0.76, 0.36], [-0.3, 0.6, 0.74], [-0.86, 0, -0.35], [0.7, -0.5, -0.5]), body: [-0.07, 0, 0], head: [-0.12, 0, 0.05] });
})();
