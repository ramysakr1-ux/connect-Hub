/* Help on Course admin (6_centre_admin_dashboard.html), 30 Nov 2026. The center's room, opened from the tutor link
 * only: four tabs in the order a course is set up (Settings, Assignments, Observations, Roster and links). Settings
 * saves by itself; the roster's acts go to the store and some cannot be undone (Remove, Rotate, New link), so those
 * walks stop on the tutor's own press in the box that asks. Every label below is the page's own. */
HubHelpGuides.add('6_centre_admin_dashboard', function(h){
  var q = h.q, qa = h.qa, seen = h.seen, dialog = h.dialog;
  var locked = function(){ return !!h.firstSeen('.adm-door'); };
  var shown = function(key){ var p = q('#panel-' + key); return !!(p && p.style.display !== 'none' && seen(p)); };
  var TAB = { settings: 'Settings', assignments: 'Assignments', observations: 'Observations', roster: 'Roster and links' };
  var tab = function(key){
    return { text: 'Press ' + TAB[key] + ', in the tabs at the top.', aim: '.tab[data-tab="' + key + '"]',
      done: function(){ return shown(key); }, skip: function(){ return shown(key); } };
  };
  var isDialog = function(){ return !!dialog(); };
  var confirmStep = function(words){
    /* done when this box goes, or another box takes its place (Send anyway opens the send's own box at once) */
    var said = function(){ var d = dialog(); return d ? (d.textContent || '') : ''; };
    return { text: words, aim: '.confirm-overlay .confirm-action', snap: said, ok: function(s){ return !dialog() || said() !== s; }, skip: function(){ return !dialog(); } };
  };
  var emptyIn = function(sel){ return function(){ return qa(sel).filter(function(e){ return seen(e) && !(e.value || '').trim(); })[0] || h.firstSeen(sel); }; };
  var lastIn = function(sel){ return function(){ var all = qa(sel).filter(seen); return all[all.length - 1] || null; }; };
  var count = function(sel){ return function(){ return qa(sel).length; }; };
  var connectAgr = function(){ var b = q('#agrConnectBox'); return !!(b && !b.hidden); };
  var row = '#rosterRows .grid.roster.grow';
  var startLocked = function(){ var b = q('#courseStart'); return !!(b && b.disabled); };
  var dates = function(){ return h.val('#courseStart') + '|' + h.val('#courseEnd'); };
  var picking = function(){ return document.body.classList.contains('rpicking'); };
  /* a phone or tablet keeps the system's own date picker (flatpickr's .flatpickr-mobile box): no calendar opens on the page */
  var nativeDates = function(){ return !!q('.flatpickr-mobile'); };
  var dateBox = function(){ var e = h.firstSeen('#courseStart + input:not([disabled]), #courseEnd + input'); return e || h.firstSeen('#courseEnd'); };
  var badEmail = function(){ return qa('#rosterRows .temail').some(function(e){ return e.validity && e.validity.customError; }); };
  var statusText = function(){ return ((q('#storeAddStatus') || {}).textContent || '') + '|' + ((q('#storeBulkStatus') || {}).textContent || ''); };

  var filled = function(sel){ return qa(sel).some(function(e){ return !!(e.value || '').trim(); }); };
  var hasRows = function(){ return qa(row).length > 0; };
  var sendable = function(){ return !!(h.firstSeen('[data-send]') || h.firstSeen('#sendLinksAll')); };
  var guide = {
    /* ---- the whole job (30 Nov 2026): the course set up, in the order of the tabs ---- */
    set_up: { for: 'Set the course up from start to finish (how do I set up my course, where do I start, what do I do first, how does this page work, get the course ready, take me through it).', steps: [
      tab('settings'),
      { text: 'Write the course\'s name in Course name, under The course.', aim: '#courseName', done: { edited: '#courseName' }, settle: true, skip: function(){ return !!h.val('#courseName').trim(); } },
      { text: 'Press Add a tutor, under Contacts. Each tutor on the course gets a line.', aim: '#addTutorContact', snap: count('#tutorContacts .tc-name'), ok: function(s){ return qa('#tutorContacts .tc-name').length > s; },
        skip: function(){ return qa('#tutorContacts .tc-name').length > 0; } },
      { text: 'Write the tutor\'s name in the empty Tutor box. Their email goes on the same line.', aim: emptyIn('#tutorContacts .tc-name'), done: { typed: '#tutorContacts .tc-name', min: 3 }, settle: true,
        skip: function(){ return filled('#tutorContacts .tc-name') || !q('#tutorContacts .tc-name'); } },
      { text: 'Press Assignments, in the tabs at the top. The four assignments are ready as they are; a card opens its wording if you want to change it.', aim: '.tab[data-tab="assignments"]', done: function(){ return shown('assignments'); } },
      { text: 'Press Roster and links, the last tab. The trainees go in here.', aim: '.tab[data-tab="roster"]', done: function(){ return shown('roster'); } },
      { text: 'Press Add trainee, beside Trainees.', aim: '#toggleAdd', done: { shown: '#addBox' }, skip: function(){ return hasRows() || !!h.firstSeen('#addBox'); } },
      { text: 'Write the trainee\'s name in the box.', aim: '#storeAddName', done: { typed: '#storeAddName', min: 3 }, settle: true, skip: hasRows },
      { text: 'Press Add. Add several at once, under it, takes a whole class list.', aim: '#storeAddForm button[type="submit"]', snap: statusText, ok: function(s){ return isDialog() || statusText() !== s; }, skip: hasRows }
    ], end: 'That is the set-up on this page. Before the links go out, on this tab, says what is still to do, such as the timetable and the TP points. When it says All set, send the trainees their links.' },
    /* ---- Settings ---- */
    course_name: { for: 'Change the course\'s name.', steps: [tab('settings'),
      { text: 'Write the name in Course name, under The course.', aim: '#courseName', done: { edited: '#courseName' }, settle: true }
    ], end: 'It saves by itself a moment later. The title at the top changes with it.' },
    course_dates: { for: 'Change the course\'s dates (when it starts, when it ends).', steps: function(){
      var which = function(){ return startLocked() ? 'the Ends date, under The course. Starts is fixed now that the timetable is built.' : 'the date to change, Starts or Ends, under The course.'; };
      /* on a phone or tablet the date is the system's own picker: one step, done when the date changes */
      if (nativeDates()) return [tab('settings'),
        { text: function(){ return 'Tap ' + which() + ' Then choose the new day.'; }, aim: dateBox, snap: dates, ok: function(s){ return dates() !== s; } }];
      /* on a computer the two dates are calendar pickers: the box shown is the picker's own, just after the stored field */
      return [tab('settings'),
        { text: function(){ return 'Click ' + which(); }, aim: dateBox, done: { shown: '.flatpickr-calendar.open' }, skip: { shown: '.flatpickr-calendar.open' } },
        { text: 'Click the new day in the calendar.', aim: '.flatpickr-calendar.open .flatpickr-day:not(.flatpickr-disabled):not(.selected)',
          snap: dates, ok: function(s){ return dates() !== s; } }]; },
      end: function(){ return 'The date is set. It saves by itself.' + (h.firstSeen('#dateWarn') ? ' The line under Ends says what it does not move on the timetable.' : ''); } },
    tutor_contact: { for: 'Add a tutor\'s name and email, for Email your tutor on the trainees\' home (tutor contacts).', steps: [tab('settings'),
      { text: 'Press Add a tutor, under Contacts.', aim: '#addTutorContact', snap: count('#tutorContacts .tc-name'), ok: function(s){ return qa('#tutorContacts .tc-name').length > s; },
        skip: function(){ return qa('#tutorContacts .tc-name').some(function(e){ return !(e.value || '').trim(); }); } },
      { text: 'Write the tutor\'s name in the empty Tutor box.', aim: emptyIn('#tutorContacts .tc-name'), done: { typed: '#tutorContacts .tc-name', min: 3 }, settle: true },
      { text: 'Write their email in the box on the same line.', aim: function(){ var r = qa('#tutorContacts .ilrow').filter(function(x){ var n = q('.tc-name', x), e = q('.tc-email', x); return n && (n.value || '').trim() && e && !(e.value || '').trim(); })[0]; return r ? q('.tc-email', r) : emptyIn('#tutorContacts .tc-email')(); },
        done: { typed: '#tutorContacts .tc-email', min: 5 }, settle: true }
    ], end: 'It saves by itself. The two menus on the same line set their role and their group, and the last box takes their Zoom link for online tutorials.' },
    input_link: { for: 'Add a link to one of the center\'s own input sessions (an input session link for the trainees).', steps: [tab('settings'),
      { text: 'Press Add an input session, under Files for trainees.', aim: '#candLinks [data-addgrp="addInputSession"]', snap: count('#candLinks .ilrow .cl-label'), ok: function(s){ return qa('#candLinks .ilrow .cl-label').length > s; } },
      { text: 'Write the session\'s name, as the timetable names it.', aim: lastIn('#candLinks .ilrow .cl-label'), done: { typed: '#candLinks .ilrow .cl-label', min: 3 }, settle: true },
      { text: 'Paste its link in the box beside the name.', aim: lastIn('#candLinks .ilrow .cl-url'), done: { typed: '#candLinks .ilrow .cl-url', min: 8 }, settle: true }
    ], end: function(){ var v = (q('#inputSessions') || {}).value; return 'It saves by itself. The line under it says which session on the timetable it found. The switch on its line says whether the trainees see it: Hidden, Shown, or from a day and time.' + (v === 'both' ? ' Input sessions, above, is on Both, so your link shows beside Connect\'s session.' : ''); } },
    online_room: { for: 'Add an online room (a Zoom, Meet or Teams link for the course).', steps: [tab('settings'),
      { text: 'Press Add a room, under Online rooms.', aim: '#addOnlineRoom', snap: count('#onlineRooms .or-label'), ok: function(s){ return qa('#onlineRooms .or-label').length > s; } },
      { text: 'Write the room\'s name in the new Room box, at the end of the list.', aim: lastIn('#onlineRooms .or-label'), done: { typed: '#onlineRooms .or-label', min: 3 }, settle: true },
      { text: 'Paste the room\'s link in the box on the same line.', aim: lastIn('#onlineRooms .or-url'), done: { typed: '#onlineRooms .or-url', min: 8 }, settle: true }
    ], end: 'It saves by itself. The menu on the same line says whose room it is; Assessor lets the assessor see it.' },
    pre_course: { for: 'Choose what the trainees meet before day one (the pre-course task, Connect\'s pre-course set or your own links).', steps: [tab('settings'),
      { text: 'Press Connect\'s pre-course set, or Your own, under Before the course.', aim: '.prec[data-prec]', done: { click: '.prec[data-prec]' } }
    ], end: function(){ var c = q('#preCourseConnect'); return c && c.checked ? 'Connect\'s pre-course set is chosen. Its choices show under the two cards.' : 'Your own is chosen. Add your links under the two cards.'; } },
    refunds_facilities: { for: 'Write the center\'s refunds and facilities in the candidate agreement (the agreement is still to do).', avail: connectAgr, steps: [tab('settings'),
      { text: 'Write the center\'s refund policy in Refunds, under The candidate agreement.', aim: '#agrRefunds', done: { typed: '#agrRefunds', min: 8 }, settle: true },
      { text: 'Write what the trainees have, on site and online, in Facilities and resources.', aim: '#agrFacilities', done: { typed: '#agrFacilities', min: 8 }, settle: true }
    ], end: 'Both are in. They save by themselves, and the trainees read them when they sign.' },
    own_agreement: { for: 'Use the center\'s own candidate agreement, as a link, instead of Connect\'s.', steps: [tab('settings'),
      { text: 'Press Your own agreement, under The candidate agreement.', aim: '[data-agrc="own"]', done: { shown: '#agrOwnBox #docAgreement' }, skip: { shown: '#agrOwnBox #docAgreement' } },
      { text: 'Paste the link to your agreement in Link to your own agreement.', aim: '#docAgreement', done: { typed: '#docAgreement', min: 8 }, settle: true }
    ], end: 'The trainees read and sign against your document, and the assessor sees the same link.' },
    assessor_watch: { for: 'Choose which trainees the assessor will watch teach (the assessor\'s visit, the portfolios read in full).', avail: { exists: '.avpick' }, steps: [tab('settings'),
      { text: 'Tick the trainees under Who they will watch, near the foot of Settings.', aim: '#avPick .avpick', done: { edited: '.avpick' } }
    ], end: 'It saves by itself. The assessor\'s pack opens with them.' },
    save: { for: 'Save the settings now (press Save).', steps: [tab('settings'),
      { text: function(){ return window.innerWidth > 560 ? 'Press Save, at the bottom of the window.' : 'Press Save, at the very foot of the Settings tab.'; }, aim: '#saveSettings', done: { text: '#settingsStatus', has: 'Saved at' } }
    ], end: 'Saved. The time is beside the button. Settings also saves by itself.' },
    /* ---- Assignments and Observations ---- */
    assignment_wording: { for: 'Change an assignment\'s wording (the brief, Connect\'s or the center\'s own, the trainee\'s view).', steps: [tab('assignments'),
      { text: 'Click the assignment\'s card.', aim: '#assignmentRows .asg', done: { click: '#assignmentRows .asg' } }
    ], end: 'Its wording opens. Help is on that page too.' },
    who_marks: { for: 'Choose which tutor marks each assignment for each group (who marks what, the first marker).', avail: { exists: '#whoMarks select' }, steps: [tab('assignments'),
      { text: 'Under Who marks what, choose the tutor in the box for that assignment and that group.', aim: '#whoMarks select', done: { edited: '#whoMarks select' } }
    ], end: function(){ var s = (q('#wmStatus') || {}).textContent || ''; return /^Not saved/.test(s) ? 'It was not saved. The line under the boxes says why.' : 'It goes to that tutor\'s list. The other tutor is the second marker.'; } },
    observation_wording: { for: 'Change the wording of an observation sheet (peer observation, filmed lesson, live lesson).', steps: [tab('observations'),
      { text: 'Press Edit the wording on the sheet\'s card.', aim: '#observationRows a.btn', done: { click: '#observationRows a.btn' } }
    ], end: 'The sheet\'s wording opens. Help is on that page too.' },
    /* ---- Roster and links ---- */
    ready: { for: 'Finish what Before the links go out says is still to do.', avail: { exists: '.readylist li:not(.ok) a' }, steps: [tab('roster'),
      { text: 'Press Open, beside a line that says Still to do.', aim: '.readylist li:not(.ok) a', done: { click: '.readylist li:not(.ok) a' } }
    ], end: 'That is where it is done. Ask me there for a walk through it.' },
    add_trainee: { for: 'Add a trainee to the course (put someone on the roster).', steps: [tab('roster'),
      { text: 'Press Add trainee, beside Trainees.', aim: '#toggleAdd', done: { shown: '#addBox' }, skip: { shown: '#addBox' } },
      { text: 'Write their name in the box.', aim: '#storeAddName', done: { typed: '#storeAddName', min: 3 }, settle: true },
      { text: 'Press Add. Choose the group and write their email first, if you have them.', aim: '#storeAddForm button[type="submit"]', snap: statusText, ok: function(s){ return isDialog() || statusText() !== s; } }
    ], end: function(){ return isDialog() ? 'Teaching practice has started, so Lite asks first. Add anyway only if you mean to.' : ((q('#storeAddStatus') || {}).textContent || 'They are on the roster, with their own link.'); } },
    add_several: { for: 'Add several trainees at once (paste a class list, import a sheet).', steps: [tab('roster'),
      { text: 'Press Add trainee, beside Trainees.', aim: '#toggleAdd', done: { shown: '#addBox' }, skip: { shown: '#addBox' } },
      { text: 'Press Add several at once.', aim: '#toggleBulk', done: { shown: '#bulkWrap' }, skip: { shown: '#bulkWrap' } },
      { text: 'Paste the names in the box, one trainee a line. Import from a sheet, above it, fills the box from a file.', aim: '#storeBulkNames', done: { typed: '#storeBulkNames', min: 3 }, settle: true },
      { text: 'Press Add all.', aim: '#storeBulkAddBtn', snap: statusText, ok: function(s){ return isDialog() || statusText() !== s; } }
    ], end: function(){ return isDialog() ? 'Teaching practice has started, so Lite asks first. Add anyway only if you mean to.' : ((q('#storeBulkStatus') || {}).textContent || 'They are on the roster.'); } },
    copy_link: { for: 'Copy a trainee\'s personal link, to send it yourself.', avail: { exists: row + ' [data-copy]' }, steps: [tab('roster'),
      { text: 'Press Copy link on the trainee\'s row.', aim: row + ' [data-copy]', done: { click: row + ' [data-copy]' } },
      confirmStep('Something on the checklist is still open, and the box says what. Press Send anyway to copy it, or Go back.')
    ], end: 'If it was copied, the button says so. Paste it in your message.' },
    send_link: { for: 'Send the trainees their links by email, from start to finish (how do I send the links, invite the trainees, give a trainee their link, how do trainees get in).', avail: { any: [{ exists: '[data-send]' }, { exists: '#sendLinksAll' }, { exists: '#rosterRows .temail' }] }, steps: [tab('roster'),
      /* Send it is grey until the row has an email: the email first, where no row can be sent yet */
      { text: 'Write the trainee\'s email in the Email box on their row. Send it stays grey until an email is there.', aim: emptyIn('#rosterRows .temail'), done: { typed: '#rosterRows .temail', min: 5 }, settle: true, skip: sendable },
      { text: 'Press Tab, or click anywhere outside the box. That saves the email.', aim: function(){ return qa('#storeRoster h2').filter(function(e){ return /^Trainees/.test((e.textContent || '').trim()); })[0] || null; },
        done: function(){ var a = h.active(); return !(a && a.classList && a.classList.contains('temail')) || badEmail(); }, skip: sendable },
      /* Send it on a row emails at once, with no box (one already sent asks first); Send the links always asks */
      { text: function(){ return h.firstSeen('#sendLinksAll') ? 'Press Send the links, above the list, for every trainee with an email who has not had theirs. A box asks first. Or press Send it on one row: that emails them their link at once.' : 'Press Send it on the trainee\'s row. Lite emails them their link at once, from lite@ in the center\'s name.'; },
        aim: function(){ return h.firstSeen('#sendLinksAll') || h.firstSeen('[data-send]'); }, done: { click: '[data-send], #sendLinksAll' }, skip: function(){ return !sendable(); } },
      /* up to two boxes: first, once a visit, what is still open on the checklist (Send anyway or Go back); then Send the links asks */
      confirmStep('Read the box. Press its button to send: Lite emails the link from lite@ in the center\'s name. Or press Cancel, or Go back.'),
      confirmStep('One more box: press Send to email the links now, or Cancel.')
    ], end: function(){ return isDialog() ? 'Nothing is sent until you press the button in the box.' : badEmail() ? 'That is not an email address, so it was not saved. Correct it, then press Tab.' : !sendable() ? 'Once the email is saved, Send it on that row turns on. Press it, and Lite emails them their link. Copy link, beside it, is for sending it yourself.' : 'The row says Sent, with the day, once it has gone.'; } },
    trainee_email: { for: 'Add or change a trainee\'s email on the roster.', avail: { exists: '.temail' }, steps: [tab('roster'),
      { text: 'Write the address in the Email box on the trainee\'s row.', aim: emptyIn('#rosterRows .temail'), done: { typed: '#rosterRows .temail', min: 5 }, settle: true },
      /* it is saved on change, when the box is left */
      { text: 'Press Tab, or click anywhere outside the box, such as the Trainees heading. That saves it.', aim: function(){ return qa('#storeRoster h2').filter(function(e){ return /^Trainees/.test((e.textContent || '').trim()); })[0] || null; },
        /* left the box; or the page refused it as not an email (it puts the cursor back in the box) */
        done: function(){ var a = h.active(); return !(a && a.classList && a.classList.contains('temail')) || badEmail(); } }
    ], end: function(){ return badEmail() ? 'That is not an email address, so it was not saved. Correct it, then press Tab.' : 'It is saved. Send it, on their row, can now email them their link.'; } },
    private_links: { for: 'Give one trainee a private link, or keep a file about them for staff (their application, interview notes).', avail: { exists: '[data-links]' }, steps: [tab('roster'),
      { text: 'Press Links on the trainee\'s row.', aim: row + ' [data-links]', done: { shown: '.plinks-box' }, skip: { shown: '.plinks-box' } },
      { text: 'Paste the link in a Link box. The first part goes to the trainee; Staff file, under it, never does.', aim: '.plinks-box .pl-url, .plinks-box .sl-url', done: { typed: '.plinks-box .pl-url, .plinks-box .sl-url', min: 8 }, settle: true }
    ], end: 'It saves by itself. The count on the Links button goes up.' },
    rename: { for: 'Change a trainee\'s name (the name on the certificate, a spelling).', avail: { exists: '[data-rename]' }, steps: [tab('roster'),
      { text: 'Press Change name on the trainee\'s row.', aim: row + ' [data-rename]', done: { shown: '#renameBox' }, skip: { shown: '#renameBox' } },
      { text: 'Correct the name in the box.', aim: '#renameBox', done: { edited: '#renameBox' }, settle: true },
      { text: 'Press Save beside the box.', aim: '[data-rename-save]', done: function(){ return isDialog() || !q('#renameBox'); } },
      confirmStep('This is the name that goes to Cambridge, and it changes everywhere in Lite. Press Change name in the box, or Cancel.')
    ], end: function(){ return q('#renameBox') ? 'The name has not changed yet.' : 'Done. The roster shows the name as it is now.'; } },
    move: { for: 'Move a trainee to another group or teaching set (swap two trainees).', avail: { exists: row + ' .name .avi' }, steps: [tab('roster'),
      { text: 'Click the letter beside the name of the trainee to move.', aim: row + ' .name .avi', done: picking, skip: picking },
      { text: 'Click the trainee to swap places with, or the heading of the set to move to. Two trainees swap their letters and sets.', aim: function(){ var r = qa(row).filter(function(x){ return seen(x) && !x.classList.contains('rpick'); })[0]; return r ? q('.name .avi', r) || r : null; },
        done: function(){ return !picking(); } }
    ], end: function(){ return isDialog() ? 'Teaching practice has started, so Lite asks first: it changes who teaches on which day. Press Move only if you mean it.' : ((q('#rosterMoveMsg') || {}).textContent || 'Done. The line under Trainees says what happened.'); } },
    remove: { for: 'Take a trainee off the course (remove them from the roster).', avail: { exists: '[data-remove]' }, steps: [tab('roster'),
      { text: { desktop: 'Press Remove, at the right of the trainee\'s row.', phone: 'Press Remove, at the end of the trainee\'s row.' }, aim: row + ' [data-remove]', done: isDialog },
      confirmStep('Their link stops working; their records stay. Press Remove in the box if you mean it, or Cancel.')
    ], end: 'If you pressed Remove, they are off the roster. With a Course admin PIN set, Lite asks for it first.' },
    tutor_link: { for: 'Give the other tutors the course: copy the tutor link to send them (share the course with my co-tutor, how do the other tutors get in, where is the tutor link).', avail: { exists: '#storeRotateKey' }, steps: [tab('roster'),
      { text: 'Press Copy link, beside Tutor link, under Course links.', aim: function(){ var r = q('#storeRotateKey'); r = r && r.closest('.linkrow'); return r ? q('[data-copy]', r) : null; }, done: { click: '.linkrow [data-copy]' } },
      confirmStep('Something on the checklist is still open, and the box says what. Press Send anyway to copy the link, or Go back.')
    ], end: 'If it was copied, paste it in a message to the tutors. Every tutor opens the same link and the same course. Keep it to tutors.' },
    rotate_tutor: { for: 'Change the tutor link (rotate it, because it got out).', avail: { exists: '#storeRotateKey' }, steps: [tab('roster'),
      { text: 'Press Rotate, beside Tutor link.', aim: '#storeRotateKey', done: isDialog },
      confirmStep('Every tutor link in circulation stops working, and the new one shows here. Trainees\' links are not affected. Press Rotate in the box, or Cancel.')
    ], end: 'If you pressed Rotate, the new tutor link shows under Course links. Send it to the tutors. With a Course admin PIN set, Lite asks for it first.' },
    /* Course admin's switch for the other tutors (9 Dec 2026): shows with a Course admin PIN set, from the course's last day */
    close_tutors: { for: 'Close Lite for the other tutors once the course is over, and keep it yourself to file the final reports (the other tutors lose access, only the course admin keeps the course).',
      avail: function(){ var b = q('#storeTutorsClosed'); return !!b && /^Close/.test((b.textContent || '').trim()); }, steps: [tab('roster'),
      { text: 'Press Close Lite for the other tutors, beside The other tutors, under Course links.', aim: '#storeTutorsClosed', done: isDialog },
      confirmStep('The tutor link will open only with the Course admin PIN, so only you can get in. Press Close it in the box, or Cancel.')
    ], end: 'If you pressed Close it, the row says since when. Open it again for the tutors, in the same place, undoes it.' },
    appian_names: { for: 'Copy the trainees\' names for the Appian entry form.', avail: { exists: '#copyAppianNames' }, steps: [tab('roster'),
      { text: 'Press Copy the names for Appian, above the list.', aim: '#copyAppianNames', done: { click: '#copyAppianNames' } }
    ], end: 'The names are copied. A name not confirmed yet says so beside it.' }
  };
  /* a course that keeps this room behind its PIN: the one walk is the door */
  Object.keys(guide).forEach(function(id){ var a = guide[id].avail; guide[id].avail = function(){ return !locked() && (a == null || h.holds(a)); }; });
  /* the PIN box (hub-pin.js) opens by itself on arrival; Type the PIN, on the locked card, opens it again */
  var pinBox = function(){ return !!h.firstSeen('.hub-pin-veil'); };
  guide.unlock = { for: 'Open Course admin when it asks for the PIN (it is locked).', avail: locked, steps: [
    { text: 'Press Type the PIN, on the card that says Course admin is locked.', aim: '#admType', done: pinBox, skip: pinBox },
    { text: 'Type the four numbers of the Course admin PIN.', aim: '#hub-pin-in', done: { typed: '#hub-pin-in', min: 4 }, skip: function(){ return !pinBox(); } },
    { text: 'Press Open.', aim: '.hub-pin-veil .go', done: function(){ return !pinBox(); }, skip: function(){ return !pinBox(); } }
  ], end: function(){ return locked() ? 'It is still locked. The card says why. Press Type the PIN to try again.' : 'Course admin is open. This device is not asked again.'; } };

  var facts = [
    'Everything on the Settings tab saves by itself a moment after a change. The line beside Save, at its foot, says Saving, then Saved automatically and the time. Save is there to press as well.',
    'This is Course admin, where a course is set up. The order of the work is the order of the tabs: Settings (the name, dates and contacts), Assignments, Observations, then Roster and links, where the trainees are added and their links are sent. A filled number on a tab means that part is done.',
    function(){ if (locked()) return 'Course admin is locked now. Type the Course admin PIN to open it; everything else here comes after that.';
      var n = qa('.readylist li:not(.ok)').length; return q('.readylist') ? (n ? 'Next: Before the links go out, on Roster and links, has ' + n + ' line' + (n === 1 ? '' : 's') + ' that say Still to do. Open, beside each, goes to where it is done.' : 'Before the links go out, on Roster and links, says All set. What is left is sending the trainees their links.') : ''; },
    'Not done on this page: the timetable and the TP points are built on their own pages, and marking, feedback, the tracker and the grades are on the tutor dashboard. Back to dashboard, at the top left, goes there. The assignments\' dates are set on the timetable.',
    'Settings is in four parts. The four buttons at its top jump to each: The center and the course, Running the course, The trainees before day one, and Cambridge.',
    'Worth a look, under the tabs, shows only when something on the course does not match: a group\'s size, the classes, the assessor\'s day.',
    'Starts is fixed once the timetable is built; Ends can still move. The assessor\'s link stops at the end of the last day.',
    'The number of TPs is worked out on the timetable, from the length of a TP lesson. It is read here, not set.',
    'Contacts are the tutors\' addresses for Email your tutor on the trainees\' home. A trainee sees their group\'s tutor first. Nothing shows until an address is in. A tutor\'s Zoom link, on the same line, is for tutorials held online.',
    'Who the volunteer students contact is one name and address, shown on their page under Email the center. Who signs the volunteers\' certificates is one name and a drawn signature: Make the signature opens the box to draw it.',
    'Ask Connect can be switched off for the course. Off, the TP feedback form has no While you watch card. The CELTA 5 is not affected.',
    'The candidate agreement is Connect\'s wording, or the center\'s own document as a link. Refunds and Facilities are the center\'s own, and Cambridge requires both (Handbook 6.3).',
    'The Appian entry form button, under Cambridge, makes the Excel file Appian takes: given name, family name, date of birth and email. The dates of birth go only into that file; Lite does not keep them.',
    function(){ return h.firstSeen('#demoTodayRow') ? 'This is a demo course: printing and downloading are turned off, so the Appian file and printed pages are not made.' : ''; },
    'The Assignments tab has one card per assignment, and A5, the center\'s plagiarism sanction. A card opens its wording. The dates are set on the timetable.',
    'Who marks what, on the Assignments tab, sends each assignment to one tutor\'s list for each group; the other tutor is the second marker. It shows once tutors are under Contacts on Settings and the trainees are in groups.',
    'The Observations tab has the fifteen observation sheets. Edit the wording, on a card, opens that sheet\'s words. Each filmed lesson has a Film box for the recording\'s title or link, and arrows to change their order.',
    'Who they will watch, at the foot of Settings, is two trainees teaching and two portfolios read in full. The assessor\'s pack opens with the ones ticked. Choose the assessor\'s rooms, under it, goes to Online rooms: switch on Assessor beside each room the assessor joins.',
    'The tutor link and the assessor link are on Roster and links, under Course links, each with Copy link. Every tutor uses the same tutor link. The assessor link only reads, and keeps working after the course ends, until the course is closed. Rotate gives a new one.',
    'A Course admin PIN, set on Roster and links, keeps this room locked: each device types the four numbers once. Removing a trainee, a new link and rotating a link ask for it too. A forgotten one is cleared by the course\'s owner.',
    'Once the course is over, Close Lite for the other tutors, beside The other tutors on Roster and links, shuts the tutor link to everyone without the Course admin PIN. The course admin keeps it, to file the final reports. Open it again for the tutors undoes it. It shows only with a Course admin PIN set.',
    'Before the links go out, on Roster and links, is advice only. Nothing on it stops a link being sent.',
    'Send it emails a trainee their own link from lite@ in the center\'s name. It is grey until their email is on the row. An email typed on a row saves when the box is left.',
    'Remove takes a trainee off the course: their link stops working and their records stay. Rotate gives the tutors a new link, and every old copy stops working.',
    'With PINs on, each trainee chooses their own and the tutors share one. Volunteers and the assessor have none. A forgotten PIN is not reset: New link, on the trainee\'s row, gives them a new link.',
    'A teaching practice group is at most six trainees, in Groups 1 to 4. To move a trainee, drag them, or click them and then click where they go. Or let Lite mix the groups, above the list, makes balanced groups; nothing moves until you press the button to use them.',
    'Links, on a trainee\'s row, keeps links for that trainee alone, and a staff file the trainee never receives.'
  ];
  var tips = [
    { id: 'ca-jump', when: { shown: '.chapjump' }, text: 'The four buttons at the top of Settings jump straight to each part of the tab.' },
    { id: 'ca-sheet', after: 'add_trainee', text: 'Add several at once takes a whole class list, and Import from a sheet fills it from an Excel or CSV file.' },
    { id: 'ca-list', when: { shown: '#copyRosterList' }, text: 'Copy the list, beside Course links, copies every name, email and link in three columns, ready for a mail merge.' },
    { id: 'ca-card', when: { all: [{ wide: true }, { shown: '.cardstyle' }] }, text: 'Point at Welcome or Ticket, under The center, to see the real card a course link opens on.' },
    { id: 'ca-move', after: 'move', text: 'On a laptop a trainee can also be dragged onto another trainee, or onto a set\'s heading.' }
  ];
  var tutor = {
    about: 'Course admin, the center\'s room for setting a course up: the Settings tab (the center, the course\'s dates, contacts, rooms, files for trainees, the candidate agreement, Cambridge and the assessor\'s visit), the Assignments and Observations tabs (the wording), and Roster and links (the trainees, their links, PINs and the tutor and assessor links)',
    guide: guide, facts: facts, tips: tips,
    screen: {
      tab: function(){ return ['settings', 'assignments', 'observations', 'roster'].filter(shown)[0] || 'none'; },
      locked: locked, trainees: function(){ return qa(row).length; }, still_to_do: function(){ return qa('.readylist li:not(.ok)').length; },
      saved_by_hand: { text: '#settingsStatus', has: 'Saved at' }, pins_on: function(){ var b = q('#storePinSwitch'); return !!(b && /off/i.test(b.textContent || '')); },
      own_agreement: function(){ return !connectAgr(); }, connect_pre_course_set: { checked: '#preCourseConnect' }, add_box_open: { shown: '#addBox' },
      box_asking: isDialog, demo_course: { exists: '#demoTodayRow:not([hidden])' }
    },
    names: function(){
      var out = [];
      ['#assessorName', '#certSignerName', '#volContactName'].forEach(function(s){ out.push(h.val(s)); });
      String(h.val('#tutorNames') || '').split(',').forEach(function(n){ out.push(n); });
      qa('#tutorContacts .tc-name, #avPick label span').forEach(function(e){ out.push(e.value != null ? e.value : (e.firstChild && e.firstChild.textContent) || ''); });
      qa('#rosterRows .nm').forEach(function(e){ out.push((e.firstChild && e.firstChild.textContent) || ''); });
      try { var r = JSON.parse(localStorage.getItem('connect_roster_v1') || '{}') || {}; Object.keys(r.trainees || {}).forEach(function(k){ out.push((r.trainees[k] || {}).name || ''); }); } catch (e) {}
      return out.filter(Boolean);
    }
  };
  return { tutor: tutor };
});
