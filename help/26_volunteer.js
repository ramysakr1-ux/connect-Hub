/* Help on a volunteer student's own page (26_volunteer.html), 30 Nov 2026.
 * A member of the public who comes in to be taught by trainee teachers, often not a confident reader of English. The
 * page: the next class (day, time, Join, Are you coming? Yes or No), what the teachers shared, Self-study, Build up your
 * vocab, My notebook, Your attendance with the hours toward the certificate, and Email the center. The link reads and
 * hardly writes: their Yes or No, their agreement to the joining note, their Self-study answers and the email choice.
 * Short, simple words here, one idea a sentence. Every label below is the page's own. */
HubHelpGuides.add('26_volunteer', function(h){
  var q = h.q;
  var has = function(sel){ return function(){ return !!h.firstSeen(sel); }; };
  var txt = function(sel){ var e = h.firstSeen(sel) || q(sel); return e ? (e.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
  var noteOpen = function(){ return !!h.firstSeen('#consent .consent'); };
  var hwField = function(){ return h.firstSeen('#hwCard .hw-front input[data-i]:not([disabled]), #hwCard .hw-front select[data-i], #hwCard .hw-front .hw-opt'); };
  var names = function(){
    var out = [];
    try { var v = JSON.parse(localStorage.getItem('hub:volunteer') || 'null') || {}; out.push(v.name || '');
      (v.classes || []).forEach(function(c){ out.push(c && c.tutor || ''); out.push(c && c.demoBy || ''); ((c && c.teachers) || []).forEach(function(t){ out.push(t); }); }); } catch (e) {}
    try { var s = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}; String(s.tutorNames || '').split(/[,;\n]/).forEach(function(n){ out.push(n); }); if (s.volunteerContact) out.push(s.volunteerContact.name || ''); } catch (e) {}
    try { (JSON.parse(localStorage.getItem('connect_shared_v1') || '[]') || []).forEach(function(x){ out.push((x && x.by) || ''); }); } catch (e) {}
    return out.filter(Boolean);
  };
  var guide = {
    coming: { for: 'Say if you are coming to your next class (yes, no, I can\'t come, tell my teacher I am not coming).', avail: has('#ask [data-coming]'), steps: [
      { text: 'Press Yes or No, beside Are you coming?, in the box for your next class.', aim: '#ask [data-coming]', done: { click: '[data-coming]' } }
    ], end: 'Thank you. Your teachers can see your answer. To change it, press the other one.' },
    join: { for: 'Join your class online (how do I join my class, how do I go to my class, start the lesson, the link, Zoom, Meet, Teams).', avail: has('.next a.room'), steps: [
      { text: function(){ return 'Press ' + (txt('.next a.room') || 'Join') + ', in the box for your next class. The class opens in a new tab.'; }, aim: '.next a.room', done: { click: '.next a.room' } }
    ], end: 'The class opens in a new tab.' },
    materials: { for: 'Open something your teachers shared (the slides, the handout, the materials).', avail: has('.mat'), steps: [
      { text: 'Press Open on the thing you want, under From your teachers.', aim: '.mat', done: { click: '.mat' } }
    ], end: 'It opens in a new tab.' },
    earlier: { for: 'See things your teachers shared before (older materials).', avail: has('details.earlier > summary'), steps: [
      { text: 'Press Shared earlier, under From your teachers.', aim: 'details.earlier > summary', done: { open: 'details.earlier' }, skip: { open: 'details.earlier' } }
    ], end: 'The older things are there now.' },
    self_study: { for: 'Do the Self-study and check your answers (how do I do the exercise, the homework, where do I write my answers).', avail: has('#hwCheck'), steps: [
      { text: 'Press Turn back, under the card. Your answers are on the front.', aim: '#hwBack', done: { not: { exists: '#hwCard.on' } }, skip: { not: { exists: '#hwCard.on' } } },
      { text: 'Write or choose your answers on the Self-study card.', aim: hwField, done: { any: [{ edited: '#hw' }, { click: '#hw .hw-opt' }] }, settle: true },
      { text: 'Press Check my answers, under the card.', aim: '#hwCheck', done: { click: '#hwCheck' } }
    ], end: 'The card shows how many are right. Nobody else marks it.' },
    answers: { for: 'See the answers to the Self-study (turn the card over).', avail: has('#hwFlip'), steps: [
      { text: 'Press Turn over for the answers, under the card.', aim: '#hwFlip', done: { exists: '#hwCard.on' }, skip: { exists: '#hwCard.on' } }
    ], end: 'The answers are on the back. Turn back shows your answers again.' },
    listen: { for: 'Listen to the Self-study.', avail: has('#hwPlay'), steps: [
      { text: 'Press Listen, on the Self-study card.', aim: '#hwPlay', done: { click: '#hwPlay' } }
    ], end: 'It plays. If the button says Stop, press it to stop.' },
    vocab: { for: 'Play the vocab game (Build up your vocab, the words).', avail: has('#vb [data-vb]:not([disabled])'), steps: [
      { text: 'Read what it means. Then press the word.', aim: '#vb [data-vb]', done: { click: '[data-vb]' } },
      { text: 'Press Next.', aim: '#vbNext', done: { click: '#vbNext' } }
    ], end: 'The next word is there. A word you miss comes back at the end.' },
    notebook: { for: 'Write in your notebook (notes for a class, new words, questions for your teacher).', avail: has('#nbBox'), steps: [
      { text: 'Press inside the box under My notebook.', aim: '#nbBox', done: { focus: '#nbBox' }, skip: { focus: '#nbBox' } },
      { text: 'Write your notes.', aim: '#nbBox', done: { typed: '#nbBox', min: 4 }, settle: true }
    ], end: 'It is saved on this phone.' },
    notebook_day: { for: 'Open your notes for another class in the notebook.', avail: has('#nbDay'), steps: [
      { text: 'Choose the class in the box beside Class, under My notebook.', aim: '#nbDay', done: { edited: '#nbDay' } }
    ], end: 'The notes for that class are in the box.' },
    emails: { for: 'Stop the emails about classes, or start them again.', avail: has('[data-notify]'), steps: [
      { text: function(){ return 'Press ' + (txt('[data-notify]') || 'Stop these emails') + ', near the foot of the page.'; }, aim: '[data-notify]', done: { click: '[data-notify]' } }
    ], end: 'Done. The line says what we will send you now.' },
    email_center: { for: 'Write to the center (a question, a problem, contact someone).', avail: has('.mailtutor .ml-who'), steps: [
      { text: 'Press the name under Email the center, near the foot of the page. Your email opens.', aim: '.mailtutor .ml-who', done: { click: '.mailtutor .ml-who' } }
    ], end: 'Write your email and send it from your email app.' },
    read_note: { for: 'Read the center\'s joining note again.', avail: has('#readAgain'), steps: [
      { text: 'Press the line at the foot of the page that says you agreed to the center\'s note.', aim: '#readAgain', done: { shown: '#consent .consent' }, skip: noteOpen },
      { text: function(){ return 'Press ' + (txt('#cClose') || 'Close') + ', at the bottom of the note.'; }, aim: '#cClose', done: { hidden: '#consent .consent' } }
    ], end: 'The note is closed.' },
    language: { for: 'Read the joining note in your language (Turkish, Arabic, Russian, Persian, Ukrainian, English).', avail: has('#consent .langs button'), steps: [
      { text: 'Press your language, at the top of the note.', aim: '#consent .langs button[aria-pressed="false"]', done: { click: '.consent .langs button' } }
    ], end: 'The note is in that language now.' },
    agree: { for: 'Agree to the center\'s note (I agree, the box when I open the page).', avail: has('#cAgree'), steps: [
      { text: function(){ return 'Read the note. Then press ' + (txt('#cAgree') || 'I agree') + ', at the bottom.'; }, aim: '#cAgree', done: { click: '#cAgree' } }
    ], end: 'Thank you. Your page is open. The center\'s register shows you agreed.' },
    certificate: { for: 'Open your certificate.', avail: has('a.certlink'), steps: [
      { text: 'Press Open your certificate, under Your attendance.', aim: 'a.certlink', done: { click: 'a.certlink' } }
    ], end: 'Your certificate opens. Help is on that page too.' }
  };
  /* While the joining note is open it covers the page: only the note's own walks are offered then. */
  ['coming', 'join', 'materials', 'earlier', 'self_study', 'answers', 'listen', 'vocab', 'notebook', 'notebook_day', 'emails', 'email_center', 'certificate'].forEach(function(id){
    var a = guide[id].avail; guide[id].avail = function(){ return !noteOpen() && h.holds(a); };
  });
  var rest = function(){ return /This link is resting/.test(txt('#app')); };
  var facts = [
    'This page is for your English classes. The order: look at the top for the day and time of your next class. Press Yes or No to say if you are coming. On the day, go to your class. Everything under that is extra, for you.',
    function(){ return noteOpen() && h.firstSeen('#cAgree') ? 'What to do now: read the center\'s note and press the button at the bottom to agree. Then your page opens.'
      : rest() ? 'Your page is resting, so there is nothing to do here now. To come back to class, ask the center.'
      : h.firstSeen('#ask [data-coming]') && !q('#ask .yn.on') ? 'What to do now: press Yes or No, beside Are you coming?, in the box for your next class. After that, go to your class on the day.'
      : h.firstSeen('#ask [data-coming]') ? 'What to do now: nothing more here. You have told your teachers if you are coming. Go to your class on the day.'
      : 'What to do now: there is nothing you must do on this page now.'; },
    function(){ return h.firstSeen('.next a.room') || rest() ? '' : 'There is no Join button for your next class now. It shows in the box for your next class only when the class is online. To ask where your class is, use Email the center, near the foot of the page.'; },
    function(){ return h.firstSeen('a.certlink') || rest() ? '' : 'To get your certificate, keep coming to class. It is not ready yet. Under Your attendance, the page says how many more classes you need. When you have the hours, Open your certificate shows there.'; },
    'You cannot change your level, your hours or your attendance here. The course tutors and the center keep them. To ask about them, use Email the center, near the foot of the page.',
    'This page is yours. Your link opens it. There is no password.',
    'Your next class is at the top: the day and the time.',
    'If the class is online, the Join button opens it.',
    'Yes or No, beside Are you coming?, tells your teachers if you are coming.',
    'You do not need to prepare anything for a class.',
    'Your teachers are trainee teachers, and a course tutor watches. In some classes a course tutor teaches and the trainees watch. The box for your next class says which.',
    'From your teachers is what your teachers shared. You do not have to look at it.',
    function(){ return 'There is no homework. Self-study and Build up your vocab are extra, for you. Nobody marks them. ' + (h.firstSeen('#hw') ? 'Self-study is a card on this page.' : 'No Self-study is on the page now. When there is one for a class, it shows here as a card called Self-study.'); },
    'Your Self-study answers are kept with your link. You see them on any phone with this link.',
    'My notebook is only on this phone. Nobody else reads it.',
    'Your attendance shows your classes and your hours. A course tutor marks it in the register.',
    'Your certificate comes when you have the hours for your level. The page says how many more classes you need.',
    'If you miss 4 classes in a row, your materials rest. Come to your next class and they open again.',
    'If the center has your email, we email you the day before a class, and an hour before if you said yes. Stop these emails, near the foot of the page, stops them.',
    'Your link came in the invitation email from the center. If you lost it, ask the center to send it again.',
    'A note from your teachers, at the top, is a short message from the course tutors for your class.',
    'In the vocab game, read what it means and choose the word. After the last word, Now spell them starts a round where you type each word.',
    'If the page says This link is resting, you have not come to class for a while. Ask the center to open it again.',
    'The rest of the course, under your attendance, shows the days and times of your next classes.',
    'For a question about your classes, use Email the center, near the foot of the page.',
    'This link stops working when the course ends.'
  ];
  var tips = [
    { id: 'vo-yes', when: { shown: '#ask' }, text: 'Press Yes or No under your next class. Your teachers see how many are coming.' },
    { id: 'vo-home', text: 'Add this page to your phone\'s home screen. It opens like an app.' },
    { id: 'vo-notes', after: 'notebook', text: 'Choose another class beside Class to read your notes from that day.' },
    { id: 'vo-back', after: 'self_study', text: 'Turn over for the answers shows the right answers on the back of the card.' }
  ];
  return { volunteer: {
    about: 'a volunteer student\'s own page: their next class, Yes or No for coming, what the teachers shared, Self-study, the vocab game, their own notebook, their attendance and hours toward a certificate. Use short, simple words',
    guide: guide, facts: facts, tips: tips, names: names,
    screen: {
      next_class_today: function(){ return /^Today/.test(txt('.next h2')); }, said_coming: function(){ return !!q('#ask .yn.on[data-coming="yes"]'); },
      said_not_coming: function(){ return !!q('#ask .yn.on[data-coming="no"]'); }, online_class: has('.next a.room'),
      course_finished: function(){ return /course has finished/.test(txt('.next.done h2')); }, materials: { count: '.mat' },
      self_study_shown: has('#hw'), vocab_shown: has('#vb'), notebook_shown: has('#nb'), certificate_ready: has('a.certlink'),
      page_resting: function(){ return /This link is resting/.test(txt('#app')); }, materials_resting: function(){ return /We have missed you/.test(txt('#app')); },
      joining_note_open: noteOpen
    }
  } };
});
