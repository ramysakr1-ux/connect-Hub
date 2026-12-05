/* Help on Getting to know you (31_getting_to_know_you.html), 30 Nov 2026. The course's first meeting with the volunteer
 * students, unassessed. Course admin sets its format: three activities (a trainee is offered three for the level they
 * teach and picks one: Pick this one, Take it back), a Focus on the Learner student interview, or both (two chips,
 * Student interview and Activities). The interview (cleared up 5 Dec 2026): choose a student (a pill; once chosen it
 * is one line with Change), record the chat (Record, Stop recording, Save the recording, or Add a recording from your
 * phone; at ten minutes a part saves itself and the button reads Record part 2; the transcript is made on save; Delete),
 * write the answers under the eight questions, and the grammar and pronunciation problems heard, one per line. The
 * TP group's interviews and the pool are on their own tab. It
 * all saves as it is typed and goes to the trainee's TP group and the tutors. A tutor's link opens the interview pool
 * (?view=pool, the default) or the bank of activities with who picked what (?view=bank, from TP points). The
 * assessor's link reads the same, read only. */
HubHelpGuides.add('31_getting_to_know_you', function(h){
  var q = h.q, qa = h.qa, val = h.val;
  var ivOn = function(){ return !!q('.iv-stus, .iv-chosen'); };
  var who = function(){ var b = q('.iv-chosen b, .iv-stus .stu.sel b'); return b ? (b.textContent || '').trim() : ''; };
  var viewNow = function(){ var c = q('.fmt .chip.on'); return c ? c.dataset.view : ivOn() ? 'interview' : q('.act') ? 'activities' : q('.iv-box') ? 'pool' : 'none'; };
  var bandNow = function(){ var c = q('[data-band].on'); return c ? c.dataset.band : ''; };
  var picked = function(){ return !!q('.act.chosen'); };
  var note = function(re){ return qa('#app > p.note').some(function(p){ return re.test(p.textContent || ''); }); };
  var recState = function(){ return q('#recStop') ? 'recording' : q('#recBusy') ? 'getting it ready' : q('#recSave, #recRefit') ? 'recorded, not saved yet' : q('#recStart') ? 'ready to record' : q('#recBox') ? 'not possible' : 'no student chosen'; };
  var back = { for: 'Leave this page and go back (home, return, exit).', avail: { any: [{ shown: '#back' }, { shown: '#hubAkBack' }] }, steps: [
    { text: function(){ return h.firstSeen('#hubAkBack') ? 'Press Back to the assessor pack, the green button at the top left.' : 'Press Back, at the top left.'; }, aim: '#hubAkBack, #back', done: { click: '#hubAkBack, #back' } }
  ], end: 'Help is on the next page too.' };
  var pill = '.iv-stus .stu.s-yours:not([disabled]), .iv-stus .stu.s-free, .iv-stus .stu.s-join';
  var chooseFirst = { text: 'First tap your student, under Choose your student. A greyed name is taken.', aim: pill,
    done: function(){ return !!who() || !!q('.iv-msg'); }, skip: function(){ return !!who(); } };
  var canChoose = function(){ return ivOn() && !who() && !!q(pill); };
  var noRec = function(){ return who() && !q('#recStart, #recStop, #recSave, #recRefit, #recBusy') ? 'This interview cannot be recorded here. The Record the chat box says why, or recording is switched off on this course.' : null; };
  var switchView = { for: 'Switch between the student interview and the activities.', avail: { exists: '.fmt [data-view]' }, steps: [
    { text: 'Press Student interview or Activities, under the title.', aim: '.fmt [data-view]:not(.on)', snap: viewNow, ok: function(s){ return viewNow() !== s; } }
  ], end: function(){ return viewNow() === 'interview' ? 'The student interview is showing.' : 'The activities are showing.'; } };
  var level = { for: 'Choose the level of the students (beginner and elementary, or pre-intermediate and above).', avail: { exists: '[data-band]' }, steps: [
    { text: 'Press the level, under the title: Beginner and elementary, or Pre-intermediate and above.', aim: '[data-band]:not(.on)', snap: bandNow, ok: function(s){ var b = bandNow(); return !!b && b !== s; } }
  ], end: 'The activities for that level are showing.' };

  /* ---- the trainee: the activities --------------------------------------------------------------------------- */
  var tGuide = {
    pick: { for: 'Pick my getting-to-know-you activity from start to finish (how do I choose an activity, how do I pick one, what do I do here, where do I start, choose one of the three).', avail: { exists: '[data-pick], [data-band]:not(.on)' }, steps: [
      { text: 'Press the level of your students, under the title: Beginner and elementary, or Pre-intermediate and above.', aim: '[data-band]', done: { exists: '[data-pick], .act.chosen' }, skip: { exists: '.act' } },
      { text: 'Read the three, then press Pick this one under the one you want.', aim: '[data-pick]:not([disabled])',
        done: function(){ return picked() || note(/^Not picked|missing/); } }
    ], end: function(){ return picked() ? 'Picked. Your tutor and your group see it on the shelf. You can change it until day one.' : 'It was not picked. The line above the activities says why.'; } },
    take_back: { for: 'Change my pick: take it back and choose another (unpick, swap).', avail: { exists: '[data-unpick]' }, steps: [
      { text: 'Press Take it back, under your pick.', aim: '[data-unpick]', done: function(){ return !picked() || note(/^Not taken back/); } }
    ], end: function(){ return picked() ? 'It is still your pick. The line above the activities says why.' : 'Taken back. Pick again: each of the three has Pick this one.'; } },
    read_steps: { for: 'Read the steps of an activity I did not pick (unfold it).', avail: { exists: '.gk-peek' }, steps: [
      { text: 'Press Read the steps, on another activity.', aim: '.gk-peek', snap: function(){ return qa('.act.gk-open').length; }, ok: function(s){ return qa('.act.gk-open').length !== s; } }
    ], end: 'Its steps are open. Fold it away closes them.' },
    level: level, switch_view: switchView,

    /* ---- the trainee: the interview --------------------------------------------------------------------------- */
    interview: { for: 'Do the student interview from start to finish (how do I interview a student, how does this work, where do I start: choose a student, record the chat, write the answers, note what I heard).',
      avail: function(){ return ivOn() && (!!who() || canChoose()); }, steps: [
      chooseFirst,
      { text: 'Ask the student if you may record. Then press Record, under Record the chat.', aim: '#recStart', done: { any: [{ exists: '#recStop' }, { exists: '#recSave' }, { text: '#recMsg', has: 'microphone' }, { text: '#recMsg', has: 'cannot record' }] }, skip: { not: { exists: '#recStart' } } },
      { text: 'Ask the questions on the page. Press Stop recording when the chat is over.', aim: '#recStop', done: { not: { exists: '#recStop' } }, skip: { not: { exists: '#recStop' } } },
      { text: 'Press Save the recording. It goes to your TP group and your tutors, and its transcript is made by itself.', aim: '#recSave', skip: { not: { exists: '#recSave, #recBusy' } },
        done: function(){ var m = ((q('#recMsg') || {}).textContent || '').trim(); return /^(Saved|Not saved|This recording is)/.test(m) || !!q('#recRefit') || (!q('#recSave') && !q('#recBusy')); } },
      { text: 'Write exactly what the student said in the box under each question, in their own words.', aim: function(){ var a = h.active(); return a && a.matches && a.matches('textarea[data-q]') ? a : q('textarea[data-q]'); }, done: { typed: 'textarea[data-q]', min: 6 }, settle: true,
        skip: { not: { exists: 'textarea[data-q]' } } },
      { text: 'Under What you heard, write one mistake in the Grammar box or the Pronunciation box, in the student\'s own words. Press Enter for the next line.', aim: function(){ var a = h.active(); return a && a.matches && a.matches('textarea.hv') ? a : q('#hvG'); },
        done: { typed: 'textarea.hv', min: 6 }, settle: true, skip: { not: { exists: 'textarea.hv' } } }
    ], end: 'That is the interview. It all saves by itself and goes to your TP group and your tutors. There is nothing to submit.' },
    choose_student: { for: 'Choose a student to interview (pick a volunteer student, claim one).', avail: { exists: '.iv-stus .stu:not([disabled]):not(.s-yours), #ivChange' }, steps: [
      { text: 'Press Change, beside your student.', aim: '#ivChange', done: { exists: '.iv-stus' }, skip: { exists: '.iv-stus' } },
      { text: 'Tap a student under Choose your student. A greyed name is taken.', aim: '.iv-stus .stu.s-free, .iv-stus .stu.s-join', snap: who, ok: function(s){ var w = who(); return (!!w && w !== s) || !!q('.iv-msg'); } }
    ], end: function(){ return q('.iv-msg') ? 'That did not go. The line under Choose your student says why.' : 'They are yours now: nobody else can choose them.'; } },
    let_go: { for: 'Let go of my student, to choose another (give them back, change student).', avail: { exists: '#ivLetGo' }, steps: [
      { text: 'Press Let go, under the students.', aim: '#ivLetGo', done: function(){ return !q('#ivLetGo') || !!q('.iv-msg'); } }
    ], end: function(){ return q('#ivLetGo') ? 'They are still yours. The line under Choose your student says why.' : 'Let go. Tap another free student.'; } },
    record: { for: 'Record the interview with the student (record the chat, audio).', avail: function(){ return !!q('#recStart, #recStop, #recSave') || canChoose(); }, steps: [
      chooseFirst,
      { abort: noRec, text: 'Ask the student if you may record. Then press Record, under Record the chat.', aim: '#recStart', done: { any: [{ exists: '#recStop' }, { exists: '#recSave' }, { text: '#recMsg', has: 'microphone' }, { text: '#recMsg', has: 'cannot record' }] }, skip: { exists: '#recStop, #recSave, #recRefit' } },
      { text: 'Press Stop recording when the chat is over. At ten minutes the part saves itself, and Record part 2 goes on.', aim: '#recStop', done: { not: { exists: '#recStop' } }, skip: { not: { exists: '#recStop' } } },
      { text: 'Press Save the recording. It goes to your TP group and your tutors. Discard throws it away.', aim: '#recSave', skip: { not: { exists: '#recSave, #recBusy' } },
        done: function(){ var m = ((q('#recMsg') || {}).textContent || '').trim(); return /^(Saved|Not saved|This recording is)/.test(m) || !!q('#recRefit') || (!q('#recSave') && !q('#recBusy')); } }
    ], end: function(){ var m = ((q('#recMsg') || {}).textContent || '').trim(); return /^Saved/.test(m) ? m : m ? m : 'Nothing was recorded.'; } },
    add_file: { for: 'Add a recording made on a phone, from a file (upload the audio, Voice Memos, how do I get it off my iPhone).', avail: function(){ return !!q('#recPick') || canChoose(); }, steps: [
      chooseFirst,
      { abort: noRec, text: 'Press Add a recording from your phone, at the bottom of Record the chat, and choose the file. On an iPhone, in Voice Memos: Share, then Save to Files, first.', aim: '#recPick', done: { click: '#recPick' } }
    ], end: 'Once it is ready, press Save. A recording longer than ten minutes comes in parts, and they save together.' },
    transcript: { for: 'Make a transcript of a recording again, or one that did not come (write it out, turn it into text).', avail: { exists: '[data-tx]:not([disabled])' }, steps: [
      { text: function(){ var b = q('[data-tx]:not([disabled])'); return 'Press ' + (b ? (b.textContent || '').trim() : 'Make a transcript') + ', under the recording. Keep the page open; a long chat takes a few minutes.'; }, aim: '[data-tx]:not([disabled])', done: { click: '[data-tx]' } }
    ], end: 'The line under the recording says how it is going. When it is ready, open Transcript and correct it against the recording.' },
    delete_recording: { for: 'Delete a recording (remove it, throw it away).', avail: { exists: '[data-delrec]' }, steps: [
      { text: 'Press Delete, beside the recording.', aim: '[data-delrec]', done: { shown: '.confirm-overlay' } },
      { text: 'The box asks first: the recording and its transcript are removed for good. Press Delete to remove it, or Cancel to keep it.', aim: '.confirm-overlay .confirm-action', done: { hidden: '.confirm-overlay' }, skip: { not: { shown: '.confirm-overlay' } } }
    ], end: function(){ return /Deleted/.test((q('#recMsg') || {}).textContent || '') ? 'It is deleted.' : 'Nothing was deleted.'; } },
    answers: { for: 'Write down what the student said, under the interview questions (the answers).', avail: function(){ return !!q('textarea[data-q]') || canChoose(); }, steps: [
      chooseFirst,
      { text: 'Click the box under a question.', aim: 'textarea[data-q]', done: { focus: 'textarea[data-q]' }, skip: { focus: 'textarea[data-q]' } },
      { text: 'Write what they said, in their own words.', aim: function(){ var a = h.active(); return a && a.matches && a.matches('textarea[data-q]') ? a : q('textarea[data-q]'); }, done: { typed: 'textarea[data-q]', min: 6 }, settle: true }
    ], end: 'It saves by itself. Saved shows beside the heading.' },
    heard: { for: 'Note the grammar or pronunciation problems I heard (mistakes, errors, What you heard).', avail: function(){ return !!q('#hvG') || canChoose(); }, steps: [
      chooseFirst,
      { text: 'Click the Grammar box, or the Pronunciation box, under What you heard.', aim: '#hvG', done: { focus: 'textarea.hv' }, skip: { focus: 'textarea.hv' } },
      { text: 'Write one mistake, in the student\'s own words. Press Enter for the next one.', aim: function(){ var a = h.active(); return a && a.matches && a.matches('textarea.hv') ? a : q('#hvG'); }, done: { typed: 'textarea.hv', min: 6 }, settle: true }
    ], end: 'It saves by itself and goes to your TP group\'s pool.' },
    another: { for: 'Interview another student, or switch to my other student (next student, a second interview).', avail: { exists: '#ivAnother, #ivChange' }, steps: [
      { text: function(){ return q('#ivAnother') ? 'Press Interview another student, at the end of the page.' : 'Press Change, beside your student.'; }, aim: '#ivAnother, #ivChange', done: { exists: '.iv-stus' }, skip: { exists: '.iv-stus' } },
      { text: 'Tap the student. One of yours opens that interview again.', aim: pill, snap: who, ok: function(s){ var w = who(); return (!!w && w !== s) || !!q('.iv-msg'); } }
    ], end: 'That interview is open.' },
    group_tab: { for: 'See my TP group\'s interviews and the pool (what the others heard, their answers, recordings and transcripts).', avail: { exists: '[data-ivtab="group"]' }, steps: [
      { text: 'Press Your TP group\'s interviews, under the title.', aim: '[data-ivtab="group"]', done: { shown: '.iv-panel[data-panel="group"]' }, skip: { shown: '.iv-panel[data-panel="group"]' } }
    ], end: 'Your group\'s interviews are showing, with the pool under them. Your interview brings yours back.' },
    back: back
  };
  var tFacts = [
    function(){ return viewNow() === 'interview' ? 'What to do here, in order: tap your student, record the chat if the page offers it, write what they said under the questions, then note the mistakes you heard. It all saves by itself.'
      : picked() ? 'You have done what this page asks: your activity is picked. Its steps are on the page, to read before you meet your students.'
      : 'What to do here: choose the level of your students if the page asks, read the three activities, and press Pick this one under the one you want. That is the whole job.'; },
    'There is nothing to submit or hand in on this page. A pick is saved when Pick this one is pressed, and the interview saves as it is typed.',
    function(){ var v = viewNow(); return v === 'interview' ? 'This course runs its getting to know you as a student interview, for Focus on the Learner.' : 'Getting to know you is one short activity with your students, after the demonstration lesson. It is unassessed, with no tutor in the room.'; },
    function(){ return q('.fmt') ? 'This course has both: Student interview and Activities, under the title, switch between them.' : ''; },
    'The activities: you are offered three for the level you teach. Read them and pick one. That is all you need to do before day one.',
    function(){ return picked() ? 'You have picked. Your tutor and your group see it on the shelf. Take it back, under your pick, to choose again.' : q('[data-pick]') ? 'You have not picked yet. You can change your pick until day one.' : ''; },
    'Your three are your own: two trainees in a group rarely get the same three.',
    function(){ return !ivOn() && !q('.fmt') ? 'This course runs getting to know you as activities, so there is no student interview on this page.' : ''; },
    'The student interview has four numbered steps: choose your student, record the chat, the questions, and what you heard. On a course with recording switched off there are three.',
    'Each student is a pill. Yours says Yours, a greyed one is Taken, and a plain one is free. One student each to begin with; when every student is taken, two of you can share one. Once you have chosen, your student is one line with Change beside it.',
    'Once an interview is started, the student stays yours. Interview another student, at the end of the page, takes you back to the students for the next one.',
    'Before you start: ask each question in your own simple words, write the student\'s exact words as far as you can, and if you hear a mistake, finish the question first and add it under What you heard afterward.',
    'The students are the ones on the register. If yours is not there, ask your tutor to add them.',
    'Your answers, recordings and transcripts are shared with your TP group and your tutors: Part A of Focus on the Learner is about the whole group.',
    'What you write saves by itself as you type. Saved shows beside the heading.',
    'A recording runs in parts of ten minutes. At ten minutes the part saves itself and the button reads Record part 2: press it to go on. A recording you stop yourself is not kept until Save the recording is pressed.',
    'While a recording is saving or its transcript is being made, keep the page open. The browser asks before you leave.',
    'A recording made on a phone can be added with Add a recording from your phone. On an iPhone, in Voice Memos: Share, then Save to Files. One longer than ten minutes comes in parts, up to thirty minutes.',
    'The transcript is made by itself when a recording is saved, in a minute or a few. It is a computer\'s first try and may tidy mistakes: open Transcript, listen, and correct it so it says exactly what the student said.',
    'What you heard: one mistake per line, in the student\'s own words. Those notes are evidence for your Focus on the Learner assignment.',
    'Your TP group\'s interviews, the second tab under the title, has the others\' interviews and the pool: what everyone in your TP group heard. Each group sees only its own.',
    'Back, at the top left, goes to your home page.'
  ];
  var tTips = [
    { id: 'gk-t-exact', when: { exists: 'textarea.hv' }, text: 'Write the student\'s exact words: a real sentence is evidence, a summary is not.' },
    { id: 'gk-t-phone', when: { exists: '#recPick' }, text: 'A phone on the table between you records well. Add a recording from your phone brings it in afterward.' },
    { id: 'gk-t-ipa', when: { exists: '#hvP' }, text: 'In the Pronunciation box, type / and carry on typing: Lite offers the phonemic symbols as you go.' },
    { id: 'gk-t-change', after: 'pick', text: 'You can take your pick back and choose another until day one.' },
    { id: 'gk-t-enter', after: 'heard', text: 'Enter starts the next line, so each mistake stays on its own.' }
  ];

  /* ---- staff ------------------------------------------------------------------------------------------------- */
  var staffGuide = {
    level: level, switch_view: switchView,
    who_picked: { for: 'See which activity each trainee picked (who picked what).', avail: { exists: 'details.iv-box > summary' }, steps: [
      { text: 'Press Who picked what, above the activities.', aim: 'details.iv-box > summary', done: { open: 'details.iv-box' }, skip: { open: 'details.iv-box' } }
    ], end: 'Each trainee is listed with their pick, by group.' },
    listen: { for: 'Listen to a recording in the pool or in the interviews.', avail: { exists: '[data-play]' }, steps: [
      { text: 'Press Listen, beside the recording.', aim: '[data-play]', done: { click: '[data-play]' } }
    ], end: 'It plays under the button.' },
    back: back
  };
  var staffFacts = function(role){ return [
    'For ' + (role === 'assessor' ? 'the assessor' : 'a tutor') + ' this page is to read. Getting to know you is unassessed: there is nothing to mark, release or fill in here.',
    'There is no next step on this page for ' + (role === 'assessor' ? 'the assessor' : 'a tutor') + ': it is only read. What to do next, and where to go next: press ' + (role === 'assessor' ? 'Back to the assessor pack' : 'Back') + ', at the top left, when you have read it.',
    function(){ var v = viewNow(); return v === 'pool' ? 'This is the interview pool: what the trainees heard in their student interviews, by TP group, with who heard it.' : v === 'interview' ? 'This is the student interview as the tutors see it: who interviewed whom, the pool, and the eight questions.' : 'This is the bank of getting-to-know-you activities, for the trainees\' first meeting with the students.'; },
    'Each TP group sees only its own pool. The tutors see them all.',
    'One trainee\'s own interview is not on this page. It is in that trainee\'s portfolio, with its recordings and transcripts.',
    'The format is set on Course admin, in Getting to know the students: An activity, An interview, or Either: the trainee chooses.',
    'With the activities, each trainee is offered three for the level they teach and picks one. The pick lands on their portfolio and on the shelf.',
    'Who picked what, above the activities, lists each trainee\'s pick by group. Trainees never see it.',
    'The level buttons show the activities for each level: Beginner and elementary, or Pre-intermediate and above.',
    'The bank of activities opens from TP points. This page opened on its own shows the interview pool.',
    function(){ return q('.act') ? '' : 'Who picked which activity is on the bank of activities, in Who picked what. It opens from TP points.'; },
    function(){ return q('[data-play]') ? 'To listen to an interview, press Listen, beside its recording in the pool or in the interviews. It plays under the button.' : 'To listen to an interview, press Listen, beside its recording. No recording is on this page yet, so there is nothing to play today.'; },
    role === 'assessor' ? 'Nothing on this page can be changed by the assessor.' : 'The trainees pick and interview on their own links. A tutor reads here and changes nothing.',
    role === 'assessor' ? 'Back to the assessor pack, the green button at the top left, goes to the assessor\'s pack.' : /view=bank/.test(location.search) ? 'Back, at the top left, goes to TP points.' : 'Back, at the top left, goes to the tutor dashboard.'
  ]; };
  var staffTips = function(p){ return [
    { id: p + '-bank', when: { exists: '.act' }, text: 'Who picked what, folded above the activities, is the quick check before the first afternoon.' },
    { id: p + '-pool', when: { exists: '.iv-box' }, text: 'The pool is grouped by TP group, so each group\'s evidence for Part A is in one place.' },
    { id: p + '-port', text: 'Each trainee\'s own interview, with recordings and transcripts, is in their portfolio.' }
  ]; };
  var screen = { view: viewNow, level: bandNow, picked: picked, activities_shown: { count: '.act' }, student_chosen: function(){ return !!who(); },
    students_free: { count: '.iv-stus .stu.s-free' }, recording: recState, recordings_saved: { count: '.iv-rec' }, interviews_so_far: { count: '.iv-stus .stu.s-yours' }, tab: function(){ var t = q('[data-ivtab][aria-selected="true"]'); return t ? t.dataset.ivtab : ''; }, pool_items: function(){ var n = q('#ivPoolN'); return n ? +(n.textContent || 0) : 0; } };
  var names = function(){ return [who()].concat(qa('.iv-stus .stu b, .iv-chosen b, #ivLetGo, .iv-tutor td, details.iv-box span').map(function(e){ return (e.textContent || '').replace(/^(Switch to|Let go of)\s+/, ''); })); };
  return {
    trainee: { about: 'the "Getting to know you" page: the trainee picks one short activity for their first meeting with the students, or interviews a student for Focus on the Learner, recording the chat and writing what they heard', guide: tGuide, facts: tFacts, tips: tTips, screen: screen, names: names },
    tutor: { about: 'the tutors\' side of "Getting to know you": the interview pool from the trainees\' student interviews, or the bank of activities with who picked what', guide: staffGuide, facts: staffFacts('tutor'), tips: staffTips('gk-tu'), screen: screen, names: names },
    assessor: { about: 'the "Getting to know you" page as the tutors see it: the interview pool from the trainees\' student interviews, or the bank of activities', guide: staffGuide, facts: staffFacts('assessor'), tips: staffTips('gk-a'), screen: screen, names: names }
  };
});
