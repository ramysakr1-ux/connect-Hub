/* Help on the tutor's assignment marking page (10_tutor_assignment_marking.html), 30 Nov 2026.
 * The page has one layout now (read, mark, return: renderNew and the mkn helpers). What it shows depends on where the
 * script stands: not submitted (a draft), waiting to be marked (submitted or resubmitted), returned (closed, a
 * resubmission needed, returned unmarked), and the second marker's page (another tutor, every criterion marked).
 * Below 1080px the Marking panel is a sheet that opens from the bar at the foot, and Return moves into that bar. */
HubHelpGuides.add('10_tutor_assignment_marking', function(h){
  var q = h.q, qa = h.qa, seen = h.seen, dialog = h.dialog;
  var narrow = function(){ return window.innerWidth < 1080; };
  var txt = function(sel){ var e = q(sel); return e ? (e.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
  /* where the script stands, read from what the page drew */
  var marking = function(){ return !!q('#mkPanel button.mkn-met'); };
  var returned = function(){ return !!q('#mkPanel .mkn-fixed') && !q('#mknSign') && !q('#mkPanel .mkn-caph'); };
  var draft = function(){ return !!q('.mkn-solo'); };
  var secondPage = function(){ return !!q('#mkPanel .mkn-caph'); };
  var canSign = function(){ return !!q('#mknSign'); };
  var outcome = function(){ return txt('#mkPanel .mkn-outcome'); };
  var panelUp = function(){ var p = q('#mkPanel'); return !!(p && p.classList.contains('open')); };
  var sheetOn = function(id){ var w = q('#mknSheet'); return !!(w && !w.hidden && q('#mknSheet [data-sheet="' + id + '"]')); };
  var anySheet = function(){ var w = q('#mknSheet'), b = q('#mknBring'); return !!((w && !w.hidden) || (b && !b.hidden)); };
  var menuOpen = function(){ var m = q('#mknMenu'); return !!(m && !m.hidden); };
  var marks = function(){ return qa('#mkPanel .mkn-met.on, #mkPanel .mkn-not.on').length; };
  var cards = function(){ return qa('#mkPanel .mkn-card').length; };
  var markState = function(){ return qa('#mkPanel .mkn-card').map(function(c){ return q('.mkn-met.on', c) ? 'm' : q('.mkn-not.on', c) ? 'n' : '-'; }).join(''); };
  var openBox = function(){ return qa('#mkPanel textarea[data-crit-comment]').filter(function(t){ return !t.hidden; })[0] || null; };
  var returnOn = function(){ var b = q('#saveBtn'); return !!(b && !b.disabled); };
  var me = function(){ try { return String(localStorage.getItem('chub:tutorName') || '').replace(/\s+/g, ' ').trim(); } catch (e) { return ''; } };
  var firstName = function(){ return txt('#mknFirstIs').replace(/^1st marker · /, '').replace(/Change$/, '').trim(); };
  var mineFirst = function(){ var a = firstName().toLowerCase(), b = me().toLowerCase(); return !!a && a === b; };
  var nameSheet = function(){ return sheetOn('name'); };
  var where = function(desk, ph){ return function(){ return narrow() ? ph : desk; }; };

  /* the panel is a sheet on a phone or a tablet: it comes up from the bar at the foot first */
  var panelStep = { text: 'Tap the bar at the foot of the screen. It opens the marks.', aim: '#mknOpen',
    ok: function(){ return panelUp(); }, skip: function(){ return !narrow() || panelUp(); } };
  var moreStep = { text: where('Press More, at the top right.', 'Press More, at the top right of the screen.'), aim: '#mknMore',
    ok: menuOpen, skip: menuOpen };
  /* the name Lite asks for when it has none for this tutor: one box, then its own button */
  var nameSteps = function(then){
    return [
      { text: 'Lite needs your name first. Write or choose your name in the box.', aim: '#mknNameIn', done: { typed: '#mknNameIn', min: 3 },
        skip: function(){ return !nameSheet() || (q('#mknNameIn') || {}).value; } },
      { text: then, aim: '#mknNameSave', ok: function(){ return !nameSheet(); }, skip: function(){ return !nameSheet(); } }
    ];
  };

  var guide = {
    /* THE WHOLE JOB (Ramy, 30 Nov 2026: Help "wouldn't tell me how to actually mark an assignment ... which is the most
       important part on this page"): read and comment on the words, mark each criterion, the overall comment. */
    how_to_mark: { for: 'Mark this assignment from start to finish (how do I mark it, where do I start, how does marking work, take me through marking).', avail: function(){ return marking() && !!q('#mkWork .mloc .readonly'); }, steps: [
      { text: 'Read the work from the top. When you want to comment, click a word, or drag over a phrase.', aim: '#mkWork .mloc .readonly',
        ok: function(){ return seen(q('#mkSelBar')) || seen(q('#mkEditor')); }, skip: function(){ return seen(q('#mkEditor')); } },
      { text: 'Press Comment in the dark bar. Or Good, for a tick.', aim: '#mkSelBar .sb-main',
        snap: function(){ var w = q('#mkWork'); return w ? w.innerHTML : ''; }, ok: function(s){ var w = q('#mkWork'); return seen(q('#mkEditor')) || (!!w && w.innerHTML !== s); }, skip: function(){ return seen(q('#mkEditor')); } },
      { text: 'Write the comment as a hint or a question.', aim: '#meText', done: { typed: '#meText', min: 10 }, settle: true, skip: function(){ return !seen(q('#mkEditor')); } },
      { text: 'Choose Good or To work on, then press Save.', aim: '#mkEditor .me-save', ok: function(){ return !seen(q('#mkEditor')); }, skip: function(){ return !seen(q('#mkEditor')); } },
      panelStep,
      { text: where('Now mark each criterion Met or Not met, on the cards on the right.', 'Now mark each criterion Met or Not met, on the cards.'),
        aim: function(){ var c = qa('#mkPanel .mkn-card').filter(function(x){ return !q('.mkn-met.on, .mkn-not.on', x); })[0]; return c ? q('.mkn-met', c) : q('#mkPanel .mkn-card'); },
        ok: function(){ return cards() > 0 && marks() >= cards(); }, skip: function(){ return cards() > 0 && marks() >= cards(); } },
      { text: 'Write the overall comment, under Overall comment.', aim: '#comment', done: { typed: '#comment', min: 15 }, settle: true }
    ], end: 'That is the marking. Comment on more words as you read. When you are ready, Return sends it to the trainee.' },
    second_comment: { for: 'As the second marker, comment on the trainee\'s words (highlight a phrase and add a comment, add what the 1st marker missed, double marking).', avail: function(){ return secondPage() && !!q('#mkWork .mloc .readonly'); }, steps: [
      { text: 'Click a word in the work, or drag over a phrase.', aim: '#mkWork .mloc .readonly',
        ok: function(){ return seen(q('#mkSelBar')); }, skip: function(){ return seen(q('#mkSelBar')) || seen(q('#mkEditor')); } },
      { text: 'Press Comment, in the dark bar over the words.', aim: '#mkSelBar .sb-main', ok: function(){ return seen(q('#mkEditor')); }, skip: function(){ return seen(q('#mkEditor')); } },
      { text: 'Write the comment in the box.', aim: '#meText', done: { typed: '#meText', min: 10 }, settle: true },
      { text: 'Press Save, at the bottom of the box.', aim: '#mkEditor .me-save', ok: function(){ return !seen(q('#mkEditor')); } }
    ], end: 'Your comment sits beside those words with your initials. The marks stay the 1st marker\'s.' },
    mark: { for: 'Mark a criterion Met or Not met (tick a criterion, grade the assignment criterion by criterion).', avail: marking, steps: [
      panelStep,
      { text: function(){ var all = cards() > 0 && marks() >= cards();
          return all ? 'Every criterion has a mark. To change one, press the other word on its card.'
            : narrow() ? 'Press Met or Not met on a criterion card.' : 'Press Met or Not met on a criterion card, in the Marking panel on the right.'; },
        aim: function(){ var c = qa('#mkPanel .mkn-card').filter(function(x){ return !q('.mkn-met.on, .mkn-not.on', x); })[0];
          if (c) return q('.mkn-met', c); var d = q('#mkPanel .mkn-card'); return d ? q('.mkn-met:not(.on), .mkn-not:not(.on)', d) : null; },
        snap: markState, ok: function(s){ return markState() !== s; } }
    ], end: function(){ var n = marks(), N = cards(); return n >= N ? 'Every criterion is marked. Return is lit now.' : n + ' of ' + N + ' marked. Pressing the same word again takes a mark off.'; } },
    criterion_comment: { for: 'Write a comment on one criterion (say why it is met or not met).', avail: marking, steps: [
      panelStep,
      { text: 'Press Add a comment, on the criterion card.', aim: '#mkPanel [data-mkncomment]', ok: function(){ return !!openBox(); }, skip: function(){ return !!openBox(); } },
      { text: 'Write the comment in the box.', aim: function(){ return openBox() || q('#mkPanel [data-mkncomment]'); }, done: { typed: '#mkPanel textarea[data-crit-comment]', min: 10 }, settle: true }
    ], end: 'It keeps as you type. The trainee reads it once the work is returned.' },
    overall: { for: 'Write the overall comment for the trainee (general comment, feedback on the whole assignment).', avail: function(){ return !!q('#comment'); }, steps: [
      panelStep,
      { text: where('Click the box under Overall comment, at the foot of the Marking panel.', 'Tap the box under Overall comment, at the foot of the marks.'), aim: '#comment', done: { focus: '#comment' }, skip: { focus: '#comment' } },
      { text: 'Write the comment.', aim: '#comment', done: { typed: '#comment', min: 15 }, settle: true }
    ], end: 'It keeps as you type. Nothing reaches the trainee until you press Return.' },
    comment_text: { for: 'Comment on the trainee\'s words in the work (a margin comment, highlight a phrase, a comment beside the text).', avail: function(){ return marking() && !!q('#mkWork .mloc .readonly'); }, steps: [
      { text: 'Click a word in the work. Click it twice quickly for its paragraph. You can also drag over a phrase.', aim: '#mkWork .mloc .readonly',
        ok: function(){ return seen(q('#mkSelBar')); }, skip: function(){ return seen(q('#mkSelBar')) || seen(q('#mkEditor')); } },
      { text: 'Press Comment, in the dark bar over the words.', aim: '#mkSelBar .sb-main', ok: function(){ return seen(q('#mkEditor')); }, skip: function(){ return seen(q('#mkEditor')); } },
      { text: 'Write the comment in the box.', aim: '#meText', done: { typed: '#meText', min: 10 }, settle: true },
      { text: 'Press Save, at the bottom of the box.', aim: '#mkEditor .me-save', ok: function(){ return !seen(q('#mkEditor')); } }
    ], end: 'The comment sits beside those words. The trainee reads it after Return.' },
    tick: { for: 'Give the trainee\'s words a tick for something done well, or mark a typo (Good, tick, highlight a typo).', avail: function(){ return marking() && !!q('#mkWork .mloc .readonly'); }, steps: [
      { text: 'Click a word in the work. Click it twice quickly for its paragraph. You can also drag over a phrase.', aim: '#mkWork .mloc .readonly',
        ok: function(){ return seen(q('#mkSelBar')); }, skip: function(){ return seen(q('#mkSelBar')); } },
      /* any change to the work counts: a second Good on ticked words adds to their count, not a new mark */
      { text: 'Press Good in the dark bar for a tick, or Typo to highlight it.', aim: '#mkSelBar .sb-good',
        snap: function(){ var w = q('#mkWork'); return w ? w.innerHTML : ''; }, ok: function(s){ var w = q('#mkWork'); return !!w && w.innerHTML !== s; } }
    ], end: 'Marked on the words. Press Good again on the same words for another tick.' },
    return_it: { for: 'Return the marked assignment to the trainee (send it back, give it back, release the marks and the feedback, finish marking, I am done marking).', avail: function(){ return marking() && !!q('#saveBtn'); }, steps: [
      { text: panelStep.text, aim: panelStep.aim, ok: panelStep.ok, skip: function(){ return returnOn() || !narrow() || panelUp(); } },
      { text: where('Return lights up once every criterion has a mark. Mark each one Met or Not met, on the cards on the right.', 'Return lights up once every criterion has a mark. Mark each one Met or Not met, on the cards.'),
        aim: function(){ var c = qa('#mkPanel .mkn-card').filter(function(x){ return !q('.mkn-met.on, .mkn-not.on', x); })[0]; return c ? q('.mkn-met', c) : q('#mkPanel .mkn-card'); },
        ok: returnOn, skip: returnOn },
      { text: function(){ return (narrow() ? 'Press Return, in the bar at the foot.' : 'Press Return, at the top right. It carries the trainee\'s first name.') + ' The trainee then sees the marks, the comments and the outcome.'; }, aim: '#saveBtn',
        ok: function(){ return !q('#saveBtn') || nameSheet(); } }
    ].concat(nameSteps('Press Save and return it. The trainee then sees the marks.')),
    end: function(){ return q('#saveBtn') ? 'It is not returned yet.' : 'It is returned. The outcome is ' + (outcome() || 'on the panel') + '.'; } },
    return_unmarked: { for: 'Send the work back without marking it, with a reason (return unmarked, it is incomplete, missing a section).', avail: function(){ return !!q('[data-mknmenu="unmarked"]'); },
      why_not: 'Return unmarked is offered only while the work is waiting to be marked, under More. This work is not waiting to be marked now.', steps: [
      moreStep,
      { text: 'Press Return unmarked, in the menu. The reason box opens holding your overall comment.', aim: '[data-mknmenu="unmarked"]', ok: function(){ return sheetOn('unmarked'); }, skip: function(){ return sheetOn('unmarked'); } },
      { text: 'Write the reason in the box. The trainee reads it.', aim: '#mknWhy', done: { typed: '#mknWhy', min: 10 }, settle: true,
        skip: function(){ return sheetOn('unmarked') && String((q('#mknWhy') || {}).value || '').trim().length >= 10; } },
      { text: 'Press Return unmarked, at the bottom of the box. It goes straight back to the trainee.', aim: '#unmarkedBtn', ok: function(){ return !sheetOn('unmarked'); } }
    ], end: function(){ return q('#saveBtn') ? 'It is still with you. Nothing was sent.' : 'It is back with the trainee. It does not use their one resubmission.'; } },
    preview: { for: 'See what the trainee will get before returning it (preview as the trainee).', avail: function(){ return !!q('[data-mknmenu="preview"]'); }, steps: [
      moreStep,
      { text: 'Press Preview, in the menu.', aim: '[data-mknmenu="preview"]', ok: function(){ return sheetOn('preview') || seen(q('#mkPreview')); } }
    ], end: 'This is their page as it will look after Return. Nothing is saved. Close puts it away.' },
    more_time: { for: 'Give this trainee more time (an extension, move their deadline, change the due date for one person).',
      avail: function(){ return !!q('#extAt') || !!q('#mknMenu [data-mknmenu="time"]'); },
      steps: function(){
        if (h.firstSeen('#extAt')) return [
          { text: 'Choose the new deadline in the date box. It offers three days after the deadline now set.', aim: '#extAt', done: { any: [{ edited: '#extAt' }, { click: '#extAt' }] } },
          { text: function(){ return 'Press ' + (txt('#extSet') || 'Give more time') + ', beside the date.'; }, aim: '#extSet', ok: function(){ return /Saved/.test(txt('.extsaved')); } }
        ];
        return [
          moreStep,
          { text: 'Press Give more time, in the menu.', aim: '#mknMenu [data-mknmenu="time"]', ok: function(){ return sheetOn('time'); }, skip: function(){ return sheetOn('time'); } },
          { text: 'Choose the new deadline in the date box.', aim: '#mknExtAt', done: { any: [{ edited: '#mknExtAt' }, { click: '#mknExtAt' }] } },
          { text: function(){ return 'Press ' + (txt('#mknExtSet') || 'Give more time') + ', beside the date.'; }, aim: '#mknExtSet', ok: function(){ return !sheetOn('time'); } }
        ];
      },
      end: 'The new deadline is for this trainee only. Everyone else keeps theirs.' },
    take_back: { for: 'Change the marking after it was returned (take it back, reopen it, unreturn, correct a mark).', avail: function(){ return !!q('#mknTakeBack'); },
      why_not: function(){ return q('.mkn-takeback') ? 'The trainee has already opened the returned work, so it stays with them until they send it again. Then it comes back to marking.' : 'Take it back shows only on work that is marked and returned. This work is not returned yet, so the marking can still be changed.'; }, steps: [
      { text: 'Press Take it back, under the marks. A box asks first.', aim: '#mknTakeBack', ok: function(){ return !!dialog() || marking(); } },
      { text: 'Press Take it back in the box. The trainee stops seeing the feedback until you return it again.', aim: '.confirm-overlay .confirm-action',
        ok: function(){ return !dialog(); }, skip: function(){ return !dialog(); }, settle: 2500 }
    ], end: function(){ return marking() ? 'It is back with you. Change what you need, then press Return again.' : 'It is still returned. A message says why when the trainee has started on it, or the course could not be reached.'; } },
    first_marker: { for: 'Put my name as the 1st marker (take the script, claim it, say who marked it).', avail: function(){ return !!q('#mknFirst'); }, steps: [
      { text: 'Press 1st marker, take it, in the row of pills under the name.', aim: '#mknFirst', ok: function(){ return !!q('#mknFirstIs') || nameSheet(); } }
    ].concat(nameSteps('Press Save and take it.')), end: 'Your name is on the record as the 1st marker.' },
    change_first_marker: { for: 'Change the name of the 1st marker, or take my name off it.', avail: function(){ return !!q('#mknFirstChange'); }, steps: [
      { text: function(){ return mineFirst() ? 'Press Change, on the 1st marker pill. It takes your name off.' : 'Press Change, on the 1st marker pill. Your name goes in its place.'; },
        aim: '#mknFirstChange', snap: function(){ return txt('#mknPills'); }, ok: function(s){ return txt('#mknPills') !== s || nameSheet(); } }
    ].concat(nameSteps('Press Save and take it.')), end: function(){ return q('#mknFirst') ? 'No name is on it now. 1st marker, take it, puts one back.' : 'The 1st marker is changed.'; } },
    own_work: { for: 'Check whether it is the trainee\'s own work (plagiarism check, copied, similarity, AI).', avail: function(){ return !!q('#mknOwn'); }, steps: [
      { text: 'Press the Own work pill, in the row under the name. Lite reads; it decides nothing.', aim: '#mknOwn', ok: function(){ return sheetOn('own'); } }
    ], end: 'The box says what each of the three passes found. Nothing reaches the trainee unless you attach it.' },
    guidelines: { for: 'Read the marking guidelines for this assignment (how to mark it, what a Met answer looks like, standardization).', avail: function(){ return !!q('#mknGuide'); }, steps: [
      { text: 'Press Marking guidelines, at the left under the name.', aim: '#mknGuide', ok: function(){ return sheetOn('guide'); } }
    ], end: 'They are for the tutors only. Close puts them away.' },
    declaration: { for: 'See what the trainee declared (the own-work declaration, whether they used AI).', avail: function(){ return !!q('#mknDecl'); }, steps: [
      { text: 'Press the AI pill, in the row under the name. It says Did not use AI or Used AI.', aim: '#mknDecl', ok: function(){ return sheetOn('decl'); } }
    ], end: 'Each line of the declaration is there, ticked or not, with what they said about AI.' },
    things_to_check: { for: 'See what Lite flagged before marking (requirements, things to check, materials missing, sources missing).', avail: function(){ return !!q('#mknReq'); }, steps: [
      { text: function(){ return 'Press the amber pill that says ' + (txt('#mknReq') || 'what to check') + ', in the row under the name.'; }, aim: '#mknReq', ok: function(){ return sheetOn('req'); } }
    ], end: 'These are requirements, not criteria. They say whether the work is ready to mark, not whether it passes.' },
    materials: { for: 'Open the tasks, answer keys or files the trainee attached.', avail: function(){ return !!q('#mknTasks'); }, steps: [
      { text: function(){ return 'Press ' + (txt('#mknTasks') || 'Tasks and answer keys') + ', at the left under the name.'; }, aim: '#mknTasks', ok: function(){ return sheetOn('tasks'); } }
    ], end: 'Each one opens in a new tab.' },
    chosen_text: { for: 'Read the text the trainee chose.', avail: function(){ return !!q('#mknTextLink'); }, steps: [
      { text: 'Click the letter under Text chosen, in their work.', aim: '#mknTextLink', ok: function(){ return sheetOn('text'); } }
    ], end: 'Only the text they chose is shown. Close puts it away.' },
    bring_back: { for: 'Bring back comments made elsewhere (paste marks from a document, import a Word file with comments).', avail: function(){ return !!q('#mknMenu [data-mknmenu="bring"]'); }, steps: [
      moreStep,
      { text: 'Press Bring comments back, in the menu.', aim: '#mknMenu [data-mknmenu="bring"]', ok: function(){ var b = q('#mknBring'); return !!(b && !b.hidden); }, skip: function(){ var b = q('#mknBring'); return !!(b && !b.hidden); } },
      { text: 'Paste the marked reply into the box. For a Word file, press Bring back a Word file instead.', aim: '#xText',
        ok: function(){ var d = q('#xDone'); return !!(d && seen(d) && (d.textContent || '').trim()); }, settle: true }
    ], end: 'The line under the box says what came back and where it went. The outcome still comes from the marks.' },
    copy_work: { for: 'Copy the work to read or mark it somewhere else.', avail: function(){ return !!q('#xCopy'); }, steps: [
      moreStep,
      { text: 'Press Copy the work, in the menu.', aim: '#xCopy', done: { click: '#xCopy' } }
    ], end: 'It is copied with a frame for the marks. Bring comments back, in the same menu, reads it back in.' },
    sign: { for: 'Second-mark this script from start to finish: write the second marker\'s comment, agree and sign as the 2nd marker (double marking, how do I second mark this).', avail: canSign, steps: [
      panelStep,
      { text: where('Write a comment for the trainee in the Second marker box, at the foot of the panel.', 'Write a comment for the trainee in the Second marker box, at the foot of the marks.'), aim: '#mknSecond', done: { typed: '#mknSecond', min: 10 }, settle: true,
        skip: function(){ return String((q('#mknSecond') || {}).value || '').trim().length >= 10; } },
      { text: 'Press I agree, and sign. Your name and today\'s date go on the record.', aim: '#mknSign', ok: function(){ return !!dialog() || !q('#mknSign') || !!q('#mkPanel .mkn-sec-msg'); } },
      { text: 'Press Sign in the box, to sign under that name.', aim: '.confirm-overlay .confirm-action', ok: function(){ return !dialog(); }, skip: function(){ return !dialog(); } }
    ], end: function(){ return q('#mknSign') || q('#mkPanel .mkn-sec-msg') ? 'Not signed. The line in the panel says why.' : 'Signed. Your name and today\'s date are on the record as the 2nd marker.'; } },
    set_a5: { for: 'Set Assignment 5 for this trainee (the plagiarism reflection).', avail: function(){ return !!q('#a5SetBtn'); }, steps: [
      moreStep,
      { text: 'Press Set Assignment 5, at the foot of the menu. A box asks first.', aim: '#a5SetBtn', ok: function(){ return !!dialog(); } },
      { text: 'Press Set Assignment 5 in the box. It shows in their list once this work is returned.', aim: '.confirm-overlay .confirm-action', ok: function(){ return !dialog(); }, skip: function(){ return !dialog(); } }
    ], end: function(){ return q('#a5WithdrawBtn') || !q('#a5SetBtn') ? 'Assignment 5 is set for this trainee.' : 'Assignment 5 is not set. Nothing was changed.'; } },
    withdraw_a5: { for: 'Withdraw Assignment 5 for this trainee (take it off, set by mistake).', avail: function(){ return !!q('#a5WithdrawBtn'); }, steps: [
      moreStep,
      { text: 'Press Withdraw Assignment 5, at the foot of the menu. A box asks first.', aim: '#a5WithdrawBtn', ok: function(){ return !!dialog(); } },
      { text: 'Press Withdraw in the box. It is offered only while nothing is submitted for it.', aim: '.confirm-overlay .confirm-action', ok: function(){ return !dialog(); }, skip: function(){ return !dialog(); } }
    ], end: function(){ return q('#a5WithdrawBtn') ? 'Assignment 5 is still set. Nothing was changed.' : 'Assignment 5 is withdrawn for this trainee.'; } },
    open_marks: { for: 'See the marks and the criteria on a phone (open the Marking panel).', avail: function(){ return narrow() && !!q('#mknOpen') && !panelUp(); }, steps: [
      { text: 'Tap the bar at the foot of the screen.', aim: '#mknOpen', ok: panelUp }
    ], end: 'Done, at the top of the marks, puts them away again.' },
    next_trainee: { for: 'Go to the next trainee\'s work on this assignment.', avail: function(){ return !!q('.mkn-go[aria-label="Next"][data-mkngo]'); }, steps: [
      { text: 'Press Next, the arrow pointing right, at the top beside the name.', aim: '.mkn-go[aria-label="Next"]', ok: function(){ return false; } }
    ], end: 'Help is on that page too.' },
    previous_trainee: { for: 'Go back to the previous trainee\'s work on this assignment.', avail: function(){ return !!q('.mkn-go[aria-label="Previous"][data-mkngo]'); }, steps: [
      { text: 'Press Previous, the arrow pointing left, at the top beside the name.', aim: '.mkn-go[aria-label="Previous"]', ok: function(){ return false; } }
    ], end: 'Help is on that page too.' },
    print: { for: 'Print the marked record, or save it as a PDF.', avail: function(){ return !!q('#mknPrint'); }, steps: function(){
      var inMenu = !!q('#mknMenu #mknPrint');
      return (inMenu ? [moreStep] : [panelStep]).concat([
        { text: inMenu ? 'Press Print / Save as PDF, in the menu. The record opens in a new tab.' : 'Press Print / Save as PDF, under the marks. The record opens in a new tab.', aim: '#mknPrint', done: { click: '#mknPrint' } }
      ]); }, end: 'In the new tab, press Print / Save as PDF. Help is on that page too.' },
    back: { for: 'Leave the marking and go back (to the dashboard, to the list of assignments).', steps: function(){
      if (h.firstSeen('#mknAll')) return [{ text: 'Press Back, at the top left.', aim: '#mknAll', ok: function(){ return false; } }];
      if (q('#mknAll2')) return [moreStep, { text: 'Press Back, at the top of the menu.', aim: '#mknAll2', ok: function(){ return false; } }];
      return [{ text: function(){ var b = h.firstSeen('#app a[data-back], .board > a.back'); return 'Press ' + (b ? (b.textContent || '').trim() : 'Back to dashboard') + ', at the top.'; }, aim: '#app a[data-back], .board > a.back', ok: function(){ return false; } }]; }, end: 'Help is on that page too.' }
  };

  var facts = [
    'This page is where a tutor marks one trainee\'s written assignment. The order of the work: read it and comment on the words (click a word, then Comment or Good), mark each criterion Met or Not met on the cards, write the overall comment, then press Return.',
    'The marks, the comments on the criteria and the overall comment keep the moment they are made. There is no Save for them.',
    'A comment on the trainee\'s words keeps when Save, in its own box, is pressed.',
    'The trainee sees nothing until Return is pressed: no mark, no comment, no outcome.',
    'Return lights up once every criterion has Met or Not met. Nothing else holds it back.',
    'The outcome comes from the marks. All met is a Pass. Any Not met on a first submission is Resubmission needed, or a Fail once the one resubmission is used.',
    'On a resubmission, any Not met is a Fail (on resubmission). Each criterion card shows the first round\'s mark and comment.',
    'Pressing Met or Not met again on the same card takes the mark off.',
    'With the keyboard: M marks the current criterion met, N not met, and J and K move between criteria. They do nothing while the cursor is in a box.',
    'In a comment box on the work, Control or Command and Enter saves it.',
    'Return unmarked, in More, sends the work straight back with a reason. It does not use the trainee\'s one resubmission.',
    'Preview, in More, shows the trainee\'s own page as it will look after Return, once every criterion is marked. Before that it shows a summary of the marks so far. Nothing is saved.',
    'To take an extension off, open Give more time and press Remove beside the date.',
    'In the Own work box, Attach to the record puts a passage on the record that the trainee and the assessor read. Not a concern sets it aside, and the other tutors see that too.',
    'Lite gives the second marker\'s page only to a tutor whose name it knows on this computer, who is not the 1st marker, once every criterion is marked. The pill 2nd marker, not signed, goes to the box.',
    'Previous and Next, the arrows at the top, move between everyone who has turned this assignment in, by group and then by name.',
    'The 1st marker is whoever presses 1st marker, take it, or whoever presses Return when nobody took it. Opening the page never sets it.',
    'A second tutor who opens a fully marked script gets the second marker\'s page: they read the work and the marks, can highlight words and comment on them, and then sign. Their comments carry their initials. They never change the marks.',
    'There is no button to send a script for double marking. Once the 1st marker has marked every criterion, the script opens as second marking for the other tutor.',
    'Own work runs three passes when its pill is pressed: other work on Lite, the web, then close paraphrase. It marks nothing and names nobody, and nothing reaches the trainee unless it is attached to the record.',
    'Marking guidelines are for the tutors and the assessor. A trainee never sees them. For the center\'s own assignments they are written on the assignment editor, under Marking guidance.',
    'Take it back brings a returned script back to marking. A Pass or a Fail can always be taken back. Work sent back for resubmission, or returned unmarked, only while the trainee has not started on it.',
    'Give more time, in More, is for this trainee only. It is offered while the work is not in, or is back with the trainee.',
    'Where the course has a center folder, a finished script is filed there as a PDF. Print / Save as PDF opens the same record.',
    function(){ return narrow() ? 'On a narrow screen the marks are in a sheet: the bar at the foot opens it, and Done at its top puts it away. Return sits in that bar too.' : 'The work is on the left and the Marking panel, with a card for each criterion, is on the right.'; },
    function(){
      if (!q('#mknBar')) return /Which trainee/.test(txt('#app')) ? 'No trainee is chosen. Open the marking from the dashboard or the trainee tracker.' : 'There is nothing to mark here: the assignment is not set up, or Assignment 5 is not set for this trainee.';
      if (draft()) return 'This trainee has not submitted this assignment yet, so there is nothing to mark, and nothing to do here until they submit it.';
      if (secondPage()) return 'This is the second marker\'s page: the marks are the 1st marker\'s and cannot be changed here. What to do: read the work and the marks, comment on words if you wish, write the Second marker comment, then press I agree, and sign.';
      if (returned()) return 'This script is marked and returned, so the marking is done. The marks are fixed. Take it back, while it is offered, is the way to change them. The arrows at the top go to the next trainee.';
      if (!marking()) return '';
      var n = marks(), N = cards(), c = q('#comment'), written = !!(c && c.value.trim());
      return 'This script is waiting to be marked: ' + n + ' of ' + N + ' criteria have a mark. What to do next: ' + (n < N ? 'mark the rest Met or Not met, ' + (written ? '' : 'write the overall comment, ') + 'then press Return.' : written ? 'press Return. It sends the marks and comments to the trainee.' : 'write the overall comment, then press Return.'); }
  ];
  var tips = [
    { id: 'mk-keys', after: 'mark', text: 'M and N mark the current criterion, and J and K move between criteria, without the mouse.' },
    { id: 'mk-click3', after: 'comment_text', text: 'One click takes a word. Two quick clicks take its paragraph, and three the whole answer.' },
    { id: 'mk-tie', after: 'comment_text', text: 'A number under Tie to criterion, in the dark bar, puts the comment under that criterion as evidence.' },
    { id: 'mk-preview', when: { exists: '[data-mknmenu="preview"]' }, text: 'Preview, in More, shows exactly what the trainee will get before you press Return.' },
    { id: 'mk-arrows', when: { exists: '.mkn-go[data-mkngo]' }, text: 'The arrows at the top go to the next trainee without going back to the list.' }
  ];
  return { tutor: {
    about: 'the tutor\'s assignment marking page, where a tutor reads one trainee\'s written assignment, marks each criterion Met or Not met, writes comments on the criteria, on the work and an overall comment, and returns it to the trainee',
    guide: guide, facts: facts, tips: tips,
    names: function(){ var n = [txt('.mkn-name'), firstName()]; qa('.mkn-go[title]').forEach(function(b){ n.push(b.getAttribute('title')); }); qa('#mknPills .mkn-pill').forEach(function(p){ var m = /2nd marker · ([^·]+)/.exec(p.textContent || ''); if (m) n.push(m[1]); }); return n; },
    screen: {
      waiting_to_mark: marking, returned: returned, not_submitted: draft, second_marker_page: secondPage, can_sign: canSign,
      criteria: cards, marked: marks, return_lit: returnOn,
      overall_comment_written: function(){ var c = q('#comment'); return !!(c && c.value.trim()); },
      outcome: function(){ return outcome().replace(/[^A-Za-z() ]/g, '').slice(0, 30); },
      first_marker_set: function(){ return !!q('#mknFirstIs'); }, first_marker_is_me: mineFirst,
      own_work_checked: function(){ return !!q('#mknOwn') && !/not checked/.test(txt('#mknOwn')); },
      marks_open_on_phone: function(){ return narrow() ? panelUp() : true; }, a_box_is_open: anySheet
    }
  } };
});
