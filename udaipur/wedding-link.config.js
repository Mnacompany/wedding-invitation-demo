/* Udaipur (Aarav & Ishani) - what wedding-link.js changes. Copied into the site as wedding-link.config.js. */
window.WL_CONFIG = {
  wedding: '2027-02-09',          // big date on the page and the calendar button
  hydrate: true,                  // Lovable + TanStack: the page arrives pre-rendered and React takes it over
  groom: ['Aarav'],
  bride: ['Ishani'],
  title: '{groom} & {bride} · A Royal Udaipur Wedding',
  rules: [
    // full names under the portraits: the template surname goes, the name from the link stays as typed
    ['Rajkumari Ishani Sharma', 'Rajkumari {bride}'],
    ['Rajkumar Aarav Mehta', 'Rajkumar {groom}'],
    ['Ishani Sharma, the bride', '{bride}, the bride'],
    ['Aarav Mehta, the groom', '{groom}, the groom'],
    // big date: day / month / year are three separate lines
    { find: '09', to: '{DD}', exact: true, sel: '.font-lobster.leading-none' },
    { find: 'FEBRUARY', to: '{MONTH}', exact: true, sel: '.font-playfair' },
    { find: '2027', to: '{YYYY}', exact: true, sel: '.font-lobster' },
    // RSVP deadline (25 days before the wedding) and the footer line
    ['15 January 2026', '{-25:D} {-25:Month} {-25:YYYY}'],
    ['UDAIPUR · FEBRUARY 2026', 'UDAIPUR · {MONTH} {YYYY}']
  ]
};
