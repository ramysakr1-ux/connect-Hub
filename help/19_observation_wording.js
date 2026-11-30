/* Help on Observation task wording (19_observation_wording.html), 30 Nov 2026. The center's own words for the
 * observation sheets the trainees fill in on Observation tasks: a list of the tasks on the left (above, on a phone), the
 * selected task's wording on the right, Save wording, Back to the center's sheet, and Import from a file. The shape of
 * each sheet is fixed. Tutors only: the page refuses any other link. */
HubHelpGuides.add('19_observation_wording', function(h){
  var q = h.q, qa = h.qa, seen = h.seen;
  var field = '#editor [data-f], #editor [data-p]';
  var inField = function(){ var a = h.active(); return !!(a && a.matches && a.matches(field)); };
  var current = function(){ var b = q('#list button.active'); return b ? b.dataset.id || '' : ''; };
  var filmed = function(){ return /^filmed/.test(current()); };
  var reviewing = function(){ return !!q('#editor .review'); };
  var dirty = function(){ var b = q('#saveOne'); return !!(b && /\(\d+ change/.test(b.textContent || '')); };
  var saveStep = { text: function(){ var b = q('#saveOne'); return 'Press ' + (b ? (b.textContent || 'Save wording').trim() : 'Save wording') + ', at the bottom right of the task.'; },
    aim: '#saveOne', done: { click: '#saveOne' } };
  var pickFilmed = { text: function(){ return (dirty() ? 'Press Save wording first, or the changes here are lost. Then click' : 'Click') + ' a filmed lesson in the list, under Filmed lessons.'; }, aim: '#list button[data-id^="filmed"]',
    done: function(){ return filmed(); }, skip: function(){ return filmed() && !reviewing(); } };
  /* The list is drawn again on every click, so the button pressed is gone by the time a click is looked at: a task is
     chosen when the highlighted one changes. */
  var guide = {
    how_to: { for: 'Change the words of the observation sheets by hand, from start to finish (how do I use this page, where do I start, how do I edit the observation tasks, take me through it). It changes words only. NEVER for "how do I add a new task" or "delete a task": answer those from the facts. Not for bringing in the center\'s own sheets from a file (use our own sheets, upload ours): that is import.',
      avail: function(){ return !!q('#list button[data-id]') && !!q(field) && !reviewing(); },
      steps: [
        { text: function(){ return (window.innerWidth <= 900 ? 'Click the task you want in the list, above its wording.' : 'Click the task you want in the list on the left.') + ' The highlighted one is open already: to change that one, click one of its boxes.'; },
          aim: '#list button[data-id]:not(.active)', snap: current, ok: function(s){ return current() !== s || inField(); }, skip: inField },
        { text: 'Click the box you want to change: the title, the brief or the questions.', aim: '#editor [data-f="title"]', done: { focus: field }, skip: inField },
        { text: 'Change the words. In Observation focus or Questions, one line is one row.', aim: function(){ return inField() ? h.active() : q('#editor [data-f="title"]'); }, done: { edited: field }, settle: true },
        saveStep
      ], end: 'The wording is saved, and the trainees\' sheets show it. Do the same for each task you want to change. A task you leave alone keeps the center\'s sheet.' },
    pick: { for: 'Open another observation task to change its words (choose a task, find TP3, find the live demo sheet).', avail: { exists: '#list button[data-id]' },
      steps: [{ text: function(){ return (dirty() ? 'The changes here are not saved yet: press Save wording first, or they are lost. ' : '') + (window.innerWidth <= 900 ? 'Click the task in the list, above its wording.' : 'Click the task in the list on the left.'); }, aim: '#list button[data-id]:not(.active)',
        snap: current, ok: function(s){ return current() !== s; } }],
      end: 'Its wording is open. Change any box, then press Save wording.' },
    reword: { for: 'Change the words of the task that is open: retitle it, rewrite a question, change the brief, add or drop a row, then save it.', avail: function(){ return !!q(field) && !reviewing(); },
      steps: [
        { text: 'Click the box you want to change: the title, the brief or the questions.', aim: '#editor [data-f="title"]', done: { focus: field }, skip: inField },
        { text: 'Change the words. In Observation focus or Questions, one line is one row.', aim: function(){ return inField() ? h.active() : q('#editor [data-f="title"]'); }, done: { edited: field }, settle: true },
        saveStep
      ], end: 'The wording is saved. The trainees\' sheets show it.' },
    film: { for: 'Put the film on a filmed lesson\'s sheet (add the YouTube or Google Drive link, so it plays at the top of the sheet).', avail: function(){ return !!q('#list button[data-id^="filmed"]') && !reviewing(); },
      steps: [pickFilmed,
        { text: 'Paste the film\'s link into the box under The film: a YouTube link, or a Google Drive link to the video.', aim: '#editor [data-f="filmLink"]', done: { edited: '#editor [data-f="filmLink"]' }, settle: true },
        saveStep
      ], end: 'Saved. The film plays at the top of that sheet.' },
    papers: { for: 'Add the filmed lesson\'s own papers, such as its lesson plan or materials, as links on the sheet.', avail: function(){ return !!q('#list button[data-id^="filmed"]') && !reviewing(); },
      steps: [pickFilmed,
        { text: 'In the box under The lesson\'s papers, write one per line: the name, then a bar, then the link.', aim: '#editor [data-f="filmDocs"]', done: { edited: '#editor [data-f="filmDocs"]' }, settle: true },
        saveStep
      ], end: 'Saved. The papers show as links beside the film.' },
    see_original: { for: 'See the center\'s original words for a field that was changed (compare with the original).', avail: { exists: '#editor .wd-see' },
      steps: [{ text: 'Press See the original, beside the Changed tag.', aim: '#editor .wd-see', done: { click: '#editor .wd-see' } }],
      end: 'The original shows under the box. Press it again to hide it.' },
    reset: { for: 'Put a task back to the center\'s original sheet (undo all my changes to it).', avail: { exists: '#resetOne' },
      steps: [{ text: 'Press Back to the center\'s sheet, at the bottom left of the task. It asks first, and then your wording for this task is dropped.', aim: '#resetOne', done: { click: '#resetOne' } }],
      end: 'If you said yes, the task is the center\'s sheet again.' },
    import: { for: 'Use our own observation sheets: bring the center\'s own tasks in from a Word or text file (import, upload our tasks, replace these with ours).', avail: { exists: '#importBtn' },
      steps: [
        { text: 'Choose which group the file holds, in the box beside Import from a file, at the top.', aim: '#importGroup', done: { edited: '#importGroup' } },
        { text: 'Press Choose a Word or text file, then pick the file.', aim: '#importBtn', done: { click: '#importBtn' } }
      ], end: 'Lite reads the file and shows what it found. Nothing is replaced until you press Replace and save.' },
    import_apply: { for: 'Keep what the imported file holds (replace and save), or keep what I have.', avail: { exists: '#reviewApply' },
      steps: [{ text: 'Read what was found. Press Replace and save to use it, or Keep what I have.', aim: '#reviewApply', done: { click: '#reviewApply, #reviewCancel' } }],
      end: function(){ return reviewing() ? 'Nothing was replaced yet.' : 'Done. Each task can still be edited.'; } },
    back: { for: 'Go back to Course admin.', steps: [{ text: function(){ return (dirty() ? 'The changes here are not saved yet: press Save wording first, or they are lost. ' : '') + 'Press Back to course admin, at the top left.'; }, aim: '.board > a.back', done: { click: '.board > a.back' } }],
      end: 'This is Course admin. Help is there too.' }
  };
  var facts = [
    'This page sets the words on the observation sheets the trainees fill in. The order: choose a task in the list, change its title, brief or questions, then press Save wording. Do the same for each task you want to change.',
    'Nothing has to be changed. Every task already carries the center\'s sheet, ready for the trainees to use.',
    'How to add a new task: there is no button to add or delete one task. Import from a file replaces a whole group of tasks, or adds a live sheet.',
    'The trainees\' own filled-in sheets are not read on this page. They are on Observation tasks, opened for one trainee from the trainee tracker.',
    'Nothing saves by itself on this page. Press Save wording to keep the changes to a task.',
    'Changes not saved are lost when another task is chosen in the list, or when the page is left or reloaded.',
    'A box changed but not saved says not saved, and the button counts them: Save wording (2 changes).',
    'A box whose words differ from the center\'s sheet carries a Changed tag. See the original shows the center\'s words under it.',
    'The words are yours to change. The shape of each sheet stays: a grid for the teachers, one notes column, numbered questions or lettered parts, because that is what the trainee fills in and what prints.',
    'In Observation focus or Questions, one line is one row. Add a line to add a row; delete one to drop it.',
    'A trainee\'s answers are kept by the row\'s place on the sheet, so a row taken out of the middle moves the answers under it.',
    'Back to the center\'s sheet puts one task back to the words it shipped with. It asks first.',
    'In the list, a task with your own wording is marked as edited. The line under each task says its shape.',
    'The film link plays at the top of a filmed sheet: a YouTube link, a YouTube playlist, or a Google Drive video. Any other link is shown as a link.',
    'The lesson\'s papers are one per line: the name, a bar, then the link. They show as links beside the film.',
    'Import from a file reads a Word or text file and shows what it found first. Peer and filmed files replace that whole group; a live file replaces the demonstration class with the same number, or joins the group.',
    'In lettered parts, a line that starts with a tick box shows as a box to tick.',
    'The wording is kept with the course, so every trainee\'s sheet shows it, and the tutors and the assessor read the same words.',
    'Only tutors with the course\'s link can open this page.'
  ];
  var tips = [
    { id: 'ow-count', after: 'reword', text: 'Press Save wording before choosing another task. The button counts the boxes not yet saved, and choosing another task drops them.' },
    { id: 'ow-orig', when: { exists: '#editor .wd-see' }, text: 'See the original, beside a Changed tag, shows the center\'s words without undoing yours.' },
    { id: 'ow-film', after: 'film', text: 'A YouTube playlist link plays the whole playlist, in its own order.' },
    { id: 'ow-import', after: 'import', text: 'An import shows what it found before anything is replaced, and every task stays editable afterward.' },
    { id: 'ow-rows', when: { exists: '#editor [data-f="rows"]' }, text: 'Once trainees have written on a sheet, change a row\'s words rather than deleting rows in the middle.' }
  ];
  return { tutor: {
    about: 'the Observation task wording page in Course admin, where the center sets the words of the observation sheets the trainees fill in: the tasks are listed by group (peer observations, filmed lessons, live observation), and the chosen task\'s title, brief, questions and film link are edited and saved',
    guide: guide, facts: facts, tips: tips,
    screen: { tasks: { count: '#list button[data-id]' }, tasks_edited: { count: '#list button.edited' }, filmed_task_open: filmed,
      unsaved_changes: dirty, import_review_open: reviewing, changed_fields: { count: '#editor .wd-chg' } }
  } };
});
