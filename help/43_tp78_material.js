/* Help on the TP7 & TP8 material (43_tp78_material.html), 30 Nov 2026.
 * Six lessons for each trainee from other books at their class's level: three for a language main aim, three for a
 * skill not taught yet. A trainee sees the pages, the copies and the audio, and chooses one card for each of the last
 * two TPs; the choice is written onto their row of the planning grid. Tutors and the assessor see the same cards with
 * what the main aim could be, one trainee at a time. Every label here is the page's own. */
HubHelpGuides.add('43_tp78_material', function(h){
  var q = h.q, qa = h.qa, seen = h.seen, firstSeen = h.firstSeen;
  var tps = function(){ var s = {}; try { s = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}; } catch (e) {} var n = parseInt(s.tpCount, 10); n = (n >= 2 && n <= 12) ? n : 8; return [n - 1, n]; };
  var tpA = function(){ return 'TP' + tps()[0]; }, tpB = function(){ return 'TP' + tps()[1]; };
  var cards = function(){ return qa('.ls').filter(seen).length; };
  var failed = function(){ var e = q('#app .empty'); return !!(e && /did not load/.test(e.textContent || '')); };
  var statusText = function(){ var s = q('#app .status'); return s ? s.textContent || '' : ''; };

  var openPages = { for: 'Open a lesson\'s pages and audio: the Student\'s Book, the Teacher\'s Book and the tracks (see the lesson, look at the pages).',
    avail: function(){ return !!firstSeen('.ls .open'); },
    steps: [{ text: 'Press Open the pages and audio, on the card of the lesson.', aim: '.ls .open', done: { shown: '.viewer' } }],
    end: 'The pages are open under the card. Open in Drive to print, under each page, opens it to print.' };
  /* the first card that lists an Audio line: the card whose pages hold the tracks */
  var audioCard = function(){ return qa('.ls').filter(function(c){ return seen(c) && qa('li i', c).some(function(i){ return (i.textContent || '') === 'Audio'; }); })[0] || null; };
  var openViewerHasAudio = function(){ var v = firstSeen('.viewer'); return !!(v && q('.aud', v)); };
  var playTrack = { for: 'Play a lesson\'s audio track.', avail: function(){ return !!audioCard(); },
    steps: [
      { text: 'Press Open the pages and audio, on a card that lists Audio.', aim: function(){ var c = audioCard(); return c ? q('.open', c) : null; }, done: openViewerHasAudio, skip: openViewerHasAudio },
      { text: 'Press Play beside the track, under the pages.', aim: '.viewer .aud .play', done: { any: [{ shown: '.viewer audio' }, { click: '.viewer .aud .play' }] },
        skip: function(){ return openViewerHasAudio() && !firstSeen('.viewer .aud .play') && !firstSeen('.viewer audio'); } }
    ], end: function(){ if (firstSeen('.viewer audio')) return 'The track is playing. The player under it pauses it.'; if (openViewerHasAudio() && !firstSeen('.viewer .aud .play')) return 'This track has no file here. Play it from your own copy of the audio.'; return 'If the track does not start, the line at the foot of the page says why. Try again in a moment.'; } };
  /* ---- the trainee ---- */
  var useFor = function(k){
    return { for: function(){ return 'Choose a lesson for ' + (k ? tpB() : tpA()) + ' (use this lesson, pick a card, put it on the planning grid).'; },
      avail: function(){ return !!firstSeen('.ls [data-use]'); },
      steps: [{ text: function(){ var t = k ? tpB() : tpA(); var mine = firstSeen('.ls [data-use="' + tps()[k] + '"].yes'); return mine ? 'Press Use for ' + t + ', at the bottom of the card you choose. It takes the place of your ' + t + ' now, on the card that says Your ' + t + '. Pressing Your ' + t + ' itself takes it off.' : 'Press Use for ' + t + ', at the bottom of the card you choose. It goes onto your row of the planning grid, where your group can see it.'; },
        aim: function(){ return firstSeen('.ls [data-use="' + tps()[k] + '"]'); }, done: { click: '.ls [data-use="' + tps()[k] + '"]' } }],
      end: function(){ var s = statusText(); return /Could not save/.test(s) ? 'It was not saved. The line at the foot of the page says why.' : /Taken off/.test(s) ? 'It is off that TP now.' : 'It is on your planning grid. Now choose the main aim and the sub aim there.'; } };
  };
  var traineeGuide = {
    open_pages: openPages, play_track: playTrack, use_first: useFor(0), use_second: useFor(1),
    to_grid: { for: 'Go to the planning grid to choose the aims, or to add material of your own.', avail: function(){ return !!firstSeen('.own a'); },
      steps: [{ text: 'Press add it to the planning grid, under the cards.', aim: '.own a', done: { click: '.own a' } }],
      end: 'The planning grid opens. Help is on that page too.' },
    back_home: { for: 'Go back (to the page before, or the course home).', steps: [{ text: 'Press Back, at the top left.', aim: '#back', done: { click: '#back' } }], end: 'The page you came from opens, or your home. Help is there too.' }
  };
  var traineeFacts = [
    function(){ return 'This page offers lessons for ' + tpA() + ' and ' + tpB() + ', the trainee\'s own two TPs: three for a language main aim and three for a skill not taught yet, from other books at the class\'s level.'; },
    'The cards carry the book, the pages, the copies and the audio, and no aims. The trainee decides the main aim and the sub aim, and puts them on the planning grid.',
    'One of the two lessons has a language main aim and the other a skills main aim. The sub aim can be anything.',
    function(){ return 'Use for ' + tpA() + ' and Use for ' + tpB() + ' save the lesson onto the trainee\'s own row of the planning grid at once. The button then says Your ' + tpA() + ' or Your ' + tpB() + ', and the card has a gold ring.'; },
    'Pressing Your TP on a chosen card again takes the lesson off that TP. Choosing the same lesson for the other TP moves it there.',
    'A card that says someone has chosen this one is taken by another trainee in the group, and cannot be used.',
    'The aims already chosen on the planning grid stay when a lesson is chosen or changed.',
    'Open the pages and audio shows the scanned pages under the card. Open in Drive to print opens a page in a new tab to print it.',
    'A track plays from Play. If it says play it from your own copy of the audio, the track has no file here.',
    'Not for you? Find your own material on the planning grid instead.',
    'If the page says the tutor has not opened TP7 and TP8 yet, the tutor opens the planning grid for the group first.',
    'If it says the lessons did not load, reload the page in a moment.',
    'The order of the cards is fixed, so it is the same every time the page opens.',
    'A choice is saved when the line under the cards says Saved as your TP. If it says Could not save, nothing changed: try again in a moment.'
  ];
  var traineeTips = [
    { id: 'm-open', after: 'open_pages', text: 'Press Close the pages, on the same card, to fold them away again.' },
    { id: 'm-grid', after: 'use_first', text: 'Your aims go on the planning grid, not here: Back, then the planning grid, or the link under the cards.' },
    { id: 'm-taken', when: { shown: '.ls.taken' }, text: 'A faded card is another trainee\'s choice. Talk to them if you both wanted it.' }
  ];

  /* ---- staff: one trainee at a time ---- */
  var pickWalk = { for: 'See another trainee\'s lessons (choose a trainee, the next one, the previous one).', avail: function(){ return !!firstSeen('#whoSel'); },
    steps: [{ text: 'Choose the trainee in the list at the top. Next and Previous, beside it, go one at a time.', aim: '#whoSel', done: { edited: '#whoSel' } }],
    end: 'Their six lessons are on screen.' };
  var nextWalk = { for: 'Go to the next trainee.', avail: function(){ var b = firstSeen('.who [data-step="1"]'); return !!(b && !b.disabled); },
    steps: [{ text: 'Press Next, to the right of the list.', aim: '.who [data-step="1"]', done: { click: '.who [data-step="1"]' } }], end: 'The next trainee\'s lessons are on screen.' };
  var tutorGuide = {
    pick_trainee: pickWalk, next_trainee: nextWalk, open_pages: openPages, play_track: playTrack,
    back_grid: { for: 'Go back (to the page before, or the planning grid).', steps: [{ text: 'Press Back, at the top left.', aim: '#back', done: { click: '#back' } }], end: 'The page you came from opens, or the planning grid. Help is there too.' }
  };
  var staffFacts = [
    function(){ return 'This page shows the six lessons Lite offered each trainee for ' + tpA() + ' and ' + tpB() + ': three for a language main aim and three for a skill they have not taught yet, from other books at their class\'s level.'; },
    'A TP that was not to standard brings its aim back into the offer.',
    'Trainees see only the pages, the copies and the audio. The aims under Could be are for tutors and the assessor, to check what a trainee chose.',
    'Could be names the library\'s main aim and its lesson shape, and a second possible main aim where the sub aim suggests one.',
    'The list at the top shows one trainee at a time, by group. Next and Previous go one at a time.',
    'Chosen for TP7 or TP8, on a card, is what that trainee took. A name on a card means another trainee in the group took it.',
    'Only the trainee chooses their lessons here. A tutor reads.',
    'No lessons offered yet means the offers are not made. Lite makes them by itself the next time a tutor opens the planning grid or the tutor dashboard, once the trainee has TPs taught or on their TP points.',
    'Open the pages and audio shows the scanned pages under the card, and the tracks to play.',
    'If the page says the lessons did not load, reload it in a moment.'
  ];
  var tutorTips = [
    { id: 'm-t-theirs', text: 'Their material, under a name on the planning grid, opens this page at that trainee.' },
    { id: 'm-t-next', after: 'pick_trainee', text: 'Next and Previous, beside the list, walk through the trainees without opening the list.' }
  ];
  var assessorGuide = {
    pick_trainee: pickWalk, next_trainee: nextWalk, open_pages: openPages, play_track: playTrack,
    back: { for: 'Go back to the assessor pack.', avail: function(){ return !!firstSeen('#hubAkBack'); }, steps: [{ text: 'Press Back to the assessor pack, at the top left.', aim: '#hubAkBack', done: { click: '#hubAkBack' } }], end: 'The assessor pack opens. Help is there too.' },
    back_grid: { for: 'Go back to the planning grid (Back, under the green pill).', avail: function(){ return !!firstSeen('#back'); }, steps: [{ text: 'Press Back, under Back to the assessor pack.', aim: '#back', done: { click: '#back' } }], end: 'The page you came from opens, or the planning grid. Help is there too.' }
  };
  var assessorTips = [
    { id: 'm-a-could', when: { shown: '.ls .aims' }, text: 'Could be, on each card, is what the lesson could have as its main aim. The trainee chose their own.' },
    { id: 'm-a-next', after: 'pick_trainee', text: 'Next and Previous, beside the list, walk through the trainees one at a time.' }
  ];
  var screen = {
    lessons: cards, lessons_loaded: function(){ return cards() > 0; }, did_not_load: failed,
    not_opened_yet: { text: '#app .empty', has: 'not opened' }, chosen_cards: { count: '.ls.on' }, taken_by_others: { count: '.ls.taken' },
    pages_open: { shown: '.viewer' }, trainee_list: { shown: '#whoSel' }
  };
  var names = function(){ return qa('#whoSel option, .ls .tk').map(function(e){ return (e.textContent || '').replace(/^Group [^·]*·\s*/, '').replace(/ has chosen this one$/, ''); }); };
  return {
    trainee: { about: 'the TP7 and TP8 material page, where a trainee looks at six lessons Lite offers from other books (pages, copies and audio, no aims) and chooses one for each of their last two TPs',
      guide: traineeGuide, facts: traineeFacts, tips: traineeTips, screen: screen, names: names },
    tutor: { about: 'the TP7 and TP8 material page, where a tutor sees, one trainee at a time, the six lessons Lite offered that trainee for their last two TPs, with what each main aim could be and which they chose',
      guide: tutorGuide, facts: staffFacts, tips: tutorTips, screen: screen, names: names },
    assessor: { about: 'the TP7 and TP8 material page, read-only on the assessor\'s link: the six lessons offered to each trainee for their last two TPs, with what each could be and which they chose',
      guide: assessorGuide, facts: staffFacts, tips: assessorTips, screen: screen, names: names }
  };
});
