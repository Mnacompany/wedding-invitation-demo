/* Suraj & Libina - what wedding-link.js changes. Copied into the site as wedding-link.config.js. */
window.WL_CONFIG = {
  wedding: '2027-01-09',          // scratch card, wedding card and countdown
  hydrate: true,                  // Lovable + TanStack: the page arrives pre-rendered and React takes it over
  groom: ['Suraj'],
  bride: ['Libina'],
  title: '{groom} & {bride} — Our Forever Begins Together',
  // The two monogram pictures have "S | L" painted in: a mask cuts the letters out (ring and laurels stay)
  // and the initials from the link are written in their place.
  css: [
    'img[src*="monogram"]{-webkit-mask-image:linear-gradient(to right,#000 28%,transparent 28%,transparent 72.5%,#000 72.5%),' +
      'linear-gradient(to bottom,#000 33%,transparent 33%,transparent 69%,#000 69%);' +
      'mask-image:linear-gradient(to right,#000 28%,transparent 28%,transparent 72.5%,#000 72.5%),' +
      'linear-gradient(to bottom,#000 33%,transparent 33%,transparent 69%,#000 69%)}' +
    'div:has(>img[src*="monogram"]){position:relative}' +
    'div:has(>img[src*="monogram"])::after{content:"{g}\\2009\\2009|\\2009\\2009{b}";position:absolute;left:0;right:0;' +
      'top:51%;transform:translateY(-50%);text-align:center;font-family:"Cormorant Garamond",Cormorant,Georgia,serif;' +
      'font-weight:500;color:#1a2c5b;line-height:1;white-space:nowrap;pointer-events:none}' +
    'div:has(>img.h-28[src*="monogram"])::after{font-size:31px}' +
    'div:has(>img.h-20[src*="monogram"])::after{font-size:22px}'
  ],
  rules: [
    ['9th January 2027', '{Do} {Month} {YYYY}'],
    ['9TH JANUARY, 2027', '{DO} {MONTH}, {YYYY}'],
    { find: 'S | L', to: '{g} | {b}', exact: true }
  ]
};
