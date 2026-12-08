/* Ram Mandir (Framer theme demo, Akash & Drashti) - what wedding-link.js changes. Copied into the site as
   wedding-link.config.js. Framer pre-renders the page (in several screen-size versions) and React takes it over,
   so texts are changed only after React owns them. The countdown is moved by a change in shared-lib (sites.json):
   it counts to the link's date at 6 PM IST ("6 Pm Onwards" on the event card). */
window.WL_CONFIG = {
  wedding: '2026-08-29',          // the Shaadi card: Friday, 29th Aug 2026
  hydrate: true,
  groom: ['Akash'],
  bride: ['Drashti'],
  title: '{groom} weds {bride} | A Divine Wedding',
  rules: [
    ['29th Aug 2026', '{Do} {Mon} {YYYY}'],
    { find: 'Friday', to: '{Day}', exact: true },
    // the template's hashtag is not made of the names; with both names it becomes #<Groom>Weds<Bride>
    ['the hashtag - #abkan', 'the hashtag - #{groomTag}Weds{brideTag}']
  ]
};
