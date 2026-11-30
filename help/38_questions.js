/* Help on Questions (38_questions.html), 30 Nov 2026. Tutors only: the questions trainees ask in an input session and
 * the room asks from its own page, read one at a time on the wall or all together in the list. Every label and place
 * here is checked against the page's own script. */
HubHelpGuides.add('38_questions', function(h){
  var q = h.q, qa = h.qa, seen = h.seen;
  var loaded = function(){ return !!h.firstSeen('#full'); };
  var full = function(){ return document.body.classList.contains('full'); };
  var count = function(){ var m = ((q('.bar .count') || {}).textContent || '').match(/(\d+)\s*open\s*·\s*(\d+)/); return m ? { open: +m[1], all: +m[2] } : { open: 0, all: 0 }; };
  var ansWord = function(){ var b = q('#ans'); return b && seen(b) ? (b.textContent || '').trim() : ''; };
  var listView = function(){ return !!q('[data-v="list"][aria-pressed="true"]'); };
  var at = function(){ return (((q('.wall .of') || {}).textContent || '').match(/^\s*(\d+)/) || [])[1] || ''; };   /* which question the wall is on: the 3 of "3 of 7" */
    var roomOpen = function(){ var r = q('#room'); return !!(r && !r.hidden && seen(r)); };
  var onWall = function(){ return !!q('.wall'); };
  var unread = function(){ return /could not be read/.test((q('#app') || {}).textContent || ''); };
  var ansStep = function(first){ return { text: { desktop: (first ? 'Read the question to the room and answer it out loud. Then press Answered, at the bottom right of it.' : 'The next open question is on the wall. Answer it out loud, then press Answered again.'),
      phone: (first ? 'Read the question to the room and answer it out loud. Then press Answered, under it.' : 'The next open question is on the wall. Answer it out loud, then press Answered again.') }, aim: '#ans',
    snap: function(){ return count().open; }, ok: function(s){ return count().open < s; }, skip: function(){ return count().open === 0; } }; };
  var guide = {
    /* the whole job of the page: the wall, a question answered out loud, ticked off, the next one */
    go_through: { for: 'Answer the questions with the room, start to finish: the wall, answer out loud, tick it off, the next one (how do I use this page, where do I start, how do I answer the questions, what do I do here).',
      steps: function(){ return !loaded() || count().open === 0 ? [] : [
      { text: 'Press The wall, at the top left. It shows one question at a time, big.', aim: '[data-v="wall"]', done: onWall, skip: function(){ return onWall() || full(); } },
      { text: 'This question is ticked off already. Press Next, or Previous, until an open one shows.', aim: function(){ var n = q('#next'); return n && !n.disabled ? n : q('#prev'); },
        done: function(){ return ansWord() === 'Answered'; }, skip: function(){ return ansWord() !== 'Put it back'; } },
      ansStep(true),
      ansStep(false)
    ]; }, end: function(){ var n = count().open;
      if (!loaded()) return unread() ? 'The questions could not be read just now, so there is nothing to do here yet. Reload the page, then ask me again.' : 'The questions are still loading. Ask me again in a moment.';
      if (count().all === 0) return 'No questions have been asked yet, so there is nothing to answer. They arrive here by themselves. To let the room ask, press The room\'s link, at the top right, and share it.';
      return n > 0 ? 'That is the way: answer out loud, press Answered, and the wall moves on. ' + n + ' still open. Full screen, at the top right, shows the wall to the room.'
      : 'Every question is answered. They all stay in The list, and Put it back opens one again.'; } },
    answered: { for: 'Tick this one question off as answered (mark it done, I answered it out loud, tick it).', avail: function(){ return ansWord() === 'Answered'; }, steps: [
      { text: { desktop: 'Press Answered, at the bottom right of the question.', phone: 'Press Answered, under the question.' }, aim: '#ans',
        snap: function(){ return count().open; }, ok: function(s){ return count().open < s; } }
    ], end: function(){ return count().open > 0 ? 'It is ticked off. It stays in the list, under its session, and the wall shows the next open one.' : 'It is ticked off. Every question is answered now; they all stay in the list.'; } },
    put_back: { for: 'Open a question again after it was ticked off (undo Answered, put it back).', avail: function(){ return ansWord() === 'Put it back'; }, steps: [
      { text: { desktop: 'Press Put it back, at the bottom right of the question.', phone: 'Press Put it back, under the question.' }, aim: '#ans',
        snap: function(){ return count().open; }, ok: function(s){ return count().open > s; } }
    ], end: 'It is open again.' },
    move: { for: 'Go to the next question or the one before (next, previous, move along the wall).', avail: function(){ var n = q('#next'), p = q('#prev'); return !!((n && !n.disabled) || (p && !p.disabled)); }, steps: [
      /* done when the wall shows another question, by a button or by the arrow keys */
      { text: 'Press Next, under the question, or Previous to go back. The arrow keys do the same.', aim: function(){ var n = q('#next'); return n && !n.disabled ? n : q('#prev'); },
        snap: function(){ return at(); }, ok: function(s){ var t = at(); return !!t && t !== s; } }
    ], end: function(){ return 'This is question ' + (((q('.wall .of') || {}).textContent || '').trim() || 'on the wall') + '. The newest asked is the last.'; } },
    list: { for: 'See every question at once, grouped by the session it came from (the list, all the questions, the answered ones, an earlier session).', avail: function(){ return loaded() && !full() && !listView(); }, steps: [
      { text: 'Press The list, at the top left.', aim: '[data-v="list"]', done: { exists: '[data-v="list"][aria-pressed="true"]' }, skip: { exists: '[data-v="list"][aria-pressed="true"]' } }
    ], end: 'Every question is here, by session, the open ones first.' },
    wall: { for: 'Go back to the wall: one question at a time, big.', avail: function(){ return loaded() && !full() && listView(); }, steps: [
      { text: 'Press The wall, at the top left.', aim: '[data-v="wall"]', done: { exists: '[data-v="wall"][aria-pressed="true"]' }, skip: { exists: '[data-v="wall"][aria-pressed="true"]' } }
    ], end: 'One question at a time is on the wall.' },
    open_one: { for: 'Put one particular question on the wall, from the list (open a question).', avail: function(){ return loaded() && !full() && count().all > 0; }, steps: [
      { text: 'Press The list, at the top left.', aim: '[data-v="list"]', done: { exists: '[data-v="list"][aria-pressed="true"]' }, skip: function(){ return listView() || !!h.firstSeen('[data-open]'); } },
      { text: { desktop: 'Press Open, at the right of the question you want.', phone: 'Press Open, beside the question you want.' }, aim: '[data-open]', done: { shown: '.wall' } }
    ], end: 'It is on the wall.' },
    hear: { for: 'Play a voice question (hear the recording, listen to it).', avail: { shown: '#play' }, steps: [
      /* done when the player is there, or the line that says why it is not (any words: the store's own reason) */
      { text: 'Press Hear it, under the question.', aim: '#play', done: function(){ var a = q('#aslot'); return !!(a && (q('audio', a) || (a.textContent || '').trim())); } }
    ], end: function(){ return h.firstSeen('#aslot audio') ? 'It is playing. The player under it plays it again.' : 'The recording could not be loaded. The line under the button says why. Reload the page and try again.'; } },
    full_screen: { for: 'Show the wall full screen, to share it on Zoom or a projector.', avail: function(){ return loaded() && !full(); }, steps: [
      { text: 'Press Full screen, at the top right.', aim: '#full', done: full }
    ], end: 'The wall fills the screen. To bring the page back, press Escape. If the wall still fills the window, press Escape again.' },
    room_link: { for: 'Let people ask: get the room\'s link and QR code, so the trainees, the room or people on Zoom can send in questions (how do the trainees ask a question, how do people ask, share the link, the code).', avail: function(){ return loaded() && !full(); }, steps: [
      { text: 'Press The room\'s link, at the top right.', aim: '#roomb', done: { shown: '#room #cp' }, skip: { shown: '#room #cp' },
        abort: function(){ var r = q('#room'); return r && !r.hidden && /could not be made/.test(r.textContent || '') ? 'The link could not be made just now. Reload the page and try again.' : null; } },
      { text: 'Press Copy the link, then paste it in the Zoom chat.', aim: '#cp', done: { click: '#cp' } }
    ], end: function(){ var b = q('#cp'); return b && /Copied/.test(b.textContent || '') ? 'The link is copied. Anyone with it can ask a question, by voice or typed. The QR code beside it does the same from a phone.'
      : 'The link is picked out in the box. Press ' + (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '') ? 'Command' : 'Control') + ' and C to copy it. The QR code beside it does the same from a phone.'; } },
    only_mine: { for: 'Show only the questions asked to you (only mine, my questions).', avail: { shown: '#mine' }, steps: [
      { text: 'Press Only mine, at the top. Press it again to see everyone\'s.', aim: '#mine', done: { click: '#mine' } }
    ], end: function(){ var b = q('#mine'); return b && b.getAttribute('aria-pressed') === 'true' ? 'Only the questions asked to you show now, and the ones asked to nobody in particular.' : 'Every question shows again.'; } }
  };
  var facts = [
    function(){ var c = count(); return 'This page is where a tutor reads the questions people asked and answers them out loud. The order is: a question shows on the wall, you answer it to the room, you press Answered, and the wall moves to the next open one.'
      + (!loaded() ? (unread() ? ' Right now the questions could not be read, so there is nothing to do until the page is reloaded.' : '') : c.all === 0 ? ' No questions have been asked yet, so there is nothing to do now.' : c.open === 0 ? ' Every question is answered now, so nothing is waiting.' : ''); },
    function(){ return loaded() && count().all === 0 ? 'No questions yet. They arrive by themselves as they are asked. To let the room ask, press The room\'s link, at the top right, and share the link or the QR code.' : ''; },
    'An answer is not written here. Answers are said out loud to the room; there is no box to type one, and nothing is sent back to the person who asked.',
    'A trainee asks from inside an input session, and anyone else from the room\'s own page. A tutor cannot add a question on this page.',
    'This page is for tutors only. Trainees never see it.',
    'The questions come from two places: trainees asking during an input session, and anyone with the room\'s own link.',
    'The wall shows one question at a time: who asked, when, and the session it came from.',
    'Answered ticks a question off. Nothing is deleted: it stays in the list under its session, and Put it back opens it again.',
    'After Answered, the wall moves to the next open question, if there is one.',
    'There is no way to delete a question here. Answered is a tick, and the question stays.',
    'Next and Previous move along the wall. The left and right arrow keys do the same. The newest question is the last.',
    'The line at the top says how many questions are open and how many there are in all.',
    'New questions arrive by themselves every few seconds. A small count of new ones shows beside the numbers.',
    'The list groups the questions by session, open ones first. Open, beside a question, puts it on the wall.',
    'A voice question has Hear it. Words written from the voice may show, but the recording is the question.',
    'Full screen fills the screen with the wall, which shares well on Zoom. Escape brings the page back; if the wall still fills the window after one press, press Escape again.',
    'The room\'s link makes a link and a QR code for the room\'s own page. Anyone with it can ask by voice or typed, from a phone or a laptop. Their name is asked once.',
    'Only mine shows only when this browser has a tutor name. It hides questions asked to another tutor by name.',
    'Ticking a question off is kept with the course, so every tutor sees it answered.',
    'If the page says the questions could not be read, the course could not be reached. Reload the page.',
    'Back, at the top left, goes to the tutor dashboard.',
    'This page opens from an input session: Show them full screen, under Questions in the session\'s trainer notes.'
  ];
  var tips = [
    { id: 'qw-keys', when: { shown: '#next' }, text: 'The left and right arrow keys move along the wall, so you can keep your eyes on the room.' },
    { id: 'qw-zoom', after: 'full_screen', text: 'Share this window on Zoom while it is full screen. Escape, once or twice, brings the page back.' },
    { id: 'qw-qr', after: 'room_link', text: 'Show the QR code on the screen: people in the room can scan it with a phone and ask from there.' },
    { id: 'qw-list', after: 'list', text: 'Open, beside any question in the list, puts that question straight on the wall.' },
    { id: 'qw-back', after: 'answered', text: 'A question ticked off by mistake comes back with Put it back.' }
  ];
  var names = function(){
    var out = qa('.wall .from b').map(function(b){ return b.textContent || ''; });
    qa('.wall .from .src').forEach(function(s){ var m = /^for (.+)$/.exec((s.textContent || '').trim()); if (m) out.push(m[1]); });   /* the tutor a question was asked to */
    qa('.row .t b').forEach(function(b){ out.push(String(b.textContent || '').split(' · ')[0]); });
    return out.filter(function(n){ return n && !/^Someone$/.test(n); });
  };
  return { tutor: {
    about: 'the "Questions" page, where tutors read the questions trainees asked in an input session and the room asked from its own page: one at a time on the wall, or all of them in the list, and tick each off as answered',
    guide: guide, facts: facts, tips: tips, names: names,
    screen: {
      questions_loaded: loaded, view: function(){ return loaded() ? (listView() ? 'list' : 'wall') : 'not loaded'; },
      open_questions: function(){ return count().open; }, questions_in_all: function(){ return count().all; },
      this_one_answered: function(){ return ansWord() === 'Put it back'; }, voice_question: function(){ return !!h.firstSeen('#play'); },
      full_screen: full, only_mine: function(){ var b = q('#mine'); return !!(b && b.getAttribute('aria-pressed') === 'true'); },
      room_link_open: roomOpen, could_not_read: function(){ return /could not be read/.test((q('#app') || {}).textContent || ''); }
    }
  } };
});
