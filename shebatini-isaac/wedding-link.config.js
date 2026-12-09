/* Shebatini & Isaac (Christian wedding, rose garden) - what wedding-link.js changes. Copied into the site as
   wedding-link.config.js. The countdown is changed in tools\sites\shebatini-isaac.json (its month counts from 0, so
   the link's shift is added to the day); the HTML tab title there is neutral ("Wedding Invitation") so a link
   preview never shows the template couple.
   Below, this file also repaints two pictures when a name is in the link (a missing name keeps the template's):
   - the crowned gold "IS" monogram on the opening: the gold letters are taken out (crown, ring, leaves and flowers
     stay) and the new initials, groom first like "IS", are drawn in gold Bodoni Moda (the page's own font);
   - the guest dress-code poster: the painted "Shebatini" / "with Isaac" are painted out and the new names written
     in the same maroon script (Great Vibes); "THE WEDDING OF" and the rest stay.
   Not changed: the parents, venues and times; the couple photos in the gallery. */
(function () {
  window.WL_CONFIG = {
    wedding: '2026-10-30',          // the wedding and reception (Friday); Penn Vazhthu the day before
    groom: ['Isaac Finney', 'Isaac'],
    bride: ['Shebatini Seljin', 'Shebatini'],
    title: ['{bride} & {groom} | Wedding Invitation', 'Shebatini Seljin & {groom} | Wedding Invitation',
      '{bride} & Isaac Finney | Wedding Invitation'],
    rules: [
      ['IS royal monogram', '{g}{b} royal monogram'], ['IS royal monogram', '{g}S royal monogram'],
      ['IS royal monogram', 'I{b} royal monogram'],
      { find: '30', to: '{D}', exact: true, sel: '.revealed-date' },
      { find: 'OCTOBER', to: '{MONTH}', exact: true, sel: '.revealed-date' },
      { find: '2026 · FRIDAY', to: '{YYYY} · {DAY}', exact: true, sel: '.revealed-date' },
      ['Thursday, 29 October 2026', '{-1:Day}, {-1:D} {-1:Month} {-1:YYYY}'],
      ['Friday, 30 October 2026', '{Day}, {D} {Month} {YYYY}']
    ]
  };

  // Fills the pixels of a box that ink(r, g, b) picks out (and 'grow' pixels around them) from their surroundings,
  // layer by layer from the edge inwards, then smooths what was filled.
  function paintOut(ctx, x0, y0, w, h, ink, grow, smooth) {
    var img = ctx.getImageData(x0, y0, w, h), d = img.data, n = w * h, m = new Uint8Array(n), i, j, x, y, k, dx, dy;
    for (i = 0; i < n; i++) if (ink(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])) m[i] = 1;
    for (k = 0; k < grow; k++) {
      var g = m.slice();
      for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) {
        i = y * w + x;
        if (!m[i] && (m[i - 1] || m[i + 1] || m[i - w] || m[i + w])) g[i] = 1;
      }
      m = g;
    }
    for (x = 0; x < w; x++) { m[x] = 0; m[(h - 1) * w + x] = 0; }
    for (y = 0; y < h; y++) { m[y * w] = 0; m[y * w + w - 1] = 0; }
    var hole = m.slice();
    for (;;) {
      var next = [];
      for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) {
        i = y * w + x;
        if (!m[i]) continue;
        var r = 0, gg = 0, b = 0, c = 0;
        for (dy = -1; dy <= 1; dy++) for (dx = -1; dx <= 1; dx++) {
          j = i + dy * w + dx;
          if (!m[j]) { r += d[j * 4]; gg += d[j * 4 + 1]; b += d[j * 4 + 2]; c++; }
        }
        if (c) next.push(i, r / c, gg / c, b / c);
      }
      if (!next.length) break;
      for (k = 0; k < next.length; k += 4) {
        i = next[k]; d[i * 4] = next[k + 1]; d[i * 4 + 1] = next[k + 2]; d[i * 4 + 2] = next[k + 3]; m[i] = 0;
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

  var SCRIPT = '"Great Vibes", Allura, "Segoe Script", cursive';
  var SERIF = '"Bodoni Moda", Didot, "Bodoni MT", Georgia, serif';

  // Loads src, lets draw(ctx) change it and hands a blob URL of the result to done(url) (null if anything fails).
  function repaint(src, type, fonts, draw, done) {
    var pic = new Image();
    pic.onerror = function () { done(null); };
    pic.onload = function () {
      var wait = document.fonts && document.fonts.load ?
        Promise.all(fonts.map(function (f) { return document.fonts.load(f); })) : Promise.resolve();
      wait.catch(function () {}).then(function () {
        try {
          var cv = document.createElement('canvas');
          cv.width = pic.naturalWidth; cv.height = pic.naturalHeight;
          var ctx = cv.getContext('2d');
          ctx.drawImage(pic, 0, 0);
          draw(ctx);
          cv.toBlob(function (blob) { done(blob ? URL.createObjectURL(blob) : null); }, type, 0.92);
        } catch (e) { done(null); }
      });
    };
    pic.src = src;
  }

  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }

  ready(function () {
    var W = window.WL;
    if (!W || (!W.groom && !W.bride)) return;
    var groom = W.groom || 'Isaac', bride = W.bride || 'Shebatini';

    // 1. Opening monogram (1536 x 1245, transparent): "I" 508-758 and "S" 725-1108 wide, 342-942 high
    var mono = document.querySelector('img.monogram');
    if (mono) {
      var hide = document.createElement('style');
      hide.textContent = 'img.monogram{visibility:hidden}';
      document.head.appendChild(hide);
      var shown = false, show = function () { if (!shown) { shown = true; hide.remove(); } };
      setTimeout(show, 5000);         // never keep the opening without its monogram for long
      repaint('assets/monogram-is-transparent.png', 'image/png', ['600 400px "Bodoni Moda"'], function (ctx) {
        // take the gold letters out: starting from their bright gold body, every connected pixel that is not leaf
        // green or flower pink, inside the letters' own boxes ("I" 505-765 x 336-910, "S" 720-1115 x 336-950) - the
        // leaves, flowers and crown around them stay
        var x0 = 505, y0 = 336, w = 610, h = 614, img = ctx.getImageData(x0, y0, w, h), d = img.data, n = w * h;
        var leafy = function (i) {
          var r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
          if (mx === mn) return false;
          var hh = mx === r ? (60 * (g - b) / (mx - mn) + 360) % 360 : mx === g ? 120 + 60 * (b - r) / (mx - mn) : 240 + 60 * (r - g) / (mx - mn);
          return (g > r - 18 && hh >= 42 && (mx < 225 || mx - mn > 0.4 * mx)) || ((hh >= 300 || hh <= 12) && r > 150);   // not pale gold
        };
        var inside = function (x, y) { return x >= 215 || y <= 574; };   // the "I" box ends at y 910, the "S" box goes on
        var pass = function (k, x, y) { return d[k * 4 + 3] >= 16 && inside(x, y) && !leafy(k * 4); };
        var gone = new Uint8Array(n), stack = [], k, x, y;
        for (y = 0; y < h; y++) for (x = 55; x < 555; x++) {
          k = y * w + x;
          var i4 = k * 4;
          if (d[i4 + 3] > 200 && d[i4] > 170 && d[i4 + 1] < d[i4] - 30 && d[i4 + 2] < d[i4 + 1] - 25) { gone[k] = 1; stack.push(k); }
        }
        while (stack.length) {
          k = stack.pop(); x = k % w; y = (k - x) / w;
          if (x > 0 && !gone[k - 1] && pass(k - 1, x - 1, y)) { gone[k - 1] = 1; stack.push(k - 1); }
          if (x < w - 1 && !gone[k + 1] && pass(k + 1, x + 1, y)) { gone[k + 1] = 1; stack.push(k + 1); }
          if (y > 0 && !gone[k - w] && pass(k - w, x, y - 1)) { gone[k - w] = 1; stack.push(k - w); }
          if (y < h - 1 && !gone[k + w] && pass(k + w, x, y + 1)) { gone[k + w] = 1; stack.push(k + w); }
        }
        for (k = 0; k < n; k++) if (gone[k]) d[k * 4 + 3] = 0;
        // and the soft edge pixels around them that are not leaves
        for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) {
          k = y * w + x;
          if (!gone[k] && d[k * 4 + 3] && !leafy(k * 4) && (gone[k - 1] || gone[k + 1] || gone[k - w] || gone[k + w])) d[k * 4 + 3] = 0;
        }
        ctx.putImageData(img, x0, y0);
        // the new initials (groom first): 560 px tall like the old ones, the second letter a little over the first,
        // slightly narrowed, at most 800 px wide (then smaller), tops at y 336 under the crown's ring, in gold
        var L = [groom.charAt(0).toUpperCase(), bride.charAt(0).toUpperCase()], size = 400, sx = 0.84;
        var font = function () { ctx.font = '600 ' + size + 'px ' + SERIF; };
        font();
        size = size * 560 / ctx.measureText(L.join('')).actualBoundingBoxAscent;
        font();
        var over = 0.06 * size, wide = (ctx.measureText(L[0]).width + ctx.measureText(L[1]).width - over) * sx;
        // while the preview cards are made (make-cards.mjs sets window.__nt), the letters keep their full size and the
        // rule goes with the card, which applies it to the couple's own initials (else the stand-in "W X", which are
        // wide, would make every card's monogram small)
        if (window.__nt) ctx.canvas.__ntFit = { maxWidth: 800, top: 336 };
        else if (wide > 800) { size *= 800 / wide; font(); over = 0.06 * size; }
        var w0 = ctx.measureText(L[0]).width, mt = ctx.measureText(L.join(''));
        wide = (w0 + ctx.measureText(L[1]).width - over) * sx;
        var top = 336, base = top + mt.actualBoundingBoxAscent, left = 800 - wide / 2;
        var grad = ctx.createLinearGradient(0, top, 0, base);
        grad.addColorStop(0, '#fbe6a6'); grad.addColorStop(0.35, '#e6bb62'); grad.addColorStop(0.65, '#c98f33');
        grad.addColorStop(0.85, '#e9c374'); grad.addColorStop(1, '#a9711f');
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
        [[L[0], 0], [L[1], w0 - over]].forEach(function (t) {
          ctx.save();
          ctx.translate(left, 0); ctx.scale(sx, 1);
          ctx.save();
          ctx.shadowColor = 'rgba(80,48,10,.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 7;
          ctx.fillStyle = '#9a641c'; ctx.fillText(t[0], t[1], base);
          ctx.restore();
          ctx.lineWidth = 9; ctx.strokeStyle = '#7d5014'; ctx.strokeText(t[0], t[1], base);
          ctx.fillStyle = grad; ctx.fillText(t[0], t[1], base);
          ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,244,214,.75)'; ctx.strokeText(t[0], t[1] - 2, base - 2);
          ctx.restore();
        });
      }, function (url) {
        if (!url) return show();
        mono.addEventListener('load', show, { once: true });
        mono.addEventListener('error', show, { once: true });
        mono.src = url;
      });
    }

    // 2. Guest dress-code poster (1024 x 1536): "Shebatini" 346-651 x 64-175, "with Isaac" 417-642 x 150-200
    var dress = document.querySelector('img[src="assets/guest-dress-code.jpg"]');
    if (dress) {
      repaint('assets/guest-dress-code.jpg', 'image/jpeg', ['90px "Great Vibes"'], function (ctx) {
        paintOut(ctx, 330, 56, 336, 152, function (r, g, b) { return r > g + 18; }, 4, 3);
        ctx.fillStyle = '#6a1530';
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        // bride: at most 330 px wide
        var size = 104;
        ctx.font = size + 'px ' + SCRIPT;
        var bw = ctx.measureText(bride).width;
        if (bw > 330) { size *= 330 / bw; ctx.font = size + 'px ' + SCRIPT; bw = 330; }
        ctx.fillText(bride, 512 - bw / 2, 146);
        // "with" + groom on the second line, at most 320 px together
        ctx.font = '50px ' + SCRIPT;
        var withW = ctx.measureText('with').width, gap = 14;
        var gs = 74;
        ctx.font = gs + 'px ' + SCRIPT;
        var gw = ctx.measureText(groom).width;
        if (withW + gap + gw > 320) { gs *= (320 - withW - gap) / gw; ctx.font = gs + 'px ' + SCRIPT; gw = 320 - withW - gap; }
        var start = 512 - (withW + gap + gw) / 2;
        ctx.fillText(groom, start + withW + gap, 192);
        ctx.font = '50px ' + SCRIPT;
        ctx.fillText('with', start, 192);
      }, function (url) { if (url) dress.src = url; });
    }
  });
})();
