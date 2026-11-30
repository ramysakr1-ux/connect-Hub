/* Help on the Notebook page (37_notebook.html), 30 Nov 2026. A tutor and a trainee each have one: every note they
 * wrote, shared or sent, and every note that came to them, in one list by day. The sheet that writes a note is
 * hub-notebook.js, the same sheet the green pen opens on every page. Every label and place here is checked against
 * the page's script and that file. */
HubHelpGuides.add('37_notebook', function(h){
  var q = h.q, qa = h.qa, seen = h.seen, firstSeen = h.firstSeen;
  var TUTOR = h.who === 'tutor';
  var sheetNew = '.nbk-sheet.on .nbk-body > textarea';
  var newOpen = function(){ return !!firstSeen(sheetNew); };
  var talkOpen = function(){ return !!firstSeen('.nbk-sheet.on .nbk-thread'); };
  var notes = function(){ return qa('#app .note').length; };
  var openNote = function(){ return q('#app .note.open'); };
  var needName = function(){ return !!firstSeen('#whoIn'); };
  var redSheet = function(){ return !!firstSeen('.nbk-sheet.on.nbk-red'); };
  var goLabel = function(){ var b = firstSeen('.nbk-sheet.on .nbk-body .nbk-btn.go'); return b ? (b.textContent || '').trim() : ''; };
  var filterNow = function(){ var t = q('.tabs .tab.active'); return t ? (t.textContent || '').trim() : ''; };
  /* the note to work on: the open one, or the first of the kind asked for */
  var pick = function(sel){ return function(){ var o = openNote(); return o && (!sel || o.matches(sel)) ? o : firstSeen('#app .note' + (sel || '')); }; };
  var openStep = function(sel, has){
    return { text: 'Click the note. It opens, with what you can do under it.', aim: pick(sel),
      done: function(){ var o = openNote(); return !!(o && (!has || q(has, o))); }, skip: function(){ var o = openNote(); return !!(o && (!has || q(has, o))); } };
  };
  var writeBar = { text: { desktop: 'Press Write, in the bar at the bottom of the page.', phone: 'Press Write, in the bar at the bottom of the screen.' }, aim: '#writeNow',
    done: newOpen, skip: newOpen };
  var writeBox = { text: 'Write the note in the box.', aim: sheetNew, done: { typed: sheetNew, min: 4 }, settle: true };
  var sent = function(){ return talkOpen() || !!firstSeen('.nbk-sheet.on .nbk-saved'); };
  var closed = function(){ return q('.nbk-sheet.on') ? null : 'The sheet was closed, so nothing was kept.'; };
  var guide = {
    /* this page's own way to write: the bar at the foot (the green pen does the same) */
    notebook: { for: 'Write a note, start to finish: open the sheet, write it, save it (how do I write a note, how do I use the notebook, where do I write, where do I start, add a note, a private note to myself).', avail: function(){ return !!q('#writeNow'); }, steps: [
      writeBar, writeBox,
      { text: 'Press Save, under the box. Only me is chosen already.', aim: '.nbk-sheet.on .nbk-body .nbk-btn.go', done: sent, abort: closed }
    ], end: 'It is saved. It is at the top of the list, under today.' },
    filter: { for: 'Show only some of the notes: All, Only mine, ' + (TUTOR ? 'Sent or To me (filter the list, see what was sent to me, find my messages, what the other tutors sent).' : 'Shared or From tutors (filter the list, see what my tutor sent me, find my messages).'), avail: { shown: '.tabs .tab' }, steps: [
      { text: TUTOR ? 'Press All, Only mine, Sent or To me, at the top.' : 'Press All, Only mine, Shared or From tutors, at the top.', aim: '.tabs .tab:not(.active)', done: { click: '.tabs .tab' } }
    ], end: function(){ return 'The list shows ' + (filterNow() || 'All') + '. This browser remembers the choice.'; } },
    open_note: { for: 'Open a note to read all of it and see what can be done with it (read a note, read a message).', avail: function(){ return notes() > 0; }, steps: [
      { text: 'Click the note.', aim: pick(''), done: function(){ return !!openNote(); }, skip: function(){ return !!openNote(); } }
    ], end: 'It is open. Click it again to close it.' },
    edit_note: { for: 'Change the words of a note you wrote (edit, correct a note).', avail: function(){ return !!q('#app .note [data-edit]') || qa('#app .note').some(function(n){ return !n.classList.contains('k-in'); }); }, steps: [
      openStep(':not(.k-in)', '[data-edit]'),
      { text: 'Press Edit, under the note.', aim: function(){ return q('#app .note.open [data-edit]:not([data-edit=""])'); }, done: { shown: '#app textarea.edit' }, skip: { shown: '#app textarea.edit' } },
      { text: 'Change the words in the box.', aim: '#app textarea.edit', done: { value: '#app textarea.edit' }, settle: true },
      { text: 'Press Save, under the box.', aim: '#app [data-save]', done: { all: [{ click: '[data-save]' }, { hidden: '#app textarea.edit' }] } }
    ], end: function(){ return /Not saved/.test((q('#app .lede') || {}).textContent || '') ? 'It was not saved. The line at the top says why.'
      : q('#app .note.open [data-del]') ? 'The box was empty, so the note asks whether to delete it. No keeps it as it was.'
      : 'It is saved. Anyone it was ' + (TUTOR ? 'sent' : 'shared') + ' with gets the new words.'; } },
    delete_note: { for: 'Delete a note you wrote (remove it, throw it away).', avail: function(){ return qa('#app .note').some(function(n){ return !n.classList.contains('k-in'); }); }, steps: [
      openStep(':not(.k-in)', '[data-ask], [data-del]'),
      { text: 'Press Delete, under the note.', aim: function(){ return q('#app .note.open .del[data-ask]'); }, done: { shown: '#app [data-del]' }, skip: { shown: '#app [data-del]' } },
      { text: 'Press Yes, delete it, if you are sure. It is gone for good, and anyone it went to no longer has it. No keeps it.', aim: '#app [data-del]',
        done: { any: [{ all: [{ click: '[data-del]' }, { hidden: '#app [data-del]' }] }, { text: '#app .lede', has: 'Deleted' }] },
        abort: function(){ return !q('#app [data-del]') && !/Deleted/.test((q('#app .lede') || {}).textContent || '') && !q('#app .note.open .ask') ? 'It is kept. Nothing was deleted.' : null; } }
    ], end: 'It is deleted.' },
    share_note: { for: TUTOR ? 'Send a note already written to the other tutors, or to the trainee it is about (send it, take it back to Only me).'
      : 'Share a note already written with your TP group or the whole course, or keep it to yourself again.',
      avail: function(){ return !!q('#app .note [data-connect]') || qa('#app .note').some(function(n){ return n.classList.contains('k-mine') || n.classList.contains('k-out'); }); }, steps: [
      openStep('.k-mine, .k-out', '[data-connect]'),
      { text: TUTOR ? 'Press Send to, under the note.' : 'Press Share with, under the note.', aim: function(){ return q('#app .note.open [data-connect]'); }, done: { shown: '#app [data-menu]' }, skip: { shown: '#app [data-menu]' } },
      { text: TUTOR ? 'Press who it goes to. Only me takes it back.' : 'Press My TP group or The whole course. They can read it as soon as you press. Only me takes it back.',
        aim: '#app [data-menu] [data-scope]', done: { click: '[data-scope]' } }
    ], end: function(){ var l = ((q('#app .lede') || {}).textContent || '').trim();   /* the line itself names people: never read it out */
      return /^Not saved/.test(l) ? 'It did not go. The line at the top says why.' : /^Kept to yourself|^No longer/.test(l) ? 'It is yours alone again.'
        : /^Demo|^Shown as shared/.test(l) ? 'This is a demo, so it stays on this device only.' : /^This note is not on a trainee|^An announcement/.test(l) ? 'It did not go. The line at the top says why.'
        : 'It is done. The line at the top says who has it, and the note\'s edge turns green.'; } },
    conversation: { for: TUTOR ? 'Open the conversation a note belongs to, and reply (answer a trainee or a tutor).' : 'Reply to a tutor\'s note, or open the conversation with your TP group or the course.',
      avail: function(){ return !!q('#app .note.k-in, #app .note.k-out'); }, steps: [
      openStep('.k-in, .k-out', '[data-talk]'),
      { text: 'Press ' + (TUTOR ? 'Reply, or Open the conversation,' : 'Reply, or Open the conversation,') + ' under the note.', aim: function(){ return q('#app .note.open [data-talk]'); }, done: talkOpen, skip: talkOpen },
      { text: 'Write your reply in the box at the bottom.', aim: '.nbk-sheet.on .nbk-reply textarea', done: { typed: '.nbk-sheet.on .nbk-reply textarea', min: 2 }, settle: true,
        skip: function(){ return talkOpen() && !firstSeen('.nbk-sheet.on .nbk-reply textarea'); } },
      { text: 'Press Send. They read it in their notebook.', aim: '.nbk-sheet.on .nbk-reply .nbk-btn.go', done: { click: '.nbk-reply .nbk-btn.go' },
        skip: function(){ return talkOpen() && !firstSeen('.nbk-sheet.on .nbk-reply textarea'); } }
    ], end: function(){ return talkOpen() && !firstSeen('.nbk-sheet.on .nbk-reply textarea') ? 'There is nothing to reply to in this conversation yet.' : 'It is sent. The cross at the top of the sheet closes it.'; } },
    listen: { for: 'Play a voice note (listen to it).', avail: { shown: '#app [data-play]' }, steps: [
      { text: 'Press Listen, on the note.', aim: '#app [data-play]', done: { click: '#app [data-play]' } }
    ], end: 'It plays under the note.' }
  };
  if (TUTOR) {
    guide.to_tutors = { for: 'Write a note to the other tutors, start to finish (message my co-tutor, tell the other tutor something; tutors only, trainees never see it).', avail: function(){ return !!q('#writeNow'); }, steps: [
      writeBar,
      { text: 'Press the second button under the box, the one with the other tutors.', aim: '.nbk-sheet.on .nbk-who button[data-i="1"]', done: { exists: '.nbk-sheet.on .nbk-who button[data-i="1"].on' }, skip: { exists: '.nbk-sheet.on .nbk-who button[data-i="1"].on' } },
      writeBox,
      { text: 'Press Send to, under the box. Only the tutors read it.', aim: '.nbk-sheet.on .nbk-body .nbk-btn.go', done: sent, abort: closed }
    ], end: 'It is sent. The conversation with the other tutors is open on the sheet.' };
    guide.to_trainee = { for: 'Write a message to one trainee, start to finish (message a trainee, send a note to a trainee, tell a trainee something privately, contact a trainee).', avail: function(){ return !!q('#writeNow') && !!(function(){ try { var r = JSON.parse(localStorage.getItem('connect_roster_v1') || 'null'); return r && r.trainees && Object.keys(r.trainees).length; } catch (e) { return 0; } })(); }, steps: [
      writeBar,
      { text: 'Press Message a trainee instead, at the foot of the sheet.', aim: '.nbk-sheet.on .nbk-switch', done: redSheet, skip: redSheet },
      { text: 'Choose the trainee in the list that says Which trainee.', aim: '.nbk-sheet.on .nbk-pick', done: { all: [{ shown: '.nbk-sheet.on.nbk-red' }, { hidden: '.nbk-sheet.on .nbk-pick' }] },
        skip: { all: [{ shown: '.nbk-sheet.on.nbk-red' }, { hidden: '.nbk-sheet.on .nbk-pick' }] } },
      writeBox,
      { text: 'Press the Send to button, under the box. The trainee can read it as soon as you press.', aim: '.nbk-sheet.on .nbk-body .nbk-btn.go', done: sent, abort: closed }
    ], end: 'It is sent. Their reply comes back here and to the green pen.' };
    guide.set_name = { for: 'Give your name, so the notebook opens (the notebook asks for my name).', avail: needName, steps: [
      { text: 'Type or choose your name in the box, the same one the dashboard has.', aim: '#whoIn', done: { any: [{ typed: '#whoIn', min: 2 }, { edited: '#whoIn' }] }, settle: true },
      { text: 'Press Open my notebook.', aim: '#whoGo', done: function(){ return !needName(); } }
    ], end: 'Your notebook is open.' };
  } else {
    guide.share_new = { for: 'Write a note and share it with your TP group or the whole course, start to finish (send a note to my group, post something to my classmates).', avail: function(){ return !!q('#writeNow'); }, steps: [
      writeBar,
      { text: 'Press My TP group or Whole course, under the box.', aim: '.nbk-sheet.on .nbk-who button[data-i="1"]',
        done: function(){ var b = q('.nbk-sheet.on .nbk-who button.on'); return !!b && b.getAttribute('data-i') !== '0'; }, skip: function(){ var b = q('.nbk-sheet.on .nbk-who button.on'); return !!b && b.getAttribute('data-i') !== '0'; } },
      writeBox,
      { text: 'Press the Share button, under the box. They can read it as soon as you press.', aim: '.nbk-sheet.on .nbk-body .nbk-btn.go', done: sent, abort: closed }
    ], end: 'It is shared. The conversation is open on the sheet; the cross at the top closes it.' };
  }
  var common = [
    'A new note is kept the moment Save, Send or Share is pressed on the sheet. A changed note is kept when Save, under it, is pressed.',
    'A note written with the green pen on any page is in this list too, under the day it was written, with the page it was written on.',
    'Write, in the bar at the bottom, opens the sheet for a new note. The round green pen at the bottom right opens the same sheet.',
    'A note opens when it is clicked: what can be done with it is under it. Clicking it again closes it.',
    'The list is by day, newest first. The colored edge of a note says what it is: plain is yours alone, green went to someone, red came from someone.',
    'The buttons at the top filter the list. This browser remembers the choice.',
    'Deleting a note asks first. A deleted note is gone for good, and anyone it went to no longer has it.',
    'A note changed after it was shared is shared again, so the others read the new words.',
    'Opening this page counts everything that came to you as read, so the number on the green pen goes.',
    'On a demo course, what is written stays on this device only.',
    'This page has no Say something line. It is at the foot of the other pages.'
  ];
  var none = function(){ return q('#writeNow') && notes() === 0 ? ' There are no notes in the list yet.' : ''; };
  var tutorFacts = [
    function(){ return 'This page is your notebook: every note you wrote or sent, and every note sent to you, in one list by day. The order is: press Write at the bottom, write the note, choose who it is for, then press Save or Send. Click a note in the list to do more with it.' + none(); },
    'The notebook is for notes and messages only. TP feedback, marking and announcements are not done here. They are on their own pages, from the tutor dashboard: Back, at the top left.'
  ].concat(common).concat([
    'This notebook is yours alone, by your name. The other tutors and the trainees see only the notes you send them.',
    'A note reaches someone only when you send it: to the other tutors, or, for a note written on a trainee\'s page, to that trainee or their TP group.',
    'The sheet for tutors says Tutors only. Trainees never see this. A message to a trainee is a separate, red sheet, opened with Message a trainee instead.',
    'There is no way to send a note to everyone on the course from here. An announcement goes on the noticeboard, on the dashboard.',
    'Notes the other tutors sent you, and questions trainees asked in an input session, have a red edge. To me shows only those. A trainee\'s reply is inside the conversation, and the note says how many replies it has.',
    'Send to, under a note, lists who it can go to. Pressing the other tutors again takes it back from them, and Only me takes it back from everyone.',
    'Every question from the input sessions, and the room\'s, is on the Questions page: Show them full screen, under Questions in the session\'s trainer notes.',
    'A note written on a trainee\'s page can be emailed to them when the course has their email: Email it to and their first name, under the open note. It opens an email; nothing is sent until you send it.',
    'Back, at the top left, goes to the tutor dashboard.'
  ]);
  var traineeFacts = [
    function(){ return 'This page is your notebook: every note you wrote or shared, and every note sent to you, in one list by day. The order is: press Write at the bottom, write the note, choose who it is for, then press Save or Share. Click a note in the list to do more with it.' + none(); },
    'The notebook is for your own notes. The lesson plan, the self-evaluation and the assignments are not written or turned in here. They are on their own pages, from your home page: Back, at the top left. Notes here are not marked.'
  ].concat(common).concat([
    'This notebook is yours alone. Your tutors cannot read it unless you share a note.',
    'A note can be shared with your TP group or with the whole course. Only me takes it back.',
    'A trainee cannot start a message to a tutor. When a tutor writes to you, Reply, under their note, answers it.',
    'A reply to a tutor can be up to 300 characters.',
    'Email it to my tutor, under one of your notes, opens an email to your tutor with the note in it, when the course has your tutor\'s email.',
    'From tutors shows only what tutors and classmates sent to you.',
    'Back, at the top left, goes to your home page.'
  ]);
  var tips = [
    { id: 'nb-pen', text: 'The green pen at the bottom right writes a note from any page, and the note remembers which page it was written on.', when: { shown: '.nbk-arc' } },
    { id: 'nb-click', after: 'open_note', text: 'Click a note again to close it.' },
    { id: 'nb-filter', after: 'notebook', text: 'Only mine, at the top, shows just the notes kept to yourself.' },
    { id: 'nb-edge', when: { shown: '#app .note' }, text: 'A green edge means the note went to someone; a red edge means it came from someone.' }
  ];
  var tutorTips = tips.concat([{ id: 'nb-red', after: 'to_trainee', text: 'The red sheet is the only way to a trainee, so a remark meant for the tutors cannot reach a trainee by mistake.' }]);
  var traineeTips = tips.concat([{ id: 'nb-email', after: 'open_note', text: 'Email it to my tutor, under your own note, opens an email to your tutor with the note in it.' }]);
  var names = function(){
    var out = [];
    try { var r = JSON.parse(localStorage.getItem('connect_roster_v1') || 'null'); Object.keys((r && r.trainees) || {}).forEach(function(k){ if (r.trainees[k] && r.trainees[k].name) out.push(r.trainees[k].name); }); } catch (e) {}
    try { var cs = JSON.parse(localStorage.getItem('connect_course_settings') || 'null') || {}; (window.hubTutorNames ? hubTutorNames(cs) : String(cs.tutorNames || '').split(/[,\n;]+/)).forEach(function(n){ if (n) out.push(String(n).trim()); }); } catch (e) {}
    return out;
  };
  var screen = {
    notes_listed: notes, a_note_open: function(){ return !!openNote(); }, writing_a_note: newOpen, conversation_open: talkOpen,
    filter: filterNow, notes_from_others: function(){ return qa('#app .note.k-in').length; }, notes_sent_or_shared: function(){ return qa('#app .note.k-out').length; },
    voice_notes: function(){ return qa('#app [data-play]').length; }, sheet_button: function(){ var l = goLabel(); return /^(Save|Saved|Send|Share)/.test(l) ? l.split(' ')[0] : ''; }
  };
  if (TUTOR) { screen.needs_your_name = needName; screen.message_to_a_trainee = redSheet; }
  return {
    tutor: { about: 'the tutor\'s "Notebook" page: one list, by day, of the notes the tutor wrote, sent to the other tutors or to a trainee, and the notes that came to them, with a bar at the bottom to write a new one',
      guide: guide, facts: tutorFacts, tips: tutorTips, names: names, screen: screen },
    trainee: { about: 'the trainee\'s own "Notebook" page: one list, by day, of the notes they wrote, the ones they shared with their TP group or the course, and the notes tutors and classmates sent them, with a bar at the bottom to write a new one',
      guide: guide, facts: traineeFacts, tips: traineeTips, names: names, screen: screen }
  };
});
