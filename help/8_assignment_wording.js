/* Help on the assignment editor (8_assignment_wording.html), 30 Nov 2026. Course admin's written assignments: for each
 * of FOL, LRT, LSRT, LFC and Assignment 5, either Connect's assignment (read only, the dates are the course's) or the
 * center's own (written here or imported), with its criteria and its marking guidance. The wording saves with Save for
 * this course; the dates, Set by and the order save the moment they change; the marking guidance saves as it is typed.
 * At 900px and under, the outline folds to one line at the top and the criteria and This course go under the document. */
HubHelpGuides.add('8_assignment_wording', function(h){
  var q = h.q, qa = h.qa, seen = h.seen, dialog = h.dialog;
  var narrow = function(){ return window.innerWidth <= 900; };
  var txt = function(sel){ var e = q(sel); return e ? (e.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
  var connects = function(){ return !!q('.doc.cxread'); };
  var own = function(){ return !!q('#doc'); };
  var empty = function(){ return !!q('.emptycard'); };
  var whole = function(){ return !!q('.modes button.on'); };
  var unsaved = function(){ var b = q('#discardBtn'); return !!(b && !b.disabled); };
  var saved = function(){ return !unsaved() && /^(Saved for this course|Everything saved)/.test(txt('#saveWhat')); };
  var metaOpen = function(){ return !!h.firstSeen('.meta'); };
  var current = function(){ return txt('#switcher .apill.active'); };
  var sections = function(){ return qa('#doc .sec').length; };
  var crits = function(){ return qa('#critcard .crow').length; };
  var secOrder = function(){ return qa('#doc .sec input.slabel').map(function(i){ return i.value; }).join('|'); };
  var refused = function(){ var d = dialog(); return d && /Not while marking exists/.test(d.textContent || '') ? 'Lite cannot change it while marks exist on this assignment. Nothing was changed.' : null; };
  var courseCard = function(){ return narrow() ? 'This course, under the assignment' : 'This course, on the left'; };
  var saveStep = function(what){ return { text: 'Press Save for this course, at the bottom right. ' + what, aim: '#saveBtn', ok: saved }; };
  var datesStep = { text: function(){ return 'Press Change dates, in ' + courseCard() + '.'; }, aim: '.rcard.course .lnk.more', ok: metaOpen, skip: metaOpen };

  var guide = {
    /* THE WHOLE JOB (30 Nov 2026): Connect's assignment needs only its dates and who sets it looked at; the center's own
       is written, its criteria read, and saved. */
    set_up: { for: function(){ return connects() ? 'Get Connect\'s assignment ready for this course: look at its dates and choose who sets it (how do I set up this assignment, where do I start, what do I do first). Not for writing your own wording.'
        : 'Write the center\'s own assignment from start to finish: the brief, the criteria, then Save (how do I set up or write this assignment, where do I start, how does this page work).'; },
      avail: function(){ return connects() ? !!q('.rcard.course') : own() ? !!q('#doc .sec textarea.body') : empty(); },
      steps: function(){
        if (connects()) return [
          datesStep,
          { text: 'The dates are under Dates. Now choose the tutor who sets it, under Set by. It is kept straight away.', aim: '.meta select[aria-label="Who sets it"]', done: { edited: '.meta select[aria-label="Who sets it"]' },
            skip: function(){ return !!(q('.meta select[aria-label="Who sets it"]') || {}).value; } }
        ];
        return [
          { text: 'Press Start from a blank assignment.', aim: '.emptycard .btn:not(.ghost)', ok: own, skip: own, abort: refused },
          { text: 'Write what the trainee reads, in the first box of the brief.', aim: '#doc .sec textarea.body', done: { typed: '#doc .sec textarea.body', min: 10 }, settle: true },
          { text: 'Read the criteria under Marked against. Change the words of any that need it.', aim: '#critcard .crow input', done: { edited: '#critcard .crow input' }, settle: true, skip: function(){ return !q('#critcard .crow input'); } },
          saveStep('The trainees then get your wording.')
        ];
      },
      end: function(){ return connects() ? 'Connect\'s wording is ready as it is. The dates are changed on the timetable, and the trainees get the assignment on its opening date by itself.'
        : 'Saved for this course. Add a section, below the brief, adds further parts. Marking guidance, at the foot of the page, is for the tutors.'; } },
    switch_assignment: { for: 'Open another assignment (FOL, LRT, LSRT, LFC or Assignment 5).', avail: function(){ return !!q('#switcher .apill:not(.active)'); }, steps: [
      { text: function(){ return narrow() ? 'Press the assignment\'s name, in the row under Back to course admin.' : 'Press the assignment\'s name, in the row at the top right.'; },
        aim: '#switcher .apill:not(.active)', done: { click: '#switcher [data-a]' } }
    ], end: function(){ return current() + ' is open. Changes on the others stay until you save or discard them.'; } },
    change_dates: { for: 'Change when the assignment opens, is due, or the resubmission date (deadline, due date, opening date).', avail: function(){ return !!q('.rcard.course'); }, steps: [
      datesStep,
      { text: function(){ return 'Press ' + (txt('.meta a[href^="23_timetable.html"]') || 'Change them on the timetable') + ', under Dates. The dates are set on the timetable.'; }, aim: '.meta a[href^="23_timetable.html"]', ok: function(){ return false; } }
    ], end: 'Help is on the timetable too.' },
    set_by: { for: 'Choose the tutor who sets this assignment (who hands it out).', avail: function(){ return !!q('.rcard.course'); }, steps: [
      datesStep,
      { text: 'Choose the tutor under Set by. It is kept straight away.', aim: '.meta select[aria-label="Who sets it"]', done: { edited: '.meta select[aria-label="Who sets it"]' } }
    ], end: 'The timetable marks its opening day in that tutor\'s color.' },
    order: { for: 'Change the order of the four assignments on this course (make it first, second, earlier, later).', avail: function(){ return !!q('.rcard.course') && current() !== 'A5'; }, steps: [
      datesStep,
      { text: 'Press Earlier or Later, beside Order in the course. It is kept straight away.', aim: '.meta button[onclick^="moveAssignment"]:not([disabled])', done: { click: '.meta button[onclick^="moveAssignment"]' } }
    ], end: function(){ return 'It is now ' + (txt('.meta .mf:last-child .line').split(' of the four')[0] || 'moved') + ' of the four.'; } },
    trainee_view: { for: 'See the assignment as the trainees see it (trainee view, what they read).', avail: function(){ return !!q('.tvlink'); }, steps: [
      { text: 'Press Trainee view, at the top right of the title.', aim: '.tvlink', ok: function(){ return !!dialog(); } },
      { text: 'The changes are not saved, and the trainee view shows what is saved. Press Open it to go anyway, or Cancel and save first.', aim: '.confirm-overlay .confirm-action', ok: function(){ return false; }, skip: function(){ return !dialog(); },
        abort: function(){ return !dialog() && unsaved() ? 'You stayed here. Nothing was lost.' : null; } }
    ], end: 'Help is on that page too.' },
    print: { for: 'Print the whole assignment, or save it as a PDF.', avail: function(){ return !!q('.modes button[onclick="printWhole()"]') || !!q('.wholebar .btn'); }, steps: [
      { text: function(){ return q('.wholebar .btn') ? 'Press Print the whole assignment, at the top.' : 'Press Print, at the top right of the title.'; }, aim: '.modes button[onclick="printWhole()"], .wholebar .btn', done: { click: '.modes button[onclick="printWhole()"], .wholebar .btn' } }
    ], end: 'In the print window, choose Save as PDF as the printer to keep a file.' },
    use_own: { for: 'Use the center\'s own assignment instead of Connect\'s (write our own brief, change the wording).', avail: connects, steps: [
      { text: 'Press Your own assignment, at the top of the page. It starts blank, and nothing changes for the trainees until you save.', aim: '.cxchoice .cxc[aria-checked="false"]',
        ok: function(){ return own(); }, abort: refused },
      { text: 'Write what the trainee reads in the Before you start box.', aim: '#doc .sec textarea.body', done: { typed: '#doc .sec textarea.body', min: 10 }, settle: true },
      saveStep('The trainees then get your wording.')
    ], end: 'Your wording is saved for this course.' },
    update_connects: { for: 'Bring Connect\'s assignment up to date on this course (it says An earlier version, update to the current version).', avail: function(){ return !!q('.cxnote [onclick="updateConnects()"]'); }, steps: [
      { text: 'Press Update to the current version, in the note above the assignment.', aim: '.cxnote [onclick="updateConnects()"]', ok: function(){ return !q('.cxnote [onclick="updateConnects()"]'); }, abort: refused },
      saveStep('The trainees then get the current version.')
    ], end: 'Connect\'s current version is saved for this course.' },
    word_count: { for: 'Change the word count or the format of the center\'s own assignment (word limit, how many words, continuous prose or structured).', avail: function(){ return own() && !!q('.rcard.course'); }, steps: [
      datesStep,
      { text: 'Change the numbers beside Word count, or choose the Format.', aim: '.meta input[aria-label="Fewest words"]', done: { any: [{ edited: '.meta input.num' }, { edited: '#mFmt' }] }, settle: true },
      saveStep('The word count and the format wait for it, like the wording.')
    ], end: 'Saved for this course.' },
    use_connect: { for: 'Go back to Connect\'s assignment instead of the center\'s own.', avail: function(){ return own() && !!q('.cxchoice'); }, steps: [
      { text: 'Press Connect\'s assignment, at the top of the page.', aim: '.cxchoice .cxc[aria-checked="false"]', ok: function(){ return connects() || !!dialog(); }, abort: refused },
      { text: 'Press Use Connect\'s in the box. Your wording is replaced when you save.', aim: '.confirm-overlay .confirm-action', ok: function(){ return !dialog(); }, skip: function(){ return !dialog(); },
        abort: function(){ return !dialog() && own() ? 'Your own wording stays. Nothing was changed.' : null; } },
      saveStep('The trainees then get Connect\'s wording.')
    ], end: 'Connect\'s assignment is saved for this course.' },
    start_blank: { for: 'Set up an assignment that is not built yet, such as Assignment 5 (start from blank).', avail: empty, steps: [
      { text: 'Press Start from a blank assignment.', aim: '.emptycard .btn:not(.ghost)', ok: own, abort: refused },
      { text: 'Write what the trainee reads in the Before you start box.', aim: '#doc .sec textarea.body', done: { typed: '#doc .sec textarea.body', min: 10 }, settle: true },
      saveStep('It is then kept for this course.')
    ], end: 'It is saved for this course.' },
    edit_section: { for: 'Change the wording of a section of the brief (edit the instructions, the task).', avail: function(){ return !!q('#doc .sec textarea.body'); }, steps: [
      { text: 'Click into the box of the section you want to change.', aim: '#doc .sec textarea.body', done: { focus: '#doc .sec textarea.body' }, skip: { focus: '#doc .sec textarea.body' } },
      { text: 'Change the words.', aim: function(){ var a = document.activeElement; return a && a.matches && a.matches('#doc textarea.body') ? a : q('#doc .sec textarea.body'); }, done: { edited: '#doc .sec textarea.body' }, settle: true },
      saveStep('The trainees then read the new wording.')
    ], end: 'Saved for this course.' },
    add_section: { for: 'Add a section to the brief (instructions, a text to work from, a table of fields, a declaration).', avail: function(){ return !!q('#addcard .kind'); }, steps: [
      { text: 'Press the kind of section you want, under Add a section, below the brief.', aim: '#addcard .kind', snap: sections, ok: function(s){ return sections() > s; } },
      { text: 'Write its heading. The heading box is ready.', aim: '#doc .sec:last-of-type input.slabel', done: { edited: '#doc .sec input.slabel' }, settle: true },
      saveStep('The trainees then see it.')
    ], end: 'The section is saved for this course.' },
    add_criterion: { for: 'Add a marking criterion (what the tutor marks against).', avail: function(){ return !!q('#critcard .cfoot button.lnk'); }, steps: [
      { text: 'Press Add a criterion, under Marked against.', aim: '#critcard .cfoot button.lnk', snap: crits, ok: function(s){ return crits() > s; } },
      { text: 'Write the criterion, the way the trainee will read it.', aim: '#critcard .crow:last-child input', done: { typed: '#critcard .crow input', min: 10 }, settle: true },
      saveStep('It shows on the trainees\' brief and on the marking page.')
    ], end: 'The criterion is saved for this course.' },
    tie_criterion: { for: 'Tie a criterion to a section, so that section locks on a resubmission once it is met.', avail: function(){ return !!q('#critcard .crow .dots'); }, steps: [
      { text: 'Press the three dots beside the criterion, under Marked against.', aim: '#critcard .crow .dots', ok: function(){ return !!h.firstSeen('#menu select'); }, skip: function(){ return !!h.firstSeen('#menu select'); } },
      { text: 'Choose the section under Tied to.', aim: '#menu select', snap: function(){ return txt('#critcard .crows'); }, ok: function(s){ return txt('#critcard .crows') !== s; } },
      saveStep('It is then kept for this course.')
    ], end: 'The tie is saved.' },
    guidance: { for: 'Write the marking guidance for the tutors (marking guidelines, what a Met answer looks like).', avail: function(){ return !!q('#g_general'); }, steps: [
      { text: 'Click into a box under Marking guidance, at the foot of the page.', aim: '#g_general', done: { focus: '#guidecard textarea' }, skip: { focus: '#guidecard textarea' } },
      { text: 'Write the guidance. It saves by itself as you type.', aim: function(){ var a = document.activeElement; return a && a.closest && a.closest('#guidecard') ? a : q('#g_general'); }, done: { typed: '#guidecard textarea', min: 15 }, settle: true }
    ], end: 'Saved. The tutors see it on the marking page, and the assessor in the pack. Trainees never see it.' },
    import_file: { for: 'Import the brief from a Word or text file (upload our own assignment).', avail: function(){ return !!h.firstSeen('#addcard .importline .lnk, .emptycard .btn.ghost, .cximp'); }, steps: [
      { text: function(){ return q('.cximp') ? 'Press Import from a file, under Your own assignment at the top.' : q('.emptycard') ? 'Press Import from a file.' : 'Press Import from a file, under Add a section.'; },
        aim: '#addcard .importline .lnk, .emptycard .btn.ghost, .cximp', done: { click: '#addcard .importline .lnk, .emptycard .btn.ghost, .cximp' } }
    ], end: 'Choose the file in the window that opens. Word headings become sections, and nothing is saved until you press Save.' },
    restore: { for: 'Put back Connect\'s original wording of a section (undo my changes to one section).', avail: function(){ return !!q('[onclick^="restoreSection"]'); }, steps: [
      { text: 'Press Restore it, at the foot of the section that says Changed.', aim: '[onclick^="restoreSection"]', done: { click: '[onclick^="restoreSection"]' } }
    ], end: 'Connect\'s wording is back in that section. It is kept when you press Save.' },
    remove_section: { for: 'Take a section out of the brief (delete a section, or move it up or down).', avail: function(){ return !!q('#doc .sec .dots'); }, steps: [
      { text: 'Press the three dots at the right of the section\'s heading.', aim: '#doc .sec .dots', ok: function(){ return !!h.firstSeen('#menu .danger'); }, skip: function(){ return !!h.firstSeen('#menu .danger'); } },
      { text: 'Press Remove this section, or Move up or Move down.', aim: '#menu .danger', snap: secOrder, ok: function(s){ return secOrder() !== s || !!dialog(); } },
      saveStep('Nothing changes for the trainees until then.')
    ], end: 'Saved for this course.' },
    save: { for: 'Save the changes for this course.', avail: unsaved, steps: [saveStep('The trainees then read what is saved.')], end: 'Saved for this course.' },
    discard: { for: 'Throw away the changes not yet saved (discard, undo, go back to what was saved).', avail: unsaved, steps: [
      { text: 'Press Discard, at the bottom right. A box asks first.', aim: '#discardBtn', ok: function(){ return !!dialog(); } },
      { text: 'Press Discard in the box. The wording goes back to what was last saved.', aim: '.confirm-overlay .confirm-action', ok: function(){ return !dialog(); }, skip: function(){ return !dialog(); } }
    ], end: function(){ return unsaved() ? 'Nothing was thrown away.' : 'The changes are gone. The wording is as last saved.'; } },
    edit_wording: { for: 'Leave the whole-assignment view and go back to the editor.', avail: whole, steps: [
      { text: 'Press Edit the wording, at the top right of the title.', aim: '.modes button.on', ok: function(){ return !whole(); } }
    ], end: 'The editor is open.' },
    find_section: { for: 'Go to one section of the brief (jump to a section, the outline).', avail: function(){ return !!q('.orow'); }, steps: [
      { text: 'Press The brief, at the top, to unfold it.', aim: '.brieftoggle', ok: function(){ return !!h.firstSeen('.orow'); }, skip: function(){ return !!h.firstSeen('.orow'); } },
      { text: function(){ return narrow() ? 'Press the section in the list.' : 'Press the section in The brief, on the left.'; }, aim: '.orow', done: { click: '.orow, .railadd' } }
    ], end: 'The page has moved to it.' },
    back: { for: 'Leave this page (back to course admin, back to the marking).', steps: [
      { text: function(){ return 'Press ' + (txt('#backLink') || 'Back') + ', at the top left.'; }, aim: '#backLink', ok: function(){ return !!dialog(); } }
    ], end: 'Help is on that page too.' }
  };

  var facts = [
    'This page is the assignment editor, in Course admin. What to do here, for each of FOL, LRT, LSRT and LFC: choose Connect\'s assignment or your own, check its dates and who sets it under This course, and press Save for this course if anything was written.',
    'Marking is not done on this page, and the trainees\' submitted work is not here. To mark, open a trainee\'s assignment from the tutor dashboard or the trainee tracker.',
    'To give, set, hand out or release an assignment to the trainees, there is nothing to press. It opens to them by itself on its opening date, on their own Written assignments page, with the wording saved here.',
    'Wording keeps only when Save for this course is pressed, at the bottom right. The line beside it says what is not saved yet.',
    'The dates, Set by and the order keep the moment they are changed. They do not wait for Save.',
    'The marking guidance saves by itself as it is typed. It is for the tutors and the assessor; trainees never see it.',
    'Marking guidance can be written here only for the center\'s own assignment. Connect\'s assignments come with Lite\'s guidance.',
    'Connect\'s assignment is read only. Its dates are the course\'s. To change the wording, choose Your own assignment.',
    'A course that has an earlier version of Connect\'s assignment says so in the note above it. Update to the current version, then Save, brings in the current one.',
    'The word count and the format of the center\'s own assignment are under Change dates. They are part of the wording, so they keep only with Save.',
    'Your own assignment starts blank, or comes from a Word or text file. The trainees get it the same way as Connect\'s.',
    'The dates are set on the timetable. Change dates, under This course, shows them and links there.',
    'An assignment opens to the trainees on its opening date by itself. Candidates under This course says whether it is released yet.',
    'Trainee view shows the wording as it is saved for the course, not the changes not yet saved.',
    'Changed, on a section, means it differs from Connect\'s wording. Restore it puts Connect\'s back. A dot on an assignment\'s code at the top means the course uses its own wording for it.',
    'While marks exist on an assignment, Lite does not let anyone remove a criterion, use the syllabus\'s list, or switch between Connect\'s and your own. Marks are kept by position.',
    'Once a trainee has started an assignment, an import can only add to the end. Replace is not offered then.',
    'Every assignment keeps at least one criterion and its declaration, with at least one line in it.',
    'Tying a criterion to a section, from the three dots beside it, lets that section lock on a resubmission once it is met.',
    'Headlines, under a section, are optional: one per line, and the trainee writes under each.',
    'The page says when fewer than two of the four are in continuous prose: the syllabus and the CELTA 5 say two must be, and Handbook 9.2.1 says should.',
    'Assignment 5, the plagiarism reflection, is set for one trainee from the marking page. Its wording is written here.',
    'Leaving the page with changes not saved, the browser asks first.',
    function(){ return narrow() ? 'On a narrow screen the outline folds to one line at the top, and Marked against and This course sit under the assignment.' : 'The outline of the brief, Marked against and This course are on the left. The wording is on the right.'; },
    function(){ return empty() ? current() + ' is not set up on this course yet. What to do next: press Start from a blank assignment, or Import from a file.'
      : connects() ? current() + ' is Connect\'s assignment on this course. It is ready as it is, so nothing has to be written. What to do next: check its dates under This course.'
      : own() ? current() + ' is the center\'s own wording on this course.' + (unsaved() ? ' There are changes not saved yet. What to do next: press Save for this course, at the bottom right.' : '') : ''; }
  ];
  var tips = [
    { id: 'aw-trainee', when: { exists: '.tvlink' }, text: 'Trainee view shows exactly what the trainees read, as it is saved.' },
    { id: 'aw-dot', text: 'A dot beside an assignment\'s code, at the top, means this course uses its own wording for it.' },
    { id: 'aw-dates', after: 'change_dates', text: 'The timetable shows each assignment\'s opening and due days in the tutor\'s color.' },
    { id: 'aw-import', after: 'import_file', text: 'A Word file\'s headings become the sections, so give the brief headings before you import it.' },
    { id: 'aw-restore', when: { exists: '[onclick^="toggleOrig"]' }, text: 'See Connect\'s original, at the foot of a changed instructions section, shows the wording it started from.' }
  ];
  return { tutor: {
    about: 'the assignment editor in Course admin, where a tutor chooses Connect\'s written assignment or writes the center\'s own, with its sections, its marking criteria, its marking guidance and its dates',
    guide: guide, facts: facts, tips: tips,
    names: function(){ return qa('.meta select[aria-label="Who sets it"] option').map(function(o){ return o.value; }).filter(Boolean); },
    screen: {
      connects_assignment: connects, own_assignment: own, not_set_up: empty, whole_assignment_view: whole,
      changes_not_saved: unsaved, sections: sections, criteria: crits, dates_open: metaOpen,
      released: function(){ return !!q('.rcard.course .kv .yes'); }, guidance_card: function(){ return !!q('#guidecard'); }
    }
  } };
});
