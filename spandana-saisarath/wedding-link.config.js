/* Spandana & Sai Sarath (Lovable + TanStack, Denver) - what wedding-link.js changes. Copied into the site as
   wedding-link.config.js. Code changes are in tools\sites.json: neutral head titles, the countdown follows the link,
   and the RSVP never sends anything (the original writes to the couple's real Supabase list). */
(function () {
  var D = ['Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'], strip = [];
  // the week strip under "July 06": 3 days before and after the wedding (weekday row and number row)
  for (var k = -3; k <= 3; k++) {
    strip.push({ find: D[k + 3], to: '{' + k + ':Dy}', exact: true, sel: '.grid-cols-7' });
    strip.push({ find: String(6 + k), to: '{' + k + ':D}', exact: true, sel: '.grid-cols-7' });
  }
  window.WL_CONFIG = {
    wedding: '2026-07-06',          // the wedding (Monday); Mehendi 2 days before, Haldi + Pellikuturu 1, Vratam after
    hydrate: true,                  // pre-rendered React page: change each text only after React took it over
    groom: ['Sai Sarath'],
    bride: ['Spandana'],
    title: '{bride} & {groom} Wedding Invite',
    rules: [
      ['Monday, 6th July 2026', '{Day}, {Do} {Month} {YYYY}'],
      ['Saturday, July 4th', '{-2:Day}, {-2:Month} {-2:Do}'],
      ['Sunday, July 5th', '{-1:Day}, {-1:Month} {-1:Do}'],
      ['Monday, July 6th', '{Day}, {Month} {Do}'],
      ['Tuesday, July 7th', '{1:Day}, {1:Month} {1:Do}'],
      ['· 2026', '· {YYYY}'],
      { find: 'July', to: '{Month}', exact: true, sel: 'h2.leading-none' },
      { find: '06', to: '{DD}', exact: true, sel: 'span.leading-none' }
    ].concat(strip)
  };

  // The intro video writes "Spandana and Sai Sarath · THE BEGINNING OF FOREVER" into the sky from about 4.6 s. With a
  // name in the link it stops at 4.35 s (sky, palm and temple, before the writing starts) and the new names are shown
  // over it in the site's own script font. Added after React has taken the page over, outside React's elements.
  function intro() {
    var W = window.WL;
    if (!W) return setTimeout(intro, 100);
    if (!W.groom && !W.bride) return;
    var v = document.querySelector('video[src$="intro.mp4"]');
    if (!v || !Object.keys(v).some(function (x) { return x.indexOf('__reactFiber$') === 0; })) return setTimeout(intro, 150);
    var STOP = 4.35, box = document.createElement('div'), shown = false;
    box.setAttribute('data-wedding-link', '');
    box.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100vh;display:flex;flex-direction:column;' +
      'align-items:center;padding-top:15vh;box-sizing:border-box;pointer-events:none;z-index:5;opacity:0;' +
      'transition:opacity 1.4s ease;text-align:center';
    var line = function (t, css) { var e = document.createElement('div'); e.textContent = t; e.style.cssText = css; box.appendChild(e); };
    var script = "font-family:'Bickham Script Pro',cursive;color:#7a1f3d;line-height:1.1;font-size:clamp(46px,13vw,84px)";
    line(W.bride || 'Spandana', script);
    line('and', script + ';font-size:clamp(30px,8vw,52px)');
    line(W.groom || 'Sai Sarath', script);
    line('THE BEGINNING OF FOREVER', "font-family:'Cormorant Garamond',Georgia,serif;color:#3b2a1d;letter-spacing:.08em;" +
      'margin-top:14px;font-size:clamp(13px,3.6vw,22px)');
    document.body.appendChild(box);
    v.loop = false;
    function stop() { if (shown) return; v.pause(); if (v.currentTime > STOP + 0.3) v.currentTime = STOP; shown = true; box.style.opacity = '1'; }
    if (v.requestVideoFrameCallback) {
      var cb = function (now, meta) { if (meta.mediaTime >= STOP) stop(); else if (!shown) v.requestVideoFrameCallback(cb); };
      v.requestVideoFrameCallback(cb);
    }
    v.addEventListener('timeupdate', function () { if (v.currentTime >= STOP) stop(); });
    if (v.currentTime >= STOP) stop();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', intro); else intro();
})();
