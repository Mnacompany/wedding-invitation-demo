/* Sachin & Aparna (lavender garden, Madurai) - what wedding-link.js changes. Copied into the site as
   wedding-link.config.js.
   Follows the link: the couple's names everywhere (intro card, seal label, hero, families - the full names "J Sachin
   Pranav" / "K G Aparna" become the link's names -, photo descriptions, RSVP thank-you, calendar entry), the nicknames
   "Dino & Suruts" in the closing (become the two first names, with a lead line that fits), the "SA" monogram (seal,
   hero bar, families, RSVP card, the scratch card's gold layer and the tab icon: drawn again with the new initials),
   every date (intro "13 · 12 · 2026", hero month/year, weekday, scratch-card date, both event cards, RSVP list,
   Google Calendar entries; the engagement stays the day before the wedding) and the tab title.
   Code changes are in tools\sites\sachin-aparna.json: the bundle's data block (names, the two events, the wedding
   date) passes through WL_SITE below, and the scratch card draws WL_SITE.logo() instead of logo.webp.
   Not changed: parents' names, venue, times, photos (no names or dates are painted into any picture), the share
   picture and the RSVP dashboard (/admin, not reachable on a static host). Without values the page is unchanged. */
(function () {
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October',
    'November', 'December'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function day(iso) { return new Date(String(iso).slice(0, 10) + 'T00:00:00Z'); }
  // the same reading of the link as wedding-link.js (needed before it runs, to choose the rules)
  function given(names) {
    try {
      var p = new URLSearchParams(location.search);
      for (var i = 0; i < names.length; i++) {
        var v = String(p.get(names[i]) || '').replace(/[<>"\\{}`\u0000-\u001f\u007f]/g, '').trim();
        if (v) return true;
      }
    } catch (e) { /* no values */ }
    return false;
  }
  var both = given(['groom', 'g']) && given(['bride', 'b']);
  function initial(s) { return (Array.from ? Array.from(s) : s.split(''))[0].toUpperCase(); }

  // The "SA" monogram, drawn again with the new initials (groom first, as the original): gold letters and the thin
  // open circle with two dots at the top and bottom. A PNG made on a canvas (no outside file; safe to draw on the
  // scratch card's canvas). plum = the round plum background of the tab icon.
  var made = {};
  function monogram(plum) {
    var W = window.WL;
    if (!W || !(W.groom || W.bride)) return '';
    var key = plum ? 'icon' : 'logo';
    if (made[key]) return made[key];
    var g = initial(W.groom || 'Sachin'), b = initial(W.bride || 'Aparna');
    var w = plum ? 180 : 360, h = plum ? 180 : 318, c = document.createElement('canvas');
    c.width = w; c.height = h;
    var x = c.getContext('2d');
    if (plum) {
      x.fillStyle = '#4a2a45'; x.beginPath();
      if (x.roundRect) x.roundRect(0, 0, w, h, 36); else x.rect(0, 0, w, h);
      x.fill();
      x.translate(18, 22); x.scale(0.4, 0.4);
    }
    var gold = x.createLinearGradient(0, 30, 0, 290);
    gold.addColorStop(0, '#f6df9a'); gold.addColorStop(0.45, '#d9b25a'); gold.addColorStop(0.75, '#b88a35');
    gold.addColorStop(1, '#e2c27a');
    x.strokeStyle = gold; x.fillStyle = gold; x.lineWidth = 3; x.lineCap = 'round';
    var cx = 180, cy = 158, r = 137, rad = Math.PI / 180;
    x.beginPath(); x.arc(cx, cy, r, -106 * rad, -25 * rad); x.stroke();
    x.beginPath(); x.arc(cx, cy, r, 76 * rad, 156 * rad); x.stroke();
    [[173, 21], [187, 21], [173, 295], [187, 295]].forEach(function (p) {
      x.beginPath(); x.arc(p[0], p[1], 4, 0, 2 * Math.PI); x.fill();
    });
    x.shadowColor = 'rgba(90,60,10,.35)'; x.shadowBlur = 3; x.shadowOffsetY = 2;
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.font = '600 158px "Playfair Display", Georgia, "Times New Roman", serif';
    x.fillText(g, 148, 188, 150);
    x.fillText(b, 222, 252, 150);
    try { made[key] = c.toDataURL('image/png'); } catch (e) { made[key] = ''; }
    return made[key];
  }

  window.WL_SITE = {
    // Me = the couple block of the bundle: a name from the link replaces the first, display and full name
    couple: function (m) {
      var W = window.WL;
      if (W && W.groom) m.groom.name = m.groom.shortName = m.groom.displayName = W.groom;
      if (W && W.bride) m.bride.name = m.bride.shortName = m.bride.displayName = W.bride;
      return m;
    },
    // the two events: dates and times move with the link's date; weekday, day, month and year are worked out again
    events: function (list) {
      var W = window.WL;
      if (!W || !W.shift) return list;
      list.forEach(function (e) {
        e.date = W.d(e.date); e.start = W.d(e.start);
        if (e.end) e.end = W.d(e.end);
        var d = day(e.date);
        e.day = DAYS[d.getUTCDay()]; e.dayNumber = d.getUTCDate(); e.month = MONTHS[d.getUTCMonth()];
        e.year = d.getUTCFullYear();
      });
      return list;
    },
    // the wedding date block: intro "13 · 12 · 2026", hero month/year, scratch card "13 December 2026"
    date: function (u) {
      var W = window.WL;
      if (!W || !W.shift) return u;
      var d = day(W.date), D = d.getUTCDate(), M = d.getUTCMonth(), Y = d.getUTCFullYear();
      u.dotted = pad(D) + ' · ' + pad(M + 1) + ' · ' + Y; u.month = MONTHS[M]; u.year = Y;
      u.full = D + ' ' + MONTHS[M] + ' ' + Y;
      return u;
    },
    logo: function () { return monogram(false); }
  };

  var rules = [['Dino & Suruts', '{groom} & {bride}']];
  // with both names the nicknames become the first names, so the line before them is changed to fit
  if (both) rules.push(['The world knows us by our names, but our hearts know each other as', 'Two hearts, one forever:']);

  window.WL_CONFIG = {
    wedding: '2026-12-13',          // the wedding (Sunday); the engagement & reception is the day before
    groom: ['J Sachin Pranav', 'Sachin', 'Pranav'],
    bride: ['K G Aparna', 'Aparna'],
    title: ['{groom} & {bride} | Wedding Invitation', '{groom} & Aparna | Wedding Invitation',
      'Sachin & {bride} | Wedding Invitation'],
    dateAttrs: [],                  // every dateTime comes from a date the code already moves (WL_SITE.events)
    rules: rules
  };

  // the monogram pictures (seal, hero bar, families, RSVP card) and the tab icons show the new initials
  function pictures() {
    var W = window.WL;
    if (!W) return setTimeout(pictures, 20);
    var logo = monogram(false);
    if (!logo) return;
    var st = document.createElement('style');
    st.setAttribute('data-wedding-link', '');
    st.textContent = 'img[src$="logo.webp"]{object-position:-99999px 0!important;background:url("' + logo +
      '") center/contain no-repeat!important}' +
      // the closing heading on a computer draws logo.webp as a CSS background
      '.closing-finale .finale-heading:before{background-image:url("' + logo + '")!important}';
    (document.head || document.documentElement).appendChild(st);
    function icons() {
      var icon = monogram(true);
      [].forEach.call(document.querySelectorAll('link[rel="icon"],link[rel="apple-touch-icon"]'), function (l) {
        l.setAttribute('href', icon); l.removeAttribute('type');
      });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', icons); else icons();
  }
  pictures();
})();
