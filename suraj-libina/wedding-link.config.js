/* Suraj & Libina - what wedding-link.js changes. Copied into the site as wedding-link.config.js. */
window.WL_CONFIG = {
  wedding: '2027-01-09',          // scratch card, wedding card and countdown
  hydrate: true,                  // Lovable + TanStack: the page arrives pre-rendered and React takes it over
  groom: ['Suraj'],
  bride: ['Libina'],
  title: '{groom} & {bride} — Our Forever Begins Together',
  // The two monogram pictures have "S | L" painted in: a mask cuts the letters out (ring and laurels stay)
  // and the initials from the link are written in their place.
  css: [
    'img[src*="monogram"]{-webkit-mask-image:linear-gradient(to right,#000 28%,transparent 28%,transparent 72.5%,#000 72.5%),' +
      'linear-gradient(to bottom,#000 33%,transparent 33%,transparent 69%,#000 69%);' +
      'mask-image:linear-gradient(to right,#000 28%,transparent 28%,transparent 72.5%,#000 72.5%),' +
      'linear-gradient(to bottom,#000 33%,transparent 33%,transparent 69%,#000 69%)}' +
    'div:has(>img[src*="monogram"]){position:relative}' +
    'div:has(>img[src*="monogram"])::after{content:"{g}\\2009\\2009|\\2009\\2009{b}";position:absolute;left:0;right:0;' +
      'top:51%;transform:translateY(-50%);text-align:center;font-family:"Cormorant Garamond",Cormorant,Georgia,serif;' +
      'font-weight:500;color:#1a2c5b;line-height:1;white-space:nowrap;pointer-events:none}' +
    'div:has(>img.h-28[src*="monogram"])::after{font-size:31px}' +
    'div:has(>img.h-20[src*="monogram"])::after{font-size:22px}'
  ],
  rules: [
    ['9th January 2027', '{Do} {Month} {YYYY}'],
    ['9TH JANUARY, 2027', '{DO} {MONTH}, {YYYY}'],
    { find: 'S | L', to: '{g} | {b}', exact: true }
  ]
};

// The opening film (envelope-intro.mp4, 720 x 1280, shown full screen with object-fit: cover until the guest taps)
// has the maker's "S | L" painted in twice: the monogram at the top (the camera moves up past it; gone at 2 s) and the
// heart-shaped wax seal (peeled off from 3.3 s). With a name in the link both get the couple's initials: a patch in
// the paper / wax colour with "G | B" on top, drawn as an SVG in film pixels and moved with the film (keyframes
// measured on the film: centre of the letters and their size). While the seal is peeled (3.2 s) a soft flash in
// the paper's colour skips to 4.05 s, when the seal is past. Added outside React's elements; gone with the intro.
(function () {
  var MONO = [[0, 358, 327, 1], [0.2, 358, 327, 1], [0.4, 358, 321, 1.01], [0.6, 358, 307, 1.02], [0.8, 358, 285, 1.051],
    [1.0, 358, 259, 1.072], [1.1, 358, 233, 1.104], [1.2, 358, 215, 1.115], [1.3, 358, 181, 1.16], [1.4, 358, 157, 1.183],
    [1.5, 358, 117, 1.219], [1.6, 358, 89, 1.255], [1.7, 358, 63, 1.28], [1.8, 358, 25, 1.319], [1.9, 358, 3, 1.345],
    [2.0, 358, -25, 1.37], [2.3, 358, -110, 1.45]];
  var SEAL = [[0, 359.5, 923, 1], [0.3, 359.5, 922, 0.998], [0.5, 359.5, 918.5, 1.013], [0.7, 360, 913, 1.033],
    [0.9, 360, 903.5, 1.059], [1.0, 360, 898, 1.077], [1.1, 360.5, 889, 1.104], [1.2, 360, 882, 1.114], [1.3, 360.5, 869.5, 1.158],
    [1.4, 360.5, 860, 1.184], [1.5, 361, 844.5, 1.227], [1.6, 361, 834.5, 1.256], [1.7, 361, 825, 1.284], [1.8, 361.5, 811.5, 1.325],
    [1.9, 361.5, 803, 1.352], [2.0, 361.5, 791.5, 1.388], [2.2, 362, 778.5, 1.428], [2.4, 362.5, 766, 1.47], [2.6, 362.5, 755.5, 1.5],
    [2.8, 363, 743.5, 1.535], [3.0, 363.5, 729, 1.561], [3.1, 364, 721, 1.555], [3.2, 364.5, 710.5, 1.54]];
  var JUMP_AT = 3.2, JUMP_TO = 4.05, NS = 'http://www.w3.org/2000/svg';
  function track(K, t) {
    if (t <= K[0][0]) return K[0].slice(1);
    for (var i = 1; i < K.length; i++) if (t <= K[i][0] || i === K.length - 1) {
      var a = K[i - 1], b = K[i], f = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])));
      return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f];
    }
  }
  function owns(e) { return !!e && Object.keys(e).some(function (k) { return k.indexOf('__reactFiber$') === 0; }); }
  function first(s) { return (Array.from ? Array.from(s) : s.split(''))[0].toUpperCase(); }
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var uid = 0;
  // one patch, in film pixels around the letters' centre: a soft-edged rounded box in the paper / wax colour over the
  // whole area of the old letters (o.box = [left, top, right, bottom, blur, corner], measured on the film's first frame
  // with a few pixels to spare; an oval left the corners of the old "S" and the foot of the old "L" showing), the bar
  // between the initials and the two initials (groom's right-aligned before the bar, bride's after it)
  function patch(o) {
    var id = 'wlp' + (++uid), svg = el('svg', { width: o.w, height: o.h, viewBox: (-o.w / 2) + ' ' + (-o.h / 2) + ' ' + o.w + ' ' + o.h,
      'aria-hidden': 'true', 'data-wedding-link': '' });
    svg.style.cssText = 'position:fixed;left:0;top:0;z-index:101;pointer-events:none;overflow:visible;transform-origin:0 0;opacity:0';
    var B = o.box, m = 3 * B[4], defs = el('defs', {}, svg);
    var blur = el('filter', { id: id + 'b', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
    el('feGaussianBlur', { stdDeviation: B[4] }, blur);
    var mask = el('mask', { id: id + 'm', maskUnits: 'userSpaceOnUse', x: B[0] - 2 * m, y: B[1] - 2 * m,
      width: B[2] - B[0] + 4 * m, height: B[3] - B[1] + 4 * m }, defs);
    el('rect', { x: B[0], y: B[1], width: B[2] - B[0], height: B[3] - B[1], rx: B[5], fill: '#fff', filter: 'url(#' + id + 'b)' }, mask);
    var fill = el('linearGradient', { id: id + 'c', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: '0', 'stop-color': o.top }, fill);
    el('stop', { offset: '1', 'stop-color': o.bottom }, fill);
    el('rect', { x: B[0] - m, y: B[1] - m, width: B[2] - B[0] + 2 * m, height: B[3] - B[1] + 2 * m,
      fill: 'url(#' + id + 'c)', mask: 'url(#' + id + 'm)' }, svg);
    el('line', { x1: o.bar[0], y1: o.bar[1], x2: o.bar[0], y2: o.bar[2], stroke: o.barColor, 'stroke-width': o.barWidth }, svg);
    var font = "'Cormorant Garamond',Cormorant,Georgia,serif";
    [[o.g, o.gx, 'end'], [o.b, o.bx, 'start']].forEach(function (l) {
      if (o.light) el('text', { x: l[1], y: o.base + 1, 'text-anchor': l[2], 'font-family': font, 'font-size': o.size,
        'font-weight': o.weight, fill: o.light }, svg).textContent = l[0];
      el('text', { x: l[1], y: o.base, 'text-anchor': l[2], 'font-family': font, 'font-size': o.size,
        'font-weight': o.weight, fill: o.color }, svg).textContent = l[0];
    });
    svg._max = o.max;
    document.body.appendChild(svg);
    return svg;
  }
  function narrow(svg) {   // a wide initial (W, M) is narrowed to the room the template's letters had
    [].forEach.call(svg.querySelectorAll('text'), function (t) {
      try {
        if (t.getComputedTextLength() > svg._max) { t.setAttribute('textLength', svg._max); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
      } catch (e) { /* not drawn yet */ }
    });
  }
  function start() {
    var W = window.WL;
    if (!W) return setTimeout(start, 100);
    if (!W.groom && !W.bride) return;
    var v = document.querySelector('video[src*="envelope-intro"]'), box = v && v.parentElement;
    if (!v || !owns(box) || document.readyState !== 'complete') return setTimeout(start, 100);
    var g = first(W.groom || 'Suraj'), b = first(W.bride || 'Libina');
    // old letters: monogram x -54..+60, y -25..+26 (laurels from -79 / +83); seal x -29..+30, y -13..+14 (laurels
    // from about -36 / +38 at the letters' height)
    var mono = patch({ w: 170, h: 120, box: [-61, -31, 67, 32, 3, 10], top: '#f3ebe0', bottom: '#f2e9dc', bar: [-1, -42, 43],
      barColor: '#a88d6a', barWidth: 2.4, g: g, b: b, gx: -23, bx: 23, base: 25, size: 81, weight: 500, color: '#2f3b55', max: 46 });
    var seal = patch({ w: 90, h: 64, box: [-33, -17, 34, 18, 2, 7], top: '#edd3a5', bottom: '#d7b887', bar: [-1, -22, 22],
      barColor: '#9c7a45', barWidth: 1.6, g: g, b: b, gx: -12.5, bx: 8.5, base: 13, size: 41, weight: 600, color: '#8d6b3a',
      light: 'rgba(250,232,196,.75)', max: 22 });
    var flash = document.createElement('div');
    flash.setAttribute('data-wedding-link', '');
    flash.style.cssText = 'position:fixed;inset:0;z-index:102;pointer-events:none;background:#f4ede2;opacity:0;transition:opacity .16s ease-out';
    document.body.appendChild(flash);
    var played = false, jumped = false;
    v.addEventListener('play', function () { played = true; });
    function put(svg, K, t, s0, ox, oy, op) {
      var k = track(K, t), S = s0 * k[2], w = +svg.getAttribute('width'), h = +svg.getAttribute('height');
      svg.style.transform = 'translate(' + (ox + k[0] * s0 - w / 2 * S) + 'px,' + (oy + k[1] * s0 - h / 2 * S) + 'px) scale(' + S + ')';
      svg.style.opacity = op;
    }
    function place() {
      if (!v.isConnected) { mono.remove(); seal.remove(); flash.remove(); return; }
      var t = played ? v.currentTime : 0, r = v.getBoundingClientRect(), vw = v.videoWidth || 720, vh = v.videoHeight || 1280;
      var s0 = Math.max(r.width / vw, r.height / vh), ox = r.left + (r.width - vw * s0) / 2, oy = r.top + (r.height - vh * s0) / 2;
      var op = +getComputedStyle(box).opacity * (v.readyState >= 2 ? 1 : 0);
      if (jumped && t < JUMP_AT - 0.2 && flash.style.opacity === '0') jumped = false;   // the film was set back
      if (played && !jumped && t >= JUMP_AT) {
        jumped = true;
        flash.style.opacity = '1';
        setTimeout(function () {
          try { v.currentTime = JUMP_TO; } catch (e) { /* not seekable: the film simply plays on */ }
          flash.style.transition = 'opacity .55s ease-in';
          flash.style.opacity = '0';
        }, 170);
      }
      put(mono, MONO, t, s0, ox, oy, t < 2.3 ? op : 0);
      put(seal, SEAL, t, s0, ox, oy, jumped ? 0 : op);
      requestAnimationFrame(place);
    }
    var go = function () { narrow(mono); narrow(seal); place(); };
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load("500 81px 'Cormorant Garamond'"),
      document.fonts.load("600 41px 'Cormorant Garamond'")]).then(go, go); else go();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
