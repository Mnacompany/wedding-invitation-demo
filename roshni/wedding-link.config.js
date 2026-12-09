/* Roshni (sample-roshni, our own design) - link version. Template couple Diya (bride) & Kabir (groom),
   wedding Sunday 5 December 2027 (Haldi and Mehendi & Sangeet the day before).
   Changes, in English and in Hindi (the page's own language switch keeps working):
   - the names everywhere (opening, hero, invitation card, bride & groom, footer, photo description,
     #hashtag, tab title, calendar file name); in Hindi the link's names are shown as typed (Latin
     letters) - a name cannot be turned into Devanagari reliably;
   - the surnames after the couple's names (Malhotra, Bansal) are hidden for a name that is given;
     the parents' lines stay;
   - every date: hero day and date, the invitation sentence, the year in "our story" for the wedding
     ("2027 · Rishikesh"), the 3 event cards (day, month, weekday), countdown, calendar buttons and
     .ics files (their times come from the moved data-start / data-end), guest rooms (2 days before to
     1 day after), "Kindly reply by" (30 days before); the "December nights are cold" line becomes a
     neutral line when the new date is not in December.
   - the lower-case word "diya" (the lamp: "Light the diya") is left alone on purpose.
   Not changed: parents, venue, times, the earlier story years (2021 Delhi, 2024 Kasol), photos (no
   names painted in), the WhatsApp numbers in the settings block.
   The page's own demo mode (?demo=1&b=&g=) and guest names (?to=) keep working.
   Without values in the link nothing is changed. */
(function () {
  // the link's date, read the same way as wedding-link.js does (only needed for the Hindi dates)
  function param(names) {
    try { var q = new URLSearchParams(location.search); for (var i = 0; i < names.length; i++) { var v = q.get(names[i]); if (v) return v; } } catch (e) { }
    return '';
  }
  function parseDay(s) {
    s = String(s || '');
    var m = /^\s*(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/.exec(s), y, mo, d;
    if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; } else {
      m = /^\s*(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})\s*$/.exec(s);
      if (!m) return null;
      d = +m[1]; mo = +m[2]; y = +m[3];
    }
    var t = Date.UTC(y, mo - 1, d), x = new Date(t);
    if (y < 1900 || x.getUTCFullYear() !== y || x.getUTCMonth() !== mo - 1 || x.getUTCDate() !== d) return null;
    return t;
  }
  var HDAYS = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
  var HMONTHS = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
  var HMON = ['जन.', 'फ़र.', 'मार्च', 'अप्रै.', 'मई', 'जून', 'जुला.', 'अग.', 'सितं.', 'अक्टू.', 'नवं.', 'दिसं.'];

  var rules = [
    // names (English): whole words with a capital only, so the lamp word "diya" stays
    ['Diya', '{bride}'], ['Kabir', '{groom}'],
    ['#DiyaWedsKabir', '#{brideTag}Weds{groomTag}'], ['#DiyaWedsKabir', '#{brideTag}WedsKabir'], ['#DiyaWedsKabir', '#DiyaWeds{groomTag}'],
    ['diya-kabir', '{brideSlug}-{groomSlug}'], ['diya-kabir', '{brideSlug}-kabir'], ['diya-kabir', 'diya-{groomSlug}'],
    // names (Hindi): the name spans, the photo description and the tab title the page builds
    { find: 'दिया', to: '{bride}', exact: true, sel: '[data-name="bride"]' },
    { find: 'कबीर', to: '{groom}', exact: true, sel: '[data-name="groom"]' },
    { find: 'दिया और कबीर', to: '{bride} और {groom}', exact: true },
    { find: 'दिया और कबीर', to: '{bride} और कबीर', exact: true },
    { find: 'दिया और कबीर', to: 'दिया और {groom}', exact: true },
    // dates (English)
    { find: 'Sunday', to: '{Day}', exact: true, sel: '.hero-date' },
    { find: '05 · 12 · 2027', to: '{DD} · {MM} · {YYYY}', exact: true, sel: '.hero-date' },
    { find: 'on Sunday, the fifth of December, 2027, at seven in the evening', to: 'on {Day}, the {Dwords} of {Month}, {YYYY}, at seven in the evening', exact: true },
    { find: '2027 · Rishikesh', to: '{YYYY} · Rishikesh', exact: true },
    { find: '04', to: '{-1:DD}', exact: true, sel: '.ev-day' },
    { find: '05', to: '{DD}', exact: true, sel: '.ev-day' },
    { find: 'Dec', to: '{-1:Mon}', exact: true, sel: '.event:nth-child(-n+2) .ev-mon' },
    { find: 'Dec', to: '{Mon}', exact: true, sel: '.event:nth-child(3) .ev-mon' },
    { find: 'Saturday · 11:00 AM IST', to: '{-1:Day} · 11:00 AM IST', exact: true },
    { find: 'Saturday · 6:30 PM IST', to: '{-1:Day} · 6:30 PM IST', exact: true },
    { find: 'Sunday · 7:00 PM IST', to: '{Day} · 7:00 PM IST', exact: true },
    { find: 'Rooms for guests: 3–6 December, at the venue', to: 'Rooms for guests: {-2:D}–{1:D} {1:Month}, at the venue', cross: 'Rooms for guests: {-2:D} {-2:Month} – {1:D} {1:Month}, at the venue', exact: true },
    { find: 'Kindly reply by 5 November 2027', to: 'Kindly reply by {-30:D} {-30:Month} {-30:YYYY}', exact: true }
  ];

  // dates (Hindi): worked out here, because the date tokens are English
  var day = parseDay(param(['date', 'd'])), base = Date.UTC(2027, 11, 5);
  if (day !== null && day !== base) {
    var at = function (off) { return new Date(day + off * 864e5); };
    var D = function (off) { return at(off).getUTCDate(); };
    var Y = function (off) { return at(off).getUTCFullYear(); };
    var HD = function (off) { return HDAYS[at(off).getUTCDay()]; };
    var HM = function (off) { return HMONTHS[at(off).getUTCMonth()]; };
    var HA = function (off) { return HMON[at(off).getUTCMonth()]; };
    var sameMonth = at(-2).getUTCMonth() === at(1).getUTCMonth();
    rules.push(
      { find: 'रविवार', to: HD(0), exact: true, sel: '.hero-date' },
      { find: 'रविवार, 5 दिसंबर 2027, शाम 7 बजे', to: HD(0) + ', ' + D(0) + ' ' + HM(0) + ' ' + Y(0) + ', शाम 7 बजे', exact: true },
      { find: '2027 · ऋषिकेश', to: Y(0) + ' · ऋषिकेश', exact: true },
      { find: 'दिसं.', to: HA(-1), exact: true, sel: '.event:nth-child(-n+2) .ev-mon' },
      { find: 'दिसं.', to: HA(0), exact: true, sel: '.event:nth-child(3) .ev-mon' },
      { find: 'शनिवार · सुबह 11:00 बजे (IST)', to: HD(-1) + ' · सुबह 11:00 बजे (IST)', exact: true },
      { find: 'शनिवार · शाम 6:30 बजे (IST)', to: HD(-1) + ' · शाम 6:30 बजे (IST)', exact: true },
      { find: 'रविवार · शाम 7:00 बजे (IST)', to: HD(0) + ' · शाम 7:00 बजे (IST)', exact: true },
      { find: 'मेहमानों के लिए कमरे: 3–6 दिसंबर, आयोजन स्थल पर', exact: true,
        to: 'मेहमानों के लिए कमरे: ' + (sameMonth ? D(-2) + '–' + D(1) + ' ' + HM(1) : D(-2) + ' ' + HM(-2) + ' – ' + D(1) + ' ' + HM(1)) + ', आयोजन स्थल पर' },
      { find: 'कृपया 5 नवंबर 2027 तक उत्तर दें', to: 'कृपया ' + D(-30) + ' ' + HM(-30) + ' ' + Y(-30) + ' तक उत्तर दें', exact: true }
    );
    var mo = at(0).getUTCMonth(), EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var en = null, hi = null;
    if (mo === 0) { en = 'January nights are cold (about 8 °C) — bring a warm shawl'; hi = 'जनवरी की रातें ठंडी होती हैं (लगभग 8 °C) — गरम शॉल साथ लाएँ'; }
    else if (mo === 1 || mo === 10) { en = EN[mo] + ' nights can be cold — bring a warm shawl'; hi = HMONTHS[mo] + ' की रातें ठंडी हो सकती हैं — गरम शॉल साथ लाएँ'; }
    else if (mo !== 11) { en = 'Evenings by the Ganga can be breezy — a light shawl may help'; hi = 'गंगा किनारे शाम को हवा चल सकती है — हल्की शॉल साथ रखें'; }
    if (en) rules.push(
      { find: 'December nights are cold (about 8 °C) — bring a warm shawl', to: en, exact: true },
      { find: 'दिसंबर की रातें ठंडी होती हैं (लगभग 8 °C) — गरम शॉल साथ लाएँ', to: hi, exact: true }
    );
  }

  window.WL_CONFIG = {
    wedding: '2027-12-05',
    rules: rules,
    // data-hi / data-hi-alt hold the Hindi texts the page switches to: changed up front, like the English ones
    attrs: ['alt', 'aria-label', 'title', 'placeholder', 'download', 'data-title', 'data-copy', 'data-label', 'data-hi', 'data-hi-alt'],
    // a given name loses the template's surname (Diya Malhotra -> Priya); the parents' lines stay
    css: [
      '.person-name:not([data-wl="{bride}"]) [data-name="bride"] ~ [data-surname]{display:none!important}',
      '.person-name:not([data-wl="{groom}"]) [data-name="groom"] ~ [data-surname]{display:none!important}'
    ]
  };
})();
