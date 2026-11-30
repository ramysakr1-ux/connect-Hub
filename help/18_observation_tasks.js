/* Help on Observation tasks (18_observation_tasks.html), 30 Nov 2026. A trainee writes their observation sheets here:
 * the peer sheets are their own notes (saved as they type, never turned in, and shareable with the teacher after the
 * oral feedback); the filmed and live sheets are turned in and dated. A tutor or the assessor opens the same page with
 * the trainee named in the link and reads the sheets; nobody but the trainee types in them. A tutor can move a
 * filmed or live sheet's deadline. Every label below is the page's own. */
HubHelpGuides.add('18_observation_tasks', function(h){
  var q = h.q, qa = h.qa, seen = h.seen;
  var param = function(n){ try { return new URLSearchParams(location.search).get(n) || ''; } catch (e) { return ''; } };
  var onSheet = function(){ return !!q('#app .obscard'); };
  var onList = function(){ return !!q('#app a.task') && !onSheet(); };
  var onShared = function(){ return !!param('shared') && !onSheet() && !onList(); };
  var task = function(){ return param('task'); };
  var peerSheet = function(){ return onSheet() && /^peer/.test(task()); };
  var turnsInSheet = function(){ return onSheet() && /^(filmed|live)/.test(task()); };
  var turned = function(){ return seen(q('#app .turned')); };
  var boxes = '#app .obscard textarea[data-f]:not([readonly]), #app .obscard input[data-f]:not([readonly]):not([type=radio])';
  var written = function(){ return h.textLen('#app .obscard textarea[data-f], #app .obscard input[data-f]:not([type=radio])'); };
  var emptyBox = function(){ var all = qa(boxes).filter(seen); return all.filter(function(b){ return !(b.value || '').trim(); })[0] || all[0] || null; };
  var inBox = function(){ var a = h.active(); return !!(a && a.matches && a.matches(boxes)); };
  var rows = function(kind){ return '#app a.task[href*="task=' + kind + '"]'; };
  var notIn = function(kind){ return qa(rows(kind)).filter(function(a){ return a.dataset.in !== '1'; })[0] || q(rows(kind)); };
  var shareBtn = '#app .connect .cn-row .btn[data-share], #app .connect .cn-row .btn[data-cnsay]';
  /* the names on the page: the trainee named in the link (from the roster), the classmates heading the columns */
  var GENERIC = /^(Teacher \d|You|Trainee [A-Z0-9]+|Your notes|Notes.*|Observation focus|)$/;
  var peopleNames = function(){
    var out = qa('#app .cn-who, #app table.obs thead th:not(.q):not(.n)').map(function(e){ return (e.textContent || '').trim(); }).filter(function(t){ return !GENERIC.test(t); });
    try { var r = JSON.parse(localStorage.getItem('connect_roster_v1') || '{}') || {}, t = (r.trainees || {})[param('trainee')]; if (t && t.name) out.push(t.name); } catch (e) {}
    qa('#shared .nm small').forEach(function(e){ out.push((e.textContent || '').replace(/^From\s+/, '').replace(/\..*$/, '')); });
    return out;
  };

  /* ---- the trainee ---------------------------------------------------------------------------------------- */
  var openOne = { text: 'Click the sheet you want. The peer observations are at the top; the filmed and live lessons are under Experienced teachers.',
    aim: '#app a.task', done: { click: '#app a.task' } };
  var writeStep = { text: 'Click a box on the sheet and write what you saw. It saves as you type.', aim: emptyBox,
    done: { typed: '#app .obscard textarea[data-f], #app .obscard input[data-f]', min: 8 }, settle: true };
  var allAnswered = function(){ return !qa(boxes).filter(seen).some(function(b){ return !(b.value || '').trim(); }); };
  var inAlready = function(){ return turnsInSheet() && turned() && !q('#turnIn'); };
  var trainee = {
    about: 'the trainee\'s Observation tasks page: a list of their observation sheets (peer observations of their own TP group, filmed lessons and live lessons by experienced teachers), and each sheet to write in. Filmed and live sheets are turned in; peer sheets are their own notes',
    guide: {
      how_to: { for: 'Do an observation task from start to finish (how do I do this, where do I start, how does this page work, how do I do my observation, take me through it).',
        avail: function(){ return onList() || (onSheet() && !!q(boxes)); },
        steps: function(){
          if (onList()) return [{ text: 'Click the sheet for the lesson you are watching. Peer observations are at the top; filmed and live lessons are under Experienced teachers.',
            aim: '#app a.task', done: { click: '#app a.task' } }];
          var s = [{ text: 'Click a box on the sheet and write what you saw. It saves as you type. Fill in the other boxes the same way.', aim: emptyBox,
            done: { typed: '#app .obscard textarea[data-f], #app .obscard input[data-f]', min: 8 }, settle: true, skip: function(){ return turnsInSheet() && !!q('#turnIn') && allAnswered(); } }];
          if (turnsInSheet()) s.push({ text: function(){ var b = q('#turnIn'); return b && /changes/.test(b.textContent || '') ? 'When you have finished, press Turn in your changes, at the bottom of the sheet.' : 'When the sheet is finished, press Turn in, at the bottom. It goes on your record with the date.'; },
            aim: '#turnIn', done: { any: [{ hidden: '#turnIn' }, { text: '#app .turned', has: 'Turned in' }] }, skip: function(){ return !q('#turnIn'); } });
          return s;
        },
        end: function(){
          if (!onSheet()) return 'The sheet is open. Help is on the sheet too: ask it what to do next.';
          if (peerSheet()) return 'It is saved. A peer sheet is your own notes and is not turned in. Press Back for the list.';
          return inAlready() ? 'It is turned in, with the date. You can still add to it. Press Back for the list.' : 'It is saved, but not turned in yet. Press Turn in at the bottom when you have finished.';
        } },
      open_sheet: { for: 'Open an observation sheet (a peer observation, a filmed lesson, a live lesson, an observation task).', avail: onList,
        steps: [openOne], end: 'The sheet is open. Help is on the sheet too.' },
      write: { for: 'Write on an observation sheet (where do I write, how do I fill this in, fill in the boxes, take notes while watching).',
        avail: function(){ return onList() || (onSheet() && !!emptyBox()); },
        steps: function(){ return onList() ? [openOne] : [writeStep]; },
        end: function(){ return onSheet() ? 'It is saved on the sheet.' : 'The sheet is open. Help is on the sheet too.'; } },
      turn_in: { for: 'Turn in a filmed or live observation sheet (how do I submit this, hand it in, send it to the tutors).',
        avail: function(){ return (onList() && !!q(rows('filmed') + ', ' + rows('live'))) || (turnsInSheet() && !!q('#turnIn')); },
        steps: function(){
          if (onList()) return [{ text: 'Click a filmed or live lesson, under Experienced teachers. The peer sheets are not turned in.',
            aim: function(){ return notIn('filmed') || notIn('live'); }, done: { click: rows('filmed') + ', ' + rows('live') } }];
          return [
            { text: 'Write on the sheet first: click a box and write what you saw.', aim: emptyBox,
              done: { typed: '#app .obscard textarea[data-f], #app .obscard input[data-f]', min: 8 }, settle: true, skip: function(){ return written() > 0; } },
            { text: function(){ var b = q('#turnIn'); return b && /changes/.test(b.textContent || '') ? 'Press Turn in your changes, at the bottom of the sheet.' : 'Press Turn in, at the bottom of the sheet. It goes on your record with the date.'; },
              aim: '#turnIn', done: { any: [{ hidden: '#turnIn' }, { text: '#app .turned', has: 'Turned in' }] } }
          ];
        },
        end: function(){ return onSheet() ? (turned() && !q('#turnIn') ? 'It is turned in, with the date. You can still add to it.' : 'It is not turned in yet. Press Turn in at the bottom.') : 'The sheet is open. Help is on the sheet too.'; } },
      share: { for: 'Share what you wrote about a classmate with them, after the oral feedback (send my peer observation notes to the teacher).',
        avail: function(){ return (onList() && !!q(rows('peer'))) || !!q(shareBtn); },
        steps: function(){
          if (onList()) return [{ text: 'Click the peer sheet for that TP, under Peer observations.', aim: rows('peer'), done: { click: rows('peer') } }];
          return [{ text: 'Press Share beside the teacher\'s name, under the sheet. Only that teacher sees their part, and they can read it straight away.',
            aim: shareBtn, done: { click: shareBtn } }];
        },
        end: function(){
          if (onList()) return 'The sheet is open. Help is on the sheet too.';
          var n = q('#app .connect .cn-note'), say = q('#app .connect .aud.now');
          if (n && /Shared with/.test(n.textContent || '')) return 'It is shared. Take it back, beside their name, removes it.';
          if (say) return 'It is not shared. The line beside the button says why.';
          return 'Look at the line beside their name: it says Shared once it has gone.';
        } },
      take_back: { for: 'Take back a sheet you shared with a classmate (unshare it).', avail: function(){ return !!q('#app [data-unshare]'); },
        steps: [{ text: 'Press Take it back, beside the teacher\'s name, under the sheet.', aim: '#app [data-unshare]', done: { click: '#app [data-unshare]' } }],
        end: 'It is taken back. They no longer see it.' },
      read_shared: { for: 'Read what a classmate shared with me about my lesson (Shared with you).', avail: function(){ return !!q('#shared a.task[href^="?shared"]'); },
        steps: [{ text: 'Click the sheet under Shared with you.', aim: '#shared a.task[href^="?shared"]', done: { click: '#shared a.task' } }],
        end: 'It is open. Help is on that page too.' },
      to_list: { for: 'Go back to the list of observation sheets.', avail: function(){ return onSheet() || onShared(); },
        steps: [{ text: 'Press Back, at the top left.', aim: '#back', done: { click: '#back' } }], end: 'This is the list of sheets. Help is here too.' },
      home: { for: 'Go back to the home page.', avail: onList,
        steps: [{ text: 'Press Back, at the top left. It goes to your home page.', aim: '#back', done: { click: '#back' } }], end: 'This is your home page. Help is there too.' }
    },
    facts: [
      'This page holds your observation sheets. The order of the work: open the sheet for the lesson, write in its boxes while you watch, then turn in the filmed and live sheets. Peer sheets are your notes and are not turned in.',
      function(){
        if (onList()) return 'What to do next on the list: click the sheet for the lesson you are about to watch. Each sheet says where it stands.';
        if (peerSheet()) return 'What to do next on this peer sheet: write in the boxes while you watch. Nothing is turned in. Back, at the top left, goes to the list.';
        if (turnsInSheet()) return inAlready() ? 'This sheet is already turned in. Nothing more is needed. You can still add to it, and then Turn in your changes appears.' : 'What to do next on this sheet: write in the boxes, then press Turn in, at the bottom.';
        return '';
      },
      'Nothing is attached or uploaded on an observation sheet. You write in the boxes on the sheet itself.',
      'Help shows where to write and how the sheet works. What you write is your own work: Help does not write, check or judge it.',
      'There is no Save button. Every box saves as you type, and the line at the bottom says Saved.',
      'The peer observation sheets are your own notes, for the feedback after TP. They save as you go and are never turned in.',
      'Each peer task is done twice: TP1a and TP1b are the two halves of the TP day.',
      'The filmed and live sheets are turned in. Turn in, at the bottom of the sheet, puts them on your record and in your portfolio with the date.',
      'After a sheet is turned in you can still add to it. The button then reads Turn in your changes.',
      'On the list, each sheet says where it stands: Not started, how many boxes are answered, Complete, or Turned in.',
      'The bar at the bottom of a sheet counts the boxes answered, for example 3 of 10 answered.',
      'The tutors and the assessor can read every sheet, the peer ones too. They cannot type in them.',
      'The live demo lesson sheets are on the list under Experienced teachers, Live observation of experienced teachers. The filmed ones are under Filmed lessons.',
      'After the oral feedback you can share what you wrote about a classmate with them: open the peer sheet and press Share beside their name, under the sheet.',
      'Only the part about that teacher goes to them, and they can read it straight away. Take it back removes it again.',
      'Pressing Share before the oral feedback is over says when it opens, and nothing is sent. With nothing written about that classmate, it says to write something first.',
      'After sharing, adding to the sheet shows Send the new version beside their name. What they read stays the old version until it is pressed.',
      'A sheet under Shared with you that says Waiting opens once you have handed in your self-evaluation for that TP.',
      'What classmates share with you is under Shared with you, on the list.',
      'A filmed sheet may have the film at the top. If it does not play there, the link under it opens it in a new tab. A Google Drive film needs you signed in to the account it is shared with.',
      'A filmed or live sheet can carry a deadline: Turn this in by, at the top. A sheet turned in after it says Turned in late. Nothing locks.',
      'On a live sheet, the teacher, lesson, level, length and date fill themselves in from the timetable. You can still change them. Learners present is yours to fill in.',
      'The peer sheet has a column for each classmate who teaches in that half of the day, and none for you.',
      'In a box, a line that starts with a dash or a bullet carries on to the next line when you press Enter. Enter on an empty bullet ends the list.',
      'For the phonemic symbols, click the /ə/ key that appears beside a box, or type a slash and carry on typing.'
    ],
    tips: [
      { id: 'ob-bullets', after: 'write', text: 'Start a line with a dash and a space: Enter then starts the next point for you.' },
      { id: 'ob-again', after: 'turn_in', text: 'A turned-in sheet can still be added to. Turn in your changes dates it again.' },
      { id: 'ob-share', when: function(){ return peerSheet() && !!q('#app .connect'); }, text: 'After the oral feedback, Share sends only that classmate\'s column to them. You can take it back.' },
      { id: 'ob-film', when: { shown: '#app .film-open a' }, text: 'Pause and rewind the film as often as you like. The sheet saves as you write.' },
      { id: 'ob-shared', when: { shown: '#shared' }, text: 'Shared with you, on the list, holds what classmates wrote about your lessons.' }
    ],
    screen: {
      on_the_list: onList, on_a_sheet: onSheet, peer_sheet: peerSheet, sheet_turned_in_kind: turnsInSheet, turned_in: turned,
      boxes_written: function(){ return qa('#app .obscard textarea[data-f], #app .obscard input[data-f]:not([type=radio])').filter(function(b){ return (b.value || '').trim(); }).length; },
      sheets_turned_in: function(){ return qa('#app a.task[data-in="1"]').length; },
      sheets_not_started: function(){ return qa('#app a.task .st').filter(function(s){ return /^Not started/.test(s.textContent || ''); }).length; },
      shared_with_you: { count: '#shared a.task' }, can_share: function(){ return !!q('#app .connect [data-share]'); },
      has_deadline: { shown: '#app .dueline' }, film_on_sheet: { shown: '#app .filmcol .film' }
    },
    names: peopleNames
  };

  /* ---- a tutor or the assessor: reading -------------------------------------------------------------------- */
  var staff = function(tutor){
    var g = {
      open_sheet: { for: function(){ return param('trainee') ? 'Open a sheet to read it (read this trainee\'s observation sheets, check their observation tasks, where do I start, see what they wrote). Reading only: it is not for marking or for deadlines.'
          : 'Look at a blank sheet and its questions. No trainee is named on this page, so there are no answers to read and no deadline to move: this walk does not do those.'; }, avail: onList,
        steps: [{ text: function(){ return param('trainee') ? 'Click the sheet you want to read. Peer observations are at the top; the filmed and live lessons are under Experienced teachers.'
            : 'No trainee is named, so the sheets show no answers. Click a sheet to see its questions. Peer observations are at the top.'; }, aim: '#app a.task', done: { click: '#app a.task' } }],
        end: 'The sheet is open. Read it, then press Back, at the top left, for the list. Help is on the sheet too.' },
      to_list: { for: 'Go back to the list of the trainee\'s sheets.', avail: function(){ return onSheet(); },
        steps: [{ text: 'Press Back, at the top left.', aim: '#back', done: { click: '#back' } }], end: 'This is the list of sheets. Help is here too.' }
    };
    if (!tutor) g.to_pack = { for: 'Go back to the assessor pack.', avail: function(){ return onList() && !!param('trainee'); },
      steps: [{ text: 'Press Back, at the top left. It goes to the assessor pack.', aim: '#back', done: { click: '#back' } }], end: 'This is the assessor pack. Help is there too.' };
    if (tutor) {
      var lateRows = function(){ return qa(rows('filmed') + ', ' + rows('live')).filter(function(a){ return a.dataset.in !== '1'; }); };
      g.deadline = { for: 'Give this trainee, or everyone, more time on a filmed or live sheet (a new deadline, an extension, move the due date).',
        avail: function(){ return !!q('#obsExtAt') || (onList() && !!param('trainee') && lateRows().length > 0); },
        steps: function(){ return onList() ? [{ text: 'Click the filmed or live sheet that needs more time, under Experienced teachers. The New deadline box is on the sheet.',
            aim: function(){ return lateRows()[0] || null; }, done: { click: rows('filmed') + ', ' + rows('live') } }] : [
          { text: 'Choose the new day and time, in the box beside New deadline, near the top.', aim: '#obsExtAt', done: { edited: '#obsExtAt' } },
          { text: 'Press For and the trainee\'s first name, for this trainee only, or For everyone.', aim: '#obsExtOne:not([disabled]), #obsExtAll', done: { click: '#obsExtOne, #obsExtAll' } }
        ]; }, end: function(){ if (onList() || !q('.obsmore')) return 'The sheet is open. If it has a deadline and is not turned in, the New deadline box is near the top. Help is on the sheet too.';
          var s = q('.obsmore .extsaved'); return s && /Saved/.test(s.textContent || '') ? 'The new deadline is saved. Nothing locks either way.' : 'Nothing was changed yet.'; } };
      g.deadline_back = { for: 'Put a moved deadline back to the one from the timetable.', avail: function(){ return !!q('#obsExtClear'); },
        steps: [{ text: 'Press Back to Lite\'s time, beside the deadline.', aim: '#obsExtClear', done: { click: '#obsExtClear' } }], end: 'The deadline is the timetable\'s again.' };
    }
    return {
      about: 'a trainee\'s Observation tasks page, opened by ' + (tutor ? 'a tutor' : 'the assessor') + ' to read the trainee\'s observation sheets: the peer observations (notes, not turned in) and the filmed and live sheets, which are turned in and dated',
      guide: g,
      facts: [
        'This page is for reading one trainee\'s observation sheets. The order: click a sheet on the list, read it, then press Back for the list. ' + (tutor ? 'On a filmed or live sheet a tutor can also move the deadline.' : 'Nothing here is changed by the assessor.'),
        'How to mark an observation task: there is no marking here. Nothing on this page is marked, graded, signed or commented on. ' + (tutor ? 'Tutors' : 'The assessor') + ' only read the sheets.',
        function(){ return param('trainee') ? '' : 'No trainee is named in the link, so the sheets on this page show the questions with no answers. ' + (tutor ? 'To read a trainee\'s sheets, open the trainee tracker and press Open their sheets, beside Observations.' : 'To read a trainee\'s sheets, press Open the sheets, beside Observation, in the assessor pack.'); },
        function(){ return tutor && !param('trainee') ? 'More time cannot be given from this page as it is open now, because no trainee is named. Open the trainee from the trainee tracker with Open their sheets, then open the filmed or live sheet: the New deadline box is there.' : ''; },
        function(){ return onSheet() ? 'A sheet is open now. Back, at the top left, goes to the list of sheets.' : ''; },
        'These are the trainee\'s own sheets, as they wrote them. Staff read them here and cannot type in them.',
        'The page opens on one trainee when the link names them, as it does from ' + (tutor ? 'the trainee tracker' : 'the assessor pack') + '. Without one, it says to name a trainee in the link.',
        'The peer observation sheets are the trainee\'s notes for the feedback after TP. They are not turned in and carry no date.',
        'The filmed and live sheets are turned in. A turned-in sheet shows Turned in and the date at the top.',
        'On the list, each sheet says where it stands: Not started, how many boxes are answered, Complete, or Turned in.',
        'Each peer task is done twice, once for each half of the TP day: TP1a and TP1b.',
        'Experienced teachers, on the list, says how many of the filmed and live sheets are turned in.',
        'A filmed or live sheet can carry a deadline from the timetable: half an hour after the session ends. A sheet turned in after it says Turned in late. Nothing locks.'
      ].concat(tutor ? [
        'On a filmed or live sheet not yet turned in, the New deadline box gives this trainee, or everyone, more time. It shows only when the page is opened on a named trainee and the sheet has a deadline.',
        'The questions on the sheets, and the film each filmed sheet plays, are set on Observation task wording, from Course admin.',
        'A trainee can share a peer sheet with the classmate it is about, after the oral feedback. It goes only to that classmate.'
      ] : [
        'The completed filmed and live sheets are portfolio evidence (Administration Handbook 12.1.1).'
      ]),
      tips: [
        { id: 'ob-s-tally', when: onList, text: 'The count beside Experienced teachers says at a glance how many sheets are turned in.' },
        { id: 'ob-s-peer', text: 'The peer sheets are notes for feedback, so they never say Turned in. That is expected.' }
      ].concat(tutor ? [{ id: 'ob-s-wording', text: 'The questions on every sheet are the center\'s own. Change them on Observation task wording, from Course admin.' },
        { id: 'ob-s-more', when: { shown: '#obsExtAt' }, text: 'For everyone moves the deadline for the whole course in one go.' }] : []),
      screen: { on_the_list: onList, on_a_sheet: onSheet, trainee_named: function(){ return !!param('trainee'); }, turned_in: turned,
        sheets_turned_in: function(){ return qa('#app a.task[data-in="1"]').length; }, deadline_box: { shown: '#obsExtAt' }, has_deadline: { shown: '#app .dueline' } },
      names: peopleNames
    };
  };
  /* ---- a volunteer student: not their page ----------------------------------------------------------------- */
  var volunteer = {
    about: 'the Observation tasks page, which is for the trainee teachers on the course, opened by a volunteer student. There is nothing for a student to do on it',
    guide: {
      home: { for: 'Leave this page and go back (go back, go to my page, where is my class).',
        steps: [{ text: 'Press Back, at the top left.', aim: '#back', done: { click: '#back' } }], end: 'You left the teachers\' page.' }
    },
    facts: [
      'This page is for the trainee teachers. It holds the sheets they write on when they watch a lesson.',
      'There is nothing for a student to do on this page. Press Back, at the top left.',
      'Your class and your times are on your own student page, not here.'
    ],
    tips: [], screen: { on_the_list: onList, on_a_sheet: onSheet }
  };
  return { trainee: trainee, tutor: staff(true), assessor: staff(false), volunteer: volunteer };
});
