/* Vidisha & Vijay (watercolour Varanasi, Creative Concepts) - what wedding-link.js changes. Copied into the site as
   wedding-link.config.js. Code changes are in tools\sites.json: the countdown, the Google Calendar link and the .ics
   file follow the link, the door video (it shows the painted "V&V" monogram) is skipped when names are given, and the
   forms never send anything (the original writes to the couple's real Google Sheet). */
(function () {
  // The monogram picture ("V&V" in a wreath, "VIDISHA and VIJAY" under it) on the entrance, header and menu is
  // covered by the new initials and names in the same maroon (the picture itself is moved out of its box).
  var svg = "%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%201536%201024'%3E" +
    "%3Cg%20fill='%237b1f2b'%20font-family='Georgia,Times%20New%20Roman,serif'%20text-anchor='middle'%3E" +
    "%3Ctext%20x='590'%20y='640'%20font-size='470'%20font-style='italic'%3E{b}%3C/text%3E" +
    "%3Ctext%20x='768'%20y='600'%20font-size='200'%20font-style='italic'%3E%26amp;%3C/text%3E" +
    "%3Ctext%20x='946'%20y='640'%20font-size='470'%20font-style='italic'%3E{g}%3C/text%3E" +
    "%3Ctext%20x='768'%20y='890'%20font-size='86'%20letter-spacing='10'%3E{BRIDE}%20" +
    "%3Ctspan%20font-style='italic'%20font-size='70'%20letter-spacing='0'%3Eand%3C/tspan%3E%20{GROOM}%3C/text%3E" +
    "%3C/g%3E%3Cpath%20d='M520%20745h496'%20stroke='%237b1f2b'%20stroke-width='3'/%3E%3C/svg%3E";
  window.WL_CONFIG = {
    wedding: '2027-01-31',          // the wedding (Sunday); Tilak 4 days before, Haldi 2, Mehendi and Sangeet 1
    groom: ['Vijay Rai', 'Vijay'],
    bride: ['Vidisha Rai', 'Vidisha'],
    title: '{bride} & {groom} · शुभ विवाह',
    css: ['img.couple-logo{object-position:-99999px 0!important;' +
      'background:url("data:image/svg+xml,' + svg + '") center/contain no-repeat!important}'],
    rules: [
      { find: 'SUNDAY', to: '{DAY}', exact: true, sel: '.date-reveal' },
      { find: '31st January', to: '{Do} {Month}', exact: true, sel: '.date-reveal' },
      { find: '2027', to: '{YYYY}', exact: true, sel: '.date-reveal' },
      ['Sunday, 31st January 2027', '{Day}, {Do} {Month} {YYYY}'],
      ['Wednesday, 27 January 2027', '{-4:Day}, {-4:D} {-4:Month} {-4:YYYY}'],
      ['27 JANUARY 2027', '{-4:D} {-4:MONTH} {-4:YYYY}'],
      ['Friday, 29 January 2027', '{-2:Day}, {-2:D} {-2:Month} {-2:YYYY}'],
      ['29 JANUARY 2027', '{-2:D} {-2:MONTH} {-2:YYYY}'],
      ['Saturday, 30 January 2027', '{-1:Day}, {-1:D} {-1:Month} {-1:YYYY}'],
      ['30 JANUARY 2027', '{-1:D} {-1:MONTH} {-1:YYYY}'],
      ['Sunday, 31 January 2027', '{Day}, {D} {Month} {YYYY}'],
      ['31 JANUARY 2027', '{D} {MONTH} {YYYY}']
    ]
  };
})();
