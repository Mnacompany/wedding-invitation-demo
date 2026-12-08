/* Haripriti & Raghuveer (golden temple, Chennai) - what wedding-link.js changes. Copied into the site as
   wedding-link.config.js. Code changes are in tools\sites.json: the hero names (drawn letter by letter), the two day
   dates, the countdown, the journey month/year and the Google Calendar entry follow the link, and the RSVP never
   sends anything (it would write to the couple's real Supabase list). */
(function () {
  // The "HR" monogram picture (entrance doors, thank-you) is covered by the new initials, bride first like the
  // original, drawn in gold as an SVG background (the picture itself is moved out of its box).
  var svg = "%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20512%20512'%3E" +
    "%3Cdefs%3E%3ClinearGradient%20id='g'%20x1='0'%20y1='0'%20x2='0'%20y2='1'%3E" +
    "%3Cstop%20offset='0'%20stop-color='%23f6e2a6'/%3E%3Cstop%20offset='.55'%20stop-color='%23d6a84e'/%3E" +
    "%3Cstop%20offset='1'%20stop-color='%23a8752a'/%3E%3C/linearGradient%3E%3C/defs%3E" +
    "%3Cg%20fill='url(%23g)'%20font-family='Georgia,Times%20New%20Roman,serif'%20text-anchor='middle'%3E" +
    "%3Ctext%20x='210'%20y='330'%20font-size='290'%3E{b}%3C/text%3E" +
    "%3Ctext%20x='318'%20y='410'%20font-size='190'%20font-style='italic'%3E{g}%3C/text%3E%3C/g%3E" +
    "%3Cpath%20d='M256%2034l7%2022%2022%207-22%207-7%2022-7-22-22-7%2022-7z'%20fill='%23e8c477'/%3E" +
    "%3Cpath%20d='M256%20434l6%2018%2018%206-18%206-6%2018-6-18-18-6%2018-6z'%20fill='%23e8c477'/%3E%3C/svg%3E";
  window.WL_CONFIG = {
    wedding: '2026-12-13',          // the Muhurtham day (Sunday); day 1 is the day before
    groom: ['Raghuveer Rangan', 'Raghuveer', 'Raghu'],
    bride: ['Haripriti Krishnaa', 'Haripriti', 'Hari'],
    title: '{bride} & {groom} · A Wedding Invitation',
    dateAttrs: [],                  // every dateTime comes from a date the code already moves (sites.json)
    css: ['img[src$="hr-wedding-monogram-v2.webp"]{object-position:-99999px 0!important;' +
      'background:url("data:image/svg+xml,' + svg + '") center/contain no-repeat!important}'],
    rules: [
      ['#RaghuHariedUp', '#{groomTag}Weds{brideTag}'],
      ['HR wedding monogram', '{b}{g} wedding monogram'],
      ['13.12.2026', '{DD}.{MM}.{YYYY}'],
      ['Saturday 12 and Sunday 13 December 2026', '{-1:Day} {-1:D} and {Day} {D} {Month} {YYYY}',
        '{-1:Day} {-1:D} {-1:Month} and {Day} {D} {Month} {YYYY}'],
      ['12 and 13 December 2026', '{-1:D} and {D} {Month} {YYYY}', '{-1:D} {-1:Month} and {D} {Month} {YYYY}'],
      ['12–13 December 2026', '{-1:D}–{D} {Month} {YYYY}', '{-1:D} {-1:Month} – {D} {Month} {YYYY}'],
      ['12 & 13 December 2026', '{-1:D} & {D} {Month} {YYYY}', '{-1:D} {-1:Month} & {D} {Month} {YYYY}'],
      ['Saturday, 12 December 2026', '{-1:Day}, {-1:D} {-1:Month} {-1:YYYY}'],
      ['Sunday, 13 December 2026', '{Day}, {D} {Month} {YYYY}'],
      ['13 December 2026', '{D} {Month} {YYYY}'],
      ['December 2026 ·', '{Month} {YYYY} ·'],
      ['12 December', '{-1:D} {-1:Month}'],
      ['13 December', '{D} {Month}'],
      ['Saturday · Day one', '{-1:Day} · Day one'],
      ['Sunday · Day two', '{Day} · Day two'],
      ['Sunday venue:', '{Day} venue:'],
      { find: '12', to: '{-1:D}', exact: true, sel: '.garden-date-days' },
      { find: '13', to: '{D}', exact: true, sel: '.garden-date-days' },
      { find: 'Saturday', to: '{-1:Day}', exact: true, sel: '.garden-date-days' },
      { find: 'Sunday', to: '{Day}', exact: true, sel: '.garden-date-days' }
    ]
  };
})();
