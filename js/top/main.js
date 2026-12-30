/* main.js — plays the opening film: turns scrolling into film time, draws the frame, and lays the words over it. */
(() => {
  const S = window.Story, SC = S.CHAP, END = S.END, W0 = S.TOP, $ = (q) => document.querySelector(q), { seg, pop, smooth, ease, clamp } = S, root = document.documentElement;
  const AT = Object.fromEntries(SC.map((s) => [s.id, s.at])), calm = matchMedia('(prefers-reduced-motion: reduce)');
  /* when the device asks for less motion we show still scenes, and offer full motion as a clear choice */
  const saved = { get: () => { try { return localStorage.getItem('story-motion') === '1'; } catch (e) { return false; } }, set: () => { try { localStorage.setItem('story-motion', '1'); } catch (e) { /* private mode */ } } };
  let still = calm.matches && !saved.get(); const showCalm = () => root.classList.toggle('calm', still), allowMotion = () => { if (still) { still = false; saved.set(); showCalm(); } };

  /* ---------- words and pictures ---------- */
  const el = (tag, o = {}, ...c) => { const e = Object.assign(document.createElement(tag), o); e.append(...c); return e; }, flat = (s) => s.replace(/\n/g, '');
  const letters = []; W0.GREETING.split('\n').forEach((l, i) => { if (i) $('#greet').append(el('br')); for (const ch of l) { const e = el('i', { textContent: ch }); e.setAttribute('aria-hidden', 'true'); $('#greet').append(e); letters.push(e); } });
  $('#rail ol').append(...SC.map((s) => el('li', {}, el('button', { type: 'button', ariaLabel: s.name }, el('b'), el('span', { textContent: s.name })))));
  $('#script ol').append(...SC.map((s) => el('li', { textContent: [s.name, ...s.cap.map((c) => flat(c[0])), ...W0.SAY.filter((q) => q.scene === s.id).map((q) => `${q.who === 'c' ? 'お客様' : 'Love_Apple'}「${flat(q.text)}」`), ...(s.id === 'talk' ? W0.CHAT.map((q) => `${q[0] === 'c' ? 'お客様' : 'Love_Apple'}「${flat(q[2])}」`) : [])].join(' ') })));
  $('#flow').append(...S.SCENES.map((s, i) => { const n = String(i + 1).padStart(2, '0'), f = el('span', { className: 'f' }, el('img', { src: `assets/flow/${n}.webp`, alt: '', width: 1120, height: 630, loading: 'lazy' })), t = el('span', { className: 'n' }, el('b', { textContent: i + 1 }), el('span', {}, ...s.title.split(/(?<=・)/).flatMap((x) => [x, el('wbr')]))); return el('li', {}, el('a', { href: `${W0.STORY_URL}#${i + 1}`, className: 'go' }, f, t)); }));
  const rail = [...document.querySelectorAll('#rail li')]; if (S.CONTACT_URL) { const a = $('#contact'); a.href = S.CONTACT_URL; a.hidden = false; }
  const dots = el('li', { className: 'dots' }, el('b'), el('b'), el('b')), chat = W0.CHAT.map(([who, at, text]) => { const e = el('li', { className: who, textContent: text }); e.hidden = true; $('#chat ol').append(e); return { e, who, at, k: -1 }; }); $('#chat ol').append(dots);

  function plain(why) { console.warn('3D view unavailable:', why); root.classList.add('plain', 'on'); letters.forEach((e) => { e.style.transform = ''; }); window.ready = 1; }

  /* ---------- renderer ---------- */
  let R; const cv = $('#film'), ask = new URLSearchParams(location.search);
  const software = (() => { try { const g = document.createElement('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'), n = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); const l = g.getExtension('WEBGL_lose_context'); l && l.loseContext(); return /basic render|swiftshader|llvmpipe|softpipe|software/i.test(n); } catch (e) { return false; } })();
  let lite = ask.has('lite') || (software && !ask.has('full')); S.lite = lite;
  const goTo = (href) => { if (still || !R) { location.href = href; return; } if (!wipe) { setPlay(false); wipe = { a: 0, href, done: false }; } };
  document.querySelectorAll('a.go').forEach((a) => { a.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); goTo(a.href); }); });
  addEventListener('pageshow', (e) => { if (e.persisted) { wipe = null; $('#wipe').style.visibility = 'hidden'; } });
  let wipe = null;
  try {
    const context = cv.getContext('webgl2', { alpha: false, depth: true, stencil: false, antialias: !lite, powerPreference: 'high-performance' }); if (!context) throw new Error('WebGL2 not available');
    R = new THREE.WebGLRenderer({ canvas: cv, context });
  } catch (e) { return plain(e.message); }
  R.shadowMap.enabled = !lite; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 1, 200), size = { w: 0, h: 0, aspect: 1 }; let dpr = lite ? 0.7 : Math.min(window.devicePixelRatio || 1, 2), W = null;
  function resize() { size.w = cv.clientWidth || innerWidth; size.h = cv.clientHeight || innerHeight; size.aspect = size.w / size.h; size.dpr = dpr; R.setPixelRatio(dpr); R.setSize(size.w, size.h, false); measure(); }

  /* ---------- scroll <-> time ---------- */
  const track = $('#track'), room = () => Math.max(1, track.offsetHeight - innerHeight), toT = () => clamp(scrollY / room()) * END, goT = (t) => scrollTo(0, (t / END) * room());
  let T = 0, clock = 0, life = 0, playing = false, playT = 0;
  function setPlay(v) { playing = v; playT = toT(); root.classList.toggle('playing', v); $('#play').setAttribute('aria-pressed', v); $('#play').setAttribute('aria-label', v ? '一時停止' : '自動再生'); }
  /* asked again while the curtain moves: aim for the new place, or close it again from where it is */
  const jump = (t, play = false) => { if (still) { goT(t); return; } if (!wipe) wipe = { a: 0, t, play, done: false }; else if (!wipe.href && !wipe.done) { wipe.t = t; wipe.play = play; } else if (!wipe.href) wipe = { a: clamp(2.12 - wipe.a), t, play, done: false }; }, aim = () => (wipe && !wipe.done && !wipe.href ? wipe.t : toT());
  $('#play').onclick = () => { allowMotion(); if (!playing && toT() > END - 0.5) return jump(0, true); setPlay(!playing); };
  $('#again').onclick = () => jump(0, !still); $('#move').onclick = () => { allowMotion(); jump(toT(), true); }; $('#brand').onclick = (e) => { e.preventDefault(); jump(0, !still); };
  calm.addEventListener('change', () => { still = calm.matches && !saved.get(); if (still) setPlay(false); showCalm(); }); showCalm();
  rail.forEach((li, i) => { li.firstChild.onclick = () => jump(SC[i].at + 0.02, playing); });
  ['wheel', 'touchmove'].forEach((e) => addEventListener(e, () => { if (playing) setPlay(false); }, { passive: true }));
  addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && e.target.closest && e.target.closest('button, a')) return; const below = scrollY > room() + 4;
    if (e.key === ' ' && !below) { e.preventDefault(); $('#play').click(); return; } if (/^(Arrow(Up|Down)|Page(Up|Down)|Home|End)$/.test(e.key)) setPlay(false);
    if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !below) { const d = e.key === 'ArrowRight' ? 1 : -1, t = aim(); let i = SC.findIndex((s) => s.at > t + 0.2); if (i < 0) i = SC.length; i = d > 0 ? i : i - 2; jump(i < 0 ? 0 : i >= SC.length ? END : SC[i].at + 0.02, playing); }
  });

  /* ---------- words over the picture ---------- */
  const mk = (e, who) => ({ el: e, p: e.firstElementChild, who, cur: null, n: 0, sp: [], w: 0, h: 0 }), sayC = mk($('#sayC'), 'c'), sayM = mk($('#sayM'), 'm'), cap = $('#cap'), greet = $('#greet'), chatEl = $('#chat'), nextEl = $('#next'), finder = $('#finder'), hint = $('#hint'), count = $('#count'), countN = $('#count b');
  let capText = '', now = -2, dusk = null, headH = 0, nCount = -1, dotsOn = null;
  function measure() { [sayC, sayM].forEach((s) => { s.w = s.el.offsetWidth; s.h = s.el.offsetHeight; }); headH = $('#head').offsetHeight; }
  const show = (e, k) => { e.style.visibility = k > 0.01 ? 'visible' : 'hidden'; };
  function bubble(s, a) {
    const q = W0.SAY.find((x) => x.who === s.who && T >= AT[x.scene] + x.from && T <= AT[x.scene] + x.to + 0.3); if (!q || !a) { s.el.style.visibility = 'hidden'; return; }
    if (s.cur !== q) { s.cur = q; s.n = -1; s.p.textContent = ''; q.text.split('\n').forEach((l, j) => { if (j) s.p.append(el('br')); for (const ch of l) s.p.append(el('i', { textContent: ch })); }); s.sp = [...s.p.querySelectorAll('i')]; s.el.classList.toggle('shout', q.text.length < 6); s.w = s.el.offsetWidth; s.h = s.el.offsetHeight; }
    const t = T - AT[q.scene], k0 = pop(t, q.from, q.to, 0.6, 0.25), k = k0 > 1 ? 1 + (k0 - 1) * 0.3 : k0, n = still ? 999 : Math.floor((t - q.from - 0.1) * 22); if (n !== s.n) { s.sp.forEach((e, j) => e.classList.toggle('y', j < n)); s.n = n; }
    const x = (a[0] * 0.5 + 0.5) * size.w, y = (0.5 - a[1] * 0.5) * size.h, sd = q.side === (a.nar ? 'phone' : 'wide'), l = clamp(sd ? x - s.w - size.h * (a.nar ? 0.085 : 0.13) : x - s.w * (s.who === 'c' ? 0.5 : 0.6), 10, size.w - s.w - 10), top = Math.max(headH + 4, y - s.h - size.h * 0.026), tx = clamp(x - l, 26, s.w - (sd ? 34 : 26));
    s.el.style.setProperty('--tx', tx + 'px'); s.el.style.transformOrigin = `${tx}px 110%`; s.el.style.transform = `translate(${l.toFixed(1)}px,${top.toFixed(1)}px) scale(${k.toFixed(4)})`; show(s.el, k);
  }
  function overlay(a) {
    const s = SC[a.scene], t = a.t; a.c.nar = a.m.nar = a.nar; bubble(sayC, a.c); bubble(sayM, a.m);
    /* greeting: letters drop in one after another */
    { const on = s.id === 'year' ? seg(t, 3.35, 3.4) * (1 - ease.in(seg(t, 9.5, 9.9))) : 0; show(greet, on); if (on > 0) { greet.style.opacity = on; letters.forEach((e, i) => { const k = still ? 1 : pop(t, 3.4 + i * 0.055, 1e9, 0.75), y = still ? 0 : Math.sin(clock * 2.2 + i * 0.5) * 0.035; e.style.transform = `translateY(${((1 - k) * -0.9 + y).toFixed(3)}em) scale(${Math.max(0, k).toFixed(3)})`; }); } }
    /* caption */
    { const c = s.cap.find((q) => t >= q[1] && t <= q[2] + 0.35), k = c ? ease.out(seg(t, c[1], c[1] + 0.5)) * (1 - ease.in(seg(t, c[2], c[2] + 0.35))) : 0; if (c && c[0] !== capText) { capText = c[0]; cap.textContent = ''; c[0].split('\n').forEach((l, i) => { if (i) cap.append(el('br', { className: 's' })); cap.append(l); }); cap.classList.toggle('low', c[3] === 'low'); } cap.style.opacity = k; cap.style.transform = `translate(-50%,${((1 - k) * -24).toFixed(1)}px) scale(${c ? (0.9 + 0.1 * pop(t, c[1], 1e9, 0.8)).toFixed(3) : 1})`; show(cap, k); }
    { const d = a.night > 0.4 || s.id === 'idea'; if (d !== dusk) { dusk = d; root.classList.toggle('dusk', d); } }
    /* how many have applied */
    { const k = s.id === 'apply' ? pop(t, 1.55, 8.9, 0.6, 0.3) : 0; show(count, k); if (k > 0) { const n = clamp(Math.floor((t - 1.35 - 0.5) / 0.27) + 1, 0, 12), p = n > 0 && n < 12 ? 1 + 0.16 * (1 - seg((t - 1.85) % 0.27, 0, 0.2)) : 1; if (n !== nCount) { nCount = n; countN.textContent = n; } count.style.transform = `translateX(-50%) scale(${(k * p).toFixed(3)})`; } }
    /* viewfinder */
    { let k = 0; S.SHOTS.forEach((x) => { k = Math.max(k, smooth(seg(T, x - 1.15, x - 0.85)) * (T < x ? 1 : 0)); }); show(finder, k); if (k > 0) { finder.style.opacity = k; finder.style.transform = `scale(${(1.16 - 0.16 * k).toFixed(3)})`; } }
    /* conversation */
    { const k = s.id === 'talk' ? pop(t, 0.25, 1e9, 0.7) : s.id === 'next' ? 1 - ease.in(seg(t, 0, 0.35)) : 0; show(chatEl, k); if (k > 0) { chatEl.style.transform = `translateX(-50%) scale(${k.toFixed(3)})`; const tt = s.id === 'talk' ? t : 99; let wait = null; chat.forEach((q) => { const v = tt < q.at ? 0 : Math.max(0.02, still ? 1 : pop(tt, q.at, 1e9, 0.6)); if (q.e.hidden !== !v) q.e.hidden = !v; if (v !== q.k) { q.k = v; q.e.style.transform = v < 1 || v > 1 ? `scale(${v.toFixed(3)})` : ''; } if (!v && !wait && tt > q.at - 1.15) wait = q; }); const id = wait ? wait.who : ''; if (id !== dotsOn) { dotsOn = id; dots.hidden = !id; dots.className = 'dots ' + id; } if (id) [...dots.children].forEach((d, i) => { d.style.transform = `translateY(${(-0.28 * Math.max(0, Math.sin(clock * 8 - i * 0.9))).toFixed(3)}em)`; }); } }
    /* the way on */
    { const k = s.id === 'next' ? pop(t, 1.25, 1e9, 0.8) : 0; show(nextEl, k); if (k > 0) nextEl.style.transform = a.nar ? `translateX(-50%) scale(${k.toFixed(3)})` : `translate(-50%,-50%) scale(${k.toFixed(3)})`; }
    { const k = s.id === 'year' && T > 4.2 ? smooth(seg(t, 4.2, 4.8)) * (1 - smooth(seg(t, 9, 9.6))) : 0; show(hint, k); hint.style.opacity = k; }
    if (a.scene !== now) { now = a.scene; rail.forEach((li, j) => { li.className = j < now ? 'did' : j === now ? 'now' : ''; li.firstChild.toggleAttribute('aria-current', j === now); }); }
  }
  const wipeEl = $('#wipe');
  function runWipe(dt) {
    if (!wipe) return; const D2 = Math.hypot(innerWidth, innerHeight) * 0.62; wipe.a += dt / 0.42; wipeEl.style.visibility = 'visible';
    if (wipe.a >= 1 && !wipe.done) { wipe.done = true; if (wipe.href) { wipeEl.style.setProperty('--r', '0px'); location.href = wipe.href; return; } goT(wipe.t); T = wipe.t; setPlay(wipe.play); playT = wipe.t; wipe.a = 1; }
    if (wipe.href && wipe.done) { if (wipe.a > 12) { wipe = null; wipeEl.style.visibility = 'hidden'; } return; }
    const k = wipe.a < 1 ? 1 - ease.io(wipe.a) : ease.io(clamp(wipe.a - 1.12)); wipeEl.style.setProperty('--r', (k * D2).toFixed(1) + 'px'); if (wipe.a > 2.15) { wipe = null; wipeEl.style.visibility = 'hidden'; }
  }

  /* ---------- loop ---------- */
  function draw() { const a = S.film.frame(W, T, clock, cam, size, life); R.render(scene, cam); overlay(a); }
  let last = 0, slow = 0, n = 0, eased = false, below = null;
  function tick(ms) {
    requestAnimationFrame(tick); const raw = (ms - last) / 1000, dt = Math.min(0.05, raw); last = ms; life += dt; const over = scrollY - room(), b = over > innerHeight * 0.45; if (b !== below) { below = b; root.classList.toggle('below', b); }
    if (over > innerHeight + 40 && !wipe) return; /* only the pictures below are visible */
    if (still) { const t = toT(); let i = SC.length - 1; while (i > 0 && t < SC[i].at - 0.01) i--; T = SC[i].hold; draw(); return; }
    clock += dt; if (playing && !wipe && Math.abs(toT() - playT) > 0.9) setPlay(false); /* the page was moved another way, e.g. by its scroll bar */
    if (playing && !wipe) { playT += dt; if (playT >= END) { playT = END; goT(END); setPlay(false); } else goT(playT); }
    runWipe(dt); if (!wipe || wipe.done) { const g = toT(); T += (g - T) * (1 - Math.exp(-dt * 6.5)); if (Math.abs(g - T) < 0.0005) T = g; } draw();
    /* keep it smooth on modest machines */
    if (raw < 0.25) { if (lite && !eased && dpr < 1 && n > 90 && slow < 0.0172) { dpr = Math.min(1, dpr * 1.16); n = 0; resize(); } slow = slow * 0.95 + raw * 0.05; if (++n > 60 && slow > (lite ? 0.036 : 0.026)) { const floor = lite ? 0.5 : 0.85; n = 0; eased = true; if (dpr > floor) { dpr = Math.max(floor, dpr * 0.82); slow = 0.016; resize(); } else if (!lite) { lite = true; W.key.castShadow = false; R.shadowMap.enabled = false; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); slow = 0.016; } } }
  }
  /* photos of the three happy moments: the film takes them itself while loading */
  function shoot() { const w = 600, h = 400, old = { ...size }; S.shooting = true; R.setPixelRatio(1); R.setSize(w, h, false); Object.assign(size, { w, h, aspect: w / h, dpr: 1 }); W.pics = S.SHOTS.map((x) => { S.film.frame(W, x - 0.12, x, cam, size, x + 0.4); R.render(scene, cam); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(cv, 0, 0, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; R.initTexture(t); return t; }); W.photos.forEach((p, i) => { p.userData.pic.material.map = W.pics[i]; p.userData.pic.material.needsUpdate = true; }); W.card.userData.pic.material.map = W.pics[0]; W.card.userData.pic.material.needsUpdate = true; Object.assign(size, old); S.shooting = false; }

  /* ---------- load in small steps so the bar really moves ---------- */
  (async () => {
    const bar = $('#load b'), rest = () => new Promise((r) => setTimeout(r)), P = S.P;
    try {
      const f = '新年お仕事依頼応募福¥契約デザイン'; await Promise.race([Promise.all([document.fonts.load('900 40px "Zen Maru Gothic"', f), document.fonts.load('700 40px "Zen Maru Gothic"', f)]).catch(() => 0), new Promise((r) => setTimeout(r, 2500))]);
      await P.loadArt(); const jobs = [...S.warm, P.heartGeo, P.starGeo, P.cloudGeo, P.bulb, () => S.Q.digit(2), () => S.Q.digit(0), () => S.Q.digit(7), S.Q.sheep, S.Q.kotatsu, S.Q.sled];
      for (let i = 0; i < jobs.length; i++) { jobs[i](); bar.style.transform = `scaleX(${((i + 1) / (jobs.length + 5)).toFixed(3)})`; await rest(); }
      W = S.film.build(scene); W.key.castShadow = !lite; const sh = W.key.shadow; sh.mapSize.set(2048, 2048); Object.assign(sh.camera, { left: -9.5, right: 9.5, top: 9, bottom: -7, near: 1, far: 30 }); sh.normalBias = 0.035; sh.bias = -0.0004; await rest();
      resize(); shoot(); bar.style.transform = 'scaleX(.95)'; await rest(); resize(); T = toT(); scene.traverse((o) => { if (o.material && o.material.map) R.initTexture(o.material.map); }); W.tex.forEach((t) => R.initTexture(t)); R.compile(scene, cam); for (const s of SC) { S.film.frame(W, s.hold, 0, cam, size); R.render(scene, cam); await rest(); }
    } catch (e) { console.error(e); return plain(e.message); }
    addEventListener('resize', () => { resize(); if (playing && !wipe) goT(playT); }); document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', measure); cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); location.reload(); });
    draw(); root.classList.add('on'); window.ready = 1;
    if (!/[?&]hold/.test(location.search)) requestAnimationFrame((t) => { last = t; tick(t); if (!still && scrollY < 4) setPlay(true); });
  })();
  /* for checking single frames: open ?hold and call Story.seek(seconds) */
  S.debug = { R, scene, cam, get W() { return W; } };
  S.seek = (t, c = t) => { T = t; clock = life = c; draw(); return R.info.render; };
})();
