/* acting.js — how the characters move and look alive. Shared by the opening film (index.html) and the workflow film (story.html). */
(() => {
  const S = window.Story, { seg, lerp, clamp, smooth } = S, { sin, cos, abs, max, PI, floor } = Math;

  /* cue list: "time pose [seconds]; ..." */
  const cues = (s) => s.trim().split(/\s*;\s*/).filter(Boolean).map((r) => { const [t, p, d] = r.split(' '); return { t: +t, p, d: d ? +d : 0.6 }; });
  /* list of [time, height, seconds in the air]: returns height above the floor and squash */
  function hop(list, T) {
    let y = 0, s = 0;
    for (const [t, h, d = 0.5] of list) { if (!h || T < t - 0.18 || T > t + d + 0.45) continue;
      if (T < t) s -= 0.085 * sin(PI * seg(T, t - 0.18, t)) ; else if (T < t + d) { const u = (T - t) / d; y = h * 4 * u * (1 - u); s += 0.07 * sin(PI * u); } else { const u = seg(T, t + d, t + d + 0.45); s -= 0.09 * sin(u * PI * 2.2) * (1 - u); } }
    return [y, 1 + s / (1 + 3 * abs(s))];
  }
  const cue = (list, T) => { let i = 0; while (i < list.length - 1 && T >= list[i + 1][0]) i++; return [list[i], list[max(0, i - 1)], seg(T, list[i][0], list[i][0] + 0.16)]; };
  /* eyes that look around: list of [time, x, y], jumping quickly from one point to the next like real eyes */
  function eyeAt(list, len, t, out) { t = ((t % len) + len) % len; let i = 0; while (i < list.length - 1 && t >= list[i + 1][0]) i++; const a = list[(i + list.length - 1) % list.length], b = list[i], k = smooth(seg(t, b[0], b[0] + 0.11)); for (let q = 1; q < 4; q++) out[q - 1] = lerp(a[q] || 0, b[q] || 0, k); return out; }
  const GLANCE = [[0, 0, 0], [1.9, 0.5, 0.1], [2.7, 0, 0], [4.4, -0.45, 0.05], [5.0, -0.2, -0.3], [5.6, 0, 0], [7.6, 0.3, 0.35], [8.2, 0, 0]];
  const wink = (t, len, at) => { t = ((t % len) + len) % len; let v = 0; for (const a of at) v = max(v, sin(PI * seg(t, a, a + 0.17))); return v; };
  /* a friendly wave: the forearm swings from the elbow, the hand comes late, the fingers last. k = strength 0..1 */
  const hello = (p, k) => ({ d: [0, 0.03 * k * abs(cos(p)), 0.03 * k * sin(p * 0.5)], fan: k * 0.44 * sin(p), wag: k * (0.44 * sin(p) - 0.72 * sin(p - 0.7)), trail: -0.17 * k * sin(p - 1.5), ripple: 0.35 * smooth(seg(k, 0, 0.15)) + 0.65 * k, beat: p });
  /* three or four swings, a short breath, and again */
  const HELLO = 3.7, greet = (t) => { const u = ((t % HELLO) + HELLO) % HELLO; return [u * 7.9, 0.1 + 0.9 * smooth(seg(u, 0, 0.5)) * (1 - smooth(seg(u, 2.75, 3.5)))]; };
  /* typing: one finger after another */
  const KEYS = [0, 2, 1, 0, 1, 2, 0, 2], tapping = (T, s, on) => { const b = T * 5.2 + s, n = floor(b), u = b - n, hit = on * sin(PI * u) ** 2, f = KEYS[((n % 8) + 8) % 8], tap = [0, 0, 0]; tap[f] = hit; tap[(f + 1) % 3] = hit * 0.25; return { d: [(f - 1) * 0.018 * hit, 0.02 * (1 - hit) * on, 0], tap }; };

  /* 'wide' is not another eye: the usual one opens further, in a quarter of a second */
  const lid = (k) => (k === 'wide' ? 'open' : k), wider = (a, b, u) => lerp(b === 'wide' ? 1 : 0, a === 'wide' ? 1 : 0, u * u * (3 - 2 * u) + 0.22 * sin(PI * u) * (a === 'wide' ? 1 : 0));
  /* one character, one moment. o.talk = the mouth speaks */
  function act(bear, T, clock, o) {
    const [f, g, u] = cue(o.face, T), b = (clock + o.seed) % (3.4 + o.seed), bl = b < 0.14 ? sin((b / 0.14) * PI) : 0, change = lid(f[1]) !== lid(g[1]) ? 1 - abs(u * 2 - 1) : 0;
    bear.pose(o.poses, T); const [hy, sq] = hop(o.hops, T), lk = o.look(T), br = sin(clock * 2.1 + o.seed) * 0.006;
    let mouth = lerp(g[2], f[2], u); if (o.talk) mouth = 0.3 + 0.7 * abs(sin(T * 10));
    bear.apply({ x: o.x, y: (bear.floor = o.y) + hy, z: o.z, yaw: o.yaw, run: o.run, phase: o.phase, head: o.head, squash: sq + br * (1 - o.run) + (o.bounce || 0), lean: o.lean || 0, bend: o.bend, look: [lk[0] * (1 - o.run) + o.peek + (o.nod ? o.nod[0] : 0), lk[1] + (o.nod ? o.nod[1] : 0)], tilt: sin(clock * 0.9 + o.seed) * 0.018 + (o.tilt || 0), gaze: o.gaze, eyes: lid(u < 0.5 ? g[1] : f[1]), wide: f[1] === 'wide' || g[1] === 'wide' ? wider(f[1], g[1], seg(T, f[0], f[0] + 0.26)) : 0, blink: max(bl * (o.wink === undefined ? 1 : 0), change, o.wink || 0), mouth, brow: f[3], browY: f[4], air: hy, clock, L: o.L, R: o.R });
  }
  Object.assign(S, { cues, hop, cue, eyeAt, GLANCE, wink, hello, greet, tapping, act });
})();
