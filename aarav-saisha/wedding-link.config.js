/* Aarav & Saisha (watercolour, Ravaya Greater Noida) - what wedding-link.js changes. Copied into the site as
   wedding-link.config.js. The script's WEDDING.couple / start / end and the calendar details are changed in
   tools\sites.json so the countdown, Google Calendar link and WhatsApp RSVP message follow the link too. */
(function () {
  // The "AS" monogram is a CSS mask (img/monogram.png) on the seal, the letter, the hero, the RSVP card and the
  // footer; with both names the mask becomes the new initials (same gold, same sizes), drawn as an SVG.
  var t = function (x, y, tok) {
    return "%3Ctext%20x='" + x + "'%20y='" + y + "'%20text-anchor='middle'%20font-family='Georgia,Times%20New%20Roman,serif'" +
      "%20font-style='italic'%20font-size='320'%3E" + tok + "%3C/text%3E";
  };
  var svg = "%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20445%20560'%3E" + t(170, 330, '{g}') +
    t(280, 500, '{b}') + "%3C/svg%3E";
  var mask = 'url("data:image/svg+xml,' + svg + '")';
  window.WL_CONFIG = {
    wedding: '2026-12-15',          // the wedding (Tuesday); Mehendi the day before, reception two days after
    groom: ['Aarav'],
    bride: ['Saisha'],
    title: '{groom} & {bride} Wedding',
    // !important: this style is added before the page's own <style>, whose .mono rule would otherwise win
    css: ['.mono,.seal-mono{-webkit-mask-image:' + mask + '!important;mask-image:' + mask + '!important}'],
    rules: [
      ['15 · 12 · 2026', '{DD} · {MM} · {YYYY}'],
      { find: 'Tuesday', to: '{Day}', exact: true, sel: '.scratch-under .small' },
      ['15th December 2026', '{Do} {Month} {YYYY}'],
      ['Monday · 14th December 2026', '{-1:Day} · {-1:Do} {-1:Month} {-1:YYYY}'],
      ['Tuesday · 15th December 2026', '{Day} · {Do} {Month} {YYYY}'],
      ['Thursday · 17th December 2026', '{2:Day} · {2:Do} {2:Month} {2:YYYY}'],
      ['14 Dec', '{-1:D} {-1:Mon}'],
      ['15 Dec', '{D} {Mon}'],
      ['17 Dec', '{2:D} {2:Mon}'],
      { find: 'December', to: '{Month}', exact: true, sel: '.vc-date' },
      { find: '2026', to: '{YYYY}', exact: true, sel: '.vc-date' },
      { find: '15', to: '{D}', exact: true, sel: '.vc-date' },
      ['30th November 2026', '{-15:Do} {-15:Month} {-15:YYYY}'],
      ['#AaruKiSaish', '#{groomTag}Weds{brideTag}']
    ]
  };
})();
