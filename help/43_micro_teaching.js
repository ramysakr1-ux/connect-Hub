/* Help on Micro-teaching (43_micro_teaching.html), 30 Nov 2026. On a day whose timetable has a session called
 * Micro-teaching, the trainees teaching next rehearse their lesson to the rest of their group. A watcher taps Saw it or
 * Not yet on a short list of what to look for, may add four short notes, and sends them to that classmate; a rehearser
 * reads what was sent on their own card. Tutors read every note. Nothing here is assessed. */
HubHelpGuides.add('43_micro_teaching', function(h){
  var q = h.q, qa = h.qa, seen = h.seen;
  /* The page draws itself again on every tap, so the button pressed is gone by the time a click is looked at. The
     guide keeps its own note of the last press of each kind, and a step is done when one came after it began. */
  var last = { day: 0, tick: 0, send: 0 };
  document.addEventListener('click', function(e){ var t = e.target; if (!t || !t.closest) return;
    if (t.closest('[data-day]')) last.day = Date.now(); if (t.closest('[data-tick]')) last.tick = Date.now(); if (t.closest('[data-send]')) last.send = Date.now(); }, true);
  var since = function(k){ return { snap: function(){ return Date.now(); }, ok: function(s){ return last[k] >= s; } }; };
  var days = function(){ return qa('#app .days button[data-day]').length; };
  var noDays = function(){ return /No micro-teaching on the timetable yet/.test((q('#app .empty') || {}).textContent || ''); };
  var watching = function(){ return qa('#app .mcard:not(.me)').length; };
  var mine = function(){ return !!q('#app .mcard.me'); };
  var ticked = function(){ return qa('#app .mcard:not(.me) .yn button.on').length; };
  var noted = function(){ return h.textLen('#app textarea[data-k]'); };
  var dayStep = function(){ var s = since('day');
    return { text: 'Click the day you want, in the row of days under the title.', aim: '#app .days button[data-day]:not(.on)', snap: s.snap, ok: s.ok }; };
  var tickStep = function(){ var s = since('tick');
    return { text: 'Tap Saw it or Not yet beside a point, on the card of the classmate who is rehearsing.', aim: '#app .mcard:not(.me) [data-tick]', snap: s.snap, ok: s.ok }; };
  var backStep = { text: 'Press Back, at the top left.', aim: '#back', done: { click: '#back' } };

  var trainee = {
    about: 'the Micro-teaching page for a trainee: on a rehearsal day, the trainees teaching next rehearse their lesson to the rest of their TP group. A watcher marks a short list of what to look for and sends notes to that classmate; a rehearser reads what the group sent on their own card. Nothing here is assessed',
    guide: {
      /* the whole job for a watcher (30 Nov 2026): mark, a note if wanted, send */
      give_feedback: { for: 'Give a classmate feedback on their rehearsal from start to finish: mark what you saw, add a note, send it (how do I do this, what do I do here, where do I start, how does micro-teaching work).',
        avail: { exists: '#app .mcard:not(.me) [data-tick]' },
        steps: function(){ var t0 = Date.now(), s = since('send'); return [
          tickStep(),
          { text: 'Add a note if you want one: click a box under Notes, if you want them, on their card, and write. Or go straight on and press Send to and their name.', aim: '#app .mcard:not(.me) textarea[data-k]',
            snap: function(){ return { t: Date.now(), n: noted() }; }, ok: function(x){ return noted() >= x.n + 6 || last.send >= x.t; }, settle: 1500 },
          { text: 'Press Send to and their name, at the foot of their card. Only they and the tutors will see it.', aim: '#app [data-send]', snap: s.snap, ok: s.ok, skip: function(){ return last.send >= t0; } }
        ]; },
        end: function(){ var m = qa('#app [data-msg]').map(function(e){ return e.textContent || ''; }).join(' ').trim(); return m ? 'It did not go: ' + m : 'If it went, the card says Sent. Do the same on the card of each classmate who rehearses.'; } },
      pick_day: { for: 'Look at another micro-teaching day.', avail: { exists: '#app .days button[data-day]:not(.on)' },
        steps: [dayStep()], end: 'That day is open.' },
      mark: { for: 'Mark what I saw in a classmate\'s rehearsal (Saw it, Not yet).', avail: { exists: '#app .mcard:not(.me) [data-tick]' },
        steps: [tickStep()], end: 'Marked. Tap it again to clear it. Send it when you are ready.' },
      note: { for: 'Write a note for a classmate about their rehearsal (instructions, timing, one thing that worked, a suggestion).', avail: { exists: '#app textarea[data-k]' },
        steps: [{ text: 'Click a box under Notes, if you want them, on the classmate\'s card, and write.', aim: '#app textarea[data-k]', done: { typed: '#app textarea[data-k]', min: 6 }, settle: true }],
        end: 'It is kept in this browser. Nobody sees it until you press Send to and their name.' },
      send: { for: 'Send my notes to the classmate who rehearsed, before they teach.', avail: { exists: '#app [data-send]' },
        steps: function(){ var s = since('send'); return [
          { text: 'First write a note in a box on their card, or tap Saw it or Not yet beside a point.', aim: '#app textarea[data-k]', snap: since('tick').snap,
            ok: function(x){ return last.tick >= x || noted() > 0; }, settle: 1500, skip: function(){ return ticked() > 0 || noted() > 0; } },
          { text: 'Press Send to and their name, at the foot of their card. Only they and the tutors will see it.', aim: '#app [data-send]', snap: s.snap, ok: s.ok }
        ]; },
        end: function(){ var m = qa('#app [data-msg]').map(function(e){ return e.textContent || ''; }).join(' ').trim(); return m ? 'It did not go: ' + m : 'If it went, the card says Sent.'; } },
      back: { for: 'Go back to the home page.', steps: [backStep], end: 'This is your home page. Help is there too.' }
    },
    facts: [
      'This page is for the rehearsal before teaching. The order for a watcher: watch a classmate rehearse, tap Saw it or Not yet beside each point, add a note if you want, then press Send to and their name. A rehearser only reads.',
      function(){ if (noDays()) return 'There is nothing to do here yet: the timetable has no micro-teaching day, so there is nobody to watch and no notes to send. When the tutors put a session called Micro-teaching on the timetable, that day appears here.';
        if (!watching() && !mine()) return 'There is nobody to watch on this day. The line on the page says why.';
        return watching() ? 'What to do next: on each card under You are watching, mark the points as you watch, then press Send to and their name.' : 'What to do next: read what your group sent, on your own card, before you teach.'; },
      'Nothing is turned in to a tutor here, and nothing is marked. The lesson plan is not written here: it is on its own page, opened from your home.',
      'A day has micro-teaching when the timetable has a session called Micro-teaching on it.',
      'The trainees rehearsing are the ones teaching that day in your TP group, in the order of the TP points. Nobody types a name.',
      function(){ return mine() ? 'You are rehearsing on this day. Your card is under You are rehearsing, and what your group sends appears on it, before you teach.' : 'If you are rehearsing, your card shows what your group sends you, before you teach.'; },
      'Each lesson has a short list of what to watch for: points for this lesson\'s own stages, and points on classroom management for this stage of the course. Each carries the code of a CELTA criterion.',
      'Tap Saw it or Not yet beside a point. Tapping it again clears it.',
      'The four notes are optional: instructions, timing, one thing that worked, and one question or suggestion.',
      'Send needs at least one point marked, or a note. Only that classmate and the tutors see what is sent.',
      'What is sent can be read straight away. Nothing here is assessed, and it never goes into the CELTA 5.',
      'Notes not sent yet are kept in this browser only. After Send, the card says Sent; change something and Send again to send the new version.',
      'The row of days under the title switches between the micro-teaching days. The day marked today is today.',
      'A lesson with no TP point yet says so. The last two TPs are planned by the trainees themselves, on the TP planning grid.',
      'Send to and the classmate\'s name is at the foot of each card under You are watching.',
      'Under You are watching are the classmates rehearsing in your own TP group. On a day you rehearse, your own lesson is under You are rehearsing instead.',
      'The TP points do not say who teaches that day yet means your group\'s TP points have no teaching order for that day. Your tutors set it.',
      'Each point carries the code of a CELTA criterion, with the criterion\'s words under it.'
    ],
    tips: [
      { id: 'mt-tap', after: 'mark', text: 'Tap Saw it or Not yet as you watch. A note is optional.' },
      { id: 'mt-before', when: { exists: '#app .mcard.me' }, text: 'Read what your group sent before you teach. It is on your own card.' },
      { id: 'mt-only', when: { exists: '#app [data-send]' }, text: 'Only the classmate and the tutors see what you send.' }
    ],
    screen: { micro_days: days, no_micro_on_timetable: noDays, rehearsing_today: mine, cards_to_watch: watching, points_marked: ticked,
      sent: function(){ return qa('#app .mcard .sent').filter(function(e){ return /Sent/.test(e.textContent || ''); }).length; } },
    names: function(){ return qa('#app .mcard h2, #app .note .by, #app [data-send]').map(function(e){ return (e.textContent || '').replace(/ is rehearsing$/, '').replace(/^(From|Send to) /, ''); }); }
  };
  var tutor = {
    about: 'the Micro-teaching page for a tutor: on a rehearsal day, each TP group\'s trainees who teach next rehearse their lesson to their group; the tutor sees, group by group, what to watch for in each lesson and every note the watchers sent',
    guide: {
      pick_day: { for: 'Look at another micro-teaching day.', avail: { exists: '#app .days button[data-day]:not(.on)' }, steps: [dayStep()], end: 'That day is open.' },
      back: { for: 'Leave this page.', steps: [backStep], end: 'Help is on that page too.' }
    },
    facts: [
      'A tutor reads on this page and has nothing to fill in. The order: choose the day in the row of days, then read, group by group, what to watch for in each lesson and the notes the group sent.',
      function(){ return noDays() ? 'Where to start, and what to do next: nothing can be done here yet, because the timetable has no micro-teaching day. To make one, add a session called Micro-teaching on the timetable page, then publish.' : 'There is no next step here for a tutor. The trainees send the notes, and the tutor reads them.'; },
      'A tutor cannot send a note or mark a point on this page. Only the trainees watching do that. TP feedback is written on the TP feedback form, from the tutor dashboard.',
      'A day has micro-teaching when the timetable has a session called Micro-teaching on it.',
      'The trainees rehearsing are the ones teaching that day in each TP group, in the order of the TP points.',
      'Each group has its own heading. Under each trainee rehearsing: what to watch for, and the notes their group sent.',
      'No notes sent yet means nobody in the group has sent that trainee anything for this day.',
      'The watch-for points carry the code of a CELTA criterion, with the criterion\'s words under each point.',
      'The trainees send the notes; tutors read them all here. They are not assessed and never go into the CELTA 5.',
      'The row of days under the title switches between the micro-teaching days.',
      'The TP points do not say who teaches that day yet means the group\'s TP points have no teaching order for it.'
    ],
    tips: [
      { id: 'mt-u-code', when: { exists: '#app .cd' }, text: 'The words of each criterion are under its point, so the codes need no looking up.' },
      { id: 'mt-u-tt', when: noDays, text: 'A session called Micro-teaching on the timetable makes that day a rehearsal day here.' }
    ],
    screen: { micro_days: days, no_micro_on_timetable: noDays, groups: { count: '#app h2.grp' }, rehearsing: { count: '#app .mcard' }, notes_sent: { count: '#app .note' } },
    names: function(){ return qa('#app .mcard h2, #app .note .by').map(function(e){ return (e.textContent || '').replace(/ is rehearsing$/, '').replace(/^From /, ''); }); }
  };
  /* the assessor's and a volunteer student's links open the page, but nothing on it is theirs to do */
  var assessor = { about: 'the Micro-teaching page, where trainees rehearse their next lesson to their TP group and send each other short notes; it is not assessed, and the assessor has nothing to do on it',
    guide: {}, facts: ['Micro-teaching is the trainees\' rehearsal before they teach. They watch each other and send short notes. Nothing here is assessed, and it never goes into the CELTA 5.',
      'The assessor has nothing to read or do on this page. The notes go only to the trainee and the tutors.'], tips: [], screen: { no_micro_on_timetable: noDays } };
  var volunteer = { about: 'the Micro-teaching page, a page for the trainee teachers; a volunteer student has nothing to do on it',
    guide: {}, facts: ['This page is for the teachers in training. They try out their lessons with each other here.', 'There is nothing for a student to do on this page. Open the link you were sent again to go to your own page.'], tips: [], screen: {} };
  return { trainee: trainee, tutor: tutor, assessor: assessor, volunteer: volunteer };
});
