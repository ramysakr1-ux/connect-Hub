/* Help on Oral feedback (40_tp_feedback.html), 30 Nov 2026.
 * The tutor's page for the talk after a TP: the TP line at the top, step 1 the day's activity for the group, step 2 one
 * card per trainee who taught (What worked and To work on, read from the written TP feedback, and what was set in
 * earlier TPs), and five games at the foot. A box on a card can be reworded for the talk; that wording is kept for
 * tutors only and the written feedback is never changed. Tutors only. Every label below is the page's own. */
HubHelpGuides.add('40_tp_feedback', function(h){
  var q = h.q, qa = h.qa;
  var txt = function(sel){ var e = q(sel); return e ? (e.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
  var title = function(){ return txt('#app h1'); };
  var has = function(sel){ return function(){ return !!h.firstSeen(sel); }; };
  var editing = function(){ return !!h.firstSeen('.box.editing textarea'); };
  var gameOpen = function(){ return !!h.firstSeen('.wheel-back .wheel'); };
  var names = function(){
    var out = [];
    qa('.tf-head h2, .step.two small, .tf .note').forEach(function(e){ out.push(e.textContent || ''); });
    try { var r = JSON.parse(localStorage.getItem('connect_roster_v1') || '{}') || {}; Object.keys(r.trainees || {}).forEach(function(k){ out.push((r.trainees[k] || {}).name || ''); }); } catch (e) {}
    try { var s = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}; String(s.tutorNames || '').split(/[,;\n]/).forEach(function(n){ out.push(n); }); } catch (e) {}
    return out.filter(Boolean);
  };
  var cardsOn = function(){ return !!h.firstSeen('#each .tr'); };
  var guide = {
    run_feedback: { for: 'Run the oral feedback for a TP from start to finish (how do I give oral feedback, how do I use this page, where do I start, what do I do here, take me through the feedback talk).', avail: has('.tl button'), steps: [
      { text: { desktop: 'Nobody in this group taught on this day. Press the other group, beside the title, or another TP on the line under the title.', phone: 'Nobody in this group taught on this day. Press the other group, under the title, or another TP on the line of numbers.' },
        aim: function(){ return h.firstSeen('.tabs button[data-group][aria-pressed="false"]') || h.firstSeen('.tl button:not(.today)'); }, snap: title, ok: function(s){ return title() !== s; }, skip: cardsOn },
      { text: 'Start with step 1, the activity for the whole group. Do its three steps with the group. Then say next, or click the activity.', aim: '#activity', done: { click: '#activity' }, settle: true, skip: { not: { shown: '#activity' } } },
      { text: 'Then step 2, a card for each trainee who taught. On each card, say What worked first, then To work on. Then say next, or click the first trainee\'s name.', aim: '#each .tr .tf-head', done: { click: '#each .tr .tf-head' }, settle: true, skip: { not: { shown: '#each .tr' } } },
      { text: 'Under those, Action points from earlier TPs is what to ask about: was it better today? Then say next, or click that point.', aim: '#each .tr .ap', done: { click: '#each .tr .ap' }, settle: true, skip: { not: { shown: '#each .tr .ap' } } }
    ], end: function(){ return cardsOn() ? 'That is the talk, card by card. To put a point in your own words, click its box. For a game, look under Or play a game, at the foot. Nothing here reaches the trainees.'
      : 'When the page shows a day with trainees who taught, step 1 is the activity and step 2 is their cards. Ask me again there.'; } },
    other_tp: { for: 'Open the oral feedback for another TP (an earlier lesson, the next TP, go back a day).', avail: { count: '.tl button', min: 2 }, steps: [
      { text: { desktop: 'Press the TP you want on the line of TPs under the title.', phone: 'Press the number of the TP you want, on the line of numbers under the title.' },
        aim: '.tl button:not(.today)', snap: title, ok: function(s){ return title() !== s; } }
    ], end: 'That TP is on the page now. Its number is ringed on the line.' },
    other_group: { for: 'See the other group\'s feedback (switch group).', avail: { count: '.tabs button[data-group]', min: 2 }, steps: [
      { text: { desktop: 'Press the other group, at the top right, beside the title.', phone: 'Press the other group, under the title.' },
        aim: '.tabs button[data-group][aria-pressed="false"]', snap: title, ok: function(s){ return title() !== s; } }
    ], end: 'The other group is on the page now, at the same TP.' },
    other_day: { for: 'See the other day of this TP, when the TP is taught on two days (the other teaching set).', avail: { count: '.tabs button[data-day]', min: 2 }, steps: [
      { text: { desktop: 'Press the other day, at the top right, beside the title.', phone: 'Press the other day, under the title.' },
        aim: '.tabs button[data-day][aria-pressed="false"]', snap: function(){ return txt('.top small'); }, ok: function(s){ return txt('.top small') !== s; } }
    ], end: 'That day\'s trainees are on the cards now.' },
    change_activity: { for: 'Use a different activity today (another feedback activity, change the activity, a different one for the group).', avail: has('#activity'), steps: [
      { text: 'Press Use a different activity, under the steps of today\'s activity.', aim: '.act details.other > summary', done: { open: '.act details.other' }, skip: { open: '.act details.other' } },
      { text: 'Press the activity you want. It becomes the activity for this group on this TP day, for every tutor.', aim: '.act .chip[data-act]:not(.now)',
        snap: function(){ return txt('#activity h2'); }, ok: function(s){ return !!q('#activity h2') && txt('#activity h2') !== s; } }
    ], end: 'That is today\'s activity now, with its three steps.' },
    edit_box: { for: 'Change the wording on a card for your talk (edit What worked or To work on, put it in my own words).', avail: has('.box[data-box]'), steps: [
      { text: 'Click the What worked box or the To work on box on a trainee\'s card.', aim: '.box[data-box]:not(.editing)', done: { shown: '.box.editing textarea' }, skip: editing },
      { text: 'Change the lines. Each line is one point.', aim: '.box.editing textarea', done: { typed: '.box.editing textarea', min: 5 }, settle: true },
      { text: 'Press Save, under the box.', aim: '.box.editing [data-do="save"]', done: { hidden: '.box.editing' } }
    ], end: 'Your wording is on the card, marked your wording. It is for tutors only, and the written feedback is not changed.' },
    reset_box: { for: 'Go back to the written feedback on a card after changing the wording (undo my wording).', avail: has('.box[data-own="1"]'), steps: [
      { text: 'Click the box that says your wording.', aim: '.box[data-own="1"]', done: { shown: '.box.editing [data-do="reset"]' }, skip: { shown: '.box.editing [data-do="reset"]' } },
      { text: 'Press Use the written feedback again, under the box.', aim: '.box.editing [data-do="reset"]', done: { hidden: '.box.editing' } }
    ], end: 'The box shows the written feedback again.' },
    cancel_edit: { for: 'Stop changing a box without keeping the change (cancel).', avail: editing, steps: [
      { text: 'Press Cancel, under the box.', aim: '.box.editing [data-do="cancel"]', done: { hidden: '.box.editing' } }
    ], end: 'Nothing was changed.' },
    game: { for: 'Play a feedback game with the group (Spin the criteria, Criteria bingo, XO, Roll for it, Flip a card, the wheel).', avail: has('.games .gm'), steps: [
      { text: 'Press one of the games under Or play a game, at the foot of the page.', aim: '.games .gm', done: { click: '.games .gm' } }
    ], end: function(){ return gameOpen() ? 'The game fills the screen. The cross at its top right closes it.' : 'That game did not open. The line on the page says why. Another game may work.'; } },
    close_game: { for: 'Close the game and go back to the cards.', avail: gameOpen, steps: [
      { text: 'Press the cross at the top right of the game.', aim: '.wheel-back .wh-top .x', done: { hidden: '.wheel-back .wheel' } }
    ], end: 'The game is closed. The cards are where you left them.' },
    back: { for: 'Leave this page for the timetable (go back).', avail: has('.wrap > a.back'), steps: [
      { text: 'Press Back, at the top left.', aim: '.wrap > a.back', done: { click: '.wrap > a.back' } }
    ], end: 'The timetable opens. Help is on that page too.' }
  };
  var facts = [
    'This page is for the talk with the group after a TP. The order is on the page: step 1, the activity for the whole group, then step 2, one card for each trainee who taught, What worked first and then To work on. The games at the foot are extra.',
    function(){ return q('#each .empty-group') ? 'Nobody in the group on the page taught on this day, so there is no activity and there are no cards. The other group, beside the title, or another TP on the line under the title, shows a day with cards.' : ''; },
    'The written TP feedback is not written, graded or returned on this page. That is done on the TP feedback form: on the tutor dashboard, press Write feedback on the trainee\'s row. This page only reads it.',
    'There is nothing to send, submit or finish on this page. It is a tutor\'s notes for the talk. The trainees read the written TP feedback once it is returned.',
    'The handover for the next tutor is not written here. It is on the Handover page, opened from the tutor dashboard.',
    'Everything on the cards comes from the written TP feedback: the strengths, the action points and the grade. Nothing on them is made up by Lite.',
    'Trainees never see this page.',
    'Step 1 is the activity for the whole group. Step 2 is one card for each trainee who taught, in the order they taught. The trainees who only observed are named under step 2.',
    'What worked shows up to four strengths and To work on up to four action points, from the written feedback for the TP on the page. Starred points come first, in bold.',
    'Clicking a box changes its wording for your talk, one point per line. Save keeps it for tutors only, and the box then says your wording. The written TP feedback is not changed.',
    'Use the written feedback again, under a box with your wording, puts the written feedback back.',
    'If a card says the TP feedback is not written yet, What worked and To work on appear once the written feedback for that lesson has been started.',
    'Action points from earlier TPs shows the first action point of each of the last three TPs, to ask whether it was better today. Keeps coming back shows a criterion that was in the action points of two TPs or more.',
    'On the first TP after the change of class (TP5 on a course of eight TPs), each card also shows the grades from the TPs before it and the best moment so far. The cards on the Handover page are not shown here.',
    'The activity is chosen for each group and day, never the same one twice in a row, and every tutor sees the same one. Use a different activity changes it for the group. An activity used before says which TP it was used on.',
    'The games are at the foot of the page: Spin the criteria, Criteria bingo, XO, Roll for it and Flip a card. Each fills the screen. The cross at its top right closes it, and so does a click outside the game.',
    'Spin the criteria uses the criteria from the input sessions so far. With no input sessions on the timetable, it does not open, and a line says why. Criteria bingo and XO use the same criteria, and fill the rest of the nine squares with common ones.',
    'The line of TPs under the title opens any TP. The ringed one is on the page now.',
    'The group buttons, beside the title, switch between the groups. When a TP is taught on two days, its days are there too.',
    'The page opens on the latest TP day up to today. The address keeps the day and the group, so a bookmark opens straight on them.',
    'On a demo course, your wording and the activity are kept on this computer only.',
    'There is no print button. Control and P, or Command and P on a Mac, prints the cards without the TP line, the activity choices and the games.',
    'Back, at the top left, goes to the timetable.',
    'Help explains the page. It never writes feedback and never suggests a grade.'
  ];
  var tips = [
    { id: 'of-own', after: 'other_tp', when: { shown: '.box[data-box]' }, text: 'Click a box on a card to put the points in your own words for the talk. The trainee\'s written feedback stays as it was.' },
    { id: 'of-back', after: 'edit_box', text: 'Use the written feedback again, under the box, takes your wording back out at any time.' },
    { id: 'of-again', when: { shown: '.tf .again, .tf .ap' }, text: 'Action points from earlier TPs, on each card, is the place to ask whether last time\'s point was better today.' },
    { id: 'of-mark', after: 'other_group', text: 'The address keeps the day and the group, so a bookmark opens straight on this view.' },
    { id: 'of-game', when: { shown: '.games .gm' }, text: 'Roll for it, Flip a card, Criteria bingo and XO always open. Spin the criteria needs input sessions on the timetable.' }
  ];
  return { tutor: {
    about: 'the Oral feedback page, where a tutor prepares the talk after a TP: the day\'s feedback activity for the group, then one card per trainee who taught with What worked and To work on from the written TP feedback, and feedback games at the foot',
    guide: guide, facts: facts, tips: tips, names: names,
    screen: {
      tp_on_page: function(){ var b = q('.tl button.today'); return b ? parseInt(b.getAttribute('data-tp'), 10) || 0 : 0; },
      groups: { count: '.tabs button[data-group]' }, days_for_this_tp: { count: '.tabs button[data-day]' },
      trainee_cards: { count: '#each .tr' }, boxes_with_feedback: { count: '.box[data-box]' }, boxes_in_your_wording: { count: '.box[data-own="1"]' },
      activity_shown: { shown: '#activity' }, changing_a_box: editing, game_open: gameOpen,
      nobody_taught: { shown: '#each .empty-group' }, no_tp_days: function(){ return !q('.tl') && /no teaching practice days/i.test(txt('#app')); }
    }
  } };
});
