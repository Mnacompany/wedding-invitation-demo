/* Shagun weds Chakshu - link version. Template: groom Shagun (Thakur), bride Chakshu (Guleria);
   the celebration runs Mon 23 - Thu 26 Nov 2026, the wedding day (Preeti Bhoj & Baraat) is Wed 25 Nov,
   so the link's date is the wedding day and the other days keep their distance (23 = 2 days before).
   Changes:
   - the names: hero (in all 7 languages of the language switch - the Punjabi, Marathi, Gujarati, Tamil
     and Telugu texts named the maker's "Aarav / Anika"; with a name in the link they show the link's
     name as typed, in Latin letters), photo descriptions, couple cards, photo captions, the groom's
     call line, footer, #hashtag, tab title; "Shagun Ceremony" (the ritual) is left alone;
   - full names lose the template's surnames (Shagun Thakur -> Rahul);
   - the envelope picture: "Shagun weds Chaksu" is painted on its label - the two names are covered
     with the label's own colours and the link's names written in Cormorant Garamond (the flower and
     "weds" stay); the picture stays hidden until this is done;
   - every date: "Nov 23, 2026" + weekday, the 5 event times, the countdown (script.js patch),
     "23rd - 26th November 2026".
   Not changed: parents / "Thakur Family", the children's line (Kiyan & Yashvi), venues, times, the
   template family's phone number on the call buttons, the photos.
   Without values in the link nothing is changed. */
(function () {
  var rules = [
    ['Shagun Ceremony', 'Shagun Ceremony'],            // the ritual, not the groom
    ['Shagun Thakur', '{groom}'], ['Chakshu Guleria', '{bride}'],
    ['Shagun', '{groom}'], ['Chakshu', '{bride}'],
    ['#SHAGUNWEDSCHAKSHU', '#{groomTag}Weds{brideTag}'], ['#SHAGUNWEDSCHAKSHU', '#{groomTag}WedsChakshu'], ['#SHAGUNWEDSCHAKSHU', '#ShagunWeds{brideTag}'],
    // dates (wedding day = 25 Nov)
    ['Nov 23, 2026', '{-2:Mon} {-2:D}, {-2:YYYY}'],
    { find: 'Monday • Dehra, Kangra (H.P.)', to: '{-2:Day} • Dehra, Kangra (H.P.)', exact: true },
    ['Nov 23', '{-2:Mon} {-2:D}'], ['Nov 24', '{-1:Mon} {-1:D}'], ['Nov 25', '{Mon} {D}'], ['Nov 26', '{1:Mon} {1:D}'],
    { find: '23rd - 26th November 2026', to: '{-2:Do} - {1:Do} {1:Month} {1:YYYY}', cross: '{-2:Do} {-2:Month} {-2:YYYY} - {1:Do} {1:Month} {1:YYYY}', exact: true }
  ];
  // the hero names in the other 6 languages (script.js sets them when the language changes)
  ['शगुन', 'ਆਰਵ', 'आरव', 'આરવ', 'ஆரவ்', 'ఆరవ్'].forEach(function (n) { rules.push({ find: n, to: '{groom}', exact: true, sel: '[data-trans="groom"]' }); });
  ['चक्षु', 'ਅਨਿਕਾ', 'अनिका', 'અનિકા', 'அனிகா', 'అనిక'].forEach(function (n) { rules.push({ find: n, to: '{bride}', exact: true, sel: '[data-trans="bride"]' }); });

  window.WL_CONFIG = {
    wedding: '2026-11-25',
    rules: rules,
    title: ['{groom} weds {bride} — Royal Indian Wedding Celebration', '{groom} weds Chakshu — Royal Indian Wedding Celebration',
      'Shagun weds {bride} — Royal Indian Wedding Celebration'],
    // the envelope stays hidden until its label shows the new names (each line is added only when that name is given)
    css: ['#door-seal-btn picture img:not([data-wl-ready]):not([data-wl="{groom}"]){visibility:hidden}',
      '#door-seal-btn picture img:not([data-wl-ready]):not([data-wl="{bride}"]){visibility:hidden}']
  };

  /* ---------- the envelope picture: new names on the painted label ---------- */
  // boxes / positions are fractions of the picture (1254 x 1254)
  var LINES = {
    groom: { box: [0.4298, 0.4410, 0.5742, 0.4872], base: 0.4781, cx: 0.5016, cap: 0.0327, extra: [0.5056, 0.4825, 0.5239, 0.4912] }, // extra = the tail of the g
    bride: { box: [0.4306, 0.5431, 0.5694, 0.5829], base: 0.5785, cx: 0.5000, cap: 0.0307 }
  };
  var FONT = '"Cormorant Garamond", Georgia, serif', WEIGHT = 600, COLOR = '#731a1f', MAXW = 0.21;

  function erase(ctx, CW, CH, box) { // smooth patch from the colours around the box (dark spots on its edges left out)
    var m = 3, X0 = Math.round(box[0] * CW) - m, Y0 = Math.round(box[1] * CH) - m, X1 = Math.round(box[2] * CW) + m, Y1 = Math.round(box[3] * CH) + m;
    var w = X1 - X0, h = Y1 - Y0, img = ctx.getImageData(X0, Y0, w, h), d = img.data;
    function px(i, j, c) { return d[(j * w + i) * 4 + c]; }
    function edge(n, get) {
      var a = [], s = [], lum = [], r = Math.max(2, Math.round(n / 40)), t, c;
      for (t = 0; t < n; t++) { a.push([0, 0, 0]); for (c = 0; c < 3; c++) { var v = 0; for (var q = 0; q < m; q++) v += get(t, q, c); a[t][c] = v / m; } lum.push(a[t][0] * 0.3 + a[t][1] * 0.59 + a[t][2] * 0.11); }
      var med = lum.slice().sort(function (x, y) { return x - y; })[Math.floor(n / 2)];
      for (t = 0; t < n; t++) {
        if (lum[t] >= med - 8) continue;
        var p0 = t - 1, p1 = t + 1;
        while (p0 >= 0 && lum[p0] < med - 8) p0--;
        while (p1 < n && lum[p1] < med - 8) p1++;
        for (c = 0; c < 3; c++) a[t][c] = p0 < 0 ? (p1 < n ? a[p1][c] : a[t][c]) : p1 >= n ? a[p0][c] : a[p0][c] + (a[p1][c] - a[p0][c]) * (t - p0) / (p1 - p0);
      }
      for (t = 0; t < n; t++) { var acc = [0, 0, 0], cnt = 0; for (var u = Math.max(0, t - r); u <= Math.min(n - 1, t + r); u++) { acc[0] += a[u][0]; acc[1] += a[u][1]; acc[2] += a[u][2]; cnt++; } s.push([acc[0] / cnt, acc[1] / cnt, acc[2] / cnt]); }
      return s;
    }
    var L = edge(h, function (j, q, c) { return px(q, j, c); }), R = edge(h, function (j, q, c) { return px(w - 1 - q, j, c); });
    var T = edge(w, function (i, q, c) { return px(i, q, c); }), B = edge(w, function (i, q, c) { return px(i, h - 1 - q, c); });
    var a0 = m - 1, a1 = w - m, b0 = m - 1, b1 = h - m;
    for (var j = m; j < h - m; j++) {
      var v = (j - b0) / (b1 - b0);
      for (var i = m; i < w - m; i++) {
        var u = (i - a0) / (a1 - a0), o = (j * w + i) * 4, n = (Math.random() - 0.5) * 3;
        for (var c = 0; c < 3; c++) {
          var c00 = (L[b0][c] + T[a0][c]) / 2, c10 = (R[b0][c] + T[a1][c]) / 2, c01 = (L[b1][c] + B[a0][c]) / 2, c11 = (R[b1][c] + B[a1][c]) / 2;
          d[o + c] = Math.max(0, Math.min(255, (1 - u) * L[j][c] + u * R[j][c] + (1 - v) * T[i][c] + v * B[i][c]
            - ((1 - u) * (1 - v) * c00 + u * (1 - v) * c10 + (1 - u) * v * c01 + u * v * c11) + n));
        }
        d[o + 3] = 255;
      }
    }
    ctx.putImageData(img, X0, Y0);
  }
  function write(ctx, CW, CH, line, text) {
    ctx.font = WEIGHT + ' 100px ' + FONT;
    var asc = ctx.measureText('H').actualBoundingBoxAscent || 65, size = 100 * line.cap * CH / asc;
    ctx.font = WEIGHT + ' ' + size + 'px ' + FONT;
    var wd = ctx.measureText(text).width;
    if (wd > MAXW * CW) { size *= MAXW * CW / wd; ctx.font = WEIGHT + ' ' + size + 'px ' + FONT; }
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.save(); ctx.shadowColor = 'rgba(255,251,242,0.9)'; ctx.shadowBlur = size * 0.08; ctx.shadowOffsetY = size * 0.03;
    ctx.fillStyle = COLOR; ctx.fillText(text, line.cx * CW, line.base * CH); ctx.restore();
  }

  function start() {
    var W = window.WL;
    if (!W || !W.active || !(W.groom || W.bride)) return;
    var img = document.querySelector('#door-seal-btn picture img');
    if (!img) return;
    var source = img.parentNode.querySelector('source');
    var show = function () { img.setAttribute('data-wl-ready', ''); };
    var timer = setTimeout(show, 5000); // never keep the envelope hidden for long
    var src = img.currentSrc || (source && source.getAttribute('srcset')) || img.getAttribute('src');
    var pic = new Image();
    pic.onerror = function () { clearTimeout(timer); show(); };
    pic.onload = function () {
      var fonts = document.fonts ? document.fonts.load(WEIGHT + ' 40px "Cormorant Garamond"').catch(function () { }) : Promise.resolve();
      fonts.then(function () {
        try {
          var c = document.createElement('canvas'); c.width = pic.naturalWidth; c.height = pic.naturalHeight;
          var ctx = c.getContext('2d'); ctx.drawImage(pic, 0, 0);
          if (W.groom) { erase(ctx, c.width, c.height, LINES.groom.box); erase(ctx, c.width, c.height, LINES.groom.extra); write(ctx, c.width, c.height, LINES.groom, W.groom); }
          if (W.bride) { erase(ctx, c.width, c.height, LINES.bride.box); write(ctx, c.width, c.height, LINES.bride, W.bride); }
          c.toBlob(function (b) {
            clearTimeout(timer);
            if (!b) { show(); return; }
            var url = URL.createObjectURL(b);
            if (source) source.setAttribute('srcset', url);
            img.onload = show; img.onerror = show;
            img.src = url;
          }, 'image/png');
        } catch (e) { clearTimeout(timer); show(); }
      });
    };
    pic.src = src;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
