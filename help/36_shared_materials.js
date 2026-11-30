/* Help on Shared materials (36_shared_materials.html), 30 Nov 2026. Two folding cards: Shared by the tutors (what a tutor
 * put up for the students and the trainees, from Share with the students on the tutor dashboard) and Shared by your
 * classmates / the trainees (the handouts each trainee shared from their own lesson plan, by TP, then by who shared it).
 * Each item is a link that opens in a new tab. A trainee's own handouts carry Stop sharing; nothing else is changed
 * here. What was shared for the students only is left off a trainee's and the assessor's list; a tutor sees it all. */
HubHelpGuides.add('36_shared_materials', function(h){
  var q = h.q, qa = h.qa;
  var card = function(k){ return 'details.mcard[data-k="' + k + '"]'; };
  var items = function(k){ return qa(card(k) + ' .row a').length; };
  var openCard = function(k, name){ return { text: 'Press ' + name + ', to open the card.', aim: card(k) + ' > summary', done: { open: card(k) }, skip: { open: card(k) } }; };
  var walks = function(peerName){ return {
    open_tutors: { for: 'Open something the tutors shared (how do I see the tutors\' materials, open a file, the demo lesson, an activity, a handout from the tutors).', avail: function(){ return items('tutors') > 0; }, steps: [
      openCard('tutors', 'Shared by the tutors'),
      { text: 'Press the name of the item. It opens in a new tab.', aim: card('tutors') + ' .row a', done: { click: card('tutors') + ' .row a' } }
    ], end: 'It is open in a new tab. This page is still here in the first tab.' },
    open_peers: { for: 'Open a handout that ' + peerName + ' shared for a lesson (how do I open a handout, how do I see the materials, look at a file, download it).', avail: function(){ return items('peers') > 0; }, steps: [
      openCard('peers', 'Shared by ' + peerName),
      { text: 'Find the TP, then the name, and press the handout\'s name. It opens in a new tab.', aim: card('peers') + ' .row a', done: { click: card('peers') + ' .row a' } }
    ], end: 'It is open in a new tab. This page is still here in the first tab.' },
    fold: { for: 'Fold a card away, or open it again (close, collapse, hide a list).', steps: [
      { text: 'Press the name of the card, Shared by the tutors or Shared by ' + peerName + '. Its right end says Close or Open.', aim: card('tutors') + ' > summary', snap: function(){ return qa('details.mcard').map(function(d){ return d.open; }).join(); },
        ok: function(s){ return qa('details.mcard').map(function(d){ return d.open; }).join() !== s; } }
    ], end: 'Pressing the name again turns it back.' },
    back: { for: 'Leave this page and go back (home, return, exit).', avail: { any: [{ shown: '#back' }, { shown: '#hubAkBack' }] }, steps: [
      { text: function(){ return h.firstSeen('#hubAkBack') ? 'Press Back to the assessor pack, the green button at the top left.' : 'Press Back, at the top left.'; }, aim: '#hubAkBack, #back', done: { click: '#hubAkBack, #back' } }
    ], end: 'Help is on the next page too.' }
  }; };
  var screen = {
    tutors_items: function(){ return items('tutors'); }, trainees_items: function(){ return items('peers'); },
    tutors_card_open: { open: card('tutors') }, trainees_card_open: { open: card('peers') }, my_shared: { count: '[data-rm]' }
  };
  var shared = [
    'What to do here: press the name of an item to open it. That is all this page does. Nothing is added, uploaded or attached here.',
    function(){ return 'There is no next step on this page. When you have looked, press ' + (h.who === 'assessor' ? 'Back to the assessor pack' : 'Back') + ', at the top left.'; },
    'There is no download button. An item opens in a new tab on the website it is kept on, and can be saved or printed from there.',
    'This page is other people\'s material, to look at. Nothing here is written or saved, except Stop sharing on a trainee\'s own handout.',
    'Each item opens in a new tab. This page stays open in the first one.',
    'Shared by the tutors lists what the tutors put up for the students and the trainees, newest first: the demo lesson, getting-to-know-you activities, anything else.',
    'The trainees\' handouts are grouped by TP, newest TP first, and inside each TP by who shared them.',
    'Each card folds. The word at its right end says Close or Open. Both cards start open.',
    'The date and the website are beside each item\'s name.',
    'A trainee shares a handout from their own lesson plan, with Share with the volunteer students, which puts the TP on it. Nothing is shared from this page.',
    function(){ var n = items('tutors'); return n ? 'Shared by the tutors holds ' + n + (n === 1 ? ' item.' : ' items.') : 'The tutors have not shared anything yet, so Shared by the tutors is empty.'; },
    function(){ var n = items('peers'); return n ? (h.who === 'trainee' ? 'Shared by your classmates holds ' : 'Shared by the trainees holds ') + n + (n === 1 ? ' handout.' : ' handouts.') : 'No trainee has shared a handout yet.'; }
  ];
  var trainee = walks('your classmates');
  trainee.stop_sharing = { for: 'Stop sharing one of your own handouts (unshare it, take it down, remove it).', avail: { exists: '[data-rm]' }, steps: [
    openCard('peers', 'Shared by your classmates'),
    { text: 'Press Stop sharing, beside your handout. It is under your name, marked you.', aim: '[data-rm]', done: { any: [{ shown: '.confirm-overlay' }, { text: '.note', has: 'No longer shared' }] } },
    { text: 'The box asks first: your classmates and the volunteer students will no longer see it. Press Stop sharing to take it down, or Cancel to keep it.', aim: '.confirm-overlay .confirm-action',
      done: { hidden: '.confirm-overlay' }, skip: { not: { shown: '.confirm-overlay' } } }
  ], end: function(){ var n = q('#app .note'); var t = n ? n.textContent || '' : ''; return /Still shared/.test(t) ? 'It is still shared. The line under the cards says why.' : /No longer/.test(t) ? 'It is no longer shared.' : /Stopping/.test(t) ? 'Lite is taking it down. The line under the cards says No longer shared when it is done.' : 'Nothing changed. It is still shared.'; } };
  return {
    trainee: { about: 'the trainee\'s "Shared materials" page: what the tutors shared with them, and the handouts their classmates shared with the volunteer students for their lessons', guide: trainee, screen: screen,
      facts: shared.concat([
        'Shared by your classmates shows the handouts your classmates shared with the volunteer students. They are there to look at.',
        'Your own handouts are marked you, with Stop sharing beside them. Stop sharing takes one down for your classmates and the students.',
        'A file cannot be attached, uploaded or added on this page. To share a handout of your own, open your lesson plan for that TP and use Share with the volunteer students. Help is on that page too.',
        'What a tutor shared for the students only does not show here.',
        'Your tutors and the assessor see the handouts you share, as well as your classmates and the volunteer students.',
        function(){ return q('[data-rm]') ? '' : 'None of your own handouts are shared, so there is nothing of yours to stop sharing here.'; },
        'Your own work is on your home, not here.',
        'Back, at the top left, goes to your home page.'
      ]),
      tips: [
        { id: 'sm-t-new', text: 'The number beside each card\'s name says how many items it holds, even when the card is folded.' },
        { id: 'sm-t-tp', when: { exists: '.tp h3' }, text: 'The handouts are grouped by TP, so a classmate\'s material for the TP you are planning is easy to find.' },
        { id: 'sm-t-stop', after: 'stop_sharing', text: 'A handout taken down here can be shared again from your lesson plan.' },
        { id: 'sm-t-home', text: 'What the tutors shared today or yesterday is also on your home, under Shared by your tutors.' }
      ] },
    tutor: { about: 'the "Shared materials" page: what the tutors shared with the trainees and the volunteer students, and the handouts the trainees shared for their lessons', guide: walks('the trainees'), screen: screen,
      facts: shared.concat([
        'A tutor sees everything shared, including what was shared for the students only.',
        'To share something, use Share with the students on the tutor dashboard. It is not done from this page.',
        'A tutor cannot take a trainee\'s handout down from this page. The tutors\' own items are listed on the tutor dashboard, under Shared with the students, with Stop sharing beside them.',
        'Back, at the top left, goes to the tutor dashboard.'
      ]),
      tips: [
        { id: 'sm-tu-dash', text: 'Share with the students, on the tutor dashboard, is where a demo lesson or an activity goes up for everyone.' },
        { id: 'sm-tu-new', text: 'The number beside each card\'s name says how many items it holds, even when the card is folded.' },
        { id: 'sm-tu-tp', when: { exists: '.tp h3' }, text: 'The trainees\' handouts are grouped by TP and then by trainee: a quick check of who shared for which lesson.' }
      ] },
    assessor: { about: 'the "Shared materials" page: what the tutors shared with the trainees and the volunteer students, and the handouts the trainees shared for their lessons', guide: walks('the trainees'), screen: screen,
      facts: shared.concat([
        'The assessor sees what the trainees see. What a tutor shared for the students only is not on this list.',
        'The assessor cannot add, upload, share or change anything on this page. It is read only.',
        'Back to the assessor pack, the green button at the top left, goes to the assessor\'s pack.'
      ]),
      tips: [
        { id: 'sm-a-tp', when: { exists: '.tp h3' }, text: 'The trainees\' handouts are grouped by TP and then by trainee, beside the date each was shared.' },
        { id: 'sm-a-new', text: 'The number beside each card\'s name says how many items it holds, even when the card is folded.' }
      ] }
  };
});
