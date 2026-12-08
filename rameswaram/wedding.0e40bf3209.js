// All dates, families, and venues are placeholders for this preview.
// Couple / family copy lives in index.html. Event edits here also update the calendar.
export const events = [
  {
    title: 'A little sunshine', label: 'Haldi & a family brunch',
    start: (window.WL?WL.d:String)('2026-12-10T10:00:00+05:30'), end: (window.WL?WL.d:String)('2026-12-10T13:00:00+05:30'),
    venue: 'The Courtyard House', note: 'Wear a little yellow. Expect a lot of laughter.',
  },
  {
    title: 'Under the evening sky', label: 'Sangeet & dinner',
    start: (window.WL?WL.d:String)('2026-12-10T19:00:00+05:30'), end: (window.WL?WL.d:String)('2026-12-10T23:00:00+05:30'),
    venue: 'The Garden Terrace', note: 'Bring your dancing shoes and your favourite song.',
  },
  {
    title: 'The promise we keep', label: 'Wedding ceremony · Dinner to follow',
    start: (window.WL?WL.d:String)('2026-12-11T17:30:00+05:30'), end: (window.WL?WL.d:String)('2026-12-11T22:00:00+05:30'),
    venue: 'The Seaside Mandap', note: 'Traditional finery, open hearts, and happy tears.',
  },
];
