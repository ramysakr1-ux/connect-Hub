/* Help on the CELTA 5 Record Booklet (20_celta5.html), 30 Nov 2026. Cambridge's record for the whole course: Read and
 * confirm, the three stages (the trainee's half and the tutor's half), the tables that fill themselves, attendance and
 * the final declaration. Two records: the trainee writes theirs (confirmations, their Stage 2, their signatures, the
 * final checklist), the tutor writes theirs (the stages, attendance, the tutor's signatures) and returns each stage.
 * The assessor reads both. The words on this page are Cambridge's; Help only says where things are and what they do. */
HubHelpGuides.add('20_celta5', function(h){
  var q = h.q, qa = h.qa, seen = h.seen, active = h.active;
  var tutorNames = function(){ try { return String((JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}).tutorNames || '').split(/[,\n;]+/); } catch (e) { return []; } };
  var STAGE = { stage1: 'Stage 1', stage2: 'Stage 2', stage3: 'Stage 3' };
  var SEC = { stage1: '#s1', stage2: '#s2', stage3: '#s3' };
  /* When a Return or a Sign was last pressed: what follows is a dialog, a message on the page, or nothing at all (a native
     question answered no), so a step that waits on it also ends a moment after the press when nothing came. */
  var last = { ret: 0, sign: 0 };
  document.addEventListener('click', function(e){ var t = e.target; if (!t || !t.closest) return;
    if (t.closest('[data-return]')) last.ret = Date.now(); if (t.closest('[data-sign]')) last.sign = Date.now(); }, true);
  var inkOpen = function(){ return !!h.firstSeen('.ink-overlay'); };
  var settled = function(when, s, sel){ var b = q(sel); return when > s && Date.now() - when > 2500 && !(b && b.disabled); };
  var returned = function(stage){ return !!q('[data-reopen="' + stage + '"]'); };
  var inkSteps = [
    { text: 'Type your name in the box, as it goes on the record.', aim: '.ink-overlay .ink-name input', done: { typed: '.ink-overlay .ink-name input', min: 3 },
      skip: function(){ var ok = q('.ink-overlay .ink-ok'); return !inkOpen() || !h.firstSeen('.ink-overlay .ink-name input') || !(ok && ok.disabled); } },
    { text: 'Look at your signature in the box, then press Sign. It cannot be changed afterward.', aim: '.ink-overlay .ink-ok', ok: function(){ return !inkOpen(); }, skip: function(){ return !inkOpen(); } }
  ];
  /* a tutor's Return: the walk ends on the tutor's own press of Sign */
  var returnSteps = function(stage){ var sel = '[data-return="' + stage + '"]';
    return [{ text: 'Press Return to candidate, at the foot of the Tutor half of ' + STAGE[stage] + '. Your signature is asked for next, and then the candidate can read it.', aim: sel,
      snap: function(){ return Date.now(); }, ok: function(s){ return inkOpen() || returned(stage) || settled(last.ret, s, sel); } }].concat(inkSteps); };
  var returnEnd = function(stage){ return function(){
    if (returned(stage)) return STAGE[stage] + ' is returned. The candidate can read it now, and sign it.';
    if (h.firstSeen('#tutNeed-' + stage)) return 'It is not returned. Choose Given or Not given under Tutorial first.';
    return 'It is not returned yet.'; }; };
  /* a signature: a name where one is asked for, the Sign button, then the box */
  var signSteps = function(sig, label, where){ var btn = '[data-sign="' + sig + '"]', name = 'input[type="text"][data-sig="' + sig + '"]';
    return [
      { text: 'Type your name in the box above ' + label + '.', aim: name, done: { typed: name, min: 3 }, skip: function(){ return !h.firstSeen(name); } },
      { text: 'Press ' + label + ', ' + where + '.', aim: btn, snap: function(){ return Date.now(); },
        ok: function(s){ return inkOpen() || !h.firstSeen(btn) || settled(last.sign, s, btn); } }
    ].concat(inkSteps); };
  var signEnd = function(btn, what){ return function(){ return !h.firstSeen(btn) ? what : h.firstSeen('.tut-need:not([hidden])') ? 'It is not signed yet. The line in red says what to choose first.' : 'It is not signed yet.'; }; };
  var elect = function(name, text){ var inp = 'input[name="' + name + '"]';
    return { text: text, aim: function(){ var i = q(inp); return i ? i.closest('label') : null; }, done: { edited: inp }, skip: { checked: inp } }; };
  var radio = function(name, text){ var inp = 'input[name="' + name + '"]';
    return { text: text, aim: function(){ var c = qa(inp).filter(function(i){ return !i.checked; })[0] || q(inp); return c ? c.closest('label') : null; }, done: { edited: inp } }; };
  var writeIn = function(sel, first, then){ return [
    { text: first, aim: function(){ return qa(sel).filter(function(t){ return seen(t) && !(t.value || '').trim(); })[0] || h.firstSeen(sel); }, done: { focus: sel }, skip: { focus: sel } },
    { text: then, aim: function(){ var a = active(); return a && a.matches && a.matches(sel) ? a : h.firstSeen(sel); }, done: { typed: sel, min: 10 }, settle: true }
  ]; };
  var marks = function(sec, col, who){ var lab = sec + ' input[data-marks="' + col + '"]';
    return { text: 'Press a mark beside a criterion, in the ' + who + ' column: S+, S, N' + (col === 'tutor' && sec === '#s3' ? '' : ' or X') + '. Pressing it again takes it off.',
      aim: function(){ var i = qa(lab).filter(function(x){ return !qa(sec + ' input[data-marks="' + col + '"][data-code="' + x.dataset.code + '"]').some(function(y){ return y.checked; }); })[0] || q(lab); return i ? i.closest('label') : null; },
      done: { edited: lab } }; };
  var PRINT = '.topbar button.btn.quiet';
  /* the whole job of a stage (30 Nov 2026): every step is skipped when the page shows it done already */
  var codes = function(sec, col){ var seenCodes = {}, out = []; qa(sec + ' input[data-marks="' + col + '"]').forEach(function(x){ var c = x.dataset.code; if (!seenCodes[c]) { seenCodes[c] = 1; out.push(c); } }); return out; };
  var marked = function(sec, col){ return codes(sec, col).filter(function(c){ return qa(sec + ' input[data-marks="' + col + '"][data-code="' + c + '"]').some(function(y){ return y.checked; }); }).length; };
  var allMarked = function(sec, col){ return function(){ var n = codes(sec, col).length; return n > 0 && marked(sec, col) >= n; }; };
  var chosen = function(name){ return function(){ return qa('input[name="' + name + '"]').some(function(i){ return i.checked; }); }; };
  var filled = function(sel){ return function(){ var e = q(sel); return !e || !!String(e.value || '').trim(); }; };
  var box = function(sel, text, min){ return { text: text, aim: sel, done: { typed: sel, min: min || 10 }, settle: true, skip: filled(sel) }; };
  var withSkip = function(step, skip){ var out = {}; Object.keys(step).forEach(function(k){ out[k] = step[k]; }); out.skip = skip; return out; };
  var S2SUM = '#s2 textarea[data-o="s2t"][data-k="summary"]:not([hidden]):not([readonly]), #s2 .half.mine [data-s2part]';
  var S3SUM = '#s3 textarea[data-o="s3"][data-k="summary"]:not([hidden]):not([readonly]), #s3 .half.mine [data-s2part]';
  var sumFilled = function(sel){ return function(){ var all = qa(sel); return !all.length || all.some(function(e){ return !!String(e.value || '').trim(); }); }; };
  var waitsFor = function(){ return !!q('#s2 .half .ro.empty') && /Not submitted yet/.test((q('#s2 .half .ro.empty') || {}).textContent || ''); };
  var common = {
    section: { for: 'Go to one part of the booklet: a stage, the tables, attendance, the final declaration (find Stage 2, jump to a section).', avail: { shown: '.c5r a' }, steps: [
      { text: { desktop: 'Press the part you want in the row of numbered steps under the cover.', phone: 'Press the part you want in the numbered steps under the cover.' }, aim: '.c5r a', done: { click: '.c5r a' } }
    ], end: 'The page goes to that part.' },
    print: { for: 'Print this booklet as it is on the screen, or save it as a PDF.', avail: { shown: PRINT }, steps: [
      { text: { desktop: 'Press Print / Save as PDF, at the top right.', phone: 'Press Print / Save as PDF, under the title.' }, aim: PRINT, done: { click: PRINT } }
    ], end: 'In the print window, choose Save as PDF as the printer to keep a file.' },
    appendices: { for: 'Read Cambridge\'s appendices: what each criterion looks like, and the grade descriptors.', avail: { exists: '#appendix .appx' }, steps: [
      { text: 'Scroll to the foot of the page and press Read the appendices.', aim: '#appendix .appx > summary', ok: function(){ var d = q('#appendix .appx'); return !!(d && d.open); }, skip: function(){ var d = q('#appendix .appx'); return !!(d && d.open); } }
    ], end: 'Appendix 1 is what meeting each criterion looks like. Appendix 2 is what each passing grade has to match.' },
    read_section: { for: 'Open one of Cambridge\'s sections under Read and confirm (roles and responsibilities, the portfolio, appeals, the assessment).', avail: { exists: '#read details.read:not([open])' }, steps: [
      { text: 'Press the title of the section under Read and confirm.', aim: '#read details.read:not([open]) > summary', snap: function(){ return qa('#read details.read[open]').length; }, ok: function(s){ return qa('#read details.read[open]').length > s; } }
    ], end: 'It is open. Its title closes it again.' }
  };
  var download = { for: 'Download the CELTA 5 on Cambridge\'s own form, filled in from this record, as a PDF.', avail: { shown: '#cambridgePdf' }, steps: [
    { text: { desktop: 'Press Download the CELTA 5 (PDF), at the top right.', phone: 'Press Download the CELTA 5 (PDF), under the title.' }, aim: '#cambridgePdf', done: { click: '#cambridgePdf' } }
  ], end: function(){ var t = ((q('#pdfStatus') || {}).textContent || '').trim(); return t ? 'The line beside the button says: ' + t : 'It takes a moment: the line beside the button says when it has downloaded.'; } };
  var merge = function(){ var out = {}; [].slice.call(arguments).forEach(function(g){ Object.keys(g).forEach(function(k){ out[k] = g[k]; }); }); return out; };
  var stateOf = function(sel){ var e = q(sel + ' h2 .st'); return e ? (e.textContent || '').trim() : ''; };
  var screen = {
    stage_1: function(){ return stateOf('#s1'); }, stage_2: function(){ return stateOf('#s2'); }, stage_3: function(){ return stateOf('#s3'); },
    final_declaration: function(){ return stateOf('#final'); },
    confirmations_signed: function(){ return qa('#read .confirm .signed').length; },
    tp_rows: function(){ return qa('#tp table tbody tr').length; }
  };
  var names = function(){ return qa('.cover .v, .lede b, .signed b, .signas').map(function(e){ return e.textContent || ''; }).concat(tutorNames()); };
  var shared = [
    'The CELTA 5 is Cambridge\'s record for the whole course. Its words are Cambridge\'s own.',
    'The row of numbered steps under the cover is the booklet, part by part, each with where it stands. A tick means that part is done. Pressing one goes to it.',
    'There are two halves: the trainee\'s (the two confirmations, their Stage 2, their signatures and the final checklist) and the tutor\'s (the three stages, attendance and the tutor\'s signatures).',
    'Stage 1 is written by the tutor. In Stage 2 the trainee writes their half first, then the tutor writes theirs. Stage 3 is written only for the trainees who need it.',
    'The marks are Cambridge\'s: S+ above the standard at this stage, S meets the standard, N not to standard, and X not applicable yet at this stage. Stage 3 has no X.',
    'The tables for assessed teaching practice, observation and written assignments fill themselves from the returned feedback, the turned-in sheets and the assignment records.',
    'Peer observations are the trainee\'s own notes and are not listed, as on Cambridge\'s form.',
    'Everything written saves by itself.',
    'Read the appendices, at the foot of the page, has Cambridge\'s examples of each criterion and the grade descriptors.'
  ];
  var tutor = {
    about: 'one trainee\'s "CELTA 5 Record Booklet": Cambridge\'s record for the whole course, where the tutor writes the tutor\'s half of each stage and returns it, keeps attendance, and signs the final declaration',
    guide: merge({
      do_stage1: { for: 'Do Stage 1 from start to finish: the tutorial, the strengths, the action plan, then return it to the trainee (how do I fill in Stage 1, how do I do the CELTA 5, where do I start).',
        avail: { shown: '[data-return="stage1"]' },
        steps: [
          withSkip(radio('s1-tut', 'Choose Given or Not given, under Stage 1 tutorial. Given means you sat down and talked it through with the trainee.'), chosen('s1-tut')),
          box('#s1 textarea[data-o="s1"][data-k="strengths"]:not([readonly])', 'Write what the trainee does well in the Strengths box, under Stage 1.'),
          box('#s1 textarea[data-o="s1"][data-k="actionPlan"]:not([readonly])', 'Write what to work on next in the Action plan box, under Strengths.')
        ].concat(returnSteps('stage1')), end: returnEnd('stage1') },
      do_stage2: { for: function(){ return (returned('stage1') ? 'STAGE 2 ONLY, never for a question about Stage 1 or Stage 3. ' : '') + 'Do the tutor\'s half of Stage 2 from start to finish: the marks, the overall, the summary, then return it to the trainee (how do I fill in Stage 2, how do I do the CELTA 5, where do I start).'; },
        avail: { shown: '[data-return="stage2"]' },
        steps: [
          withSkip(marks('#s2', 'tutor', 'Tutor'), allMarked('#s2', 'tutor')),
          { text: 'Mark the other criteria the same way. Mark the rest S, at the top of the Tutor column, fills every one still empty.', aim: '#s2 [data-fillall]', ok: allMarked('#s2', 'tutor'), skip: allMarked('#s2', 'tutor') },
          withSkip(radio('s2t-overall', 'Choose one under Overall at this stage, in the Tutor half of Stage 2.'), chosen('s2t-overall')),
          { text: 'Write the summary of the tutorial and the action points, in the Tutor half of Stage 2.', aim: function(){ return qa(S2SUM).filter(seen)[0] || q(S2SUM); }, done: { typed: S2SUM, min: 10 }, settle: true, skip: sumFilled(S2SUM) }
        ].concat(returnSteps('stage2')), end: returnEnd('stage2') },
      do_stage3: { for: 'Do Stage 3 from start to finish, for a trainee who needs it: the tutorial, the marks, the overall, the summary, then return it (how do I fill in Stage 3).',
        avail: { shown: '[data-return="stage3"]' },
        steps: [
          withSkip(radio('s3-tut', 'Choose Given or Not given, under Tutorial in Stage 3.'), chosen('s3-tut')),
          withSkip(marks('#s3', 'tutor', 'Tutor'), allMarked('#s3', 'tutor')),
          { text: 'Mark the other criteria the same way. Mark the rest S, at the top of the Tutor column, fills every one still empty.', aim: '#s3 [data-fillall]', ok: allMarked('#s3', 'tutor'), skip: allMarked('#s3', 'tutor') },
          withSkip(radio('s3-overall', 'Choose one under Overall at this stage, in Stage 3.'), chosen('s3-overall')),
          { text: 'Write the summary of the tutorial and the action points, in Stage 3.', aim: function(){ return qa(S3SUM).filter(seen)[0] || q(S3SUM); }, done: { typed: S3SUM, min: 10 }, settle: true, skip: sumFilled(S3SUM) }
        ].concat(returnSteps('stage3')), end: returnEnd('stage3') },
      finish: { for: 'Finish the booklet at the end of the course: the hours attended, then your signature on the final declaration (close the CELTA 5, complete the record, what do I do at the end).',
        avail: { shown: '[data-sign="fint:signed"]' },
        steps: [
          { text: 'Type the hours in Total hours attended, under Attendance.', aim: '#att input[data-k="attended"]', done: { edited: '#att input[data-k="attended"]' }, skip: filled('#att input[data-k="attended"]') }
        ].concat(signSteps('fint:signed', 'Sign', 'in the Tutor half of Final declaration')), end: signEnd('[data-sign="fint:signed"]', 'It is signed. The trainee can sign their half now.') },
      reopen: { for: function(){ var r = ['stage1', 'stage2', 'stage3'].filter(returned).map(function(k){ return STAGE[k]; }).join(' and '); return 'Reopen ' + (r || 'a returned stage') + ' to change it (reopen it, redo it, write it again, change it after returning). Start this only when the person asks to reopen or change it. For "how do I do" or "how do I fill in" ' + (r || 'a returned stage') + ', do not start it: answer first that it is already written and returned, then ask if they want to reopen it.'; }, avail: { shown: '[data-reopen]' }, why_not: 'Reopen shows only under a stage that has been returned. A stage not returned yet can be changed as it is.', steps: [
        { text: function(){ var b = h.firstSeen('[data-reopen]'); return 'Press Reopen, under ' + (b ? STAGE[b.dataset.reopen] : 'the stage') + '. A box asks first. The trainee reads it again and signs again after you return it again.'; }, aim: '[data-reopen]', done: { click: '[data-reopen]' } }
      ], end: function(){ return qa('[data-return]').length ? 'If you said yes, it is open to change. Return it again when it is ready.' : 'It is still returned. Nothing changed.'; } }
    }, common, {
      download: download,
      uln: { for: 'Write the trainee\'s ULN, the ten-digit learner number, where required.', avail: { shown: '.cover input[data-k="uln"]' }, steps: [
        { text: 'Type the number in the ULN box, in the cover at the top.', aim: '.cover input[data-k="uln"]', done: { edited: '.cover input[data-k="uln"]' } }
      ], end: 'It is saved on the cover. Leave it empty where it is not required.' },
      tutorial: { for: 'Say whether the tutorial was given, at Stage 1 or Stage 3 (Given or Not given).', avail: { exists: 'input[name="s1-tut"], input[name="s3-tut"]' }, steps: [
        { text: function(){ return q('input[name="s1-tut"]') ? 'Choose Given or Not given, under Stage 1 tutorial. Given means you sat down and talked it through with the trainee.' : 'Choose Given or Not given, under Tutorial in Stage 3. Given means you sat down and talked it through with the trainee.'; },
          aim: function(){ var n = q('input[name="s1-tut"]') ? 's1-tut' : 's3-tut', all = qa('input[name="' + n + '"]'), c = all.filter(function(i){ return !i.checked; })[0] || all[0]; return c ? c.closest('label') : null; },
          done: { edited: 'input[name="s1-tut"], input[name="s3-tut"]' } }
      ], end: 'It is saved. Stage 3 has the same choice, under Tutorial.' },
      stage1_write: { for: 'Write Stage 1: the strengths and the action plan.', avail: { exists: '#s1 textarea[data-o="s1"]:not([readonly])' },
        steps: writeIn('#s1 textarea[data-o="s1"]:not([readonly])', 'Click the Strengths box, or the Action plan box, under Stage 1.', 'Write in it.'), end: 'It saves by itself. The trainee sees nothing of Stage 1 until it is returned.' },
      stage1_return: { for: 'Return Stage 1 to the trainee (send it, sign it).', avail: { shown: '[data-return="stage1"]' }, steps: returnSteps('stage1'), end: returnEnd('stage1') },
      stage2_marks: { for: 'Stage 2 only: mark the criteria in the Tutor column of Stage 2.', avail: { exists: '#s2 input[data-marks="tutor"]' }, steps: [marks('#s2', 'tutor', 'Tutor')], end: 'The mark is saved.' },
      mark_rest: { for: 'Mark every criterion not yet marked as S in one go (Mark the rest S).', avail: { shown: '[data-fillall]' }, steps: [
        { text: 'Press Mark the rest S, at the top of the Tutor column.', aim: '[data-fillall]', done: { click: '[data-fillall]' } }
      ], end: 'Every criterion without a mark is S now. A mark already chosen stays as it was.' },
      overall: { for: 'Choose the overall at Stage 2 or Stage 3: Above standard, To standard or Not to standard.', avail: { exists: 'input[name="s2t-overall"], input[name="s3-overall"]' }, steps: [
        { text: function(){ return q('input[name="s2t-overall"]') ? 'Choose one under Overall at this stage, in the Tutor half of Stage 2.' : 'Choose one under Overall at this stage, in Stage 3.'; },
          aim: function(){ var n = q('input[name="s2t-overall"]') ? 's2t-overall' : 's3-overall', all = qa('input[name="' + n + '"]'), c = all.filter(function(i){ return !i.checked; })[0] || all[0]; return c ? c.closest('label') : null; },
          done: { edited: 'input[name="s2t-overall"], input[name="s3-overall"]' } }
      ], end: 'It is saved. Stage 3 has the same choice, under Overall at this stage.' },
      stage2_write: { for: 'Write the tutor\'s half of Stage 2: the notes, and the summary of the tutorial and action points.', avail: { exists: '#s2 textarea[data-o="s2t"]:not([hidden]):not([readonly]), #s2 [data-s2part]' },
        steps: writeIn('#s2 textarea[data-o="s2t"]:not([hidden]):not([readonly]), #s2 [data-s2part]', 'Click the box you want in the Tutor half of Stage 2: the notes, or the summary.', 'Write in it. In Strengths and Action points, Enter starts the next bullet.'),
        end: 'It saves by itself. The trainee reads it once Stage 2 is returned.' },
      stage2_return: { for: 'Return Stage 2 to the trainee: the Return to candidate button (how do I return it to the trainee, send it back, sign and return it).', avail: { shown: '[data-return="stage2"]' }, steps: returnSteps('stage2'), end: returnEnd('stage2') },
      stage3_marks: { for: 'Mark the criteria for Stage 3.', avail: { exists: '#s3 input[data-marks="tutor"]' }, steps: [marks('#s3', 'tutor', 'Tutor')], end: 'The mark is saved.' },
      stage3_write: { for: 'Write Stage 3: the notes and the summary of the tutorial and action points.', avail: { exists: '#s3 textarea[data-o="s3"]:not([hidden]):not([readonly]), #s3 [data-s2part]' },
        steps: writeIn('#s3 textarea[data-o="s3"]:not([hidden]):not([readonly]), #s3 [data-s2part]', 'Click the box you want in Stage 3: the notes, or the summary.', 'Write in it.'),
        end: 'It saves by itself. The trainee reads it once Stage 3 is returned.' },
      stage3_return: { for: 'Return Stage 3 to the trainee (send it back, sign and return it).', avail: { shown: '[data-return="stage3"]' }, steps: returnSteps('stage3'), end: returnEnd('stage3') },
      attendance: { for: 'Write the total hours the trainee attended.', avail: { shown: '#att input[data-k="attended"]' }, steps: [
        { text: 'Type the hours in Total hours attended, under Attendance.', aim: '#att input[data-k="attended"]', done: { edited: '#att input[data-k="attended"]' } }
      ], end: 'It is saved.' },
      absence: { for: 'Record an unavoidable absence (illness, bereavement, a family matter).', avail: { shown: '[data-add-absence="abs"]' }, steps: [
        { text: 'Press Add an absence, under Unavoidable absence.', aim: '[data-add-absence="abs"]', snap: function(){ return qa('#absences .absence').length; }, ok: function(s){ return qa('#absences .absence').length > s; } },
        { text: 'Fill in the new row: the date, the session missed, the reason, the work made up and your comment.', aim: function(){ var r = qa('#absences .absence'); return r.length ? q('input', r[r.length - 1]) : null; }, done: { typed: '#absences input', min: 3 }, settle: true }
      ], end: 'The absence is recorded.' },
      tutor_sign: { for: 'Sign the tutor\'s half of the final declaration, at the end of the course.', avail: { shown: '[data-sign="fint:signed"]' },
        steps: signSteps('fint:signed', 'Sign', 'in the Tutor half of Final declaration'), end: signEnd('[data-sign="fint:signed"]', 'It is signed. The trainee can sign their half now.') },
      late: { for: 'Record another absence or a late arrival (Other absences and late arrivals).', avail: { shown: '[data-add-absence="oth"]' }, steps: [
        { text: 'Press Add a row, under Other absences and late arrivals.', aim: '[data-add-absence="oth"]', snap: function(){ return qa('#others .absence').length; }, ok: function(s){ return qa('#others .absence').length > s; } },
        { text: 'Fill in the new row: the date or times, the session, the reason, the work made up, the trainee\'s comment and yours.', aim: function(){ var r = qa('#others .absence'); return r.length ? q('input', r[r.length - 1]) : null; }, done: { typed: '#others input', min: 3 }, settle: true }
      ], end: 'It is recorded.' },
      grade_review: { for: 'Write the comments for the CELTA Grade Review, on the Stage 3 action points.', avail: { shown: 'textarea[data-o="fint"][data-k="gradeReview"]' }, steps: [
        { text: 'Write in the box under For the CELTA Grade Review, at the foot of Final declaration.', aim: 'textarea[data-o="fint"][data-k="gradeReview"]', done: { typed: 'textarea[data-o="fint"][data-k="gradeReview"]', min: 15 }, settle: true }
      ], end: 'It is saved.' },
      back: { for: 'Leave the booklet and go back.', avail: { shown: '#back' }, steps: [
        { text: 'Press Back, at the top left.', aim: '#back', done: { click: '#back' } }
      ], end: 'Help is on that page too.' }
    }),
    facts: shared.concat([
      function(){ var open = ['stage1', 'stage2', 'stage3'].filter(function(k){ return !!h.firstSeen('[data-return="' + k + '"]'); }).map(function(k){ return STAGE[k]; });
        return 'Return to candidate, at the foot of a stage\'s Tutor half, signs the stage with your signature and lets the trainee read it. Until then they see nothing of that stage.' + (open.length ? ' Right now the stages still to return are: ' + open.join(' and ') + '.' : ' Right now every stage is returned.'); },
      'Stage 1 and Stage 3 need Given or Not given chosen before Return. Given means you sat down with the trainee and talked it through.',
      'A returned stage is locked. Reopen, under it, opens it again; the trainee then reads it again and signs again when it is returned again.',
      function(){ var r = ['stage1', 'stage2', 'stage3'].filter(returned).map(function(k){ return STAGE[k]; });
        return r.length ? 'How to do ' + r.join(' or ') + ' on this booklet: ' + (r.length === 1 ? 'it is' : 'they are') + ' already written and returned to the trainee, so there is nothing left to fill in. Say that first. Then offer Reopen, under that stage, which opens ' + (r.length === 1 ? 'it' : 'one') + ' to change.' : ''; },
      'Stage 1\'s Strengths and Action plan fill themselves in from the feedback on the trainee\'s first TPs (normally TP1 and TP2), once it is returned. The Stage 2 and Stage 3 summaries fill in from their lessons. Every word can be changed before it is returned.',
      'The trainee\'s half of Stage 2 shows here only once they submit it.',
      'Mark the rest S marks S only where nothing is marked yet. Clear the column takes every mark off, after asking.',
      'Download the CELTA 5 (PDF) fills in Cambridge\'s own form from this record. Print / Save as PDF prints the page as it is.',
      'This page is one trainee\'s CELTA 5. A tutor writes the tutor\'s half of each stage here, returns it to the trainee, keeps attendance, and signs the final declaration at the end.',
      'The order of the work for a tutor: Stage 1 after the first TPs, then Return to candidate. Stage 2 once the trainee has submitted their half. Stage 3 only for a trainee who needs it. At the end, the hours attended and Sign under Final declaration.',
      function(){
        if (h.firstSeen('[data-return="stage1"]')) return 'What is next here: Stage 1 is not returned yet. Choose Given or Not given, check the Strengths and the Action plan, then press Return to candidate.';
        if (h.firstSeen('[data-return="stage2"]')) return 'What is next here: Stage 2 is not returned yet. ' + (waitsFor() ? 'The trainee has not submitted their half yet; you can still write yours. ' : 'The trainee has submitted their half. ') + 'Mark the Tutor column, choose the overall, write the summary, then press Return to candidate.';
        if (h.firstSeen('[data-sign="fint:signed"]')) return 'What is next here: Stage 1 and Stage 2 are returned. Stage 3 is only for a trainee who needs it. At the end of the course, write the hours attended and sign under Final declaration.';
        return 'Every stage here is returned and the tutor\'s final declaration is signed. Reopen, under a stage, opens it again to change it.';
      },
      function(){ var r = ['stage1', 'stage2', 'stage3'].filter(returned).map(function(k){ return STAGE[k]; }); return r.length ? r.join(' and ') + (r.length > 1 ? ' are' : ' is') + ' already written and returned for this trainee, so there is nothing to fill in there. To change a returned stage, press Reopen under it.' : ''; },
      'The final grade is not chosen on this page. It is chosen on the grades report, which opens from the tutor dashboard.',
      'TP feedback and assignment marks are not written here. They are written on their own pages, and the tables in this booklet fill from them.',
      'A stage is signed by the trainee on their own link, after you return it. Returned, not signed yet means they have not signed.'
    ]),
    tips: [
      { id: 'c5-rest-s', text: 'Mark the rest S, at the top of the Tutor column, fills only the criteria with no mark yet.', when: { shown: '[data-fillall]' } },
      { id: 'c5-unmark', text: 'Pressing a mark that is already chosen takes it off.', after: 'stage2_marks' },
      { id: 'c5-route', text: 'The numbered steps under the cover jump straight to a stage.' },
      { id: 'c5-pdf', text: 'Download the CELTA 5 (PDF) gives Cambridge\'s own booklet, filled in from this record.', when: { shown: '#cambridgePdf' } }
    ],
    screen: screen,
    names: names
  };
  var trainee = {
    about: 'the trainee\'s own "CELTA 5 Record Booklet": Cambridge\'s record for the whole course, where the trainee signs the two confirmations, writes and submits their half of Stage 2, signs each stage their tutor returns, and signs the final declaration',
    guide: merge({
      do_stage2: { for: 'Do your half of Stage 2 from start to finish: your mark for each criterion, your notes, your overall, the areas to work on, then submit it to your tutor (how do I fill in Stage 2, my self-assessment).',
        avail: { shown: '[data-submit="stage2"]' },
        steps: [
          { text: 'Give yourself a mark for each criterion, in the You column of Stage 2: S+, S, N or X.',
            aim: function(){ var i = qa('#s2 input[data-marks="cand"]').filter(function(x){ return !qa('#s2 input[data-marks="cand"][data-code="' + x.dataset.code + '"]').some(function(y){ return y.checked; }); })[0] || q('#s2 input[data-marks="cand"]'); return i ? i.closest('label') : null; },
            done: { edited: '#s2 input[data-marks="cand"]' }, settle: 4000, skip: allMarked('#s2', 'cand') },
          box('textarea[data-o="s2c"][data-k="notesWA"]:not([readonly])', 'When every criterion has a mark, write in Notes on your written assignments, in the Candidate half.'),
          withSkip(radio('s2c-overall', 'Choose one under Your overall self-assessment at this stage.'), chosen('s2c-overall')),
          box('textarea[data-o="s2c"][data-k="areas"]:not([readonly])', 'Write in Areas you need to work on. Enter starts the next bullet.'),
          { text: 'Press Submit to your tutor, at the foot of your half of Stage 2. A box asks first.', aim: '[data-submit="stage2"]', done: { click: '[data-submit="stage2"]' } }
        ], end: function(){ return h.firstSeen('[data-takeback]') ? 'It is with your tutor. Take it back is there until your tutor returns Stage 2.' : 'It is not submitted yet. Press Submit to your tutor when it is ready.'; } },
    }, common, {
      confirm_sign: { for: 'Sign the two confirmations at the start: the first thing to do in the booklet (the portfolio, the appeals procedure, where do I start).', avail: { shown: '#read [data-sign^="conf:"]' }, steps: [
        { text: 'Press Confirm and sign, at the foot of the section you have read, under Read and confirm.', aim: '#read [data-sign^="conf:"]', snap: function(){ return Date.now(); },
          ok: function(s){ return inkOpen() || settled(last.sign, s, '#read [data-sign^="conf:"]'); } }
      ].concat(inkSteps), end: function(){ var n = qa('#read [data-sign^="conf:"]').length; return n ? n + ' still to sign under Read and confirm.' : 'Both are signed.'; } },
      stage1_sign: { for: 'Sign Stage 1 once your tutor has written it.', avail: { shown: '#s1 [data-sign="c1:signed"]' }, steps: [
        elect('c1-agrees', 'Choose I agree or I do not agree, in the Candidate half of Stage 1.')
      ].concat(signSteps('c1:signed', 'Sign', 'under it')), end: signEnd('#s1 [data-sign="c1:signed"]', 'Stage 1 is signed.') },
      stage2_marks: { for: 'Give yourself a mark for each criterion in Stage 2.', avail: { exists: '#s2 input[data-marks="cand"]' }, steps: [marks('#s2', 'cand', 'You')], end: 'The mark is saved. Your tutor sees your marks once you submit.' },
      stage2_write: { for: 'Write in the boxes of your half of Stage 2: the notes on your written assignments, other notes, the areas you need to work on (where do I write, where do I write my notes).', avail: { exists: 'textarea[data-o="s2c"]:not([readonly])' },
        steps: writeIn('textarea[data-o="s2c"]:not([readonly])', 'Click the box you want to fill, in the Candidate half of Stage 2.', 'Write in it. Enter starts the next bullet.'),
        end: 'It saves by itself. Your tutor sees it once you submit.' },
      stage2_overall: { for: 'Choose your overall self-assessment at Stage 2.', avail: { exists: 'input[name="s2c-overall"]' }, steps: [
        radio('s2c-overall', 'Choose one under Your overall self-assessment at this stage.')
      ], end: 'It is saved.' },
      stage2_submit: { for: 'Submit your half of Stage 2 to your tutor, once it is filled in (send it, hand it in, turn it in).', avail: { shown: '[data-submit="stage2"]' }, steps: [
        { text: 'Press Submit to your tutor, at the foot of your half of Stage 2. A box asks first.', aim: '[data-submit="stage2"]', done: { click: '[data-submit="stage2"]' } }
      ], end: function(){ return h.firstSeen('[data-takeback]') ? 'It is with your tutor. Take it back is there until your tutor returns Stage 2.' : 'It is not submitted yet.'; } },
      take_back: { for: 'Take your Stage 2 back to change it, before your tutor returns it.', avail: { shown: '[data-takeback]' }, steps: [
        { text: 'Press Take it back, at the foot of your half of Stage 2. A box asks first.', aim: '[data-takeback]', done: { click: '[data-takeback]' } }
      ], end: function(){ return h.firstSeen('[data-submit="stage2"]') ? 'It is yours to change again. Submit it again when it is ready.' : 'It is still with your tutor.'; } },
      stage2_sign: { for: 'Sign Stage 2 once your tutor has returned it.', avail: { shown: '#s2 [data-sign="c2:signed"]' }, steps: [
        elect('s2c-accurate', 'Choose is or is not, beside the accurate record line.'),
        elect('s2c-agrees', 'Choose I agree or I do not agree.')
      ].concat(signSteps('c2:signed', 'Sign', 'under them')), end: signEnd('#s2 [data-sign="c2:signed"]', 'Stage 2 is signed.') },
      stage3_sign: { for: 'Sign Stage 3 once your tutor has written it.', avail: { shown: '#s3 [data-sign="c3:signed"]' }, steps: [
        elect('c3-agrees', 'Choose I agree or I do not agree, in the Candidate half of Stage 3.')
      ].concat(signSteps('c3:signed', 'Sign', 'under it')), end: signEnd('#s3 [data-sign="c3:signed"]', 'Stage 3 is signed.') },
      wa_sign: { for: 'Sign the Written assignments table: your signature beside each assignment, confirming it is your own work.', avail: { shown: '#wa [data-sign^="wa:"]' }, steps: [
        { text: 'Press Sign, beside the assignment, under Candidate signature in Written assignments.', aim: '#wa [data-sign^="wa:"]', snap: function(){ return Date.now(); },
          ok: function(s){ return inkOpen() || settled(last.sign, s, '#wa [data-sign^="wa:"]'); } }
      ].concat(inkSteps), end: function(){ var n = qa('#wa [data-sign^="wa:"]').length; return n ? n + ' still to sign in Written assignments.' : 'Every line in Written assignments is signed.'; } },
      final_declaration: { for: 'Fill in and sign the final declaration at the end of the course.', avail: { shown: '#final input[data-final]:not([disabled])' }, steps: [
        { text: 'Tick each line under Final declaration that is true for you.', aim: '#final input[data-final]:not(:checked):not([disabled])', done: { edited: '#final input[data-final]' },
          skip: function(){ return !q('#final input[data-final]:not(:checked):not([disabled])'); } }
      ].concat(signSteps('fin:signed', 'Sign', 'under the lines')), end: signEnd('[data-sign="fin:signed"]', 'Your final declaration is signed.') },
      back: { for: 'Go back to your home page.', avail: { shown: '#back' }, steps: [
        { text: 'Press Back, at the top left.', aim: '#back', done: { click: '#back' } }
      ], end: 'Help is on your home page too.' }
    }),
    facts: shared.concat([
      'Sign the two confirmations under Read and confirm once you have read them. The section with each confirmation is open already.',
      'Your tutor writes Stage 1. You read it once it is ready, choose I agree or I do not agree, and sign.',
      'In Stage 2 you write your half first: a mark for each criterion, your notes, your overall self-assessment and the areas to work on. Then press Submit to your tutor.',
      'Your tutor sees your Stage 2 only after you submit it. Take it back is there until your tutor returns Stage 2.',
      'A stage your tutor is still writing shows nothing to you until it is returned.',
      'Help never writes, marks or judges your half of the booklet. It only shows where things are.',
      'Your signature is written from your name, and is the same every time you sign. It cannot be changed afterward.',
      'In Written assignments, you sign beside each assignment to confirm it is your own work. The ticks for Pass and Fail come from the assignment records.',
      'This page is your CELTA 5, Cambridge\'s record of your course. Here you sign the two confirmations, write and submit your half of Stage 2, sign each stage your tutor returns, and sign the final declaration.',
      'The order of your work here: first sign the two confirmations. Sign Stage 1 when your tutor has written it. Fill in and submit your half of Stage 2, then sign it when it comes back. At the end, sign Written assignments and the final declaration.',
      function(){
        if (h.firstSeen('#read [data-sign^="conf:"]')) return 'What is next for you here: read and sign the two confirmations, under Read and confirm.';
        if (h.firstSeen('#s1 [data-sign="c1:signed"]')) return 'What is next for you here: Stage 1 is ready. Read it, choose I agree or I do not agree, and sign.';
        if (h.firstSeen('#s2 [data-sign="c2:signed"]')) return 'What is next for you here: Stage 2 is back from your tutor. Read it, choose the two statements, and sign.';
        if (h.firstSeen('#s3 [data-sign="c3:signed"]')) return 'What is next for you here: Stage 3 is ready. Read it, choose I agree or I do not agree, and sign.';
        if (h.firstSeen('[data-submit="stage2"]')) return 'What is next for you here: your half of Stage 2 is not submitted yet. Fill it in, then press Submit to your tutor.';
        if (h.firstSeen('[data-takeback]')) return 'Your half of Stage 2 is with your tutor. Nothing more to do on it until it comes back, then you sign it.';
        return 'Nothing is waiting for you in the stages right now. The numbered steps under the cover show where each part stands.';
      },
      'Nothing is attached or uploaded on this page. Your lesson plans and written assignments are handed in on their own pages, from your home page.',
      'After you submit Stage 2, Take it back lets you change it until your tutor returns Stage 2. After you sign a stage, it cannot be changed.',
      'Stage 1 and Stage 3 are written by your tutor, not by you. You only read them and sign.'
    ]),
    tips: [
      { id: 'c5t-bullets', text: 'In your Stage 2 boxes, Enter starts the next bullet.', after: 'stage2_write' },
      { id: 'c5t-unmark', text: 'Pressing a mark that is already chosen takes it off.', after: 'stage2_marks' },
      { id: 'c5t-route', text: 'The numbered steps under the cover show what is still to do, and jump straight to it.' },
      { id: 'c5t-takeback', text: 'Submitted too early? Take it back is there until your tutor returns Stage 2.', when: { shown: '[data-takeback]' } }
    ],
    screen: screen,
    names: names
  };
  var assessor = {
    about: 'one trainee\'s "CELTA 5 Record Booklet", read only through the assessor link: the confirmations, the three stages with the trainee\'s half and the tutor\'s half, the tables, attendance and the final declaration',
    guide: merge(common, {
      download: download,
      pack: { for: 'Go back to the assessor pack.', avail: { shown: '#hubAkBack' }, steps: [
        { text: 'Press Back to the assessor pack, at the top left.', aim: '#hubAkBack', done: { click: '#hubAkBack' } }
      ], end: 'Help is on the assessor pack too.' }
    }),
    facts: shared.concat([
      'The assessor link is read only. Nothing in the booklet can be changed from it.',
      'A stage shows Returned, not signed yet when the tutor has returned it and the trainee has not signed it.',
      'The trainee\'s half of Stage 2 shows once they have submitted it.',
      'Download the CELTA 5 (PDF) gives Cambridge\'s own booklet, filled in from this record.',
      'Back to the assessor pack, at the top left, goes back to the pack.',
      'This page is one trainee\'s CELTA 5, for the assessor to read: the tutors\' progress records, the trainee\'s self-assessment, the signatures, the TP, observation and assignment tables, and attendance.',
      'A way to read it: the numbered steps under the cover say where each part stands. Press one to go to it. Stage 1, Stage 2 and Stage 3 show the tutor\'s half and the trainee\'s half side by side.',
      'A stage the tutor has not returned yet shows as Not started or With the tutor.',
      'The TP feedback, the lesson plans and the written assignments are not on this page. They open from the trainee\'s portfolio in the assessor pack.'
    ]),
    tips: [
      { id: 'c5a-pdf', text: 'Download the CELTA 5 (PDF) gives the booklet on Cambridge\'s own form.' },
      { id: 'c5a-route', text: 'The numbered steps under the cover jump straight to a stage, and say where each stands.' }
    ],
    screen: screen,
    names: names
  };
  return { tutor: tutor, trainee: trainee, assessor: assessor };
});
