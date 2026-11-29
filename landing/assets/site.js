/* Cadence landing page: the loud opening screen, the wave that quiets it, and the small live demos. No dependencies. */
(function () {
  'use strict';
  var html = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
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
  var cap = function () { return innerWidth <= 760 ? (weak ? 11 : 15) : (weak ? 20 : 32); };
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
    var awake = function () { return visible && !document.hidden; };
    timers.push(setInterval(function () { if (awake() && pile.children.length < cap()) spawn(); }, 330));
    timers.push(setInterval(function () { if (awake() && pile.children.length >= cap()) { pile.removeChild(pile.firstChild); spawn(); } }, 700));
    timers.push(setInterval(function () { /* one blink a second, shared by everything */
      if (!awake()) return;
      noise.classList.toggle('tick'); beat++;
      if (beat % 2 === 0) { $$('[data-t]', pile).forEach(function (el) { el.dataset.t = Math.max(0, +el.dataset.t - 1); }); clock(); }
    }, 500));
    timers.push(setInterval(function () { /* something buzzes */
      var all = pile.children; if (!awake() || !all.length) return;
      var el = all[Math.floor(Math.random() * all.length)];
      if (el.animate) el.animate([{ translate: '0 0' }, { translate: '-9px 0' }, { translate: '8px 0' }, { translate: '-6px 0' }, { translate: '4px 0' }, { translate: '0 0' }], { duration: 340 });
    }, 420));
  }

  /* ---------------- the wave: grows from the button, turns each popup into dust, uncovers Cadence ---------------- */
  var fx = $('#fx'), ctx = fx.getContext('2d'), dust = [], wave = null, raf = 0, last = 0, safety = 0, lead = 0, fromKeys = false;

  function shatter(el, S, ox, oy) {
    var r = el.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    var cx = r.left - S.left + r.width / 2, cy = r.top - S.top + r.height / 2;
    var a = (parseFloat(el.style.getPropertyValue('--r')) || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    var tone = el.style.getPropertyValue('--c') || RED, step = weak ? 8 : 6;
    var isBan = el.classList.contains('ban'), isBub = el.classList.contains('bub'), isDlg = el.classList.contains('dlg'), warn = el.classList.contains('warn');
    function add(u, v, c) {
      var x = cx + u * ca - v * sa, y = cy + u * sa + v * ca, dx = x - ox, dy = y - oy, d = Math.hypot(dx, dy) || 1;
      var push = 70 + Math.random() * 260, life = .55 + Math.random() * .9;
      dust.push({ x: x, y: y, vx: dx / d * push + (Math.random() - .5) * 120, vy: dy / d * push + (Math.random() - .5) * 120 - 30, t: life, life: life, s: 1.8 + Math.random() * 3, c: c });
    }
    for (var u = -w / 2; u < w / 2; u += step) for (var v = -h / 2; v < h / 2; v += step) {
      var speck = Math.random(), c;
      if (isBub) { if (u * u + v * v > w * w / 4) continue; c = speck < .12 ? '#ffd9d4' : RED; }
      else if (isBan) c = speck < .14 ? (warn ? '#231a00' : '#ffd9d4') : (warn ? '#f2b705' : RED);
      else {
        c = speck < .5 ? '#c9bec1' : speck < .85 ? '#a3969a' : '#6f6064'; /* greys, so white cards still show over the light screen */
        if (isDlg) { if ((v > h / 2 - 76 && v < h / 2 - 34 && Math.abs(u) < w / 2 - 18) || (v < -h / 2 + 66 && Math.abs(u) < 23)) c = tone; }
        else if (u < -w / 2 + 50 && u > -w / 2 + 14 && Math.abs(v) < 18) c = tone;
      }
      add(u + Math.random() * 2, v + Math.random() * 2, c);
    }
    if (el.querySelector('em')) for (var i = 0; i < 24; i++) add(w / 2 - 4 + (Math.random() - .5) * 20, -h / 2 + 4 + (Math.random() - .5) * 20, RED);
    el.remove();
  }
  function ring(r, x, y, fade) {
    [[56, 'rgba(169,217,143,', .22], [18, 'rgba(234,223,140,', .5], [3, 'rgba(255,255,255,', 1]].forEach(function (k) {
      ctx.beginPath(); ctx.arc(x, y, Math.max(0, r - k[0] / 2), 0, Math.PI * 2); ctx.lineWidth = k[0]; ctx.strokeStyle = k[1] + (k[2] * fade).toFixed(3) + ')'; ctx.stroke();
    });
  }
  function frame(now) {
    var dt = Math.min(.034, (now - last) / 1000 || .016); last = now;
    ctx.clearRect(0, 0, fx.clientWidth, fx.clientHeight);
    if (wave) {
      wave.t += dt;
      var p = Math.min(1, wave.t / wave.dur), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, r = wave.r0 + (wave.R - wave.r0) * e;
      quietEl.style.clipPath = 'circle(' + r + 'px at ' + wave.x + 'px ' + wave.y + 'px)';
      wave.left = wave.left.filter(function (it) { if (r < it.d) return true; shatter(it.el, wave.S, wave.x, wave.y); return false; });
      ring(r, wave.x, wave.y, 1 - p * p * p);
      if (p >= 1) settle();
    }
    var drag = Math.pow(.06, dt);
    for (var i = dust.length - 1; i >= 0; i--) {
      var d = dust[i]; d.t -= dt; if (d.t <= 0) { dust[i] = dust[dust.length - 1]; dust.pop(); continue; }
      d.vx *= drag; d.vy = d.vy * drag - 40 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
      var k = d.t / d.life, size = d.s * (.35 + .65 * k);
      ctx.globalAlpha = Math.min(1, k * 1.6); ctx.fillStyle = d.c; ctx.fillRect(d.x, d.y, size, size);
    }
    ctx.globalAlpha = 1;
    raf = wave || dust.length ? requestAnimationFrame(frame) : 0;
  }
  function settle() { /* the wave has covered the screen: the quiet screen becomes the real one */
    if (hero.classList.contains('calm')) return;
    wave = null; clearTimeout(safety); pile.innerHTML = '';
    hero.classList.add('calm'); hero.classList.remove('waving'); quietEl.style.clipPath = ''; quietEl.removeAttribute('inert');
    $('#status').textContent = 'Noise turned down. One quiet thing at a time.';
    tint(getComputedStyle(html).getPropertyValue('--backdrop').trim());
    if (fromKeys) $('#get-hero').focus({ preventScroll: true });
  }
  function quiet() {
    stop(); fitPhone();
    if (still.matches) { settle(); return; }
    hero.classList.add('waving'); quietEl.style.clipPath = 'circle(0px at 50% 50%)';
    var S = noise.getBoundingClientRect(), b = hush.getBoundingClientRect();
    var x = b.left - S.left + b.width / 2, y = b.top - S.top + b.height / 2, W = noise.clientWidth, H = noise.clientHeight;
    var dpr = Math.min(weak ? 1 : 1.5, devicePixelRatio || 1);
    fx.width = W * dpr; fx.height = H * dpr; fx.style.width = W + 'px'; fx.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var R = Math.max(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y)) + 60;
    var left = $$('.pop', pile).map(function (el) {
      var r = el.getBoundingClientRect();
      return { el: el, d: Math.max(0, Math.hypot(r.left - S.left + r.width / 2 - x, r.top - S.top + r.height / 2 - y) - Math.min(r.width, r.height) / 2) };
    });
    dust = []; wave = { x: x, y: y, r0: 30, R: R, t: 0, dur: 1.5, S: S, left: left };
    last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    safety = setTimeout(settle, 3200); /* if frames are paused (a hidden tab), still arrive */
  }
  function turnDown(keys) {
    if (isQuiet() || hush.classList.contains('is-on')) return;
    fromKeys = keys; hush.classList.add('is-on'); stop();
    scrollTo({ top: 0, behavior: 'instant' });
    lead = setTimeout(quiet, still.matches ? 0 : 180); /* let the switch slide first */
  }
  function turnUp() {
    clearTimeout(lead); clearTimeout(safety); cancelAnimationFrame(raf); wave = null; dust = []; ctx.clearRect(0, 0, fx.width, fx.height);
    hero.classList.remove('calm', 'waving'); quietEl.style.clipPath = ''; quietEl.setAttribute('inert', ''); hush.classList.remove('is-on');
    $('#status').textContent = '';
    tint('#1b0f12'); start(); if (fromKeys) hush.focus({ preventScroll: true });
  }
  function tint(c) { $('meta[name="theme-color"]').setAttribute('content', c); } /* the browser's own bar follows the screen */

  hush.addEventListener('click', function (e) { turnDown(e.detail === 0); });
  $('#loud').addEventListener('click', function (e) { fromKeys = e.detail === 0; turnUp(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && scrollY < noise.offsetHeight / 2) turnDown(true); }); /* never yank a reader back up */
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
  /* a link straight to a section skips the show: arrive with the noise already off */
  var linked = location.hash.length > 1 && location.hash !== '#top' && document.getElementById(location.hash.slice(1));
  if (linked) { hero.classList.add('calm'); quietEl.removeAttribute('inert'); linked.scrollIntoView({ behavior: 'instant' }); }
  else if (document.fonts && document.fonts.ready) { /* place popups once the headline has its real size */
    var started = false, go = function () { if (!started && !isQuiet()) { started = true; start(); } };
    document.fonts.ready.then(go); setTimeout(go, 700);
  } else start();
})();
