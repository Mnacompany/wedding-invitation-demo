/* Roshni wedding invitation - behaviour only. Every word a guest reads lives in index.html (English in the page,
   Hindi in data-hi attributes, and the words the script writes in the JSON block id="site-data").
   Link options:  ?to=Sharma%20Family   greets that guest by name (opening, hero, RSVP)
                  ?lang=hi              opens in Hindi
                  ?demo=1&b=Meena&g=Karthik   sales demo: shows those names, the "Make this yours" button and the demo bar */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var cfg = {};
  try { cfg = JSON.parse(doc.getElementById('site-data').textContent); } catch (e) { cfg = {}; }
  var strings = cfg.strings || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var params = new URLSearchParams(location.search);
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function textOf(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function clean(v, max) { return String(v || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max); }
  function store(key, value) { try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch (e) { return null; } }

  var guest = clean(params.get('to'), 40);
  var demo = params.get('demo') === '1';
  var demoNames = { bride: clean(params.get('b'), 24), groom: clean(params.get('g'), 24) };
  var lang = 'en';
  function t(key, vars) {
    var s = (strings[lang] && strings[lang][key]) || (strings.en && strings.en[key]) || '';
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  function names() { return { bride: textOf($('[data-name="bride"]')), groom: textOf($('[data-name="groom"]')) }; }
  function couple() { var n = names(); return n.bride + ' & ' + n.groom; }
  function pageUrl() { return location.href.split('#')[0]; }

  /* ---------- language (English / Hindi) and personal text ---------- */
  function swap(attr, prop) {
    $$('[data-hi' + attr + ']').forEach(function (el) {
      var keep = 'data-en' + attr;
      var cur = prop ? el.getAttribute(prop) : el.textContent;
      if (!el.hasAttribute(keep)) el.setAttribute(keep, cur || '');
      var next = lang === 'hi' ? el.getAttribute('data-hi' + attr) : el.getAttribute(keep);
      if (prop) el.setAttribute(prop, next); else el.textContent = next;
    });
  }
  function render() {
    swap('', null); swap('-aria', 'aria-label'); swap('-ph', 'placeholder'); swap('-alt', 'alt');
    root.lang = lang;
    if (demo && (demoNames.bride || demoNames.groom)) {               // a couple trying the demo with their own names
      $$('[data-name="bride"]').forEach(function (el) { if (demoNames.bride) el.textContent = demoNames.bride; });
      $$('[data-name="groom"]').forEach(function (el) { if (demoNames.groom) el.textContent = demoNames.groom; });
      $$('[data-surname]').forEach(function (el) { el.hidden = true; });
    }
    $$('[data-msg]').forEach(function (el) {
      var key = el.getAttribute('data-msg');
      if ((key === 'dear' || key === 'invited') && guest) el.textContent = t(key + '_named', { name: guest });
      else el.textContent = t(key);
    });
    $$('[data-msg-ph]').forEach(function (el) { el.placeholder = t(el.getAttribute('data-msg-ph')); });
    doc.title = t('page_title', { couple: couple() }) || doc.title;
    music.ui();
    localTimes();
    if (demo) updateBuyLink();
  }
  function setLang(l) { lang = l === 'hi' ? 'hi' : 'en'; store('roshni-lang', lang); render(); }
  $$('[data-lang-toggle]').forEach(function (b) { b.addEventListener('click', function () { setLang(lang === 'hi' ? 'en' : 'hi'); }); });

  /* ---------- toast, copy, share ---------- */
  var toastEl = $('.toast'), toastTimer = 0;
  function toast(msg) {
    if (!toastEl || !msg) return;
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2800);
  }
  function copyText(value, done) {
    function fallback() {
      var x = doc.createElement('textarea'), ok = false;
      x.value = value; x.setAttribute('readonly', ''); x.style.position = 'fixed'; x.style.opacity = '0';
      doc.body.appendChild(x); x.select();
      try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
      doc.body.removeChild(x); done(ok);
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(value).then(function () { done(true); }, fallback);
    else fallback();
  }
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () { copyText(btn.getAttribute('data-copy'), function (ok) { toast(ok ? t('copied') : btn.getAttribute('data-copy')); }); });
  });
  $$('.share-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var data = { title: doc.title, text: t('share_text'), url: pageUrl() };
      if (navigator.share) { navigator.share(data).catch(function () {}); return; }
      copyText(data.url, function (ok) { toast(ok ? t('link_copied') : data.url); });
    });
  });

  /* ---------- music: the couple's song if set, otherwise an original tune played live ---------- */
  var music = (function () {
    var btn = $('#music-toggle'), audio = null, playing = false, resumeOnShow = false;
    var ctx = null, master, dry, wet, echo, timer = 0, tNext = 0, mNext = 0, tIdx = 0, phrase = 0, pos = 0, scale = [];
    var SA = 146.83;
    var RAAG = { bhupali: [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3], yaman: [1, 9 / 8, 5 / 4, 45 / 32, 3 / 2, 5 / 3, 15 / 8], desh: [1, 9 / 8, 4 / 3, 3 / 2, 15 / 8] };
    function makeScale() {
      var r = RAAG[cfg.tune] || RAAG.yaman, base = SA * 2;
      var low = r.filter(function (x) { return x >= 1.4; }).map(function (x) { return base * x / 2; });
      scale = low.concat(r.map(function (x) { return base * x; })).concat([base * 2, base * 2 * r[1], base * 2 * r[2]]);
      pos = low.length;
    }
    function impulse(seconds) {
      var rate = ctx.sampleRate, len = Math.floor(rate * seconds), buf = ctx.createBuffer(2, len, rate);
      for (var ch = 0; ch < 2; ch++) { var d = buf.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      return buf;
    }
    function build() {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC(); makeScale();
      master = ctx.createGain(); master.gain.value = 0;
      var comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
      dry = ctx.createGain(); dry.gain.value = 0.85; dry.connect(master);
      var verb = ctx.createConvolver(); verb.buffer = impulse(3);
      wet = ctx.createGain(); wet.gain.value = 0.45; wet.connect(verb); verb.connect(master);
      echo = ctx.createDelay(1); echo.delayTime.value = 0.375;
      var fb = ctx.createGain(); fb.gain.value = 0.3;
      var tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 2400;
      echo.connect(tone); tone.connect(fb); fb.connect(echo); tone.connect(wet); tone.connect(dry);
      return true;
    }
    function tanpura(freq, at) {
      var f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = 'lowpass'; f.Q.value = 3;
      f.frequency.setValueAtTime(2200, at); f.frequency.exponentialRampToValueAtTime(420, at + 3.5);
      g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(0.045, at + 0.05); g.gain.exponentialRampToValueAtTime(0.0005, at + 4.6);
      [1, 1.0035, 2.001].forEach(function (m, i) { var o = ctx.createOscillator(); o.type = i === 2 ? 'triangle' : 'sawtooth'; o.frequency.value = freq * m; o.connect(f); o.start(at); o.stop(at + 4.7); });
      f.connect(g); g.connect(dry); g.connect(wet);
    }
    function santoor(freq, at, vel) {
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(0.11 * vel, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0006, at + 1.7);
      [[1, 'triangle', 1], [1.004, 'triangle', 0.6], [2.01, 'sine', 0.3], [3.98, 'sine', 0.08]].forEach(function (p) {
        var o = ctx.createOscillator(), og = ctx.createGain(); o.type = p[1]; o.frequency.value = freq * p[0]; og.gain.value = p[2];
        o.connect(og); og.connect(g); o.start(at); o.stop(at + 1.8);
      });
      g.connect(dry); g.connect(echo); g.connect(wet);
    }
    function melodyStep(at) {
      if (phrase <= 0) { phrase = 5 + Math.floor(Math.random() * 5); return at + 1.2 + Math.random() * 1.4; }
      var steps = [-2, -1, -1, 1, 1, 2, 0], home = scale.indexOf(SA * 2);
      pos = Math.max(0, Math.min(scale.length - 1, pos + steps[Math.floor(Math.random() * steps.length)]));
      phrase--;
      if (phrase === 0) pos = Math.random() < 0.6 ? home : Math.min(scale.length - 1, home + 3);
      var f = scale[pos], r = Math.random();
      if (r < 0.18) { for (var i = 0; i < 4; i++) santoor(f, at + i * 0.085, 0.9 - i * 0.18); return at + 0.75; }
      santoor(f, at, 0.75 + Math.random() * 0.25);
      if (phrase === 0) return at + 2.2;
      return at + (r < 0.55 ? 0.42 : r < 0.85 ? 0.84 : 0.21);
    }
    function schedule() {
      var ahead = ctx.currentTime + 0.8, drone = [SA * 0.75, SA, SA, SA * 0.5];
      while (tNext < ahead) { tanpura(drone[tIdx % 4], tNext); tIdx++; tNext += 1.3; }
      while (mNext < ahead) mNext = melodyStep(mNext);
    }
    function startTune() {
      if (!ctx && !build()) return false;
      ctx.resume();
      var now = ctx.currentTime;
      master.gain.cancelScheduledValues(now); master.gain.setValueAtTime(master.gain.value, now); master.gain.linearRampToValueAtTime(0.6, now + 2.5);
      tNext = now + 0.1; mNext = now + 1.4; phrase = 0;
      clearInterval(timer); schedule(); timer = setInterval(schedule, 200);
      return true;
    }
    function stopTune() {
      if (!ctx) return;
      clearInterval(timer);
      var now = ctx.currentTime;
      master.gain.cancelScheduledValues(now); master.gain.setValueAtTime(master.gain.value, now); master.gain.linearRampToValueAtTime(0, now + 0.5);
      setTimeout(function () { if (!playing && ctx) ctx.suspend(); }, 700);
    }
    function ui() {
      if (!btn) return;
      btn.classList.toggle('on', playing);
      btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      btn.setAttribute('aria-label', t(playing ? 'music_pause' : 'music_play'));
    }
    function play() {
      if (cfg.song) {
        if (!audio) { audio = new Audio(cfg.song); audio.loop = true; audio.volume = 0.7; }
        var p = audio.play(); playing = true; ui();
        if (p && p.catch) p.catch(function () { playing = false; ui(); });
        return;
      }
      playing = startTune(); ui();
    }
    function pause() { if (audio) audio.pause(); else stopTune(); playing = false; ui(); }
    if (btn) btn.addEventListener('click', function () { if (playing) pause(); else play(); });
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden && playing) { resumeOnShow = true; pause(); }
      else if (!doc.hidden && resumeOnShow) { resumeOnShow = false; play(); }
    });
    return { play: play, pause: pause, ui: ui };
  })();

  /* ---------- opening: light the diya ---------- */
  var opening = $('#opening'), diya = $('#light-diya');
  function finishOpening() {
    if (opening) opening.hidden = true;
    root.classList.remove('locked');
    var target = location.hash && location.hash.length > 1 ? doc.getElementById(location.hash.slice(1)) : null;
    if (target) target.scrollIntoView();
  }
  if (opening && diya) {
    diya.addEventListener('click', function () {
      if (root.classList.contains('lit')) return;
      var flame = $('.flame', diya), r = flame ? flame.getBoundingClientRect() : null;
      if (r && r.width) { opening.style.setProperty('--lx', (r.left + r.width / 2) + 'px'); opening.style.setProperty('--ly', (r.top + r.height * 0.6) + 'px'); }
      root.classList.add('lit');
      music.play();                                                 // the tap is the browser's permission to play sound
      setTimeout(finishOpening, reduce ? 50 : 2300);
    });
  } else {
    root.classList.remove('locked');
  }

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

  /* ---------- event times in the guest's own time zone (for family abroad) ---------- */
  function localTimes() {
    var venueOffset = typeof cfg.venue_utc_offset_minutes === 'number' ? cfg.venue_utc_offset_minutes : 330;
    $$('.event').forEach(function (card) {
      var out = $('.local-time', card), start = Date.parse(card.getAttribute('data-start'));
      if (!out) return;
      var d = new Date(start), guestOffset = -d.getTimezoneOffset();
      if (isNaN(start) || guestOffset === venueOffset) { out.hidden = true; return; }
      var when = d.toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-GB', { weekday: 'short', hour: 'numeric', minute: '2-digit', hour12: true });
      out.textContent = t('local_time', { time: when }); out.hidden = false;
    });
  }

  /* ---------- add to calendar (Google Calendar or a calendar file) ---------- */
  function stamp(ms) { return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'event'; }
  function eventData(card) {
    var start = Date.parse(card.getAttribute('data-start')), end = Date.parse(card.getAttribute('data-end'));
    if (isNaN(end) || end <= start) end = start + 3 * 3600 * 1000;
    var name = textOf($('.event-name', card)), venue = textOf($('.event-venue', card));
    return { name: name, title: name + ' · ' + couple(), start: start, end: end,
      place: venue + (cfg.address ? ', ' + cfg.address : ''), details: t('calendar_details') + ' ' + pageUrl() };
  }
  function googleLink(e) {
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.title) + '&dates=' + stamp(e.start) + '/' + stamp(e.end) +
      '&details=' + encodeURIComponent(e.details) + '&location=' + encodeURIComponent(e.place);
  }
  function icsFile(e) {
    function esc(s) { return s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1'); }
    function fold(line) { var out = [], first = true; while (line.length > 70) { out.push((first ? '' : ' ') + line.slice(0, 70)); line = line.slice(70); first = false; } out.push((first ? '' : ' ') + line); return out.join('\r\n'); }
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//roshni//invitation//en', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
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
      var e = eventData(btn.closest('.event'));
      if (isNaN(e.start)) return;
      var menu = doc.createElement('div'), g = doc.createElement('a'), f = doc.createElement('button');
      menu.className = 'cal-menu'; menu.setAttribute('role', 'menu');
      g.href = googleLink(e); g.target = '_blank'; g.rel = 'noopener'; g.textContent = t('calendar_google'); g.setAttribute('role', 'menuitem');
      f.type = 'button'; f.textContent = t('calendar_ics'); f.setAttribute('role', 'menuitem');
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
  doc.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    if (openMenu) { var b = openMenu.btn; closeMenu(); b.focus(); }
    if (!thanks.hidden) closeThanks();
  });

  /* ---------- live stream link (shown only when one is set) ---------- */
  (function () {
    var btn = $('.live-btn');
    if (btn && cfg.live_url) { btn.href = cfg.live_url; btn.hidden = false; var note = $('.live-note'); if (note) note.hidden = true; }
  })();

  /* ---------- reply form: WhatsApp, then a warm thank-you ---------- */
  var thanks = $('#thanks');
  function closeThanks() { thanks.hidden = true; }
  $$('[data-close]', thanks).forEach(function (b) { b.addEventListener('click', closeThanks); });
  thanks.addEventListener('click', function (ev) { if (ev.target === thanks) closeThanks(); });
  function sparkle(host) {
    if (reduce) return;
    var colours = ['#F2C35A', '#FFE6A6', '#E8892B', '#D94F70', '#FFFFFF'];
    for (var i = 0; i < 30; i++) {
      var s = doc.createElement('i'), a = Math.random() * Math.PI * 2, dist = 80 + Math.random() * 150;
      s.className = 'spark';
      s.style.cssText = 'border-radius:' + (i % 3 ? '50%' : '2px') + ';background:' + colours[i % colours.length] + ';transition:transform 1.5s cubic-bezier(.2,.7,.3,1),opacity 1.5s ease .3s;';
      host.appendChild(s);
      (function (el, x, y, rot) {
        requestAnimationFrame(function () { requestAnimationFrame(function () { el.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + rot + 'deg) scale(.6)'; el.style.opacity = '0'; }); });
        setTimeout(function () { el.remove(); }, 2000);
      })(s, Math.cos(a) * dist, Math.sin(a) * dist, Math.random() * 360);
    }
  }
  (function () {
    var form = $('#rsvp-form');
    if (!form) return;
    var yes = $('.if-yes', form), err = $('.form-error', form);
    var cards = $$('.event'), boxes = $$('.check', form);             // a hidden event also hides its tick box (same order)
    cards.forEach(function (card, i) { if (card.hidden && boxes[i]) { boxes[i].hidden = true; $('input', boxes[i]).checked = false; } });
    if (guest) form.elements.guest.value = guest;
    function sync() { yes.setAttribute('aria-hidden', form.querySelector('input[name="attend"]:checked').value === 'yes' ? 'false' : 'true'); }
    $$('input[name="attend"]', form).forEach(function (r) { r.addEventListener('change', sync); });
    sync();
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var who = form.elements.guest.value.trim();
      if (!who) { err.hidden = false; form.elements.guest.focus(); return; }
      err.hidden = true;
      var choice = form.querySelector('input[name="attend"]:checked'), going = choice.value === 'yes';
      var lines = ['*' + t('rsvp_title') + '* · ' + couple(), '', t('rsvp_name') + ': ' + who, t('rsvp_attending') + ': ' + textOf(choice.parentNode)];
      if (going) {
        lines.push(t('rsvp_guests') + ': ' + form.elements.guests.value);
        var picked = $$('input[name="events"]:checked', form).map(function (i) { return textOf(i.parentNode); });
        if (picked.length) lines.push(t('rsvp_events') + ': ' + picked.join(', '));
      }
      var note = form.elements.note.value.trim();
      if (note) lines.push(t('rsvp_note') + ': ' + note);
      var url = 'https://wa.me/' + String(cfg.whatsapp || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(lines.join('\n'));
      form.setAttribute('data-last-message', url);
      window.open(url, '_blank', 'noopener');
      $('#thanks-title').textContent = t('thanks_title', { name: who.length > 24 ? who.split(' ')[0] : who });
      $('.thanks-text', thanks).textContent = t(going ? 'thanks_yes' : 'thanks_no');
      $('.thanks-hint', thanks).textContent = t('thanks_hint');
      thanks.hidden = false;
      sparkle($('.thanks-card', thanks));
      $('[data-close]', thanks).focus();
    });
  })();

  /* ---------- sales demo: try your own names, then "Make this yours" ---------- */
  function demoLink() {
    var u = new URL(location.href.split('#')[0]);
    u.searchParams.set('demo', '1');
    if (demoNames.bride) u.searchParams.set('b', demoNames.bride); else u.searchParams.delete('b');
    if (demoNames.groom) u.searchParams.set('g', demoNames.groom); else u.searchParams.delete('g');
    return u.toString();
  }
  function updateBuyLink() {
    var buy = $('#make-yours');
    if (buy) buy.href = 'https://wa.me/' + String(cfg.seller_whatsapp || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(t('seller_message', { link: demoLink() }));
  }
  (function () {
    var credit = $('#credit');
    if (credit) credit.href = 'https://wa.me/' + String(cfg.seller_whatsapp || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(t('seller_message', { link: pageUrl() }));
    if (!demo) return;
    root.classList.add('demo');
    var bar = $('#demo-bar'), form = $('#demo-form'), buy = $('#make-yours');
    if (bar) bar.hidden = false;
    if (buy) buy.hidden = false;
    if (!form) return;
    form.elements.b.value = demoNames.bride; form.elements.g.value = demoNames.groom;
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      demoNames.bride = clean(form.elements.b.value, 24); demoNames.groom = clean(form.elements.g.value, 24);
      if (history.replaceState) history.replaceState(null, '', demoLink());
      $$('[data-name]').forEach(function (el) { if (el.hasAttribute('data-en')) el.textContent = el.getAttribute(lang === 'hi' ? 'data-hi' : 'data-en'); });
      render();
    });
    $('.demo-copy', form).addEventListener('click', function () { copyText(demoLink(), function (ok) { toast(ok ? t('demo_copied') : demoLink()); }); });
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
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { seen[en.target.id] = en.isIntersecting; });
      fabRsvp.classList.toggle('away', !!(seen.top || seen.rsvp));
    }, { threshold: 0.15 }).observe(heroSec);
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { seen[en.target.id] = en.isIntersecting; });
      fabRsvp.classList.toggle('away', !!(seen.top || seen.rsvp));
    }, { threshold: 0.15 }).observe(rsvpSec);
  }

  /* ---------- start: language from the link, the guest's last choice, or the site default ---------- */
  var wanted = params.get('lang') || store('roshni-lang') || cfg.lang || 'en';
  lang = wanted === 'hi' ? 'hi' : 'en';
  render();
})();
