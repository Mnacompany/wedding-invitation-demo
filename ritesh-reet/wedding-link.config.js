/* Ritesh & Reet (Lovable + TanStack, Jaipur) - what wedding-link.js changes. Copied into the site as
   wedding-link.config.js. Code changes are in tools\sites\ritesh-reet.json: neutral head titles and share texts (HTML
   and script alike, so React's hydration still matches) and the countdown follows the link.
   Follows the link: the tab title, the picture description, the scratch hearts (day / month / year), the countdown,
   and - painted into the first invitation picture - the couple's names and the six schedule dates (23 / 24 DEC):
   each is covered by a patch (the names: the picture's cream colour; the dates: blank parchment copied from just
   above) with the new text on top in the page's own fonts (see below). Two-day spacing kept (Haldi and Sangeet the
   day before the wedding).
   Stays the template's: the parents' lines and "The Malhotra & Verma families", times, venue, wardrobe planner, the
   "A&A" seal of the envelope and opening film (not the couple's initials), the share picture on Lovable's storage. */
(function () {
  window.WL_CONFIG = {
    wedding: '2026-12-24',          // the wedding (Baraat, Varmala & Phere, Reception); Haldi and Sangeet the day before
    hydrate: true,                  // pre-rendered React page: change each text only after React took it over
    groom: ['Ritesh'],
    bride: ['Reet'],
    title: ['{groom} & {bride} | Wedding Invitation', '{groom} & Reet | Wedding Invitation', 'Ritesh & {bride} | Wedding Invitation'],
    rules: [
      ['for 23 and 24 December', 'for {-1:D} and {D} {Month}', 'for {-1:D} {-1:Month} and {D} {Month}'],   // picture description
      // scratch hearts: three texts, and their labels once scratched ("Day: 24")
      { find: '24', to: '{D}', exact: true, sel: '.heart-value' },
      { find: 'DEC', to: '{MON}', exact: true, sel: '.heart-value' },
      { find: '2026', to: '{YYYY}', exact: true, sel: '.heart-value' },
      ['Day: 24', 'Day: {D}'],
      ['Month: DEC', 'Month: {MON}'],
      ['Year: 2026', 'Year: {YYYY}']
    ]
  };

  // Painted text in the first invitation picture (1860 x 8454 px, shown in five slices). Each patch is added inside its
  // slice, so it fades in with it; sizes are in the page's own unit (cqw = 1/100 of the picture's width on screen).
  // Added only after React has taken the whole page over (an extra element earlier would break its hydration).
  var PW = 1860, PH = 8454, MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  var NAMES = [   // painted name: x 693-1097 / 743-1042 (centre 895); patch box below, colour sampled from the picture;
                  // the new name is centred on x 895 and may be up to 740 px wide (the parents' lines below are wider)
    { who: 'groom', x: 640, y: 1318, w: 510, h: 354, bg: 'linear-gradient(90deg,#fdf5e6,#fef7ea 55%,#fefaee)' },
    { who: 'bride', x: 690, y: 1866, w: 410, h: 300, bg: 'linear-gradient(90deg,#fbf1de,#fcf3e2 55%,#fcf6e5)' }
  ];
  var DATES = [   // [cap top of the painted "23 DEC ·", side, days from the wedding]; the left texts start at x 68,
                  // the right ones end at x 1797; text colour #7a1d26 sampled from the picture
    [5689, 'l', -1], [6080, 'r', -1], [6548, 'l', 0], [6938, 'r', 0], [7329, 'l', 0], [7703, 'r', 0]
  ];
  var CQW = 100 / PW;               // cqw per picture pixel

  function owns(el) { return !!el && Object.keys(el).some(function (k) { return k.indexOf('__reactFiber$') === 0; }); }
  function feather(el, fx, fy) {
    var m = 'linear-gradient(90deg,transparent,#000 ' + fx + '%,#000 ' + (100 - fx) + '%,transparent),' +
      'linear-gradient(transparent,#000 ' + fy + '%,#000 ' + (100 - fy) + '%,transparent)';
    el.style.webkitMaskImage = el.style.maskImage = m;
    el.style.webkitMaskComposite = 'source-in';
    el.style.maskComposite = 'intersect';
  }
  // an absolutely placed box for picture rectangle (x, y, w, h) inside the slice that holds it
  function box(slices, x, y, w, h) {
    for (var i = 0; i < slices.length; i++) {
      var s = slices[i], top = parseFloat(s.style.top) * PH / 100, ht = parseFloat(s.style.height) * PH / 100;
      if (y >= top && y + h <= top + ht) {
        var e = document.createElement('div');
        e.setAttribute('data-wedding-link', '');
        e.setAttribute('aria-hidden', 'true');
        e.style.cssText = 'position:absolute;pointer-events:none;z-index:1;margin:0;left:' + (x / PW * 100) + '%;width:' +
          (w / PW * 100) + '%;top:' + ((y - top) / ht * 100) + '%;height:' + (h / ht * 100) + '%';
        s.appendChild(e);
        return e;
      }
    }
    return null;
  }
  function fitSize(text, font, base, maxW) {   // font size (picture px) so that text fits maxW picture px
    var c = document.createElement('canvas').getContext('2d');
    c.font = '100px ' + font;
    var w = c.measureText(text).width;
    return w ? Math.min(base, 100 * maxW / w) : base;
  }

  function paint() {
    var W = window.WL;
    if (!W) return setTimeout(paint, 100);
    var names = NAMES.filter(function (n) { return W[n.who]; }), dates = W.date && W.shift ? DATES : [];
    if (!names.length && !dates.length) return;
    var slices = document.querySelectorAll('.first-art-page .art-slice'), last = document.querySelector('.falling-sparkles i:last-child');
    if (slices.length < 5 || !owns(slices[0]) || !owns(last) || document.readyState !== 'complete') return setTimeout(paint, 150);
    var pic = slices[0].querySelector('img');
    var script = "'Great Vibes', cursive", serif = "'Lora', Georgia, serif";
    document.fonts.load('100px ' + script).then(function () { return document.fonts.load('600 100px ' + serif); }, function () {})
      .then(function () {
        names.forEach(function (n) {
          var p = box(slices, n.x, n.y, n.w, n.h), t = box(slices, 495, n.y, 800, n.h);
          if (!p || !t) return;
          p.style.background = n.bg;
          feather(p, 8, 7);
          var size = fitSize(W[n.who], script, 235, 740);
          t.style.cssText += ';display:flex;align-items:center;justify-content:center;white-space:nowrap;line-height:1;' +
            'font-family:' + script + ';color:#b82233;font-size:' + (size * CQW) + 'cqw;padding-top:' + (0.12 * size * CQW) + 'cqw';
          t.textContent = W[n.who];
        });
        dates.forEach(function (d) {
          var y = d[0], left = d[1] === 'l', x = left ? 40 : 1505, w = 320, top = y - 17, h = 84, dy = -80;
          var p = box(slices, x, top, w, h);
          if (!p) return;
          p.style.overflow = 'hidden';
          var img = document.createElement('img');
          img.src = pic.currentSrc || pic.src;
          img.alt = '';
          img.style.cssText = 'position:absolute;max-width:none;height:auto;margin:0;width:' + (PW / w * 100) + '%;left:' +
            (-x / w * 100) + '%;top:' + (-(top + dy) / h * 100) + '%';
          p.appendChild(img);
          feather(p, 7, 15);
          var x2 = new Date(Date.parse(W.date) + d[2] * 864e5), size = 68.6;
          var t = box(slices, left ? 68 : 1100, y - 0.166 * size, left ? 700 : 1797 - 1100, size);
          if (!t) return;
          t.style.cssText += ';white-space:nowrap;line-height:1;font:600 ' + (size * CQW) + "cqw/1 'Lora',Georgia,serif;" +
            'color:#7a1d26;text-align:' + (left ? 'left' : 'right');
          t.textContent = x2.getUTCDate() + ' ' + MON[x2.getUTCMonth()] + ' ·';
        });
      });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
})();
