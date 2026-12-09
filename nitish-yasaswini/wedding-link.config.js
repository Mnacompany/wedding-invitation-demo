/* Nitish & Yasaswini (Canva website) - link version.
   1. Page text. Canva draws every text from a data object (window.bootstrap, written by an
      inline script in the page); some titles are split into one animated span per letter, so
      the text cannot be changed after drawing. This config catches that object the moment the
      page assigns it and rewrites it before Canva draws anything:
      - "Nitish" / "Yasaswini" -> the link's names (both "Nitish & Yasaswini" titles, the
        ceremony names, "With Love, ...");
      - "Saturday" + "October 31, 2026" (Baraat, ceremony, reception) -> the link's date;
        "Friday" + "October 30, 2026" (Haldi, Sangeet) -> the day before (spacing kept);
      - the page title "NitishYasaswiniinvitation" -> "<groom> & <bride> . Wedding Invitation".
   2. Pictures with painted names or dates (each comes in 3 sizes; the page picks one):
      the "Together with their families" card (names, weekday, date), the "Our Families" cards
      (the couple's full names -> the link's names; the parents' lines stay), the thank-you
      date and the small "Nitish & Yasaswini" above Hotel Options. When the page shows one of
      them, the config hides it, covers the painted words with colours taken from the edges
      of each box, writes the new words in the page's own fonts, and shows the edited copy.
   3. Keeps ?groom=&bride=&date= in the address when "Click to enter" moves to page-2.
   Not changed: times, venues, addresses, the story text (New York / California), the parents'
   names on the Our Families picture, the Google Maps links and the RSVP form link.
   Without values in the link nothing is changed. */
(function () {
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MAIN = Date.UTC(2026, 9, 31); // Saturday 31 October 2026 = baraat, ceremony, reception
  var DISPLAY = 'YAFdJnPX3ZE_0', BOOK = 'YAEtfq3j4CA_0'; // the page's own title and text fonts

  function W() { var w = window.WL; return w && w.active ? w : null; }
  function day(w, off) { return new Date(MAIN + (w.shift + off) * 864e5); }
  function longDate(d) { return MONTHS[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear(); }

  /* ---------- 1. page text: rewrite Canva's data before it draws ---------- */
  function textJob(w) {
    var pairs = [];
    if (w.groom) pairs.push([/\bNitish\b/g, w.groom]);
    if (w.bride) pairs.push([/\bYasaswini\b/g, w.bride]);
    if (w.shift) {
      pairs.push([/\bOctober 31, 2026\b/g, longDate(day(w, 0))]);
      pairs.push([/\bOctober 30, 2026\b/g, longDate(day(w, -1))]);
      pairs.push([/^Saturday(?=\n)/g, DAYS[day(w, 0).getUTCDay()]]);
      pairs.push([/^Friday(?=\n)/g, DAYS[day(w, -1).getUTCDay()]]);
    }
    var title = null;
    if (w.groom || w.bride) title = (w.groom || 'Nitish') + ' & ' + (w.bride || 'Yasaswini') + ' · Wedding Invitation';
    return { pairs: pairs, title: title };
  }
  function apply(s, pairs) {
    for (var i = 0; i < pairs.length; i++) s = s.replace(pairs[i][0], function () { return pairs[i][1]; });
    return s;
  }
  // A Canva text block: { A: [paragraphs...], B: [total length], C: [styles], D: [0, run lengths...] }
  function fixBlock(o, pairs) {
    var pos = 0, changed = false;
    for (var p = 0; p < o.A.length; p++) {
      var old = o.A[p], neu = apply(old, pairs);
      if (neu !== old) {
        changed = true;
        var delta = neu.length - old.length;
        if (delta) { // the style run that holds this paragraph's first character takes the length change
          var at = 0;
          for (var k = 1; k < o.D.length; k++) {
            if (pos < at + o.D[k] || k === o.D.length - 1) { o.D[k] += delta; break; }
            at += o.D[k];
          }
        }
        o.A[p] = neu;
      }
      pos += o.A[p].length;
    }
    if (changed && o.B.length === 1) o.B[0] = pos;
  }
  function walk(o, j) {
    if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) walk(o[i], j); return; }
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o.A) && o.A.length && typeof o.A[0] === 'string' && Array.isArray(o.B) && Array.isArray(o.D)) fixBlock(o, j.pairs);
    for (var k in o) {
      if (j.title && o[k] === 'NitishYasaswiniinvitation ') o[k] = j.title;
      else if (o[k] && typeof o[k] === 'object') walk(o[k], j);
    }
  }
  var stored;
  Object.defineProperty(window, 'bootstrap', {
    configurable: true,
    get: function () { return stored; },
    set: function (v) {
      try { var w = W(); if (w && v && v.page) walk(v.page, textJob(w)); } catch (e) { /* keep the page as it is */ }
      delete window.bootstrap;
      window.bootstrap = v;
    }
  });

  /* ---------- 2. pictures with painted names / dates ---------- */
  // boxes and text positions are fractions of the picture's width (x) and height (y)
  var SIZES = {
    invite: ['9a4f1443a210e9d9a483a7778fb50765', 'a4b2ceed71c987f3eb068773096bbea7', '35aa457b2bf4e9e1a63a9b240925f371'],
    families: ['393f9b3da0ec97e30309bb25e8188ff4', 'a7e84a4163c40b91a687c76c031081b5', '0a55d9d29da5645086e12a551caebd03'],
    thanks: ['44b34d6d5d0dd37109d42267ec07bb7f', 'b3c8b5ab273959b766e8e5861da3228f', '9219d2f2ed03d11cfce5dd289348ae1b'],
    hotels: ['549601349f307a780958d05fc6416ff3', 'ab01f36877b0308e2668fcd660020c0f', 'e0f2eea8ddc3d610e755bbe3e78f3ff7']
  };
  function upper(s) { return s.toUpperCase(); }
  function picJobs(w) {
    var jobs = {}, g = w.groom, b = w.bride, d0 = w.shift ? day(w, 0) : null;
    var inv = [];
    if (g) inv.push({ box: [0.3556, 0.1500, 0.6519, 0.2010], text: upper(g), small: true, font: DISPLAY, cap: 0.0354, base: 0.1917, cx: 0.5037, maxw: 0.46, color: '#3a2d06' });
    if (b) inv.push({ box: [0.2756, 0.2358, 0.7244, 0.2875], text: upper(b), small: true, font: DISPLAY, cap: 0.0375, base: 0.2792, cx: 0.5000, maxw: 0.46, color: '#3a2d06' });
    if (d0) {
      inv.push({ box: [0.4185, 0.3600, 0.5852, 0.3775], text: upper(DAYS[d0.getUTCDay()]), font: BOOK, cap: 0.0088, base: 0.3740, cx: 0.5015, ref: 'SATURDAY', refw: 0.1356, maxw: 0.30, color: '#5f5947' });
      inv.push({ box: [0.3200, 0.3783, 0.6800, 0.4033], text: upper(longDate(d0)), font: BOOK, cap: 0.0154, base: 0.3979, cx: 0.5007, ref: 'OCTOBER 31, 2026', refw: 0.3348, maxw: 0.42, color: '#5e1b0d' });
    }
    if (inv.length) jobs.invite = inv;
    var fam = [];
    if (b) fam.push({ box: [0.3656, 0.2675, 0.6400, 0.3542], text: b, font: DISPLAY, cap: 0.0275, base: 0.3225, cx: 0.4950, maxw: 0.33, lines: [0.3063, 0.3433], color: '#470a05' });
    if (g) fam.push({ box: [0.3900, 0.5092, 0.6250, 0.5875], text: g, font: DISPLAY, cap: 0.0260, base: 0.5600, cx: 0.4970, maxw: 0.33, lines: [0.5417, 0.5771], color: '#470a05' });
    if (fam.length) jobs.families = fam;
    if (d0) jobs.thanks = [{ box: [0.3815, 0.4875, 0.6741, 0.5092], text: upper(longDate(d0)), font: BOOK, cap: 0.0113, base: 0.5042, cx: 0.5274, ref: 'OCTOBER 31, 2026', refw: 0.2630, maxw: 0.40, color: '#463e32' }];
    if (g || b) jobs.hotels = [{ box: [0.3500, 0.0667, 0.6219, 0.1133], text: upper((g || 'Nitish') + ' & ' + (b || 'Yasaswini')), font: BOOK, cap: 0.0256, base: 0.1033, cx: 0.4850, ref: 'NITISH & YASASWINI', refw: 0.2481, maxw: 0.40, color: '#433c33' }];
    var byFile = {};
    for (var k in jobs) for (var i = 0; i < SIZES[k].length; i++) byFile[SIZES[k][i]] = jobs[k];
    return byFile;
  }

  // cover a box with a smooth patch made from the colours around it (Coons patch of the 4 edges)
  function erase(ctx, CW, CH, box) {
    var m = 3;
    var X0 = Math.max(0, Math.round(box[0] * CW) - m), Y0 = Math.max(0, Math.round(box[1] * CH) - m);
    var X1 = Math.min(CW, Math.round(box[2] * CW) + m), Y1 = Math.min(CH, Math.round(box[3] * CH) + m);
    var w = X1 - X0, h = Y1 - Y0;
    if (w < 2 * m + 2 || h < 2 * m + 2) return;
    var img = ctx.getImageData(X0, Y0, w, h), d = img.data;
    function px(i, j, c) { return d[(j * w + i) * 4 + c]; }
    function edge(n, get) { // averaged over the m outer pixels; darker spots (ink, shadows) left out; smoothed
      var a = [], s = [], lum = [], r = Math.max(2, Math.round(n / 40));
      for (var t = 0; t < n; t++) {
        a.push([0, 0, 0]);
        for (var c = 0; c < 3; c++) { var v = 0; for (var q = 0; q < m; q++) v += get(t, q, c); a[t][c] = v / m; }
        lum.push(a[t][0] * 0.3 + a[t][1] * 0.59 + a[t][2] * 0.11);
      }
      var med = lum.slice().sort(function (x, y) { return x - y; })[Math.floor(n / 2)];
      var good = lum.map(function (l) { return l >= med - 8; });
      for (t = 0; t < n; t++) {
        if (good[t]) continue;
        var p0 = t - 1, p1 = t + 1;
        while (p0 >= 0 && !good[p0]) p0--;
        while (p1 < n && !good[p1]) p1++;
        for (c = 0; c < 3; c++) {
          if (p0 < 0 && p1 >= n) a[t][c] = a[t][c];
          else if (p0 < 0) a[t][c] = a[p1][c];
          else if (p1 >= n) a[t][c] = a[p0][c];
          else a[t][c] = a[p0][c] + (a[p1][c] - a[p0][c]) * (t - p0) / (p1 - p0);
        }
      }
      for (t = 0; t < n; t++) { var acc = [0, 0, 0], cnt = 0; for (var u = Math.max(0, t - r); u <= Math.min(n - 1, t + r); u++) { acc[0] += a[u][0]; acc[1] += a[u][1]; acc[2] += a[u][2]; cnt++; } s.push([acc[0] / cnt, acc[1] / cnt, acc[2] / cnt]); }
      return s;
    }
    var L = edge(h, function (j, q, c) { return px(q, j, c); });
    var R = edge(h, function (j, q, c) { return px(w - 1 - q, j, c); });
    var T = edge(w, function (i, q, c) { return px(i, q, c); });
    var B = edge(w, function (i, q, c) { return px(i, h - 1 - q, c); });
    var a0 = m - 1, a1 = w - m, b0 = m - 1, b1 = h - m;
    for (var j = m; j < h - m; j++) {
      var v = (j - b0) / (b1 - b0);
      for (var i = m; i < w - m; i++) {
        var u = (i - a0) / (a1 - a0), o = (j * w + i) * 4, n = (Math.random() - 0.5) * 3;
        for (var c = 0; c < 3; c++) {
          var c00 = (L[b0][c] + T[a0][c]) / 2, c10 = (R[b0][c] + T[a1][c]) / 2, c01 = (L[b1][c] + B[a0][c]) / 2, c11 = (R[b1][c] + B[a1][c]) / 2;
          var p = (1 - u) * L[j][c] + u * R[j][c] + (1 - v) * T[i][c] + v * B[i][c]
            - ((1 - u) * (1 - v) * c00 + u * (1 - v) * c10 + (1 - u) * v * c01 + u * v * c11);
          d[o + c] = Math.max(0, Math.min(255, p + n));
        }
        d[o + 3] = 255;
      }
    }
    ctx.putImageData(img, X0, Y0);
  }

  // write one text: small caps (first letter of each word bigger), letter spacing like the original
  function write(ctx, CW, CH, t, text, base, cx) {
    ctx.font = '100px "' + t.font + '", serif';
    var asc = ctx.measureText('H').actualBoundingBoxAscent || 70;
    var size = 100 * t.cap * CH / asc;
    var chars = [], first = true;
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      chars.push([ch, t.small && !first && /\S/.test(ch) ? 0.82 : 1]);
      first = /\s/.test(ch);
    }
    function width(list, sz, sp) {
      var tot = 0;
      for (var k = 0; k < list.length; k++) { ctx.font = (sz * list[k][1]) + 'px "' + t.font + '", serif'; tot += ctx.measureText(list[k][0]).width + (k ? sp : 0); }
      return tot;
    }
    var sp = 0;
    if (t.ref) {
      var ref = t.ref.split('').map(function (c) { return [c, 1]; });
      sp = Math.max(0, (t.refw * CW - width(ref, size, 0)) / (ref.length - 1));
    }
    var wd = width(chars, size, sp), max = t.maxw * CW;
    if (wd > max) { var f = max / wd; size *= f; sp *= f; wd = max; }
    var x = cx * CW - wd / 2, y = base * CH;
    ctx.fillStyle = t.color;
    ctx.shadowColor = 'rgba(255,246,228,0.65)';
    ctx.shadowBlur = Math.max(1, size * 0.06);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    for (var k = 0; k < chars.length; k++) {
      ctx.font = (size * chars[k][1]) + 'px "' + t.font + '", serif';
      ctx.fillText(chars[k][0], x, y);
      x += ctx.measureText(chars[k][0]).width + sp;
    }
    ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
    return wd;
  }

  function draw(ctx, CW, CH, t) {
    erase(ctx, CW, CH, t.box);
    if (t.lines) { // a name card: one line, or two lines when a long name has several words
      ctx.font = '100px "' + t.font + '", serif';
      var asc = ctx.measureText('H').actualBoundingBoxAscent || 70, size = 100 * t.cap * CH / asc;
      ctx.font = size + 'px "' + t.font + '", serif';
      var words = t.text.split(' ');
      if (ctx.measureText(t.text).width > t.maxw * CW && words.length > 1) {
        var best = 1, diff = 1e9;
        for (var s = 1; s < words.length; s++) { var dd = Math.abs(ctx.measureText(words.slice(0, s).join(' ')).width - ctx.measureText(words.slice(s).join(' ')).width); if (dd < diff) { diff = dd; best = s; } }
        write(ctx, CW, CH, t, words.slice(0, best).join(' '), t.lines[0], t.cx);
        write(ctx, CW, CH, t, words.slice(best).join(' '), t.lines[1], t.cx);
        return;
      }
    }
    write(ctx, CW, CH, t, t.text, t.base, t.cx);
  }

  function fontsReady() {
    var names = [DISPLAY, BOOK], tries = 0;
    return new Promise(function (done) {
      (function wait() {
        var have = names.every(function (n) { var ok = false; document.fonts.forEach(function (f) { if (f.family === n || f.family === '"' + n + '"') ok = true; }); return ok; });
        if (!have && tries++ < 50) { setTimeout(wait, 100); return; }
        Promise.all(names.map(function (n) { return document.fonts.load('100px "' + n + '"').catch(function () { }); })).then(function () { done(); });
      })();
    });
  }

  var jobsByFile = null, cache = {};
  function edited(file, src, ops) {
    if (!cache[file]) cache[file] = new Promise(function (res, rej) {
      var im = new Image();
      im.crossOrigin = 'anonymous';
      im.onerror = rej;
      im.onload = function () {
        fontsReady().then(function () {
          try {
            var c = document.createElement('canvas');
            c.width = im.naturalWidth; c.height = im.naturalHeight;
            var ctx = c.getContext('2d');
            ctx.drawImage(im, 0, 0);
            for (var i = 0; i < ops.length; i++) draw(ctx, c.width, c.height, ops[i]);
            c.toBlob(function (bl) { if (bl) res(URL.createObjectURL(bl)); else rej(); }, 'image/png');
          } catch (e) { rej(e); }
        });
      };
      im.src = src;
    });
    return cache[file];
  }
  function check(img) {
    var src = img.getAttribute('src') || '';
    if (img.__wl === src) return;
    var m = /_assets\/media\/([0-9a-f]{32})\.png(?:$|[?#])/.exec(src);
    if (!m) return;
    if (!jobsByFile) { var w = W(); if (!w) return; jobsByFile = picJobs(w); }
    var ops = jobsByFile[m[1]];
    if (!ops) return;
    img.__wl = src;
    img.style.visibility = 'hidden';
    edited(m[1], img.src, ops).then(function (url) {
      if (img.__wl !== src) return; // the page switched to another size meanwhile
      img.__wl = url; img.src = url; img.style.visibility = '';
    }, function () { img.style.visibility = ''; });
  }
  if (window.MutationObserver && window.HTMLCanvasElement) {
    new MutationObserver(function (list) {
      if (!W()) return;
      for (var i = 0; i < list.length; i++) {
        var r = list[i];
        if (r.type === 'attributes') { if (r.target.tagName === 'IMG') check(r.target); continue; }
        for (var k = 0; k < r.addedNodes.length; k++) {
          var n = r.addedNodes[k];
          if (n.nodeType !== 1) continue;
          if (n.tagName === 'IMG') check(n);
          else if (n.getElementsByTagName) { var all = n.getElementsByTagName('img'); for (var q = 0; q < all.length; q++) check(all[q]); }
        }
      }
    }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  }

  /* ---------- 3. keep ?groom=&bride=&date= when the page moves to page-2 ---------- */
  var keep = location.search;
  if (keep && /[?&](groom|bride|date|g|b|d)=/.test(keep)) {
    ['pushState', 'replaceState'].forEach(function (k) {
      var orig = history[k];
      history[k] = function (state, t, url) {
        if (url != null) {
          try {
            var n = new URL(url, location.href);
            if (!n.search && n.origin === location.origin) url = n.pathname + keep + n.hash;
          } catch (e) { /* leave the address as Canva wrote it */ }
        }
        return orig.call(this, state, t, url);
      };
    });
  }
})();

window.WL_CONFIG = {
  wedding: '2026-10-31',
  title: ['{groom} & {bride} · Wedding Invitation', '{groom} & Yasaswini · Wedding Invitation', 'Nitish & {bride} · Wedding Invitation'],
  rules: []
};
