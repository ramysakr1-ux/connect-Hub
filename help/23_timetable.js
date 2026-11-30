/* Help on the timetable (23_timetable.html), 30 Nov 2026.
 * A week at a time: the days, each day's sessions as tiles, colored by their kind. Trainees and the assessor read the
 * published timetable and open a session to see what to prepare. A tutor edits a draft (Click a session to change it)
 * and the course goes on seeing the published one until Publish changes. Every label here is the page's own; the
 * tutor's steps follow the page's own How it works. */
HubHelpGuides.add('23_timetable', function(h){
  var q = h.q, qa = h.qa, seen = h.seen, firstSeen = h.firstSeen;
  var TILE = '.tgrid.tboard .tile[data-id]';
  var editing = function(){ return document.body.classList.contains('editing'); };
  var drawer = function(){ return firstSeen('.ttpop.drawer'); };
  var form = function(){ return firstSeen('#sesForm'); };
  var menu = function(){ return firstSeen('.ttmenu'); };
  var tileAim = function(){ var a = qa(TILE).filter(seen); return a.filter(function(t){ return !t.classList.contains('k-tp'); })[0] || a[0] || null; };
  var locked = function(){ return !!firstSeen('#ttUnlock'); };
  var unlockedBtn = function(sel){ var b = firstSeen(sel); return b && !b.disabled ? b : null; };

  /* ---- reading: every role ---- */
  var openSession = { for: 'Read the timetable: open a session to see what it is, when, who teaches it, what to prepare and its links (how do I use the timetable, how do I read it, what do I prepare, session details).', avail: function(){ return !editing() && !!tileAim(); },
    steps: [
      { text: 'Find the day on the board, then click a session on it.', aim: tileAim, done: function(){ return !!drawer(); }, skip: function(){ return !!drawer(); } },
      { text: 'Read the panel: the time, who teaches it, and Preparation, which is what to read or bring. Then press the cross at the top right.', aim: '.ttpop.drawer [data-closepop]', done: function(){ return !drawer(); } }
    ], end: 'The panel is closed. Every session opens the same way. The strip of days at the top goes to another week.' };
  var jumpDay = { for: 'Go to another day or week of the course (jump to a day, next week, last week).', avail: function(){ return !!firstSeen('.tv2-seg'); },
    steps: [{ text: { desktop: 'Press the day\'s number in the strip of days at the top. Today is marked.', phone: 'Press the day in the strip of bars at the top, one bar for each day of the course. Today is marked.' }, aim: '.tv2-seg:not(.today)', done: { click: '.tv2-seg' } }],
    end: 'That day\'s week is on the board.' };
  var orient = { for: 'Turn the board round: the days across the page, or down it.', avail: function(){ return !!firstSeen('#tOrient'); },
    steps: [{ text: function(){ var b = q('#tOrient'); return 'Press ' + (b ? b.textContent.trim() : 'Days across') + ', above the board.'; }, aim: '#tOrient', done: { click: '#tOrient' } }],
    end: 'The board is turned. This browser remembers it.' };
  var printWeek = { for: 'Print the timetable, a week to a page, or save it as a PDF.', avail: function(){ return !!firstSeen('#ttPrint'); },
    steps: [{ text: 'Press Print week, at the top right beside Timetable.', aim: '#ttPrint', done: { click: '#ttPrint' } }],
    end: 'In the print window, choose Save as PDF as the printer to keep a file.' };
  var groupView = { for: 'See the other group\'s teaching practice on the board.', avail: function(){ return !!firstSeen('[data-gview]:not(.on)'); },
    steps: [{ text: 'Press the other group, above the board.', aim: '[data-gview]:not(.on)', done: { click: '[data-gview]' } }],
    end: 'The board shows that group\'s teaching practice.' };
  var seenUpdate = { for: 'Clear the Timetable updated note.', avail: function(){ return !!firstSeen('#ttSeen'); },
    steps: [{ text: 'Press Got it, under the list of what changed.', aim: '#ttSeen', done: { click: '#ttSeen' } }], end: 'The note is gone until the next update.' };
  var book = { for: 'Book a place in a tutorial or a consultation.', avail: function(){ return !editing() && !!firstSeen('.tgrid .tile.bookable'); },
    steps: [
      { text: 'Click the tutorial on the board.', aim: '.tgrid .tile.bookable', done: function(){ return !!drawer(); }, skip: function(){ return !!drawer(); } },
      { text: 'Press Book the next place, at the bottom of the panel.', aim: '#bkGo', done: { click: '#bkGo' }, skip: function(){ return !firstSeen('#bkGo'); } }
    ], end: function(){ var m = firstSeen('#bkMsg'); var t = m ? m.textContent || '' : ''; return /Booked/.test(t) ? t : firstSeen('#bkFree') ? 'You have a place on this one already. Cancel my place, in the panel, gives it up.' : !firstSeen('#bkGo') && drawer() ? 'This one cannot be booked here. The panel says why.' : 'The panel says whether a place was booked.'; } };

  /* ---- the tutor ---- */
  var editSession = { for: 'Change one session: its title, day, times, tutor, group, what trainees prepare, or its links (edit a session).', avail: function(){ return editing() && !!tileAim(); },
    steps: [
      { text: 'Click the session on the board.', aim: tileAim, done: function(){ return !!form(); }, skip: function(){ return !!form(); } },
      { text: 'Make the change in the panel. Preparation, lit up, is what trainees read or bring. The title, the date, the times and the tutor are above it.', aim: '#sesForm textarea[name="d"]', done: { edited: '#sesForm' }, settle: true },
      { text: 'Press Save draft, at the bottom of the panel.', aim: '#tOk', done: function(){ return !form(); } }
    ], end: function(){ return firstSeen('#tErr') && (q('#tErr').textContent || '') ? 'Not saved: the line above the buttons says why.' : 'Saved as a draft. The course sees it once you publish.'; } };
  var addSession = { for: 'Add a session to the timetable (how do I add a session, a new session, your own input session).', avail: function(){ return editing() && !!firstSeen('#addSes'); },
    steps: [
      { text: 'Press + Session, above the board.', aim: '#addSes', done: function(){ return !!form(); }, skip: function(){ return !!form(); } },
      { text: 'Write its title under Session title.', aim: '#sesForm input[name="t"]', done: { typed: '#sesForm input[name="t"]', min: 3 }, settle: true, skip: function(){ var t = q('#sesForm input[name="t"]'); return !t || t.readOnly; } },
      { text: 'Check the date and the times, then press Save draft, at the bottom of the panel.', aim: '#tOk', done: function(){ return !form(); } }
    ], end: 'It is on the board as a draft. Drag it to move it.' };
  var publishWalk = { for: 'Publish the timetable, or the changes, so the course sees them (show it to the trainees, send it out).', avail: function(){ return !!firstSeen('#pubBtn, #setBtn, #ttPublish, #pbGo'); },
    steps: [
      { text: function(){ return firstSeen('#pubBtn') ? 'Press Publish changes, above the board.' : firstSeen('#setBtn') ? 'Press Publish, above the board.' : 'Press Publish to the course, in the Draft bar above the board.'; },
        aim: function(){ return firstSeen('#pubBtn') || firstSeen('#setBtn') || firstSeen('#ttPublish'); },
        done: { any: [{ shown: '#pbGo' }, { click: '#ttPublish' }] }, skip: { shown: '#pbGo' } },
      { text: function(){ var b = q('#pbGo'), t = b ? b.textContent.trim() : 'Publish changes'; return 'Read the checks in the panel, then press ' + t + ' at the bottom. Every trainee, tutor and the assessor then sees it' + (/changes/.test(t) ? ', and the trainees get a short note of what moved.' : '.'); }, aim: '#pbGo',
        done: { click: '#pbGo' }, skip: function(){ return !firstSeen('#pbGo'); } }
    ], end: function(){ return firstSeen('#pubBtn, #ttPublish, #setBtn') ? 'It is not published yet.' : 'Published. The course sees it now.'; } };
  /* the whole job (30 Nov 2026): change a session, save the draft, publish. The first three steps are edit_session's own. */
  var pubShown = function(){ return !!firstSeen('#pubBtn, #setBtn, #ttPublish'); };
  var changeTimetable = { for: 'Change a timetable that is already on the board, from start to finish: change a session, save the draft, then publish so the course sees it (how do I change the timetable, how do I edit it, take me through changing it).',
    avail: function(){ return editing() && !!tileAim(); },
    steps: editSession.steps.concat([
      { text: function(){ return firstSeen('#pubBtn') ? 'The change is a draft. Press Publish changes, above the board.' : firstSeen('#setBtn') ? 'The change is a draft. Press Publish, above the board.' : 'The change is a draft. Press Publish to the course, in the Draft bar above the board.'; },
        aim: function(){ return firstSeen('#pubBtn') || firstSeen('#setBtn') || firstSeen('#ttPublish'); },
        done: { any: [{ shown: '#pbGo' }, { click: '#ttPublish' }] }, skip: function(){ return !!firstSeen('#pbGo') || !pubShown(); } },
      { text: function(){ var b = q('#pbGo'), t = b ? b.textContent.trim() : 'Publish changes'; return 'Read the checks in the panel, then press ' + t + ' at the bottom. Every trainee, tutor and the assessor then sees the change.'; }, aim: '#pbGo',
        done: { click: '#pbGo' }, skip: function(){ return !firstSeen('#pbGo'); } }
    ]), end: function(){ return firstSeen('#sesForm') ? 'It is not saved: the line above the buttons in the panel says why.' : pubShown() ? 'The change is saved as a draft. The course does not see it yet: Publish changes, above the board, shows it to them.' : 'That is the whole job. The change is saved, and the course sees the timetable as it is now.'; } };
  var guideTutor = {
    change_timetable: changeTimetable, edit_session: editSession, add_session: addSession, publish: publishWalk,
    undo: { for: 'Undo the last change (take it back, put it back as it was).', avail: function(){ return !!unlockedBtn('#ttUndo'); },
      steps: [{ text: 'Press Undo, above the board.', aim: '#ttUndo', done: { click: '#ttUndo' } }], end: 'The last change is taken back. Press Undo again for the one before.' },
    discard: { for: 'Throw away every change the course has not seen, back to the published timetable (discard the draft).', avail: function(){ return !!firstSeen('#ttDiscard'); },
      steps: [
        { text: 'Press Throw them away, beside Publish to the course.', aim: '#ttDiscard', done: function(){ return !!h.dialog(); }, skip: function(){ return !!h.dialog(); } },
        { text: 'Press Discard in the box. The draft goes back to what was last published.', aim: '.confirm-overlay .confirm-action', done: { click: '.confirm-overlay .confirm-action' }, skip: function(){ return !h.dialog(); } }
      ], end: function(){ return firstSeen('#ttDiscard') ? 'The changes are still there.' : 'Thrown away. The board is the published timetable again.'; } },
    see_changes: { for: 'See the changes the course has not seen yet (what is in the draft).', avail: function(){ return !!firstSeen('#ttChanges'); },
      steps: [{ text: function(){ var b = q('#ttChanges'); return 'Press ' + (b ? b.textContent.trim() : 'See the changes') + ', beside Publish to the course.'; }, aim: '#ttChanges', done: { click: '#ttChanges' } }],
      end: function(){ return firstSeen('.tchanges') ? 'The list of changes is under the bar.' : 'The list is folded away.'; } },
    trainee_view: { for: 'See the timetable as the trainees see it, or go back to editing (trainee view, edit timetable, read only).', avail: function(){ return !!firstSeen('#preview') && !locked(); },
      steps: [{ text: function(){ var b = q('#preview'); return 'Press ' + (b ? b.textContent.trim() : 'Trainee view') + ', beside the chip at the top.'; }, aim: '#preview', done: { click: '#preview' } }],
      end: function(){ return editing() ? 'You are editing again. Click a session to change it.' : 'This is what the course sees. Edit timetable, at the top, goes back to editing.'; } },
    pieces: { for: 'Put one of Lite\'s input sessions on the board from the library (Pieces and sessions, the input library).', avail: function(){ return editing() && !!firstSeen('#libBtn, .slib'); },
      steps: [
        { text: 'Press Pieces and sessions, above the board.', aim: '#libBtn', done: { shown: '.slib' }, skip: { shown: '.slib' } },
        { text: 'Click a session under Input sessions, at the left. It goes into the next empty input place. You can also drag it onto a place.', aim: '.slib [data-lib]', done: { click: '[data-lib]' } }
      ], end: 'It is on the board as a draft.' },
    who_teaches: { for: 'Say which tutor teaches which input sessions (Who teaches what).', avail: function(){ return editing() && !!firstSeen('#whoBtn, #whoPanel'); },
      steps: [{ text: 'Press Who teaches what, above the board.', aim: '#whoBtn', done: { shown: '#whoPanel' }, skip: { shown: '#whoPanel' } }],
      end: 'The panel is open above the board. Done closes it.' },
    set_up: { for: 'Make the timetable for a course, or start it again: from a template, a blank board or a sheet of your own, or change the dates only (how do I make the timetable, create it, build it, set it up, import my own).', avail: function(){ return editing() && !!firstSeen('#setupBtn'); },
      steps: [{ text: 'Press Set up the timetable, above the board.', aim: '#setupBtn', done: { click: '#setupBtn' } }],
      end: 'Set up the timetable is open. Choose how to start, set the dates, and press the gold button. The course sees nothing until you publish.' },
    how: { for: 'Read how the timetable works, step by step.', avail: function(){ return !!firstSeen('#howBtn'); },
      steps: [{ text: 'Press How it works, above the board.', aim: '#howBtn', done: function(){ return !!drawer(); } }],
      end: 'How the timetable works is open at the side.' },
    day_note: { for: 'Add a note to one day, a line under its date for everyone (bring your coursebook).', avail: function(){ return editing() && !!firstSeen('[data-menu]'); },
      steps: [
        { text: 'Press the three dots on the day.', aim: '[data-menu]', done: function(){ return !!menu(); }, skip: function(){ return !!menu() || !!firstSeen('#dNote'); } },
        { text: 'Press Add a note to this day.', aim: '.ttmenu [data-note]', done: { shown: '#dNote' }, skip: { shown: '#dNote' } },
        { text: 'Write the note.', aim: '#dNote', done: { typed: '#dNote', min: 3 }, settle: true },
        { text: 'Press Save.', aim: '#dNoteOk', done: { hidden: '#dNote' } }
      ], end: 'The note is under the date, as a draft.' },
    close_day: { for: 'Close a day for a holiday or a snow day, or open it again (cancel a day).', avail: function(){ return editing() && !!firstSeen('[data-menu]'); },
      steps: [
        { text: 'Press the three dots on the day.', aim: '[data-menu]', done: function(){ return !!menu(); }, skip: function(){ return !!menu(); } },
        { text: 'Press Close this day. Everything after it moves along one day, as a draft.', aim: '.ttmenu [data-closeday]', done: { click: '[data-closeday]' } }
      ], end: 'Done, as a draft. Undo takes it back. A closed day says click the date to reopen: clicking its date opens it again.' },
    reopen_day: { for: 'Open a closed day again (undo a holiday).', avail: function(){ return editing() && !!firstSeen('.day.closed [data-close], .dh [data-close][title^="Reopen"]'); },
      steps: [{ text: 'Click the date of the closed day. It says Closed, click the date to reopen.', aim: '.day.closed [data-close], .dh [data-close][title^="Reopen"]', done: { click: '[data-close]' } }],
      end: 'The day is open again, as a draft. Everything after it moves back one day.' },
    delete_session: { for: 'Take a session off the timetable (delete it, remove it).', avail: function(){ return editing() && !!tileAim(); },
      steps: [
        { text: 'Click the session on the board.', aim: tileAim, done: function(){ return !!firstSeen('#tDel'); }, skip: function(){ return !!firstSeen('#tDel'); } },
        { text: 'Press Delete, at the bottom of the panel.', aim: '#tDel', done: function(){ return !!h.dialog(); }, skip: function(){ return !!h.dialog(); } },
        { text: 'Press Delete in the box. It comes off the draft; the course sees it once you publish.', aim: '.confirm-overlay .confirm-action', done: { click: '.confirm-overlay .confirm-action' }, skip: function(){ return !h.dialog(); } }
      ], end: function(){ return firstSeen('#tDel') ? 'It is still there.' : 'It is off the draft. Undo takes it back.'; } },
    unlock: { for: 'Unlock the timetable to change it (type the PIN, the timetable is locked).', avail: locked,
      steps: [{ text: 'Press Type the PIN, in the line that says the timetable is locked.', aim: '#ttUnlock', done: { click: '#ttUnlock' } }],
      end: 'Type the Course admin PIN in the box that opens. Once it is right, this computer can change the timetable, and Course admin too.' },
    open_session: openSession,
    later_earlier: { for: 'Start one day later, or finish it earlier.', avail: function(){ return editing() && !!firstSeen('[data-menu]'); },
      steps: [
        { text: 'Press the three dots on the day.', aim: '[data-menu]', done: function(){ return !!menu(); }, skip: function(){ return !!menu(); } },
        { text: 'Press Start this day later, or Finish this day earlier.', aim: '.ttmenu [data-cut]', done: { exists: '.ttmenu #cutOk' }, skip: { exists: '.ttmenu:not([hidden]) #cutOk' } },
        { text: function(){ var b = q('#cutOk'); return 'Set the time in the box, then press ' + (b ? b.textContent.trim() : 'the button under it') + '. What falls outside the time comes off that day.'; }, aim: '#cutOk', done: function(){ return !menu(); } }
      ], end: 'Done, as a draft. Undo takes it back.' },
    jump_day: jumpDay, orient: orient, print_week: printWeek, group_view: groupView,
    back: { for: 'Go back to the page before.', steps: [{ text: 'Press Back, at the top left.', aim: '#back', done: { click: '#back' } }], end: 'The page before opens. Help is there too.' }
  };
  var tutorFacts = [
    'This page is the course timetable. The order of the work: set it up once with Set up the timetable, change or add sessions, then publish. Until a tutor publishes, the course sees only the last published timetable.',
    function(){ return !editing() ? 'What to do next: this is the read-only view. Edit timetable, at the top, goes back to editing.' : firstSeen('#pubBtn, #ttPublish') ? 'What to do next: there are changes the course has not seen. Publish changes, above the board, shows them.' : firstSeen('#setBtn') ? 'What to do next: the timetable is not published yet. Publish, above the board, shows it to the course.' : 'What to do next: nothing is waiting. Every change is published, and the course sees the timetable as it is on the board. To change something, click a session.'; },
    function(){ return 'Trainees see the timetable once it is published. ' + (firstSeen('#pubBtn, #ttPublish, #setBtn') ? 'There is something they have not seen yet: the Publish button, above the board, shows it to them.' : 'Nothing is waiting to be published now, so the trainees already see the timetable as it is on the board. Trainee view, at the top, shows it their way.'); },
    'Marking, TP points, TP feedback and the roster are not on this page. They open from the tutor dashboard: press Back.',
    'A tutor edits a draft. The chip at the top says Editing, the course sees the published one, and the course sees nothing new until Publish changes.',
    'Publish changes shows only when there is something to publish. It runs the checks first and says who will see it. Trainees get a short note of what moved.',
    'Before the first publish the trainees and the assessor see that the timetable is not ready yet.',
    'Save draft, in a session\'s panel, keeps the change in the draft. Undo, above the board, takes back the last change.',
    'To move a session, drag it to an empty place. Drop it on another session to swap the two.',
    'A session of Lite\'s keeps its title, because the title links it to its session page. Its time, day, tutor and the rest can change.',
    'Materials link, in a session, is the tutor\'s own slides or folder. Trainees see it as Open the materials. Online room link shows as Join.',
    'The tutor runs their own session here, in a Lite input session, keeps Lite\'s session page from the trainees.',
    'The three dots on a day copy its shape to other days, add a note, pin it, start it later, finish it earlier, or close it for a holiday.',
    'A tile\'s color comes from its category, never set by hand. The key under the board names the colors.',
    'Teaching practice shows one group at a time. The group buttons above the board switch it.',
    'Trainee view shows exactly what trainees see. Edit timetable, in the same place, goes back to editing.',
    'Pieces and sessions, and Days across, are on a laptop. On a phone the board reads down the page.',
    'Set up the timetable starts again from a template, a blank board or a sheet, or changes the dates only. The course goes on seeing the published one until you publish.',
    'A course with no timetable yet opens on Set up the timetable, to start one.',
    'The timetable is locked, at the top, means the course has a Course admin PIN and this computer has not typed it. The board is read only until Type the PIN.',
    'While it is locked, any tutor can still add a session\'s materials link, online room link and preparation: click the session and press Save. The course sees those at once.',
    'Clicking a day\'s date, while editing, closes the day. Clicking the date of a closed day opens it again.',
    'Delete, in a session\'s panel, takes it off the draft. Duplicate makes a copy.',
    'If the other tutor changes the timetable while yours is open, Lite adds your change to the newer copy and says so.',
    'Print week prints the timetable a week to a page, and no day is split across a page.'
  ];
  var readerFacts = [
    'This page is the course timetable: what happens each day, and when. There is nothing to fill in or turn in here. Find the day, click a session, and read what to prepare.',
    'There is no next step on this page. It is for reading. Come back when Timetable updated shows at the top: the tutors have moved something.',
    'The timetable shows every day of the course, a week at a time. The strip of numbers at the top jumps to any day; today is marked.',
    'Clicking a session opens what it is, when, who teaches it, what to prepare, and its links: Open the session, Open the materials or Join.',
    'The teaching practice tile says who is teaching that day, by letter. Assignment deadlines are marked on the day they fall.',
    'A tile\'s color is its kind: input, teaching practice, TP feedback, lesson planning and the rest. The key under the board names them.',
    'Timetable updated, at the top, lists what the tutors moved. Got it clears it until the next update.',
    'The times are the course\'s own time zone. Where this computer\'s time is different, a session\'s panel also shows your own time.',
    'Join, on the strip above the board, opens the online room for teaching practice where the course has one. A session with its own room has Join in its panel.',
    'A tutorial or a consultation is booked from its tile: Book the next place. Cancel my place, in the same panel, gives a place up.',
    'Days across turns the board round on a laptop. On a phone the board reads down the page.',
    'Print week prints the timetable a week to a page.',
    'Only the tutors change the sessions. The course sees a change once they publish it.'
  ];
  var tutorTips = [
    { id: 'tt-t-drag', after: 'edit_session', text: 'Drag a session to an empty place to move it, or onto another to swap the two.' },
    { id: 'tt-t-undo', after: 'add_session', text: 'Undo, above the board, takes back the last change, one at a time.' },
    { id: 'tt-t-view', after: 'publish', text: 'Trainee view shows the timetable exactly as the trainees see it.' },
    { id: 'tt-t-dots', when: { shown: '[data-menu]' }, text: 'The three dots on a day copy its shape to every day, or to the same weekday all course.' },
    { id: 'tt-t-key', when: { shown: '.tile[data-id]' }, text: 'Tab reaches every session on the board, and Enter opens it.' }
  ];
  var traineeTips = [
    { id: 'tt-r-open', after: 'open_session', text: 'Preparation, in a session, says what to read or bring before it.' },
    { id: 'tt-r-days', when: { all: [{ shown: '.tv2-seg' }, { not: { phone: true } }] }, text: 'The numbers at the top are the course\'s days. Press one to jump to its week.' },
    { id: 'tt-r-esc', after: 'open_session', text: 'The Escape key closes a session\'s panel too.' }
  ];
  var readerGuide = { open_session: openSession, book_place: book, jump_day: jumpDay, orient: orient, print_week: printWeek, seen_update: seenUpdate,
    back_home: { for: 'Go back (to the page before, or the course home).', avail: function(){ return !!firstSeen('#back'); }, steps: [{ text: 'Press Back, at the top left.', aim: '#back', done: { click: '#back' } }], end: 'The page you came from opens, or your home. Help is there too.' } };
  var assessorGuide = { open_session: openSession, jump_day: jumpDay, orient: orient, print_week: printWeek, group_view: groupView,
    back_pack: { for: 'Go back to the assessor pack.', avail: function(){ return !!firstSeen('#hubAkBack'); }, steps: [{ text: 'Press Back to the assessor pack, at the top left.', aim: '#hubAkBack', done: { click: '#hubAkBack' } }], end: 'The assessor pack opens. Help is there too.' } };
  var screen = {
    editing: editing, published: function(){ return !/not published yet/i.test((q('.smode .chip') || {}).textContent || '') && !firstSeen('#setBtn'); },
    changes_not_published: function(){ return !!firstSeen('#pubBtn, #ttPublish'); }, undo_available: function(){ return !!unlockedBtn('#ttUndo'); },
    sessions_this_week: { count: TILE }, panel_open: function(){ return !!drawer(); }, session_form_open: function(){ return !!form(); },
    not_ready_yet: { text: '#app .empty', has: 'not ready' }, update_note: { shown: '.tupdated' }, groups: { count: '[data-gview]' },
    library_open: { shown: '.slib' }, bookable_sessions: { count: '.tile.bookable' }, locked: { shown: '#ttUnlock' }
  };
  var names = function(){
    var s = {}; try { s = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}; } catch (e) {}
    var out = String(s.tutorNames || '').split(/[,;]/);
    qa('#sesForm select[name="by"] option, #tFilter option, .ttpop .dt1').forEach(function(e){ out.push((e.textContent || '').replace(/^[A-Z]{1,3} · /, '')); });
    return out;
  };
  return {
    tutor: { about: 'the course timetable, where a tutor edits a draft of every day\'s sessions (click a session to change it, add, move, publish) while the course sees the published one',
      guide: guideTutor, facts: tutorFacts, tips: tutorTips, screen: screen, names: names },
    trainee: { about: 'the course timetable, where a trainee reads every day of the course, a week at a time, and opens a session to see what it is and what to prepare',
      guide: readerGuide, facts: readerFacts.concat(['TP points, the lesson plan, assignments and feedback are not on this page. They open from your home: press Back, at the top left.']), tips: traineeTips, screen: screen, names: names },
    assessor: { about: 'the course timetable, read-only on the assessor\'s link: every day of the course, a week at a time, with each session and each group\'s teaching practice',
      guide: assessorGuide, facts: readerFacts.concat(['Teaching practice shows one group at a time. The group buttons above the board switch it.', 'The assessor reads here and changes nothing. The other records of the course open from the assessor pack: Back to the assessor pack, at the top left.']), tips: [traineeTips[1], traineeTips[2]], screen: screen, names: names }
  };
});
