/* Help on the TP7 & TP8 planning grid (21_tp_grid.html), 30 Nov 2026.
 * One section a group, one row a trainee, and a dark card for each of the last two TPs: the lesson, the place in the
 * teaching order, the main aim and the sub aim as pills. A trainee fills in their own row and reads the group's; a
 * tutor fills in any row and opens the grid per group; the assessor reads. Every label here is the page's own. */
HubHelpGuides.add('21_tp_grid', function(h){
  var q = h.q, qa = h.qa, seen = h.seen, firstSeen = h.firstSeen, active = h.active;
  /* the last two TPs, off the course's TP count, as the page reads them */
  var tps = function(){ var s = {}; try { s = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}; } catch (e) {} var n = parseInt(s.tpCount, 10); n = (n >= 2 && n <= 12) ? n : 8; return [n - 1, n]; };
  var tpA = function(){ return 'TP' + tps()[0]; }, tpB = function(){ return 'TP' + tps()[1]; };
  var tpOf = function(k){ return k ? tpB() : tpA(); };
  /* the row being worked on: the trainee's own, or for a tutor the row last clicked in, else the first that can be changed */
  var rowOf = function(){
    var mine = q('tr.mine'); if (mine && q('.pills', mine)) return mine;
    var a = active(), t = a && a.closest ? a.closest('tr[data-token]') : null;
    if (t && q('.pills', t)) return t;
    return qa('tr[data-token]').filter(function(r){ return seen(r) && q('.pills', r); })[0] || null;
  };
  var card = function(k){ var r = rowOf(); return r ? qa('td.tpcol', r)[k] || null : null; };
  var inCard = function(k, sel){ var c = card(k); return c ? q(sel, c) : null; };
  var selVal = function(k, f){ var s = inCard(k, '.cell[data-f="' + f + '"] select'); return s ? s.value : ''; };
  var aimStep = function(k, f, word){
    var lab = f === 'main' ? 'Main aim' : 'Sub aim';
    return { text: function(){ return 'Tap the ' + word + ' you want, in the row of pills under ' + lab + ' on the ' + tpOf(k) + ' card. Tapping it again clears it.'; },
      aim: function(){ return inCard(k, '.cell[data-f="' + f + '"] .pill.on') || inCard(k, '.cell[data-f="' + f + '"] .pill'); },
      done: { click: 'td.tpcol:nth-child(' + (k + 2) + ') .cell[data-f="' + f + '"] .pills .pill' },
      skip: function(){ return !inCard(k, '.cell[data-f="' + f + '"] .pills'); } };
  };
  var aimsWalk = function(k){
    return { for: function(){ return 'Choose the main aim and the sub aim for ' + tpOf(k) + '.'; }, avail: function(){ return !!card(k) && !!inCard(k, '.pills'); },
      steps: [aimStep(k, 'main', 'main aim'), aimStep(k, 'sub', 'sub aim')],
      end: function(){ if (!card(k)) return 'The grid is not showing now. Reload the page, then check the card.'; var w = inCard(k, '.aimwarn:not([hidden])'); return w ? 'Both are chosen. Read the Check line under the aims on the card.' : 'Both are chosen. They save by themselves.'; } };
  };
  var placeWalk = function(k){
    return { for: function(){ return 'Choose a place in the teaching order for ' + tpOf(k) + ': which day, and first, second or third.'; },
      avail: function(){ return !!inCard(k, '[data-place]'); },
      steps: [
        { text: function(){ return 'Press Choose your place on the ' + tpOf(k) + ' card. If a place is chosen already, it says Change place.'; },
          aim: function(){ return inCard(k, '[data-place]'); }, done: function(){ return !!inCard(k, '.picker'); }, skip: function(){ return !!inCard(k, '.picker'); } },
        { text: 'Press a free place under the day. A place someone else has carries their name. Pressing your own place again clears it.', aim: function(){ return inCard(k, '.picker .pk:not(:disabled)') || inCard(k, '.picker'); },
          done: { click: '.picker .pk' }, skip: function(){ var p = inCard(k, '.picker'); return !!p && !q('.pk', p); } }
      ], end: function(){ var p = inCard(k, '.picker'); if (p && !q('.pk', p)) return 'The timetable has no ' + tpOf(k) + ' days yet, so there is no place to choose. The tutors put the TP days on the timetable.'; var s = firstSeen('.relbar .status'), t = s ? s.textContent || '' : ''; return /Could not/.test(t) ? 'It was not saved. The line beside the group says why.' : 'The place is saved. The Teaching order at the top of the group shows it.'; } };
  };
  var ownWalk = function(k){
    return { for: function(){ return 'Write your own material for ' + tpOf(k) + ' (a book, a page and the exercises, not from the TP7 and TP8 material).'; },
      avail: function(){ return !!(inCard(k, '[data-own]') || inCard(k, '.cell.mat input')); },
      steps: [
        { text: function(){ return 'Press or find your own, on the ' + tpOf(k) + ' card under the lesson.'; }, aim: function(){ return inCard(k, '[data-own]'); },
          done: function(){ return !!inCard(k, '.cell.mat input'); }, skip: function(){ return !!inCard(k, '.cell.mat input'); } },
        { text: 'Write the book, the page and the exercises in the box, for example English File, page 74, exercises 2 to 5.', aim: function(){ return inCard(k, '.cell.mat input'); },
          done: { edited: '.tpbox .cell.mat input' }, settle: true }
      ], end: function(){ var b = inCard(k, '.aimblock'); return b ? 'It is not saved yet: someone in the group is on the same page. Write exercises different from theirs.' : 'The material is in. It saves a moment after you stop typing.'; } };
  };

  /* the whole job for a trainee (30 Nov 2026): one card from start to finish, the first TP's until it is done, then the second's */
  var placed = function(k){ var b = inCard(k, '[data-place]'); return !!b && /Change/.test(b.textContent || ''); };
  var cardDone = function(k){ return placed(k) && !!selVal(k, 'main') && !!selVal(k, 'sub'); };
  var fillSteps = function(k){
    var pw = placeWalk(k).steps, m = aimStep(k, 'main', 'main aim'), s = aimStep(k, 'sub', 'sub aim');
    var open = function(){ return !!inCard(k, '.picker'); };
    return [
      { text: function(){ return 'Start on your ' + tpOf(k) + ' card, in the row that says You. Press Choose your place.'; }, aim: pw[0].aim, done: open, skip: function(){ return open() || placed(k); } },
      { text: pw[1].text, aim: pw[1].aim, done: pw[1].done, skip: function(){ return (placed(k) && !open()) || pw[1].skip(); } },
      { text: m.text, aim: m.aim, done: m.done, skip: function(){ return m.skip() || !!selVal(k, 'main'); } },
      { text: s.text, aim: s.aim, done: s.done, skip: function(){ return s.skip() || !!selVal(k, 'sub'); } }
    ];
  };
  var fillRow = { for: function(){ return 'Fill in your row from start to finish: your place in the teaching order, the main aim and the sub aim, for ' + tpA() + ' then ' + tpB() + ' (how do I fill this in, how do I do the planning grid, where do I start). Never for where to write the lesson plan.'; },
    avail: function(){ return !!q('tr.mine') && !!inCard(0, '.pills'); },
    steps: function(){ return fillSteps(cardDone(0) && !cardDone(1) ? 1 : 0); },
    end: function(){ var a = cardDone(0), b = cardDone(1), les = q('tr.mine .pickmat') ? ' For the lesson, press Choose from your ' + tpA() + ' & ' + tpB() + ' material on the card, or or find your own.' : '';
      return (a && b ? 'Both TPs have a place and aims now. It saves by itself, and nothing is turned in.' : a ? 'That is ' + tpA() + '. Ask me again for ' + tpB() + ': the steps are the same on its card.' : 'Fill in what is still empty on the card. It saves by itself.') + les; } };
  var traineeGuide = {
    fill_row: fillRow,
    aims_first: aimsWalk(0), aims_second: aimsWalk(1),
    place_first: placeWalk(0), place_second: placeWalk(1),
    own_material: ownWalk(0), own_material_second: ownWalk(1),
    choose_lesson: { for: 'Choose a lesson from your TP7 and TP8 material (the six lessons Lite offers you, the book pages and the audio).',
      avail: function(){ return !!firstSeen('tr.mine .pickmat a, tr.mine .chosen .ch'); },
      steps: [{ text: function(){ return q('tr.mine .pickmat a') ? 'Press Choose from your ' + tpA() + ' & ' + tpB() + ' material, on your card.' : 'Press Change, at the top right of the lesson on your card.'; },
        aim: function(){ return firstSeen('tr.mine .pickmat a, tr.mine .chosen .ch'); }, done: { click: 'tr.mine .pickmat a, tr.mine .chosen .ch' } }],
      end: 'The material page opens. Help is on that page too.' },
    back_home: { for: 'Go back (to the page before, or the course home).', steps: [
      { text: 'Press Back, at the top left.', aim: '#back', done: { click: '#back' } }], end: 'The page you came from opens, or your home. Help is there too.' }
  };
  var mineSet = function(f, k){ return !!selVal(k, f); };
  var traineeFacts = [
    'Where to write the lesson plan: not on this page. This page is only the grid where the lesson, place and aims are chosen. The lesson plan is written on its own page: press Back, at the top left, then open the lesson plan from your home.',
    function(){ return 'The order of the work on this page, for ' + tpA() + ' and then ' + tpB() + ': choose the lesson, choose your place in the teaching order, then tap the main aim and the sub aim. Nothing is turned in. It saves by itself.'; },
    function(){ if (!q('tr.mine')) return 'There is nothing to fill in here now. If the page says the tutor has not opened the planning grid yet, wait for the tutor to open it.';
      return cardDone(0) && cardDone(1) ? 'Your row has a place and aims for both TPs. Check that each card has its lesson too. After that there is nothing more to do here.' : 'What to do next: fill in what is still empty on your own cards: the lesson, the place, the main aim and the sub aim, for each TP.'; },
    'How to turn it in: there is nothing to turn in or submit on this page. Each choice saves by itself, and the tutors see your row as it is.',
    'A lesson, a place or an aim on your own row can be changed again while the grid is open: choose again, or tap another pill.',
    'This page is for the last two TPs, which are the trainee\'s own: they choose the lesson, the aims and their place in the teaching order.',
    'There is no Save button. A pill tapped, a place chosen or material typed saves by itself, and the line beside the group says Saving, then Saved.',
    'A trainee changes only their own row, which has a gold ring and says You. The other rows in the group are there to read.',
    'Everyone in the group sees the whole grid, tutors included. Nothing here is turned in.',
    'One of the two lessons has a language main aim (grammar, vocabulary or functional language) and the other a skills main aim. The sub aim can be anything.',
    'A Check line under the aims is a reminder, not a block: it shows when the main aim and the sub aim are the same, or both language, or both skills, or when both TPs have the same kind of main aim.',
    'Tapping a pill that is already chosen clears it.',
    'Taught so far, under the name, lists the main aims of the TPs already taught. Not yet lists the aims not taught so far.',
    'Choose from your TP7 & TP8 material opens six lessons Lite offers from other books at the class\'s level. Or find your own, and write the book, the page and the exercises.',
    'Two trainees in a group cannot teach the same page with the same exercises, or the same page with no exercises written. Lite says Same page and does not save it until the exercises are written and different.',
    'A lesson chosen from the material sits on the card with Change beside it. Change opens the material page, where pressing Your TP on the chosen card takes it off; then or find your own appears on the card.',
    'Could not save, beside the group, means the change did not reach the course. Try again in a moment. If an aim is gone after a reload, it was not saved: choose it again and wait for Saved.',
    'Choose your place opens the days of that TP. A place already taken shows the other trainee\'s first name and cannot be chosen. Pressing your own place again clears it.',
    'If the page says the tutor has not opened the planning grid yet, the tutor opens it for the group. Until then there is nothing to fill in.',
    'A date at the top right, Fill in your row by, is when the tutors want the row done.',
    'The Tips card at the top says to balance each day and to talk to the others teaching on the same day.'
  ];
  var traineeTips = [
    { id: 'gr-retap', after: 'aims_first', text: 'Tapping a chosen pill again clears it, so an aim can be changed at any time.' },
    { id: 'gr-order', after: 'place_first', text: 'The Teaching order at the top of the group shows every place, so you can see who is on your day.' },
    { id: 'gr-same', after: 'own_material', text: 'Write the exercises as well as the page, so Lite can tell your lesson from someone else\'s on the same page.' },
    { id: 'gr-notyet', when: { shown: 'tr.mine .done' }, text: 'Not yet, under your name, lists the aims you have not taught. They are a good place to start.' }
  ];

  /* ---- the tutor ---- */
  var closedRel = function(){ return firstSeen('.relbar [data-rel][data-on="1"]'); };
  var openRel = function(){ return firstSeen('.relbar [data-rel][data-on="0"]'); };
  var tutorGuide = {
    open_grid: { for: 'Open the planning grid to a group, now or at a time on the timetable (how do I start, give it to the trainees, release it, show it to them).',
      avail: function(){ return !!(closedRel() || firstSeen('.openbox')); },
      steps: [
        { text: function(){ var b = closedRel(); return 'Press ' + (b ? b.textContent.trim() : 'Open for Group') + ', in that group\'s section.'; }, aim: closedRel,
          done: { shown: '.openbox' }, skip: { shown: '.openbox' } },
        { text: 'Choose Open it now, or Open it on the timetable and set the time under it. The time Lite suggests can stay as it is.', aim: '.openbox .opt', done: { any: [{ click: '.openbox .opt' }, { edited: '#relAt' }, { click: '.openbox [data-rel-go]' }] }, settle: true },
        { text: 'Press the button at the bottom right of the box: Open it now, or Set it to open. The group then sees the grid on their home, now or at that time. The notice goes up if its box is ticked.',
          aim: '.openbox [data-rel-go]', done: { click: '.openbox [data-rel-go]' }, skip: { hidden: '.openbox' } }
      ], end: function(){ if (firstSeen('.openbox')) return 'The box is still open. It needs a time still to come, and your name if the notice is ticked. Fill that in and press the button again.'; var s = firstSeen('.relbar .status'); var t = s ? s.textContent || '' : ''; return /Could not/.test(t) ? 'It did not open. The line beside the button says why.' : 'Done. The chip beside the group says Open, or the time it opens.'; } },
    take_back: { for: 'Take the planning grid back from a group, so the trainees no longer see it (close it, hide it).',
      avail: function(){ return !!(openRel() || firstSeen('.check:not(.openbox) [data-rel-go]')); },
      steps: [
        { text: 'Press Take it back, in that group\'s section, beside Open or the time it opens.', aim: openRel, done: { shown: '.check:not(.openbox)' }, skip: { shown: '.check:not(.openbox)' } },
        { text: 'Press Take it back in the box. The grid goes from that group\'s home. Nothing typed is lost.', aim: '.check:not(.openbox) [data-rel-go]', done: { click: '.check:not(.openbox) [data-rel-go]' } }
      ], end: 'It is taken back. Open it again whenever you like.' },
    aims_first: aimsWalk(0), aims_second: aimsWalk(1),
    place_first: placeWalk(0),
    own_material: ownWalk(0),
    their_material: { for: 'See the lessons Lite offered one trainee for TP7 and TP8, with the aims they could have (their material).',
      avail: function(){ return !!firstSeen('.theirs'); },
      steps: [{ text: 'Press Their material, under the trainee\'s name.', aim: '.theirs', done: { click: '.theirs' } }],
      end: 'Their material opens. Help is on that page too.' },
    all_material: { for: 'Open the TP7 and TP8 material page for every trainee.', avail: function(){ return !!firstSeen('.matbtn'); },
      steps: [{ text: function(){ return 'Press ' + tpA() + ' & ' + tpB() + ' material, at the top right.'; }, aim: '.matbtn', done: { click: '.matbtn' } }],
      end: 'The material page opens. Help is on that page too.' },
    back_dashboard: { for: 'Go back (to the page before, or the tutor dashboard).', steps: [
      { text: 'Press Back, at the top left.', aim: '#back', done: { click: '#back' } }], end: 'The page you came from opens, or the dashboard. Help is there too.' }
  };
  var tutorFacts = [
    'The order of the work for a tutor: open the grid to each group with Open for Group, then watch the rows fill in. A tutor can change any row, and can take the grid back if it opened too early.',
    function(){ return closedRel() ? 'What to do next: a group\'s grid is not open yet. Press Open for Group, in its section, when the trainees should start.' : 'Nothing is waiting here: every group\'s grid is open, or set to open. The count beside each group\'s name says how many rows are complete.'; },
    'Lesson plans, TP feedback and marking are not on this page. They open from the tutor dashboard: press Back, at the top left.',
    'This page is the planning grid for the last two TPs, one section a group. Tutors can change any row; each trainee changes only their own.',
    'There is no Save button. A pill, a place or material saves by itself, and the line beside the group\'s button says Saving, then Saved.',
    'Until a group\'s grid is opened, only tutors can see it. The chip says Not open.',
    'Open for Group asks how to open it: Open it now, or Open it on the timetable at a time. Lite suggests the start of a syllabus planning session if the timetable has one.',
    'Fill in by is optional. The box Post it to the course noticeboard when it opens starts ticked, and the post is signed with the tutor\'s name.',
    'A grid set to open at a time shows Opens and the time, with Change, Open it now and Take it back beside it.',
    'Take it back hides the grid from that group\'s home and clears any time set to open it. Nothing typed is lost.',
    'The count beside the group\'s name, such as 0 of 3 rows complete, counts the rows where both aims are chosen for both TPs, and the material is written where a card has the Own material box.',
    'The line of chips above the rows shows the main aims a group has chosen for each TP. Two the same are in gold. Hovering a chip on a laptop lights the cards that chose it.',
    'A Check line on a card is a reminder about the aims, never a block. Same page as someone is the one thing Lite does not save.',
    'Their material, under a trainee\'s name, opens the six lessons Lite offered that trainee, each with what the main aim could be. The trainees never see those aims.',
    'Lite makes the lessons a trainee is offered by itself, the next time a tutor opens this grid or the tutor dashboard, once the trainee has TPs taught or on their TP points.',
    'A tutor can put a trainee in a place someone else already has. A trainee cannot.',
    'Could not save, beside the group, means the change did not reach the course. Try again in a moment.',
    'A group of more than six trainees is flagged in the section. Groups are split on Course admin.'
  ];
  var tutorTips = [
    { id: 'gr-t-timed', after: 'open_grid', text: 'Open it on the timetable holds the noticeboard post back until the same time, so it goes up when the grid opens.' },
    { id: 'gr-t-chips', when: { wide: true }, text: 'Hover a main aim in the chips above the rows to light up the trainees who chose it.' },
    { id: 'gr-t-theirs', when: { shown: '.theirs' }, text: 'Their material shows the aims each offered lesson could have, so you can check what a trainee chose.' },
    { id: 'gr-t-any', after: 'aims_first', text: 'A tutor can tap the pills on any trainee\'s card, the same way the trainee does.' }
  ];

  /* ---- the assessor ---- */
  var assessorGuide = {
    their_material: tutorGuide.their_material, all_material: tutorGuide.all_material,
    back_pack: { for: 'Go back to the assessor pack.', avail: function(){ return !!firstSeen('#hubAkBack'); }, steps: [
      { text: 'Press Back to the assessor pack, at the top left.', aim: '#hubAkBack', done: { click: '#hubAkBack' } }], end: 'The assessor pack opens. Help is there too.' }
  };
  var assessorFacts = [
    'The assessor reads here and changes nothing. Each group has a section: the Teaching order at the top, then a row for each trainee with a card for each of the two TPs.',
    'This page is the planning grid for the last two TPs: the lesson, the place in the teaching order, the main aim and the sub aim each trainee chose. It is read-only on the assessor\'s link.',
    'The trainees choose these themselves. One lesson has a language main aim and the other a skills main aim.',
    'Taught so far, under each name, lists the main aims of the TPs already taught. Not yet lists the ones still to teach.',
    'Teaching order, at the top of each group, shows who teaches first, second and third on each day.',
    'Not chosen yet, on a card, means the trainee has not filled that part in.',
    'Their material, under a name, shows the lessons Lite offered that trainee, with the aims each could have.',
    'The count beside each group\'s name, such as 0 of 3 rows complete, counts the rows where both aims are chosen for both TPs.'
  ];
  var assessorTips = [
    { id: 'gr-a-order', text: 'The Teaching order at the top of each group shows the days and who teaches when.' },
    { id: 'gr-a-theirs', when: { shown: '.theirs' }, text: 'Their material shows the lessons a trainee was offered, next to what they chose.' }
  ];

  var screen = {
    groups: { count: 'section.group' }, rows: { count: 'table.grid tbody tr' },
    can_edit: function(){ return !!firstSeen('.pills'); },
    not_open_yet: { text: '.empty', has: 'not opened' },
    groups_not_open: { count: '.relbar [data-rel][data-on="1"]' }, groups_open: { count: '.relbar [data-rel][data-on="0"]' },
    open_box_showing: { shown: '.openbox' }, same_page_block: { count: '.aimblock' }, check_lines: { count: '.aimwarn:not([hidden])' },
    first_main_aim_chosen: function(){ return mineSet('main', 0); }, second_main_aim_chosen: function(){ return mineSet('main', 1); },
    first_sub_aim_chosen: function(){ return mineSet('sub', 0); }, second_sub_aim_chosen: function(){ return mineSet('sub', 1); },
    place_picker_open: { shown: '.picker' }, fill_in_by_date: { shown: '.rowdue, .dueline' }
  };
  var names = function(){ return qa('.who2 b, .seat:not(.open), .pk, .aimblock b, .tpbox .chosen b').map(function(e){ return (e.textContent || '').replace(/^\d+(st|nd|rd|th)\s*·?\s*/, ''); }); };
  return {
    trainee: { about: 'the TP7 and TP8 planning grid, where each trainee in a group chooses the lesson, the main aim, the sub aim and the place in the teaching order for their last two TPs, and reads the rest of the group\'s choices (the lesson plan itself is written on another page, opened from the trainee\'s home)',
      guide: traineeGuide, facts: traineeFacts, tips: traineeTips, screen: screen, names: names },
    tutor: { about: 'the TP7 and TP8 planning grid, where a tutor opens the grid to each group, sees and changes every trainee\'s lesson, aims and place in the teaching order for the last two TPs',
      guide: tutorGuide, facts: tutorFacts, tips: tutorTips, screen: screen, names: names },
    assessor: { about: 'the TP7 and TP8 planning grid, read-only on the assessor\'s link: the lesson, aims and place in the teaching order each trainee chose for their last two TPs',
      guide: assessorGuide, facts: assessorFacts, tips: assessorTips, screen: screen, names: names },
    /* a volunteer student's link opens the page but there is nothing on it for them */
    volunteer: { about: 'the TP7 and TP8 planning grid, a page for the trainee teachers and their tutors; a volunteer student has nothing to do on it',
      guide: {}, facts: ['This page is for the teachers in training and their tutors. They plan their last lessons here.', 'There is nothing for a student to do on this page. Open the link you were sent again to go to your own page.'], tips: [], screen: {} }
  };
});
