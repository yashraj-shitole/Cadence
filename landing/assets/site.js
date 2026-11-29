/* Cadence landing page: the loud opening screen, the wave that quiets it, and the small live demos. No dependencies. */
(function () {
  'use strict';
  var html = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var still = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------------- how much this device should be asked to do ---------------- */
  var LEVELS = {
    high: { dust: 8000, res: 1, wide: 30, narrow: 15 },
    mid: { dust: 5000, res: .8, wide: 22, narrow: 11 },
    low: { dust: 1800, res: .6, wide: 14, narrow: 8 }
  };
  var cores = navigator.hardwareConcurrency || 8, memory = navigator.deviceMemory || 8, saver = !!(navigator.connection && navigator.connection.saveData);
  var tier = 'high', Q = LEVELS.high;
  function setTier(t) {
    tier = t; Q = LEVELS[t]; html.dataset.tier = t;
    if (t === 'low') html.dataset.glass = 'solid'; /* the design system's solid surfaces: no live blur at all */
  }
  setTier(memory <= 2 || cores <= 2 || saver ? 'low' : memory <= 4 || cores <= 4 ? 'mid' : 'high');
  function probeFrames() { /* the hardware numbers can flatter: if the loud screen itself stutters, step down once */
    var gaps = [], prev = 0;
    function tick(now) {
      if (document.hidden || isQuiet()) return;
      if (prev && now - prev < 200) gaps.push(now - prev); /* longer gaps are a paused tab, not a slow device */
      prev = now;
      if (gaps.length < 45) { requestAnimationFrame(tick); return; }
      gaps.sort(function (a, b) { return a - b; });
      if (gaps[22] > 28 && tier !== 'low') setTier(tier === 'high' ? 'mid' : 'low');
    }
    requestAnimationFrame(tick);
  }
  var TICK = '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i>';

  /* ---------------- theme follows the system ---------------- */
  var dark = matchMedia('(prefers-color-scheme: dark)'), contrast = matchMedia('(prefers-contrast: more)');
  function theme() { html.dataset.theme = (contrast.matches ? 'hc-' : '') + (dark.matches ? 'dark' : 'light'); }
  [dark, contrast].forEach(function (m) { if (m.addEventListener) m.addEventListener('change', theme); });

  /* ---------------- the noise (every app and message here is made up) ---------------- */
  var RED = '#e0291a', ORG = '#b95406', PNK = '#c4146c', VIO = '#6b2fd0', TEA = '#0b7a5e', BLU = '#2456d6';
  var note = function (app, text, c, ic, n) { return { cls: 'ping', c: c, html: '<span class="ic">' + ic + '</span><span><b>' + app + '</b>' + text + '</span>' + (n ? '<em>' + n + '</em>' : '') }; };
  var dlg = function (title, text, c, ic, yes, no) { return { cls: 'dlg', c: c, html: '<span class="x">×</span><div class="ic">' + ic + '</div><b>' + title + '</b>' + text + '<div class="btns"><span>' + yes + '</span><span>' + no + '</span></div>' }; };
  var ban = function (text, time, warn) { return { cls: 'ban' + (warn ? ' warn' : ''), c: RED, html: '<span>' + text + '</span><time data-t="' + time + '"></time>' }; };
  var bub = function (n) { return { cls: 'bub', c: RED, html: n }; };
  var NOISE = [
    note('Habit app', 'You broke your 34 day streak!', RED, '!', '99+'),
    note('To-do app', '17 tasks overdue', ORG, '17', '17'),
    dlg('Don’t lose your streak!', 'Buy a streak freeze before midnight.', PNK, '🔥', 'Buy a freeze', 'Let it burn'),
    ban('STREAK ENDS IN', 3599),
    note('Habit app', 'Your friends are way ahead of you', RED, '↓', '8'),
    note('Daily reward', 'Claim it now or it is gone', TEA, '%', '3'),
    bub('99+'),
    note('Notes app', 'Upgrade to Pro to keep writing', VIO, '★', '1'),
    dlg('70% off Premium', 'This offer will never return. Again.', VIO, '%', 'Claim offer', 'No, I like paying more'),
    note('To-do app', 'You haven’t opened us today', ORG, '?'),
    ban('REWARD EXPIRES IN', 299, true),
    note('Coach', 'Hey! Where did you go? 😢', BLU, '?', '2'),
    note('Reminder', 'You have 6 reminders about reminders', BLU, '6', '6'),
    dlg('Enjoying the app?', '★★★★★ Tell everyone, right now.', ORG, '★', 'Rate 5 stars', 'Ask me in a minute'),
    bub('47'),
    note('Streak alert', 'Only 2 hours left. Don’t lose it all!', PNK, '2h', '2'),
    ban('YOU ARE FALLING BEHIND', 59),
    note('Rewards', 'You earned 5 gems! Open now', TEA, '💎', '5'),
    dlg('Turn on notifications', 'Never miss a single alert, ever.', BLU, '🔔', 'Allow all', 'Allow'),
    note('Leaderboard', 'A stranger just passed you', VIO, '▲', '12'),
    bub('!'),
    note('To-do app', 'OVERDUE: water the plants (×4)', RED, '4', '4')
  ];

  var hero = $('#hero'), noise = $('#noise'), quietEl = $('#quiet'), pile = $('#pile'), hush = $('#hush');
  var next = 0, unread = 0, beat = 0, timers = [], visible = true;
  var cap = function () { return innerWidth <= 760 ? Q.narrow : Q.wide; };
  var isQuiet = function () { return hero.classList.contains('calm') || hero.classList.contains('waving'); };

  function overlap(a, b) { return Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t)); }
  function place(el) { /* try a few spots and keep the one that covers the words and the way out least */
    var S = noise.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    var keep = $$('.alerts, h1, .copy > p:not(.alerts), #hush, .tap', noise).map(function (k) {
      var r = k.getBoundingClientRect(), pad = k.id === 'hush' || k.className === 'tap' ? 40 : 0;
      return { l: r.left - S.left - pad, r: r.right - S.left + pad, t: r.top - S.top - pad, b: r.bottom - S.top + pad };
    });
    var best = null, tries = Math.random() < .12 ? 1 : 16;
    for (var i = 0; i < tries; i++) {
      var x = -24 + Math.random() * (S.width - w + 48), y = 70 + Math.random() * Math.max(0, S.height - h - 90);
      var box = { l: x, r: x + w, t: y, b: y + h }, cost = keep.reduce(function (n, k) { return n + overlap(box, k); }, 0);
      if (!best || cost < best.cost) best = { x: x, y: y, cost: cost };
      if (!cost) break;
    }
    el.style.left = best.x + 'px'; el.style.top = best.y + 'px';
  }
  function clock() {
    $$('[data-t]', pile).forEach(function (el) { var t = +el.dataset.t, m = Math.floor(t / 60), s = t % 60; el.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; });
  }
  function spawn(delay) {
    var n = NOISE[next++ % NOISE.length], el = document.createElement('div');
    el.className = 'pop ' + n.cls; el.innerHTML = n.html;
    el.style.setProperty('--c', n.c); el.style.setProperty('--r', (Math.random() * 16 - 8).toFixed(1) + 'deg'); el.style.setProperty('--d', (delay || 0) + 's');
    pile.appendChild(el); place(el); clock();
    unread += 1 + Math.floor(Math.random() * 3); $('#unread').textContent = unread;
  }
  function stop() { timers.forEach(clearInterval); timers = []; noise.classList.remove('tick'); }
  function start() {
    stop(); pile.innerHTML = ''; next = 0; unread = 0;
    var first = still.matches ? cap() : 9;
    for (var i = 0; i < first; i++) spawn(still.matches ? 0 : i * .09);
    if (still.matches) return; /* less motion: the whole pile at once, nothing moving or blinking */
    setTimeout(probeFrames, 1200);
    var awake = function () { return visible && !document.hidden; };
    timers.push(setInterval(function () { if (awake() && pile.children.length < cap()) spawn(); }, 330));
    timers.push(setInterval(function () { if (awake() && pile.children.length >= cap()) { pile.removeChild(pile.firstChild); spawn(); } }, 700));
    timers.push(setInterval(function () { /* one blink a second, shared by everything */
      if (!awake()) return;
      noise.classList.toggle('tick'); beat++;
      if (beat % 2 === 0) { $$('[data-t]', pile).forEach(function (el) { el.dataset.t = Math.max(0, +el.dataset.t - 1); }); clock(); }
    }, 500));
    if (tier !== 'low') timers.push(setInterval(function () { /* something buzzes */
      var all = pile.children; if (!awake() || !all.length) return;
      var el = all[Math.floor(Math.random() * all.length)];
      if (el.animate) el.animate([{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 340 });
    }, 420));
  }

  /* ---------------- the wave: grows from the button, turns each popup into dust, uncovers Cadence ----------------
     Built to stay smooth on weak phones:
       - the reveal and the ring are browser animations, not per-frame style writes;
       - every popup is measured once, before anything moves, so no frame forces a layout;
       - the dust lives in fixed typed arrays (no garbage collection), with a budget per device,
         drawn one colour at a time on a canvas smaller than the screen;
       - the rest of the page, and live blur, only come back after the last speck is gone. */
  var DUR = 1350, fx = $('#fx'), ctx = fx.getContext('2d'), ringEl = $('#ring');
  var COLORS = [], X, Y, VX, VY, LIFE, MAX, SIZE, HUE, count = 0, room = 0;
  var wave = null, raf = 0, last = 0, safety = 0, lead = 0, fromKeys = false, anims = [];
  var ease = function (p) { return .5 - Math.cos(Math.PI * p) / 2; };
  var hue = function (c) { var i = COLORS.indexOf(c); return i < 0 ? COLORS.push(c) - 1 : i; };

  function reserve(n) {
    if (room !== n) {
      room = n; X = new Float32Array(n); Y = new Float32Array(n); VX = new Float32Array(n); VY = new Float32Array(n);
      LIFE = new Float32Array(n); MAX = new Float32Array(n); SIZE = new Float32Array(n); HUE = new Uint8Array(n);
    }
    count = 0; COLORS = [];
  }
  function measure(el, S, ox, oy) {
    var r = el.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    var cx = r.left - S.left + r.width / 2, cy = r.top - S.top + r.height / 2;
    var a = (parseFloat(el.style.getPropertyValue('--r')) || 0) * Math.PI / 180;
    return {
      el: el, w: w, h: h, cx: cx, cy: cy, ca: Math.cos(a), sa: Math.sin(a), tone: el.style.getPropertyValue('--c') || RED,
      kind: el.classList.contains('ban') ? 'ban' : el.classList.contains('bub') ? 'bub' : el.classList.contains('dlg') ? 'dlg' : 'ping',
      warn: el.classList.contains('warn'),
      d: Math.max(0, Math.hypot(cx - ox, cy - oy) - Math.min(w, h) / 2)
    };
  }
  function colourAt(p, u, v) {
    var speck = Math.random();
    if (p.kind === 'bub') return speck < .12 ? '#ffd9d4' : RED;
    if (p.kind === 'ban') return speck < .14 ? (p.warn ? '#231a00' : '#ffd9d4') : (p.warn ? '#f2b705' : RED);
    if (p.kind === 'dlg') { if ((v > p.h / 2 - 76 && v < p.h / 2 - 34 && Math.abs(u) < p.w / 2 - 18) || (v < -p.h / 2 + 66 && Math.abs(u) < 23)) return p.tone; }
    else if (u < -p.w / 2 + 50 && u > -p.w / 2 + 14 && Math.abs(v) < 18) return p.tone;
    return speck < .5 ? '#c9bec1' : speck < .85 ? '#a3969a' : '#6f6064'; /* greys, so white cards still show over the light screen */
  }
  function shatter(p, ox, oy) {
    p.el.style.visibility = 'hidden';
    for (var n = p.n; n > 0 && count < room; n--, count++) {
      var u = (Math.random() - .5) * p.w, v = (Math.random() - .5) * p.h;
      var x = p.cx + u * p.ca - v * p.sa, y = p.cy + u * p.sa + v * p.ca, dx = x - ox, dy = y - oy, d = Math.sqrt(dx * dx + dy * dy) || 1;
      var push = 70 + Math.random() * 260;
      X[count] = x; Y[count] = y;
      VX[count] = dx / d * push + (Math.random() - .5) * 120; VY[count] = dy / d * push + (Math.random() - .5) * 120 - 30;
      LIFE[count] = MAX[count] = .5 + Math.random() * .8;
      SIZE[count] = p.speck * (.6 + Math.random() * .9);
      HUE[count] = hue(colourAt(p, u, v));
    }
  }
  function dust(dt) {
    var drag = Math.pow(.06, dt), i = 0;
    while (i < count) {
      var life = LIFE[i] - dt;
      if (life <= 0) { /* swap the last speck into this slot */
        count--;
        X[i] = X[count]; Y[i] = Y[count]; VX[i] = VX[count]; VY[i] = VY[count]; LIFE[i] = LIFE[count]; MAX[i] = MAX[count]; SIZE[i] = SIZE[count]; HUE[i] = HUE[count];
        continue;
      }
      LIFE[i] = life; VX[i] *= drag; VY[i] = VY[i] * drag - 40 * dt; X[i] += VX[i] * dt; Y[i] += VY[i] * dt; i++;
    }
    ctx.clearRect(0, 0, wave.W, wave.H);
    for (var c = 0; c < COLORS.length; c++) {
      ctx.fillStyle = COLORS[c];
      for (var j = 0; j < count; j++) {
        if (HUE[j] !== c) continue;
        var s = SIZE[j] * (.25 + .75 * LIFE[j] / MAX[j]); /* specks shrink away instead of fading */
        ctx.fillRect(X[j], Y[j], s, s);
      }
    }
  }
  function frame(now) {
    if (!wave) { raf = 0; return; }
    var dt = Math.min(.034, (now - last) / 1000 || .016); last = now;
    var t = anims.length && anims[0].currentTime != null ? anims[0].currentTime : now - wave.t0;
    var p = Math.min(1, t / DUR), r = wave.r0 + (wave.R - wave.r0) * ease(p);
    if (!anims.length) quietEl.style.clipPath = 'circle(' + r + 'px at ' + wave.x + 'px ' + wave.y + 'px)';
    while (wave.next < wave.left.length && wave.left[wave.next].d <= r) shatter(wave.left[wave.next++], wave.x, wave.y);
    if (p >= 1) covered();
    dust(dt);
    if (p >= 1 && !count) { open(); return; }
    raf = requestAnimationFrame(frame);
  }
  function animate() { /* the same curve, handed to the browser as keyframes */
    if (!quietEl.animate) return;
    var clip = [], ring = [], N = 24;
    for (var i = 0; i <= N; i++) {
      var p = i / N, r = wave.r0 + (wave.R - wave.r0) * ease(p);
      clip.push({ clipPath: 'circle(' + r.toFixed(1) + 'px at ' + wave.x.toFixed(1) + 'px ' + wave.y.toFixed(1) + 'px)' });
      ring.push({ transform: 'scale(' + (r * 1.03 / 300).toFixed(4) + ')', opacity: (1 - p * p * p).toFixed(3) });
    }
    ringEl.style.left = (wave.x - 300) + 'px'; ringEl.style.top = (wave.y - 300) + 'px';
    anims = [quietEl.animate(clip, { duration: DUR, fill: 'both' }), ringEl.animate(ring, { duration: DUR, fill: 'both' })];
  }
  function covered() { /* the wave has reached every corner: the quiet screen becomes the real one */
    if (hero.classList.contains('calm')) return;
    hero.classList.add('calm'); hero.classList.remove('waving'); quietEl.removeAttribute('inert');
    anims.forEach(function (a) { a.cancel(); }); anims = [];
    quietEl.style.clipPath = ''; pile.innerHTML = '';
    html.classList.remove('loud');
    $('#status').textContent = 'Noise turned down. One quiet thing at a time.';
    tint(getComputedStyle(html).getPropertyValue('--backdrop').trim());
    if (fromKeys) $('#get-hero').focus({ preventScroll: true });
  }
  function open() { /* nothing is moving any more: bring in the rest of the site */
    clearTimeout(safety); cancelAnimationFrame(raf); raf = 0; wave = null; count = 0;
    covered(); fx.width = fx.height = 0; /* give the canvas memory back */
    hero.classList.add('open');
  }
  function prepare() { /* all the reading and the first paint of the hidden screen happen before anything moves */
    var S = noise.getBoundingClientRect(), b = hush.getBoundingClientRect();
    var x = b.left - S.left + b.width / 2, y = b.top - S.top + b.height / 2, W = noise.clientWidth, H = noise.clientHeight;
    var R = Math.max(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y)) + 60;
    var left = $$('.pop', pile).map(function (el) { return measure(el, S, x, y); }).sort(function (a, c) { return a.d - c.d; });
    var area = left.reduce(function (n, p) { return n + p.w * p.h; }, 0) || 1;
    left.forEach(function (p) {
      p.n = Math.floor(Q.dust * p.w * p.h / area);
      p.speck = Math.max(1.8, Math.min(4.2, Math.sqrt(p.w * p.h / (p.n || 1)) * .45)); /* fewer specks are drawn bigger */
    });
    wave = { x: x, y: y, W: W, H: H, R: R, r0: 30, t0: 0, left: left, next: 0 };
    reserve(Q.dust);
    fx.width = Math.round(W * Q.res); fx.height = Math.round(H * Q.res); fx.style.width = W + 'px'; fx.style.height = H + 'px';
    ctx.setTransform(Q.res, 0, 0, Q.res, 0, 0);
    quietEl.style.clipPath = 'circle(0px at ' + x + 'px ' + y + 'px)';
    hero.classList.add('waving');
  }
  function go() {
    wave.t0 = last = performance.now();
    animate(); raf = requestAnimationFrame(frame);
    safety = setTimeout(open, DUR + 2200); /* if frames are paused (a hidden tab), still arrive */
  }
  function finish() { covered(); open(); } /* no show: reduced motion, the skip link */
  function turnDown(keys) {
    if (isQuiet() || hush.classList.contains('is-on')) return;
    fromKeys = keys; hush.classList.add('is-on'); stop(); fitPhone(); noise.scrollTop = 0;
    if (still.matches) { finish(); return; }
    prepare();
    lead = setTimeout(go, 170); /* the switch slides while the browser paints the hidden screen */
  }
  function lock() { html.classList.add('loud'); scrollTo({ top: 0, behavior: 'instant' }); }
  function turnUp() {
    clearTimeout(lead); clearTimeout(safety); cancelAnimationFrame(raf); raf = 0; wave = null; count = 0;
    anims.forEach(function (a) { a.cancel(); }); anims = [];
    hero.classList.remove('calm', 'waving', 'open'); quietEl.style.clipPath = ''; quietEl.setAttribute('inert', ''); hush.classList.remove('is-on');
    $('#status').textContent = '';
    lock(); tint('#1b0f12'); start(); if (fromKeys) hush.focus({ preventScroll: true });
  }
  function tint(c) { $('meta[name="theme-color"]').setAttribute('content', c); } /* the browser's own bar follows the screen */

  hush.addEventListener('click', function (e) { turnDown(e.detail === 0); });
  $('#loud').addEventListener('click', function (e) { fromKeys = e.detail === 0; turnUp(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !isQuiet()) turnDown(true); });
  $('.skip').addEventListener('click', function (e) { /* keyboard users can pass the opening in one step */
    if (hero.classList.contains('open')) return;
    e.preventDefault(); stop(); finish(); $('#main').focus();
  });
  pile.addEventListener('click', function (e) { /* close one, two more arrive */
    var el = e.target.closest('.pop'); if (!el || isQuiet()) return;
    el.remove(); spawn(); spawn(.12);
    while (pile.children.length > cap() + 4) pile.removeChild(pile.firstChild);
  });

  /* ---------------- the phone is sized to the window ---------------- */
  function fitPhone() {
    $('.today .phone').style.setProperty('--s', Math.min(1, Math.max(.55, Math.min((innerHeight - 150) / 696, innerWidth < 700 ? 1 : innerWidth / 1100))).toFixed(3));
  }
  addEventListener('resize', fitPhone);

  /* ---------------- the following bar ---------------- */
  var dock = $('#dock');
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (e) {
      visible = e[0].isIntersecting;
      var past = e[0].intersectionRatio < .15;
      dock.classList.toggle('on', past); dock.toggleAttribute('inert', !past);
    }, { threshold: [0, .15] }).observe(hero);
  }

  /* ---------------- demo: one thing next ---------------- */
  var BEATS = [['Glass of water', 'Right after waking'], ['Stretch', 'Before the first meeting'], ['Read 10 pages', 'After chai, on the balcony'], ['Evening walk', 'After dinner · Minimum: 5 minutes']];
  var done = 0;
  function drawNext() {
    var b = BEATS[done], bars = BEATS.map(function (x, i) { return '<i class="cd-beat' + (i < done ? ' is-done' : '') + '"></i>'; }).join('');
    $('#dBar').innerHTML = bars; $('#dCount').innerHTML = done + '/' + BEATS.length + '<small>beats done</small>';
    $('#dTitle').textContent = b ? b[0] : 'That’s today';
    $('#dLine').textContent = b ? b[1] : BEATS.length + ' of ' + BEATS.length + ' beats done. Rest well.';
    $('#dDone').textContent = b ? 'Mark done' : 'Start again';
  }
  $('#dDone').addEventListener('click', function () { done = done === BEATS.length ? 0 : done + 1; drawNext(); });
  drawNext();

  /* ---------------- demo: capture ---------------- */
  var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  $('#addForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var input = $('#addInput'), v = input.value.trim(); if (!v) { input.focus(); return; }
    var list = $('#addList'), row = document.createElement('div');
    row.className = 'cd-row cd-glass';
    row.innerHTML = '<div class="cd-row__body"><div class="cd-row__title">' + esc(v) + '</div><div class="cd-row__sub">Today</div></div>';
    list.insertBefore(row, list.firstChild);
    while (list.children.length > 2) list.removeChild(list.lastChild);
    input.value = '';
  });

  /* ---------------- demo: undo ---------------- */
  var uRow = $('#uRow'), uToast = $('#uToast'), uTimer = 0;
  function setDone(on) {
    clearTimeout(uTimer);
    uRow.classList.toggle('is-done', on); $('#uCheck').setAttribute('aria-pressed', on); uToast.hidden = !on;
    if (on) uTimer = setTimeout(function () { uToast.hidden = true; }, 5000);
  }
  $('#uCheck').innerHTML = TICK;
  $('#uCheck').addEventListener('click', function () { setDone(!uRow.classList.contains('is-done')); });
  $('#uUndo').addEventListener('click', function () { setDone(false); $('#uCheck').focus(); });

  /* ---------------- forgiving streaks: the app's own rules ---------------- */
  var TODAY = 31;
  var cells = ('ddmddrd' + 'dxddmrr' + 'ddddmrd' + 'dddrddd' + 'ddmt').split('');
  while (cells.length < 35) cells.push('f');
  var brush = 'd', painting = false, dots = $('#dots');
  var WORD = { d: 'done', m: 'minimum', r: 'rest day', x: 'missed', t: 'today, open', f: 'not started' };
  var SAY = { d: 'Done adds a day.', m: 'The minimum counts in full.', r: 'A rest day keeps the streak without adding to it.', x: 'A miss ends the streak, and stays a quiet grey dot.' };
  cells.forEach(function (c, i) {
    var b = document.createElement('button'); b.type = 'button'; b.dataset.i = i; b.disabled = c === 'f';
    dots.appendChild(b);
  });
  function paintAll() {
    $$('button', dots).forEach(function (b, i) { b.dataset.s = cells[i]; b.setAttribute('aria-label', 'Day ' + (i + 1) + ': ' + WORD[cells[i]]); });
    var streak = 0;
    for (var i = TODAY; i >= 0; i--) { var c = cells[i]; if (c === 'd' || c === 'm') streak++; else if (c === 'x') break; }
    var kept = cells.filter(function (c) { return c === 'd' || c === 'm'; }).length;
    var missed = cells.filter(function (c) { return c === 'x'; }).length;
    $('#streak').textContent = streak; $('#kept').textContent = kept; $('#of').textContent = 'of ' + (kept + missed) + ' active days';
  }
  function put(i) { if (i > TODAY) return; cells[i] = brush; paintAll(); $('#say').textContent = SAY[brush]; }
  dots.addEventListener('pointerdown', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; painting = e.pointerType !== 'touch' || e.isPrimary; if (b.hasPointerCapture && b.hasPointerCapture(e.pointerId)) b.releasePointerCapture(e.pointerId); put(+b.dataset.i); });
  dots.addEventListener('pointermove', function (e) { if (!painting) return; var el = document.elementFromPoint(e.clientX, e.clientY); if (el && el.parentNode === dots && !el.disabled) put(+el.dataset.i); });
  addEventListener('pointerup', function () { painting = false; });
  addEventListener('pointercancel', function () { painting = false; });
  dots.addEventListener('click', function (e) { if (e.detail === 0 && e.target.dataset.i) put(+e.target.dataset.i); });
  $$('#brush button').forEach(function (b) { b.addEventListener('click', function () { brush = b.dataset.b; $$('#brush button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }); });
  paintAll();

  /* ---------------- palettes recolour the whole page, as they do the app ---------------- */
  $$('#pals button').forEach(function (b) {
    b.addEventListener('click', function () {
      html.dataset.palette = b.dataset.p;
      $$('#pals button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    });
  });

  /* ---------------- version and size of the latest release ---------------- */
  if (window.fetch) {
    fetch('https://api.github.com/repos/yashraj-shitole/Cadence/releases/latest', { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rel) {
        if (!rel || !rel.tag_name) return;
        var apk = (rel.assets || []).filter(function (a) { return a.name === 'Cadence.apk'; })[0];
        var text = 'Version ' + String(rel.tag_name).replace(/^v/, '') + (apk ? ' · ' + (apk.size / 1048576).toFixed(1) + ' MB' : '');
        $$('[data-version]').forEach(function (el) { el.textContent = text; el.hidden = false; });
      })
      .catch(function () {});
  }

  /* ---------------- open loud ---------------- */
  fitPhone();
  quietEl.setAttribute('inert', '');
  /* a link straight to a section skips the show: arrive with the noise already off and the whole page there */
  var linked = location.hash.length > 1 && location.hash !== '#top' && document.getElementById(location.hash.slice(1));
  if (linked) { hero.classList.add('calm', 'open'); quietEl.removeAttribute('inert'); linked.scrollIntoView({ behavior: 'instant' }); }
  else {
    lock();
    if (document.fonts && document.fonts.ready) { /* place popups once the headline has its real size */
      var started = false, begin = function () { if (!started && !isQuiet()) { started = true; start(); } };
      document.fonts.ready.then(begin); setTimeout(begin, 700);
    } else start();
  }
})();
