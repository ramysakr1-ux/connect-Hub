/* Help on the pre-course task (30_precourse_key.html), 30 Nov 2026. Cambridge's pre-course task: 50 tasks in five
 * sections, one section at a time (a strip of five buttons at the top, Back and Next at the foot of each section).
 * Each task: Read first, the question, Your answer (boxes, choices or a table) and The answer. What is written stays in
 * this browser only and is never sent. A trainee's answers are covered (Show the answer, Show all the answers) and,
 * before the last working day before the course, not open yet. The last section ends with a six-question self-test
 * whose score is kept nowhere. A tutor and the assessor see the answers at any time. */
HubHelpGuides.add('30_precourse_key', function(h){
  var q = h.q, qa = h.qa;
  var cur = function(){ var b = q('.secbtn.on'); return b ? +b.dataset.sec : 0; };
  var secCount = function(){ return qa('.secbtn').length; };
  var box = '.sec:not([hidden])';
  var waiting = function(){ return !!q('.a-wait'); };
  var answerBox = box + ' .pt-yours textarea, ' + box + ' .pt-yours input[type="text"]';
  var printBtn = '.tools .btn[onclick]';
  var back = { for: 'Leave this page and go back (home, return, exit).', avail: { any: [{ shown: '#back' }, { shown: '#hubAkBack' }] }, steps: [
    { text: function(){ return h.firstSeen('#hubAkBack') ? 'Press Back to the assessor pack, the green button at the top left.' : 'Press Back, at the top left.'; }, aim: '#hubAkBack, #back', done: { click: '#hubAkBack, #back' } }
  ], end: 'Help is on the next page too.' };
  var seenN = function(){ return qa(box + ' .task.pk-seen').length; };
  var walks = {
    do_task: { for: 'Do the pre-course task from start to finish (how do I do this, where do I start, how does this page work, how do I answer the tasks and check them).', avail: { exists: answerBox }, steps: [
      { text: 'Start with the first task in this section. Read it, then click a box under Your answer.', aim: answerBox, done: { focus: '.pt-yours' }, skip: { focus: '.pt-yours textarea, .pt-yours input[type="text"]' } },
      { text: 'Write your answer.', aim: function(){ var a = h.active(); return a && a.closest && a.closest('.pt-yours') ? a : q(answerBox); }, done: { typed: '.pt-yours textarea, .pt-yours input[type="text"]', min: 4 }, settle: true },
      { text: 'To check a task, press Show the answer, at its foot.', aim: box + ' .pk-show', snap: seenN, ok: function(s){ return seenN() > s; }, skip: { not: { shown: box + ' .pk-show' } } },
      { text: 'Do each task in the section the same way. Then press Next, at the foot of the section. It names the next section.', aim: box + ' .secfoot .fwd', snap: cur, ok: function(s){ return cur() !== s; }, skip: { not: { exists: box + ' .secfoot .fwd' } } }
    ], end: function(){ return waiting() ? 'Carry on like that through the five sections. The answers are not open yet: they open on the last working day before the course.' : 'Carry on like that through the five sections. What you write is kept in this browser. Nothing is handed in.'; } },
    section: { for: 'Go to another section of the task (jump to section 3, change section).', avail: function(){ return secCount() > 1; }, steps: [
      { text: { desktop: 'Press the section you want, in the strip of five under the title.', phone: 'Press the number of the section you want, in the strip of five under the title.' },
        aim: '.secbtn:not(.on)', snap: cur, ok: function(s){ return cur() !== s; } }
    ], end: 'That section is open. The others are folded away, not lost.' },
    next_section: { for: 'Go on to the next section (next page, carry on).', avail: { shown: box + ' .secfoot .fwd' }, steps: [
      { text: 'Press Next, at the foot of the section. It names the next section.', aim: box + ' .secfoot .fwd', snap: cur, ok: function(s){ return cur() !== s; } }
    ], end: 'The next section is open, from the top.' },
    write_answer: { for: 'Write an answer to a task (fill in, type my answer, where do I write). Not for checking an answer.', avail: { exists: answerBox }, steps: [
      { text: 'Click a box under Your answer, in the task you are on.', aim: answerBox, done: { focus: '.pt-yours' }, skip: { focus: '.pt-yours textarea, .pt-yours input[type="text"]' } },
      { text: 'Write your answer.', aim: function(){ var a = h.active(); return a && a.closest && a.closest('.pt-yours') ? a : q(answerBox); }, done: { typed: '.pt-yours textarea, .pt-yours input[type="text"]', min: 4 }, settle: true }
    ], end: 'It is kept in this browser as you write. It is never sent.' },
    show_answer: { for: 'Check my answer to a task: see its answer (how do I check my answers, is my answer right, the answer key).', avail: { shown: box + ' .pk-show' }, steps: [
      { text: 'Press Show the answer, at the foot of the task.', aim: box + ' .pk-show', done: { count: box + ' .task.pk-seen' } }
    ], end: 'The answer is open under the task, and a tick shows beside the task\'s number.' },
    show_all: { for: 'Show every answer at once, or cover them again (reveal all, hide the answers).', avail: { shown: '.pk-all' }, steps: [
      { text: function(){ var b = q('.pk-all'); return 'Press ' + (b ? b.textContent.trim() : 'Show all the answers') + ', at the top.'; }, aim: '.pk-all',
        snap: function(){ return (q('.pk-all') || {}).textContent || ''; }, ok: function(s){ return ((q('.pk-all') || {}).textContent || '') !== s; } }
    ], end: function(){ return /Cover/.test((q('.pk-all') || {}).textContent || '') ? 'Every answer is showing. Cover them again, at the top, hides them.' : 'The answers are covered again.'; } },
    self_test: { for: 'Do the quick self-test at the end (the six questions, the quiz, check my answers).', avail: { exists: '#selftest' }, steps: [
      { text: { desktop: 'Press the last section, Developing Teaching Skills and Professionalism, in the strip under the title.', phone: 'Press 5, in the strip under the title.' },
        aim: '.secbtn:last-child', done: { shown: '#selftest' }, skip: { shown: '#selftest' } },
      { text: 'Scroll to Before day one: a quick self-test, at the foot of the section, and choose an answer to each question.', aim: '#selftest .st-q input',
        done: { checked: '#selftest .st-q input' }, settle: 4000 },
      { text: 'Press Check my answers, under the questions.', aim: '#stCheck', done: { text: '#stScore', has: 'right' } }
    ], end: 'The score is beside the button. It is yours alone and is kept nowhere.' },
    print: { for: 'Print the whole task, or save it as a PDF.', avail: { shown: printBtn }, steps: [
      { text: 'Press Print / Save as PDF, at the top.', aim: printBtn, done: { click: printBtn } }
    ], end: function(){ return (window.hubDemoLocked && window.hubDemoLocked()) ? 'This is a demo course, so printing is turned off.' : 'Every section prints, with what is written in the boxes. Choose Save as PDF as the printer to keep a file.'; } },
    read_first: { for: 'Open or fold the reading text before a task (Read first, About this section). This is not the answers.', avail: { shown: box + ' details.pt-read' }, steps: [
      { text: 'Press Read first, above the task\'s question, or About this section, under the section\'s title.', aim: box + ' details.pt-read > summary',
        snap: function(){ return qa(box + ' details.pt-read').map(function(d){ return d.open; }).join(); }, ok: function(s){ return qa(box + ' details.pt-read').map(function(d){ return d.open; }).join() !== s; } }
    ], end: 'Pressing it again folds it.' },
    back: back
  };
  var shared = [
    'This is Cambridge\'s pre-course task: 50 tasks in five sections, about four hours.',
    'One section shows at a time. The strip under the title opens any of the five; Next, at the foot of each section, opens the next one.',
    'Each task has, in order: Read first, the question, Your answer, and The answer.',
    'What is written here stays in this browser and is never sent anywhere. Nobody else sees it, a tutor included.',
    'Because it stays in this browser, answers written on one computer are not on another.',
    'There is no Save button. Each answer is kept as it is written.',
    'The strip says how many tasks of each section have been started.',
    'Print / Save as PDF, at the top, prints all five sections, with what is written in the boxes. It leaves out the self-test, and any answer still covered. On a demo course, printing is turned off.',
    'The pre-course task is not assessed, and no tutor marks it. It is there to get ready for the course.',
    'The last section ends with a six-question self-test. Check my answers shows the score once, and it is kept nowhere.',
    'Task 1 has no key in the booklet: its answer is your own.',
    'Reloading the page keeps what is written. The section that was open is kept in the address.'
  ];
  var traineeFacts = shared.concat([
    'This page is the pre-course task, to do before the course starts. The order: read a task, write your answer in its boxes, press Show the answer to check it, then go on. Next, at the foot of a section, opens the next one.',
    'There is nothing to submit or hand in here, and no Submit button. The task is for you. For a copy, press Print / Save as PDF, at the top.',
    'The task does not need finishing in one go. Leave the page and come back on the same computer: what is written is still there.',
    function(){ return waiting() ? 'The answers are not open yet. They open on the last working day before the course starts. Try the tasks first.' : 'The answers are open, each covered until Show the answer is pressed.'; },
    'Show the answer, at the foot of a task, uncovers that one answer. Show all the answers, at the top, uncovers them all; Cover them again hides them.',
    'The count at the top says how many answers have been checked. It is for this visit only and starts again on a reload.',
    'Back, at the top left, goes to your home page.'
  ]);
  var staffFacts = function(who){ return shared.concat([
    'For a ' + who + ' this page is the pre-course task with its answer key, to read. There is nothing to mark, release or collect here: the trainees do the task on their own links and check it themselves.',
    'The answer key is already open for a ' + who + ': in every section, the answer to each task is under The answer, below the task. The strip under the title opens a section.',
    'The trainees get this page when Connect\'s pre-course set is chosen on Course admin. It is on their welcome card before day one, and in Course resources after.',
    'A ' + who + ' sees every answer at once. A trainee sees them covered, and only from the last working day before the course.',
    'A trainee\'s answers stay in their own browser. They never reach Lite, so they cannot be seen here.',
    who === 'tutor' ? 'Back, at the top left, goes to the tutor dashboard.' : 'Back to the assessor pack, the green button at the top left, goes to the assessor\'s pack.',
    who === 'tutor' ? 'A tutor can write in the boxes too. It stays in this browser, like a trainee\'s.' : 'On the assessor\'s link the boxes are read only, and the self-test cannot be answered. Everything can be read.'
  ]); };
  var traineeTips = [
    { id: 'pk-t-try', when: { shown: '.pk-show' }, text: 'Write your answer first, then press Show the answer: it is more use once you have tried.' },
    { id: 'pk-t-device', text: 'Your answers stay on this computer only. Do the task on the same computer, or print it as you go.' },
    { id: 'pk-t-print', after: 'write_answer', text: 'Print / Save as PDF, at the top, keeps a copy with your answers in it.' },
    { id: 'pk-t-test', after: 'next_section', text: 'The last section ends with a six-question self-test: a quick way to see what stayed.' }
  ];
  var staffTips = function(p){ return [
    { id: p + '-all', text: 'The answers are open here. A trainee sees each one covered until they press Show the answer.' },
    { id: p + '-print', text: 'Print / Save as PDF, at the top, gives the whole key in one file.' },
    { id: p + '-strip', after: 'section', text: 'The section is kept in the address, so a link with #s3 on the end opens section 3.' }
  ]; };
  var screen = { section_open: function(){ return cur() + 1; }, sections: secCount, answers_not_open_yet: waiting, answers_checked: { count: '.task.pk-seen' },
    all_answers_showing: function(){ return /Cover/.test((q('.pk-all') || {}).textContent || ''); }, self_test_on_screen: { shown: '#selftest' } };
  var guideFor = function(who){ var g = {}; Object.keys(walks).forEach(function(k){ if (who !== 'trainee' && (k === 'show_answer' || k === 'show_all' || k === 'do_task')) return; if (who === 'assessor' && (k === 'write_answer' || k === 'self_test')) return; g[k] = walks[k]; }); return g; };
  return {
    trainee: { about: 'the "Pre-course task" page: Cambridge\'s pre-course task, 50 tasks in five sections, with a place to write each answer and the answer key, kept in the trainee\'s own browser', guide: guideFor('trainee'), facts: traineeFacts, tips: traineeTips, screen: screen },
    tutor: { about: 'the "Pre-course task" page: Cambridge\'s pre-course task and its answer key, which the trainees work through before the course', guide: guideFor('tutor'), facts: staffFacts('tutor'), tips: staffTips('pk-tu'), screen: screen },
    assessor: { about: 'the "Pre-course task" page: Cambridge\'s pre-course task and its answer key, which the trainees work through before the course', guide: guideFor('assessor'), facts: staffFacts('assessor'), tips: staffTips('pk-a'), screen: screen }
  };
});
