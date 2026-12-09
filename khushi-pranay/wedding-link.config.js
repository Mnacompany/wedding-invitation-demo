/* Khushi & Pranay (Lovable + Vite + React Router, Veerdency resort) - what wedding-link.js changes. Copied into the site
   as wedding-link.config.js.
   Follows the link: the names (hero, footer, picture descriptions, tab title), the hashtag, the "PK" monogram on the
   envelope seal (covered by the new initials, see below) and the site icon, the scratch-card dates "26th & 27th June
   2026", the footer date, the weekday and date of all 5 event cards (day 1 = the day before the wedding) and the
   countdown (code change in tools\sites\khushi-pranay.json).
   Stays the template's: the blessings, hosts, grandparents, parents and the families card (names of relatives), times,
   the venue and map. The page draws its text in the browser (no pre-rendered HTML), so no hydrate step is needed. */
(function () {
  // The seal picture (logo1, a round illustration) has the letters "PK" (groom, bride) painted in its centre: with
  // both names a soft white patch covers them and the new initials are drawn in the same slate blue; the rest of the
  // illustration stays (the picture is drawn as the lower background layer, the img itself is moved out of its box).
  var ink = "%3ClinearGradient%20id='i'%20x1='0'%20y1='0'%20x2='0'%20y2='1'%3E%3Cstop%20offset='0'%20stop-color='%237286ab'/%3E" +
    "%3Cstop%20offset='1'%20stop-color='%233f5077'/%3E%3C/linearGradient%3E";
  var mono = function (box, patch) {
    return "%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='" + box + "'%3E%3Cdefs%3E" + ink +
      "%3CradialGradient%20id='w'%3E%3Cstop%20offset='.8'%20stop-color='%23fff'/%3E%3Cstop%20offset='1'%20stop-color='%23fff'%20stop-opacity='0'/%3E%3C/radialGradient%3E" +
      "%3C/defs%3E" + patch +
      "%3Cg%20fill='url(%23i)'%20font-family='Cormorant%20Garamond,Georgia,Times%20New%20Roman,serif'%20text-anchor='middle'%3E" +
      "%3Ctext%20x='625'%20y='705'%20font-size='340'%3E{g}%3C/text%3E" +
      "%3Ctext%20x='805'%20y='745'%20font-size='300'%20font-style='italic'%3E{b}%3C/text%3E%3C/g%3E%3C/svg%3E";
  };
  var seal = mono('0%200%201440%201440', "%3Cellipse%20cx='712'%20cy='585'%20rx='290'%20ry='240'%20fill='url(%23w)'/%3E");
  var icon = mono('0%200%201440%201440', "%3Ccircle%20cx='720'%20cy='620'%20r='520'%20fill='%23fff'/%3E");
  window.WL_CONFIG = {
    wedding: '2026-06-27',          // Baarat Swagat & Varmala, Phera, Reception (Saturday); day 1 is the day before
    groom: ['Pranay'],
    bride: ['Khushi'],
    css: ['img[src*="logo1-CEx21hqH"]{object-position:-99999px 0!important;background:url("data:image/svg+xml,' + seal +
      '") center/contain no-repeat,url("./assets/logo1-CEx21hqH.png") center/contain no-repeat!important}'],
    rules: [
      // seal picture description and hashtag; the first rule whose names are all in the link is used
      ['K & P monogram', '{b} & {g} monogram'],
      ['K & P monogram', 'K & {g} monogram'],
      ['K & P monogram', '{b} & P monogram'],
      ['#KhushiWedsPranay', '#{brideTag}Weds{groomTag}'],
      ['#KhushiWedsPranay', '#KhushiWeds{groomTag}'],
      ['#KhushiWedsPranay', '#{brideTag}WedsPranay'],
      ['26th & 27th June 2026', '{-1:Do} & {Do} {Month} {YYYY}', '{-1:Do} {-1:Month} & {Do} {Month} {YYYY}'],
      ['27th June 2026', '{Do} {Month} {YYYY}'],
      // event cards: "Sat · June 27, 2026" = three texts (weekday, " · ", date)
      ['June 26, 2026', '{-1:Month} {-1:D}, {-1:YYYY}'],
      ['June 27, 2026', '{Month} {D}, {YYYY}'],
      { find: 'FRI', to: '{-1:DY}', exact: true, sel: '.font-serif-display' },
      { find: 'Fri', to: '{-1:Dy}', exact: true, sel: '.font-serif-display' },
      { find: 'Sat', to: '{Dy}', exact: true, sel: '.font-serif-display' }
    ]
  };

  // The site icon is the same "PK" picture: with both names it becomes the new initials on white.
  function setIcon() {
    var W = window.WL;
    if (!W || !W.groom || !W.bride) return;
    var link = document.querySelector('link[rel="icon"]');
    if (!link) return;
    var first = function (s) { return (Array.from(s)[0] || '').toUpperCase(); };
    var svg = icon.replace('{g}', encodeURIComponent(first(W.groom))).replace('{b}', encodeURIComponent(first(W.bride)));
    link.setAttribute('href', 'data:image/svg+xml,' + svg);
    link.setAttribute('type', 'image/svg+xml');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setIcon); else setIcon();
})();
