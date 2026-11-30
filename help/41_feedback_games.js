/* Help on the feedback games (41_feedback_games.html), 30 Nov 2026. The games themselves are hub-fbgames.js: each opens
 * full screen over the page (.wheel-back), and nothing in them is saved. Spin the criteria needs input sessions on the
 * timetable; bingo and XO fill their nine squares with a standard set when there are not enough; Roll for it and Flip a
 * card need no criteria at all. A tutor, a trainee and the assessor all see the same page. */
HubHelpGuides.add('41_feedback_games', function(h){
  var q = h.q;
  var open = function(label){ return '.wheel-back .wheel[aria-label="' + label + '"]'; };
  var gameOpen = function(){ return !!q('.wheel-back'); };
  var which = function(){ var w = q('.wheel-back .wheel'); return w ? (w.getAttribute('aria-label') || '') : 'none'; };
  var startStep = function(g, label, name){
    return { text: 'Press ' + name + ', on its card.', aim: '[data-g="' + g + '"]', done: { shown: open(label) }, skip: { shown: open(label) } };
  };
  var crits = function(){ return !!q('.crits span'); };
  var walks = {
    play: { for: 'Play a feedback game with the group, from the start (how do we play, how do I start a game, how do we use this page, where do we start, what do we do here, pick a game).', avail: function(){ return !gameOpen() && !!h.firstSeen('.game-card'); }, steps: [
      { text: function(){ return 'Press the card of the game you want. ' + (crits() ? 'Any of the five works.' : 'Roll for it is a good first one. It needs no criteria.'); },
        aim: function(){ return h.firstSeen('[data-g="dice"]') || h.firstSeen('.game-card'); }, ok: gameOpen },
      { text: function(){ var w = which(); return w === 'Roll for it' ? 'Press Roll, under the die.' : w === 'Spin the criteria' ? 'Press Spin, under the wheel.' : w === 'Flip a card' ? 'Tap a card to turn it over.' : 'Tap a square on the board.'; },
        aim: function(){ return h.firstSeen('#dcRoll') || h.firstSeen('#whSpin') || h.firstSeen('.wheel-back .fc:not(.up)') || h.firstSeen('.wheel-back .board3 .sq'); },
        done: { click: '#dcRoll, #whSpin, [data-fc], .wheel-back .sq' }, skip: function(){ return !gameOpen(); } }
    ], end: function(){ return gameOpen() ? 'Now the group talks about what came up, with one real moment from today\'s lessons. Go on the same way. The cross at the top right closes the game.' : 'That game did not open. Roll for it and Flip a card always open.'; } },
    bingo: { for: 'Play Criteria bingo: nine criteria on a card, each marked went well or next time (bingo game).', steps: [
      startStep('bingo', 'Criteria bingo', 'Criteria bingo'),
      { text: 'Tap a square on the card when the group finds a moment for that criterion.', aim: '.wheel-back .board3 .sq', done: { exists: '.wheel-back .sq.at' } },
      { text: 'Press Went well or Next time, beside the card. On a phone it is under the card.', aim: '.wheel-back [data-mark="w"]', done: { click: '[data-mark="w"], [data-mark="n"]' } }
    ], end: 'Marked. Three went well in a row is bingo. The cross at the top right closes the game.' },
    xo: { for: 'Play XO with two teams (noughts and crosses, tic-tac-toe on the criteria).', steps: [
      startStep('xo', 'XO', 'XO'),
      { text: 'The team whose turn it is taps a square.', aim: '.wheel-back .board3 .sq:not(.tX):not(.tO)', done: { exists: '.wheel-back .sq.at' } },
      { text: 'When they have given a real moment from today, press Good answer. Press Not yet to pass the turn.', aim: '.wheel-back [data-claim="1"]',
        done: { all: [{ exists: open('XO') }, { not: { exists: '.wheel-back .sq.at' } }] } }
    ], end: 'The turn goes to the other team. Three in a row wins.' },
    dice: { for: 'Play Roll for it: roll a die, and each face is a question about today\'s lessons (dice game).', steps: [
      startStep('dice', 'Roll for it', 'Roll for it'),
      { text: 'Press Roll, under the die.', aim: '#dcRoll', done: { click: '#dcRoll' } }
    ], end: 'The question shows beside the die once it stops. On a phone it is under it. Roll again for the next one.' },
    cards: { for: 'Play Flip a card: nine cards face down, each a sentence to finish about a classmate\'s lesson.', steps: [
      startStep('cards', 'Flip a card', 'Flip a card'),
      { text: 'Tap a card to turn it over.', aim: '.wheel-back .fc:not(.up)', done: { click: '[data-fc]' } }
    ], end: 'Finish the sentence about one moment from today. Shuffle again starts over.' },
    wheel: { for: 'Spin the criteria: a wheel of this week\'s criteria, then talk about each one (spin the wheel).', avail: { exists: '.crits span' }, steps: [
      startStep('wheel', 'Spin the criteria', 'Spin the criteria'),
      { text: 'Press Spin, under the wheel.', aim: '#whSpin', done: { click: '#whSpin' } }
    ], end: 'When the wheel stops, the criterion and a question are beside it. On a phone they are under it. Spin again for the next one.' },
    close_game: { for: 'Close a game and go back to the five games (exit, leave the game).', avail: gameOpen, steps: [
      { text: 'Press the cross at the top right of the game.', aim: '.wheel-back .wh-top .x', done: { hidden: '.wheel-back' } }
    ], end: 'The game is closed. Nothing in it was kept.' },
    back: { for: 'Leave this page and go back (home, return, exit).', avail: { any: [{ shown: '#back' }, { shown: '#hubAkBack' }] }, steps: [
      { text: function(){ return h.firstSeen('#hubAkBack') ? 'Press Back to the assessor pack, the green button at the top left.' : 'Press Back, at the top left.'; }, aim: '#hubAkBack, #back', done: { click: '#hubAkBack, #back' } }
    ], end: 'Help is on the next page too.' },
    new_game: { for: 'Start the same game again from the beginning (reset, clear the board, shuffle).', avail: { exists: '#gmNew, #cdNew' }, steps: [
      { text: function(){ return q('#cdNew') ? 'Press Shuffle again, beside the cards.' : 'Press New game, beside the board.'; }, aim: '#gmNew, #cdNew', done: { click: '#gmNew, #cdNew' } }
    ], end: 'It starts again.' }
  };
  var common = [
    'Nothing tapped in a game is saved. Closing a game, or reloading the page, starts it again from nothing.',
    'Nothing from anyone\'s written feedback is on this page.',
    'One person opens a game and shares their screen, or holds up the device. Everyone else talks.',
    'There are five games: Spin the criteria, Criteria bingo, XO, Roll for it and Flip a card.',
    'The criteria come from the input sessions on the course\'s timetable: the ones taught in the last five days, and earlier ones when there are too few.',
    'The little pills under the title are the criteria in focus this week.',
    function(){ return q('.crits span') ? 'Spin the criteria has this week\'s criteria on its wheel.' : 'Spin the criteria needs input sessions on the timetable. There are none yet, so pressing it only says so. The other four games work now.'; },
    'Criteria bingo and XO always have nine squares. When the timetable has fewer criteria, common ones fill the rest.',
    'Roll for it and Flip a card need no criteria, so they work from the first day.',
    function(){ return 'In Criteria bingo, tap a square, then Went well' + (h.who === 'assessor' ? ' or Next time' : ', Next time or Clear') + '. Three went well in a row, across, down or corner to corner, is bingo.'; },
    'In XO, Team X starts. A team takes a square by giving one real moment from today for its criterion. Not yet passes the turn.',
    'A game fills the whole screen. The cross at its top right closes it, and so does a tap on the sand around it.',
    'The wheel holds up to eight criteria. Each spin lands on one not yet used, until all have come up.',
    'New game, beside the board, shows once a game of Criteria bingo or XO is over. In Flip a card, Shuffle again deals the nine cards again.',
    function(){ return h.who === 'assessor' ? '' : 'Back, at the top left, goes to the home page, or to the timetable when the page was opened from there.'; }
  ];
  var tips = function(pfx){ return [
    { id: pfx + '-share', text: 'In a breakout room, one person shares their screen with this page and taps for everyone.' },
    { id: pfx + '-reset', after: 'close_game', text: 'Closing a game wipes it. Leave it open until the group has finished.' },
    { id: pfx + '-bingo', after: 'bingo', when: function(){ return h.who !== 'assessor'; }, text: 'Clear, beside Went well and Next time, takes a mark off a square.' },
    { id: pfx + '-cards', after: 'cards', text: 'Six of the nine cards start with something that worked, and three with something to try.' },
    { id: pfx + '-nocrit', when: { not: { exists: '.crits span' } }, text: 'No criteria yet? Roll for it and Flip a card work without them.' }
  ]; };
  var screen = { game_open: gameOpen, game: which, criteria_this_week: { count: '.crits span' }, wheel_has_criteria: { exists: '.crits span' } };
  var block = function(about, pfx, extra){ return { about: about, guide: walks, facts: common.concat(extra || []), tips: tips(pfx), screen: screen }; };
  return {
    trainee: block('the "Feedback games" page, where trainees play a game together after teaching practice to talk about the lessons against this week\'s criteria: Spin the criteria, Criteria bingo, XO, Roll for it and Flip a card', 'fg-t', [
      'Your tutor has the same games on the TP feedback screen.',
      'This page is for talking about the lessons after teaching practice, in your TP group. The order: one person shares their screen, presses a game\'s card and taps for everyone. The group talks. The cross closes the game at the end.',
      'There is nothing to write, turn in or finish on this page. Nothing here is marked or kept, and no tutor sees what was tapped.',
      'To read your TP feedback, go to your home page and open the card called Teaching practice feedback. Self-evaluation is a card on the home page too. Neither is on this games page.']),
    tutor: block('the trainees\' "Feedback games" page, the same five games a tutor has on the TP feedback screen, for trainees to play in a group after teaching practice', 'fg-tu', [
      'This is the trainees\' own copy of the games on the tutor\'s TP feedback screen. The two are the same games.',
      'This page is for the trainees to talk about the lessons after teaching practice. The order: one person shares their screen, presses a game\'s card and taps for everyone. The group talks. A tutor can open any game here to try it.',
      'A tutor\'s own page for the feedback talk is called Oral feedback. To open it, go to the tutor dashboard and press Oral feedback, or open the feedback session on the timetable. It has the trainees\' cards and these same games.',
      'Nothing is written, graded or returned on this page, and nothing tapped is kept. The written TP feedback is written on the TP feedback form, from the tutor dashboard.']),
    assessor: block('the "Feedback games" page, where trainees play a game together after teaching practice to talk about the lessons against this week\'s criteria', 'fg-a', [
      'The assessor sees the same page as the trainees. Nothing on it is a record.', 'Back to the assessor pack, the green button at the top left, goes to the assessor\'s pack.',
      'This page is where trainees play a game after teaching practice to talk about the lessons. For the assessor there is nothing to do here: it shows what the trainees have. Any game can be opened and tried, and nothing is kept.',
      'The trainees\' grades, written TP feedback and portfolios are not on this page. They are in the assessor\'s pack.'])
  };
});
