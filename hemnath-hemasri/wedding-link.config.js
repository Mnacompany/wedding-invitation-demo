/* Hemnath & Hemasri (Tamil wedding, lavender envelope) - what wedding-link.js changes. Copied into the site as
   wedding-link.config.js. The countdown is changed in tools\sites\hemnath-hemasri.json; the HTML tab title there is
   made neutral ("Wedding Invitation") so a link preview never shows the template couple.
   Below, this file also changes the two event videos, which have the dates painted in ("Fri | 30 | October 2026",
   "Sunday | 01 | November 2026"): with a date in the link, each video gets a small canvas over its date line that
   copies every frame of the video, paints the old date out (only the letters' pixels, filled from around them, so the
   sky, lanterns and doves stay) and writes the new date in the same place and colour.
   Not changed: the times painted in the videos (as on the page), the couple's likeness in the story pictures and
   videos, the parents. The Tamil text (heading "Wedding invitation" and Thirukkural 45) names nobody: kept as is. */
(function () {
  window.WL_CONFIG = {
    wedding: '2026-10-30',          // Day 1: the wedding (Friday); Day 2: the reception two days later (Sunday)
    groom: ['Hemnath'],
    bride: ['Hemasri'],
    title: ['{groom} & {bride} — Wedding Invitation', '{groom} & Hemasri — Wedding Invitation',
      'Hemnath & {bride} — Wedding Invitation'],
    rules: [
      // "H&H" over the envelope video: the new initials (with one name only, that letter alone changes)
      ['H&H', '{g}&{b}'], ['H&H', '{g}&H'], ['H&H', 'H&{b}'],
      { find: 'October', to: '{Month}', exact: true, sel: '.reveal-content' },
      { find: '30', to: '{D}', exact: true, sel: '.reveal-content' },
      { find: '2026', to: '{YYYY}', exact: true, sel: '.reveal-content' },
      ['30 · 10 · 2026', '{DD} · {MM} · {YYYY}'],
      ['Friday · 30 October 2026', '{Day} · {D} {Month} {YYYY}'],
      ['Sunday · 1 November 2026', '{2:Day} · {2:D} {2:Month} {2:YYYY}']
    ]
  };

  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October',
    'November', 'December'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var SERIF = 'Cambria, "Noto Serif", "Times New Roman", serif';
  var S = 2;                        // the canvas over the video works at twice the video's pixels (sharper letters)

  function day(off) {               // the link's wedding day + off days -> {D, M, Y, W}
    var x = new Date(Date.parse(window.WL.date + 'T00:00:00Z') + off * 864e5);
    return { D: x.getUTCDate(), M: x.getUTCMonth(), Y: x.getUTCFullYear(), W: x.getUTCDay() };
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  // Writes one line of parts [{t: text, px: cap height, bold, base: baseline}] or {bar: [top, bottom]} centred on cx,
  // narrowed to maxW if it is wider.
  function line(ctx, parts, cx, gap, color, maxW) {
    var widths = parts.map(function (p) {
      if (p.bar) return 2;
      ctx.font = (p.bold ? '700 ' : '400 ') + 100 + 'px ' + SERIF;
      p.size = 100 * p.px / ctx.measureText('H').actualBoundingBoxAscent;
      ctx.font = (p.bold ? '700 ' : '400 ') + p.size + 'px ' + SERIF;
      return ctx.measureText(p.t).width;
    });
    var total = widths.reduce(function (a, b) { return a + b; }, 0) + gap * (parts.length - 1);
    var k = maxW && total > maxW ? maxW / total : 1, x = (cx - total * k / 2) / k;
    ctx.save();
    ctx.scale(k, 1);
    ctx.fillStyle = color;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    parts.forEach(function (p, i) {
      if (p.bar) ctx.fillRect(x, p.bar[0], 1.6, p.bar[1] - p.bar[0]);
      else { ctx.font = (p.bold ? '700 ' : '400 ') + p.size + 'px ' + SERIF; ctx.fillText(p.t, x, p.base); }
      x += widths[i] + gap;
    });
    ctx.restore();
  }

  // Puts a canvas over box [x, y, w, h] (video pixels) of the video. Every frame it copies the video there, fills the
  // pixels of the old letters (found once, on a still at maskAt seconds, by ink(r, g, b)) from the pixels around
  // them and draws the new text (write(ctx) draws in video pixels).
  function cover(video, box, maskAt, ink, grow, write) {
    var bw = box[2] * S, bh = box[3] * S, n = bw * bh;
    var wrap = document.createElement('div');
    wrap.setAttribute('data-wedding-link', '');
    wrap.style.cssText = 'position:relative;max-width:480px;margin:0 auto';
    video.parentNode.insertBefore(wrap, video);
    wrap.appendChild(video);
    var cv = document.createElement('canvas');
    cv.width = bw; cv.height = bh;
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;pointer-events:none;left:' + (box[0] / 4.8) + '%;top:' + (box[1] / 4.8 * 480 /
      864) + '%;width:' + (box[2] / 4.8) + '%;height:' + (box[3] / 8.64) + '%;visibility:hidden';
    wrap.appendChild(cv);
    var ctx = cv.getContext('2d', { willReadFrequently: true });
    var text = document.createElement('canvas');
    text.width = bw; text.height = bh;
    var tctx = text.getContext('2d');
    tctx.setTransform(S, 0, 0, S, -box[0] * S, -box[1] * S);
    write(tctx);
    var order = null, from = null;   // the letters' pixels in filling order, and for each the pixels it is filled from

    function grab(v) { ctx.drawImage(v, box[0], box[1], box[2], box[3], 0, 0, bw, bh); return ctx.getImageData(0, 0, bw, bh); }
    function makeMask(img) {
      var d = img.data, m = new Uint8Array(n), i, x, y, k;
      for (i = 0; i < n; i++) if (ink(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])) m[i] = 1;
      for (k = 0; k < grow * S; k++) {
        var g = m.slice();
        for (y = 1; y < bh - 1; y++) for (x = 1; x < bw - 1; x++) {
          i = y * bw + x;
          if (!m[i] && (m[i - 1] || m[i + 1] || m[i - bw] || m[i + bw])) g[i] = 1;
        }
        m = g;
      }
      for (x = 0; x < bw; x++) { m[x] = 0; m[(bh - 1) * bw + x] = 0; }
      for (y = 0; y < bh; y++) { m[y * bw] = 0; m[y * bw + bw - 1] = 0; }
      order = []; from = [];
      for (;;) {
        var layer = [];
        for (i = 0; i < n; i++) {
          if (!m[i]) continue;
          var src = [];
          for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) if (!m[i + dy * bw + dx]) src.push(i + dy * bw + dx);
          if (src.length) layer.push([i, src]);
        }
        if (!layer.length) break;
        layer.forEach(function (e) { m[e[0]] = 0; order.push(e[0]); from.push(e[1]); });
      }
    }
    function paint() {
      if (!order || video.readyState < 2) return;
      var img = grab(video), d = img.data;
      for (var k = 0; k < order.length; k++) {
        var i = order[k] * 4, src = from[k], r = 0, g = 0, b = 0;
        for (var j = 0; j < src.length; j++) { r += d[src[j] * 4]; g += d[src[j] * 4 + 1]; b += d[src[j] * 4 + 2]; }
        d[i] = r / src.length; d[i + 1] = g / src.length; d[i + 2] = b / src.length;
      }
      ctx.putImageData(img, 0, 0);
      ctx.drawImage(text, 0, 0);
      cv.style.visibility = 'visible';
    }
    function loop() {
      paint();
      if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(loop);
      else requestAnimationFrame(loop);
    }
    // the mask comes from a still of a second (hidden) copy of the video, so the page's own video is not disturbed
    var still = document.createElement('video');
    still.muted = true; still.preload = 'auto'; still.setAttribute('playsinline', '');
    still.addEventListener('loadeddata', function () { still.currentTime = maskAt; }, { once: true });
    still.addEventListener('seeked', function () {
      try { makeMask(grab(still)); } catch (e) { order = null; }
      still.removeAttribute('src'); still.load();
      paint();
    }, { once: true });
    still.src = video.currentSrc || video.querySelector('source').src;
    video.addEventListener('loadeddata', paint);
    video.addEventListener('seeked', paint);
    loop();
  }

  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }

  ready(function () {
    var W = window.WL;
    if (!W || !W.date || !W.shift || !window.URL) return;
    var vids = document.querySelectorAll('video.event-video');
    if (vids.length !== 2) return;
    var a = day(0), b = day(2);
    // Wedding video: "Fri | 30 | October" (y 313-341) and "2026" (y 348-359) in dark ink on the sky
    cover(vids[0], [134, 305, 212, 62], 1, function (r, g, bl) { return r + g + bl < 450; }, 3, function (ctx) {
      line(ctx, [{ t: DAYS[a.W].slice(0, 3), px: 13.5, base: 327.5 }, { bar: [313, 333] }, { t: pad(a.D), px: 21, base: 340.5 },
        { bar: [313, 333] }, { t: MONTHS[a.M], px: 13.5, base: 327.5 }], 240, 6, '#1d1b22', 205);
      line(ctx, [{ t: String(a.Y), px: 11.5, base: 359.5 }], 240, 0, '#1d1b22');
    });
    // Reception video: "Sunday | 01 | November 2026" (y 293-323) in white on the night sky
    cover(vids[1], [60, 286, 360, 44], 0.3, function (r, g, bl) {
      return r + g + bl > 300 && Math.max(r, g, bl) - Math.min(r, g, bl) < 70;
    }, 2, function (ctx) {
      line(ctx, [{ t: DAYS[b.W], px: 16, base: 310 }, { bar: [297, 310] }, { t: pad(b.D), px: 26, bold: true, base: 322.5 },
        { bar: [297, 310] }, { t: MONTHS[b.M] + ' ' + b.Y, px: 16, base: 310 }], 240, 8, '#f3eee6', 350);
    });
  });
})();
