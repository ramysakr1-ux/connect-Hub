/* Help on the tutor's TP feedback form (3_tutor_feedback.html), 29-30 Nov 2026. Moved here from hub-help.js when Help
 * went onto every page; the walks are the ones checked against this form on 29 Nov. */
HubHelpGuides.add('3_tutor_feedback', function(h){
  var q = h.q, qa = h.qa, seen = h.seen, active = h.active, words = h.words, dialog = h.dialog;
  var val = function(id){ var e = document.getElementById(id); return e ? (e.value || '') : ''; };
  var LISTS = ['lSP', 'lAP', 'lST', 'lAT'];
  var rows = function(ids){ var n = 0; ids.forEach(function(id){ qa('#' + id + ' .pt-text').forEach(function(p){ if (words(p)) n++; }); }); return n; };
  var chars = function(ids){ var n = 0; ids.forEach(function(id){ qa('#' + id + ' .pt-text').forEach(function(p){ n += words(p); }); }); return n; };
  var tags = function(){ return qa('.pt-text .tag[data-c]').length; };
  var stars = function(){ return qa('#lAP .star.on, #lAT .star.on').length; };
  var returned = function(){ return seen(q('#turnStatus #reopenBtn')); };
  var planIn = function(){ return seen(q('#seen')); };
  var planSent = function(){ var e = q('#loadedInfo .st'); return !!(e && e.classList.contains('in') && /^Plan turned in/.test(e.textContent || '')); };
  var stageBox = function(){ return q('#seenBody .prow .tcol textarea.tc'); };
  var pastTP = function(){ var e = q('#turnStatus'); return !!(e && e.classList.contains('show') && /^Editing TP/.test(e.textContent || '')); };
  var railOpen = function(){ var f = q('#railFold'); return !f || !!f.open; };
  var bullets = function(ids){ var n = 0; ids.forEach(function(id){ qa('#' + id + ' .pt-text').forEach(function(p){ (p.textContent || '').split('•').forEach(function(x){ if (x.replace(/[ \s]/g, '')) n++; }); }); }); return n; };
  var inPoint = function(ids){ var a = active(); return !!(a && a.closest && a.classList.contains('pt-text') && ids.some(function(id){ return !!a.closest('#' + id); })); };
  var blankPoint = function(ids){ return inPoint(ids) && words(active()) === 0; };
  var planOpen = function(){ var b = q('#seenBody'); return !!(b && b.style.display !== 'none' && seen(b)); };
  var wide = h.wide;
  var railOff = function(){ return document.body.classList.contains('rail-off'); };
  var planChars = function(){ var n = 0; qa('#seenBody textarea.tc').forEach(function(t){ n += (t.value || '').replace(/[•\s]/g, '').length; }); return n; };
  var typeTag = function(){ return !wide() || railOff() || !railOpen(); };
  var emptyLine = function(a, b){ return q('#' + a + ' .pt:last-child .pt-text') || q('#' + b + ' .pt:last-child .pt-text'); };
  var writeSteps = function(teach, plan, name){
    return [
      { text: 'Click the empty line under Teaching, ' + name + '. For a point about the plan, use the one under Planning.', aim: function(){ return emptyLine(teach, plan); },
        ok: function(){ return blankPoint([teach, plan]); }, skip: function(){ return blankPoint([teach, plan]); } },
      { text: 'Write the point.', aim: function(){ return inPoint([teach, plan]) ? active() : emptyLine(teach, plan); },
        snap: function(){ return chars([teach, plan]); }, ok: function(s){ return chars([teach, plan]) >= s + 12; }, settle: 3000 }
    ];
  };
  var reopenSteps = [
    { text: 'This feedback has been returned. Press Reopen for edits, at the top of the page.', aim: function(){ return q('#reopenBtn'); },
      ok: function(){ return !!dialog() || !returned(); }, reload: 'The form is open again. Make your change, then press Return. Press Help if you want me.' },
    { text: 'Press Reopen for edits in the box that opened. The page opens again, ready to change.', aim: function(){ return q('.confirm-overlay .confirm-action'); },
      ok: function(){ return false; }, skip: function(){ return !dialog(); }, reload: 'The form is open again. Make your change, then press Return. Press Help if you want me.',
      abort: function(){ return !dialog() && returned() ? 'It is still returned. Nothing was changed.' : null; } }
  ];
  /* A walk that writes cannot start on a returned form: it becomes "reopen it first". */
  var writes = function(steps){ return function(){ return returned() ? reopenSteps : steps; }; };
  var reopenEnd = function(e){ return function(){ return returned() ? 'The form is open again.' : (typeof e === 'function' ? e() : e); }; };
  var wholeSteps = [
      { text: 'First look at the plan. Press Show, on What they planned.', aim: function(){ return q('#seenToggle'); }, ok: planOpen, skip: function(){ return !planIn() || planOpen() || !seen(q('#seenToggle')); } },
      { text: 'Write a strength on the empty line under Teaching, Strengths. A strength about the plan goes under Planning.', aim: function(){ return emptyLine('lST', 'lSP'); },
        snap: function(){ return chars(['lST', 'lSP']); }, ok: function(s){ return chars(['lST', 'lSP']) >= s + 12; }, skip: function(){ return rows(['lST', 'lSP']) > 0; }, settle: 3000 },
      { text: 'Write an action point on the empty line under Teaching, Action points. It is something for the trainee to work on.', aim: function(){ return emptyLine('lAT', 'lAP'); },
        snap: function(){ return chars(['lAT', 'lAP']); }, ok: function(s){ return chars(['lAT', 'lAP']) >= s + 12; }, skip: function(){ return rows(['lAP', 'lAT']) > 0; }, settle: 3000 },
      { text: 'Click the star at the right of the action point that matters most. A starred point goes to the trainee\'s next TP.',
        aim: function(){ var s = qa('#lAT .pt, #lAP .pt').filter(function(p){ return words(q('.pt-text', p)) && q('.star:not(.on)', p); })[0]; return s ? q('.star', s) : q('#lAT'); },
        snap: stars, ok: function(s){ return stars() > s; }, skip: function(){ return stars() > 0 || rows(['lAP', 'lAT']) === 0; } },
      { text: 'Click the grade under Lesson grade: Above standard, To standard or Not to standard. The grade is your decision.', aim: function(){ return q('#gv2'); },
        snap: function(){ return val('fGrade'); }, ok: function(s){ var v = val('fGrade'); return !!v && v !== s; }, skip: function(){ return !!val('fGrade') || !seen(q('#gv2')); } },
      { text: 'Write the overall comment in the box under Overall comment.', aim: function(){ return q('#tOverall'); },
        snap: function(){ return val('tOverall').length; }, ok: function(s){ return val('tOverall').length >= s + 15; }, skip: function(){ return val('tOverall').trim().length > 0; }, settle: 3000 }
  ];
  var guide = {
    /* THE WHOLE JOB (Ramy, 30 Nov 2026: "the most basic question ... how do I mark this ... it doesn't give the full answer"):
       read the plan, a strength, an action point, its star, the grade, the overall comment. Return is its own walk. */
    how_to_feedback: { for: 'Write the feedback on this trainee\'s lesson, start to finish: what to fill in, in what order (how do I do the feedback, fill in this form, where do I start, what do I do here). Not for returning it, and not for another trainee.',
      steps: function(){ return returned() ? [] : wholeSteps; },
      end: function(){ return returned() ? 'This feedback is already written and returned to the trainee. To change it, press Reopen for edits, at the top of the page.'
        : 'Those are the parts of the form. Add more points as you need. When it is ready, press Return, at the bottom left. Nothing reaches the trainee before that.'; } },
    strength: { for: 'Write a strength: something the trainee did well, in the plan or in the lesson.',
      steps: writes(writeSteps('lST', 'lSP', 'Strengths')), end: reopenEnd('The strength is in. It saves by itself.') },
    action: { for: 'Write an action point: something for the trainee to work on.',
      steps: writes(writeSteps('lAT', 'lAP', 'Action points')), end: reopenEnd('The action point is in. A star sends it to their next TP.') },
    tag: { for: 'Tag a point with a criterion (link a strength or an action point to a criterion, add a code such as 5f).', steps: writes([
      { text: 'Click into the point you want to tag.', aim: function(){ return q('.pt-text'); }, ok: function(){ return inPoint(LISTS); }, skip: function(){ return inPoint(LISTS); } },
      { text: function(){ return typeTag() ? 'Type the code of the criterion, then a space. For example, 5f and a space.' : 'Click the criterion in the Criteria list, on the right.'; },
        aim: function(){ return typeTag() ? (inPoint(LISTS) ? active() : null) : q('#railList'); }, snap: tags, ok: function(s){ return tags() > s; } }
    ]), end: reopenEnd('Tagged. A point can carry more than one criterion.') },
    star: { for: 'Star an action point so that it goes to the trainee\'s next TP (make it a priority, carry it forward).', steps: writes([
      { text: 'First write an action point, under Action points.', aim: function(){ return emptyLine('lAT', 'lAP'); }, ok: function(){ return rows(['lAP', 'lAT']) > 0; }, skip: function(){ return rows(['lAP', 'lAT']) > 0; }, settle: 3000 },
      { text: 'Click the star at the right of the action point.', aim: function(){ var s = qa('#lAT .pt, #lAP .pt').filter(function(p){ return words(q('.pt-text', p)) && q('.star:not(.on)', p); })[0]; return s ? q('.star', s) : q('#lAT'); },
        snap: stars, ok: function(s){ return stars() > s; } }
    ]), end: reopenEnd('Starred. It goes to their next TP when the feedback is returned.') },
    plan_comment: { for: 'Comment on a stage of the trainee\'s lesson plan.', avail: function(){ return planIn() && !!stageBox(); }, steps: writes([
      { text: 'Press Show, on What they planned.', aim: function(){ return q('#seenToggle'); }, ok: planOpen, skip: planOpen },
      { text: function(){ return window.innerWidth <= 640 ? 'Click the empty box under the stage.' : 'Click the Your comment box beside the stage.'; }, aim: stageBox,
        ok: function(){ var a = active(); return !!(a && a.matches && a.matches('#seenBody textarea.tc')); }, skip: function(){ var a = active(); return !!(a && a.matches && a.matches('#seenBody textarea.tc')); } },
      { text: 'Write your comment.', aim: function(){ var a = active(); return a && a.matches && a.matches('#seenBody textarea.tc') ? a : stageBox(); }, snap: planChars, ok: function(s){ return planChars() >= s + 8; }, settle: 3000 }
    ]), end: reopenEnd('It is saved with the feedback.') },
    grade: { for: 'Give or change the lesson grade.', steps: writes([
      { text: 'Click a grade under Lesson grade: Above standard, To standard or Not to standard.', aim: function(){ return q('#gv2'); }, snap: function(){ return val('fGrade'); }, ok: function(s){ var v = val('fGrade'); return !!v && v !== s; } }
    ]), end: reopenEnd('The grade is set. Clicking it again clears it.') },
    overall: { for: 'Write the overall comment.', steps: writes([
      { text: 'Click the box under Overall comment.', aim: function(){ return q('#tOverall'); }, ok: function(){ return active() === q('#tOverall'); }, skip: function(){ return active() === q('#tOverall'); } },
      { text: 'Write your comment.', aim: function(){ return q('#tOverall'); }, snap: function(){ return val('tOverall').length; }, ok: function(s){ return val('tOverall').length >= s + 15; }, settle: 3000 }
    ]), end: reopenEnd('The overall comment is in.') },
    send: { for: 'Give the finished feedback back to the trainee: return it (send it, hand it back, submit it, release it, I have finished).', avail: function(){ return !returned(); }, steps: [
      { text: 'Press Return, at the bottom left. The button carries the trainee\'s first name.', aim: function(){ return q('#returnBtn'); }, ok: function(){ return !!dialog() || returned() || pastTP() && !seen(q('#returnBtn')); } },
      { text: 'Something is not filled in, and the box says what. Press Return anyway, or Cancel to go back and fill it in.', aim: function(){ return q('.confirm-overlay .confirm-action'); },
        ok: function(){ var b = q('#returnBtn'); return !dialog() && (returned() || (seen(b) && !/Returning/.test(b.textContent || ''))); }, skip: function(){ var a = q('.confirm-overlay .confirm-action'); return !a || !/Return anyway/.test(a.textContent || ''); } }
    ], end: function(){
      var st = (q('#status') || {}).textContent || '';
      if (dialog()) return 'It is not returned. The box on the page says why.';
      if (/not yet saved/.test(st)) return 'It is returned on this computer, but it has not reached the course yet. It will be sent again.';
      return returned() || /^Returned/.test(st) ? 'It is returned. The trainee can read it now.' : 'It is not returned yet. Fill in what was missing, then press Return again.'; } },
    reopen: { for: 'Change feedback that has already been returned (reopen it, edit it again, take it back).', avail: returned, steps: reopenSteps, end: 'The form is open again.',
      why_not: 'Reopen for edits shows only once the feedback has been returned. This feedback is not returned, so it can be changed as it is.' },
    /* GIVE IT BACK (Ramy, 5 Dec 2026: Help could not answer it): after the day's first TP a trainee's own Take it back is
       gone and their page says to ask the tutor; this is the tutor's half. */
    give_back: { for: 'Give a trainee their sent lesson plan back, so they can change it and send it again (unlock their plan, return the plan to them, let them edit it, they asked for it back, the plan is locked).',
      avail: function(){ return seen(q('#giveBackBtn')); },
      why_not: function(){ return /given back/.test((q('#loadedInfo') || {}).textContent || '') ? 'The plan has just been given back. It is the trainee\'s draft now, until they send it again.' : 'Give it back shows only while the trainee\'s plan is sent. Their plan is not sent now, so it is already theirs to change.'; },
      steps: [
      { text: 'Press Give it back, at the top, beside Plan turned in. A box asks first.', aim: function(){ return q('#giveBackBtn'); }, ok: function(){ return !!dialog() || !q('#giveBackBtn'); } },
      { text: 'Press Give it back in the box. The plan becomes theirs to change again.', aim: function(){ return q('.confirm-overlay .confirm-action'); },
        ok: function(){ return !q('#giveBackBtn'); }, skip: function(){ return !dialog(); },
        abort: function(){ return !dialog() && q('#giveBackBtn') ? 'It is still with you. Nothing was changed.' : null; } }
    ], end: 'It is theirs again, as a draft. It counts as sent only when they send it again.' },
    dictate: { for: 'Dictate instead of typing: speak the feedback into a box.', avail: function(){ return !!q('.dictbtn') && !returned(); }, steps: [
      { text: 'Click into the box you want to dictate into.', aim: function(){ return emptyLine('lST', 'lSP'); }, ok: function(){ var a = active(); return !!(a && a.matches && a.matches('textarea, input[type=text], .pt-text')); }, skip: function(){ var a = active(); return !!(a && a.matches && a.matches('textarea, input[type=text], .pt-text')); } },
      { text: 'Press Dictate, in the bottom bar. I stop listening while you dictate.', aim: function(){ return q('.dictbtn'); }, ok: function(){ return !!q('.dictbtn.rec'); } }
    ], end: 'Dictation is on.' },
    ask_connect: { for: 'Use Ask Connect: sort the notes taken while watching into the boxes, and draft the overall comment.', avail: function(){ return seen(q('#notesCard')); }, steps: writes([
      { text: 'Write what you saw in the While you watch box, any way you like.', aim: function(){ return q('#tNotes'); }, snap: function(){ return val('tNotes').length; }, ok: function(s){ return val('tNotes').length >= s + 15; }, skip: function(){ return val('tNotes').trim().length >= 15; }, settle: 3000 },
      { text: 'Tick Sort my lines into the boxes, or Draft the overall comment. Ask Connect needs one of them.', aim: function(){ return q('#optSort'); }, ok: function(){ var b = q('#askBtn'); return !!(b && !b.disabled); }, skip: function(){ var b = q('#askBtn'); return !!(b && !b.disabled); } },
      /* done once the button has been busy and has finished: the answer, or the reason there is none, is then on the page */
      { text: 'Press the Ask Connect button, under your notes.', aim: function(){ return q('#askBtn'); }, snap: function(){ return { saw: false }; },
        ok: function(s){ var b = q('#askBtn'), busy = !!(b && b.classList.contains('busy')); if (busy) s.saw = true; return s.saw && !busy; } }
    ]), end: reopenEnd(function(){ var u = q('#askUndo'); return u && !u.hidden && !val('tNotes').trim() ? 'Connect has used your notes. Undo, beside the button, takes it back out.' : 'Connect did not use your notes this time. The line beside the button says why.'; }) },
    remove: { for: 'Delete a point: take out a strength or an action point.', avail: function(){ return returned() || rows(LISTS) > 0; }, steps: writes([
      { text: 'Click into the point you want to delete.', aim: function(){ return q('.pt-text'); }, ok: function(){ return inPoint(LISTS); }, skip: function(){ return inPoint(LISTS); } },
      { text: 'Delete its words, then delete the bullet as well.', aim: function(){ return inPoint(LISTS) ? active() : null; }, snap: function(){ return bullets(LISTS); }, ok: function(s){ return bullets(LISTS) < s; } }
    ]), end: reopenEnd('It is gone.') },
    criteria: { for: 'Hide the Criteria list, or bring it back.', steps: [
      { text: function(){ return railOff() ? 'Press Show teaching criteria, above the Teaching boxes.' : 'Press Hide, at the top of the Criteria list.'; },
        aim: function(){ return railOff() ? q('#railShowT') : q('#railHide'); }, snap: railOff, ok: function(s){ return railOff() !== s; } }
    ], end: function(){ return railOff() ? 'The list is hidden. The buttons above the boxes bring it back.' : 'The Criteria list is back.'; } }
  };
  var facts = [
    function(){ return q('#giveBackBtn') ? 'A trainee\'s sent plan can be given back to them: Give it back, at the top, beside Plan turned in. It becomes their draft again until they send it again.' : 'Give it back, at the top, shows only while the trainee\'s plan is sent. A plan not sent yet is still theirs to change.'; },
    'This form is where a tutor writes the feedback on one trainee\'s TP lesson. The order: read the plan, write strengths and action points, star an action point, choose the grade, write the overall comment, then press Return.',
    function(){ return returned() ? 'This feedback is already returned, so the trainee can read it and the form is locked. To change it, press Reopen for edits, at the top.'
      : 'What is left to do shows on the form: an empty Strengths or Action points box, no grade chosen, or an empty Overall comment. The last thing is Return, at the bottom left.'; },
    'This form is for one trainee and one TP. For another trainee, press Back to dashboard, at the top, and press Write feedback on their row. Written assignments are not marked on this form.',
    'There is no Save button. The form saves by itself a moment after anything is typed or chosen, and Saved automatically shows in the bottom bar.',
    'Nothing reaches the trainee until Return is pressed.',
    function(){ return pastTP() ? 'This is an earlier TP, open for edits. The trainee still sees the version that was returned, until it is returned again.'
      : 'After Return the form is locked. Reopen for edits, at the top, takes the feedback back: the trainee cannot open it until it is returned again.'; },
    'Return asks first if the grade, a comment on the teaching or a star is missing. It can still be returned.',
    'A starred action point goes to the trainee\'s next TP: it shows in their next plan and their next self-evaluation. Only action points have a star.',
    'A criterion can be tagged three ways: click it in the Criteria list, click a suggestion under the point, or type its code and a space. A point can carry more than one.',
    'Points under Planning take the planning criteria, 4a to 4n. Points under Teaching take the others. The Criteria list follows the box that was clicked.',
    'Enter starts a new point in the same box. Deleting a point\'s words and then its bullet removes it.',
    function(){ return 'What they planned shows the trainee\'s plan, with a box for the tutor\'s comment ' + (window.innerWidth <= 640 ? 'under' : 'beside') + ' each stage, and their self-evaluation.'; },
    'Your comment on their self-evaluation shows only once the self-evaluation has been turned in.',
    'While you watch is the tutor\'s own. The trainee never sees those notes.',
    'Ask Connect is not Help. Ask Connect sorts the tutor\'s notes into the boxes and drafts the overall comment. Help only explains this page.',
    'Print, in the bottom bar, prints the feedback or saves it as a PDF.',
    'Dictate, in the bottom bar, types what the tutor says into the box they clicked. Help stops listening while Dictate is on.',
    'Back to dashboard, at the top, leaves the form. Nothing is lost.',
    'The lesson grade is the tutor\'s own decision. Help never suggests a grade and never writes feedback.'
  ];
  var tips = [
    { id: 'fb-typecode', after: 'strength', text: 'Typing a code and a space, like 5f then a space, tags the point without leaving the keyboard.' },
    { id: 'fb-typecode2', after: 'action', text: 'Typing a code and a space, like 5f then a space, tags the point without leaving the keyboard.' },
    { id: 'fb-enter', after: 'tag', text: 'Enter starts a new point in the same box, so one box can hold several points.' },
    { id: 'fb-star', after: 'action', text: 'Starred action points come first in the trainee\'s next plan and self-evaluation.' },
    { id: 'fb-ask', when: { shown: '#notesCard' }, text: 'Write anything in While you watch during the lesson. Ask Connect can sort it into the boxes afterwards.' },
    { id: 'fb-copy', when: { shown: '#xchg' }, text: 'Copy, above While you watch, copies their plan and language analysis to paste anywhere you like.' }
  ];
  return { tutor: {
    about: 'the "Teaching Practice Feedback" form, where a tutor writes feedback on one trainee\'s lesson: strengths and action points under Planning and under Teaching, a lesson grade, an overall comment, and then returns it to the trainee',
    guide: guide, facts: facts, tips: tips,
    names: function(){ return [(q('#whoTrainee') || {}).textContent || '', val('fTutor')]; },
    screen: {
      returned: returned, editing_an_earlier_tp: pastTP, plan_on_screen: planIn, plan_turned_in: planSent, plan_showing: planOpen, self_evaluation_in: function(){ return seen(q('#tSelf')); },
      strengths: function(){ return rows(['lSP', 'lST']); }, action_points: function(){ return rows(['lAP', 'lAT']); }, starred: stars, criteria_tagged: tags,
      grade_given: function(){ return !!val('fGrade'); }, overall_comment_written: function(){ return val('tOverall').trim().length > 0; },
      criteria_list: function(){ return railOff() ? 'hidden' : !wide() ? 'folded, under the grade' : railOpen() ? 'on the right' : 'on the right, folded shut'; },
      ask_connect_on: function(){ return seen(q('#notesCard')); }, dictate_available: function(){ return !!q('.dictbtn'); }
    }
  } };
});
