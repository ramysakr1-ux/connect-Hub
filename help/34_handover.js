/* Help on the Handover (34_handover.html), 30 Nov 2026.
 * One card per trainee for the tutor who takes the group next: a name, how they are doing in a word (the whole card in
 * its color), two short paragraphs (the teaching, then the person) and the flags from the record in red. Lite writes the
 * paragraphs from the returned feedback; the tutor handing over clicks a card to change it, then presses Share. Only then
 * does the next tutor see it. Tutors only; a trainee never sees it. Every label below is the page's own. */
HubHelpGuides.add('34_handover', function(h){
  var q = h.q, qa = h.qa;
  var has = function(sel){ return function(){ return !!h.firstSeen(sel); }; };
  var editing = function(){ return !!h.firstSeen('.tr .words textarea'); };
  var shareLabel = function(){ var b = q('#share'); return b ? (b.textContent || '').trim() : 'Share'; };
  var names = function(){
    var out = [];
    qa('.tr h2, #app h1, .share, .lede, .other, .tr .own').forEach(function(e){ out.push(e.textContent || ''); });
    try { var r = JSON.parse(localStorage.getItem('connect_roster_v1') || '{}') || {}; Object.keys(r.trainees || {}).forEach(function(k){ out.push((r.trainees[k] || {}).name || ''); }); } catch (e) {}
    try { var s = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}; String(s.tutorNames || '').split(/[,;\n]/).forEach(function(n){ out.push(n); }); } catch (e) {}
    return out.filter(Boolean);
  };
  var canEdit = function(){ return !!h.firstSeen('.tr .words[data-edit]'); };
  var reading = function(){ return !!h.firstSeen('.tr .words.ro'); };
  var sharedNow = function(){ return !!h.firstSeen('.share .done'); };
  var waiting = function(){ return !q('.tr') && /has not shared the handover yet/.test((q('#app') || {}).textContent || ''); };
  var guide = {
    hand_over: { for: 'Do the handover from start to finish: read the cards, change them, share them (how do I hand over my group, how do I write the handover, where do I start, what do I do here).', avail: function(){ return canEdit() || !!h.firstSeen('#share'); }, steps: [
      { text: 'Read each card. To change one, click anywhere in its words. If they are all right as they are, say next.', aim: '.tr .words[data-edit]', done: { shown: '.tr .words textarea' }, settle: true, skip: function(){ return editing() || !canEdit(); } },
      { text: 'Write in the box. First how the teaching is going, then an empty line, then what the next tutor should know about the person.', aim: '.tr .words textarea',
        done: { typed: '.tr .words textarea', min: 5 }, settle: true, skip: function(){ return !editing(); } },
      { text: 'Press Save, under the box.', aim: '.tr .words [data-save]', done: { any: [{ hidden: '.tr .words textarea' }, { text: '.tr .words .saved', has: 'Not saved' }] }, skip: function(){ return !editing(); } },
      { text: function(){ return 'When every card is right, press ' + shareLabel() + ', above the cards. The next tutor can then read every card in this group.'; }, aim: '#share', done: { click: '#share' }, skip: { not: { shown: '#share' } } }
    ], end: function(){ return sharedNow() ? 'The handover is shared. The line above the cards says who with, and the day. What you change now shows on their side too.'
      : 'When it is shared, the line above the cards says Shared with, and the day. If it says Not shared, it says why.'; } },
    change_card: { for: 'Change or add to what a card says about a trainee (edit the handover, write it myself, add a note for the next tutor).', avail: has('.tr .words[data-edit]'), steps: [
      { text: 'Click anywhere in the words on a trainee\'s card.', aim: '.tr .words[data-edit]', done: { shown: '.tr .words textarea' }, skip: editing },
      { text: 'Write in the box. First how the teaching is going, then an empty line, then what the next tutor should know about the person.', aim: '.tr .words textarea',
        done: { typed: '.tr .words textarea', min: 5 }, settle: true },
      { text: 'Press Save, under the box.', aim: '.tr .words [data-save]', done: { any: [{ hidden: '.tr .words textarea' }, { text: '.tr .words .saved', has: 'Not saved' }] } }
    ], end: function(){ return editing() ? 'It did not save. The line beside Save says why.' : 'It is saved. Lite never writes over words a tutor has changed.'; } },
    cancel_edit: { for: 'Stop changing a card without keeping the change (cancel).', avail: editing, steps: [
      { text: 'Press Cancel, under the box.', aim: '.tr .words [data-cancel]', done: { hidden: '.tr .words textarea' } }
    ], end: 'Nothing was changed.' },
    share: { for: 'Share the handover with the next tutor (send it, hand over the group, let the other tutor see it).', avail: has('#share'), steps: [
      { text: function(){ return 'Press ' + shareLabel() + ', above the cards. The next tutor can then read every card in this group.'; }, aim: '#share', done: { click: '#share' } }
    ], end: 'When it is done, the line above the cards says Shared with, and the day. What you change after that shows on their side too. If the line says Not shared, it says why.' },
    other_group: { for: 'Read the other group\'s handover cards.', avail: has('.other a[href^="?group="]'), steps: [
      { text: 'Press Read its cards, in the line under the cards.', aim: '.other a[href^="?group="]', done: { click: '.other a[href^="?group="]' } }
    ], end: 'The other group\'s cards open. Help is on that page too.' },
    back: { for: 'Leave the handover for the tutor dashboard (go back).', avail: has('.wrap > a.back'), steps: [
      { text: 'Press Back, at the top left.', aim: '.wrap > a.back', done: { click: '.wrap > a.back' } }
    ], end: 'The dashboard opens. Help is on that page too.' }
  };
  var facts = [
    'This page is for the change of class, when a group goes to another tutor. The order of the work: read each trainee\'s card, change any that need it, then press Share once. Nothing reaches the next tutor before Share.',
    function(){ return waiting() ? 'This group is coming to you, and its tutor has not shared the handover yet. There is nothing to do here until they share it. It comes after the Stage 2 tutorials.'
      : reading() ? 'These cards were shared with you by the tutor who had this group. They are for reading. There is nothing to write, change or send here.'
      : sharedNow() ? 'This handover is already shared. There is nothing more to do. A card can still be changed, and the change shows on the next tutor\'s side.'
      : q('.tr') && !canEdit() ? 'No card on the page can be changed yet, because no TP feedback has been returned for these trainees. The cards fill in once feedback is returned. Share can still be pressed.' : ''; },
    'The word at the top of a card and the lines in red cannot be changed on this page. They come from the record: the returned TP feedback, the CELTA 5, the warning letters and the assignments. Change the record, and the card follows.',
    'There is one card for each trainee in the group. A trainee who has withdrawn has no card.',
    'The word at the top of a card says how the trainee is doing, and the whole card takes its color: Doing very well is green, On track is white, Needs support is yellow and At risk is red. No lesson returned yet means there is nothing to go on.',
    'At risk is Stage 2 not to standard, two lessons not to standard, or a fail or malpractice warning letter.',
    'Needs support is one lesson not to standard, an assignment failed or out for resubmission, late or absent without notice three times, or two criteria that each come back in the action points of three lessons.',
    'Doing very well is above standard at Stage 2. Before Stage 2, it is two lessons above standard.',
    'The lines in red are taken from the record: lessons not to standard, Stage 2, warning letters, failed assignments, resubmissions and absences. Special needs on the candidate agreement shows too, not in red.',
    'Lite writes the two paragraphs from the returned TP feedback and the tutors\' notes in the CELTA 5, the first time the tutor handing over opens the page, and again after a new lesson is returned. Feedback not yet returned is not read. Lite never writes over words a tutor has changed.',
    'A card with no lesson returned yet cannot be changed. On the others, clicking anywhere in a card\'s words opens a box. The first paragraph is the teaching. After an empty line comes what the next tutor should know about the person. Save keeps it.',
    'If a card says Lite could not write it just now, click it and write it yourself.',
    'The next tutor sees nothing until Share is pressed. Share shares every card in the group at once. After that, what you change shows on their side too.',
    'The tutor taking the group over reads the shared cards and cannot change them. Before it is shared, the page tells them it has not been shared yet.',
    'The page opens on the group changing hands for the tutor reading it, from the classes set on Course admin and the tutor name on this computer.',
    'Once the Stage 2 tutorials are done, the dashboard of the tutor handing over says the handover is ready. Once it is shared, the next tutor\'s dashboard says so, with a link here.',
    'Trainees never see the handover. It is kept with the tutors\' own records.',
    'The other group is one line under the cards. Read its cards opens them.',
    'There is no print button. Control and P, or Command and P on a Mac, prints the cards without the buttons.',
    'Back, at the top left, goes to the tutor dashboard.',
    'Help explains the page. It never writes the handover and never judges a trainee.'
  ];
  var tips = [
    { id: 'ho-line', after: 'change_card', text: 'An empty line in the box starts the second paragraph, the one about the person.' },
    { id: 'ho-share', when: { shown: '#share' }, text: 'Change the cards first, then press Share once. Changes after sharing still reach the next tutor.' },
    { id: 'ho-red', when: { shown: '.tr .flags' }, text: 'The red lines come from the record. To change one, change the record it comes from, such as the CELTA 5 or the feedback.' },
    { id: 'ho-other', when: { shown: '.other a' }, text: 'Read its cards, in the line under the cards, opens the other group\'s handover.' },
    { id: 'ho-print', text: 'Control and P, or Command and P on a Mac, prints the cards without the buttons.' }
  ];
  return { tutor: {
    about: 'the Handover page, where the tutor handing a group over at the change of class reads one card per trainee (how they are doing, two short paragraphs, flags from the record in red), changes the cards, and shares them with the tutor taking the group next',
    guide: guide, facts: facts, tips: tips, names: names,
    screen: {
      cards: { count: '.tr' }, cards_you_can_change: { count: '.tr .words[data-edit]' }, changing_a_card: editing,
      share_button_shown: { shown: '#share' }, already_shared: { shown: '.share .done' },
      reading_a_shared_handover: { shown: '.tr .words.ro' }, not_shared_yet_for_you: function(){ return !q('.tr') && /has not shared the handover yet/.test((q('#app') || {}).textContent || ''); },
      at_risk: { count: '.tr.risk' }, needs_support: { count: '.tr.support' }, other_group_line: { shown: '.other' }
    }
  } };
});
