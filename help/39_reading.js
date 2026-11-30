/* Help on Something to read (39_reading.html), 30 Nov 2026. One page, three readings by ?doc=: succeed (How to succeed on
 * the CELTA, the default), glossary (The CELTA glossary, with a Find a word box and its families) and, on an online
 * course, online (The online room). The other readings are links under the title. Nothing on the page is written or
 * saved. A trainee reaches it from the welcome card before day one and from Course resources after. */
HubHelpGuides.add('39_reading', function(h){
  var q = h.q;
  var doc = function(){ return q('#find') ? 'glossary' : /doc=online/.test(location.search) ? 'online' : 'succeed'; };
  var link = function(k){ return '.others a[href*="doc=' + k + '"]'; };
  var walks = {
    find_word: { for: 'Find a word in the glossary (look up a term, search the glossary, what does this word mean).', avail: { exists: '#find' }, steps: [
      { text: 'Click Find a word, under the title.', aim: '#find', done: { focus: '#find' }, skip: { focus: '#find' } },
      { text: 'Type the word, or the start of it.', aim: '#find', done: { typed: '#find', min: 3 }, settle: 1500 }
    ], end: function(){ var n = q('#none'); return n && !n.hidden ? 'No word matches that. Try the start of it.' : 'Only the words that match are showing. Empty the box to see them all again.'; } },
    family: { for: 'Jump to one family of words in the glossary, such as Pronunciation or The four skills.', avail: { shown: '.famnav a' }, steps: [
      { text: 'Press a family name, under Find a word.', aim: '.famnav a', done: { click: '.famnav a' } }
    ], end: 'That family is at the top of the screen.' },
    open_glossary: { for: 'Open The CELTA glossary (how do I look up a word, what does a term mean, the words used on the course, definitions, a dictionary).', avail: { exists: link('glossary') }, steps: [
      { text: 'Press The CELTA glossary, under the title.', aim: link('glossary'), done: { url: 'doc=glossary' } }
    ], end: 'The glossary is open. Help is on that page too.' },
    open_succeed: { for: 'Open How to succeed on the CELTA (tips, habits, advice for the course).', avail: { exists: link('succeed') }, steps: [
      { text: 'Press How to succeed on the CELTA, under the title.', aim: link('succeed'), done: { url: 'doc=succeed' } }
    ], end: 'It is open. Help is on that page too.' },
    open_online: { for: 'Open The online room (habits for an online course: camera, mute, chat).', avail: { exists: link('online') }, steps: [
      { text: 'Press The online room, under the title.', aim: link('online'), done: { url: 'doc=online' } }
    ], end: 'It is open. Help is on that page too.' },
    back: { for: 'Leave this page and go back (home, return, exit).', avail: { any: [{ shown: '#back' }, { shown: '#hubAkBack' }] }, steps: [
      { text: function(){ return h.firstSeen('#hubAkBack') ? 'Press Back to the assessor pack, the green button at the top left.' : 'Press Back, at the top left.'; }, aim: '#hubAkBack, #back', done: { click: '#hubAkBack, #back' } }
    ], end: 'Help is on the next page too.' }
  };
  var shared = [
    function(){ return 'What to do here: read. There is nothing to fill in, tick as read, submit or send, and there is no test on the readings. Nothing comes next: when you have read, press ' + (h.who === 'assessor' ? 'Back to the assessor pack' : 'Back') + ', at the top left.'; },
    function(){ return h.who === 'trainee' ? '' : 'For ' + (h.who === 'assessor' ? 'the assessor' : 'a tutor') + ' there is nothing to do on this page. It is the trainees\' reading, open to read: what they are told about the course and its words.'; },
    'This page is something to read. Nothing on it is written, kept or sent.',
    'There are two readings on every course: How to succeed on the CELTA and The CELTA glossary. An online course has a third, The online room.',
    'The other readings are the buttons under the title. The CELTA glossary is one of them when another reading is open.',
    function(){ return 'This one is ' + ({ glossary: 'The CELTA glossary', online: 'The online room', succeed: 'How to succeed on the CELTA' })[doc()] + '.'; },
    'The CELTA glossary has 74 words in six families: Planning a lesson, Meaning and form, Pronunciation, The four skills, In the classroom, and Learners and their mistakes.',
    'In the glossary, Find a word shows only the words that match what is typed, in the word or in its meaning. Emptying the box shows them all again.',
    'The family names under Find a word jump to that family. The number at the right of each family is how many words it has.',
    'How to succeed on the CELTA has four parts: listen to your tutors, put teaching practice first, then the written assignments, and use what is around you.',
    'To print a reading, or save it as a PDF, press ' + (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '') ? 'Command' : 'Control') + ' and P. Back, the other readings and the find box are left off the print. On a demo course, printing is turned off.'
  ];
  var tips = function(p){ return [
    { id: p + '-start', after: 'find_word', text: 'Typing only the start of a word finds more, such as concept for CCQ (concept checking question).' },
    { id: p + '-meaning', when: { exists: '#find' }, text: 'Find a word also looks inside the meanings, so a word you half remember can still be found.' },
    { id: p + '-print', text: 'A reading prints cleanly: Back and the find box are left off. Save it as a PDF to read offline.' },
    { id: p + '-gloss', when: { exists: link('glossary') }, text: 'The CELTA glossary, under the title, explains the words heard in input sessions and feedback.' }
  ]; };
  var screen = { reading: doc, glossary_open: { exists: '#find' }, words_showing: { count: 'dl.terms > div' }, other_readings: { count: '.others a' }, nothing_matches: { shown: '#none' } };
  return {
    trainee: { about: 'the "Something to read" page: How to succeed on the CELTA, The CELTA glossary, and on an online course The online room. A trainee reads it before the course and keeps it in Course resources', guide: walks, screen: screen, tips: tips('rd-t'),
      facts: shared.concat(['Before day one the readings are on the welcome card on your home. From day one they are in Course resources.', 'Back, at the top left, goes to your home page.']) },
    tutor: { about: 'the trainees\' "Something to read" page: How to succeed on the CELTA, The CELTA glossary, and on an online course The online room', guide: walks, screen: screen, tips: tips('rd-tu'),
      facts: shared.concat(['The trainees see the same words. The readings are the same on every course.', 'The trainees open the readings from the welcome card on their home before day one, and from Course resources after. Nothing needs sending to them.', 'Back, at the top left, goes to the tutor dashboard.']) },
    assessor: { about: 'the trainees\' "Something to read" page: How to succeed on the CELTA, The CELTA glossary, and on an online course The online room', guide: walks, screen: screen, tips: tips('rd-a'),
      facts: shared.concat(['The trainees see the same words. The readings are the same on every course.', 'Back to the assessor pack, the green button at the top left, goes to the assessor\'s pack.']) }
  };
});
