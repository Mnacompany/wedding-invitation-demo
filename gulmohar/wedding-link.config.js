/* sample (Gulmohar theme, Anaya & Vihaan) - what wedding-link.js changes. Copied into the site as
   wedding-link.config.js. Countdown and event times are in data-target / data-start / data-end, which
   wedding-link.js moves by itself; the calendar and RSVP words come from the site-data block (also changed). */
window.WL_CONFIG = {
  wedding: '2027-02-13',          // the pheras; Haldi/Sangeet the day before, reception the day after
  bride: ['Anaya'],
  groom: ['Vihaan'],
  title: '{bride} & {groom} — Wedding Invitation',
  rules: [
    ['Anaya Sharma', '{bride}'],
    ['Vihaan Mehta', '{groom}'],
    { find: 'A', to: '{b}', exact: true, sel: '.seal b' },
    { find: 'V', to: '{g}', exact: true, sel: '.seal b' },
    ['#AnayaWedsVihaan', '#{brideTag}Weds{groomTag}'],
    { find: 'Saturday', to: '{Day}', exact: true, sel: '.sd-day' },
    ['13 · 02 · 2027', '{DD} · {MM} · {YYYY}'],
    ['on Saturday, the thirteenth of February, two thousand twenty-seven',
      'on {Day}, the {Dwords} of {Month}, {YYYYwords}'],
    ['Friday, 12 February 2027', '{-1:Day}, {-1:D} {-1:Month} {-1:YYYY}'],
    ['Saturday, 13 February 2027', '{Day}, {D} {Month} {YYYY}'],
    ['Sunday, 14 February 2027', '{1:Day}, {1:D} {1:Month} {1:YYYY}'],
    ['This February', 'This {Month}'],
    { find: 'from 11 to 15 February', to: 'from {-2:D} to {2:D} {2:Month}',
      cross: 'from {-2:D} {-2:Month} to {2:D} {2:Month}' },
    ['15 January 2027', '{-29:D} {-29:Month} {-29:YYYY}']
  ]
};
