/* Help on Course feedback (33_course_feedback.html), 30 Nov 2026. One page, two sides. A trainee answers sixteen short
 * questions (one tap each, a Comment button beside each for an optional comment), may tick Add my name to my answers,
 * and presses Send my feedback; after that the page only says thank you. It opens when a tutor releases it or its
 * opening time comes; a center may use its own form instead (a button that opens it), or none. A tutor chooses the
 * form, sets when it opens (Open at, Release it now, Close it again), sets how many answers must be in before
 * anonymous comments show, reads the tallies, and keeps them (spreadsheet, print, email to the center). The assessor
 * is told the page is for the trainees and their tutors. */
HubHelpGuides.add('33_course_feedback', function(h){
  var q = h.q, qa = h.qa;
  var said = function(id){ var e = q(id); var t = e ? (e.textContent || '').trim() : ''; return !!t && !/^(Saving|Sending)/.test(t); };
  var back = { for: 'Leave this page and go back (home, return, exit).', avail: { any: [{ shown: '#back' }, { shown: '#hubAkBack' }] }, steps: [
    { text: function(){ return h.firstSeen('#hubAkBack') ? 'Press Back to the assessor pack, the green button at the top left.' : 'Press Back, at the top left.'; }, aim: '#hubAkBack, #back', done: { click: '#hubAkBack, #back' } }
  ], end: 'Help is on the next page too.' };

  /* ---- the trainee ------------------------------------------------------------------------------------------ */
  var tState = function(){
    if (q('.card.done')) return 'sent';
    if (q('#form')) return 'open';
    if (q('a.gold[target]')) return 'the center\'s own form';
    var l = (q('.lede') || {}).textContent || '';
    return /no course feedback/.test(l) ? 'none on this course' : /opens on/i.test(l) ? 'opens at a set time' : 'not open yet';
  };
  var answered = function(){ return qa('#form .scale input:checked').length; };
  var firstBlank = function(){ var f = qa('#form fieldset.scale').filter(function(fs){ return !q('input:checked', fs); })[0]; return f ? q('label', f) : null; };
  var tGuide = {
    give_feedback: { for: 'Give my course feedback from start to finish (how do I fill this in, how do I answer, where do I start, what do I do here, how do I send it).', avail: { exists: '#form' }, steps: [
      { text: 'Tap one answer under the first question: Poor, Fair, Good or Excellent. For your own words, press Comment beside it.', aim: firstBlank, snap: answered, ok: function(s){ return answered() > s; }, skip: function(){ return !firstBlank(); } },
      { text: 'Go down the page the same way, one tap for each question. Any can be left out. Then press Send my feedback, at the bottom. It cannot be changed afterward.', aim: '#sendBtn',
        done: { any: [{ exists: '.card.done' }, { text: '#status', has: 'first' }, { text: '#status', has: 'Not sent' }] } }
    ], end: function(){ if (q('.card.done')) return 'It is sent. Thank you.'; var st = (q('#status') || {}).textContent || ''; return /first/.test(st) ? 'Nothing was sent: answer at least one question first.' : 'It was not sent. Try again in a moment.'; } },
    answer_question: { for: 'Answer a question (tap Poor, Fair, Good or Excellent; rate the course).', avail: { exists: '#form' }, steps: [
      { text: 'Tap one answer under a question: Poor, Fair, Good or Excellent.', aim: firstBlank, snap: answered, ok: function(s){ return answered() > s; } }
    ], end: 'Tapped. Tapping another answer on the same question changes it.' },
    comment: { for: 'Add a comment to a question (write something, explain my answer).', avail: { exists: '#form .cbtn' }, steps: [
      { text: 'Press Comment, beside the question\'s answers. On a phone it is under them.', aim: '#form .cbtn[aria-expanded="false"]', done: { count: '#form .cbtn[aria-expanded="true"]' }, skip: { focus: '#form textarea' } },
      { text: 'Write your comment in the box that opened.', aim: function(){ var a = h.active(); return a && a.matches && a.matches('#form textarea') ? a : h.firstSeen('#form textarea:not([hidden])'); },
        done: { typed: '#form textarea', min: 6 }, settle: true }
    ], end: 'The comment is with that question. It goes when you press Send my feedback.' },
    add_name: { for: 'Put my name on my answers, or send them anonymously (anonymous, named).', avail: { exists: '#named' }, steps: [
      { text: 'Tick Add my name to my answers, above Send my feedback. Leave it unticked to stay anonymous.', aim: '#named', snap: function(){ return !!(q('#named') || {}).checked; }, ok: function(s){ return !!(q('#named') || {}).checked !== s; } }
    ], end: function(){ return (q('#named') || {}).checked ? 'Your name goes with your answers.' : 'Your answers go without your name.'; } },
    send: { for: 'Send my course feedback (submit it, finish).', avail: { exists: '#sendBtn' }, steps: [
      { text: 'Press Send my feedback, at the bottom. It goes to the center and cannot be changed afterward.', aim: '#sendBtn',
        done: { any: [{ exists: '.card.done' }, { text: '#status', has: 'first' }, { text: '#status', has: 'Not sent' }] } }
    ], end: function(){ if (q('.card.done')) return 'It is sent. Thank you.'; var st = (q('#status') || {}).textContent || ''; return /first/.test(st) ? 'Nothing was sent: answer at least one question first.' : 'It was not sent. Try again in a moment.'; } },
    own_form: { for: 'Open the center\'s own feedback form.', avail: { exists: 'a.gold[target]' }, steps: [
      { text: 'Press Open the feedback form. It opens in a new tab.', aim: 'a.gold[target]', done: { click: 'a.gold[target]' } }
    ], end: 'The center\'s form is in a new tab. Its answers go to the center, not to Lite.' },
    back: back
  };
  var tFacts = [
    function(){ var s = tState(); return s === 'sent' ? 'Your feedback is sent. The page only says thank you now, and it cannot be sent twice.'
      : s === 'open' ? 'The form is open. Sixteen short questions, one tap each. Comments are optional, and it takes a few minutes.'
      : s === 'the center\'s own form' ? 'Your center uses its own form. The button opens it in a new tab.'
      : s === 'none on this course' ? 'There is no course feedback in Lite on this course.'
      : 'It is not open yet. Your tutors open it near the end of the course, or it opens at the time the page gives. There is nothing to do here until then.'; },
    function(){ var s = tState(); return s === 'sent' || s === 'none on this course' ? '' : s === 'open' ? 'This page is where you tell the center what you thought of the course. The order: one tap under each question, a comment where you want one, then Send my feedback at the bottom.'
      : s === 'the center\'s own form' ? 'This page is where you tell the center what you thought of the course. On this course that is done on the center\'s own form: press Open the feedback form.'
      : 'This page is where you tell the center what you thought of the course, at the end of it. It is not open yet, so there are no questions on the page and nothing to fill in or send today.'; },
    'Your tutors read the answers, but not who gave them: yours carry no name unless you add it.',
    'Your answers go to the center without your name, unless you tick Add my name to my answers.',
    function(){ var l = (q('.lede') || {}).textContent || ''; var m = l.match(/once (\d+) trainees/); return 'Comments without a name reach your tutors only once ' + (m ? m[1] : 'enough') + ' trainees have answered, so a comment cannot show whose it is.'; },
    'Nothing is saved until Send my feedback is pressed. Leaving or reloading the page before that loses the taps.',
    'After sending, the answers cannot be changed.',
    'Every question can be left out. At least one answer or comment is needed to send.',
    'Comment, beside each question, opens a box for a comment. Pressing it again folds the box away; what is written stays.',
    'Most questions take Poor, Fair, Good or Excellent. The workload takes Too light, About right or Too heavy, and recommending takes No, Maybe or Yes.',
    'The last question asks whether the center may quote your words, on its website for example.',
    'These questions are about the course. Something about Lite itself goes through Say something, at the foot of the page.',
    'Back, at the top left, goes to your home page.'
  ];
  var tTips = [
    { id: 'cf-t-anon', when: { exists: '#named' }, text: 'Leave Add my name unticked and your answers go without your name.' },
    { id: 'cf-t-quick', when: { exists: '#form' }, text: 'Every question can be skipped. A tap is enough; a comment is extra.' },
    { id: 'cf-t-reload', after: 'answer_question', text: 'Taps are not kept until you send, so send before you close the page.' }
  ];

  /* ---- the tutor --------------------------------------------------------------------------------------------- */
  var formNow = function(){ var c = q('input[name=form]:checked'); return c ? c.value : ''; };
  var isOpen = function(){ return !!q('.pill.open'); };
  var count = function(){ var c = qa('#app .card').filter(function(x){ return /^The answers/.test(((q('h2', x) || {}).textContent || '').trim()); })[0]; var m = c ? ((q('p', c) || {}).textContent || '').match(/^(\d+)/) : null; return m ? +m[1] : 0; };
  var saved = function(){ return /^(Saved|Not saved|Paste)/.test(((q('#status') || {}).textContent || '').trim()); };
  var saveStep = { text: 'Press Save, under the boxes.', aim: '#save', done: { all: [{ click: '#save' }, saved] } };
  var tuGuide = {
    run_feedback: { for: 'Run the course feedback from start to finish (how do I use this page, where do I start, how do I get feedback from the trainees, how do I send them the questions).', avail: { exists: 'input[name=form]' }, steps: function(){
      if (isOpen()) return [];
      return (formNow() === 'none' ? [{ text: 'The form is set to None. Press Connect Lite\'s form, under The form, to use the sixteen questions.', aim: 'input[name=form][value=lite]', snap: formNow, ok: function(s){ return formNow() !== s; } }] : []).concat([{ text: 'Press Release it now, under When it opens, to open the questions to the trainees today. To open them later, set Open at and press Save instead.', aim: '#release',
        done: { any: [{ all: [{ click: '#release' }, function(){ return saved() || !!q('#close'); }] }, { all: [{ click: '#save' }, saved] }] } }]);
    }, end: function(){ if (formNow() === 'none') return 'The form is still None, so the trainees see nothing.'; if (isOpen()) return 'It is open: the trainees can answer now. Their answers show under The answers as they come in, and Keep them saves or emails them.';
      return /^Saved/.test((q('#status') || {}).textContent || '') && h.val('#openAt') ? 'Saved. It opens by itself at the time set. The answers will show under The answers as the trainees send them.' : 'It is not open yet. The line beside the buttons says why.'; } },
    release: { for: 'Open the course feedback to the trainees now (release it, let them answer).', avail: { exists: '#release' }, steps: [
      { text: 'Press Release it now, under When it opens. The trainees can answer as soon as it is saved.', aim: '#release', done: { all: [{ click: '#release' }, function(){ return saved() || !!q('#close'); }] } }
    ], end: function(){ return isOpen() ? 'It is open. The trainees can answer now.' : 'It is not open. The line beside the buttons says why.'; } },
    close: { for: 'Close the course feedback again (stop answers, shut it).', avail: { exists: '#close' }, steps: [
      { text: 'Press Close it again, under When it opens. The trainees can no longer answer until it is opened again.', aim: '#close', done: { all: [{ click: '#close' }, function(){ return saved() || !!q('#release'); }] } }
    ], end: function(){ return isOpen() ? 'It is still open. The line beside the buttons says why.' : 'It is closed. Answers already in are kept.'; } },
    open_at: { for: 'Set a day and time for the feedback to open by itself (schedule it).', avail: { exists: '#openAt' }, steps: [
      { text: 'Click Open at, under When it opens, and choose the day and the time.', aim: '#openAt', done: { any: [{ value: '#openAt' }, { click: '#openAt' }] }, settle: 4000 },
      saveStep
    ], end: function(){ return /^Saved/.test((q('#status') || {}).textContent || '') ? 'Saved. It opens by itself at that time.' : 'It is not saved. The line beside the buttons says why.'; } },
    threshold: { for: 'Change how many trainees must answer before anonymous comments show (the minimum, the threshold).', avail: { exists: '#minComments' }, steps: [
      { text: 'Click the number under Show anonymous comments once this many trainees have answered.', aim: '#minComments', done: { focus: '#minComments' }, skip: { focus: '#minComments' } },
      { text: 'Type the number, from 1 to 50.', aim: '#minComments', done: { edited: '#minComments' }, settle: 2000 },
      saveStep
    ], end: function(){ return /^Saved/.test((q('#status') || {}).textContent || '') ? 'Saved.' : 'It is not saved. The line beside the buttons says why.'; } },
    choose_form: { for: 'Choose which feedback form the course uses: Connect Lite\'s, the center\'s own, or none.', avail: { exists: 'input[name=form]' }, steps: [
      { text: 'Press the form you want, under The form: Connect Lite\'s form, Our own form, or None. Lite\'s form and None are saved at once.', aim: 'input[name=form]:not(:checked)',
        snap: formNow, ok: function(s){ return formNow() !== s; } }
    ], end: function(){ return formNow() === 'own' ? 'Now paste the link to your form, then press Save.' : 'It is saved.'; } },
    own_form: { for: 'Use the center\'s own form, a Google Form for example (paste our link).', avail: { exists: 'input[name=form][value=own]' }, steps: [
      { text: 'Press Our own form, under The form.', aim: 'input[name=form][value=own]', done: { checked: 'input[name=form][value=own]' }, skip: { checked: 'input[name=form][value=own]' } },
      { text: 'Paste the link to your form in the box under Link to your form. It starts https.', aim: '#url', done: { typed: '#url', min: 8 }, settle: 2000 },
      saveStep
    ], end: function(){ var t = (q('#status') || {}).textContent || ''; return /^Saved/.test(t) ? 'Saved. The trainees get a button that opens your form.' : 'It is not saved. The line beside Save says why.'; } },
    spreadsheet: { for: 'Download every answer as a spreadsheet (CSV, Excel, export).', avail: { exists: '#csv' }, steps: [
      { text: 'Press Download the spreadsheet, under Keep them.', aim: '#csv', done: { click: '#csv' } }
    ], end: function(){ return (window.hubDemoLocked && window.hubDemoLocked()) ? 'This is a demo course, so downloading is turned off.' : 'The spreadsheet is in the downloads folder.'; } },
    print_summary: { for: 'Print the answers, or save them as a PDF.', avail: { exists: '#print' }, steps: [
      { text: 'Press Print or save as PDF, under Keep them.', aim: '#print', done: { click: '#print' } }
    ], end: function(){ return (window.hubDemoLocked && window.hubDemoLocked()) ? 'This is a demo course, so printing is turned off.' : 'Only the answers print, not the settings. Choose Save as PDF as the printer to keep a file.'; } },
    email: { for: 'Email the answers to the center (send the summary and the spreadsheet).', avail: { exists: '#mail' }, steps: [
      { text: 'Click the box under The center\'s email.', aim: '#sendTo', done: { focus: '#sendTo' }, skip: function(){ return /@/.test(h.val('#sendTo')); } },
      { text: 'Type the center\'s email address.', aim: '#sendTo', done: { typed: '#sendTo', min: 6 }, settle: 2000, skip: function(){ return /@.+\./.test(h.val('#sendTo')); } },
      { text: 'Press Email them to the center. The summary and the spreadsheet go to that address.', aim: '#mail', done: { all: [{ click: '#mail' }, function(){ return said('#mailStatus'); }] } }
    ], end: function(){ var t = (q('#mailStatus') || {}).textContent || ''; return /^Sent/.test(t) ? t : 'It was not sent. The line beside the button says why.'; } },
    back: back
  };
  var tuFacts = [
    'What to do here, in order: choose the form, open it with Release it now or an Open at time, then read the answers as they come in and keep them. Nothing else needs doing.',
    'Nothing is sent to the trainees from here. Once it is open, a trainee reaches the questions from their last page, under Tell us about the course.',
    'The trainees answer sixteen short questions, one tap each, with an optional comment on each. It takes them a few minutes.',
    function(){ return isOpen() ? 'It is open: the trainees can answer now. Close it again stops new answers.' : q('#release') ? 'It is not open yet. Release it now opens it at once; Open at opens it by itself at a set time.' : 'There is nothing to open: the form is set to None.'; },
    'Nothing reaches the trainees until it is released or its opening time comes.',
    'Choosing Connect Lite\'s form or None saves at once. Our own form waits for its link and Save.',
    'With Our own form, the trainees get a button that opens the center\'s form, and its answers go to the center, not to Lite.',
    'With None, the trainees see nothing about course feedback.',
    'Answers are anonymous unless a trainee ticks Add my name to my answers.',
    function(){ var m = h.val('#minComments'); return 'Comments from anonymous answers are held until ' + (m || 'five') + ' trainees have answered, so a comment cannot show whose it is. The taps show at once, and so do named comments.'; },
    function(){ var n = count(); return n ? n + (n === 1 ? ' trainee has' : ' trainees have') + ' answered. Each question shows a tally, and the comments under it.' : 'No answers yet. The tallies and Keep them appear once a trainee has answered.'; },
    'Keep them: Download the spreadsheet saves every answer, one row each. Print or save as PDF prints the answers only. Email them to the center sends the summary and the spreadsheet.',
    'The held comments stay out of the spreadsheet, the print and the email too, until enough trainees have answered.',
    'Close it again stops new answers and also clears the Open at time. Answers already in are kept.',
    'Back, at the top left, goes to the tutor dashboard.'
  ];
  var tuTips = [
    { id: 'cf-tu-time', when: { exists: '#openAt' }, text: 'Set Open at to the last afternoon, then Save: it opens by itself, with no need to remember.' },
    { id: 'cf-tu-mail', when: { exists: '#mail' }, text: 'The center\'s email is remembered after the first send.' },
    { id: 'cf-tu-name', text: 'A trainee who ticks Add my name has their comments shown at once, even before the threshold.' },
    { id: 'cf-tu-own', after: 'own_form', text: 'With your own form, the answers are on that form, not here.' }
  ];

  return {
    trainee: { about: 'the "Course feedback" page, where a trainee answers sixteen short questions about the course at the end of it, anonymously unless they add their name', guide: tGuide, facts: tFacts, tips: tTips,
      screen: { form_state: tState, questions_answered: answered, comments_open: { count: '#form .cbtn[aria-expanded="true"]' }, name_added: { checked: '#named' } } },
    tutor: { about: 'the tutors\' side of "Course feedback": which form the trainees get, when it opens, how many must answer before anonymous comments show, and the answers, to read and keep', guide: tuGuide, facts: tuFacts, tips: tuTips,
      screen: { form: formNow, open: isOpen, answers_in: count, release_button: { exists: '#release' }, keep_buttons: { exists: '#csv' } } },
    assessor: { about: 'the "Course feedback" page, which is for the trainees and their tutors only', guide: { back: back },
      facts: ['This page is for the trainees and their tutors. The trainees\' answers cannot be seen on the assessor\'s link: they go to the center and the tutors.', 'Where to go next: back to the assessor\'s pack, with the green button at the top left. There is nothing for the assessor to do or fill in on this page.', 'Course feedback is the trainees\' view of the course, for the center. It is not part of the assessment.',
        'Back to the assessor pack, the green button at the top left, goes to the assessor\'s pack.',
        'At the end of the course the trainees answer sixteen short questions here, anonymously unless they add their name.',
        'The tutors choose the form and when it opens. The answers go to the center.',
        'Comments from anonymous answers are held until enough trainees have answered, so a comment cannot show whose it is.'],
      tips: [{ id: 'cf-a-pack', text: 'Everything for the visit is in the assessor\'s pack, from the green button at the top left.' }, { id: 'cf-a-not', text: 'The course feedback goes to the center. It is not part of a trainee\'s record.' }],
      screen: {} }
  };
});
