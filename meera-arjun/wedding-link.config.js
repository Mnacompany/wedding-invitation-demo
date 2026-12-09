/* Meera & Arjun (a maker's sample invitation, Jaipur) - link version. Template: bride Meera, groom Arjun,
   Vivah Sunday 14 February 2027; Haldi and Mehndi 2 days before, Sangeet the day before, Baraat,
   Vivah and Reception on the day.
   Changes:
   - the names: hero, header monogram "M & A" (initials), the film's description, footer, tab title,
     the calendar file (.ics title), the WhatsApp reply text and the shared file name (patches);
   - every date: the scroll's date (weekday, day, month, year), the function cards and the schedule
     ("12 Feb" ...), the countdown and the calendar files (patches move the date the page computes
     from);
   - the Ganesh film has the couple's names and date painted in (in Devanagari): see the film part below.
   Not changed: the venue (a real Jaipur hotel, marked "sample"), times, the "Sample invitation" label,
   pictures (no names in them), the public copy's RSVP changes (patch strings left as they are).
   Without values in the link nothing is changed. */
(function () {
  window.WL_CONFIG = {
    wedding: '2027-02-14',
    title: ['{bride} & {groom} | A Jaipur wedding', '{bride} & Arjun | A Jaipur wedding', 'Meera & {groom} | A Jaipur wedding'],
    rules: [
      ['Meera', '{bride}'], ['Arjun', '{groom}'],
      ['Meera-Arjun-Wedding.html', '{brideTag}-{groomTag}-Wedding.html'],
      ['Meera-Arjun-Wedding.html', '{brideTag}-Arjun-Wedding.html'],
      ['Meera-Arjun-Wedding.html', 'Meera-{groomTag}-Wedding.html'],
      { find: 'M & A', to: '{b} & {g}', exact: true, sel: 'header' },
      { find: 'M & A', to: '{b} & A', exact: true, sel: 'header' },
      { find: 'M & A', to: 'M & {g}', exact: true, sel: 'header' },
      // dates
      ['14 February 2027', '{D} {Month} {YYYY}'],
      { find: 'Sunday', to: '{Day}', exact: true, sel: '#ink' },
      { find: '14', to: '{D}', exact: true, sel: '#ink' },
      { find: 'February 2027', to: '{Month} {YYYY}', exact: true, sel: '#ink' },
      ['12 Feb', '{-2:D} {-2:Mon}'], ['13 Feb', '{-1:D} {-1:Mon}'], ['14 Feb', '{D} {Mon}']
    ]
  };

  /* ---------- the Ganesh film ----------
     From about 2.95 s the film shows a scroll and then a card with "मीरा और अर्जुन · शुभ विवाह ·
     १४ फ़रवरी २०२७" painted in (to the end, 5.7 s). With names or a date in the link the film stops at
     2.8 s (Ganesh Ji receiving the glowing scroll, no writing yet) and a parchment card with the link's
     names, "शुभ विवाह" and the date (Hindi month, Devanagari digits) is laid over it, like the film's own
     ending; the page's petals still fall as when the film ends. */
  var STOP = 2.8;
  var HMONTHS = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
  function deva(n) { return String(n).replace(/\d/g, function (d) { return '०१२३४५६७८९'.charAt(+d); }); }

  function setup() {
    var W = window.WL, film = document.getElementById('film');
    if (!W || !W.active || !film) return;
    var stage = film.parentNode, done = false, card = null;
    var day = W.date ? new Date(W.date + 'T00:00:00Z') : new Date(Date.UTC(2027, 1, 14));
    var names = (W.bride || W.groom) ? (W.bride || 'Meera') + ' & ' + (W.groom || 'Arjun') : 'मीरा और अर्जुन';
    var when = deva(day.getUTCDate()) + ' ' + HMONTHS[day.getUTCMonth()] + ' ' + deva(day.getUTCFullYear());

    var css = document.createElement('style');
    css.textContent =
      '.wlFilmCard{position:absolute;z-index:3;pointer-events:none;overflow:hidden;border-radius:48% 48% 10px 10px;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity 1.1s ease}' +
      '.wlFilmCard.on{opacity:1}' +
      '.wlFilmCard::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 55%,rgba(255,214,120,.55),rgba(60,30,10,.35) 75%)}' +
      '.wlFilmCard .paper{position:relative;width:78%;padding:9% 6% 10%;box-sizing:border-box;text-align:center;color:#7a2a1c;' +
      'background:radial-gradient(circle at 40% 30%,#fff4d8,#f1dcaa 60%,#dcbd80);border:1px solid #c9a470;border-radius:6px;' +
      'box-shadow:0 10px 28px rgba(40,15,5,.45),inset 0 0 0 5px rgba(255,248,230,.5),inset 0 0 0 6px rgba(178,132,66,.55);' +
      'transform:rotate(-5deg) scale(.86) translateY(14%);transition:transform 1.2s cubic-bezier(.2,.8,.2,1)}' +
      '.wlFilmCard.on .paper{transform:rotate(-5deg) scale(1) translateY(0)}' +
      '.wlFilmCard .hi{font-family:"Nirmala UI","Noto Serif Devanagari","Noto Sans Devanagari","Mangal",serif}' +
      '.wlFilmCard .om{font-size:clamp(9px,2.6vmin,13px);color:#8a5a2e;letter-spacing:.04em}' +
      '.wlFilmCard .orn{font:clamp(14px,4vmin,22px)/1 Georgia,serif;color:#a8743e;margin:.35em 0 .25em}' +
      '.wlFilmCard .nm{font:italic clamp(17px,5.4vmin,30px)/1.15 Georgia,"Times New Roman",serif;overflow-wrap:anywhere}' +
      '.wlFilmCard .sv{font-weight:700;font-size:clamp(24px,8vmin,44px);line-height:1.3;margin:.12em 0 .1em;color:#8b2316}' +
      '.wlFilmCard .dt{font-size:clamp(12px,3.4vmin,18px);color:#6b3a22}';
    document.head.appendChild(css);

    function place() {
      if (!card) return;
      card.style.left = film.offsetLeft + 'px'; card.style.top = film.offsetTop + 'px';
      card.style.width = film.offsetWidth + 'px'; card.style.height = film.offsetHeight + 'px';
    }
    function show() {
      card = document.createElement('div');
      card.className = 'wlFilmCard'; card.setAttribute('aria-hidden', 'true');
      card.innerHTML = '<div class="paper"><div class="om hi">॥ श्री गणेशाय नमः ॥</div><div class="orn">❦</div>' +
        '<div class="nm"></div><div class="sv hi">शुभ विवाह</div><div class="dt hi"></div></div>';
      card.querySelector('.nm').textContent = names;
      card.querySelector('.dt').textContent = when;
      stage.appendChild(card); place();
      addEventListener('resize', place);
      if (window.ResizeObserver) new ResizeObserver(place).observe(film);
      requestAnimationFrame(function () { requestAnimationFrame(function () { card.classList.add('on'); }); });
    }
    function stop() {
      if (done) return;
      done = true;
      film.pause();
      try { film.currentTime = STOP; } catch (e) { }
      film.play = function () { return Promise.resolve(); };   // the page restarts a paused film when it scrolls into view
      show();
      try { if (typeof window.petals === 'function') window.petals(); } catch (e) { }
    }
    function watch() {
      if (done) return;
      if (film.currentTime >= STOP) { stop(); return; }
      if (film.requestVideoFrameCallback) film.requestVideoFrameCallback(watch); else requestAnimationFrame(watch);
    }
    film.addEventListener('play', watch);
    film.addEventListener('ended', stop);
    if (!film.paused) watch();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
