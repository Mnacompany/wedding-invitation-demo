/* Roopa & Anoop (Lovable + Vite + React Router, Bangalore, love story) - what wedding-link.js changes. Copied into the
   site as wedding-link.config.js.
   Follows the link: the names everywhere (invitation, meet the couple, the love story and its chat, footer, picture
   descriptions, tab title, the description the page writes), the hashtag, the wax seal of the intro video (see below),
   the scratch-card and footer dates "8th & 9th July 2026", both event cards (Reception the day before the Muhurtha:
   weekday and date) and the countdown (code change in tools\sites\roopa-anoop.json).
   Stays the template's: parents and families, the couple's photos and captions, venue, times, map. The wishes form
   and wall are left as in the original here (the public copy switches them off); never send a wish from a copy.
   The page draws its text in the browser (no pre-rendered HTML), so no hydrate step is needed. */
(function () {
  window.WL_CONFIG = {
    wedding: '2026-07-09',          // the Muhurtha (Thursday); the Reception is the evening before
    groom: ['Anoop'],
    bride: ['Roopa'],
    rules: [
      // hashtag: the first rule whose names are all in the link is used
      ['#ANOOPWEDSROOPA', '#{groomTag}Weds{brideTag}'],
      ['#ANOOPWEDSROOPA', '#{groomTag}WedsRoopa'],
      ['#ANOOPWEDSROOPA', '#AnoopWeds{brideTag}'],
      ['8th & 9th July 2026', '{-1:Do} & {Do} {Month} {YYYY}', '{-1:Do} {-1:Month} & {Do} {Month} {YYYY}'],
      ['8 & 9 July 2026', '{-1:D} & {D} {Month} {YYYY}', '{-1:D} {-1:Month} & {D} {Month} {YYYY}'],   // tab title
      // event cards: "WED · July 8, 2026" = three texts (weekday, " · ", date)
      ['July 8, 2026', '{-1:Month} {-1:D}, {-1:YYYY}'],
      ['July 9, 2026', '{Month} {D}, {YYYY}'],
      { find: 'WED', to: '{-1:DY}', exact: true, sel: '.font-serif-display' },
      { find: 'THU', to: '{DY}', exact: true, sel: '.font-serif-display' }
    ]
  };

  // The intro video (an envelope whose wax seal has "AnuRoopa" painted in) waits on its first frame until the guest
  // taps. With a name in the link the seal's centre is covered by a disc in the seal's colour with the new names in a
  // gold script, placed over the video's picture wherever the page scales it to. On the tap the part where the seal
  // lifts (painted names, moving) is skipped behind a soft white flash: the video goes on from 4.0 s (envelope open,
  // seal gone) to the light and the invitation. Added outside React's elements; removed when the intro is gone.
  var SEAL = { x: 371, y: 737, r: 128 };     // centre and radius of the seal's inner field, in video pixels (720x1280)
  var JUMP = 4.0;
  function intro() {
    var W = window.WL;
    if (!W) return setTimeout(intro, 100);
    if (!W.groom && !W.bride) return;
    var v = document.querySelector('video[src*="vid-CT6EsT_g"]');
    if (!v) return setTimeout(intro, 100);
    var disc = document.createElement('div'), flash = document.createElement('div'), lines = [];
    disc.setAttribute('data-wedding-link', '');
    flash.setAttribute('data-wedding-link', '');
    disc.style.cssText = 'position:fixed;z-index:51;pointer-events:none;border-radius:50%;display:flex;' +
      'flex-direction:column;align-items:center;justify-content:center;box-sizing:border-box;transition:opacity .15s;' +
      'background:radial-gradient(circle at 46% 42%,#f1dcd0 0,#ead2c4 45%,#e4c9b9 78%,rgba(228,201,185,.92) 90%,rgba(228,201,185,0) 100%)';
    flash.style.cssText = 'position:fixed;inset:0;z-index:52;pointer-events:none;background:#fffaf5;opacity:0;' +
      'transition:opacity .16s ease-out';
    var ring = document.createElement('div');
    ring.style.cssText = 'position:absolute;inset:6.5%;border-radius:50%;border:1px dotted rgba(181,140,103,.75)';
    disc.appendChild(ring);
    [[W.groom || 'Anoop', 0.5], ['&', 0.3], [W.bride || 'Roopa', 0.5]].forEach(function (l) {
      var s = document.createElement('span');
      s.textContent = l[0];
      s.style.cssText = "display:block;white-space:nowrap;font-family:'Alex Brush','Great Vibes',cursive;line-height:1.02;" +
        'color:#8a6235;text-shadow:0 1px 0 rgba(255,244,230,.7),0 0 1px rgba(110,72,35,.35)';
      s._size = l[1];
      disc.appendChild(s);
      lines.push(s);
    });
    document.body.appendChild(disc);
    document.body.appendChild(flash);

    function place() {
      if (!v.isConnected) { disc.remove(); flash.remove(); return; }
      var b = v.getBoundingClientRect(), vw = v.videoWidth || 720, vh = v.videoHeight || 1280;
      var fit = getComputedStyle(v).objectFit, s = fit === 'contain' ? Math.min(b.width / vw, b.height / vh) :
        Math.max(b.width / vw, b.height / vh);
      var ox = b.left + (b.width - vw * s) / 2, oy = b.top + (b.height - vh * s) / 2, r = SEAL.r * s;
      disc.style.left = (ox + (SEAL.x - SEAL.r) * s) + 'px';
      disc.style.top = (oy + (SEAL.y - SEAL.r) * s) + 'px';
      disc.style.width = disc.style.height = 2 * r + 'px';
      lines.forEach(function (e) {
        e.style.fontSize = (e._size * r) + 'px';
        var w = e.scrollWidth, max = 1.5 * r;
        e.style.transform = w > max ? 'scale(' + (max / w) + ')' : '';
      });
      requestAnimationFrame(place);
    }
    place();

    var jumped = false;
    v.addEventListener('play', function () {
      if (jumped) return;
      jumped = true;
      flash.style.opacity = '1';
      setTimeout(function () {
        disc.style.opacity = '0';
        try { v.currentTime = JUMP; } catch (e) { /* not seekable yet: the video simply plays on */ }
        flash.style.transition = 'opacity .55s ease-in';
        flash.style.opacity = '0';
      }, 170);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', intro); else intro();
})();
