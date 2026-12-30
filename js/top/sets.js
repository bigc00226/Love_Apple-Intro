/* sets.js — props and scenery of the opening film. */
(() => {
  const S = window.Story, { P, C, D, G, sculpt, kit, toy, group, stroke, picture, once, col, INK, FONT, rnd, clamp, lerp, seg, smooth } = S, T3 = THREE, { PI, sin, cos, min, max, abs, sqrt, floor } = Math;
  const Q = (S.Q = {}), SNOWINK = '#9fb4dc', W0 = '#ffffff', on = (geo) => new T3.Mesh(geo, S.plain), W = S.TOP;
  const basic = (o) => new T3.MeshBasicMaterial(o);

  /* ---------- pictures: the supplied landscapes in winter and at night ---------- */
  const remake = (src, fn) => { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), a = d.data, o = [0, 0, 0]; for (let i = 0; i < a.length; i += 4) if (a[i + 3]) { fn(a[i], a[i + 1], a[i + 2], o); a[i] = o[0]; a[i + 1] = o[1]; a[i + 2] = o[2]; } g.putImageData(d, 0, 0); return c; };
  /* green turns into snow; roofs, walls and doors keep their colour */
  const winter = (r, g, b, o) => { const k = clamp((g - max(r, b) + 3) / 26), L = (r * 0.3 + g * 0.6 + b * 0.1) / 255, w = smooth(seg(L, 0.36, 0.9)); o[0] = lerp(r, lerp(172, 252, w), k); o[1] = lerp(g, lerp(192, 253, w), k); o[2] = lerp(b, lerp(232, 255, w), k); };
  /* daylight turns into evening; lit windows and lamps stay bright */
  const evening = (r, g, b, o) => { const lit = clamp((r - b - 96) / 50) * clamp((g - 178) / 30), L = (r * 0.3 + g * 0.6 + b * 0.1) / 255; o[0] = lerp(r * 0.4 + 8, min(255, r * 1.05), lit); o[1] = lerp(g * 0.33 + L * 14, min(255, g * 1.02), lit); o[2] = lerp(b * 0.5 + 62 * L + 14, b, lit); };
  Q.views = {};
  Q.paintViews = () => { Q.views.snow = remake(P.places[0], winter); Q.views.fair = remake(P.places[9], evening); Q.views.city = P.places[4]; Q.views.green = P.places[0]; P.sheets.snowtree = remake(P.sheets.tree, winter); P.sheets.nighttree = remake(P.sheets.tree, (r, g, b, o) => { winter(r, g, b, o); o[0] *= 0.5; o[1] *= 0.52; o[2] = o[2] * 0.78 + 8; }); };
  const tex = (i) => { const t = new T3.Texture(i); t.colorSpace = T3.SRGBColorSpace; t.wrapS = T3.MirroredRepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; return t; };
  /* one landscape far behind the stage; it always faces the camera */
  Q.land = (name, wide = 29) => {
    const t = new T3.Texture(Q.views[name]); t.wrapS = T3.MirroredRepeatWrapping; t.premultiplyAlpha = true; t.anisotropy = 4; t.needsUpdate = true;
    const m = new T3.Mesh(new T3.PlaneGeometry(1, 1).translate(0, 0.5, 0), new T3.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor,
      uniforms: { a: { value: t }, u: { value: 0 }, w: { value: 1 }, tint: { value: new T3.Color('#ffffff') } },
      vertexShader: 'uniform float w,u; varying vec2 p; void main(){ p = vec2(position.x * w + u, position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform sampler2D a; uniform vec3 tint; varying vec2 p; void main(){ vec4 c = texture2D(a, p); c.rgb *= tint; gl_FragColor = c * smoothstep(0., .012, p.y); }' }));
    m.renderOrder = -1; m.frustumCulled = false; m.userData = { wide, tall: wide / (Q.views[name].width / Q.views[name].height), tex: t }; return m;
  };
  /* a window with weather behind it */
  Q.pane = (name, w, h, { sky = ['#dff1ff', '#8fc8f2'], from = 0.12, span = 0.34, snow = 1 } = {}) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round((512 * h) / w); const g = c.getContext('2d'), s = g.createLinearGradient(0, c.height, 0, 0), i = Q.views[name]; s.addColorStop(0.25, sky[0]); s.addColorStop(1, sky[1]); g.fillStyle = s; g.fillRect(0, 0, c.width, c.height);
    const sw = i.width * span, dh = (c.width * i.height) / sw; g.drawImage(i, i.width * from, 0, sw, i.height, 0, c.height - dh, c.width, dh);
    const m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.ShaderMaterial({ uniforms: { a: { value: tex(c) }, t: { value: 0 }, r: { value: w / h }, k: { value: snow } }, vertexShader: 'varying vec2 p; void main(){ p = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform sampler2D a; uniform float t, r, k; varying vec2 p;\n#include <common>
        float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
        void main(){ vec3 c = texture2D(a, p).rgb; for (float i = 0.; i < 2.; i++) { float s = 9. - i * 3.5; vec2 u = vec2(p.x * r * s + sin(t * .5 + i) * .4, p.y * s + t * (1.1 + i * .5)), id = floor(u), f = fract(u) - .5; float q = h(id + i * 17.); vec2 o = vec2(h(id + 3.), h(id + 7.)) * .6 - .3; c = mix(c, vec3(1.), k * step(.45, q) * smoothstep(.11, .06, length(f - o))); }
        gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}` })); return m;
  };

  /* ---------- 2027 ---------- */
  const arcPts = (x, y, rx, ry, a, b, n) => [...Array(n + 1)].map((_, i) => { const q = ((a + ((b - a) * i) / n) * PI) / 180; return [x + cos(q) * rx, y + sin(q) * ry]; });
  const GLYPH = { 2: [...arcPts(0, 1.98, 0.56, 0.54, 168, -28, 9), [0.3, 1.36], [-0.12, 0.88], [-0.56, 0.33], [0.62, 0.33]], 0: arcPts(0, 1.42, 0.56, 1.1, 90, 450, 26), 7: [[-0.6, 2.5], [0.6, 2.5], [0.24, 1.72], [-0.02, 1.0], [-0.16, 0.33]] };
  Q.digit = (n) => {
    const l = D.line(GLYPH[n]), dc = new T3.Color(), front = (x, y, z) => D.extr(l(x, y) - 0.325, z, 0.36, 0.2), res = S.lite ? 52 : 46;
    /* red, with snow lying on everything that faces up */
    const paint = (x, y, z, nx, ny) => dc.copy(col('#e93f4d')).lerp(col('#c92f45'), 0.55 * smooth(seg(y, 1.6, 0))).lerp(col(W0), smooth(seg(ny + 0.09 * sin(x * 13 + n), 0.5, 0.62)));
    const f = toy(once('dg' + n, () => sculpt(front, [-1.0, -0.06, -0.38], [1.0, 2.9, 0.38], res, paint)));
    const b = toy(once('dgb' + n, () => sculpt((x, y, z) => D.extr(l(x, y) - 0.45, z, 0.13, 0.1), [-1.12, -0.2, -0.16], [1.12, 3.02, 0.16], res, '#ffc93c'))); b.position.z = -0.3;
    return group(f, b);
  };
  /* the zodiac animal of 2027 */
  Q.sheep = () => {
    const g = group(), body = group(), puffs = []; for (let i = 0; i < 26; i++) { const y = 1 - (2 * (i + 0.5)) / 26, r = sqrt(1 - y * y), a = i * 2.39996; puffs.push([cos(a) * r * 0.3, 0.46 + y * 0.22, sin(a) * r * 0.35 - 0.06]); }
    body.add(toy(once('wool', () => sculpt((x, y, z) => { let d = D.ell(x, y - 0.46, z + 0.06, 0.32, 0.25, 0.37); for (const [a, b, c] of puffs) d = D.smin(d, sqrt((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2) - 0.135, 0.035); return d; }, [-0.5, 0.06, -0.62], [0.5, 0.92, 0.5], 34, '#fffaf0'))));
    const k = kit(); [[-0.17, 0.16], [0.17, 0.16], [-0.17, -0.26], [0.17, -0.26]].forEach(([x, z]) => k.add(G.cyl(0.07, 0.06, 0.24, 0.03, 12), '#6b5a62', [x, 0, z])); body.add(k.mesh({ w: 0.8 }));
    const head = group(), h = kit(); h.add(G.ball(), '#f8dcc0', [0, 0, 0], [0, 0, 0], [0.2, 0.22, 0.19]); [-1, 1].forEach((s) => { h.add(G.ball(), '#f8dcc0', [s * 0.25, 0.03, -0.03], [0, 0, s * -0.5], [0.12, 0.06, 0.05]); h.add(G.tor(0.105, 0.05, PI * 1.5), '#e6a945', [s * 0.2, 0.15, -0.03], [0, s * PI / 2 - s * 0.3, s > 0 ? 0 : 0]); });
    [[0, 0.21, 0.02, 0.15], [-0.12, 0.17, 0.03, 0.11], [0.12, 0.17, 0.03, 0.11], [0, 0.17, 0.12, 0.1]].forEach(([x, y, z, r]) => h.add(G.ball(), '#fffaf0', [x, y, z], [0, 0, 0], r)); head.add(h.mesh({ w: 0.8 }));
    const e = kit(); [-1, 1].forEach((s) => { e.add(G.ball(), INK, [s * 0.082, 0.015, 0.175], [0, 0, 0], [0.024, 0.032, 0.014]); e.add(G.ball(), '#ffffff', [s * 0.082 - 0.008, 0.027, 0.188], [0, 0, 0], [0.008, 0.009, 0.005]); e.add(G.ball(), '#ffa3a3', [s * 0.125, -0.05, 0.142], [0, s * 0.6, 0], [0.034, 0.022, 0.01]); }); e.add(stroke([[-0.035, -0.065, 0.186], [0, -0.085, 0.188], [0.035, -0.065, 0.186]], 0.008, INK)); e.add(G.ball(), '#b06b5c', [0, -0.035, 0.19], [0, 0, 0], [0.02, 0.014, 0.01]); head.add(on(e.geo()));
    head.position.set(0, 0.68, 0.36); body.add(head); g.add(body); g.userData = { body, head }; return g;
  };
  Q.kadomatsu = () => {
    const k = kit(), bam = (r, h) => once('bam' + r + h, () => { const g = new T3.CylinderGeometry(r, r, h, 18, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, h / 2 + p.getZ(i) * -1.5); g.computeVertexNormals(); return S.paint(g, (x, y, z, nx, ny) => col(ny > 0.3 && y > 0 ? '#fbf3c8' : '#74bf6a')); });
    [[0, 1.55, -0.06, 0.15], [-0.25, 1.2, 0.06, 0.14], [0.25, 1.05, 0.08, 0.14]].forEach(([x, h, z, r]) => { k.add(bam(r, h), null, [x, 0.4 + h / 2, z]); [0.42, 0.78].forEach((q) => k.add(G.tor(r + 0.004, 0.014), '#4f9a4e', [x, 0.4 + h * q, z], [PI / 2, 0, 0])); });
    for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2, q = i % 2; k.add(G.ball(), q ? '#3f8f56' : '#58a868', [cos(a) * 0.4, 0.62 + q * 0.16, sin(a) * 0.34 + 0.02], [sin(a) * 0.5, 0, -cos(a) * 0.6], [0.09, 0.32, 0.09]); }
    k.add(G.cyl(0.47, 0.5, 0.52, 0.06), '#e2bd78'); [0.13, 0.38].forEach((y) => k.add(G.tor(0.49, 0.035), W0, [0, y, 0], [PI / 2, 0, 0])); k.add(G.tor(0.492, 0.03), '#e8505b', [0, 0.255, 0], [PI / 2, 0, 0]);
    [[-0.3, 0.72, 0.4], [0.28, 0.66, 0.42], [0.02, 0.86, 0.36]].forEach(([x, y, z], j) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; k.add(G.ball(), j === 2 ? W0 : '#f0606c', [x + cos(a) * 0.075, y + sin(a) * 0.075, z], [0, 0, 0], [0.06, 0.06, 0.035]); } k.add(G.ball(), C.sun, [x, y, z + 0.03], [0, 0, 0], 0.035); });
    /* fresh snow on top */
    k.add(G.ball(), W0, [0, 0.8, 0.16], [0, 0, 0], [0.24, 0.06, 0.14]); return k.mesh();
  };
  Q.fuji = () => {
    const w = 26, h = 9.4, m = picture(w, h, (g) => {
      const top = -h / 2 + 0.5, bot = h / 2, X = (s) => s * (0.95 + 0), side = (s) => { g.bezierCurveTo(s * 2.4, top + 2.5, s * 5.6, top + 6.4, s * (w / 2 - 0.2), bot); };
      const body = () => { g.beginPath(); g.moveTo(-X(1), top + 0.12); g.lineTo(-0.5, top - 0.08); g.lineTo(-0.12, top + 0.1); g.lineTo(0.3, top - 0.05); g.lineTo(X(1), top + 0.12); side(1); g.lineTo(-w / 2 + 0.2, bot); g.bezierCurveTo(-5.6, top + 6.4, -2.4, top + 2.5, -X(1), top + 0.12); };
      const q = g.createLinearGradient(0, top, 0, bot); q.addColorStop(0, '#8ea6ea'); q.addColorStop(0.55, '#a3b8f2'); q.addColorStop(1, '#dbe6ff'); g.fillStyle = q; body(); g.fill();
      g.save(); body(); g.clip(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-8, top - 1); const z = [[-5, 3.6], [-3.5, 2.7], [-2.9, 3.9], [-2.1, 2.5], [-1.5, 3.5], [-0.75, 2.3], [0, 3.7], [0.75, 2.4], [1.5, 3.9], [2.2, 2.6], [3.0, 4.1], [3.8, 2.9], [5, 3.8]]; z.forEach(([x, y]) => g.lineTo(x, top + y)); g.lineTo(8, top - 1); g.fill();
      g.globalAlpha = 0.35; g.fillStyle = '#7f98e0'; g.beginPath(); g.moveTo(0.2, top - 0.2); g.lineTo(1.0, top + 1.6); g.lineTo(0.7, top + 3.2); g.lineTo(2.4, top + 7); g.lineTo(w / 2, bot); g.lineTo(w / 2, top - 1); g.fill(); g.restore();
    }, 44); m.material.fog = false; m.material.depthWrite = false; m.renderOrder = -2; return m;
  };
  /* a Japanese snowman: two balls, a bucket for a hat */
  Q.snowman = () => {
    const g = group(), b = kit(), top = group(), h = kit(), f = kit();
    b.add(G.ball(), W0, [0, 0.72, 0], [0, 0, 0], [0.86, 0.8, 0.82]); [[-0.62, 0.05, 0.3, 0.5, 0.2], [0.6, 0.02, 0.34, 0.56, 0.22], [0, 0, 0.6, 0.6, 0.2]].forEach(([x, y, z, r, q]) => b.add(G.ball(), W0, [x, y, z], [0, 0, 0], [r, q, r * 0.8]));
    b.add(G.tor(0.47, 0.115), '#4b9fe8', [0, 1.36, 0.02], [PI / 2, 0, 0], [1, 0.95, 1]); b.add(G.box(0.24, 0.52, 0.1, 0.05), '#4b9fe8', [0.3, 1.08, 0.62], [-0.32, 0.3, 0.12]); b.add(G.box(0.245, 0.09, 0.106, 0.03), W0, [0.335, 0.9, 0.685], [-0.32, 0.3, 0.12]);
    [-1, 1].forEach((s) => { b.add(stroke([[s * 0.72, 0.95, 0.1], [s * 1.05, 1.2, 0.16], [s * 1.3, 1.52, 0.18]], 0.04, '#8a5a3c')); b.add(stroke([[s * 1.12, 1.28, 0.16], [s * 1.36, 1.26, 0.2]], 0.03, '#8a5a3c')); b.add(stroke([[s * 1.2, 1.4, 0.17], [s * 1.16, 1.62, 0.18]], 0.03, '#8a5a3c')); });
    g.add(b.mesh({ line: '#7f95c8' }));
    h.add(G.ball(), W0, [0, 0.5, 0], [0, 0, 0], [0.62, 0.57, 0.6]); h.add(G.cyl(0.42, 0.31, 0.5, 0.05), '#e8505b', [-0.06, 0.9, 0], [0, 0, 0.12]); h.add(G.tor(0.43, 0.035), '#c93a48', [-0.06, 0.92, 0], [PI / 2, -0.12, 0]); h.add(G.ball(), W0, [-0.12, 1.4, 0], [0, 0, 0.12], [0.31, 0.09, 0.3]);
    h.add(G.cyl(0.075, 0.012, 0.42, 0.012, 14), '#ff9a3c', [0, 0.47, 0.54], [PI / 2, 0, 0]); top.add(h.mesh({ line: '#7f95c8' }));
    [-1, 1].forEach((s) => { f.add(G.ball(), INK, [s * 0.2, 0.6, 0.545], [0, 0, 0], [0.058, 0.068, 0.04]); f.add(G.ball(), W0, [s * 0.2 - 0.016, 0.625, 0.58], [0, 0, 0], [0.018, 0.02, 0.01]); f.add(G.ball(), '#ffa9b0', [s * 0.36, 0.43, 0.465], [0, s * 0.6, 0], [0.09, 0.055, 0.02]); }); f.add(stroke([[-0.17, 0.32, 0.565], [-0.09, 0.265, 0.578], [0, 0.245, 0.58], [0.09, 0.265, 0.578], [0.17, 0.32, 0.565]], 0.017, INK));
    top.add(on(f.geo())); top.position.y = 1.32; g.add(top); g.userData.head = top; return g;
  };
  /* a paraffin stove with a kettle: warm rooms in winter */
  Q.stove = (c = '#fff4e2') => {
    const g = group(), k = kit(); k.add(G.cyl(0.52, 0.56, 0.1, 0.04), '#5a5668'); k.add(G.cyl(0.42, 0.46, 0.4, 0.05), c, [0, 0.1, 0]); k.add(G.cyl(0.36, 0.36, 0.05, 0.02), '#8b8798', [0, 0.5, 0]); k.add(G.cyl(0.4, 0.4, 0.07, 0.025), '#5a5668', [0, 1.06, 0]);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2 + 0.2; k.add(G.cyl(0.016, 0.016, 0.54, 0.004, 6), '#8b8798', [cos(a) * 0.35, 0.54, sin(a) * 0.35]); } k.add(G.tor(0.352, 0.014), '#8b8798', [0, 0.8, 0], [PI / 2, 0, 0]);
    k.add(G.ball(), '#e8505b', [0, 1.3, 0], [0, 0, 0], [0.31, 0.2, 0.31]); k.add(G.cyl(0.13, 0.11, 0.06, 0.02), '#c93a48', [0, 1.45, 0]); k.add(G.ball(), '#ffd35c', [0, 1.53, 0], [0, 0, 0], 0.045); k.add(stroke([[0.26, 1.27, 0.02], [0.4, 1.36, 0.02], [0.45, 1.46, 0.02]], 0.045, '#e8505b')); k.add(stroke([[-0.22, 1.42, 0], [-0.16, 1.66, 0], [0, 1.73, 0], [0.16, 1.66, 0], [0.22, 1.42, 0]], 0.022, '#5a5668')); g.add(k.mesh({ w: 0.9 }));
    const fire = new T3.Mesh(G.cyl(0.27, 0.29, 0.5, 0.03), basic({ color: '#ff9d45' })); fire.position.y = 0.54; g.add(fire); const l = Q.halo('#ffb066', 2.3, 0.42); l.position.set(0, 0.8, 0.4); g.add(l); return g;
  };
  /* heaps of snow */
  Q.drift = (list) => { const k = kit(); list.forEach(([x, z, w, h, d]) => k.add(G.ball(), W0, [x, 0, z], [0, 0, 0], [w, h, d])); return k.mesh({ line: SNOWINK }); };
  const standing = (n, h, part) => { const m = P.cut(n, h, part); m.castShadow = true; return m; };
  Q.tree = (h, n = 'snowtree', part) => standing(n, h, part);

  /* ---------- the room (family, and later the client's own) ---------- */
  Q.room = ({ wall, low, floor, rail, view, sky, from, span, wx = -2.35, wy = 2.75, ww = 3.1, wh = 2.1 }) => {
    const g = group(), k = kit(), f = kit(); f.add(G.box(20, 0.1, 12, 0.02), floor, [0, -0.05, 1.2]); g.add(f.mesh({ line: null }));
    k.add(G.box(20, 14, 0.2, 0.02), wall, [0, 7, -3.5]); k.add(G.box(20, 1.0, 0.12, 0.03), low, [0, 0.5, -3.36]); k.add(G.box(20, 0.12, 0.2, 0.04), rail, [0, 1.04, -3.32]); g.add(k.mesh({ line: null }));
    const p = Q.pane(view, ww, wh, { sky, from, span }); p.position.set(wx, wy, -3.375); g.add(p);
    const w = kit(); [[0, wh / 2, ww + 0.22, 0.16], [0, -wh / 2, ww + 0.42, 0.18]].forEach(([x, y, a, b]) => w.add(G.box(a, b, 0.22, 0.05), W0, [wx + x, wy + y, -3.3])); [-1, 1].forEach((s) => w.add(G.box(0.16, wh + 0.16, 0.2, 0.05), W0, [wx + s * (ww / 2), wy, -3.3])); w.add(G.box(0.09, wh, 0.12, 0.03), W0, [wx, wy, -3.33]); w.add(G.box(ww, 0.09, 0.12, 0.03), W0, [wx, wy + 0.1, -3.33]); g.add(w.mesh());
    g.userData.pane = p; return g;
  };
  Q.kotatsu = () => {
    const g = group(), k = kit(), c2 = new T3.Color(); k.add(sculpt((x, y, z) => { const t = clamp(y / 0.46), fl = 1 + 0.2 * (1 - t) * (1 - t); return D.box(x / fl, y - 0.2, z / fl, 1.24 + 0.03 * sin(z * 7), 0.27, 0.94 + 0.03 * sin(x * 7), 0.13); }, [-1.62, -0.06, -1.26], [1.62, 0.5, 1.26], 46, (x, y) => c2.copy(col('#f0707c')).lerp(col('#fff3dc'), 1 - smooth(seg(y, 0.1, 0.16)))));
    k.add(G.box(2.5, 0.1, 1.86, 0.05), C.wood, [0, 0.5, 0]); k.add(G.box(2.2, 0.012, 1.56, 0.005), '#ffdcae', [0, 0.552, 0]); g.add(k.mesh()); return g;
  };
  Q.orange = () => { const k = kit(); k.add(G.ball(), '#ff9d2e', [0, 0.115, 0], [0, 0, 0], [0.145, 0.12, 0.145]); k.add(G.ball(), '#5fb760', [0.05, 0.245, 0], [0, 0, 0.5], [0.075, 0.018, 0.04]); k.add(G.cyl(0.014, 0.012, 0.04, 0.004, 6), '#7c5a3a', [0, 0.225, 0]); return k.mesh({ w: 0.8 }); };
  Q.basket = () => { const k = kit(); k.add(G.cyl(0.3, 0.4, 0.13, 0.04), '#c98f5f'); k.add(G.tor(0.395, 0.03), '#e5ad72', [0, 0.13, 0], [PI / 2, 0, 0]); [[0, -0.2], [-0.2, 0.06], [0.2, 0.06], [0, 0.22]].forEach(([x, z]) => { k.add(G.ball(), '#ff9d2e', [x, 0.2, z], [0, 0, 0], [0.145, 0.12, 0.145]); }); [[0, 0.02]].forEach(([x, z]) => { k.add(G.ball(), '#ffab42', [x, 0.37, z], [0, 0, 0], [0.145, 0.12, 0.145]); k.add(G.ball(), '#5fb760', [x + 0.05, 0.5, z], [0, 0, 0.5], [0.075, 0.018, 0.04]); }); return k.mesh({ w: 0.8 }); };
  Q.pot = () => { const k = kit(); k.add(G.cyl(0.34, 0.44, 0.26, 0.08), '#7a5a4c'); k.add(G.cyl(0.45, 0.45, 0.06, 0.025), '#94705f', [0, 0.23, 0]); k.add(G.cyl(0.39, 0.39, 0.04, 0.015), '#ffe9c4', [0, 0.265, 0]); [-1, 1].forEach((s) => k.add(G.box(0.18, 0.07, 0.2, 0.03), '#7a5a4c', [s * 0.5, 0.2, 0])); [['#ffffff', -0.16, 0.06], ['#6cc17c', 0.14, 0.12], ['#ff9a3c', 0.05, -0.16], ['#ffffff', 0.18, -0.1], ['#6cc17c', -0.12, -0.14], ['#f58d9b', -0.02, 0.17]].forEach(([c, x, z]) => k.add(G.ball(), c, [x, 0.3, z], [0, 0, 0], [0.095, 0.05, 0.085])); return k.mesh({ w: 0.8 }); };
  Q.cushion = (c) => { const k = kit(); k.add(G.box(1.25, 0.16, 1.1, 0.08), c, [0, 0.06, 0]); return k.mesh({ w: 0.8 }); };
  Q.mochi = () => { const k = kit(); k.add(G.box(1.5, 0.95, 0.72, 0.06), '#d59a63', [0, 0.475, 0]); [-0.36, 0.36].forEach((x) => { k.add(G.box(0.66, 0.36, 0.05, 0.03), '#e8b782', [x, 0.68, 0.36]); k.add(G.box(0.66, 0.36, 0.05, 0.03), '#e8b782', [x, 0.27, 0.36]); k.add(G.ball(), '#7a4f30', [x, 0.68, 0.4], [0, 0, 0], 0.035); k.add(G.ball(), '#7a4f30', [x, 0.27, 0.4], [0, 0, 0], 0.035); }); k.add(G.box(0.86, 0.1, 0.52, 0.03), '#f0606c', [0, 1.0, 0]); k.add(G.box(0.8, 0.02, 0.5, 0.01), W0, [0, 1.06, 0]); k.add(G.ball(), '#fffdf6', [0, 1.2, 0], [0, 0, 0], [0.34, 0.155, 0.25]); k.add(G.ball(), '#fffdf6', [0, 1.42, 0], [0, 0, 0], [0.24, 0.12, 0.19]); k.add(G.ball(), '#ff9d2e', [0, 1.6, 0], [0, 0, 0], [0.12, 0.1, 0.12]); k.add(G.ball(), '#5fb760', [0.05, 1.71, 0], [0, 0, 0.5], [0.07, 0.016, 0.035]); return k.mesh({ w: 0.9 }); };
  Q.scroll = () => { const g = group(), k = kit(); k.add(G.box(1.0, 2.0, 0.05, 0.02), '#e9646f'); k.add(G.box(0.8, 1.5, 0.056, 0.02), '#fffaf0'); [1.02, -1.02].forEach((y) => k.add(G.cyl(0.06, 0.06, 1.2, 0.02, 14), '#a9713f', [-0.6, y, 0], [0, 0, -PI / 2])); k.add(stroke([[-0.28, 1.05, 0.02], [0, 1.36, 0.0], [0.28, 1.05, 0.02]], 0.014, '#8a5a34')); g.add(k.mesh({ w: 0.8 })); const p = picture(0.76, 1.46, (c) => { c.fillStyle = '#e2394a'; c.beginPath(); c.arc(0, -0.34, 0.24, 0, 7); c.fill(); c.fillStyle = '#2a2226'; c.font = `900 0.56px ${FONT}`; c.fillText('福', 0, 0.3); }, 200); p.position.z = 0.03; g.add(p); return g; };
  Q.pendant = (c = '#fff6df') => { const k = kit(); k.add(G.cyl(0.015, 0.015, 9, 0.004, 6), '#8a6a4a', [0, 0.3, 0]); k.add(G.cyl(0.52, 0.34, 0.36, 0.06), c, [0, 0, 0]); k.add(G.tor(0.5, 0.025), '#c98f5f', [0, 0.03, 0], [PI / 2, 0, 0]); k.add(G.cyl(0.3, 0.3, 0.03, 0.01), '#fff2b8', [0, -0.02, 0]); return k.mesh({ w: 0.8 }); };

  /* ---------- outdoors ---------- */
  Q.sled = () => {
    const k = kit(), L = 4.3; k.add(G.box(L, 0.12, 1.24, 0.05), C.wood, [0, 0.2, 0]); [-1, 1].forEach((s) => { k.add(G.box(L - 0.1, 0.5, 0.11, 0.05), '#e8505b', [0, 0.5, s * 0.62]); k.add(G.box(L - 0.6, 0.1, 0.13, 0.04), '#ffd35c', [0, 0.54, s * 0.625]); k.add(stroke([[-L / 2, 0.06, s * 0.46], [0, 0.05, s * 0.46], [L / 2 - 0.1, 0.06, s * 0.46], [L / 2 + 0.42, 0.24, s * 0.46], [L / 2 + 0.5, 0.56, s * 0.46]], 0.05, '#8d92a0')); });
    k.add(G.box(0.12, 0.5, 1.2, 0.05), '#e8505b', [-L / 2 + 0.04, 0.5, 0]); k.add(sculpt((x, y, z) => { const r = sqrt((x + 0.02) ** 2 + (y - 0.62) ** 2) - 0.44, d = max(abs(r) - 0.06, -x - y + 0.55, abs(z) - 0.66); return d; }, [-0.5, 0.1, -0.7], [0.5, 1.12, 0.7], 24, '#e8505b'), null, [L / 2 - 0.06, 0, 0]); return k.mesh();
  };
  Q.flag = (c) => { const k = kit(); k.add(G.cyl(0.035, 0.035, 1.9, 0.01, 8), W0); k.add(G.box(0.72, 0.46, 0.05, 0.02), c, [0.38, 1.6, 0]); return k.mesh({ w: 0.8 }); };
  Q.lamp = () => { const k = kit(), g = group(); k.add(G.cyl(0.16, 0.12, 0.2, 0.04), '#4a4470'); k.add(G.cyl(0.05, 0.045, 3.1, 0.02, 12), '#4a4470'); k.add(G.cyl(0.18, 0.13, 0.08, 0.02), '#4a4470', [0, 3.08, 0]); k.add(G.cyl(0.24, 0.06, 0.2, 0.03), '#4a4470', [0, 3.56, 0]); k.add(G.ball(), W0, [0, 3.74, 0], [0, 0, 0], [0.24, 0.06, 0.24]); g.add(k.mesh({ w: 0.8 })); const l = new T3.Mesh(G.ball(), basic({ color: '#ffe9a6' })); l.scale.set(0.17, 0.24, 0.17); l.position.y = 3.35; g.add(l); return g; };
  /* soft light around lamps and windows */
  const haloTex = () => once('halo', () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.38)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new T3.CanvasTexture(c); });
  Q.halo = (c, s, k = 0.6) => { const m = new T3.Sprite(new T3.SpriteMaterial({ map: haloTex(), color: c, transparent: true, opacity: k, depthWrite: false, blending: T3.AdditiveBlending, fog: false })); m.scale.setScalar(s); m.renderOrder = 3; return m; };
  Q.bench = () => { const k = kit(); [0.5, 0.5].forEach((y, i) => k.add(G.box(3.1, 0.1, 0.32, 0.04), C.bark, [0, y, -0.1 + i * 0.36])); [0.86, 1.16].forEach((y) => k.add(G.box(3.1, 0.22, 0.09, 0.04), C.bark, [0, y, -0.32], [-0.12, 0, 0])); [-1.25, 1.25].forEach((x) => { k.add(G.box(0.12, 0.5, 0.7, 0.04), '#5b5a66', [x, 0.25, 0.05]); k.add(G.box(0.12, 0.9, 0.12, 0.04), '#5b5a66', [x, 0.75, -0.38], [-0.12, 0, 0]); }); return k.mesh(); };
  /* a hollow box with light inside; the lid turns on a hinge along its +x edge */
  Q.gift = () => {
    const g = group(), k = kit(), l = kit(), lid = group(), W1 = '#fff6ee', R = '#e8505b';
    k.add(G.box(0.62, 0.06, 0.52, 0.025), W1, [0, 0.03, 0]); [-1, 1].forEach((s) => { k.add(G.box(0.06, 0.42, 0.52, 0.022), W1, [s * 0.28, 0.21, 0]); k.add(G.box(0.62, 0.42, 0.06, 0.022), W1, [0, 0.21, s * 0.23]); k.add(G.box(0.13, 0.424, 0.07, 0.02), R, [0, 0.212, s * 0.23]); k.add(G.box(0.07, 0.424, 0.13, 0.02), R, [s * 0.28, 0.212, 0]); });
    const glow = new T3.Mesh(new T3.BoxGeometry(0.46, 0.35, 0.36), basic({ color: '#ffdf96', side: T3.BackSide, fog: false })); glow.position.y = 0.235; g.add(glow);
    l.add(G.box(0.7, 0.14, 0.6, 0.05), W1, [-0.33, 0.05, 0]); l.add(G.box(0.14, 0.15, 0.61, 0.03), R, [-0.33, 0.05, 0]); l.add(G.box(0.71, 0.15, 0.14, 0.03), R, [-0.33, 0.05, 0]); [-1, 1].forEach((s) => l.add(G.ball(), R, [-0.33 + s * 0.13, 0.18, 0], [0, 0, s * 0.5], [0.14, 0.075, 0.08])); l.add(G.ball(), R, [-0.33, 0.17, 0], [0, 0, 0], 0.06);
    lid.add(l.mesh({ w: 0.9 })); lid.position.set(0.33, 0.4, 0); g.add(k.mesh({ w: 0.9 }), lid); g.userData.lid = lid; g.userData.glow = glow; return g;
  };
  /* light standing over the open box */
  Q.beam = (c) => { const n = 64, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d'), im = g.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const y = 1 - (j + 0.5) / n, x = ((i + 0.5) / n) * 2 - 1, w = 0.2 + 0.5 * y, k = Math.exp(-((x / w) ** 2) * 2.6) * (1 - y) ** 1.4 * smooth(clamp(y / 0.06)); im.data.set([255, 255, 255, 255 * k], (j * n + i) * 4); } g.putImageData(im, 0, 0);
    const m = new T3.Mesh(new T3.PlaneGeometry(1.5, 1.7).translate(0, 0.85, 0), basic({ map: new T3.CanvasTexture(cv), color: c, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, fog: false })); m.renderOrder = 4; return m; };
  /* little candle jars in the snow, and their light on it */
  Q.candles = (list) => { const g = group(), k = kit(), n = list.length, pos = new Float32Array(n * 18), uv = new Float32Array(n * 12); list.forEach(([x, z], i) => { k.add(G.ball(), '#ffffff', [x, 0, z], [0, 0, 0], [0.2, 0.06, 0.16]); k.add(G.cyl(0.08, 0.1, 0.17, 0.03, 14), '#f0788c', [x, 0.02, z]); k.add(G.cyl(0.085, 0.085, 0.025, 0.01, 14), '#fff3e4', [x, 0.18, z]); [[-1, -1], [-1, 1], [1, 1], [-1, -1], [1, 1], [1, -1]].forEach(([a, b], j) => { pos.set([x + a * 0.72, 0.03, z + b * 0.5], (i * 6 + j) * 3); uv.set([a * 0.5 + 0.5, b * 0.5 + 0.5], (i * 6 + j) * 2); }); }); g.add(k.mesh({ w: 0.7 }));
    const q = new T3.BufferGeometry(); q.setAttribute('position', new T3.BufferAttribute(pos, 3)); q.setAttribute('uv', new T3.BufferAttribute(uv, 2)); const m = new T3.Mesh(q, basic({ map: haloTex(), color: '#ffb45e', transparent: true, opacity: 0, depthWrite: false, blending: T3.AdditiveBlending, fog: false })); m.renderOrder = 2; g.add(m); g.userData.pool = m; return g; };
  Q.heartLine = (n) => [...Array(n)].map((_, i) => { const a = (i / n) * PI * 2, s = sin(a); return [1.02 * s * s * s, 0.81 * cos(a) - 0.32 * cos(2 * a) - 0.13 * cos(3 * a) - 0.06 * cos(4 * a)]; });

  /* ---------- the client's desk ---------- */
  Q.photo = () => { const g = group(), k = kit(); k.add(G.box(1.32, 1.06, 0.03, 0.012), W0); g.add(k.mesh({ w: 0.8 })); const p = new T3.Mesh(new T3.PlaneGeometry(1.2, 0.8), basic({ color: '#ffffff', fog: false })); p.position.set(0, 0.07, 0.018); g.add(p); g.userData.pic = p; return g; };
  Q.peg = (c) => { const k = kit(); k.add(G.box(0.07, 0.2, 0.09, 0.02), c); return k.mesh({ w: 0.7 }); };
  Q.cord = (x0, x1, y, dip) => { const k = kit(); k.add(stroke([...Array(9)].map((_, i) => { const u = i / 8; return [lerp(x0, x1, u), y - dip * 4 * u * (1 - u), 0]; }), 0.016, '#b98a5a')); [x0, x1].forEach((x) => k.add(G.ball(), '#ffc93c', [x, y, 0], [0, 0, 0], 0.05)); return on(k.geo()); };
  Q.pc = () => {
    const g = group(), mon = group(), k = kit(); k.add(G.box(2.24, 1.46, 0.12, 0.07), '#f4f5fa', [0, 1.12, 0]); k.add(G.box(2.06, 1.2, 0.02, 0.01), '#2e3050', [0, 1.17, 0.056]); k.add(G.cyl(0.09, 0.08, 0.36, 0.02), '#c9ccd6', [0, 0.08, -0.05]); k.add(G.cyl(0.42, 0.36, 0.06, 0.02), '#dfe2ea', [0, 0, -0.02]); k.add(G.ball(), '#8f95aa', [0, 0.475, 0.062], [0, 0, 0], [0.03, 0.03, 0.01]); mon.add(k.mesh());
    const c = document.createElement('canvas'); c.width = 768; c.height = 448; const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 4; const s = new T3.Mesh(new T3.PlaneGeometry(2.02, 1.178), basic({ map: t, fog: false })); s.position.set(0, 1.17, 0.07); mon.add(s);
    const b = kit(); b.add(G.box(1.02, 0.045, 0.42, 0.02), '#f4f5fa', [0, 0.0225, 0]); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) b.add(G.box(0.086, 0.022, 0.092, 0.008), i === 8 && r === 1 ? '#ffb3bb' : '#d3d8e6', [-0.42 + i * 0.105, 0.05, -0.12 + r * 0.115]); const key = b.mesh({ w: 0.7 });
    /* the big round power button */
    const pw = group(), q = kit(); q.add(G.box(0.5, 0.2, 0.42, 0.07), '#f4f5fa', [0, 0.1, 0]); q.add(G.cyl(0.175, 0.175, 0.03, 0.01), '#c9ccd6', [0, 0.195, 0]); pw.add(q.mesh({ w: 0.8 })); const cap = new T3.Mesh(G.cyl(0.135, 0.125, 0.09, 0.03), S.toon({ vertexColors: false, color: '#ff6b78', emissive: new T3.Color('#000000') })); cap.position.y = 0.2; pw.add(cap);
    const mark = picture(0.2, 0.2, (h) => { h.strokeStyle = '#ffffff'; h.lineWidth = 0.026; h.beginPath(); h.arc(0, 0.005, 0.055, -PI * 0.28, PI * 1.28); h.stroke(); h.beginPath(); h.moveTo(0, -0.075); h.lineTo(0, -0.01); h.stroke(); }, 400); mark.rotation.x = -PI / 2; mark.position.y = 0.093; cap.add(mark);
    g.add(mon, key, pw); g.userData = { mon, key, pw, cap, screen: s, cv: c, tex: t, state: '' }; return g;
  };
  /* what the monitor shows. s = {boot 0..1, a, b (letters typed), hot, done, blink} */
  Q.screen = (u, s) => {
    const id = [s.boot < 0 ? -1 : Math.round(s.boot * 20), s.a, s.b, s.hot, s.done, s.blink].join(); if (id === u.state) return; u.state = id;
    const F = W.FORM, g = u.cv.getContext('2d'), w = 768, h = 448; g.textAlign = 'left'; g.textBaseline = 'middle';
    if (s.boot < 0) { g.fillStyle = '#252748'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.05)'; g.beginPath(); g.moveTo(420, 0); g.lineTo(620, 0); g.lineTo(300, h); g.lineTo(100, h); g.fill(); u.tex.needsUpdate = true; return; }
    if (s.boot < 1) { g.fillStyle = '#eaf5ff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#cfe3f7'; g.lineWidth = 20; g.lineCap = 'round'; g.beginPath(); g.arc(w / 2, h / 2, 62, 0, 7); g.stroke(); g.strokeStyle = '#4b9fe8'; g.beginPath(); g.arc(w / 2, h / 2, 62, -PI / 2, -PI / 2 + PI * 2 * s.boot); g.stroke(); u.tex.needsUpdate = true; return; }
    const box = (x, y, a, b, r, c, line) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, a, b, r); g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = 4; g.stroke(); } };
    g.fillStyle = '#eef6ff'; g.fillRect(0, 0, w, h); box(0, 0, w, 78, 0, '#4a9d4c'); g.fillStyle = '#ffffff'; g.font = `900 38px ${FONT}`; g.fillText(F.title, 34, 42);
    box(30, 98, w - 60, 72, 16, '#ffffff', s.b ? '#cfd9e8' : '#4b9fe8'); g.fillStyle = '#2a2226'; g.font = `900 36px ${FONT}`; g.fillText(F.what.slice(0, s.a) + (!s.b && s.blink ? '|' : ''), 50, 136);
    box(30, 184, w - 60, 152, 16, '#ffffff', s.b && !s.hot ? '#4b9fe8' : '#cfd9e8'); g.fillStyle = '#4d454b'; g.font = `700 29px ${FONT}`; let n = s.b; F.more.split('\n').forEach((l, i, all) => { const part = l.slice(0, max(0, n)); n -= l.length; g.fillText(part + (s.b && s.blink && n <= 0 && n > -l.length && !s.hot ? '|' : ''), 50, 214 + i * 45); });
    box(w / 2 - 190, 352, 380, 78, 39, s.done ? '#4a9d4c' : s.hot ? '#e8505b' : '#f58d9b'); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = `900 36px ${FONT}`; g.fillText(s.done ? F.done : F.send, w / 2, 393); u.tex.needsUpdate = true;
  };

  /* ---------- the people who apply: friendly faces, drawn ---------- */
  const FACE = { cat: ['#ffd79a', '#ffb7b2', '#ffe9c7'], rabbit: ['#ffffff', '#ffb3b8', '#ffd9de'], fox: ['#ff9f55', '#ffffff', '#ffe3c4'], panda: ['#ffffff', '#4a4450', '#d8f0dc'], dog: ['#e9c39a', '#a9713f', '#d9ecff'], koala: ['#b9c1d3', '#ffd0d8', '#e3e0fa'], penguin: ['#4d6fb5', '#ffffff', '#d6f1fb'], chick: ['#ffe15c', '#ff9a3c', '#fff6cf'], frog: ['#8fd07f', '#ffffff', '#e6f7d6'], pig: ['#ffb9c4', '#f48fa1', '#ffe6ea'], squirrel: ['#c98a58', '#fbe6c8', '#ffeccd'], bear: ['#fffdfa', '#f7a6a8', '#ffd3da'] };
  Q.face = (g, kind, x, y, r) => {
    const [a, b] = FACE[kind], e = (px, py, rx, ry, c, rot = 0, line = 0.055) => { g.fillStyle = c; g.beginPath(); g.ellipse(px, py, rx, ry, rot, 0, 7); g.fill(); if (line) { g.lineWidth = line; g.strokeStyle = INK; g.stroke(); } };
    const tri = (s, c, k = 1) => { g.fillStyle = c; g.beginPath(); g.moveTo(s * 0.86, -0.36); g.quadraticCurveTo(s * 0.92 * k, -1.05 * k, s * 0.74 * k, -1.02 * k); g.quadraticCurveTo(s * 0.45, -0.9, s * 0.24, -0.66); g.fill(); g.lineWidth = 0.055; g.strokeStyle = INK; g.stroke(); };
    g.save(); g.translate(x, y); g.scale(r, r);
    [-1, 1].forEach((s) => {
      if (kind === 'cat' || kind === 'fox') { tri(s, a); g.save(); g.translate(s * 0.16, -0.16); g.scale(0.68, 0.72); g.fillStyle = kind === 'cat' ? b : '#5a4a50'; g.beginPath(); g.moveTo(s * 0.86, -0.4); g.quadraticCurveTo(s * 0.9, -1.0, s * 0.74, -0.98); g.quadraticCurveTo(s * 0.5, -0.86, s * 0.36, -0.66); g.fill(); g.restore(); }
      if (kind === 'rabbit') { e(s * 0.36, -1.15, 0.2, 0.52, a, s * 0.12); e(s * 0.36, -1.12, 0.09, 0.36, b, s * 0.12, 0); }
      if (kind === 'panda' || kind === 'bear') { e(s * 0.68, -0.66, 0.29, 0.29, kind === 'panda' ? b : a); if (kind === 'bear') e(s * 0.7, -0.68, 0.16, 0.16, b, 0, 0); }
      if (kind === 'koala') { e(s * 0.88, -0.42, 0.42, 0.42, a); e(s * 0.9, -0.4, 0.23, 0.23, b, 0, 0); }
      if (kind === 'frog') e(s * 0.5, -0.72, 0.3, 0.3, a);
      if (kind === 'pig') tri(s, b, 0.92);
      if (kind === 'squirrel') { tri(s, a); }
    });
    e(0, 0, 1, 0.86, a);
    if (kind === 'dog') [-1, 1].forEach((s) => e(s * 0.92, 0.02, 0.22, 0.5, b, s * -0.16));
    if (kind === 'penguin') { e(-0.34, 0.12, 0.44, 0.52, b, 0, 0); e(0.34, 0.12, 0.44, 0.52, b, 0, 0); e(0, 0.36, 0.6, 0.38, b, 0, 0); }
    if (kind === 'fox' || kind === 'squirrel') { e(-0.46, 0.34, 0.42, 0.36, b, 0.2, 0); e(0.46, 0.34, 0.42, 0.36, b, -0.2, 0); e(0, 0.42, 0.42, 0.34, b, 0, 0); g.lineWidth = 0.055; g.strokeStyle = INK; g.beginPath(); g.ellipse(0, 0, 1, 0.86, 0, 0, 7); g.stroke(); }
    const ey = kind === 'frog' ? -0.7 : 0.02, ex = kind === 'frog' ? 0.5 : 0.36;
    if (kind === 'panda') [-1, 1].forEach((s) => e(s * 0.38, 0.03, 0.22, 0.26, b, s * 0.5, 0));
    [-1, 1].forEach((s) => { e(s * ex, ey, 0.085, 0.11, '#1b1518', 0, 0); e(s * ex - 0.03, ey - 0.04, 0.034, 0.038, '#ffffff', 0, 0); e(s * 0.62, 0.26, 0.15, 0.09, 'rgba(255,130,140,.5)', 0, 0); });
    g.lineWidth = 0.05; g.strokeStyle = INK;
    if (kind === 'penguin' || kind === 'chick') { g.fillStyle = '#ff9a3c'; g.beginPath(); g.moveTo(-0.17, 0.17); g.quadraticCurveTo(0, 0.08, 0.17, 0.17); g.quadraticCurveTo(0.05, 0.36, 0, 0.37); g.quadraticCurveTo(-0.05, 0.36, -0.17, 0.17); g.fill(); g.stroke(); }
    else if (kind === 'pig') { e(0, 0.23, 0.25, 0.17, b); e(-0.09, 0.23, 0.035, 0.055, '#b5566a', 0, 0); e(0.09, 0.23, 0.035, 0.055, '#b5566a', 0, 0); g.beginPath(); g.arc(0, 0.42, 0.14, 0.2, PI - 0.2); g.stroke(); }
    else if (kind === 'frog') { g.beginPath(); g.arc(0, 0.02, 0.42, 0.35, PI - 0.35); g.stroke(); }
    else { if (kind === 'koala') e(0, 0.14, 0.13, 0.19, '#4a4450', 0, 0); else e(0, 0.15, 0.085, 0.06, '#1b1518', 0, 0); g.beginPath(); g.moveTo(-0.18, 0.3); g.quadraticCurveTo(-0.09, 0.4, 0, 0.29); g.quadraticCurveTo(0.09, 0.4, 0.18, 0.3); g.stroke(); }
    if (kind === 'chick') { g.beginPath(); g.moveTo(-0.08, -0.84); g.quadraticCurveTo(-0.14, -1.06, 0, -1.1); g.moveTo(0.02, -0.86); g.quadraticCurveTo(0.08, -1.02, 0.18, -1.0); g.stroke(); }
    g.restore();
  };
  const CW = 1.42, CH = 1.72;
  Q.card = (name, line, kind) => {
    const g = group(toy(once('apc', () => S.paint(G.box(CW, CH, 0.08, 0.07).clone(), W0)))), p = picture(CW - 0.06, CH - 0.06, (c) => {
      c.fillStyle = FACE[kind][2]; c.beginPath(); c.roundRect(-CW / 2 + 0.08, -CH / 2 + 0.08, CW - 0.16, 1.0, 0.07); c.fill(); Q.face(c, kind, 0, -0.17, 0.36);
      c.fillStyle = INK; c.font = `900 0.185px ${FONT}`; c.fillText(name, 0, 0.44); c.fillStyle = '#6b6268'; c.font = `700 0.142px ${FONT}`; c.fillText(line, 0, 0.67);
    }, S.lite ? 170 : 220); p.position.z = 0.043; g.add(p); g.userData.pic = p; return g;
  };
  /* Love_Apple's own card is a little stage: the maker looks out of it */
  Q.booth = () => {
    const g = group(), k = kit(), [name, line] = W.ME; k.add(G.box(2.7, 3.5, 0.12, 0.1), '#ff9fb0', [0, 1.75, -0.62]); k.add(G.box(2.46, 3.26, 0.1, 0.08), '#ffe3e7', [0, 1.75, -0.55]); [-1, 1].forEach((s) => k.add(G.box(0.12, 1.24, 1.3, 0.05), '#ff9fb0', [s * 1.29, 0.62, 0.02])); k.add(G.box(2.7, 0.1, 1.3, 0.04), '#ff9fb0', [0, 0.06, 0.02]); g.add(k.mesh());
    const f = kit(); f.add(G.box(2.78, 1.26, 0.12, 0.1), W0, [0, 0.63, 0.7]); g.add(f.mesh()); const p = picture(2.6, 1.12, (c) => { c.fillStyle = '#e2566f'; c.font = `900 0.36px ${FONT}`; c.fillText(name, 0, -0.32); c.fillStyle = INK; c.font = `700 0.2px ${FONT}`; line.split('\n').forEach((l, i) => c.fillText(l, 0, 0.06 + i * 0.28)); }, 190); p.position.set(0, 0.63, 0.765); g.add(p);
    [[-1.18, 3.32], [1.18, 3.32]].forEach(([x, y]) => { const h = P.heart(); h.scale.setScalar(0.34); h.position.set(x, y, -0.45); h.rotation.z = x > 0 ? -0.2 : 0.2; g.add(h); }); return g;
  };
  /* an envelope with wings, for the request on its way */
  Q.plane = () => { const f = (c, a, b, d) => { const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute([...a, ...b, ...d], 3)); g.setIndex([0, 1, 2, 0, 2, 1]); g.computeVertexNormals(); return [g, c]; }, k = kit(); [f('#ffffff', [0, 0, 0.62], [-0.46, 0.1, -0.42], [-0.07, 0.02, -0.42]), f('#ffffff', [0, 0, 0.62], [0.07, 0.02, -0.42], [0.46, 0.1, -0.42]), f('#ffd3d9', [0, 0, 0.62], [-0.07, 0.02, -0.42], [0, -0.2, -0.36]), f('#f7b7c0', [0, 0, 0.62], [0.07, 0.02, -0.42], [0, -0.2, -0.36])].forEach(([g, c]) => k.add(g, c)); return new T3.Mesh(k.geo(), new T3.MeshBasicMaterial({ vertexColors: true, side: T3.DoubleSide, fog: false })); };
})();
