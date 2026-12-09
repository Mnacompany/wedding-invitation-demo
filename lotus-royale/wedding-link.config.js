/* Lotus Royale (Balcony Invites, the Lotus Lagoon page in burgundy; the same code) - what wedding-link.js
   changes. Copied into the site as wedding-link.config.js.
   The template draws the whole page from config.js (render.js), so the link values are put into config.js itself
   (patches in tools\sites\lotus-royale.json): bride and groom names (cover, pond), the family-card names
   ("Chi. Kaushik Sharma" -> "Chi. Rahul Sharma", "Sau. Ka. Ankita Mehta" -> "Sau. Ka. Priya Mehta"; the surnames,
   parents and gotra stay the template's) and the wedding date. The template has no fixed date - the wedding is always
   the visitor's today + 15 days and the six ceremonies are counted from it (Ring Ceremony 3 days before, Mehendi 2,
   Haldi + Sangeet 1, Reception the day after). A date in the link takes the place of "today + 15", so the date
   reveal (day, month, year plaques), the ceremony cards (weekday + date, in date order), the locations window, the
   one-day calendar windows, the Google / Outlook links and the .ics files all follow it with the same spacing.
   Without a date the template keeps its own "today + 15 days".
   What stays: the families' parents, surnames and gotra, the venues, times, compliments and notes; the RSVP card;
   no picture has a name or date painted in. With no values in the link nothing changes. */
(function () {
  // the template's wedding day as the template works it out (config.js isoDaysFromNow(15), the visitor's local date)
  var d = new Date();
  d.setDate(d.getDate() + 15);
  var p = function (n) { return (n < 10 ? '0' : '') + n; };
  window.WL_CONFIG = {
    wedding: d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()),
    groom: ['Kaushik'],
    bride: ['Ankita'],
    title: '{bride} & {groom} - Wedding Invitation',
    // every date on the page comes from config.js (already the link's date): nothing may be moved a second time
    dateAttrs: []
  };
})();
