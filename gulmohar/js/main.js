/* Gulmohar wedding invitation - behaviour only. Every word a guest reads lives in index.html
   (the page itself, data-* attributes and the JSON block id="site-data"), so this file never needs editing. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var cfg = {};
  try { cfg = JSON.parse(doc.getElementById('site-data').textContent); } catch (e) { cfg = {}; }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function textOf(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function pageUrl() { return location.href.split('#')[0]; }

  /* ---------- the script font's "&" reads like a letter: show every "&" in script text in the serif font ---------- */
  $$('.event-name, .person-name, .env-to, .cd-done, .letter-names, .inv-names, .footer-names').forEach(function (el) {
    var walker = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
    while (walker.nextNode()) if (walker.currentNode.nodeValue.indexOf('&') >= 0 && !walker.currentNode.parentNode.classList.contains('amp')) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var parts = node.nodeValue.split('&'), frag = doc.createDocumentFragment();
      parts.forEach(function (part, i) {
        if (i) { var s = doc.createElement('span'); s.className = 'script-amp'; s.textContent = '&'; frag.appendChild(s); }
        if (part) frag.appendChild(doc.createTextNode(part));
      });
      node.parentNode.replaceChild(frag, node);
    });
  });

  /* ---------- toast + copy ---------- */
  var toastEl = $('.toast'), toastTimer = 0;
  function toast(msg) {
    if (!toastEl || !msg) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }
  function copyText(value, done) {
    function fallback() {
      var t = doc.createElement('textarea'), ok = false;
      t.value = value; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      doc.body.appendChild(t); t.select();
      try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
      doc.body.removeChild(t); done(ok);
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(value).then(function () { done(true); }, fallback);
    else fallback();
  }
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      copyText(btn.getAttribute('data-copy'), function (ok) { toast(ok ? cfg.copied : btn.getAttribute('data-copy')); });
    });
  });
  $$('.share-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var data = { title: doc.title, text: cfg.share_text || '', url: pageUrl() };
      if (navigator.share) { navigator.share(data).catch(function () {}); return; }
      copyText(data.url, function (ok) { toast(ok ? cfg.link_copied : data.url); });
    });
  });

  /* ---------- music: the couple's song if one is set, otherwise an original tune played live ---------- */
  var music = (function () {
    var btn = $('#music-toggle'), audio = null, playing = false, resumeOnShow = false;
    var labelPlay = btn ? btn.getAttribute('data-label-play') : '', labelPause = btn ? btn.getAttribute('data-label-pause') : '';
    function ui() {
      if (!btn) return;
      btn.classList.toggle('on', playing);
      btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      btn.setAttribute('aria-label', playing ? labelPause : labelPlay);
    }
    // --- the tune: a tanpura drone with santoor-like phrases in raag Bhupali (Sa Re Ga Pa Dha) ---
    var ctx = null, master, dry, wet, echo, timer = 0, tNext = 0, mNext = 0, tIdx = 0, phrase = 0, pos = 2;
    var SA = 146.83;
    var drone = [SA * 0.75, SA, SA, SA * 0.5];                       // Pa, Sa, Sa, low Sa
    var scale = [3 / 4, 5 / 6, 1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2].map(function (r) { return SA * 2 * r; });
    function impulse(seconds) {
      var rate = ctx.sampleRate, len = Math.floor(rate * seconds), buf = ctx.createBuffer(2, len, rate);
      for (var ch = 0; ch < 2; ch++) {
        var d = buf.getChannelData(ch);
        for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
      }
      return buf;
    }
    function build() {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0;
      var comp = ctx.createDynamicsCompressor();
      master.connect(comp); comp.connect(ctx.destination);
      dry = ctx.createGain(); dry.gain.value = 0.85; dry.connect(master);
      var verb = ctx.createConvolver(); verb.buffer = impulse(3);
      wet = ctx.createGain(); wet.gain.value = 0.45; wet.connect(verb); verb.connect(master);
      echo = ctx.createDelay(1); echo.delayTime.value = 0.375;
      var fb = ctx.createGain(); fb.gain.value = 0.3;
      var tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 2400;
      echo.connect(tone); tone.connect(fb); fb.connect(echo); tone.connect(wet); tone.connect(dry);
      return true;
    }
    function tanpura(freq, t) {
      var f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = 'lowpass'; f.Q.value = 3;
      f.frequency.setValueAtTime(2200, t); f.frequency.exponentialRampToValueAtTime(420, t + 3.5);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.045, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0005, t + 4.6);
      [1, 1.0035, 2.001].forEach(function (m, i) {
        var o = ctx.createOscillator();
        o.type = i === 2 ? 'triangle' : 'sawtooth'; o.frequency.value = freq * m;
        o.connect(f); o.start(t); o.stop(t + 4.7);
      });
      f.connect(g); g.connect(dry); g.connect(wet);
    }
    function santoor(freq, t, vel) {
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.11 * vel, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0006, t + 1.7);
      [[1, 'triangle', 1], [1.004, 'triangle', 0.6], [2.01, 'sine', 0.3], [3.98, 'sine', 0.08]].forEach(function (p) {
        var o = ctx.createOscillator(), og = ctx.createGain();
        o.type = p[1]; o.frequency.value = freq * p[0]; og.gain.value = p[2];
        o.connect(og); og.connect(g); o.start(t); o.stop(t + 1.8);
      });
      g.connect(dry); g.connect(echo); g.connect(wet);
    }
    function melodyStep(t) {
      if (phrase <= 0) {                                           // rest, then a new phrase
        phrase = 5 + Math.floor(Math.random() * 5);
        return t + 1.2 + Math.random() * 1.4;
      }
      var steps = [-2, -1, -1, 1, 1, 2, 0];
      pos = Math.max(0, Math.min(scale.length - 1, pos + steps[Math.floor(Math.random() * steps.length)]));
      phrase--;
      if (phrase === 0) pos = Math.random() < 0.6 ? 2 : 5;         // end on Sa or Pa
      var f = scale[pos], r = Math.random();
      if (r < 0.18) {                                              // a quick santoor roll
        for (var i = 0; i < 4; i++) santoor(f, t + i * 0.085, 0.9 - i * 0.18);
        return t + 0.75;
      }
      santoor(f, t, 0.75 + Math.random() * 0.25);
      if (phrase === 0) return t + 2.2;
      return t + (r < 0.55 ? 0.42 : r < 0.85 ? 0.84 : 0.21);
    }
    function schedule() {
      var ahead = ctx.currentTime + 0.8;
      while (tNext < ahead) { tanpura(drone[tIdx % 4], tNext); tIdx++; tNext += 1.3; }
      while (mNext < ahead) mNext = melodyStep(mNext);
    }
    function startTune() {
      if (!ctx && !build()) return false;
      ctx.resume();
      var now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.6, now + 2.5);
      tNext = now + 0.1; mNext = now + 1.4; phrase = 0;
      clearInterval(timer); schedule(); timer = setInterval(schedule, 200);
      return true;
    }
    function stopTune() {
      if (!ctx) return;
      clearInterval(timer);
      var now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0, now + 0.5);
      setTimeout(function () { if (!playing && ctx) ctx.suspend(); }, 700);
    }
    function play() {
      if (cfg.song) {
        if (!audio) { audio = new Audio(cfg.song); audio.loop = true; audio.volume = 0.7; }
        var p = audio.play();
        playing = true; ui();
        if (p && p.catch) p.catch(function () { playing = false; ui(); });
        return;
      }
      playing = startTune(); ui();
    }
    function pause() {
      if (audio) audio.pause(); else stopTune();
      playing = false; ui();
    }
    if (btn) btn.addEventListener('click', function () { if (playing) pause(); else play(); });
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden && playing) { resumeOnShow = true; pause(); }
      else if (!doc.hidden && resumeOnShow) { resumeOnShow = false; play(); }
    });
    ui();
    return { play: play, pause: pause };
  })();

  /* ---------- envelope intro ---------- */
  var intro = $('#intro'), seal = $('#open-invite');
  function finishIntro() {
    if (intro) intro.hidden = true;
    root.classList.remove('locked');
    var target = location.hash && location.hash.length > 1 ? doc.getElementById(location.hash.slice(1)) : null;
    if (target) target.scrollIntoView();
  }
  if (intro && seal) {
    seal.addEventListener('click', function () {
      if (root.classList.contains('opening')) return;
      root.classList.add('opening');
      music.play();                                                 // the tap is the browser's permission to play sound
      setTimeout(finishIntro, reduce ? 50 : 2900);
    });
  } else {
    root.classList.remove('locked');
  }

  /* ---------- falling petals over the hero ---------- */
  (function () {
    var cv = $('.petals');
    if (!cv || reduce || !cv.getContext) return;
    var c = cv.getContext('2d'), W = 0, H = 0, list = [], raf = 0, onScreen = true;
    var colours = [['#F0643C', '#B8321A'], ['#F6A33A', '#D9700A'], ['#F9CF55', '#E0A21C'], ['#D23A50', '#8E1328']];
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      var want = W < 600 ? 16 : 30;
      while (list.length < want) list.push(make(true));
      list.length = want;
    }
    function make(anywhere) {
      return { x: Math.random() * W, y: anywhere ? Math.random() * H : -20, s: 5 + Math.random() * 7, vy: 0.35 + Math.random() * 0.7,
        vx: -0.25 + Math.random() * 0.5, a: Math.random() * 6.28, va: -0.02 + Math.random() * 0.04, sw: Math.random() * 6.28,
        fl: Math.random() * 6.28, col: colours[Math.floor(Math.random() * colours.length)] };
    }
    function draw(p) {
      c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, 0.25 + Math.abs(Math.cos(p.fl)) * 0.75);
      var g = c.createLinearGradient(0, -p.s, 0, p.s);
      g.addColorStop(0, p.col[0]); g.addColorStop(1, p.col[1]);
      c.fillStyle = g; c.globalAlpha = 0.9;
      c.beginPath(); c.moveTo(0, -p.s);
      c.bezierCurveTo(p.s * 0.85, -p.s * 0.6, p.s * 0.6, p.s * 0.75, 0, p.s);
      c.bezierCurveTo(-p.s * 0.6, p.s * 0.75, -p.s * 0.85, -p.s * 0.6, 0, -p.s);
      c.fill(); c.restore();
    }
    function frame() {
      c.clearRect(0, 0, W, H);
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        p.sw += 0.02; p.fl += 0.035; p.a += p.va;
        p.x += p.vx + Math.sin(p.sw) * 0.45; p.y += p.vy;
        if (p.y > H + 20 || p.x < -30 || p.x > W + 30) list[i] = p = make(false);
        draw(p);
      }
      raf = requestAnimationFrame(frame);
    }
    function run() { cancelAnimationFrame(raf); if (onScreen && !doc.hidden) raf = requestAnimationFrame(frame); }
    size(); run();
    window.addEventListener('resize', size);
    doc.addEventListener('visibilitychange', run);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { onScreen = en[0].isIntersecting; run(); }).observe(cv);
  })();

  /* ---------- scratch card ---------- */
  (function () {
    var card = $('.scratch-card'), cv = card && $('.scratch-layer', card);
    if (!cv || !cv.getContext) { if (card) card.classList.add('done'); return; }
    var c = cv.getContext('2d'), label = cv.getAttribute('data-label') || '', drawing = false, moves = 0, last = null, W = 0, H = 0;
    function paint() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      if (!W || !H) return;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.globalCompositeOperation = 'source-over';
      var g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#A27A2C'); g.addColorStop(0.3, '#F3DC9A'); g.addColorStop(0.5, '#C99A3D'); g.addColorStop(0.72, '#F6E3AE'); g.addColorStop(1, '#A67C2E');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(122, 86, 24, .35)'; c.lineWidth = 1;
      for (var r = 30; r < Math.max(W, H); r += 18) { c.beginPath(); c.arc(W / 2, H / 2, r, 0, Math.PI * 2); c.stroke(); }
      for (var i = 0; i < 60; i++) {                               // sparkles
        c.fillStyle = 'rgba(255, 250, 230,' + (0.3 + Math.random() * 0.5) + ')';
        c.beginPath(); c.arc(Math.random() * W, Math.random() * H, Math.random() * 1.6 + 0.4, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = 'rgba(74, 20, 36, .85)'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '400 ' + Math.round(H * 0.17) + 'px Marcellus, Georgia, serif';
      c.fillText('✦ ' + label + ' ✦', W / 2, H / 2);
    }
    function point(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function scratch(p) {
      c.globalCompositeOperation = 'destination-out';
      c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = Math.max(38, W * 0.13);
      c.beginPath(); c.moveTo((last || p).x, (last || p).y); c.lineTo(p.x, p.y); c.stroke();
      last = p;
      if (++moves % 8 === 0) check();
    }
    function check() {
      try {
        var d = c.getImageData(0, 0, cv.width, cv.height).data, clear = 0, n = 0;
        for (var i = 3; i < d.length; i += 4 * 24) { n++; if (d[i] < 40) clear++; }
        if (clear / n > 0.4) done();
      } catch (e) { /* never blocks the reveal */ }
    }
    function done() {
      if (card.classList.contains('done')) return;
      card.classList.add('done');
      burst();
    }
    function burst() {                                             // a shower of petals out of the card
      if (reduce) return;
      var colours = ['#F0643C', '#F6A33A', '#F9CF55', '#D23A50', '#E6C77E'];
      for (var i = 0; i < 26; i++) {
        var s = doc.createElement('i'), a = Math.random() * Math.PI * 2, dist = 90 + Math.random() * 140;
        s.style.cssText = 'position:absolute;left:50%;top:50%;width:10px;height:14px;border-radius:50% 50% 50% 0;pointer-events:none;z-index:3;' +
          'background:' + colours[i % colours.length] + ';transition:transform 1.4s cubic-bezier(.2,.7,.3,1),opacity 1.4s ease .3s;';
        card.appendChild(s);
        (function (el, x, y, rot) {
          requestAnimationFrame(function () { requestAnimationFrame(function () {
            el.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + rot + 'deg)'; el.style.opacity = '0';
          }); });
          setTimeout(function () { el.remove(); }, 1900);
        })(s, Math.cos(a) * dist, Math.sin(a) * dist * 0.7 + 30, Math.random() * 540);
      }
    }
    cv.addEventListener('pointerdown', function (e) { drawing = true; last = null; if (cv.setPointerCapture) cv.setPointerCapture(e.pointerId); scratch(point(e)); });
    cv.addEventListener('pointermove', function (e) { if (drawing) scratch(point(e)); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { cv.addEventListener(t, function () { drawing = false; last = null; check(); }); });
    var again = $('.reveal-date');
    if (again) again.addEventListener('click', done);
    paint();
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { if (!moves) paint(); });
    window.addEventListener('resize', function () { if (!moves && !card.classList.contains('done')) paint(); });
  })();

  /* ---------- countdown ---------- */
  (function () {
    var box = $('.countdown');
    if (!box) return;
    var target = Date.parse(box.getAttribute('data-target')), units = {}, iv = 0;
    $$('[data-unit]', box).forEach(function (el) { units[el.getAttribute('data-unit')] = el; });
    function put(u, v, pad) { var s = pad && v < 10 ? '0' + v : String(v); if (units[u] && units[u].textContent !== s) units[u].textContent = s; }
    function tick() {
      if (isNaN(target)) return;
      var left = Math.floor((target - Date.now()) / 1000);
      if (left <= 0) { box.classList.add('is-done'); var d = $('.cd-done', box); if (d) d.hidden = false; clearInterval(iv); return; }
      put('d', Math.floor(left / 86400)); put('h', Math.floor(left % 86400 / 3600), true);
      put('m', Math.floor(left % 3600 / 60), true); put('s', left % 60, true);
    }
    tick(); iv = setInterval(tick, 1000);
  })();

  /* ---------- add to calendar (Google Calendar link or a calendar file) ---------- */
  function stamp(ms) { return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'event'; }
  function eventData(card) {
    var start = Date.parse(card.getAttribute('data-start')), end = Date.parse(card.getAttribute('data-end'));
    if (isNaN(end) || end <= start) end = start + 3 * 3600 * 1000;
    var name = textOf($('.event-name', card)), venue = textOf($('.event-venue', card));
    return { name: name, title: name + ' · ' + (cfg.couple || ''), start: start, end: end,
      place: venue + (cfg.address ? ', ' + cfg.address : ''), details: (cfg.calendar_details || '') + ' ' + pageUrl() };
  }
  function googleLink(e) {
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.title) +
      '&dates=' + stamp(e.start) + '/' + stamp(e.end) + '&details=' + encodeURIComponent(e.details) + '&location=' + encodeURIComponent(e.place);
  }
  function icsFile(e) {
    function esc(s) { return s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1'); }
    function fold(line) { var out = [], first = true; while (line.length > 70) { out.push((first ? '' : ' ') + line.slice(0, 70)); line = line.slice(70); first = false; } out.push((first ? '' : ' ') + line); return out.join('\r\n'); }
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//gulmohar//invitation//en', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
      'UID:' + stamp(e.start) + '-' + slug(e.name) + '@invitation', 'DTSTAMP:' + stamp(Date.now()), 'DTSTART:' + stamp(e.start), 'DTEND:' + stamp(e.end),
      fold('SUMMARY:' + esc(e.title)), fold('LOCATION:' + esc(e.place)), fold('DESCRIPTION:' + esc(e.details)), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') + '\r\n';
  }
  var openMenu = null;
  function closeMenu() { if (openMenu) { openMenu.btn.setAttribute('aria-expanded', 'false'); openMenu.el.remove(); openMenu = null; } }
  $$('.cal-btn').forEach(function (btn) {
    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var wasMine = openMenu && openMenu.btn === btn;
      closeMenu();
      if (wasMine) return;
      var e = eventData(btn.closest('.event')), menu = doc.createElement('div');
      if (isNaN(e.start)) return;
      menu.className = 'cal-menu'; menu.setAttribute('role', 'menu');
      var g = doc.createElement('a');
      g.href = googleLink(e); g.target = '_blank'; g.rel = 'noopener'; g.textContent = cfg.calendar_google || 'Google'; g.setAttribute('role', 'menuitem');
      var f = doc.createElement('button');
      f.type = 'button'; f.textContent = cfg.calendar_ics || '.ics'; f.setAttribute('role', 'menuitem');
      f.addEventListener('click', function () {
        var url = URL.createObjectURL(new Blob([icsFile(e)], { type: 'text/calendar;charset=utf-8' })), a = doc.createElement('a');
        a.href = url; a.download = (cfg.file_name || 'invitation') + '-' + slug(e.name) + '.ics';
        doc.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        closeMenu();
      });
      g.addEventListener('click', function () { setTimeout(closeMenu, 0); });
      menu.appendChild(g); menu.appendChild(f);
      btn.parentNode.appendChild(menu);
      btn.setAttribute('aria-expanded', 'true');
      openMenu = { btn: btn, el: menu };
      g.focus();
    });
  });
  doc.addEventListener('click', function (ev) { if (openMenu && !openMenu.el.contains(ev.target)) closeMenu(); });
  doc.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && openMenu) { var b = openMenu.btn; closeMenu(); b.focus(); } });

  /* ---------- reply form: opens WhatsApp with the reply written out ---------- */
  (function () {
    var form = $('#rsvp-form');
    if (!form) return;
    var cards = $$('.event'), boxes = $$('.check', form);           // a hidden event also hides its tick box (same order)
    cards.forEach(function (card, i) { if (card.hidden && boxes[i]) { boxes[i].hidden = true; $('input', boxes[i]).checked = false; } });
    var yes = $('.if-yes', form), err = $('.form-error', form);
    function sync() {
      var going = form.querySelector('input[name="attend"]:checked').value === 'yes';
      yes.setAttribute('aria-hidden', going ? 'false' : 'true');
    }
    $$('input[name="attend"]', form).forEach(function (r) { r.addEventListener('change', sync); });
    sync();
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var guest = form.elements.guest.value.trim();
      if (!guest) { err.hidden = false; form.elements.guest.focus(); return; }
      err.hidden = true;
      var choice = form.querySelector('input[name="attend"]:checked'), going = choice.value === 'yes';
      var lines = ['*' + (cfg.rsvp_title || '') + '* · ' + (cfg.couple || ''), '', cfg.rsvp_name + ': ' + guest, cfg.rsvp_attending + ': ' + textOf(choice.parentNode)];
      if (going) {
        lines.push(cfg.rsvp_guests + ': ' + form.elements.guests.value);
        var picked = $$('input[name="events"]:checked', form).map(function (i) { return textOf(i.parentNode); });
        if (picked.length) lines.push(cfg.rsvp_events + ': ' + picked.join(', '));
      }
      var note = form.elements.note.value.trim();
      if (note) lines.push(cfg.rsvp_note + ': ' + note);
      var url = 'https://wa.me/' + String(cfg.whatsapp || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(lines.join('\n'));
      form.setAttribute('data-last-message', url);
      window.open(url, '_blank', 'noopener');
    });
  })();

  /* ---------- scroll reveal + reply button visibility ---------- */
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }
  var fabRsvp = $('.fab-rsvp'), rsvpSec = $('#rsvp'), heroSec = $('#top');
  if (fabRsvp && rsvpSec && heroSec && 'IntersectionObserver' in window) {
    var seen = {};
    var fio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { seen[en.target.id] = en.isIntersecting; });
      fabRsvp.classList.toggle('away', !!(seen.top || seen.rsvp));
    }, { threshold: 0.15 });
    fio.observe(heroSec); fio.observe(rsvpSec);
  }
})();
