/* Help on the trainee tracker (7_candidate_tracker.html), 30 Nov 2026.
 * One row per trainee: the TP squares, the assignment boxes and the CELTA 5 stages. A click on a square or a box opens
 * the strip under the tracker (#detail): this TP or assignment, where they stand, and their records, with the doors to
 * the pages where the work is. A tutor sets two things here only (the Fail warning letter's date and Withdrawn); a
 * trainee sees their own row; the assessor reads the tutor's grid. Every label below is the page's own. */
HubHelpGuides.add('7_candidate_tracker', function(h){
  var q = h.q, qa = h.qa, seen = h.seen;
  var stripOpen = function(){ return !!h.firstSeen('#detail .dk'); };
  var stripOn = function(kind){ var e = q('#detail .dk-col h3'); return stripOpen() && !!e && (e.textContent || '').indexOf(kind) === 0; };
  var glance = function(){ return document.body.classList.contains('v-g'); };
  var primary = function(){ var a = h.firstSeen('#detail .act.primary'); return a ? (a.textContent || '').trim() : ''; };
  var ANY = '.t1 .cell';
  var TP_DONE = '.t1 .cell.tp.s, .t1 .cell.tp.a, .t1 .cell.tp.n';
  var TP_TAUGHT = '.t1 .cell.tp.s, .t1 .cell.tp.a, .t1 .cell.tp.n, .t1 .cell.tp.u';
  /* the strip is on a TP and offers its feedback (any primary button would do otherwise: an assignment's mark sheet) */
  var tpPrimary = function(){ return stripOn('This TP') && !!h.firstSeen('#detail .act.primary'); };
  var has = function(sel){ return function(){ return !!h.firstSeen(sel); }; };
  /* The box's class is not enough: .resub also draws Sent back (no marked record), and .late also draws Resubmit, late
     (no Give more time). So these boxes are picked by the word they show. */
  var boxSaying = function(re){ return function(){ return qa('.t1 .cell.as').filter(function(b){ return seen(b) && re.test(((q('em', b) || {}).textContent || '').trim()); }); }; };
  var MARKED = boxSaying(/^(Pass|Pass, second try|Resubmit|Resubmit, late|Fail)$/);   /* tutor and assessor: a marked record */
  var MINE_MARKED = boxSaying(/^(Pass|Pass, second try|Fail)$/);                     /* the trainee's Open the record */
  var EMPTY = boxSaying(/^(Not yet|Due .+|Due soon|Late)$/);                         /* nothing handed in: Give more time */
  var any = function(list){ return function(){ return list().length > 0; }; };
  var openBox = function(list, words, then){
    return { text: words, aim: function(){ return list()[0] || null; }, done: { shown: then }, skip: function(){ return !!h.firstSeen(then); } };
  };
  var listVisible = function(){ return !glance(); };
  var onFilter = function(){ var b = q('#filters .filter.on'); return b ? b.getAttribute('data-f') : 'Everyone'; };
  /* the strip, opened from any square or box (skipped when it is already open) */
  var openStrip = { text: 'Click any square or box in the trainee\'s row. A strip opens under the tracker.', aim: ANY,
    done: { all: [{ click: ANY }, { shown: '#detail .dk' }] }, skip: stripOpen };
  var openFrom = function(sel, words, then){
    return { text: words, aim: sel, done: { all: [{ click: sel }, { shown: then }] }, skip: function(){ return !!h.firstSeen(then); } };
  };
  var pressIn = function(sel, label){
    return { text: function(){ var a = h.firstSeen(sel); return 'Press ' + (a ? (a.textContent || '').trim() : label) + ', in the strip under the tracker.'; }, aim: sel, done: { click: sel } };
  };
  var names = function(){
    var out = [];
    qa('.t1 .who b, .dk-who b, .dk-head .m, #glance td.name').forEach(function(e){ out.push(e.textContent || ''); });
    qa('#glance .pc h3').forEach(function(e){ out.push((e.firstChild && e.firstChild.textContent) || ''); });
    try { var r = JSON.parse(localStorage.getItem('connect_roster_v1') || '{}') || {}; Object.keys(r.trainees || {}).forEach(function(k){ out.push((r.trainees[k] || {}).name || ''); }); } catch (e) {}
    try { var s = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}; String(s.tutorNames || '').split(',').forEach(function(n){ out.push(n); }); } catch (e) {}
    return out.filter(Boolean);
  };
  var common = {
    open_strip: { for: 'See the details of one TP or one assignment (open a square or a box, look at a lesson, look at a trainee).', avail: has(ANY),
      steps: [{ text: 'Click a square or a box in a trainee\'s row. A square is a TP; a box is an assignment.', aim: ANY, done: { all: [{ click: ANY }, { shown: '#detail .dk' }] } }],
      end: 'The strip is open under the tracker. Close is at its top right.' },
    close_strip: { for: 'Close the strip under the tracker.', avail: stripOpen,
      steps: [{ text: 'Press Close, at the top right of the strip.', aim: '#closeDetail', done: { hidden: '#detail .dk' } }], end: 'The strip is closed.' },
    stage: { for: 'Open a stage of the CELTA 5 (Stage 1, Stage 2 or Stage 3, the record, sign a stage).', avail: has('.t1 .c5 a.st'),
      /* the stages sit at the right of the row only above 1240px; below, they wrap under the boxes. Stage 3 shows only when it is needed or returned. */
      steps: [{ text: function(){ var n = qa('.t1 .c5 a.st').filter(seen).some(function(a){ return /^Stage 3/.test(a.textContent || ''); }); return 'Click ' + (n ? 'Stage 1, Stage 2 or Stage 3' : 'Stage 1 or Stage 2') + (window.innerWidth > 1240 ? ', at the right of the row.' : ', under the assignment boxes.'); },
        aim: '.t1 .c5 a.st', done: { click: '.t1 .c5 a.st' } }],
      end: 'The CELTA 5 opens at that stage. Help is on that page too.' }
  };
  var glanceWalk = { for: 'See everyone in one table (At a glance, the overview, the summary).', avail: function(){ return !glance() && !!h.firstSeen('#vsw'); },
    steps: [{ text: { desktop: 'Press At a glance, at the top right of the tracker.', phone: 'Press At a glance, at the right, under Everyone.' }, aim: '#vsw button[data-v="g"]', done: { shown: '#glance' } }],
    end: function(){ return h.phone() ? 'Each trainee is a card now. Tracker, beside it, brings the rows back.' : 'Everyone is in one table now. Tracker, beside it, brings the rows back.'; } };
  var trackerWalk = { for: 'Go back from At a glance to the tracker rows.', avail: glance,
    steps: [{ text: 'Press Tracker, beside At a glance.', aim: '#vsw button[data-v="t"]', done: { hidden: '#glance' } }], end: 'The tracker rows are back.' };
  var filterWalk = { for: 'Show only the trainees who need something (to mark, stages to sign, need a look).', avail: { all: [{ count: '#filters .filter', min: 2 }, listVisible] },
    steps: [{ text: { desktop: 'Press one of the counts at the top left: to mark, stages to sign or need a look.', phone: 'Press one of the counts at the top: to mark, stages to sign or need a look.' },
      /* the counts are drawn again on the press, so the press is read from the count now chosen */
      aim: '#filters .filter:not([data-f="Everyone"])', snap: function(){ return onFilter(); }, ok: function(s){ var f = onFilter(); return f !== 'Everyone' && f !== s; } }],
    end: 'Only those trainees show now. Everyone shows them all again.' };

  /* ---- the tutor ---- */
  var tutor = {
    about: 'the Trainee tracker, the tutor\'s view of the whole course: one row per trainee with their TP squares, their assignment boxes and their CELTA 5 stages, and a strip with the details of whatever square or box is clicked',
    guide: {
      open_strip: common.open_strip, close_strip: common.close_strip,
      tp_feedback: { for: 'Open the feedback for one TP (sign off feedback, the TP record, what they did in an earlier TP).', avail: has(TP_TAUGHT), steps: [
        { text: 'Click a colored square in the trainee\'s row. Each square is one TP, in order.', aim: TP_TAUGHT,
          done: { all: [{ click: TP_TAUGHT }, tpPrimary] }, skip: tpPrimary },
        pressIn('#detail .act.primary', 'the button')
      ], end: 'It opens on the feedback page. Help is on that page too.' },
      mark: { for: 'Open the mark sheet for an assignment waiting to be marked.', avail: has('.t1 .cell.as.mark'), steps: [
        openFrom('.t1 .cell.as.mark', 'Click a dark blue box that says To mark.', '#detail a.act[href^="10_tutor_assignment_marking"]'),
        pressIn('#detail a.act[href^="10_tutor_assignment_marking"]', 'Open the mark sheet')
      ], end: 'The mark sheet opens. Help is on that page too.' },
      marked_record: { for: 'Open a marked assignment\'s record (the outcome, the comments).', avail: any(MARKED), steps: [
        openBox(MARKED, 'Click a box that says Pass, Resubmit or Fail.', '#detail a.act[href^="11_assignment_record"]'),
        pressIn('#detail a.act[href^="11_assignment_record"]', 'Open the marked record')
      ], end: 'The marked record opens. Help is on that page too.' },
      more_time: { for: 'Give a trainee more time for an assignment (an extension, a new deadline).', avail: any(EMPTY), steps: [
        openBox(EMPTY, 'Click the assignment\'s box in the trainee\'s row, one with nothing handed in yet: Not yet, Due, Due soon or Late.', '#detail a.act[href*="#extAt"]'),
        pressIn('#detail a.act[href*="#extAt"]', 'Give more time')
      ], end: 'The assignment\'s page opens at the date box for this trainee. Help is on that page too.' },
      stage: common.stage,
      letter_issued: { for: 'Record that the Fail warning letter has been given (mark it as issued).', avail: has(ANY), steps: [
        openStrip,
        { text: 'Under Records, press Mark as issued today, beside Fail warning letter. The trainee then sees on their own tracker that a letter was issued.', aim: '#detail .sg[data-field="failLetter"][data-value="today"]',
          done: { shown: '#detail .sg[data-field="failLetter"].on' }, skip: { shown: '#detail .sg[data-field="failLetter"].on' } }
      ], end: function(){ return h.firstSeen('#detail .sg[data-field="failLetter"].on') ? 'It says Issued, with today\'s date. Pressing it again undoes it.' : 'Nothing was changed.'; } },
      write_letter: { for: 'Write the Fail warning letter.', avail: has(ANY), steps: [
        openStrip,
        { text: 'Under Records, press Write the letter, beside Fail warning letter.', aim: '#detail a.sg[href^="22_fail_letter"]', done: { click: '#detail a.sg[href^="22_fail_letter"]' } }
      ], end: 'The letter page opens. Help is on that page too.' },
      malpractice: { for: 'Write or open a malpractice warning.', avail: has(ANY), steps: [
        openStrip,
        { text: function(){ var a = h.firstSeen('#detail a.sg[href^="35_malpractice"]'); return 'Under Records, press ' + (a ? (a.textContent || '').trim() : 'Write the warning') + ', beside Malpractice warning.'; }, aim: '#detail a.sg[href^="35_malpractice"]', done: { click: '#detail a.sg[href^="35_malpractice"]' } }
      ], end: 'The warning page opens. Help is on that page too.' },
      withdrawn: { for: 'Mark a trainee as withdrawn from the course, or take it back.', avail: has(ANY), steps: [
        openStrip,
        { text: function(){ return h.firstSeen('#detail .sg[data-field="withdrawn"].on.set-true') ? 'Under Records, press No, beside Withdrawn, to take it back.' : 'Under Records, press Yes, beside Withdrawn. Their standing, in the strip, then reads Withdrawn.'; },
          aim: function(){ return h.firstSeen('#detail .sg[data-field="withdrawn"].on.set-true') ? q('#detail .sg[data-field="withdrawn"][data-value=""]') : q('#detail .sg[data-field="withdrawn"][data-value="true"]'); },
          /* the strip is drawn again on the press, so the press is read from what it changed */
          snap: function(){ return !!h.firstSeen('#detail .sg[data-field="withdrawn"].on.set-true'); },
          ok: function(s){ return stripOpen() && !!h.firstSeen('#detail .sg[data-field="withdrawn"].on.set-true') !== s; } }
      ], end: function(){ return h.firstSeen('#detail .sg[data-field="withdrawn"].on.set-true') ? 'They are marked as withdrawn. No, beside it, takes it back.' : 'They are not marked as withdrawn.'; } },
      observations: { for: 'See a trainee\'s observation sheets (peer observations, filmed lessons).', avail: has(ANY), steps: [
        openStrip,
        { text: 'Under Records, press Open their sheets, beside Observations.', aim: '#detail a.sg[href^="18_observation_tasks"]', done: { click: '#detail a.sg[href^="18_observation_tasks"]' } }
      ], end: 'Their sheets open. Help is on that page too.' },
      glance: glanceWalk, tracker_rows: trackerWalk, filter: filterWalk,
      back: { for: 'Go back to the tutor dashboard.', avail: has('#backLink'), steps: [
        { text: function(){ return 'Press ' + (((q('#backLink') || {}).textContent || '').trim() || 'Back to dashboard') + ', at the top left.'; }, aim: '#backLink', done: { click: '#backLink' } }
      ], end: 'The page you came from opens. Help is on that page too.' }
    },
    facts: [
      'Nothing on the tracker is typed in. Each square and box is filled by the work it comes from: the submission, the mark sheet, the feedback returned and the CELTA 5.',
      'A TP square with S is To standard, S+ is Above standard, and a red N is Not to standard. A dark blue square with its number was taught and its feedback is not returned yet. A dashed square was not taught yet.',
      'The assignment boxes say Not yet, Due with its date, Due soon (inside three days), Late, To mark, To mark, second try, Pass, Pass, second try, Resubmit, Resubmit, late (the resubmission window has closed), Sent back or Fail. DM on a box means it was double-marked.',
      'A box that says To mark opens the mark sheet: click it, then Open the mark sheet in the strip. A box with nothing handed in offers Give more time, which opens the date box for that trainee.',
      'Dark blue means waiting for the tutor. Soft orange means waiting for the trainee. Red means not to standard, failed or late. Green and gold are fine.',
      'A red edge at the left of a row means the trainee needs a look: a possible Fail, a TP not to standard, or an assignment failed or late.',
      'Under CELTA 5, Signed means the trainee signed the returned stage. To sign means it was returned and waits for their signature. To write means they handed in Stage 2 and the tutor writes it next. Needed means Stage 3 must be completed.',
      'Clicking a square or a box opens a strip under the tracker with three parts: this TP or assignment, Where they stand, and Records. Next, under Where they stand, shows the one thing to do first, when there is one.',
      'Close, at the top right of the strip, closes it.',
      'Only two things are set on the tracker: the Fail warning letter\'s date and Withdrawn, both under Records in the strip. They save with the course.',
      'The Stage records come from the CELTA 5, where the tutor writes and returns them. The grades come from the Grades report. The tracker only shows them.',
      'The counts at the top, to mark, stages to sign and need a look, show only when there is something to count. Everyone shows every trainee again.',
      'The letter beside a name is the trainee\'s place in their teaching set, A to F, as the TP points deal them.',
      'Double marking, at the foot, counts how many of each assignment were double-marked against the sample Cambridge asks for (Handbook 9.2.3).',
      'At a glance shows every trainee in one table, read only; on a phone each trainee is a card. The page remembers it: a reload stays on At a glance.',
      'A trainee sees only their own row, without Potential Fail, Watch or Next. Their latest grade shows once their self-evaluation for that TP is in.',
      'The assessor sees the same tracker as the tutors, with nothing to change.',
      'On a laptop, pointing at a returned TP square shows its date, the kind of lesson and the tutor.'
    ],
    tips: [
      { id: 'tk-hover', when: { wide: true }, text: 'Point at a returned TP square, without clicking, to see its date, the kind of lesson and who gave the feedback.' },
      { id: 'tk-stage', text: 'Each Stage word in a row opens that stage of the CELTA 5 directly.' },
      { id: 'tk-next', after: 'open_strip', text: 'Next, under Where they stand, is the one thing to do first for this trainee.' },
      { id: 'tk-glance', after: 'glance', text: 'The page remembers At a glance, so a reload or a saved link opens straight on it.' },
      { id: 'tk-flag', when: { exists: '.t1-row.flag' }, text: 'A red edge on a row marks a trainee who needs a look. The need a look count at the top shows only them.' }
    ],
    screen: {
      trainees: { count: '.t1-row' }, strip_open: stripOpen, strip_is_a_tp: function(){ return stripOn('This TP'); }, at_a_glance: glance,
      need_a_look: { count: '.t1-row.flag' }, work_to_mark: { count: '.t1 .cell.as.mark' }, feedback_to_return: { count: '.t1 .cell.tp.u' },
      stages_to_sign: { count: '.t1 .c5 .st.wait' }, filters_shown: { count: '#filters .filter' }
    },
    names: names
  };

  /* ---- the trainee: their own row ---- */
  var trainee = {
    about: 'the trainee\'s own tracker: one row with their TP squares, their assignment boxes and their CELTA 5 stages, read from what they submitted and what their tutor returned. Nothing on it can be changed',
    guide: {
      open_strip: common.open_strip, close_strip: common.close_strip,
      read_feedback: { for: 'Read the feedback on one of my TPs.', avail: has(TP_DONE), steps: [
        openFrom(TP_DONE, 'Click a green, gold or red square in your row.', '#detail a.act[href^="4_feedback_returned"]'),
        pressIn('#detail a.act[href^="4_feedback_returned"]', 'Read the feedback')
      ], end: 'Your returned feedback opens. Help is on that page too.' },
      assignment: { for: 'Open one of my assignments (start it, hand it in, resubmit it).', avail: has('.t1 .cell.as'), steps: [
        openFrom('.t1 .cell.as', 'Click the assignment\'s box in your row.', '#detail a.act[href^="9_assignment_submission"]'),
        pressIn('#detail a.act[href^="9_assignment_submission"]', 'the button')
      ], end: 'The assignment opens. Help is on that page too.' },
      record: { for: 'See the marked record of an assignment (my result, the tutor\'s comments).', avail: any(MINE_MARKED), steps: [
        openBox(MINE_MARKED, 'Click a box that says Pass or Fail.', '#detail a.act[href^="11_assignment_record"]'),
        pressIn('#detail a.act[href^="11_assignment_record"]', 'Open the record')
      ], end: 'The record opens. Help is on that page too.' },
      stage: common.stage,
      observations: { for: 'Open my observation sheets.', avail: has(ANY), steps: [
        openStrip,
        { text: 'Under Records, press Open your sheets, beside Observations.', aim: '#detail a.sg[href^="18_observation_tasks"]', done: { click: '#detail a.sg[href^="18_observation_tasks"]' } }
      ], end: 'Your sheets open. Help is on that page too.' },
      back: { for: 'Go back to my home page.', avail: has('#backLink'), steps: [
        { text: 'Press Back, at the top left.', aim: '#backLink', done: { click: '#backLink' } }
      ], end: 'Your home page opens. Help is on that page too.' }
    },
    facts: [
      'This page shows only your own row. Nothing on it can be typed or changed.',
      'Each square is a TP. S is To standard, S+ is Above standard and N is Not to standard. A dashed square is a TP not taught yet.',
      'Your latest TP stays dark blue, with its number, until your tutor has returned the feedback and your self-evaluation for it is turned in. Then its grade shows.',
      'Dark blue means it is with your tutor. Soft orange means it is waiting for you. Red means not to standard, failed or late.',
      'The assignment boxes say Not yet, Due with its date, Due soon, Late, Handed in, Handed in again, Pass, Pass, second try, Resubmit, Resubmit, late, Sent back or Fail. Due soon means the deadline is inside three days. Resubmit, late means the time for the resubmission has passed.',
      'Under CELTA 5, With your tutor means your Stage 2 is handed in and your tutor writes it next. To sign means your tutor returned a stage and it waits for your signature. Signed means it is done.',
      'Clicking a square or a box opens a strip under your row, with the button that opens the work when there is one. Close, at its top right, closes it.',
      'The Stage records and your standing are your tutor\'s, as they recorded them on the CELTA 5.',
      'If the page says Nothing to show yet, your row fills in as you submit work and as your tutor returns it.',
      'Help explains where things are on this page. It never judges your work and never says how a TP or an assignment will go.'
    ],
    tips: [
      { id: 'tk-t-stage', text: 'Each Stage word in your row opens that stage of your CELTA 5 directly, ready to read or sign.' },
      { id: 'tk-t-sign', when: { exists: '.t1 .c5 .st.wait' }, text: 'A stage that says To sign is waiting for your signature on the CELTA 5. The Stage word opens it.' },
      { id: 'tk-t-grade', after: 'read_feedback', text: 'Your latest grade shows here once your self-evaluation for that TP is turned in.' }
    ],
    screen: {
      tps_with_a_grade: { count: TP_DONE }, tp_with_tutor: { count: '.t1 .cell.tp.u' }, strip_open: stripOpen,
      stages_to_sign: { count: '.t1 .c5 .st.wait' }, nothing_yet: { shown: '#gridwrap .empty' }
    },
    names: function(){ return qa('.dk-head .m, .t1 .who b, .dk-who b').map(function(e){ return e.textContent || ''; }).concat((function(){ try { return String((JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}).tutorNames || '').split(','); } catch (e) { return []; } })()).filter(Boolean); }
  };

  /* ---- the assessor: the tutor's grid, read only ---- */
  var assessor = {
    about: 'the Trainee tracker as the assessor reads it: every trainee\'s TP squares, assignment boxes and CELTA 5 stages, with doors to each TP document, each marked record and each trainee\'s pack. Nothing can be changed from the assessor\'s link',
    guide: {
      open_strip: common.open_strip, close_strip: common.close_strip,
      tp_document: { for: 'Open a TP document (the feedback, the plan and the self-evaluation for one lesson).', avail: has(TP_DONE), steps: [
        openFrom(TP_DONE, 'Click a green, gold or red square in a trainee\'s row.', '#detail a.act[href*="#tp"]'),
        pressIn('#detail a.act[href*="#tp"]', 'Open the TP document')
      ], end: 'It opens in the trainee\'s pack. Help is on that page too.' },
      marked_record: { for: 'Open a marked assignment\'s record.', avail: any(MARKED), steps: [
        openBox(MARKED, 'Click a box that says Pass, Resubmit or Fail.', '#detail a.act[href^="11_assignment_record"]'),
        pressIn('#detail a.act[href^="11_assignment_record"]', 'Open the marked record')
      ], end: 'The marked record opens. Help is on that page too.' },
      pack: { for: 'Open one trainee\'s pack (their portfolio).', avail: has(ANY), steps: [
        openStrip,
        { text: 'Press Open the trainee\'s pack, in the strip under the tracker.', aim: '#detail a.act[href^="12_assessor_pack"]:not([href*="#tp"])', done: { click: '#detail a.act[href^="12_assessor_pack"]:not([href*="#tp"])' } }
      ], end: 'Their pack opens. Help is on that page too.' },
      stage: common.stage,
      observations: { for: 'See a trainee\'s observation sheets.', avail: has(ANY), steps: [
        openStrip,
        { text: 'Under Records, press Open their sheets, beside Observations.', aim: '#detail a.sg[href^="18_observation_tasks"]', done: { click: '#detail a.sg[href^="18_observation_tasks"]' } }
      ], end: 'Their sheets open. Help is on that page too.' },
      glance: glanceWalk, tracker_rows: trackerWalk, filter: filterWalk,
      back: { for: 'Go back to the assessor pack.', avail: has('#hubAkBack'), steps: [
        { text: 'Press Back to the assessor pack, at the top left.', aim: '#hubAkBack', done: { click: '#hubAkBack' } }
      ], end: 'The assessor pack opens. Help is on that page too.' }
    },
    facts: [
      'Nothing here can be changed from the assessor\'s link. The tracker is read from what the tutors returned and marked.',
      'A TP square with S is To standard, S+ is Above standard and a red N is Not to standard. Dark blue with its number was taught, with the feedback not returned yet. Dashed was not taught yet.',
      'The assignment boxes say Not yet, Due with its date, Due soon, Late, To mark, To mark, second try, Pass, Pass, second try, Resubmit, Resubmit, late (the resubmission window has closed), Sent back or Fail. DM on a box means it was double-marked.',
      'Under CELTA 5, Signed means the trainee signed the returned stage, and To sign means it was returned and waits for their signature.',
      'Clicking a square or a box opens a strip under the tracker, with the doors to the TP document, the marked record and the trainee\'s pack. Close, at its top right, closes it.',
      'Double marking, at the foot, counts each assignment\'s double-marked scripts against the sample in Handbook 9.2.3, and says how many tutors have marked.',
      'At a glance shows every trainee in one table. Tracker, beside it, brings the rows back.',
      'The letter beside a name is the trainee\'s place in their teaching set, A to F.'
    ],
    tips: [
      { id: 'tk-a-glance', text: 'At a glance, above the tracker, puts every trainee\'s grades in one table.' },
      { id: 'tk-a-foot', text: 'The double-marking count for each assignment is at the foot of the tracker.' },
      { id: 'tk-a-stage', text: 'Each Stage word in a row opens that stage of the trainee\'s CELTA 5 directly.' }
    ],
    screen: {
      trainees: { count: '.t1-row' }, strip_open: stripOpen, at_a_glance: glance, work_to_mark: { count: '.t1 .cell.as.mark' }, filters_shown: { count: '#filters .filter' }
    },
    names: names
  };
  return { tutor: tutor, trainee: trainee, assessor: assessor };
});
