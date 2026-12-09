/* Help on the grades report (13_grades_report.html), 30 Nov 2026. Cambridge's Centre Grade Form as a screen: the
 * Summary of every trainee's provisional and final grade at the top, then one profile per trainee (closed until opened,
 * for a tutor; all open for the assessor), the copy of the agreed grades after the grading meeting, and the Centre Grade
 * Form's four course boxes at the foot. Tutors write; the assessor reads and copies (the page's RO flag). */
HubHelpGuides.add('13_grades_report', function(h){
  var q = h.q, qa = h.qa, seen = h.seen, active = h.active, words = h.words, dialog = h.dialog, phone = h.phone;
  var tutorNames = function(){ try { return String((JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}).tutorNames || '').split(/[,\n;]+/); } catch (e) { return []; } };
  var OPEN = '#cands section.cand.open';
  var opened = function(){ return qa(OPEN)[0] || null; };
  var inOpen = function(sel){ var c = opened(); return c ? q(sel, c) : null; };
  var allIn = function(sel){ var c = opened(); return c ? qa(sel, c) : []; };
  var points = function(){ return qa(OPEN + ' .pt textarea').length; };
  /* The first step of most walks: a profile open. Pressed in the Summary or on its dark bar. */
  var openStep = function(pick){
    var has = function(){ var c = opened(); return !!c && (!pick || !!q(pick, c)); };
    return { text: { desktop: 'Open the trainee\'s profile: press their name in the Summary at the top, or their dark bar under The profiles.', phone: 'Open the trainee\'s profile: press their name in the Summary, or their dark bar further down.' },
      aim: function(){ if (!pick) return h.firstSeen('#cohort .nm a') || h.firstSeen('#cands .chead');
        var c = qa('#cands section.cand').filter(function(s){ return !!q(pick, s); })[0]; return c ? q('.chead', c) : h.firstSeen('#cands .chead'); },
      ok: has, skip: has };
  };
  var copied = function(){ return qa('#cands .seccopy.was, #cands .seccopy.ok').length; };
  /* the overall comment Lite drafts (9 Dec 2026): a draft not used yet has Use this comment; once used, it is gone */
  var ocUsed = function(){ return !inOpen('[data-ockeep]'); };
  var ocNow = function(){ var c = opened(), t = c && q('.ococ', c); return t ? (t.textContent || '') + '|' + ((q('textarea', t) || {}).value || '') : ''; };
  var lastBox = function(action){ var box = qa(OPEN + ' .sec.fld' + (action ? '.action' : ':not(.action)') + '[data-sec]').filter(function(s){ return /^(plan|teach)/.test(s.dataset.sec || ''); });
    var t = []; box.forEach(function(b){ t = t.concat(qa('.pt textarea', b)); }); return t[t.length - 1] || null; };
  var writeIn = function(action){ return function(){ var a = active(); return a && a.matches && a.matches(OPEN + ' .pt textarea') ? a : lastBox(action); }; };
  var addSteps = function(action, word){
    var sel = OPEN + ' .sec.fld' + (action ? '.action' : ':not(.action)') + ' [data-add]';
    return [openStep(),
      { text: 'Press Add ' + word + ', at the foot of the box, under Planning or under Teaching.', aim: sel, snap: points, ok: function(s){ return points() > s; } },
      { text: 'Write the point in the new line.', aim: writeIn(action), done: { typed: OPEN + ' .pt textarea', min: 10 }, settle: true }];
  };
  var drawer = function(cls, label){
    var det = OPEN + ' details.reuse' + cls;
    return [openStep(),
      { text: 'Press ' + label + ', at the foot of the box you are filling.', aim: det + ' > summary', ok: function(){ return qa(det).some(function(d){ return d.open; }); }, skip: function(){ return qa(det).some(function(d){ return d.open; }); } },
      { text: 'Press a point to add it to the box.', aim: OPEN + ' details.reuse[open] .lines button', snap: points, ok: function(s){ return points() > s; },
        skip: function(){ return !h.firstSeen(OPEN + ' details.reuse[open] .lines button'); } }];
  };
  var drawerEnd = function(){ return h.firstSeen(OPEN + ' details.reuse[open] .lines p.none') ? 'There is nothing to add from there yet. The line in the drawer says why.' : 'The point is in the box. Its criterion came with it.'; };
  var meetings = function(){ return qa('#agreed .gmlist li').length; }, keptBefore = 0;
  /* File all reports (9 Dec 2026): the card under the grading meeting's. The page marks the card with how many are due
     and filed, and counts the times the box was answered File, so Help can tell a filing from a Cancel. */
  var filingCard = function(){ var b = q('#filing'); return b && !b.hidden ? b : null; };
  var filingNum = function(k){ var b = filingCard(); return b ? (+b.dataset[k] || 0) : 0; };
  var fileRes = function(){ var r = q('#fileRes'); return r && !r.hidden ? (r.textContent || '').trim() : ''; };
  var filingDone = function(){ var b = q('#fileAll'); return !b || !b.disabled; }, runsBefore = 0;
  var hasFolder = function(){ try { return !!String((JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}).exportFolder || '').trim(); } catch (e) { return false; } };
  var formOpen = function(){ var d = q('#course details.cfold'); return !!(d && d.open); };
  var gradeNow = function(kind){ var s = inOpen('select.grade[data-grade="' + kind + '"]'); return s ? s.value : ''; };
  /* A grade changed after the grading meeting repaints the profiles, so the select chosen is not the one on screen after:
     done is the same trainee's grade, read again. */
  var gradeSnap = function(kind){ return function(){ var c = opened(); return { id: c ? c.dataset.id : '', v: gradeNow(kind) }; }; };
  var gradeMoved = function(kind){ return function(s){ s = s || {}; var c = qa('#cands section.cand').filter(function(x){ return x.dataset.id === s.id; })[0];
    var sel = c && q('select.grade[data-grade="' + kind + '"]', c); return !!sel && sel.value !== s.v; }; };
  var amended = function(){ return !!h.firstSeen(OPEN + ' .amends input.need'); };
  var finalLabel = function(){ var b = inOpen('.frbtn'); return b ? (b.textContent || '').trim() : 'Open the final report'; };
  /* The whole job (30 Nov 2026): one trainee's profile from the grade to the points, and the end of the course. */
  var ptsIn = function(action){ var c = opened(); return c ? qa('.sec.fld' + (action ? '.action' : ':not(.action)') + ' .pt textarea', c) : []; };
  var emptyPt = function(action){ return ptsIn(action).filter(function(t){ return !(t.value || '').trim(); })[0] || null; };
  var addBtn = function(action){ return OPEN + ' .sec.fld' + (action ? '.action' : ':not(.action)') + ' [data-add]'; };
  var jobAdd = function(action, words){ return { text: words, aim: addBtn(action), snap: points, ok: function(s){ return points() > s; }, skip: function(){ return ptsIn(action).length > 0; } }; };
  var jobWrite = function(action, words){ return { text: words, aim: function(){ return emptyPt(action); }, done: { typed: OPEN + ' .pt textarea', min: 10 }, settle: true, skip: function(){ return !emptyPt(action); } }; };
  var fieldVal = function(sel){ var e = inOpen(sel); return e ? String(e.value || '').trim() : ''; };
  var gradeStep = function(kind, label){ return { text: { desktop: 'Choose the grade under ' + label + ', at the top right of their profile.', phone: 'Choose the grade under ' + label + ', under their name.' },
    aim: OPEN + ' select.grade[data-grade="' + kind + '"]', snap: gradeSnap(kind), ok: gradeMoved(kind), skip: function(){ return !!gradeNow(kind); } }; };
  var howTo = { for: 'Write a trainee\'s grades profile from start to finish (how do I fill in the grades report, how do I do the grades, where do I start, how does this page work, take me through it).', steps: [
    openStep(),
    gradeStep('provisional', 'Provisional grade'),
    jobAdd(false, 'Press Add a strength, at the foot of a Strengths box, under Planning or under Teaching.'),
    jobWrite(false, 'Write the strength in the new line.'),
    jobAdd(true, 'Press Add an area for development, at the foot of an Areas for development box.'),
    jobWrite(true, 'Write the area for development in the new line.')
  ], end: 'That is the profile: the provisional grade, the strengths and the areas for development. Read each point and change it, or add more. The final grade comes at the end of the course.' };
  var finishCourse = { for: 'Finish a trainee at the end of the course, from start to finish: the final grade, the hours attended, the overall comment and the final report (final grades, end of course).', steps: [
    openStep(),
    gradeStep('final', 'Final grade'),
    { text: 'Type the hours in Hours attended, under Final course report, near the foot of their profile.', aim: OPEN + ' input[data-field="hoursAttended"]', done: { edited: OPEN + ' input[data-field="hoursAttended"]' }, skip: function(){ return !!fieldVal('input[data-field="hoursAttended"]'); } },
    { text: 'Read Lite\'s draft of the overall comment, under Hours attended. Press an underlined word to choose another, then press Use this comment.', aim: OPEN + ' [data-ockeep]', ok: ocUsed, skip: ocUsed },
    { text: 'Write the overall comment in the box under Hours attended.', aim: OPEN + ' textarea[data-field="overall"]', done: { typed: OPEN + ' textarea[data-field="overall"]', min: 15 }, settle: true, skip: function(){ return !inOpen('textarea[data-field="overall"]') || !!fieldVal('textarea[data-field="overall"]'); } },
    { text: function(){ return 'Press ' + finalLabel() + ', beside Hours attended.'; }, aim: OPEN + ' .frbtn', done: { click: OPEN + ' .frbtn' } }
  ], end: 'The final report opens. Help is on that page too.' };
  var printWalk = { for: 'Print the grades report, or save it as a PDF (every trainee, open or closed).', steps: [
    { text: { desktop: 'Press Print / Save as PDF, at the top right.', phone: 'Press Print / Save as PDF, under the title.' }, aim: '#printBtn', done: { click: '#printBtn' } }
  ], end: 'In the print window, choose Save as PDF as the printer to keep a file. It prints every trainee and the Centre Grade Form.' };
  var copyBox = { for: 'Copy a box and paste it into Appian, Cambridge\'s site (how do I get the grades into Appian, send the grades to Cambridge, copy a strength list, the areas for development, the evidence).', steps: [openStep(),
    { text: 'Press copy, at the top right of the box. It says copied, and keeps a tick until its words change or the page is reloaded.', aim: OPEN + ' [data-seccopy]', done: { click: OPEN + ' [data-seccopy]' } },
    { text: { desktop: 'Press Open Appian, at the top right of the page. It opens in a new tab.', phone: 'Press Open Appian, under the title. It opens in a new tab.' }, aim: '#appianLink', done: { click: '#appianLink' }, skip: function(){ return !h.firstSeen('#appianLink'); } }
  ], end: function(){ return h.firstSeen('#appianLink') ? 'Paste it into the same box in Appian, in the other tab. Then come back for the next box: one box at a time.' : 'It is copied. Open Appian yourself and paste it into the same box there. Then come back for the next box: one box at a time.'; } };
  var copyProfile = { for: 'Copy one trainee\'s whole profile.', steps: [openStep(),
    { text: 'Press Copy this profile, at the foot of their profile.', aim: OPEN + ' [data-copyprofile]', done: { click: OPEN + ' [data-copyprofile]' } }
  ], end: 'Their grades and every box are copied, ready to paste.' };
  var copyAll = { for: 'Copy every trainee and the Centre Grade Form at once.', steps: [
    { text: { desktop: 'Press Copy all, at the top right.', phone: 'Press Copy all, under the title.' }, aim: '#copyAll', done: { click: '#copyAll' } }
  ], end: 'Everything is copied, one trainee after another.' };
  var appian = { for: 'Open Appian, Cambridge\'s site for the grades, in a new tab.', avail: { shown: '#appianLink' }, steps: [
    { text: { desktop: 'Press Open Appian, at the top right. It opens in a new tab, so this page stays open behind it.', phone: 'Press Open Appian, under the title. It opens in a new tab, so this page stays open behind it.' }, aim: '#appianLink', done: { click: '#appianLink' } }
  ], end: 'Copy a box here, then paste it into Appian in the other tab.' };
  var finalReport = { for: 'Open a trainee\'s final course report.', steps: [openStep(),
    { text: function(){ return 'Press ' + finalLabel() + ', under Final course report in their profile.'; }, aim: OPEN + ' .frbtn', done: { click: OPEN + ' .frbtn' } }
  ], end: 'The final report opens. Help is on that page too.' };
  var formRead = { for: 'Open the Centre Grade Form, the four boxes about the whole course (teaching practice, supervision and feedback, tutorials, additional comments).', steps: [
    { text: 'Press Open the Centre Grade Form, at the foot of the page.', aim: '#course details.cfold > summary', ok: formOpen, skip: formOpen }
  ], end: 'The four boxes are open. Each has its own copy button.' };
  var common = [
    'This is the Grades report: the grades and the profile the tutors write for each trainee, in the shape of Cambridge\'s Centre Grade Form. The tutors write it, box by box, and it is copied from here into Appian.',
    'The Summary at the top lists every trainee with their provisional and final grade, as Appian has them. Not yet means no grade is chosen.',
    'Below it, each trainee has a profile: the two grades, then strengths and areas for development under Planning and under Teaching, then the final course report box.',
    'Provisional grade has seven grades, from Fail to Pass A with the in-between grades such as Pass / Pass B, then Withdrawn, Extension and Deferral. Final grade has Fail, Pass, Pass B and Pass A, then the same three.',
    'A grade marked "ruled out by assignments" is one that a failed written assignment rules out, as Handbook 11.6 says. One failed assignment rules out Pass A; more than one rules out a Pass. The line in red under the name says which.',
    'A borderline provisional grade, such as Pass / Pass B, brings a box for the evidence for the higher grade. It also comes when one assignment failed and the grade is still a Pass.',
    'Choosing a final grade brings the box With the final grade: the update on strengths and action points, and the evidence for a higher grade.',
    'Each box has its own copy button, because Appian takes one box at a time. A copied box keeps its tick until its words change. The ticks are not saved: reloading the page clears them.',
    'Copy this profile copies one trainee. Copy all, at the top, copies every trainee and the Centre Grade Form.',
    'Open Appian opens Cambridge\'s Appian in a new tab, so this page stays open behind it. A course can set its own address on Course admin.',
    'The Centre Grade Form, at the foot of the page, has the four boxes about the whole course that Cambridge asks for: Teaching Practice, Teaching Practice Supervision and Feedback, Tutorials, and Additional Comments.',
    'Hours attended and the overall comment, under Final course report, go on the trainee\'s final report. The overall comment comes with the final grade, and so does the final report: until then there is no comment box, and the report\'s button says it needs a final grade.',
    'After the grading meeting, a copy of the agreed provisional grades is kept with its date. A provisional grade changed after that shows under Changed since the grade meeting, with the reason. Giving or changing a final grade asks nothing.',
    'Trainees cannot open this page.'
  ];
  var tutor = {
    about: 'the "Grades report", Cambridge\'s Centre Grade Form as a screen: every trainee\'s provisional and final grade, their strengths and areas for development, the final course report box, and the course\'s own four boxes, written by the tutors and copied into Appian',
    guide: {
      how_to: howTo,
      finish_course: finishCourse,
      open_profile: { for: 'Only open one trainee\'s profile, to read it (see one trainee, see their grades).', steps: [openStep()], end: 'Their profile is open. Open all, above the profiles, opens every one.' },
      provisional: { for: 'Choose or change a trainee\'s provisional grade.', steps: [openStep(),
        { text: { desktop: 'Choose the grade under Provisional grade, at the top right of their profile.', phone: 'Choose the grade under Provisional grade, under their name.' },
          aim: OPEN + ' select.grade[data-grade="provisional"]', snap: gradeSnap('provisional'), ok: gradeMoved('provisional') }
      ], end: function(){ return amended() ? 'The change is kept under Changed since the grade meeting. Write why it changed in the box there.' : 'It is ' + (gradeNow('provisional') || 'cleared') + '. It saves by itself, and the Summary shows it too.'; } },
      final: { for: 'Choose or change a trainee\'s final grade.', steps: [openStep(),
        { text: { desktop: 'Choose the grade under Final grade, at the top right of their profile.', phone: 'Choose the grade under Final grade, under their name.' },
          aim: OPEN + ' select.grade[data-grade="final"]', snap: gradeSnap('final'), ok: gradeMoved('final') }
      ], end: function(){ return amended() ? 'The change is kept under Changed since the grade meeting. Write why it changed in the box there.' : gradeNow('final') ? 'It is ' + gradeNow('final') + '. With the final grade has opened under the lists, and the final report can be opened now.' : 'The final grade is cleared.'; } },
      add_strength: { for: 'Add a strength to a trainee\'s profile, under Planning or Teaching.', steps: addSteps(false, 'a strength'), end: 'The strength is in. Press code beside it to choose its criterion.' },
      add_area: { for: 'Add an area for development (an action point) to a trainee\'s profile.', steps: addSteps(true, 'an area for development'), end: 'It is in. Press code beside it to choose its criterion.' },
      code: { for: 'Choose or change the criterion of a point (its code, such as 5f).', avail: { exists: '#cands .pt' }, steps: [openStep('.pt'),
        { text: 'Press the code at the right of the point, then choose the criterion from the list.', aim: function(){ return inOpen('.pt .chip.none select') || inOpen('.pt .chip select'); }, done: { edited: OPEN + ' .pt .chip select' } }
      ], end: 'The criterion is set. It is copied in brackets after the point.' },
      remove_point: { for: 'Take a point out of a trainee\'s profile (delete a strength or an area for development).', avail: { exists: '#cands .pt' }, steps: [openStep('.pt'),
        { text: 'Press the cross at the right of the point. It is taken out at once.', aim: OPEN + ' .pt .rm', snap: points, ok: function(s){ return points() < s; } }
      ], end: 'The point is gone.' },
      from_tp: { for: 'Add a point from this trainee\'s TP feedback (reuse what was written in their TPs).', steps: drawer('.tprec', 'From the TP records'), end: drawerEnd },
      from_other: { for: 'Reuse a point already written for another trainee on this course.', steps: drawer(':not(.tprec)', 'From another trainee'), end: drawerEnd },
      hours: { for: 'Write the hours a trainee attended, for their final report.', steps: [openStep(),
        { text: 'Type the hours in Hours attended, under Final course report.', aim: OPEN + ' input[data-field="hoursAttended"]', done: { edited: OPEN + ' input[data-field="hoursAttended"]' } }
      ], end: 'The hours are saved. They go on the cover of the final report.' },
      overall_comment: { for: 'Write the overall comment for a trainee\'s final report (use Lite\'s draft of it, or write it).', steps: [openStep(),
        gradeStep('final', 'Final grade'),
        { text: 'Read Lite\'s draft under Hours attended. Press an underlined word to choose another, then press Use this comment.', aim: OPEN + ' [data-ockeep]', ok: ocUsed, skip: ocUsed },
        { text: 'Write the comment in the box under Hours attended.', aim: OPEN + ' textarea[data-field="overall"]', done: { typed: OPEN + ' textarea[data-field="overall"]', min: 15 }, settle: true, skip: function(){ return !inOpen('textarea[data-field="overall"]'); } }
      ], end: function(){ return inOpen('.ocd.kept') ? 'It is on the report, under Overall Comment. Press an underlined word to change it, or Edit the text to change anything.' : 'It is saved. It closes the final report, under Overall Comment.'; } },
      choose_word: { for: 'Change a word in Lite\'s draft of the overall comment (another adjective, strength, action point or recommendation).', avail: { exists: '#cands .ocw' },
        why_not: function(){ return 'Lite drafts the overall comment once a trainee\'s final grade is Pass, Pass B or Pass A and their comment is empty. The words that can change are underlined in the draft, under Hours attended.'; }, steps: [openStep('.ocw'),
        { text: 'Press an underlined word in the draft, under Hours attended.', aim: OPEN + ' .ocw', ok: function(){ return !!inOpen('.ocpick'); } },
        { text: 'Press the one you want instead, in the list under it.', aim: function(){ var c = opened(); return c ? (q('.ocpick [aria-pressed="false"]', c) || q('.ocpick button', c)) : null; }, snap: ocNow, ok: function(s){ return ocNow() !== s; } }
      ], end: 'It is changed, and the comment is on the report. Pronouns, above the draft, change her, his or their all through it.' },
      amend_reason: { for: 'Give the reason a provisional grade changed after the grading meeting.', avail: { exists: '#cands .amends input' }, steps: [openStep('.amends input'),
        { text: 'Write why it changed, in the box under Changed since the grade meeting.', aim: function(){ return inOpen('.amends input.need') || inOpen('.amends input'); }, done: { typed: OPEN + ' .amends input', min: 6 }, settle: true }
      ], end: 'The reason is kept beside the change.' },
      final_report: finalReport,
      copy_box: copyBox,
      copy_profile: copyProfile,
      copy_all: copyAll,
      appian: appian,
      centre_form: { for: 'Write the Centre Grade Form, the four boxes about the whole course (teaching practice, supervision and feedback, tutorials, additional comments).', steps: [
        formRead.steps[0],
        { text: 'Click the box you want to write, under its heading.', aim: function(){ return qa('#course textarea').filter(function(t){ return !(t.value || '').trim(); })[0] || q('#course textarea'); },
          done: { focus: '#course textarea' }, skip: { focus: '#course textarea' } },
        { text: 'Write it.', aim: function(){ var a = active(); return a && a.matches && a.matches('#course textarea') ? a : q('#course textarea'); }, done: { typed: '#course textarea', min: 15 }, settle: true }
      ], end: 'It is saved with the course, for every tutor. The line on the fold counts how many are written.' },
      keep_copy: { for: 'Keep a copy of the agreed grades after the grading meeting (record the grade meeting).', avail: { shown: '#recordMeeting' }, steps: [
        { text: function(){ return 'Press ' + (((q('#recordMeeting') || {}).textContent || '').trim() || 'Keep a copy of the agreed grades') + ', near the foot of the page, under the profiles. A box asks first.'; }, aim: '#recordMeeting',
          snap: function(){ keptBefore = meetings(); return 0; }, ok: function(){ return !!dialog(); } },
        { text: 'To keep it, press Keep the copy. Cancel keeps nothing.', aim: '.confirm-overlay .confirm-action', ok: function(){ return !dialog(); }, skip: function(){ return !dialog(); } }
      ], end: function(){ return meetings() > keptBefore ? 'The copy is kept with today\'s date. A provisional grade changed from now on asks for a reason.' : 'Nothing new was kept.'; } },
      file_all: { for: 'File every final report that is ready, each in its trainee\'s folder, in one go, once the grades are confirmed (file all the reports, put the final reports in the portfolios, give the trainees their reports).', avail: { shown: '#fileAll' },
        why_not: function(){ return !hasFolder() ? 'File all reports shows only when the course has a center folder. The center folder is added on Course admin.'
          : !filingCard() ? 'File all reports shows once a trainee has a final grade. The final grade is chosen in each trainee\'s profile.'
          : 'There is no report left to file: every trainee with a final grade has theirs in their folder. The line under The final reports counts them.'; }, steps: [
        { text: 'Press File all reports, near the foot of the page, under The final reports. A box asks first, and names everyone it will file.', aim: '#fileAll',
          snap: function(){ runsBefore = filingNum('runs'); return 0; }, ok: function(){ return !!dialog(); } },
        { text: function(){ return 'To file them, press ' + (((q('.confirm-overlay .confirm-action') || {}).textContent || '').trim() || 'File all') + '. Cancel files nothing.'; }, aim: '.confirm-overlay .confirm-action', ok: function(){ return !dialog(); }, skip: function(){ return !dialog(); } },
        { text: 'They are filed one at a time. Keep the page open until the line under the count says how it went.', aim: '#fileRes', ok: filingDone, skip: filingDone }
      ], end: function(){ return filingNum('runs') > runsBefore ? (fileRes() || 'It is done.') : 'Nothing was filed.'; } },
      open_all: { for: 'Open every trainee\'s profile at once (or close them all).', steps: [
        { text: 'Press Open all, above the profiles, at the right. Close all, beside it, closes them.', aim: '#openAll', done: { click: '#openAll' } }
      ], end: 'Every profile is open.' },
      save: { for: 'Save the grades report now.', steps: [
        { text: { desktop: 'Press Save, at the top right. It saves by itself too.', phone: 'Press Save, under the title. It saves by itself too.' }, aim: '#saveBtn', done: { click: '#saveBtn' } }
      ], end: 'Saved.' },
      print: printWalk,
      back: { for: 'Go back to the tutor dashboard.', steps: [
        { text: 'Press Tutor dashboard, at the top left.', aim: 'a.back', done: { click: 'a.back' } }
      ], end: 'Help is on the tutor dashboard too.' }
    },
    facts: common.concat([
      'The order of the work: open a trainee\'s profile, choose the provisional grade, and write the strengths and areas for development. After the grading meeting, keep a copy of the agreed grades. At the end of the course, choose the final grade, then write the hours, and use Lite\'s draft of the overall comment or write your own.',
      function(){ var n = qa('#cands section.cand').length; if (!n) return ''; var set = function(i){ return qa('#cohort tbody tr[data-open]').filter(function(r){ var c = r.children[i]; return c && !c.classList.contains('d'); }).length; };
        var p = set(2), f = set(3); return p < n ? 'Next: ' + (n - p) + ' of ' + n + ' trainees have no provisional grade yet. The Summary says Not yet beside them.' : f < n ? 'Every trainee has a provisional grade. ' + (n - f) + ' of ' + n + ' have no final grade yet; that comes at the end of the course.' : 'Every trainee has a provisional and a final grade. What is left is copying each box into Appian, and the Centre Grade Form at the foot.'; },
      'Not done on this page: TP feedback, marking and the CELTA 5 stages are on their own pages, from the tutor dashboard. Trainees are added on Course admin. The grades are not sent to Cambridge from here: each box is copied and pasted into Appian.',
      'It saves by itself a moment after anything is typed or chosen. The word beside Save says Saving, then Saved. Save writes at once, and leaving the page saves too.',
      'Profiles start closed. Opening one leaves the others as they are, so two can be read side by side.',
      'In an empty profile, the points come in already from the last three returned TPs, each with its criterion. They join the record when one is changed or Save is pressed.',
      'Once a trainee\'s final grade is Pass, Pass B or Pass A and their overall comment is empty, Lite drafts the comment from their record: the strengths and action points in their TP feedback across the course, the CELTA 5 stages, the written assignments and the final grade.',
      'The draft follows one model for every trainee. Each underlined word can change: press it to choose another. A strength or an action point can be swapped for another of the trainee\'s own.',
      'Pronouns, above the draft, come from the trainee\'s own answers to the questions for their tutors: their pronouns, or else their answer about gender. With neither, Lite writes their. Changing it changes her, his or their all through the comment.',
      'The last sentence recommends the trainee as strongly as the final grade does, and never more strongly: happy to recommend for a Pass, highly recommend for a Pass B, recommend without hesitation for a Pass A. A Pass B or a Pass A can be given a milder one.',
      'If the final grade goes down after the comment is used, the recommendation is not changed. A line above the comment says it is stronger than the grade. Pressing the recommendation shows the ones that fit.',
      'The draft goes on the report only when a tutor uses it: Use this comment, a changed word, or Edit the text. Until then the final report has no overall comment.',
      'Edit the text opens the comment in its box, to change anything. Emptied, the box brings Lite\'s draft back the next time the page opens.',
      'A comment a tutor has written is never replaced by a draft. Lite drafts nothing for a Fail, for Withdrawn, Extension or Deferral, or for a trainee with no TP feedback.',
      function(){ var n = qa('#cands .ocd:not(.kept)').length; return n ? n + (n === 1 ? ' trainee has' : ' trainees have') + ' a draft overall comment that is not on the report yet.' : ''; },
      'From the TP records adds a point this trainee was given in their TP feedback. From another trainee reuses a point already written for someone else on this course.',
      'Keep a copy of the agreed grades is pressed once, after the grading meeting with the assessor. It asks first, then keeps every trainee\'s grades with the date.',
      'File all reports, under The final reports near the foot of the page, files every final report that is ready, each as a PDF called Final report in its trainee\'s folder in the center\'s Drive. It shows on a tutor\'s link when the course has a center folder.',
      'A report is ready to file when the trainee has a final grade and their report is not filed yet. A trainee who withdrew, or whose final grade is Withdrawn, Extension or Deferral, has no report to file.',
      'Filing puts each report in the trainee\'s portfolio, where they can read it and their grade, so the reports are filed only once the grades are confirmed. Where the course sends its end-of-course emails, each trainee then gets an email saying their report is there. The box that asks first says both.',
      'The reports are filed one at a time. A report that did not file is named in the line under the count: press File all reports again to file it. A report already filed is not filed again. One trainee\'s report can also be filed from their final report page.',
      function(){ var r = fileRes(); return r ? 'The line under The final reports says: ' + r : ''; },
      'The assessor can open this page from the assessor pack, read only, and copy every box.',
      function(){ var n = qa('#cands section.cand').length, o = qa(OPEN).length; return n ? o + ' of ' + n + ' profiles are open now.' : 'There are no trainees on the course yet. They are added on Course admin.'; }
    ]),
    tips: [
      { id: 'gr-copy-tick', text: 'A copied box keeps its tick until the page is reloaded, so in one sitting you can see which boxes have gone into Appian.', after: 'copy_box' },
      { id: 'gr-two-open', text: 'Profiles open on their own: open two to read them side by side.', after: 'open_profile' },
      { id: 'gr-tp-drawer', text: 'From the TP records, under each box, lists this trainee\'s own TP feedback points, newest first.', after: 'add_strength' },
      { id: 'gr-appian-tab', text: 'Open Appian opens a new tab: copy a box here, paste it there, and come back.', when: { shown: '#appianLink' } },
      { id: 'gr-ruled-out', text: 'A grade marked "ruled out by assignments" can still be chosen. The red line under the name says why it is marked.', when: { exists: '#cands .cap' } },
      { id: 'gr-oc-words', text: 'In Lite\'s draft of the overall comment, each underlined word is a choice: press it to see the others.', when: { exists: '#cands .ocw' } }
    ],
    screen: {
      trainees: function(){ return qa('#cands section.cand').length; },
      profiles_open: function(){ return qa(OPEN).length; },
      provisional_grades_set: function(){ return qa('#cohort tbody tr[data-open]').filter(function(r){ var c = r.children[2]; return c && !c.classList.contains('d'); }).length; },
      final_grades_set: function(){ return qa('#cohort tbody tr[data-open]').filter(function(r){ var c = r.children[3]; return c && !c.classList.contains('d'); }).length; },
      saving_state: function(){ return ((q('#saveState') || {}).textContent || '').trim(); },
      grade_meeting_copies_kept: meetings,
      final_reports_ready_to_file: function(){ return filingNum('due'); },
      final_reports_filed: function(){ return filingNum('filed'); },
      filing_now: function(){ return !filingDone(); },
      centre_grade_form_open: formOpen,
      boxes_copied: copied,
      overall_drafts_not_used_yet: function(){ return qa('#cands .ocd:not(.kept)').length; },
      overall_comments_from_the_draft: function(){ return qa('#cands .ocd.kept').length; }
    },
    names: function(){ return qa('#cands .wname, #cohort .nm a').map(function(e){ return e.textContent || ''; }).concat(tutorNames()); }
  };
  var assessor = {
    about: 'the "Grades report" through the assessor link, read only: every trainee\'s provisional and final grade, their strengths and areas for development, and the Centre Grade Form, each box with a copy button for Appian',
    guide: {
      read_trainee: { for: 'Read one trainee\'s grades and profile (how do I see a trainee\'s grades, find a trainee, where do I start, how do I use this page).', avail: { exists: '#cohort .nm a' }, steps: [
        { text: 'Press the trainee\'s name in the Summary, at the top. The page moves down to their profile.', aim: '#cohort .nm a', done: { click: '#cohort .nm a' } }
      ], end: 'Their profile starts with the provisional and final grade. Under them are strengths and areas for development for Planning and for Teaching, then the final course report. Each box has copy.' },
      copy_box: copyBox,
      copy_profile: copyProfile,
      copy_all: copyAll,
      appian: appian,
      final_report: finalReport,
      centre_form: formRead,
      print: printWalk,
      pack: { for: 'Go back to the assessor pack.', avail: { shown: '#hubAkBack' }, steps: [
        { text: 'Press Back to the assessor pack, at the top left.', aim: '#hubAkBack', done: { click: '#hubAkBack' } }
      ], end: 'Help is on the assessor pack too.' }
    },
    facts: common.concat([
      'For the assessor, this page is for reading and copying. Read the Summary at the top for every grade, then each trainee\'s profile under it. Press a name in the Summary to jump to that profile. Each box has copy, for Appian.',
      'Nothing is agreed, approved or sent to Cambridge on this page. The grades are agreed at the grading meeting; the tutors then keep a copy of the agreed grades here, with its date. The grades go to Cambridge through Appian.',
      'The trainees\' TP documents, plans, assignments and CELTA 5 are not on this page. They are in the assessor pack: Back to the assessor pack, at the top left.',
      'The assessor link is read only: the grades and the boxes cannot be changed from it, but every box can be copied.',
      'Every trainee\'s profile is open, one under another, below the Summary.',
      'The tutors write this page. The grades update when a tutor changes them; reload the page to see the latest.',
      'Back to the assessor pack, at the top left, goes back to the pack.'
    ]),
    tips: [
      { id: 'gra-copy', text: 'Each box\'s copy button copies just that box, the way Appian\'s form takes it.' },
      { id: 'gra-appian', text: 'Open Appian opens a new tab, so the grades stay open here to copy from.', when: { shown: '#appianLink' } },
      { id: 'gra-final', text: 'The button under Final course report in each profile opens that trainee\'s final report.' }
    ],
    screen: {
      trainees: function(){ return qa('#cands section.cand').length; },
      provisional_grades_set: function(){ return qa('#cohort tbody tr[data-open]').filter(function(r){ var c = r.children[2]; return c && !c.classList.contains('d'); }).length; },
      final_grades_set: function(){ return qa('#cohort tbody tr[data-open]').filter(function(r){ var c = r.children[3]; return c && !c.classList.contains('d'); }).length; },
      grade_meeting_copies_kept: meetings,
      centre_grade_form_open: formOpen
    },
    names: function(){ return qa('#cands .wname, #cohort .nm a').map(function(e){ return e.textContent || ''; }).concat(tutorNames()); }
  };
  return { tutor: tutor, assessor: assessor };
});
