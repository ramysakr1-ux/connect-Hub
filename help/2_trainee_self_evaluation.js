/* Help on the trainee's self-evaluation (2_trainee_self_evaluation.html), 30 Nov 2026.
 * A trainee's own page: Help says where things are and how the page works. It never writes, checks, rewords or judges
 * the self-evaluation (Cambridge: the work is their own). Every label and place below is read from the page. The sheet's
 * boxes change with the stage of the course, so each walk is offered only when its box is on the screen. */
HubHelpGuides.add('2_trainee_self_evaluation', function(h){
  var q = h.q, qa = h.qa, seen = h.seen, active = h.active, dialog = h.dialog;
  var v = function(sel){ var e = q(sel); return e ? String(e.value || '') : ''; };
  var chars = function(t){ return String((t && t.value) || '').replace(/[•\s]/g, '').length; };
  var locked = function(){ var e = q('#turnStatus'); return !!(e && e.classList.contains('show')); };
  var notOpen = function(){ return /first/.test((q('#loadedInfo') || {}).textContent || ''); };
  var canWrite = function(){ return !locked() && !notOpen(); };
  var on = function(sel){ return function(){ return canWrite() && seen(q(sel)); }; };
  var focusIn = function(sel){ var a = active(); try { return !!(a && a.closest && a.closest(sel)); } catch (e) { return false; } };
  /* a row's boxes, by column: in a list, the row with the cursor, else the first row whose first box is empty */
  var rowsOf = function(list){ return qa('#' + list + ' > div'); };
  var rowNow = function(list){ var a = active(), r = a && a.closest ? a.closest('#' + list + ' > div') : null; if (r) return r;
    var all = rowsOf(list); return all.filter(function(x){ var t = q('textarea', x); return t && !chars(t); })[0] || all[all.length - 1] || null; };
  var cell = function(list, i){ return function(){ var r = rowNow(list); return r ? qa('textarea', r)[i] || null : null; }; };
  var colChars = function(list, i){ return function(){ return rowsOf(list).reduce(function(n, r){ return n + chars(qa('textarea', r)[i]); }, 0); }; };
  var inCol = function(list, i){ return function(){ var a = active(), r = a && a.closest ? a.closest('#' + list + ' > div') : null; return !!r && qa('textarea', r)[i] === a; }; };
  /* write in one column of a list: click its box, then write */
  var colSteps = function(list, i, label, what){ return [
    { text: function(){ var l = typeof label === 'object' ? (window.innerWidth <= 640 ? label.phone : label.desktop) : label; return 'Click the box ' + l + '.'; }, aim: cell(list, i), done: inCol(list, i), skip: inCol(list, i) },
    { text: what || 'Write it in your own words.', aim: function(){ return inCol(list, i)() ? active() : cell(list, i)(); }, snap: colChars(list, i), ok: (function(f){ return function(s){ return f() >= s + 8; }; })(colChars(list, i)), settle: true }
  ]; };
  var box = function(sel, where){ return [
    { text: 'Click the box ' + where + '.', aim: sel, done: { focus: sel }, skip: { focus: sel } },
    { text: 'Write it in your own words.', aim: sel, done: { typed: sel, min: 8 }, settle: true }
  ]; };
  var aimChosen = function(){ return !!q('#aimYN button[aria-checked="true"]'); };
  var carried = function(){ return qa('#apList .ap-row.sv5-carried').length; };
  var answered = function(){ return qa('#apList .ap-row.sv5-answered').length; };
  var allRows = function(){ return qa('#stList > div, #wkList > div, #apList > div').length; };
  var written = function(r){ return qa('textarea', r).some(function(t){ return chars(t) > 0; }); };
  var heading = function(sel, fb){ var e = q(sel); return e ? (e.textContent || fb) : fb; };
  var nextLine = function(){ return /After the course/.test(heading('#nextH', '')) ? 'under After the course, at the end of the page' : 'under What do you want to work on in the next TP?, at the end of the page'; };

  /* Before the plan is turned in the page disables every button, Print and Say something too (a page bug, reported).
     The common walks for those two are offered here only when their button can be pressed. */
  var live = function(sel){ var e = h.firstSeen(sel); return !!(e && !e.disabled); };
  /* THE WHOLE JOB (Ramy, 30 Nov 2026: "the basic questions should be covered"): every part of the sheet that is on the
     screen, top to bottom. The parts change with the stage of the course, so the steps are the ones on this sheet; a part
     already written is passed over. Never more than seven steps. */
  var has = function(sel){ return chars(q(sel)) > 0; };
  var one = function(sel, text){ return { text: text, aim: sel, done: { typed: sel, min: 8 }, settle: true, skip: function(){ return has(sel); } }; };
  var col0 = function(list, text){ var n = colChars(list, 0); return { text: text, aim: cell(list, 0), snap: n, ok: function(s){ return n() >= s + 8; }, settle: true, skip: function(){ return n() > 0; } }; };
  var apOpen = function(){ return q('#apList .ap-row.sv5-carried:not(.sv5-answered) .ap-did'); };
  var wholeSteps = function(){
    var st = [], on = function(sel){ return seen(q(sel)); };
    if (on('#nFocus')) st.push(one('#nFocus', 'Start at the top. Write in the box under This TP\'s focus.'));
    if (on('#sWell')) st.push(one('#sWell', 'Answer the first question, What went to plan?, in the box under it.'));
    if (on('#sNot')) st.push(one('#sNot', 'Answer What didn\'t go as planned, and why?, in the box under it.'));
    if (on('#sLearn')) st.push(one('#sLearn', 'Answer What evidence did you see that the learners had learned?, in the box under it.'));
    if (on('#sDiff')) st.push(one('#sDiff', 'Answer What would you do differently if you taught it again?, in the box under it.'));
    if (on('#aimYN')) st.push({ text: 'Click Yes, Partly or No under Did you achieve your main aim? The box under it, How do you know?, is for your reasons.', aim: '#aimYN button',
      snap: function(){ var b = q('#aimYN button[aria-checked="true"]'); return b ? b.dataset.v : ''; }, ok: function(s){ var b = q('#aimYN button[aria-checked="true"]'); return !!b && b.dataset.v !== s; }, skip: aimChosen });
    if (on('#nLearner')) st.push(one('#nLearner', 'Write about one learner from the lesson, in the box under One learner.'));
    if (on('#nErrSaid')) st.push(one('#nErrSaid', 'Write what the learner said, in the first box under One error you heard. The next two boxes ask what you did, and what else you could have done.'));
    if (on('#nChWhat')) st.push(one('#nChWhat', 'Write what you chose or adapted, in the first box under Your choices. The next two boxes ask why, and whether it worked.'));
    if (on('#nChanged')) st.push(one('#nChanged', 'Write in the box under What you changed during the lesson.'));
    if (on('#stList')) st.push(col0('stList', 'Write a strength in the box under Strength, in the Strengths card. The next box asks where it showed in the lesson.'));
    if (on('#wkList')) st.push(col0('wkList', 'Write what did not go as planned, in the To work on card. The next boxes ask why it happened, and what you would do instead.'));
    if (on('#apList')) st.push({ text: 'Under Your action points from the last TP, write what you did about each point, in the box What I did about it.',
      aim: function(){ return apOpen() || q('#apList .ap-did'); }, done: { typed: '#apList .ap-did', min: 8 }, settle: true, skip: function(){ return !apOpen(); } });
    if (on('#sNext')) st.push(one('#sNext', 'Last, write in the box ' + nextLine() + '.'));
    return st;
  };
  var guide = {
    how_to_write: { for: 'Write the self-evaluation from start to finish (how do I write it, how do I fill this in, how do I do this, where do I start, what do I do here, take me through the page).',
      steps: function(){ return canWrite() ? wholeSteps() : []; },
      end: function(){
        if (locked()) return 'This self-evaluation is already turned in, so nothing can be written here now. It opens again only if your tutor reopens it. Your tutor\'s feedback is next, from your home page.';
        if (notOpen()) return 'This page is not open yet. It opens once your lesson plan, or your material, has gone to your tutor. Press Back, at the top left, and open the lesson plan from your home page.';
        return 'Those are the parts of this sheet. ' + (seen(q('#prevBtn')) && !carried() ? 'Bring in last TP\'s action points brings in the points your tutor starred. ' : '') + 'When it is written, press Turn in, at the bottom left.'; } },
    say_something: { for: 'Tell Ramy something about Lite: a mistake on the page, an idea, a complaint (Say something, your opinion matters).', avail: function(){ return live('.say-pill'); }, steps: [
      { text: 'Scroll to the foot of the page and press Say something.', aim: '.say-pill', done: { click: '.say-pill' } }
    ], end: 'Write it in the box that opens, then send it. No name is kept.' },
    print: { for: 'Print this page, or save it as a PDF.', avail: function(){ return live('#pdfBtn'); }, steps: [
      { text: 'Press Print / Save as PDF, in the bottom bar.', aim: '#pdfBtn', done: { click: '#pdfBtn' } }
    ], end: 'In the print window, choose Save as PDF as the printer to keep a file.' },
    turn_in: { for: 'Turn in the self-evaluation so your tutor has it (submit it, send it, hand it in, I have finished).', avail: function(){ return canWrite() && seen(q('#turnInBtn')); },
      steps: [
        { text: 'Press Turn in, at the bottom left. Your tutor gets your self-evaluation, and you cannot change it until they reopen it.', aim: '#turnInBtn',
          done: function(){ return !!dialog() || locked(); } },
        { text: 'You have not written much yet, so the box asks first. Press Turn in anyway, or Cancel to go back and write.', aim: '.confirm-overlay .confirm-action',
          done: function(){ return !dialog(); }, skip: function(){ return !dialog(); } }
      ], end: function(){
        if (dialog()) return 'It is not turned in yet.';
        return locked() ? 'It is turned in. Your tutor has it now. If your tutor\'s feedback is back, you can read it now, from your home page.' : 'It is not turned in. Nothing was sent.'; } },
    open_plan: { for: 'Look at your lesson plan for this TP while you write (open the plan).', avail: { shown: '#planLine a' },
      steps: [
        { text: 'Press Open your plan, in the line at the top under Self-evaluation. It opens in a new tab.', aim: '#planLine a', done: { click: '#planLine a' } }
      ], end: 'Your plan is open in a new tab. This page stays where it was, and Help is on the plan page too.' },
    go_home: { for: 'Go back to your home page (leave the self-evaluation).', steps: [
      { text: 'Press Back, at the top left. Nothing is lost.', aim: '.board > a.back', done: { click: '.board > a.back' } }
    ], end: 'You are on your home page. Help is there too.' },
    focus: { for: 'Write about this TP\'s focus (the focus from the peer observation).', avail: on('#nFocus'),
      steps: box('#nFocus', 'under This TP\'s focus, at the top'), end: 'It is in, and it saves by itself.' },
    went_to_plan: { for: 'Answer What went to plan?', avail: on('#sWell'), steps: box('#sWell', 'under What went to plan?'), end: 'It is in, and it saves by itself.' },
    not_as_planned: { for: 'Answer What didn\'t go as planned, and why?', avail: on('#sNot'), steps: box('#sNot', 'under What didn\'t go as planned, and why?'), end: 'It is in, and it saves by itself.' },
    evidence: { for: 'Answer What evidence did you see that the learners had learned?', avail: on('#sLearn'), steps: box('#sLearn', 'under What evidence did you see that the learners had learned?'), end: 'It is in, and it saves by itself.' },
    differently: { for: 'Answer What would you do differently if you taught it again?', avail: on('#sDiff'), steps: box('#sDiff', 'under What would you do differently if you taught it again?'), end: 'It is in, and it saves by itself.' },
    main_aim: { for: 'Say whether you achieved your main aim (Yes, Partly or No) and how you know.', avail: on('#aimYN'),
      steps: [
        { text: 'Click Yes, Partly or No, under Did you achieve your main aim?', aim: '#aimYN button', snap: function(){ var b = q('#aimYN button[aria-checked="true"]'); return b ? b.dataset.v : ''; },
          ok: function(s){ var b = q('#aimYN button[aria-checked="true"]'); return !!b && b.dataset.v !== s; }, skip: aimChosen },
        { text: 'Click the box under How do you know?', aim: '#nLearn', done: { focus: '#nLearn' }, skip: { focus: '#nLearn' } },
        { text: 'Write it in your own words.', aim: '#nLearn', done: { typed: '#nLearn', min: 8 }, settle: true }
      ], end: 'It is in. Clicking the chosen answer again clears it.' },
    one_learner: { for: 'Write about one learner from the lesson (One learner).', avail: on('#nLearner'), steps: box('#nLearner', 'under One learner'), end: 'It is in, and it saves by itself.' },
    one_error: { for: 'Write up one error you heard: what the learner said, what you did, what else you could have done.', avail: on('#nErrSaid'),
      steps: [
        { text: 'Write what the learner said in the first box under One error you heard.', aim: '#nErrSaid', done: { typed: '#nErrSaid', min: 6 }, settle: true },
        { text: { desktop: 'Write what you did in the middle box, What you did.', phone: 'Write what you did in the next box, What you did.' }, aim: '#nErrDid', done: { typed: '#nErrDid', min: 6 }, settle: true },
        { text: { desktop: 'Write what else you could have done in the last box, on the right.', phone: 'Write what else you could have done in the last box.' }, aim: '#nErrCould', done: { typed: '#nErrCould', min: 6 }, settle: true }
      ], end: 'All three are in.' },
    choices: { for: 'Write about your choices: what you chose or adapted for these learners, why, and whether it worked.', avail: on('#nChWhat'),
      steps: [
        { text: 'Write what you chose or adapted in the first box under Your choices.', aim: '#nChWhat', done: { typed: '#nChWhat', min: 6 }, settle: true },
        { text: 'Write why, in the Why box.', aim: '#nChWhy', done: { typed: '#nChWhy', min: 6 }, settle: true },
        { text: 'Write whether it worked, in the Did it work? box.', aim: '#nChWorked', done: { typed: '#nChWorked', min: 6 }, settle: true }
      ], end: 'All three are in.' },
    changed: { for: 'Write what you changed during the lesson (when you left your plan).', avail: on('#nChanged'), steps: box('#nChanged', 'under What you changed during the lesson'), end: 'It is in, and it saves by itself.' },
    strength: { for: 'Write a strength and where it showed in the lesson.', avail: on('#stList'),
      steps: colSteps('stList', 0, 'under Strength, in the Strengths card').concat(colSteps('stList', 1, { desktop: 'beside it, Where it showed in the lesson', phone: 'under it, Where it showed in the lesson' })),
      end: 'It is in. Writing in the last row adds an empty one under it for the next.' },
    to_work_on: { for: 'Write a point to work on: what did not go as planned, why it happened, and what you would do instead.', avail: on('#wkList'),
      steps: colSteps('wkList', 0, 'under What did not go as planned, in the To work on card').concat(colSteps('wkList', 1, 'Why it happened')).concat(colSteps('wkList', 2, 'What I would do instead')),
      end: 'It is in. Writing in the last row adds an empty one under it for the next.' },
    bring_action_points: { for: 'Bring in the action points your tutor starred on your last TP (carry them forward).', avail: on('#prevBtn'),
      steps: [
        { text: 'Press Bring in last TP\'s action points, in Your action points from the last TP.', aim: '#prevBtn', done: { click: '#prevBtn' } }
      ], end: function(){ return /brought in from/.test((q('#status') || {}).textContent || '') ? 'They are in, each in its own row, with the box What I did about it beside each.' : 'Nothing came in. The line in the bottom bar says why.'; } },
    action_answer: { for: 'Say what you did about an action point from your last TP (What I did about it).', avail: on('#apList .ap-did'),
      steps: [
        { text: { desktop: 'Click the box What I did about it, beside the action point.', phone: 'Click the box What I did about it, under the action point.' },
          aim: function(){ return q('#apList .ap-row.sv5-carried:not(.sv5-answered) .ap-did') || qa('#apList .ap-did').filter(function(t){ return !chars(t); })[0] || q('#apList .ap-did'); },
          done: { focus: '#apList .ap-did' }, skip: { focus: '#apList .ap-did' } },
        { text: 'Write what you actually did about it.', aim: function(){ return focusIn('#apList .ap-did') ? active() : q('#apList .ap-did'); }, done: { typed: '#apList .ap-did', min: 8 }, settle: true }
      ], end: 'It is in. The point turns from gold to teal once it has an answer.' },
    next_tp: { for: 'Write what you want to work on in the next TP (or after the course, on the last TP).', avail: on('#sNext'),
      steps: function(){ return box('#sNext', nextLine()); }, end: 'It is in, and it saves by itself.' },
    remove_row: { for: 'Take out a row: a strength, a point to work on or an action point (delete a row).', avail: function(){ return canWrite() && allRows() > 1; },
      steps: [
        { text: { desktop: 'Press the cross at the right end of the row. It goes at once, with what is written in it.', phone: 'Press the cross at the top right of the row. It goes at once, with what is written in it.' },
          aim: function(){ var a = active(), r = a && a.closest ? a.closest('#stList > div, #wkList > div, #apList > div') : null;
            if (!r) { var all = qa('#stList > div, #wkList > div, #apList > div').filter(seen); r = all.filter(written)[0] || all[0]; } return r ? q('.del-btn', r) : null; },
          snap: function(){ return qa('#stList > div, #wkList > div, #apList > div'); }, ok: function(s){ return (s || []).some(function(r){ return !r.isConnected; }); } }
      ], end: 'The row is gone, and the others are numbered again.' }
  };

  var facts = [
    'This page is where you look back on one TP you taught. Work down the page: this TP\'s focus, the questions, your action points from the last TP, and what to work on next. Then press Turn in, at the bottom left.',
    function(){ return locked() ? 'This self-evaluation is already turned in, so nothing can be written on this page now. It opens again only if your tutor reopens it. The notebook is for notes, not for the self-evaluation. Your tutor\'s feedback is next, from your home page.'
      : notOpen() ? 'The next thing to do is on the lesson plan page: this page opens once your plan, or your material, has gone to your tutor. Back, at the top left, goes to your home page.'
      : 'What is left to do is any empty box on the page. Empty rows in the lists are fine. The last thing is Turn in, at the bottom left.'; },
    'Your tutor\'s feedback and the lesson grade are not on this page. They are on your home page, under Teaching practice feedback, and open once this self-evaluation is turned in. Nothing is attached on this page.',
    'There is no Save button. The self-evaluation saves by itself a moment after you type, and Saved automatically shows in the bottom bar.',
    function(){ return /material/.test((q('#loadedInfo') || {}).textContent || '') ? 'The self-evaluation opens once you have sent your material to your tutor, from the lesson plan page.' : 'The self-evaluation opens once your lesson plan for this TP is turned in.'; },
    function(){ return notOpen() ? 'Until it opens, nothing on this page can be pressed or typed in, Print included. Back, at the top left, still works.' : ''; },
    'Turn in, at the bottom left, gives your tutor your self-evaluation. After that you cannot change it until your tutor reopens it for you. There is no Take it back on this page.',
    'Turn in asks first only when almost nothing is written. Otherwise it turns in at once.',
    'When your tutor\'s feedback is back, a line beside Turn in says it is waiting. Turning in the self-evaluation opens it.',
    'Your tutor reads your self-evaluation with your plan, and can comment on it in your feedback. Your tutor\'s feedback page can show what you have written before you turn it in.',
    'A row taken out, or action points brought in, are saved with the next thing you type. Type in any box before you leave the page.',
    'The questions follow the stage of the course. Each sheet opens with this TP\'s focus. TP1 and TP2: four questions. TP3 and TP4: main aim, strengths, to work on. TP5 and TP6: main aim, one learner, one error, to work on. TP7 and TP8: main aim, your choices, what you changed, to work on.',
    'A self-evaluation you have already started keeps the questions it started with.',
    'This TP\'s focus, at the top, is the focus you watched your classmates for in that TP\'s peer observation. On TP8 you choose the focus yourself.',
    'On TP8 the last box asks for three things you will keep working on after the course.',
    'Bring in last TP\'s action points brings in only the points your tutor starred, from the last TP whose feedback you can read. If none came back starred, the bottom bar says so. Press it once: pressing it again adds the same points a second time.',
    'If an action point did not come in, write it yourself in Action point set last time.',
    'Each list keeps an empty row at its end. Writing in it adds the next row. Empty rows are left out of what your tutor sees.',
    'Open your plan, in the line at the top, opens this TP\'s lesson plan in a new tab.',
    'Enter starts a new bullet in the boxes that use bullets.',
    'Type a slash and carry on typing in any box, and the phonemic symbols show under it.',
    function(){ return window.hubDemoLocked && window.hubDemoLocked() ? 'This is a demo course, so printing and downloading are turned off.' : 'Print / Save as PDF, in the bottom bar, makes the self-evaluation into a document to print or save.'; },
    function(){ return locked() && /Your plan is now for/.test((q('#turnStatus') || {}).textContent || '') ? 'This is your last TP\'s self-evaluation. You can write the next one once your tutor has returned that TP\'s feedback.' : 'Dictate is not on this page. The self-evaluation is written in your own words.'; },
    'Help explains this page. It never writes, checks or judges your self-evaluation.'
  ];
  var tips = [
    { id: 'se-spare', after: 'strength', text: 'Writing in the last empty row adds another row under it. Empty rows are left out.' },
    { id: 'se-spare2', after: 'to_work_on', text: 'Writing in the last empty row adds another row under it. Empty rows are left out.' },
    { id: 'se-plan', when: { shown: '#planLine a' }, text: 'Open your plan, at the top, puts your plan in a new tab beside this one.' },
    { id: 'se-aim', after: 'main_aim', when: { shown: '#aimBox' }, text: 'Your main aim from your plan shows above Yes, Partly and No.' },
    { id: 'se-env', when: { shown: '#sv5Env' }, text: 'Your feedback is back. It opens as soon as this self-evaluation is turned in.' }
  ];
  return { trainee: {
    about: 'the trainee\'s "Self-evaluation" page, where a trainee looks back on one teaching practice they taught (questions that follow the stage of the course, their action points from the last TP, and what to work on next) and turns it in to their tutor',
    guide: guide, facts: facts, tips: tips,
    names: function(){ var m = ((q('#sv5Env') || {}).textContent || '').match(/^(\S+?)[’']s feedback/); return m && m[1] !== 'Your' ? [m[1]] : []; },
    screen: {
      turned_in: locked, open_to_write: function(){ return !notOpen(); },
      four_questions: function(){ return seen(q('#sWell')); }, focus_card: function(){ return seen(q('#focusCard')); },
      main_aim_card: function(){ return seen(q('#aimYN')); }, main_aim_chosen: aimChosen,
      one_learner_card: function(){ return seen(q('#cardLearner')); }, choices_card: function(){ return seen(q('#cardChoices')); },
      action_points_carried: carried, action_points_answered: answered,
      feedback_waiting: function(){ return seen(q('#sv5Env')); }
    }
  } };
});
