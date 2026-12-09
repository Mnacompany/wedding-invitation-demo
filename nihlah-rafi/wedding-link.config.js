/* Nihlah & Mohamed Rafi (Nikkah and reception, Singapore) - what wedding-link.js changes. Copied into the site as
   wedding-link.config.js. Bride first, like the original.
   Follows the link: the names everywhere (opening, seal label, hero with the parents' lines, thank-you sign-off,
   portrait description, the 12-second loading note, search data), the "NR" monogram (countdown and thank-you:
   drawn again with the new initials, bride first), every date in all three layouts (opening, hero date tile with the
   Islamic date worked out again, phone event cards, computer event cards, the hidden event cards and background
   date, countdown date line), the countdown target, the Google Calendar entry (title and dates) and the tab title.
   Code changes are in tools\sites\nihlah-rafi.json: the countdown target and the calendar link ask wedding-link.js
   for the moved date / changed title; neutral head texts for link previews.
   Not changed: parents' names, venues, times, the illustrated couple portrait (no letters painted in it) and the
   Bismillah. Both events are on the wedding day, so every date is that day. Without values the page is unchanged. */
(function () {
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October',
    'November', 'December'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var HIJRI = ['Muharram', 'Safar', 'Rabi’ al-Awwal', 'Rabi’ al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah',
    'Rajab', 'Sha’ban', 'Ramadan', 'Shawwal', 'Dhul-Qa’dah', 'Dhul-Hijjah'];
  // the link's date, read the same way as wedding-link.js does (needed before it runs, for the Islamic date)
  function linkDay() {
    var s = '';
    try { var p = new URLSearchParams(location.search); s = p.get('date') || p.get('d') || ''; } catch (e) { return null; }
    var m = /^\s*(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/.exec(s), y, mo, d;
    if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; } else {
      m = /^\s*(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})\s*$/.exec(s);
      if (!m) return null;
      d = +m[1]; mo = +m[2]; y = +m[3];
    }
    var x = new Date(Date.UTC(y, mo - 1, d));
    if (y < 1900 || x.getUTCFullYear() !== y || x.getUTCMonth() !== mo - 1 || x.getUTCDate() !== d) return null;
    return x;
  }
  // "11 Rajab 1448 AH" for the link's date (Umm al-Qura calendar, the one that gives the template's own date);
  // a browser without Islamic calendars leaves the Islamic date out
  function hijri(x) {
    try {
      var f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric',
        timeZone: 'UTC' });
      if (!/islamic/.test(f.resolvedOptions().calendar)) return '';
      var o = {};
      f.formatToParts(x).forEach(function (p) { o[p.type] = p.value; });
      var y = parseInt(o.year, 10);
      return HIJRI[+o.month - 1] ? +o.day + ' ' + HIJRI[+o.month - 1] + ' ' + y + ' AH' : '';
    } catch (e) { return ''; }
  }
  var nd = linkDay(), H = nd ? hijri(nd) : '';
  // the date parts of every layout: opening, hero tile, phone cards, computer cards, hidden cards and background
  var DATES = '.invitation-opening-date,.floral-hero-calendar,.mobile-event-date,.celebration-mobile-bg,' +
    '.nikkah-desktop-date,.reception-desktop-date,.editorial-date';
  var rules = [
    ['Sunday, 20 December 2026, 11 Rajab 1448 AH', '{Day}, {D} {Month} {YYYY}' + (H ? ', ' + H : '')],
    ['Sunday · 2026', '{Day} · {YYYY}'],
    ['Sunday - 2026', '{Day} - {YYYY}'],
    ['December 2026', '{Month} {YYYY}'],
    ['20 · 12 · 2026', '{DD} · {MM} · {YYYY}'],
    ['2026-12-20T09:30:00+08:00', '{YYYY}-{MM}-{DD}T09:30:00+08:00'],   // search data (JSON-LD start)
    { find: '20', to: '{D}', exact: true, sel: DATES },
    { find: '12', to: '{MM}', exact: true, sel: '.celebration-mobile-bg' },
    { find: 'December', to: '{Month}', exact: true, sel: DATES },
    { find: 'Dec', to: '{Mon}', exact: true, sel: DATES },
    { find: 'Sunday', to: '{Day}', exact: true, sel: DATES },
    { find: 'Sun', to: '{Dy}', exact: true, sel: DATES },
    { find: '2026', to: '{YYYY}', exact: true, sel: DATES }
  ];
  // the Islamic date under the year in the hero tile (only with a date in the link; it has no {token} of its own)
  if (nd) rules.push({ find: '11 Rajab 1448 AH', to: H || ' ', exact: true, sel: '.floral-hero-calendar' });

  window.WL_CONFIG = {
    wedding: '2026-12-20',          // Nikkah and reception, both on Sunday
    bride: ['Nihlah'],
    groom: ['Mohamed Rafi', 'Rafi'],
    title: ['{bride} & {groom} | Wedding Invitation', '{bride} & Mohamed Rafi | Wedding Invitation',
      'Nihlah & {groom} | Wedding Invitation'],
    dateAttrs: [],
    rules: rules
  };

  // The "NR" monogram picture (countdown, thank-you) is covered by the new initials, bride first like the original:
  // two gold serif letters with an open ring, drawn on a canvas (PNG, nothing from outside).
  function initial(s) { return (Array.from ? Array.from(s) : s.split(''))[0].toUpperCase(); }
  function monogram() {
    var W = window.WL;
    if (!W) return setTimeout(monogram, 20);
    if (!W.groom && !W.bride) return;
    var b = initial(W.bride || 'Nihlah'), g = initial(W.groom || 'Rafi');
    var c = document.createElement('canvas'), x;
    c.width = c.height = 512;
    x = c.getContext('2d');
    x.fillStyle = x.strokeStyle = '#ecce86';
    x.lineCap = 'round';
    var rad = Math.PI / 180, cx = 240, cy = 268, r = 176;
    x.lineWidth = 9; x.beginPath(); x.arc(cx, cy, r, 112 * rad, 352 * rad); x.stroke();
    x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, r, 88 * rad, 112 * rad); x.stroke();
    x.beginPath(); x.arc(cx, cy, r, 352 * rad, 372 * rad); x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.font = '400 250px Georgia, "Times New Roman", serif';
    x.fillText(b, 205, 362, 190);
    x.fillText(g, 345, 362, 190);
    var png;
    try { png = c.toDataURL('image/png'); } catch (e) { return; }
    var st = document.createElement('style');
    st.setAttribute('data-wedding-link', '');
    st.textContent = 'img[src$="nr-intertwined-gold-v1.webp"]{object-position:-99999px 0!important;' +
      'background:url("' + png + '") center/contain no-repeat!important}';
    (document.head || document.documentElement).appendChild(st);
  }
  monogram();
})();
