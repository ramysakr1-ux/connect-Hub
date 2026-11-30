/* Help on Written assignments (9_assignment_submission.html), 30 Nov 2026: the trainee writes and submits each written
 * assignment here, reads it when it comes back, and resubmits. A tutor reaches the same page only as Trainee view
 * (?view=trainee), empty and read-only. Help explains where things are and how the page works; it never writes, checks,
 * rewords or judges the assignment, and never says whether it will pass. */
HubHelpGuides.add('9_assignment_submission', function(h){
  var q = h.q, qa = h.qa, seen = h.seen, phone = h.phone, active = h.active, firstSeen = h.firstSeen;
  var txt = function(sel){ var e = q(sel); return e ? String(e.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
  var BOX = '#app textarea[data-role="text"]:not([disabled]), #app textarea[data-role="texth"]:not([disabled]), #app textarea[data-role="field"]:not([disabled])';
  var CHIP = '#app .chip:not(.picked):not(.disabled):not([disabled])';
  var btn = function(){ return q('#submitBtn'); };
  var label = function(){ return txt('#submitBtn') || 'Submit'; };
  var inBar = function(){ var b = btn(); return !!(b && b.closest('#rtBar')); };
  var submitWhere = function(){ return inBar() ? 'in the bar at the foot of the screen' : phone() ? 'at the very bottom of the page' : 'at the bottom right of the page'; };
  var lockedNow = function(){ return seen(q('.locked-banner.sent')); };
  var stageWord = function(){
    var b = txt('.locked-banner.sent'), o = txt('#app .rt-out');
    if (o) return o;                                                   /* Pass, Resubmission needed, Returned unmarked, Fail */
    if (/closed/i.test(b)) return 'closed';
    if (/Resubmitted/.test(b)) return 'resubmitted, with the tutor';
    if (/Submitted/.test(b)) return 'submitted, with the tutor';
    return btn() ? 'open, not submitted yet' : 'none';
  };
  var psOpen = function(){ var p = q('#preSubmit'); return !!(p && !p.hidden && seen(p)); };
  var declChecks = function(){ return qa('#app [data-role="decl-check"]'); };
  var aiYes = function(){ var y = q('#app [data-role="ai"][value="yes"]'); return !!(y && y.checked); };
  var aiAnswered = function(){ return qa('#app [data-role="ai"]').some(function(r){ return r.checked; }); };
  var filled = function(sel){ var e = q(sel); return !!(e && String(e.value || '').trim()); };
  var place = { desktop: 'beside the box', phone: 'under the box' };
  var picker = function(){ return qa('#picker button').map(function(b){ return (b.textContent || '').trim(); }).filter(Boolean); };

  /* the assignment can be written and sent: a draft, a resubmission asked for, or work returned unmarked, before its date */
  var why = function(){ return txt('#emptyHint'); };
  var open = function(){ var b = btn(); return !!(b && seen(b)) && !lockedNow() && !/closed/i.test(why()) && !!(firstSeen(BOX) || firstSeen(CHIP)); };
  var nothingYet = function(){ return /Nothing written|Nothing is changed/.test(why()); };
  var liveChecks = function(){ return declChecks().filter(function(c){ return !c.disabled; }); };
  var allTicked = function(){ return liveChecks().every(function(c){ return c.checked; }); };
  var foldShut = function(sel){ var d = q(sel); return !!(d && !d.open); };

  var declSteps = function(){
    var steps = declChecks().map(function(c, k){
      return { text: k === 0 ? 'Tick the first line of the declaration, near the end of the page, if it is true.' : 'Tick the next line of the declaration, if it is true.',
        aim: function(){ return declChecks()[k]; }, done: function(){ var e = declChecks()[k]; return !!(e && e.checked); }, skip: function(){ var e = declChecks()[k]; return !!(e && e.checked); } };
    });
    if (q('#app [data-role="ai"]')) steps.push(
      { text: 'Choose Used AI or Did not use AI. The answer is yours.', aim: '#app [data-role="ai"]', done: aiAnswered, skip: aiAnswered },
      { text: 'Write which AI tool you used.', aim: '#app [data-role="aitool"]', done: { typed: '#app [data-role="aitool"]', min: 2 }, settle: true, skip: function(){ return !aiYes() || filled('#app [data-role="aitool"]'); } },
      { text: 'Choose what you used it for.', aim: '#app [data-role="aipurpose"]', done: function(){ return filled('#app [data-role="aipurpose"]'); }, skip: function(){ return !aiYes() || filled('#app [data-role="aipurpose"]'); } },
      { text: 'Write what you checked or changed.', aim: '#app [data-role="aichecked"]', done: { typed: '#app [data-role="aichecked"]', min: 8 }, skip: function(){ return !aiYes() || filled('#app [data-role="aichecked"]'); }, settle: true }
    );
    return steps;
  };

  var trainee = {
    about: 'Written assignments: the trainee writes each written assignment here (FOL, LRT, LSRT, LFC), with the brief and the marking criteria, ticks the declaration and submits it; reads the tutor\'s marking when it comes back; and resubmits once if asked',
    guide: {
      /* THE TWO MAIN JOBS (Ramy, 30 Nov 2026: "the trainee would say, how do I submit this assignment"): write it, then
         submit it. Each is a walk from start to finish. Help shows where and how; the words are the trainee's own. */
      how_to_do: { for: 'Write this assignment, from the brief to the sections (how do I do this assignment, how do I start, where do I begin, how does this page work, take me through it).', avail: open, steps: [
        { text: 'Press Click here before you start, near the top, and read the brief.', aim: 'details.task-fold > summary', done: { open: 'details.task-fold' }, skip: function(){ return !foldShut('details.task-fold'); } },
        { text: 'This assignment asks you to choose. Press an item to pick it.', aim: CHIP, snap: function(){ return qa('#app .chip.picked').length; }, ok: function(n){ return qa('#app .chip.picked').length > n; },
          skip: function(){ return !firstSeen(CHIP) || qa('#app .chip.picked').length > 0; } },
        { text: 'Click into the box under the first section you want to write.', aim: BOX, done: { focus: BOX }, skip: { focus: BOX } },
        { text: 'Write your answer in your own words. It saves by itself. Every section has its own box.', aim: function(){ var a = active(); return a && a.matches && a.matches(BOX) ? a : firstSeen(BOX); },
          snap: function(){ return h.textLen(BOX); }, ok: function(n){ return h.textLen(BOX) >= n + 8; }, settle: 3000 }
      ], end: 'That is how each section is written, and all of it saves by itself. When every section is done, ask me how to submit it.' },
      submit: { for: 'Submit the assignment to my tutor from start to finish: the declaration, the AI question, then Submit or Resubmit (how do I submit this, hand it in, turn it in, send it to my tutor).', avail: open,
        steps: function(){
          if (nothingYet()) return [
            { text: function(){ return /changed/.test(why()) ? 'Nothing is changed yet, so ' + label() + ' is off. Write in the box of a section you are reworking.' : 'Nothing is written yet, so ' + label() + ' is off. Write your answer in the boxes first.'; },
              aim: function(){ var a = active(); return a && a.matches && a.matches(BOX) ? a : firstSeen(BOX); }, snap: function(){ return h.textLen(BOX); }, ok: function(n){ return h.textLen(BOX) >= n + 8; }, settle: 3000 }
          ];
          return [
            { text: 'Tick each line of the declaration, near the end of the page, if it is true.', aim: function(){ return liveChecks().filter(function(c){ return !c.checked; })[0] || liveChecks()[0]; },
              ok: allTicked, skip: function(){ return !liveChecks().length || allTicked(); } }
          ].concat(declSteps().slice(declChecks().length), [
            { text: function(){ return 'Press ' + label() + ', ' + submitWhere() + '. It goes to your tutor, and the page locks.'; }, aim: '#submitBtn',
              done: function(){ return psOpen() || lockedNow(); } },
            { text: 'Lite found something worth a look, and the box lists it. Press Submit anyway, or Go back and look.', aim: '#psGo',
              done: function(){ return !psOpen(); }, skip: function(){ return !psOpen(); } }
          ]);
        },
        end: function(){ var b = btn(); return lockedNow() ? 'It is submitted. The page says it is waiting on your tutor.'
          : b && b.disabled ? 'When every section is written, ask me again. I will take you through the declaration and ' + label() + '.'
          : 'It is not submitted yet. Press ' + label() + ' when you are ready.'; } },
      switch_assignment: { for: 'Open another assignment (FOL, LRT, LSRT, LFC, change assignment).', avail: { exists: '#picker button:not(.active)' }, steps: [
        { text: function(){ var p = picker(); return 'Press the assignment\'s name, at the top left' + (p.length ? ': ' + p.join(', ') : '') + '.'; }, aim: '#picker button:not(.active)', done: { click: '#picker button' }, reload: 'That assignment is open.' }
      ], end: 'That assignment is open.' },
      before_you_start: { for: 'Read the brief: what the assignment asks (the task, Click here before you start, instructions).', avail: function(){ var d = q('details.task-fold'); return !!(d && !d.open); }, steps: [
        { text: 'Press Click here before you start, near the top.', aim: 'details.task-fold > summary', done: { open: 'details.task-fold' } }
      ], end: 'The brief is open. Pressing its title again folds it.' },
      criteria: { for: 'See the marking criteria: what the tutor marks (how it is graded, the criteria).', avail: function(){ var d = q('details.crit-fold'); return !!(d && !d.open); }, steps: [
        { text: 'Press What your tutor marks, near the top.', aim: 'details.crit-fold > summary', done: { open: 'details.crit-fold' } }
      ], end: 'The criteria are open.' },
      example: { for: 'See a worked example of a section.', avail: function(){ return !!firstSeen('.wex-btn') && !q('.wex-box.open'); }, steps: [
        { text: 'Press See a worked example, in the section.', aim: '.wex-btn', done: { exists: '.wex-box.open' } }
      ], end: 'The example is open. It is there to show the shape of an answer, and must not be copied.' },
      write: { for: 'Write in a section of the assignment (answer, type my answer, where do I write).', avail: function(){ return !!firstSeen(BOX); }, steps: [
        { text: 'Click into the box under the section you want to write.', aim: BOX, done: { focus: BOX }, skip: { focus: BOX } },
        { text: 'Write your answer. It saves by itself.', aim: function(){ var a = active(); return a && a.matches && a.matches(BOX) ? a : firstSeen(BOX); },
          snap: function(){ return h.textLen(BOX); }, ok: function(s){ return h.textLen(BOX) >= s + 8; }, settle: 3000 }
      ], end: 'It is saved. Saved shows beside Submit for a moment.' },
      pick_items: { for: 'Choose the items for the assignment (pick the grammar item, the vocabulary, the language items).', avail: function(){ return !!firstSeen(CHIP); }, steps: [
        { text: 'Press an item to pick it. Pressing it again takes it off.', aim: CHIP, snap: function(){ return qa('#app .chip.picked').length; }, ok: function(s){ return qa('#app .chip.picked').length > s; } }
      ], end: function(){ var f = q('#app .card.fill h2'); var l = f ? String(f.textContent || '').trim() : ''; return 'It is picked. The boxes for it appear ' + (l ? 'under ' + l : 'in the section after it') + '.'; } },
      attach: { for: 'Attach material: a file, a folder or a link (upload, add my materials, Google Drive).', avail: { shown: '[data-role="am-open"]' }, steps: [
        { text: function(){ return 'Press ' + (txt('[data-role="am-open"]') || 'Attach material') + ', in the Declaration card near the end.'; }, aim: '[data-role="am-open"]', done: { shown: '[data-role="am-menu"]' }, skip: { shown: '[data-role="am-menu"]' } },
        { text: function(){ return firstSeen('[data-am="device"]') ? 'Press A link. From this device or From my Google Drive opens Google\'s window instead.' : 'Press A link.'; }, aim: '[data-am="link"]', done: { shown: '[data-role="am-linkrow"]' } },
        { text: 'Paste the link to your folder in the box.', aim: '#amLinkNew', done: { typed: '#amLinkNew', min: 8 }, settle: true },
        { text: 'Press Attach, beside the link.', aim: '[data-role="am-attach"]', done: { click: '[data-role="am-attach"]' } }
      ], end: function(){ var m = txt('[data-role="am-msg"]'); return m ? 'It is not attached. The line under it says why.' : 'It is attached and saved. Set the folder to anyone with the link can view, or your tutor cannot open it.'; } },
      declaration: { for: 'Fill in the declaration at the end (tick the boxes, the AI question, say it is my own work).', avail: function(){ return declChecks().some(function(c){ return !c.disabled; }) || qa('#app [data-role="ai"]').some(function(r){ return !r.disabled; }); },
        steps: declSteps, end: 'The declaration is done. The line beside Submit says if anything else is missing.' },
      start_resubmission: { for: 'Start the resubmission, or submit again work that came back (rework it, redo it).', avail: { shown: '[data-role="rt-go"]' }, steps: [
        { text: function(){ return 'Press ' + (txt('[data-role="rt-go"]') || 'Start the resubmission') + ', at the top. It goes down to the first section to rework.'; }, aim: '[data-role="rt-go"]', done: { click: '[data-role="rt-go"]' } }
      ], end: function(){ return q('#app textarea.resub') ? 'Write in the boxes of the sections you are changing. A box left empty is sent as it was.' : 'Change what your tutor asked for, then press ' + label() + ' at the bottom of the page.'; } },
      copy_first: { for: 'Copy my first answer into the resubmission box, to change it there.', avail: function(){ return !!firstSeen('[data-role="copyfirst"]:not([disabled])'); }, steps: [
        { text: function(){ var b = firstSeen('[data-role="copyfirst"]:not([disabled])'); return 'Press ' + (b ? (b.textContent || '').trim() : 'Start the resubmission from it') + ', under your first answer.'; }, aim: '[data-role="copyfirst"]:not([disabled])', done: { click: '[data-role="copyfirst"]' } }
      ], end: 'Your first answer is in the box, ready to change.' },
      open_record: { for: 'Open the marked record of the assignment (the tutor\'s marks, my record, the comments on my text).', avail: function(){ return !!firstSeen('#app a[href^="11_assignment_record"]'); }, steps: [
        { text: function(){ var a = firstSeen('#app a[href^="11_assignment_record"]'); return 'Press ' + (a ? (a.textContent || '').trim() : 'Open the record') + (a && a.classList.contains('rt-cta') ? (window.innerWidth <= 700 ? ', under the result at the top.' : ', at the top right.') : '.'); }, aim: '#app a[href^="11_assignment_record"]', done: { click: '#app a[href^="11_assignment_record"]' } }
      ], end: 'The record is open. Help is on that page too.' },
      look_back: { for: 'Look back over the course for Lessons from the Classroom (my feedback, what my tutors said, my observations).', avail: function(){ var d = q('#lfcBack'); return !!(d && !d.open); }, steps: [
        { text: 'Press Look back over your course, at the top.', aim: '#lfcBack > summary', done: { open: '#lfcBack' } }
      ], end: 'It is open. Inside are what your tutors said, your classmates\' notes and your observation sheets, each one folded. Nothing is copied into your answer.' },
      interviews: { for: 'Read the student interview notes for Focus on the Learner.', avail: function(){ var d = q('#folIv'); return !!(d && !d.open); }, steps: [
        { text: 'Press From the student interviews, near the top.', aim: '#folIv > summary', done: { open: '#folIv' } }
      ], end: 'The interview notes are open.' },
      home: { for: 'Go back (to the home page, or the page this was opened from).', steps: [
        { text: 'Press Back, at the top left.', aim: 'a.back', done: { click: 'a.back' } }
      ], end: 'You are back on the page this was opened from, or the home page. Help is there too.' }
    },
    facts: [
      'This page is where you write and submit each written assignment. The order of the work: read the brief under Click here before you start, write each section in its box, tick the declaration at the end and answer the AI question, then press Submit.',
      'Only the written assignments are on this page. Lesson plans, TP feedback and the rest of the course open from the home page: press Back, at the top left.',
      'There is no Save button. Everything written saves by itself, and Saved shows beside Submit for a moment.',
      'Nothing reaches the tutor until Submit is pressed.',
      'Submit stays off until something is written and the declaration is complete: every line ticked, and the AI question answered (with Used AI, also Which tool, Purpose, and What you checked or changed). The line beside Submit says what is missing.',
      'Before it sends, Lite reads the work and may list things worth a look, such as the word count or the bibliography. Go back and look returns to the page; Submit anyway sends it. It never stops a submission.',
      'After Submit the page locks and says it is waiting on the tutor. It cannot be changed until the tutor returns it.',
      'The tutor\'s marks and comments show only once the assignment is returned.',
      'Pass means the assignment is finished and in the portfolio. Resubmission needed means rework the sections marked Rework this section and send it again: there is one resubmission.',
      'Returned unmarked means the tutor sent it back without marking it. Fix what they asked for, then press Submit again. When the first submission comes back unmarked, it does not use the one resubmission.',
      'Fail means the assignment is closed and marked, with the tutor\'s comments on the page. Ask the tutor what happens next.',
      'Pass (on resubmission) means the resubmission passed. The assignment is finished.',
      'On a resubmission the first submission stays as it was. Write in the boxes of the sections being changed. A box left empty is sent with its first answer.',
      'On a resubmission, Resubmit is in the bar at the foot of the screen, with what is left to do beside it.',
      'Where the course gives a deadline, a pill under the title says Due and the date. After it the pill says Closed and Submit is off: ask the tutor to open it.',
      'Where the course sets a word range, the meter under the title counts the words as they are written.',
      'The assignments are listed at the top left in the center\'s order. One that the course has not given yet is not listed.',
      'Attach material, in the Declaration card, adds up to five files from this device or Google Drive where that is switched on, or one link to a folder. A folder must be set to anyone with the link can view.',
      'See a worked example shows the shape of an answer. It must not be copied.',
      'Assignment 5 is not one of the four. It is listed only if a tutor sets it after a plagiarism finding.',
      'Typing a slash at the start of a word in a box offers phonemic symbols. The small /ə/ tab, which shows on the box while it has the cursor, opens the whole set.',
      function(){
        var w = stageWord(), rec = !!firstSeen('#app a[href^="11_assignment_record"]'), more = !!q('#picker button:not(.active)');
        var other = more ? ' Another assignment opens from its name at the top left.' : '';
        if (/^(Pass|Fail)/.test(w) || w === 'closed') return 'This assignment is finished: it was submitted and marked, and the result is ' + (w === 'closed' ? 'on the page' : w) + '. Nothing more can be written, attached or submitted on it.' + (rec ? ' Open the record shows the marks.' : '') + other;
        if (/with the tutor/.test(w)) return 'This assignment is ' + w + '. Nothing can be written, attached, changed or submitted again until the tutor returns it. There is nothing to do on it now.' + other;
        if (/^Resubmission needed/.test(w)) return 'This assignment came back as Resubmission needed. What to do next: ' + (firstSeen('[data-role="rt-go"]') ? 'press Start the resubmission, at the top, then ' : '') + 'rework the sections marked Rework this section, and press Resubmit, in the bar at the foot.';
        if (/^Returned unmarked/.test(w)) return 'This assignment came back unmarked. What to do next: fix what the tutor asked for, then press Submit again.';
        if (w === 'none') return '';
        return 'This assignment is open and not submitted yet. What to do next: ' + (nothingYet() ? 'write each section in its box.' : why() ? 'finish the declaration at the end, then press Submit.' : 'press Submit when the writing is finished. It then goes to the tutor.'); },
      function(){ var t = txt('#emptyHint'); return t ? 'Beside Submit, the page says: ' + t : ''; }
    ],
    tips: [
      { id: 'as-brief', when: { exists: 'details.task-fold' }, text: 'Click here before you start holds the whole brief. It opens and folds as often as needed.' },
      { id: 'as-ipa', after: 'write', text: 'Type a slash in any box and Lite offers the phonemic symbols as you go.' },
      { id: 'as-why', when: { exists: '#submitBtn[disabled]' }, text: 'When Submit is off, the line beside it says exactly what is missing.' },
      { id: 'as-switch', after: 'switch_assignment', text: 'The names at the top left switch assignment. Each one keeps its own work.' },
      { id: 'as-empty', when: { exists: 'textarea.resub' }, text: 'On a resubmission, a box left empty is sent with its first answer, so only the sections being changed need writing.' }
    ],
    screen: {
      assignment: function(){ var b = q('#picker button.active'); return b ? (b.textContent || '').trim() : ''; },
      stage: stageWord, submit_ready: function(){ var b = btn(); return !!(b && !b.disabled); }, submit_button: function(){ return btn() ? label() : 'none'; },
      before_submit_box_open: psOpen, declaration_ticked: function(){ return declChecks().filter(function(c){ return c.checked; }).length; },
      declaration_lines: function(){ return declChecks().length; }, ai_answered: aiAnswered,
      writing_boxes_open: function(){ return qa(BOX).filter(seen).length; }, items_picked: function(){ return qa('#app .chip.picked').length; },
      materials_attached: function(){ return qa('[data-role="am-lines"] .am-line').length; },
      due_pill: { shown: '.duepill' }, word_meter: { shown: '#wcCounter' }, sections_to_rework: function(){ return qa('#app .rt-tag.fix').length; }
    },
    names: function(){ return qa('#app .rt-by').map(function(e){ return e.textContent || ''; }); }
  };

  /* Trainee view: a tutor opens this page from Course admin or the dashboard with ?view=trainee. Empty and view only. */
  var tutor = {
    about: 'Trainee view of Written assignments: the page the trainees get, as they first open it, shown to a tutor. View only: nothing can be typed or sent',
    guide: {
      switch_assignment: Object.assign({}, trainee.guide.switch_assignment, { for: 'Show another assignment in Trainee view (FOL, LRT, LSRT, LFC). It shows it; it does not edit its wording.' }),
      before_you_start: trainee.guide.before_you_start,
      criteria: Object.assign({}, trainee.guide.criteria, { for: 'See the list of marking criteria the trainees are shown, under What your tutor marks. It only shows the list; a trainee\'s work is not marked here.' }),
      example: trainee.guide.example,
      see_assignment: { for: 'Look through this assignment as the trainees see it, from the top (check the brief and the criteria, what do the trainees get, how does this page work).',
        avail: function(){ return !!q('details.task-fold, details.crit-fold'); }, steps: [
        { text: 'Press Click here before you start, near the top. It is the brief the trainees read.', aim: 'details.task-fold > summary', done: { open: 'details.task-fold' }, skip: function(){ return !foldShut('details.task-fold'); } },
        { text: 'Press What your tutor marks, near the top. It lists the criteria.', aim: 'details.crit-fold > summary', done: { open: 'details.crit-fold' }, skip: function(){ return !foldShut('details.crit-fold'); } }
      ], end: 'Under these are the sections the trainees write in, then the declaration and Submit. All of it is view only here.' },
      back: { for: 'Go back to Course admin or the dashboard.', avail: { shown: '.tvbar a' }, steps: [
        { text: function(){ return 'Press ' + (txt('.tvbar a') || 'Back') + ', in the green strip at the top.'; }, aim: '.tvbar a', done: { click: '.tvbar a' } }
      ], end: 'You are back. Help is on that page too.' }
    },
    facts: [
      'This is Trainee view: the page the trainees get for each written assignment, as they first open it, with nothing in it. What to do here: look through the brief, the criteria, the sections and the declaration, to see what they will see.',
      'Nothing here can be typed, ticked or sent, and nothing is saved.',
      'To mark a trainee\'s assignment, leave this page: go back, then open the trainee\'s assignment from the tutor dashboard or the trainee tracker. Nothing is marked in Trainee view, and no trainee\'s submitted work is here.',
      'The assignments at the top left are the ones the course has given. One not given yet is not listed.',
      'To edit or change an assignment, its wording or its criteria, go to the assignment editor, from Course admin. Nothing is edited in Trainee view.',
      'Assignment 5 is not listed here. It shows for a trainee only once a tutor sets it after a plagiarism finding.',
      'The green strip at the top goes back to where this was opened from.'
    ],
    tips: [
      { id: 'as-t-switch', after: 'switch_assignment', text: 'The names at the top left show each assignment as the trainees see it.' },
      { id: 'as-t-brief', when: { exists: 'details.task-fold' }, text: 'Click here before you start shows the brief exactly as the trainees read it.' }
    ],
    screen: { trainee_view: { shown: '.tvbar' }, assignment: trainee.screen.assignment }
  };
  return { trainee: trainee, tutor: tutor };
});
