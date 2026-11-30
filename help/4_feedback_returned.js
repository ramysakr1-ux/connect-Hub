/* Help on Read your feedback (4_feedback_returned.html), 30 Nov 2026: the trainee's own teaching practice record, and
 * one trainee's record for a tutor (from Course admin) or the assessor (from the pack), both with ?trainee=.
 * Read-only for the trainee and the assessor; a tutor can also comment on a self-evaluation and reopen a TP. */
HubHelpGuides.add('4_feedback_returned', function(h){
  var q = h.q, qa = h.qa, seen = h.seen;
  var sealedNew = function(){ return seen(q('#fv2Open')); };                 /* a fresh one, in its envelope, not yet opened */
  var held = function(){ return !!q('.fv2-env:not(.ready)'); };               /* back, but waiting for the self-evaluation */
  var gone = function(){ return !q('#fv2Ready'); };
  var docs = function(){ return qa('#content .doc').length; };
  var folded = function(){ var f = q('.earlier-fold'); return f ? f.querySelectorAll('.doc').length : 0; };
  /* The first step of every walk that reads further down: the new feedback comes in an envelope the first time. */
  var backLabel = function(){ var b = h.firstSeen('a.back'); return b ? String(b.textContent || '').trim() || 'Back' : 'Back'; };
  var envelope = { text: 'Press the envelope, in the middle of the page. It opens, and the feedback comes out of it.', aim: '#fv2Open',
    done: gone, skip: function(){ return !sealedNew(); } };
  var openWalk = { for: 'Open and read the feedback that has just come back (how do I read my feedback, see my feedback, see my grade, open the envelope).', avail: sealedNew, steps: [
    { text: 'Press the envelope, in the middle of the page.', aim: '#fv2Open', done: { click: '#fv2Open' } }
  ], end: 'It opens in a moment. The grade and the starred points come first, then the whole feedback.' };
  var earlierWalk = { for: 'Read an earlier teaching practice (an older TP, the last one, TP1).', avail: { exists: '.earlier-fold' }, steps: [
    envelope,
    { text: 'Press Earlier teaching practice, under the feedback.', aim: '.earlier-fold > summary', done: { open: '.earlier-fold' }, skip: { open: '.earlier-fold' } }
  ], end: 'The earlier ones are open, newest first.' };
  var chipWalk = { for: 'Go straight to one earlier TP by its number or date.', avail: { exists: '.tp-index a' }, steps: [
    envelope,
    { text: 'Press the TP you want, beside Earlier TPs. Each one shows its number and date.', aim: '.tp-index a', done: { click: '.tp-index a' } }
  ], end: 'It opens at that TP.' };
  /* While the new feedback is still in its envelope, the page hides every TP, the print too: open it first. */
  var printWalk = { for: 'Print the record, or save it as a PDF (how do I keep a copy of my feedback, download it, save it).', avail: { exists: '#printBtn' }, steps: [
    envelope,
    { text: 'Press Print / Save as PDF, under the feedback, at the bottom of the page.', aim: '#printBtn', done: { click: '#printBtn' } }
  ], end: 'In the print window, choose Save as PDF as the printer to keep a file. Every TP on the page prints, the folded ones too.' };
  /* Names on this page: the tutor's (on the envelope, the panel and a changed TP), the trainee's (the envelope, the title). */
  var names = function(){
    var n = [], t = function(sel){ return qa(sel).map(function(e){ return e.textContent || ''; }); }, grab = function(list, re){ list.forEach(function(x){ var m = x.match(re); if (m) n.push(m[1]); }); };
    grab(t('.fv2-env h2'), /^(.+?)\u2019s feedback/);
    grab(t('.fv2-env .to'), /^for (.+)$/);
    grab(t('.fv2-env .why'), /^Waiting for (.+?)\u2019s/);
    grab(t('.fv2-open .kk'), /returned by (.+)$/);
    grab(t('#recordTitle'), /^(.+?) \u2014 teaching practice record/);
    grab(t('.edited-past'), / by (.+?), after it/);
    grab(t('.self-note p:nth-child(3)'), /^([^,]+)/);                       /* who wrote the comment on the self-evaluation */
    return n;
  };
  var oneOnly = function(){ return q('.earlier-fold') || docs() !== 1 ? '' : 'Only one TP is on this record so far, so there is no Earlier teaching practice to open yet.'; };
  var screen = {
    envelope_to_open: sealedNew, waiting_for_self_evaluation: held, feedback_on_its_way: function(){ return !!q('#fv2Coming'); },
    tps_on_page: docs, earlier_tps_folded: folded, earlier_open: { open: '.earlier-fold' },
    grade_stamp: { exists: '.fv2-stamp' }, starred_points: function(){ return qa('.fv2-stars li').length; },
    nothing_returned_yet: { exists: '#content .empty' }, changed_after_return: { exists: '.edited-past' }
  };

  var trainee = {
    about: 'Read your feedback, the trainee\'s own teaching practice record: the latest feedback from their tutor, with their plan and self-evaluation, and every earlier TP folded below. Read-only',
    guide: {
      open_feedback: openWalk,
      write_self_evaluation: { for: 'Write the self-evaluation that opens the feedback (how do I read my feedback when it is locked or sealed, I cannot open it).', avail: { shown: '.fv2-env a.go' }, steps: [
        { text: 'Press Write my self-evaluation, under the envelope.', aim: '.fv2-env a.go', done: { click: '.fv2-env a.go' } }
      ], end: 'The self-evaluation page is open. Help is on that page too. The feedback opens the moment the self-evaluation is turned in.' },
      earlier: earlierWalk,
      find_tp: chipWalk,
      print: printWalk,
      home: { for: 'Go back (to the home page, my room, the page I came from).', steps: [
        { text: 'Press Back, at the top left.', aim: 'a.back', done: { click: 'a.back' } }
      ], end: 'You are back on the page this was opened from, or the home page. Help is there too.' }
    },
    facts: [
      function(){ return sealedNew() ? 'This page is where you read your tutor\'s feedback on each TP. Your new feedback is in the envelope in the middle of the page. Press the envelope to open it.'
        : held() ? 'This page is where you read your tutor\'s feedback on each TP. The newest is back, but it stays sealed until your self-evaluation is turned in. Press Write my self-evaluation, under the envelope.'
        : 'This page is where you read your tutor\'s feedback on each TP. The newest is at the top, already open: the grade and the starred action points first, then the whole feedback. Scroll down to read it.'; },
      oneOnly,
      'Nothing can be written, changed, attached or turned in on this page. The lesson plan and the self-evaluation are written on their own pages: the cards Lesson plan & language analysis and Self-evaluation, on your home page. Back, at the top left, goes there.',
      'After reading the feedback, the next thing is the lesson plan for your next TP, from your home page. The starred action points can be brought into it.',
      'This page is read-only. Nothing on it can be changed or lost by reading it.',
      'The newest feedback opens once the self-evaluation for that TP is turned in. Until then it waits in a sealed envelope, with Write my self-evaluation under it.',
      'The first time new feedback is opened on a computer or phone, it comes in an envelope. Pressing the envelope opens it.',
      'Once the envelope has been pressed, it does not come back on that computer or phone. Leaving the page before pressing it keeps it sealed for next time.',
      'Before you read it all shows the grade, up to three things that worked, and the starred action points. The whole feedback is under it.',
      'A lesson graded Not to standard has no stamp at the top. The grade is in the feedback itself.',
      'Starred action points are carried into the next TP: they show in the next plan, and the next self-evaluation asks what was done about them.',
      'Earlier TPs are folded under Earlier teaching practice, newest first. The chips beside Earlier TPs open one by its number and date.',
      'Print / Save as PDF prints every TP on the page, the folded ones too, each on its own page.',
      'There is no Start next TP button. Opening the next lesson plan moves on to the next TP by itself, and this feedback stays here.',
      'A tutor\'s comment on a self-evaluation shows under that TP. The home page says when there is a new one.',
      'If feedback was changed after it was returned, the TP says when it was changed.',
      'Your self-evaluation is in, opening your feedback, means the feedback is on its way. The page opens it by itself when it arrives. If it takes long, press Open it again.',
      'No feedback returned yet means the tutor has not returned this TP. It appears here once they do.',
      'The tutors and the assessor can read each trainee\'s record. It is the same document the trainee reads.',
      'Back, at the top left, goes back to the page this was opened from, or to the home page.',
      'While new feedback is still in its envelope, the rest of the record is hidden and Print prints nothing. Open the envelope first.'
    ],
    tips: [
      { id: 'fr-chips', when: { shown: '.tp-index' }, text: 'The chips beside Earlier TPs open one teaching practice straight away, by its number and date.' },
      { id: 'fr-pdf', after: 'print', text: 'One PDF holds every TP on this page, so it is a whole record to keep after the course.' },
      { id: 'fr-stars', when: { shown: '.fv2-stars' }, text: 'The starred points come back by themselves in the next plan, so there is no need to copy them out.' },
      { id: 'fr-fold', after: 'earlier', text: 'Pressing Earlier teaching practice again folds them away.' }
    ],
    screen: screen, names: names
  };

  var tutor = {
    about: 'one trainee\'s teaching practice record, opened by a tutor from the tutor dashboard or the candidate tracker: every TP returned to them, exactly as they read it, with a box for the tutor\'s comment on each self-evaluation and Reopen for edits on each TP',
    guide: {
      open_feedback: { for: 'Open the envelope, to read feedback that was already returned (not for writing new feedback).', avail: sealedNew, steps: openWalk.steps, end: openWalk.end },
      self_note: { for: 'Write or change a comment on the trainee\'s self-evaluation (reply to it, comment on their reflection, where do I write here).', avail: { exists: '.self-note-edit textarea' }, steps: [
        envelope,
        { text: 'Click the box under Your comment on the self-evaluation.', aim: '.self-note-edit textarea', done: { focus: '.self-note-edit textarea' }, skip: { focus: '.self-note-edit textarea' } },
        { text: 'Write your comment.', aim: '.self-note-edit textarea', done: { typed: '.self-note-edit textarea', min: 8 }, settle: true },
        { text: 'Press Save the comment, under the box. The trainee sees it once it is saved.', aim: '.self-note-edit [data-savenote]', done: { click: '.self-note-edit [data-savenote]' } }
      ], end: function(){ var s = q('.self-note-said'); var t = s ? s.textContent || '' : ''; return /did not save/.test(t) ? 'It did not save. Reload the page and try again.' : /^Saved/.test(t) ? 'Saved. The line under the box says where the trainee sees it.' : 'The line under the box says whether it saved.'; } },
      reopen: { for: 'Change feedback that was already returned (reopen it, edit it, correct it, change the grade or a comment).', avail: { exists: '.reopen-past a' }, steps: [
        envelope,
        { text: 'Press Reopen for edits, at the top of the TP you want to change. The feedback form opens for that TP.', aim: '.reopen-past a', done: { click: '.reopen-past a' } }
      ], end: 'The feedback form is open. Help is on that page too. The trainee keeps the version they have until it is returned again.' },
      earlier: earlierWalk,
      find_tp: chipWalk,
      print: { for: 'Print this trainee\'s record, or save it as a PDF.', avail: printWalk.avail, steps: printWalk.steps, end: printWalk.end },
      back: { for: 'Go back to the page this was opened from (the dashboard, the tracker, Course admin).', steps: [
        { text: function(){ return 'Press ' + backLabel() + ', at the top left.'; }, aim: 'a.back', done: { click: 'a.back' } }
      ], end: 'You are back. Help is on that page too.' }
    },
    facts: [
      'This page is one trainee\'s TP record, to read: every TP returned to them, newest first. A tutor can do two things here: comment on a self-evaluation, and reopen a returned TP for edits. The rest is read-only.',
      'Feedback on a new TP is not written on this page. It is written on the feedback form: go back to the tutor dashboard and press Write feedback on the trainee\'s row.',
      'This page shows one trainee. Another trainee\'s record opens from the tutor dashboard or the candidate tracker. Written assignments are not on this page.',
      oneOnly,
      'To read the record, scroll down. Each TP has the plan, the self-evaluation and the feedback, as the trainee sees them.',
      'This is the trainee\'s record exactly as they read it: the same documents, the same order.',
      'The feedback itself cannot be changed here. Reopen for edits, at the top of each TP, opens its feedback form again.',
      'After Reopen for edits, the trainee keeps the version they already have until the feedback is returned again.',
      'A TP changed after its first return says when it was changed, and by whom.',
      'Your comment on the self-evaluation is under each TP. Press Save the comment to keep it. Saving an empty box removes the comment.',
      'The trainee sees the comment under their self-evaluation, or under the feedback when no self-evaluation is filed with that TP. Their home page tells them there is a new one.',
      'Waiting for the trainee\'s self-evaluation means the feedback is returned, but the trainee cannot open it until their self-evaluation is in.',
      'Opening the envelope here does nothing for the trainee. It is only how the page opens on this computer.',
      'Earlier TPs are folded under Earlier teaching practice, newest first. The chips beside Earlier TPs open one by number and date.',
      'When this page opens on one TP whose self-evaluation came in after the feedback was returned, that self-evaluation counts as read by this tutor. The other tutor still sees it flagged.',
      'Print / Save as PDF prints every TP on the page, the folded ones too, each on its own page, with the trainee\'s name at the top.',
      'Back, at the top left, goes back to the page this was opened from. Opened on its own, in a new tab, it says Back to Course admin. Nothing is lost.'
    ],
    tips: [
      { id: 'fr-t-note', when: { shown: '.self-note-edit' }, text: 'A comment on a self-evaluation can be written at any time, even long after the feedback was returned.' },
      { id: 'fr-t-chips', when: { shown: '.tp-index' }, text: 'The chips beside Earlier TPs jump straight to one TP, by its number and date.' },
      { id: 'fr-t-print', after: 'print', text: 'The PDF carries the trainee\'s name at the top, so it can go straight into their portfolio.' }
    ],
    screen: screen, names: names
  };

  var assessor = {
    about: 'one trainee\'s teaching practice record, opened by the assessor from the pack: every TP returned to the trainee, exactly as the trainee reads it. Read-only',
    guide: {
      open_feedback: { for: 'Open the feedback in its envelope, to read it.', avail: sealedNew, steps: openWalk.steps, end: openWalk.end },
      earlier: earlierWalk,
      find_tp: chipWalk,
      print: { for: 'Print this trainee\'s record, or save it as a PDF.', avail: printWalk.avail, steps: printWalk.steps, end: printWalk.end },
      back: { for: 'Go back to the assessor pack.', avail: { shown: '#hubAkBack, a.back' }, steps: [
        { text: 'Press Back to the assessor pack, at the top left.', aim: '#hubAkBack, a.back', done: { click: '#hubAkBack, a.back' } }
      ], end: 'This is the assessor pack. Help is there too.' }
    },
    facts: [
      'This page is one trainee\'s TP record, to read: every TP returned to them, newest first, each with the plan, the self-evaluation and the tutor\'s feedback. Scroll down to read it. There is nothing to fill in.',
      oneOnly,
      'The written assignments, the grades and the other trainees are not on this page. They are in the assessor pack. Back to the assessor pack, at the top left, goes there.',
      'This is the trainee\'s record exactly as the trainee reads it: the same documents, the same layout.',
      'Nothing here can be changed, and reading it marks nothing as read.',
      'Each TP holds the trainee\'s plan, their self-evaluation and the tutor\'s feedback.',
      'Earlier TPs are folded under Earlier teaching practice, newest first. The chips beside Earlier TPs open one by number and date.',
      'Waiting for the trainee\'s self-evaluation means the feedback is returned, but the trainee has not yet turned in their self-evaluation.',
      'A TP changed after its first return says when it was changed.',
      'Print / Save as PDF prints every TP on the page, the folded ones too, each on its own page.',
      'Back to the assessor pack, at the top left, goes back to the pack.'
    ],
    tips: [
      { id: 'fr-a-chips', when: { shown: '.tp-index' }, text: 'The chips beside Earlier TPs jump straight to one TP, by its number and date.' },
      { id: 'fr-a-print', after: 'print', text: 'Printing opens the folded TPs by itself, so the PDF holds the whole record.' }
    ],
    screen: screen, names: names
  };
  return { trainee: trainee, tutor: tutor, assessor: assessor };
});
