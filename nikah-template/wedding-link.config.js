/* Nikah template (Ayaan & Hiba, Nikah and Walima) - what wedding-link.js changes. Copied into the site as
   wedding-link.config.js. Code changes are in tools\sites\nikah-template.json: the countdown counts down to the
   link's date at 11:30 (the template counted to 28 June 2026 while showing 18 May 2026; without a date it stays as
   it was), and the share tags og:url / og:image are taken out (the template's share picture prv.png names another
   couple, and the address was the template's own).
   Changed below: the couple's names (full names, shorter forms and the tab title), the three scratch circles (day,
   short month, year) and the two timeline dates (Nikah on the day, Walima the day after).
   Not changed: the parents' lines (S/o Mr. & Mrs. Zubair Khan ..., D/o Mr. & Mrs. Rahman ...), addresses, venues and
   times, the Arabic Bismillah, the "insha allah" picture; no picture or video has the names painted in. */
(function () {
  window.WL_CONFIG = {
    wedding: '2026-05-18',          // Day 1: the Nikah (Monday); Day 2: the Walima the day after
    groom: ['Ayaan Zubair Khan', 'Ayaan Zubair', 'Ayaan'],
    bride: ['Hiba Fathima Rahman', 'Hiba Fathima', 'Hiba'],
    title: ['{groom} & {bride} | Wedding Invitation', '{groom} & Hiba Fathima Rahman | Wedding Invitation',
      'Ayaan Zubair Khan & {bride} | Wedding Invitation'],
    rules: [
      { find: '18th', to: '{Do}', exact: true, sel: '.scratch-date' },
      { find: 'May', to: '{Mon}', exact: true, sel: '.scratch-date' },     // short: a circle holds about 5 letters
      { find: '2026', to: '{YYYY}', exact: true, sel: '.scratch-date' },
      ['Day 1 - 18th May 2026', 'Day 1 - {Do} {Month} {YYYY}'],
      ['Day 2 - 19th May 2026', 'Day 2 - {1:Do} {1:Month} {1:YYYY}']
    ]
  };
})();
