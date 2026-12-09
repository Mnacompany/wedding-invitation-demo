/* Praveen & Varsha (golden temple and palace, two days) - what wedding-link.js changes. Copied into the site as
   wedding-link.config.js.
   Follows the link: the names everywhere (doors, hero names drawn letter by letter, families, save the date, gallery
   heading, thank-you, photo descriptions, calendar title), the "PV" monogram on the doors and the tab icon (drawn
   again with the new initials), every date (door date 20.12.2026, countdown, both day cards with weekday, day, month
   and year, save-the-date tiles, thank-you dates, Google Calendar entry; day 1 stays the day before the wedding)
   and the tab title. With names in the link, gallery photo 1 (a neon sign "Varsha ♥ Praveen" behind the couple) is
   left out of the gallery, so it shows 12 photos instead of 13.
   Code changes are in tools\sites\praveen-varsha.json: the bundle's data block and gallery list pass through
   WL_SITE below; neutral head texts for link previews.
   Not changed: parents' names, venue, times, the couple's photos, the share picture (thumbnail.jpg, "PV" on the
   doors; only link previews use it) and the RSVP list (/admin, switched off in the public copy). */
(function () {
  function initial(s) { return (Array.from ? Array.from(s) : s.split(''))[0].toUpperCase(); }

  // The "PV" monogram: gold serif letters in a thin oval ring with jasmine sprigs (top right, bottom left), drawn on a
  // canvas (PNG, nothing from outside). cream = the cream square of the tab icon.
  var made = {};
  function monogram(cream) {
    var W = window.WL;
    if (!W || !(W.groom || W.bride)) return '';
    var key = cream ? 'icon' : 'logo';
    if (made[key]) return made[key];
    var g = initial(W.groom || 'Praveen'), b = initial(W.bride || 'Varsha');
    var c = document.createElement('canvas'), x;
    c.width = c.height = 640;
    x = c.getContext('2d');
    if (cream) { x.fillStyle = '#fbf5e8'; x.fillRect(0, 0, 640, 640); }
    var gold = x.createLinearGradient(0, 160, 0, 520);
    gold.addColorStop(0, '#e9d391'); gold.addColorStop(0.5, '#c9a75a'); gold.addColorStop(1, '#a9853c');
    x.strokeStyle = '#c8a95e'; x.lineWidth = cream ? 6 : 3;
    x.beginPath(); x.ellipse(316, 322, 238, 262, 0, 0, 2 * Math.PI); x.stroke();
    function sprig(px, py, turn) {
      x.save(); x.translate(px, py); x.rotate(turn);
      x.strokeStyle = '#8f8a4c'; x.lineWidth = 2.5;
      x.beginPath(); x.moveTo(-60, 30); x.quadraticCurveTo(-10, 10, 40, -30); x.stroke();
      x.fillStyle = '#7f8a45';
      [[-40, 26, 0.6], [10, 2, -0.5], [-18, 8, 2.4]].forEach(function (l) {
        x.save(); x.translate(l[0], l[1]); x.rotate(l[2]); x.beginPath(); x.ellipse(0, 0, 16, 6, 0, 0, 2 * Math.PI);
        x.fill(); x.restore();
      });
      [[0, -18, 1], [38, -34, 0.8], [-28, -4, 0.65]].forEach(function (f) {
        x.save(); x.translate(f[0], f[1]); x.scale(f[2], f[2]);
        x.fillStyle = '#fffaf0'; x.strokeStyle = '#e2d6bd'; x.lineWidth = 1.5;
        for (var k = 0; k < 5; k++) {
          x.save(); x.rotate(k * 2 * Math.PI / 5); x.beginPath(); x.ellipse(0, -11, 7, 11, 0, 0, 2 * Math.PI);
          x.fill(); x.stroke(); x.restore();
        }
        x.fillStyle = '#e6c35a'; x.beginPath(); x.arc(0, 0, 4, 0, 2 * Math.PI); x.fill();
        x.restore();
      });
      x.restore();
    }
    sprig(482, 140, 0);
    sprig(150, 492, Math.PI);
    x.fillStyle = gold; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.shadowColor = 'rgba(90,60,10,.35)'; x.shadowBlur = 4; x.shadowOffsetY = 2;
    x.font = '400 300px Georgia, "Times New Roman", serif';
    x.fillText(g, 252, 388, 230);
    x.fillText(b, 372, 506, 230);
    try { made[key] = c.toDataURL('image/png'); } catch (e) { made[key] = ''; }
    return made[key];
  }

  window.WL_SITE = {
    // vt = the bundle's data block: names, countdown and the two days; weekdays, months and the calendar are worked
    // out from these dates by the page itself
    data: function (v) {
      var W = window.WL;
      if (!W) return v;
      if (W.groom) { v.couple.groom = v.couple.groomShort = W.groom; v.families[0].child = 'Mr. ' + W.groom; }
      if (W.bride) { v.couple.bride = v.couple.brideShort = W.bride; v.families[1].child = 'Miss ' + W.bride; }
      if (W.shift) {
        v.countdownAt = W.d(v.countdownAt);
        v.days.forEach(function (d) { d.date = W.d(d.date); });
      }
      return v;
    },
    // te = the gallery: photo 1 has the template names on a neon sign, so it is left out when names are given
    gallery: function (list) {
      var W = window.WL;
      if (W && (W.groom || W.bride) && list.length > 1 && /\/01\.webp$/.test(list[0].src)) list.shift();
      return list;
    }
  };

  window.WL_CONFIG = {
    wedding: '2026-12-20',          // the wedding day (Sunday); day 1 (pre-wedding celebrations) is the day before
    groom: ['Praveen'],
    bride: ['Varsha'],
    title: ['{groom} & {bride} · A Wedding Invitation', '{groom} & Varsha · A Wedding Invitation',
      'Praveen & {bride} · A Wedding Invitation'],
    dateAttrs: []                   // every dateTime comes from a date the code already moves (WL_SITE.data)
  };

  // the monogram on the doors and the tab icon show the new initials
  function pictures() {
    var W = window.WL;
    if (!W) return setTimeout(pictures, 20);
    var logo = monogram(false);
    if (!logo) return;
    var st = document.createElement('style');
    st.setAttribute('data-wedding-link', '');
    st.textContent = 'img[src$="pv-wedding-logo-v2.webp"]{object-position:-99999px 0!important;background:url("' +
      logo + '") center/contain no-repeat!important}';
    (document.head || document.documentElement).appendChild(st);
    function icon() {
      var l = document.querySelector('link[rel="icon"]');
      if (l) { l.setAttribute('href', monogram(true)); l.removeAttribute('type'); }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', icon); else icon();
  }
  pictures();
})();
