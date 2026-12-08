/* Rameswaram (Riwaaz theme demo, Rohit & Srushti) - what wedding-link.js changes.
   Copied into the site as wedding-link.config.js. The event list and the calendar file come from wedding.js,
   whose dates are moved with WL.d (see tools\sites.json). */
window.WL_CONFIG = {
  wedding: '2026-12-11',          // the wedding vows; Haldi and Sangeet are the day before
  groom: ['Rohit'],
  bride: ['Srushti'],
  title: '{groom} & {bride} — Where Forever Begins',
  rules: [
    { find: '10 — 11 December 2026', to: '{-1:D} — {D} {Month} {YYYY}',
      cross: '{-1:D} {-1:Month} — {D} {Month} {YYYY}' },
    ['10 Dec', '{-1:D} {-1:Mon}'],
    ['11 Dec', '{D} {Mon}'],
    ['20 November 2026', '{-21:D} {-21:Month} {-21:YYYY}']
  ]
};
