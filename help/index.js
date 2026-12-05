/* Help on the trainee's home (index.html), 30 Nov 2026. A tutor, the assessor or a volunteer who opens the front door
 * is sent to their own room, so this page has one reader: the trainee. Nearly everything here is a door: a card, a
 * line on the Today card, a door at the top. Help says where each one is; the page it opens has Help of its own. */
HubHelpGuides.add('index', function(h){
  var q = h.q, qa = h.qa, seen = h.seen, phone = h.phone;
  var narrow = function(){ return window.innerWidth <= 860; };
  /* a card that is open has its link; a card that is not open yet ("still") has none */
  var open = function(id){ var c = q('#' + id); return !!(c && !c.hidden && c.getAttribute('href') && seen(c)); };
  var card = function(id, name, forText, where, end){
    return { for: forText, avail: function(){ return open(id); }, steps: [
      { text: function(){ var t = q('#' + id + ' h2'); var n = t ? String(t.textContent || '').replace(/\s*&\s*/g, ' and ').replace(/\s+/g, ' ').trim() : name; return 'Press the ' + (n || name) + ' card' + (typeof where === 'function' ? where() : where) + '.'; }, aim: '#' + id, done: { click: '#' + id } }
    ], end: end + ' Help is on that page too.' };
  };
  var door = function(id, name, forText, end){
    return { for: forText, avail: function(){ var d = q('#' + id); return !!(d && !d.hidden && seen(d)); }, steps: [
      { text: function(){ return 'Press ' + name + (narrow() ? ', under the title at the top.' : ', at the top right.'); }, aim: '#' + id, done: { click: '#' + id } }
    ], end: end };
  };
  var inFrame = ', in the Teaching practice frame';
  var below = function(){ return narrow() ? ', further down the page' : ', under the Teaching practice frame'; };
  var guide = {
    today: { for: 'Do what the course asks of me today: open the first thing waiting (where do I start, what do I do here, what do I do now, what is next, the first thing to do, what is waiting).', avail: { shown: '#heroGo' }, steps: [
      { text: function(){ var t = ((q('#heroGo') || {}).textContent || 'Open it').trim(); return 'Press ' + t + ', on the card at the top. It opens the first thing on the list.'; }, aim: '#heroGo', done: { click: '#heroGo' } }
    ], end: 'That page is open. Help is on it too.' },
    today_more: { for: 'See everything on the Today card (the rest of the list, and N more).', avail: function(){ var d = q('#heroTodo details'); return !!(d && seen(d) && !d.open); }, steps: [
      { text: function(){ var m = q('#heroTodo details > summary'); return 'Press ' + ((m && String(m.textContent || '').trim()) || 'And more') + ', at the end of the list on the card at the top.'; }, aim: '#heroTodo details > summary', done: { open: '#heroTodo details' } }
    ], end: 'The whole list shows. Each line opens its own page.' },
    today_line: { for: 'Open one of the lines on the Today card.', avail: function(){ return !!h.firstSeen('#heroTodo a'); }, steps: [
      { text: 'Press the line you want, on the card at the top. Each line opens its own page.', aim: '#heroTodo a', done: { click: '#heroTodo a' } }
    ], end: 'That page is open. Help is on it too.' },
    plan: card('roomPlan', 'Lesson plan and language analysis', 'Open the lesson plan and language analysis, where a TP is planned and turned in (how do I write my lesson plan, where do I plan my lesson, submit or turn in my plan, LA sheet, procedure).', function(){ return inFrame + (narrow() ? ', the first card in it' : ', on the left'); }, 'The lesson plan is open.'),
    self_evaluation: card('roomSelf', 'Self-evaluation', 'Open the self-evaluation, written and turned in after teaching (how do I write my self-evaluation, submit it, reflection, how my lesson went).', function(){ return inFrame + (narrow() ? ', under the lesson plan' : ', in the middle'); }, 'The self-evaluation is open.'),
    feedback: card('roomFeedback', 'Teaching practice feedback', 'Read my tutor\'s feedback on a TP (how do I see my feedback, my grade, did I pass the lesson, my action points, earlier feedback).', function(){ return inFrame + (narrow() ? ', under the self-evaluation' : ', on the right'); }, 'The feedback is open.'),
    progress: card('roomProgress', 'Your progress', 'See my progress: every TP and assignment on one grid (my grades so far, the tracker).', below, 'Your progress is open.'),
    assignments: card('roomAssign', 'Written assignments', 'Open the written assignments, where each one is written and submitted (how do I submit an assignment, where do I write it, attach my work, FOL, LRT, LSRT, LFC, my assignment feedback).', below, 'The written assignments are open.'),
    observation: card('roomObs', 'Observation tasks', 'Do the observation tasks (watching other teachers, peer observation, the filmed lessons).', below, 'The observation tasks are open.'),
    tp_points: card('roomPoints', 'TP points', 'See what I am teaching: my TP point for each TP (what am I teaching next time, my next lesson, what do I teach, the pages and the audio).', below, 'The TP points are open.'),
    tp_grid: card('roomGrid', 'TP7 and TP8 planning', 'Fill in my row on the planning grid for the last two TPs (main aim, sub aim, material).', below, 'The planning grid is open.'),
    tp78_material: card('roomTp78', 'TP7 and TP8 material', 'Choose a lesson for each of the last two TPs from the ones offered.', below, 'The lessons on offer are open.'),
    celta5: card('roomCelta5', 'CELTA 5', 'Open the CELTA 5 booklet (sign the two confirmations, the stage records, my record).', below, 'The CELTA 5 is open.'),
    shared: card('roomShared', 'Shared materials', 'See what the tutors and classmates have shared (handouts, the demo lesson, materials).', ', near the foot of the page', 'Shared materials is open.'),
    agreement: { for: 'Read or sign the candidate agreement with the center.', avail: function(){ return !!h.firstSeen('.room.files a[href^="29_candidate_agreement"], #heroTodo a[href^="29_candidate_agreement"]'); }, steps: [
      { text: 'Press Candidate agreement, under Course documents, near the foot of the page.', aim: '.room.files a[href^="29_candidate_agreement"], #heroTodo a[href^="29_candidate_agreement"]', done: { click: 'a[href^="29_candidate_agreement"]' } }
    ], end: 'The agreement is open. Help is on that page too.' },
    course_files: { for: 'Open one of the center\'s course resources or documents (the glossary, how to succeed, the handbook).', avail: function(){ return !!h.firstSeen('.room.files a, a.room.files'); }, steps: [
      { text: 'Press the one you want, under Course resources or Course documents, near the foot of the page.', aim: '.room.files a, a.room.files', done: { click: '.room.files a, a.room.files' } }
    ], end: 'It is open. A file kept outside Lite opens in a new tab.' },
    timetable: door('doorTimetable', 'Timetable', 'See the timetable (what is on today, when I teach, the schedule, book a tutorial).', 'The timetable is open. Help is on it too.'),
    input_sessions: door('doorInput', 'Input sessions', 'Open the input sessions (the sessions taught on the course, their slides and handouts).', 'The input sessions are open.'),
    feedback_games: door('doorGames', 'Feedback games', 'Play the feedback games.', 'The feedback games are open. Help is on that page too.'),
    interview: door('doorInterview', 'Student interview', 'Write up the student interview (getting to know you, the students).', 'The student interview is open. Help is on that page too.'),
    notices: { for: 'Read a new notice from the tutors (an announcement, the noticeboard).', avail: { shown: '#newNote .ngot' }, steps: [
      { text: function(){ return 'Read the new notices, in the card at the top of the page, then press ' + (((q('#newNote .ngot') || {}).textContent || 'I\u2019ve read it').trim()) + ', under them.'; }, aim: '#newNote .ngot', done: { click: '#newNote .ngot' } }
    ], end: 'Your day is back at the top. The notices stay on the Course noticeboard, and your tutors can see you have read them.' },
    portfolio: { for: 'Open my portfolio and keep its link (my folder of PDFs, what I keep after the course, the Drive link).', avail: { any: [{ shown: '#pfNote .nopen' }, { shown: '#hero a[href*="drive.google.com"]' }] }, steps: [
      { text: function(){ return q('#pfNote .nopen') ? 'Press Open my portfolio, in the card at the top of the page. It opens in a new tab: save that link as a bookmark, or email it to yourself.' : 'Press the first line on the card at the top, Your portfolio. It opens in a new tab: save that link as a bookmark, or email it to yourself.'; }, aim: '#pfNote .nopen, #hero a[href*="drive.google.com"]', done: { click: '#pfNote .nopen, #hero a[href*="drive.google.com"]' } },
      { text: 'Back on this page, press I\u2019ve kept the link. Your day comes back.', aim: '#pfNote .nkept', done: { click: '#pfNote .nkept' }, skip: { not: { shown: '#pfNote .nkept' } } }
    ], end: 'Your portfolio stays as the first line on the card until the course ends, and the folder stays open for six months after that.' },
    older_notices: { for: 'See the older notices on the noticeboard.', avail: function(){ var b = q('#stream .more'); return !!(b && seen(b) && /Older/.test(b.textContent || '')); }, steps: [
      { text: 'Press Older notices, at the top right of the Course noticeboard.', aim: '#stream .more', done: { click: '#stream .more' } }
    ], end: 'Every notice shows. Fewer, in the same place, folds them again.' },
    how_it_works: { for: 'Read how Lite works, and the questions people ask (a guide, instructions, FAQ).', avail: { shown: '.howline a' }, steps: [
      { text: 'Press How Connect Lite works, near the foot of the page.', aim: '.howline a', done: { click: '.howline a' } }
    ], end: 'The guide is open.' },
    sign_out: { for: 'Sign out of Lite on this computer or phone (log out, a shared computer).', avail: { shown: '.hub-signout' }, steps: [
      { text: 'Press Sign out, at the top right. It asks first. Your work stays on the course, and your link brings you back.', aim: '.hub-signout', done: { click: '.hub-signout' } }
    ], end: 'If you said yes, this device has forgotten your link. Open it again from your email to come back.' }
  };
  var facts = [
    function(){ var t = ((q('#heroTitle') || {}).textContent || '');
      return 'This is your home page: it says what to do today and opens every part of the course. The order is: read the card at the top, press its button, do that work on the page that opens, then come back here for the next thing.'
        + (/Nothing is waiting|Everything is in/.test(t) ? ' Nothing is waiting on you now.' : ''); },
    function(){ return q('#pfNote .nopen, #hero a[href*="drive.google.com"]') ? 'Your portfolio is your own folder of PDFs: your teaching practices, with your plans, self-evaluations and feedback, and your assignments. Open it from this page and keep the link: the folder stays open for six months after the course ends.' : ''; },
    'Nothing is written on this page. Each card opens the page where that work is written and turned in: the lesson plan, the self-evaluation, the written assignments. Help is on those pages too.',
    'For each TP the order is: read your TP point, write the lesson plan and language analysis and turn it in, teach, write the self-evaluation and turn it in, then read your tutor\'s feedback.',
    'Every part of the course is a card here, in the order it is needed.',
    'The card at the top says what the course asks for today. Its button opens the first thing, and each line under it opens its own page. When there are more than two lines, the rest are folded at the end of the list, under And and how many more.',
    'The Teaching practice frame holds the TP cycle in its order: the lesson plan, then the self-evaluation, then the feedback.',
    'The capital words at the foot of each card say where that piece of work stands, for example Turned in, or Back, not opened yet.',
    'A faded card is not open yet. Its line says what opens it. Pressing it says so again, and there is nothing to do until then.',
    'The feedback on a TP opens once the self-evaluation for that TP is turned in.',
    'Every form saves itself while it is written. Nothing reaches a tutor until it is turned in or submitted.',
    'Timetable, Input sessions and Feedback games, and Student interview where the course has one, are at the top right on a computer, and under the title on a phone.',
    'The Course noticeboard holds the tutors\' notices to the whole course or to one group. A new notice shows in full in a card at the top, in the place of your day, until you press I\u2019ve read it; then your day comes back, and the tutors can see it has been read.',
    'Shared by your tutors, near the top, shows what the tutors shared today and yesterday. Everything shared is in the Shared materials card.',
    'Email your tutor opens the mail app with the tutor\'s address. Tutors read mail in working hours.',
    'An online room, near the top, opens that room\'s video call in a new tab.',
    'Your progress shows every TP and every assignment on one grid, the same view the tutor has.',
    'The TP7 and TP8 planning card appears once a tutor opens the grid to the group.',
    'Course resources and Course documents, near the foot, hold the center\'s files and the candidate agreement. A file kept outside Lite opens in a new tab.',
    'The name at the top is the trainee\'s first name. Sign out, beside it, makes this device forget the link. The link still works.',
    'There is no notebook card. The round green pen at the bottom right is the notebook.',
    'How Connect Lite works, near the foot of the page, is the guide to Lite and the questions people ask.'
  ];
  var tips = [
    { id: 'h-still', when: { exists: '.room.still' }, text: 'A faded card is not open yet. Pressing it says what opens it.' },
    { id: 'h-games', when: { shown: '#doorGames' }, text: 'Feedback games, at the top, can be played on any day, not only after a feedback session.' },
    { id: 'h-signout', after: 'sign_out', text: 'On a shared computer, Sign out before leaving. Your work is on the course, not on the computer.' },
    { id: 'h-more', when: { shown: '#heroTodo details' }, text: 'The fold at the end of the list on the card at the top holds the rest of what is waiting.' },
    { id: 'h-progress', after: 'feedback', text: 'Your progress shows every TP grade and assignment result on one grid.' }
  ];
  var screen = {
    today_lines: function(){ return qa('#heroTodo a').length; }, today_button: { shown: '#heroGo' },
    cards_not_open_yet: function(){ return qa('.room.still').length; },
    new_notice: { shown: '#newNote .ngot' }, portfolio_announced: { shown: '#pfNote .nopen' }, noticeboard: { shown: '#stream' }, shared_today: { shown: '#shelf' },
    email_tutor: { shown: '#mailTutor' }, online_rooms: function(){ return qa('.or-join').filter(seen).length; },
    feedback_back_not_opened: function(){ return /not opened/i.test((q('#badgeFeedback') || {}).textContent || ''); },
    planning_grid_open: function(){ return open('roomGrid'); }, phone_layout: narrow
  };
  var names = function(){
    var n = [], r = q('#roleLabel');
    if (r) n.push(r.title || r.textContent || '');
    qa('#stream .post .top b, .ml-who').forEach(function(e){ n.push((e.firstChild && e.firstChild.nodeType === 3 ? e.firstChild.textContent : e.textContent) || ''); });
    qa('#newNote h2').forEach(function(e){ var m = (e.textContent || '').match(/ from (.+)$/); if (m) n.push(m[1].replace(/ and /g, ' ')); });
    qa('#shelf .shelf-meta').forEach(function(e){ n.push(String(e.textContent || '').split('·')[0]); });
    return n;
  };
  return { trainee: {
    about: 'the trainee\'s home in Connect Lite: the card at the top with what is waiting today, the Teaching practice frame (lesson plan, self-evaluation, feedback), and a card for each other part of the course: progress, written assignments, observation tasks, TP points, CELTA 5, shared materials',
    guide: guide, facts: facts, tips: tips, screen: screen, names: names
  } };
});
