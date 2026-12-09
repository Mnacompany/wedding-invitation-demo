/* Rushikesh & Prajakta (Lovable + Vite + React Router, Phaltan) - what wedding-link.js changes. Copied into the site
   as wedding-link.config.js.
   Follows the link: the names everywhere (invitation, footer, picture description, tab title, the description the
   page writes), the seal initials "R & P", the hashtag, the scratch-card date and footer date, the weekday and date
   of all 5 event cards (Sangeet 2 days before, Gavdev the day before, Haldi / Sapthapadi / Varmala on the day), the
   countdown (code change in tools\sites\rushikesh-prajakta.json) and the tab title.
   Stays the template's: the parents' and families' names, times, venues and the map; the 5 caricatures and the
   site icon show the template couple's faces (no names or dates are painted into any picture). The page draws its
   text in the browser (no pre-rendered HTML), so no hydrate step is needed. */
window.WL_CONFIG = {
  wedding: '2026-07-19',          // Haldi, Sapthapadi and Varmala (Sunday); Sangeet 2 days before, Gavdev 1
  groom: ['Rushikesh'],
  bride: ['Prajakta'],
  rules: [
    // seal initials and hashtag; the first rule whose names are all in the link is used (one name only works too)
    { find: 'R & P', to: '{g} & {b}', exact: true },
    { find: 'R & P', to: '{g} & P', exact: true },
    { find: 'R & P', to: 'R & {b}', exact: true },
    ['#RUSHIKIPRAJU', '#{groomTag}Ki{brideTag}'],
    ['#RUSHIKIPRAJU', '#{groomTag}KiPRAJU'],
    ['#RUSHIKIPRAJU', '#RUSHIKi{brideTag}'],
    ['19th July 2026', '{Do} {Month} {YYYY}'],
    ['19 July 2026', '{D} {Month} {YYYY}'],                  // tab title and page description
    // event cards: "FRI · July 17, 2026" = three texts (weekday, " · ", date)
    ['July 17, 2026', '{-2:Month} {-2:D}, {-2:YYYY}'],
    ['July 18, 2026', '{-1:Month} {-1:D}, {-1:YYYY}'],
    ['July 19, 2026', '{Month} {D}, {YYYY}'],
    { find: 'FRI', to: '{-2:DY}', exact: true, sel: '.font-serif-display' },
    { find: 'SAT', to: '{-1:DY}', exact: true, sel: '.font-serif-display' },
    { find: 'SUN', to: '{DY}', exact: true, sel: '.font-serif-display' }
  ]
};
