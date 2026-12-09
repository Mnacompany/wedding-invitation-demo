/* Arun & Aasha (Tamil wedding, Thirukadaiyur) - what wedding-link.js changes. Copied into the site as
   wedding-link.config.js. Code changes are in tools\sites\arun-aasha.json: the countdown follows the link, and the
   HTML tab title is neutral ("Wedding Invitation") so a link preview never shows the template couple.
   Below, this file also changes:
   - the two "Add to Calendar" links (Google Calendar): titles and details get the new names, the dates move;
   - the invitation picture (hero-new.jpg, all text painted in): with a name in the link the painted "Arun" / "Aasha"
     are painted out and the new names written in their place in the page's script font (Allura), same crimson.
   Not changed: the parents' lines painted in the picture (S/o ..., D/o ...), venues and times; the Tamil town name
   in timeline-new.jpg is a place, not a name. */
(function () {
  window.WL_CONFIG = {
    wedding: '2026-11-11',          // the wedding (Wednesday); the engagement 17 days before
    groom: ['Arun'],
    bride: ['Aasha'],
    title: ['{groom} weds {bride} — Wedding Invitation', '{groom} weds Aasha — Wedding Invitation',
      'Arun weds {bride} — Wedding Invitation'],
    rules: [
      ['Scratch to reveal Wednesday, 11-11-2026', 'Scratch to reveal {Day}, {DD}-{MM}-{YYYY}'],
      { find: 'WEDNESDAY', to: '{DAY}', exact: true, sel: '.scratch-day' },
      ['11-11-2026', '{DD}-{MM}-{YYYY}'],
      ['Sunday • 25th October 2026', '{-17:Day} • {-17:Do} {-17:Month} {-17:YYYY}'],
      ['Wednesday • 11th November 2026', '{Day} • {Do} {Month} {YYYY}'],
      ['11 NOVEMBER 2026 · 6:00 AM', '{D} {MONTH} {YYYY} · 6:00 AM']
    ]
  };

  // Fills the pixels of a box that ink(r, g, b) picks out (and 'grow' pixels around them) from their surroundings,
  // layer by layer from the edge inwards, then smooths what was filled.
  function paintOut(ctx, x0, y0, w, h, ink, grow, smooth) {
    var img = ctx.getImageData(x0, y0, w, h), d = img.data, n = w * h, m = new Uint8Array(n), i, j, x, y, k;
    for (i = 0; i < n; i++) if (ink(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])) m[i] = 1;
    for (k = 0; k < grow; k++) {
      var g = m.slice();
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
        i = y * w + x;
        if (!m[i] && ((x > 0 && m[i - 1]) || (x < w - 1 && m[i + 1]) || (y > 0 && m[i - w]) || (y < h - 1 && m[i + w]))) g[i] = 1;
      }
      m = g;
    }
    for (x = 0; x < w; x++) { m[x] = 0; m[(h - 1) * w + x] = 0; }
    for (y = 0; y < h; y++) { m[y * w] = 0; m[y * w + w - 1] = 0; }
    var hole = m.slice(), todo = 0;
    for (i = 0; i < n; i++) todo += m[i];
    while (todo > 0) {
      var next = [];
      for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) {
        i = y * w + x;
        if (!m[i]) continue;
        var r = 0, gg = 0, b = 0, c = 0;
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
          j = i + dy * w + dx;
          if (!m[j]) { r += d[j * 4]; gg += d[j * 4 + 1]; b += d[j * 4 + 2]; c++; }
        }
        if (c) next.push(i, r / c, gg / c, b / c);
      }
      if (!next.length) break;
      for (k = 0; k < next.length; k += 4) {
        i = next[k]; d[i * 4] = next[k + 1]; d[i * 4 + 1] = next[k + 2]; d[i * 4 + 2] = next[k + 3]; m[i] = 0; todo--;
      }
    }
    for (var p = 0; p < smooth; p++) {
      var s = new Uint8ClampedArray(d);
      for (y = 2; y < h - 2; y++) for (x = 2; x < w - 2; x++) {
        i = y * w + x;
        if (!hole[i]) continue;
        for (var ch = 0; ch < 3; ch++) {
          var t = 0;
          for (dy = -2; dy <= 2; dy++) for (dx = -2; dx <= 2; dx++) t += s[(i + dy * w + dx) * 4 + ch];
          d[i * 4 + ch] = t / 25;
        }
      }
    }
    ctx.putImageData(img, x0, y0);
  }

  // One name in script letters, crimson like the picture: centred on cx, on the baseline 'base' if it fits, never
  // wider than maxW and never above 'top' or below 'bottom' (long descenders like y or g are lifted or made smaller).
  function writeName(ctx, text, cx, base, top, bottom, size, maxW) {
    var font = function (s) { return s + 'px Allura, "Great Vibes", "Segoe Script", cursive'; };
    ctx.font = font(size);
    var m = ctx.measureText(text);
    var fit = Math.min(1, maxW / m.width, (bottom - top) / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
    if (fit < 1) { size = Math.floor(size * fit); ctx.font = font(size); m = ctx.measureText(text); }
    base = Math.max(Math.min(base, bottom - m.actualBoundingBoxDescent), top + m.actualBoundingBoxAscent);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    var grad = ctx.createLinearGradient(0, base - size * 0.75, 0, base + size * 0.1);
    grad.addColorStop(0, '#a52a35');
    grad.addColorStop(0.55, '#8a1724');
    grad.addColorStop(1, '#5e0b15');
    ctx.save();
    ctx.shadowColor = 'rgba(255,244,232,.9)'; ctx.shadowBlur = 10;
    ctx.fillStyle = grad; ctx.fillText(text, cx, base);
    ctx.shadowColor = 'rgba(60,8,14,.35)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 3;
    ctx.fillText(text, cx, base);
    ctx.restore();
  }

  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }

  ready(function () {
    var W = window.WL;
    if (!W || !W.active) return;

    // Google Calendar links: names in the title and details, dates moved
    var cal = document.querySelectorAll('a[href^="https://calendar.google.com/"]');
    for (var c = 0; c < cal.length; c++) {
      try {
        var u = new URL(cal[c].href), q = u.searchParams;
        ['text', 'details'].forEach(function (k) { if (q.get(k)) q.set(k, W.t(q.get(k))); });
        if (q.get('dates')) q.set('dates', q.get('dates').split('/').map(W.d).join('/'));
        cal[c].href = u.toString();
      } catch (e) { /* leave this link as it is */ }
    }

    // The invitation picture: paint the template names out and write the new ones (only the names that were given)
    if (!W.groom && !W.bride) return;
    var hero = document.querySelector('section.hero');
    if (!hero) return;
    var hide = document.createElement('style');
    hide.textContent = 'section.hero{background-image:none!important}';
    document.head.appendChild(hide);
    var pic = new Image();
    pic.onerror = function () { hide.remove(); };
    pic.onload = function () {
      var fontReady = document.fonts && document.fonts.load ? document.fonts.load('150px Allura') : Promise.resolve();
      fontReady.catch(function () {}).then(function () {
        try {
          var cv = document.createElement('canvas');
          cv.width = pic.naturalWidth; cv.height = pic.naturalHeight;
          var ctx = cv.getContext('2d');
          ctx.drawImage(pic, 0, 0);
          var crimson = function (r, g, b) { return (r > g + 40 && g < 150 && b < 160) || (r < 110 && g < 70 && b < 70); };
          // boxes measured on the picture: "Arun" 260-681 x 528-673, "Aasha" 245-695 x 809-946; the parents' lines
          // start at y 689 and 965, the WEDS line ends at 787
          if (W.groom) { paintOut(ctx, 248, 520, 446, 162, crimson, 3, 3); writeName(ctx, W.groom, 470, 660, 522, 684, 190, 600); }
          if (W.bride) { paintOut(ctx, 233, 801, 474, 156, crimson, 3, 3); writeName(ctx, W.bride, 470, 932, 797, 960, 190, 600); }
          cv.toBlob(function (blob) {
            if (blob) hero.style.setProperty('background-image', 'url("' + URL.createObjectURL(blob) + '")', 'important');
            hide.remove();
          }, 'image/jpeg', 0.92);
        } catch (e) { hide.remove(); }
      });
    };
    pic.src = 'assets/hero-new.jpg';
  });
})();
