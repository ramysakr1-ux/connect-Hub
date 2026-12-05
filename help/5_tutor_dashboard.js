/* Help on the tutor's home (5_tutor_dashboard.html), 30 Nov 2026. The day's card, the noticeboard, what is shared
 * with the students, the three cards (Teaching practice, Assignments, Trainees) that switch the list under them, and
 * the doors along the top. Every label and place here is checked against the page's script, hub-shelf.js and
 * hub-shared.js. Tutors only: a trainee, an assessor or a volunteer is refused this room. */
HubHelpGuides.add('5_tutor_dashboard', function(h){
  var q = h.q, qa = h.qa, seen = h.seen, firstSeen = h.firstSeen, dialog = h.dialog;
  var num = function(tab){ var e = q('.qcard[data-tab="' + tab + '"] .n'); return e ? parseInt(e.textContent, 10) || 0 : 0; };
  var onTab = function(tab){ return !!q('.qcard[data-tab="' + tab + '"].on'); };
  var tabNow = function(){ var c = q('.qcard.on'); return c ? c.getAttribute('data-tab') : ''; };
  var cardsShown = function(){ return !!firstSeen('#queue .qcard[data-tab]'); };   /* not the setup screen's three blurred ghost cards */
  var hasName = function(){ try { return !!(localStorage.getItem('chub:tutorName') || '').trim(); } catch (e) { return false; } };
  var menuOpen = function(id){ var l = q('#' + id + ' .menu-list'); return !!(l && !l.hidden); };
  var composing = function(){ return !!firstSeen('#streamText'); };
  var confirming = function(){ return !!firstSeen('#streamConfirm'); };
  var shelfNote = function(){ return ((q('#shelf .shead .new') || {}).textContent || '').trim(); };
  var shelfForm = function(mode){ return !!firstSeen('#shelf .shelf-form' + (mode ? '[data-mode="' + mode + '"]' : '')); };
  /* the last press on the box's own Delete (or Stop sharing), so a walk can tell a press from a Cancel */
  var lastConfirm = 0, lastSet = {};
  document.addEventListener('click', function(e){ try { if (!e.target.closest) return; if (e.target.closest('.confirm-overlay .confirm-action')) lastConfirm = Date.now();
    ['[data-downset]', '[data-save]'].forEach(function(s){ if (e.target.closest(s)) lastSet[s] = Date.now(); }); } catch (x) {} }, true);
  var pressed = function(s){ return Date.now() - (lastSet[s] || 0) < 8000; };
  var boardNote = function(){ return ((q('#stream .shead .new') || {}).textContent || '').trim(); };
  var folded = function(){ return !!firstSeen('#shelf [data-fold]') && !q('#shelf .shelf-group'); };
  var canShare = function(){ return !!firstSeen('#shelf .shelf-add') || folded(); };
  var unfold = { text: 'Press Show, at the right of Shared with the students.', aim: '#shelf [data-fold]', done: { shown: '#shelf .shelf-add' }, skip: { shown: '#shelf .shelf-add' } };
  var writeBtn = function(){ return qa('#rows .trc-tp .rowbtn').filter(function(b){ return seen(b) && /^Write feedback$/.test((b.textContent || '').trim()); })[0] || null; };
  var oneGroupOn = function(){ return !!q('.focusbar [data-focus=""][aria-pressed="false"]'); };
  var confirmed = function(){ return !dialog() && Date.now() - lastConfirm < 8000; };
  var card = function(tab, desktop, phone){
    return { text: { desktop: desktop, phone: phone }, aim: '.qcard[data-tab="' + tab + '"]', done: function(){ return onTab(tab); }, skip: function(){ return onTab(tab); } };
  };
  var menuStep = function(id, desktop, phone){
    return { text: { desktop: desktop, phone: phone }, aim: '#' + id + ' > button', done: function(){ return menuOpen(id); }, skip: function(){ return menuOpen(id); } };
  };
  var go = function(id, href, label){ return { text: 'Press ' + label + ', in the list that opened.', aim: '#' + id + ' .menu-list a[href="' + href + '"]', done: { click: '#' + id + ' .menu-list a[href="' + href + '"]' } }; };
  var tpMenu = menuStep('tpMenu', 'Press Teaching practice, in the row of doors at the top. It says More.', 'Press Teaching practice, in the box of doors at the top, bottom left. It says More.');
  var courseMenu = menuStep('courseMenu', 'Press Course, at the right end of the row of doors at the top. It says More.', 'Press Course, in the box of doors at the top, bottom right. It says More.');
  var tpCard = card('tp', 'Press Teaching practice, the first of the three cards under the noticeboard.', 'Press Teaching practice, the first of the three cards under the noticeboard.');
  var asgCard = card('assignments', 'Press Assignments, the middle card under the noticeboard.', 'Press Assignments, the second card under the noticeboard.');
  var trCard = card('trainees', 'Press Trainees, the third card under the noticeboard.', 'Press Trainees, the third card under the noticeboard.');
  var rowText = function(label){ return { desktop: 'Press ' + label + ', at the right end of the trainee\'s row.', phone: 'Press ' + label + ', beside the trainee\'s name.' }; };
  /* on the Trainees tab a phone puts the two doors under the row's statuses */
  var trRowText = function(label){ return { desktop: 'Press ' + label + ', at the right end of the trainee\'s row.', phone: 'Press ' + label + ', under the trainee\'s statuses.' }; };
  var OPENROW = '#rows .asec.open > button.ahead + .abody .rowbtn';   /* a section opened by its name; the A5 section is always open and has no name to press */
  var closedAsg = function(){ var all = qa('.ahead[data-asg]'); var busy = all.filter(function(b){ return !b.closest('.asec.open') && /waiting|marked|closed|back with/.test((q('.bits', b) || {}).textContent || ''); }); return busy[0] || all.filter(function(b){ return !b.closest('.asec.open'); })[0] || all[0]; };
  var waitingNow = function(){ return num('tp') > 0 || num('assignments') > 0 || !!firstSeen('#dv6Btn[href="#queue"]') || !!firstSeen('#rows .rowbtn.go'); };
  var guide = {
    write_feedback: { for: 'Write TP feedback for a trainee whose lesson is ready (how do I give feedback on a lesson, start the feedback form, write up a TP I observed, grade a lesson).', avail: function(){ return cardsShown() && (num('tp') > 0 || !!writeBtn()); }, steps: [
      tpCard,
      /* Show may be on another group, which hides the rows that are ready */
      { text: 'Press All groups, beside Show, above the list.', aim: '.focusbar [data-focus=""]', done: { click: '.focusbar [data-focus=""]' },
        skip: function(){ return !!writeBtn() || !oneGroupOn(); } },
      { text: rowText('Write feedback'), aim: function(){ return writeBtn() || firstSeen('#rows .trc-tp .rowbtn.go'); }, done: { click: '#rows .trc-tp a[href^="3_tutor_feedback"]' },
        abort: function(){ return onTab('tp') && !writeBtn() && !oneGroupOn() ? 'No lesson on the list is ready for feedback yet. Ready to write shows once the trainee turns in the self-evaluation.' : null; } }
    ], end: 'The feedback form is open. Help is on that page too.' },
    open_tp: { for: 'Open a trainee\'s TP: their plan, self-evaluation and the feedback already returned (view feedback, read their self-evaluation; reopen or change returned feedback, edit it again; give a trainee their lesson plan back, unlock their plan).', avail: cardsShown, steps: [
      tpCard,
      { text: { desktop: 'Press the button at the right end of the trainee\'s row. It says Write feedback, Read it, View feedback or Open.', phone: 'Press the button beside the trainee\'s name. It says Write feedback, Read it, View feedback or Open.' },
        aim: '#rows .trc-tp .rowbtn', done: { click: '#rows .trc-tp .rowbtn' } }
    ], end: 'Their TP is open. Help is on that page too.' },
    assignment: { for: 'Mark a written assignment, return it, or open one (how do I mark an assignment, where do I mark, work the trainees submitted; FOL, LRT, LSRT, LFC; open the marking page; return it unmarked, send it back without a mark; take back a returned one to change the marks).', avail: cardsShown, steps: [
      asgCard,
      { text: 'Press the name of the assignment, for example FOL, to open its list.', aim: closedAsg,
        done: { shown: OPENROW }, skip: { shown: OPENROW },
        abort: function(){ return onTab('assignments') && !q('#rows .ahead[data-asg]') && !firstSeen('#rows .asec.open .rowbtn') ? 'No assignments are switched on for the trainees yet. Course admin switches them on.' : null; } },
      { text: rowText('Mark, Return or Open'), aim: function(){ return firstSeen(OPENROW.replace('.rowbtn', '.rowbtn.go')) || firstSeen(OPENROW) || firstSeen('#rows .asec.open .rowbtn'); }, done: { click: '#rows .asec.open .rowbtn' } }
    ], end: 'The assignment is open. Help is on that page too.' },
    celta5: { for: 'Open a trainee\'s CELTA 5 (the booklet, stage 1, 2 or 3 tutorial).', avail: cardsShown, steps: [
      trCard,
      { text: trRowText('CELTA 5'), aim: '#rows .trc-t a[href^="20_celta5"]', done: { click: '#rows a[href^="20_celta5"]' } }
    ], end: 'Their CELTA 5 is open. Help is on that page too.' },
    portfolio: { for: 'Open a trainee\'s portfolio (everything they have done, as the assessor sees it).', avail: cardsShown, steps: [
      trCard,
      { text: trRowText('Portfolio'), aim: '#rows .trc-t a[href^="12_assessor_pack"]', done: { click: '#rows a[href^="12_assessor_pack"]' } }
    ], end: 'Their portfolio is open. Help is on that page too.' },
    one_group: { for: 'Show only one TP group in the list (filter by group, my group, all groups).', avail: { shown: '.focusbar' }, steps: [
      { text: 'Press the group you want, beside Show, above the list. All groups brings everyone back.', aim: '.focusbar [data-focus][aria-pressed="false"]', done: { click: '[data-focus]' } }
    ], end: 'The list shows that group. The numbers on the cards stay the whole course\'s. This browser remembers it.' },
    their_tp_points: { for: 'See a group\'s TP points as the trainees read them, with the pages and the audio.', avail: { shown: '.gdoor' }, steps: [
      tpCard,
      { text: 'Press Their TP points, at the right of the group\'s name. It opens in a new tab.', aim: '.gdoor', done: { click: '.gdoor' } }
    ], end: 'The TP points open in a new tab, as that group\'s first trainee reads them. See it as, at the top, moves to the next trainee.' },
    announce: { for: 'Send a message to all the trainees, or to one TP group: make an announcement on the course noticeboard (post a notice, tell the trainees something, message everyone).', avail: { shown: '#stream' }, steps: [
      { text: 'Press Make an announcement, at the top right of Course noticeboard.', aim: '#pinOpen', done: composing, skip: composing },
      /* Pin it does nothing but ask for the name while this browser has none */
      { text: 'First type or choose your name in the box at the top right. It signs the announcement.', aim: '#tutorName', done: hasName, skip: hasName, settle: true },
      { text: 'Write the announcement in the box.', aim: '#streamText', done: { typed: '#streamText', min: 8 }, settle: true, skip: confirming },
      { text: 'Under the box, choose who it goes to: The whole course, or one group. If it is right already, press Pin it.', aim: '#streamTo', done: { any: [{ edited: '#streamTo' }, { shown: '#streamConfirm' }] }, settle: true, skip: confirming },
      { text: 'Press Pin it, under the box.', aim: '#streamPost', done: confirming, skip: confirming },
      { text: function(){ var b = q('#streamConfirm'), w = b ? (b.textContent || '').trim() : ''; return /Schedule/.test(w)
          ? 'Read who it goes to in the box. Press Schedule it: the trainees see it from the time you set. Cancel goes back to the words.'
          : 'Read who it goes to in the box. Press Post anyway to post it: the trainees see it on their home at once. Cancel goes back to the words.'; }, aim: '#streamConfirm',
        done: { all: [{ hidden: '#streamConfirm' }, { hidden: '#streamText' }] },
        abort: function(){ return !confirming() && composing() ? 'It is not posted. The words are still in the box.' : null; } }
    ], end: function(){ var n = boardNote(); return /Could not post|slow/.test(n) ? 'It may not be posted. The line at the top of the board says why.' : firstSeen('#stream .heldline') && /Scheduling/.test(n) ? 'It is on its way. It waits under Held back until its time.' : 'It is on the board. The trainees see it on their home.'; } },
    delete_post: { for: 'Delete a notice from the course noticeboard (take a post down).', avail: { shown: '#stream [data-rm]' }, steps: [
      { text: 'Press Delete, at the right of the notice.', aim: '#stream [data-rm]', done: function(){ return !!dialog(); }, skip: function(){ return !!dialog(); } },
      { text: 'Press Delete in the box, if you are sure. It comes off the board for everyone. Cancel keeps it.', aim: '.confirm-overlay .confirm-action', done: confirmed,
        abort: function(){ return !dialog() && !confirmed() ? 'Nothing was deleted.' : null; } }
    ], end: function(){ var n = boardNote(); return /Could not delete/.test(n) ? 'It is still on the board. The line at the top of the board says why.' : 'It is off the board.'; } },
    notice_down: { for: 'Take a notice down at a set time (it leaves the board then; change when it comes down).', avail: { shown: '#stream [data-down]' }, steps: [
      { text: 'Press Take it down at a set time, under the notice. If it has a time already, press Change.', aim: '#stream [data-down]', done: { shown: '#stream .downpick' }, skip: { shown: '#stream .downpick' } },
      { text: 'Choose the day and the time it comes down.', aim: '#stream .downpick', done: { value: '#stream .downpick' }, settle: true },
      { text: 'Press Set, beside it. At that time it leaves the board for everyone.', aim: '#stream [data-downset]', done: function(){ return pressed('[data-downset]') && !firstSeen('#stream .downpick'); },
        abort: function(){ var n = boardNote(); return /Could not save/.test(n) ? 'It was not saved. The line at the top of the board says why.' : !firstSeen('#stream .downpick') && !pressed('[data-downset]') ? 'Nothing was changed.' : null; } }
    ], end: 'It comes down at that time. The line under the notice says when.' },
    edit_held: { for: 'Change the words of an announcement planned for later, or carried over from the last course (edit a held-back post).', avail: function(){ return !!firstSeen('#heldToggle') || !!firstSeen('#stream [data-edit]'); }, steps: [
      { text: 'Press Show them, on the Held back line of the noticeboard.', aim: '#heldToggle', done: { shown: '#stream [data-edit], #editText' }, skip: { shown: '#stream [data-edit], #editText' } },
      { text: 'Press Edit the words, under the post.', aim: '#stream [data-edit]', done: { shown: '#editText' }, skip: { shown: '#editText' } },
      { text: 'Change the words in the box.', aim: '#editText', done: { edited: '#editText' }, settle: true },
      { text: 'Press Save the words. It keeps its date and who it is for.', aim: '#stream [data-save]', done: function(){ return pressed('[data-save]') && !firstSeen('#editText'); },
        abort: function(){ var n = boardNote(); return /Could not save/.test(n) ? 'It was not saved. The line at the top of the board says why.' : !firstSeen('#editText') && !pressed('[data-save]') ? 'Nothing was changed.' : null; } }
    ], end: 'The new words are saved. The trainees see them when it goes up.' },
    share_lesson: { for: 'Share a demo lesson or an input session from the library with the volunteer students and the trainees.', avail: canShare, steps: [
      unfold,
      { text: 'Press Share with the students, on Shared with the students.', aim: '#shelf .shelf-add', done: function(){ return shelfForm(''); }, skip: function(){ return shelfForm(''); } },
      { text: 'Press From the library.', aim: '#shelf .shelf-mode[data-mode="lib"]', done: { shown: '#shelf select[name="lib"]' }, skip: { shown: '#shelf select[name="lib"]' },
        abort: function(){ return /could not be opened/.test(((q('#shelf .shelf-form') || {}).textContent || '')) ? 'The library could not be opened just now. A link, beside From the library, shares any link instead.' : null; } },
      { text: 'Choose the lesson in the list.', aim: '#shelf select[name="lib"]', done: { value: '#shelf select[name="lib"]' } },
      { text: 'Tick who gets each part: Students, Trainees, or both. Then press Share. They see it as soon as you press.', aim: '#shelf .shelf-form button[type="submit"]', done: { click: '.shelf-form button[type="submit"]' } }
    ], end: function(){ var n = shelfNote(); return /^Shared/.test(n) ? 'It is shared.' : /^Not shared|first|Tick/.test(n) ? 'It is not shared. The line beside the title says why.' : 'It is on its way. The line beside the title says when it is shared.'; } },
    share_link: { for: 'Share a link (a Drive file, a Doc, a page) with the volunteer students and the trainees.', avail: canShare, steps: [
      unfold,
      { text: 'Press Share with the students, on Shared with the students.', aim: '#shelf .shelf-add', done: function(){ return shelfForm(''); }, skip: function(){ return shelfForm(''); } },
      { text: 'Press A link.', aim: '#shelf .shelf-mode[data-mode="link"]', done: function(){ return shelfForm('link'); }, skip: function(){ return shelfForm('link'); } },
      { text: 'Write what to call it, in the first box.', aim: '#shelf input[name="name"]', done: { typed: '#shelf input[name="name"]', min: 3 }, settle: true },
      { text: 'Paste the link in the second box. It starts with http.', aim: '#shelf input[name="url"]', done: { typed: '#shelf input[name="url"]', min: 8 }, settle: true },
      { text: 'Choose who it is for, beside For, then press Share it. They see it as soon as you press.', aim: '#shelf .shelf-form button[type="submit"]', done: { click: '.shelf-form button[type="submit"]' } }
    ], end: function(){ var n = shelfNote(); return /^Shared/.test(n) ? 'It is shared.' : shelfForm('link') ? 'It is not shared yet. Something in the boxes is missing, or the line beside the title says why.' : 'It is on its way. The line beside the title says when it is shared.'; } },
    share_note: { for: 'Post a short note for the volunteer students only (a reminder, bring something tomorrow). The trainees do not get it.', avail: canShare, steps: [
      unfold,
      { text: 'Press Share with the students, on Shared with the students.', aim: '#shelf .shelf-add', done: function(){ return shelfForm(''); }, skip: function(){ return shelfForm(''); } },
      { text: 'Press A note.', aim: '#shelf .shelf-mode[data-mode="note"]', done: function(){ return shelfForm('note'); }, skip: function(){ return shelfForm('note'); } },
      { text: 'Write the note in the box.', aim: '#shelf textarea[name="text"]', done: { typed: '#shelf textarea[name="text"]', min: 6 }, settle: true },
      { text: 'Press Post the note. It shows at the top of the students\' own page as soon as you press.', aim: '#shelf .shelf-form button[type="submit"]', done: { click: '.shelf-form button[type="submit"]' } }
    ], end: function(){ var n = shelfNote(); return /^Posted/.test(n) ? 'It is posted for the students.' : shelfForm('note') ? 'It is not posted yet. The line beside the title says why.' : 'It is on its way.'; } },
    stop_sharing: { for: 'Stop sharing something with the students and the trainees (take it back, take a note down).', avail: { shown: '#shelf .shelf-row .rm' }, steps: [
      { text: 'Press Stop sharing at the right of the thing, or Take it down for a note.', aim: '#shelf .shelf-row .rm', done: function(){ return !!dialog(); }, skip: function(){ return !!dialog(); } },
      { text: 'Press Stop sharing in the box, if you are sure. The students and the trainees no longer see it. Cancel keeps it.', aim: '.confirm-overlay .confirm-action', done: confirmed,
        abort: function(){ return !dialog() && !confirmed() ? 'Nothing was changed. It is still shared.' : null; } }
    ], end: function(){ var n = shelfNote(); return /^Still there/.test(n) ? 'It is still shared. The line beside the title says why.' : /^Taken back/.test(n) ? 'It is no longer shared.' : 'It is on its way. The line beside the title says when it is done.'; } },
    /* the whole job of this page: from the day's card to the form or the marking page that the thing waiting is done on */
    waiting: { for: 'Do the next thing waiting on me, start to finish: find it, then open the feedback form or the marking page (where do I start, what do I do next, what do I do now, what do I do here, open what is waiting).',
      avail: cardsShown, steps: function(){
        if (!waitingNow()) return [];
        var first = { text: 'Press Open what is waiting, on the day\'s card at the top. It goes down to the three cards.', aim: '#dv6Btn', done: { click: '#dv6Btn' },
          skip: function(){ return !firstSeen('#dv6Btn[href="#queue"]'); } };
        return [first].concat(num('tp') > 0 || (num('assignments') === 0 && !!writeBtn()) ? guide.write_feedback.steps : guide.assignment.steps);
      },
      end: function(){ return waitingNow() ? 'It is open. Help is on that page too. Come back here for the next one: what waits on you is first, in mustard.'
        : 'Nothing is waiting on you now. A lesson shows on Teaching practice once the trainee turns in the self-evaluation. An assignment shows on Assignments once it is submitted.'; } },
    timetable: { for: 'Open the timetable (today and the week, what is on today, when the sessions are, who teaches when).', avail: function(){ return !!firstSeen('#navTT, #dv6Btn[href="23_timetable.html"], #dv6Alt'); }, steps: [
      { text: 'Press Open the timetable, on the day\'s card at the top.', aim: '#navTT, #dv6Btn[href="23_timetable.html"], #dv6Alt', done: { click: '#navTT, #dv6Btn, #dv6Alt' } }
    ], end: 'The timetable is open. Help is on that page too.' },
    input_sessions: { for: 'Open the input sessions (every session in the library).', avail: { shown: '#inputDoor' }, steps: [
      { text: { desktop: 'Press Input sessions, at the left of the row of doors at the top.', phone: 'Press Input sessions, in the box of doors at the top, top left.' }, aim: '#inputDoor', done: { click: '#inputDoor' } }
    ], end: 'The input sessions are open.' },
    tracker: { for: 'See how a trainee is doing, or how they all are: open the trainee tracker (where each trainee stands, their grades so far, progress, who is behind).', avail: { shown: '.titleacts a[href="7_candidate_tracker.html"]' }, steps: [
      { text: { desktop: 'Press Trainee tracker, in the row of doors at the top.', phone: 'Press Trainee tracker, in the box of doors at the top, top right.' }, aim: '.titleacts a[href="7_candidate_tracker.html"]', done: { click: '.titleacts a[href="7_candidate_tracker.html"]' } }
    ], end: 'The tracker is open. Help is on that page too.' },
    tp_points: { for: 'Open the TP points (the lessons the trainees teach).', avail: { shown: '#tpMenu' }, steps: [ tpMenu, go('tpMenu', '24_tp_points.html', 'TP points') ], end: 'The TP points are open. Help is on that page too.' },
    tp_menu: { for: 'Open something under Teaching practice: the TP7 and TP8 grid, the volunteer register, the interview pool, Handover or Oral feedback.', avail: { shown: '#tpMenu' }, steps: [
      tpMenu,
      { text: 'Press the one you want in the list.', aim: '#tpMenu .menu-list', done: { click: '#tpMenu .menu-list a' } }
    ], end: 'It is open. Help is on that page too.' },
    course_admin: { for: 'Open Course admin (the course\'s settings, roster and links, dates, classes; add a trainee, send a trainee their link, set up the course).', avail: { shown: '#courseMenu' }, steps: [ courseMenu, go('courseMenu', '6_centre_admin_dashboard.html', 'Course admin') ], end: 'Course admin is open. Help is on that page too.' },
    course_menu: { for: 'Open something under Course: the grades report, the assessor pack, course feedback, interview notes, the last page, or Save the whole course.', avail: { shown: '#courseMenu' }, steps: [
      courseMenu,
      { text: 'Press the one you want in the list.', aim: '#courseMenu .menu-list', done: { click: '#courseMenu .menu-list a' } }
    ], end: 'It is open.' },
    trainee_view: { for: 'See the course the way a trainee sees it (trainee view, as a made-up trainee).', avail: { shown: '#courseMenu' }, steps: [
      courseMenu,
      { text: 'Press Trainee view. It opens in a new tab.', aim: '#traineeViewDoor', done: { click: '#traineeViewDoor' } }
    ], end: function(){ return firstSeen('#traineeViewNote') ? 'It did not open in a new tab. The line under the doors says why, and may hold the link.' : 'The trainee view opens in a new tab. Nothing done there reaches the course.'; } },
    set_name: { for: 'Give your name on this device (the box that asks Your name, at the top).', avail: function(){ return !!firstSeen('#tutorName') && !hasName(); }, steps: [
      { text: 'Type or choose your name in the box at the top right.', aim: '#tutorName', done: function(){ return hasName(); }, settle: true }
    ], end: 'Your name is set. It signs your feedback, your marking and your notices.' }
  };
  /* Help offers thirty walks at most, cut from the end: the name, which everything else needs, goes first */
  guide = (function(g){ var out = { set_name: g.set_name, waiting: g.waiting }; Object.keys(g).forEach(function(k){ if (!out[k]) out[k] = g[k]; }); return out; })(guide);
  var facts = [
    function(){ return 'This is the tutor\'s home: it shows what is waiting on you and opens the page each job is done on. The order is: read the day\'s card at the top, press the Teaching practice or Assignments card, then press the button on a mustard row.'
      + (!cardsShown() ? '' : !waitingNow() ? ' Nothing is waiting on you now.' : ' What to do next: ' + num('tp') + ' ready for your feedback and ' + num('assignments') + ' to mark, so start with those.'); },
    'Feedback is not written on this page, and assignments are not marked on it. Write feedback, on a trainee\'s row, opens the feedback form. Mark opens the marking page. A TP grade is given on the feedback form, and it is changed there too.',
    'Trainees are added, and their links are sent, in Course admin: press Course, at the top, then Course admin. Dates, groups and tutors are set there too.',
    'Only tutors can open this page. Trainees, the assessor and the volunteer students cannot.',
    'The day\'s card at the top says what is waiting on you, the day of the course and the TP. Open what is waiting goes down to the cards. Where Course admin gives you one group, it also sets Show to that group; All groups brings everyone back.',
    'The three cards under the noticeboard switch the list under them: Teaching practice, Assignments and Trainees. The one open has a gold edge.',
    'The number on Teaching practice is lessons ready for your feedback. On Assignments it is work waiting to be marked. Where Course admin says which group is whose, they count only your group\'s.',
    'Ready to write means the trainee has turned in the self-evaluation, so the feedback can be written. In progress means it was started and not returned.',
    'A gold row, or an amber word, is something waiting on you. A dotted Not in yet with a red light means most of the group have it and this trainee does not.',
    'Show, above the list, picks one TP group. It is a view only, kept in this browser. The card numbers stay the whole course\'s.',
    'The Course noticeboard is what the trainees see on their home. Make an announcement writes one; Pin it asks once who it goes to before it is posted. A notice needs your name at the top right, which signs it.',
    'A message to all the trainees is an announcement, made with Make an announcement on the Course noticeboard. The notebook cannot write to the whole course: it writes to yourself, the other tutors or one trainee.',
    'Read by, under a notice, counts the trainees who pressed Got it on their home, and names who has not yet.',
    'Held back, on the noticeboard, is what the trainees do not see yet: a notice set to go out later, or one carried over from the last course. Show them opens them: Post now puts one up at once, Change the date moves it, Edit the words changes it.',
    'An announcement can wait: Show it from sets when trainees first see it, and Take it down at sets when it leaves the board. Left empty, it stays up until the next course day.',
    'Any tutor can delete any notice, and any tutor can post to the whole course or to a group. By the course\'s custom the whole course is the main course tutor\'s, and a group is its tutor\'s; Lite does not stop anyone.',
    'Shared with the students puts things on the volunteer students\' page and the trainees\' home: a lesson from the library or a link, each for the students, the trainees or both. A note goes to the students only. Hide folds the box without unsharing anything.',
    'Stop sharing, beside a thing shared, takes it back from everyone. Things shared before yesterday are under Shared earlier.',
    'Teaching practice, at the top, holds TP points, the TP7 and TP8 grid, the volunteer register, Handover and Oral feedback, and the interview pool when the course runs student interviews.',
    'Course, at the top, holds Course admin, the grades report, the assessor pack, course feedback, Save the whole course and Trainee view. Interview notes shows when the course has its candidate folders, and The last page from a week before the course ends.',
    'Trainee view opens the course as a made-up trainee, in a new tab. Nothing done there reaches the course.',
    'The name at the top right signs feedback, marking and notices on this device. To change it, sign out and open the course link again.',
    'Sign out, at the top right, makes this device forget the course. The work stays with the course, and the link brings you back.',
    'Worth a look lists parts of the course\'s set-up that do not agree. Nothing is blocked; each line opens where it is put right.',
    'The notebook is the round green pen at the bottom right. There is no Notebook button on this page.',
    'Questions trainees ask in an input session come to the tutor\'s notebook, and all of them are on the Questions page: Show them full screen, under Questions in the session\'s trainer notes.'
  ];
  var tips = [
    { id: 'td-cards', when: { shown: '.qcard' }, text: 'The three cards are the tabs: press Assignments or Trainees to switch the list under them.' },
    { id: 'td-group', after: 'write_feedback', when: { shown: '.focusbar' }, text: 'Show, above the list, keeps just your TP group on the screen. This browser remembers it.' },
    { id: 'td-tppoints', after: 'open_tp', when: { shown: '.gdoor' }, text: 'Their TP points, beside a group\'s name, opens the TP points as that group reads them, in a new tab.' },
    { id: 'td-ctrl', after: 'announce', text: 'In the announcement box, Command or Control and Enter does the same as Pin it.' },
    { id: 'td-demo', when: { shown: '#dv6Hero [data-share-demo]' }, text: 'Share your demo lesson, on the day\'s card, opens Shared with the students with the lesson already picked.' }
  ];
  var names = function(){
    var out = [];
    try { var r = JSON.parse(localStorage.getItem('connect_roster_v1') || 'null'); Object.keys((r && r.trainees) || {}).forEach(function(k){ if (r.trainees[k] && r.trainees[k].name) out.push(r.trainees[k].name); }); } catch (e) {}
    try { var cs = JSON.parse(localStorage.getItem('connect_course_settings') || 'null') || {}; (window.hubTutorNames ? hubTutorNames(cs) : String(cs.tutorNames || '').split(/[,\n;]+/)).forEach(function(n){ if (n) out.push(String(n).trim()); }); } catch (e) {}
    qa('#rows .trc-who .nm, #stream .post .top b').forEach(function(b){ out.push(b.textContent || ''); });
    return out;
  };
  return { tutor: {
    about: 'the tutor\'s home, the "Tutor dashboard": the day\'s card with what is waiting, the course noticeboard, what is shared with the volunteer students, three cards (Teaching practice, Assignments, Trainees) that switch the list of trainees under them, and doors along the top to the timetable, input sessions, tracker and the Teaching practice and Course menus',
    guide: guide, facts: facts, tips: tips, names: names,
    screen: {
      list_showing: tabNow, ready_for_feedback: function(){ return num('tp'); }, assignments_to_mark: function(){ return num('assignments'); }, trainees: function(){ return num('trainees'); },
      waiting_on_you: function(){ var b = q('#dv6Brief .dv6-chip.wait[href="#queue"] b'); return b ? parseInt(b.textContent, 10) || 0 : 0; },
      notices_on_board: function(){ return qa('#stream .pins .post').filter(seen).length; }, notices_held_back: function(){ return !!firstSeen('#stream .heldline'); },
      writing_an_announcement: composing, asked_are_you_sure: confirming, shared_with_students_hidden: function(){ return !!firstSeen('#shelf') && !firstSeen('#shelf .shelf-group'); },
      one_group_only: function(){ return !!q('.focusbar [data-focus=""][aria-pressed="false"]'); },
      name_set_on_this_device: hasName, setting_up_the_course: function(){ return document.body.classList.contains('firstrun'); },
      worth_a_look_lines: function(){ return qa('#courseNotes li').length; }
    }
  } };
});
