/* Help on Interview notes (42_interview_notes.html), 30 Nov 2026. Tutors only: what the center's interviewer saw in
 * each trainee, read from their application folder into a card (Read the folders), and under the cards a short
 * description of each trainee for the assessor, which a tutor edits and copies into the center's own document. The
 * store never sends any of it to a trainee or the assessor. Every label is the page's own. */
HubHelpGuides.add('42_interview_notes', function(h){
  var q = h.q, qa = h.qa, seen = h.seen;
  var inDesc = function(){ var a = h.active(); return !!(a && a.matches && a.matches('#app .desc textarea')); };
  var reading = function(){ var b = q('#app .readbar button'); return !!(b && b.disabled); };
  var cards = function(){ return qa('#app article.tr').length; };
  var withNotes = function(){ return qa('#app article.tr').filter(function(a){ return !!q('.saw, .watch, .txt', a); }).length; };
  var noFolders = function(){ return /No folders are linked yet/.test((q('#app .none') || {}).textContent || ''); };
  var nobody = function(){ return /Nobody is on the course yet/.test((q('#app .none') || {}).textContent || ''); };
  var haveDesc = function(){ return !!q('#app .desc textarea'); };
  var descSaved = function(){ return qa('#app .desc .saved').some(function(e){ return /Saved|demo course/.test(e.textContent || ''); }); };
  var guide = {
    how_to: { for: 'Use this page from start to finish: read the folders, then get the candidate descriptions ready for the assessor (how do I use this page, where do I start, how do I get the interview notes, take me through it).',
      avail: function(){ return noFolders() || !!q('#readAll') || haveDesc(); },
      steps: function(){
        if (noFolders()) return [{ text: 'No folders are linked yet. Click Course admin, in the box near the top. There, under the assessor\'s documents, paste the application folder\'s link and press Match the folders.',
          aim: '#app .none a[href^="6_centre"]', done: { click: '#app .none a[href^="6_centre"]' } }];
        return [
          { text: 'Press Read the folders, near the top. It takes about half a minute. Keep the page open.', aim: '#readAll', done: { click: '#readAll' }, skip: function(){ return !q('#readAll') || withNotes() > 0 || reading(); } },
          { text: 'Wait until the line beside the button says the folders are read. Each trainee then has a card to read.', aim: '#app .readbar', done: function(){ return !reading() && (withNotes() > 0 || !!q('#readAll')); }, skip: function(){ return !reading(); } },
          { text: 'Now the descriptions for the assessor. Click a trainee\'s box, under Candidate descriptions.', aim: '#app .desc textarea', done: { focus: '#app .desc textarea' }, skip: function(){ return !haveDesc() || inDesc(); } },
          { text: 'Read it, and change any words that are not right.', aim: function(){ return inDesc() ? h.active() : q('#app .desc textarea'); }, done: { edited: '#app .desc textarea' }, settle: true, skip: function(){ return !haveDesc(); } },
          { text: 'Click anywhere outside the box. It saves when you leave it.', aim: '#app h2.sec', done: function(){ return !inDesc(); }, skip: function(){ return !haveDesc(); } },
          { text: 'When every description is right, press Copy them all, under Candidate descriptions.', aim: '#copyAll', done: { click: '#copyAll' }, skip: function(){ return !q('#copyAll'); } }
        ];
      },
      end: function(){
        if (noFolders()) return 'This is Course admin. Help is there too. Come back to Interview notes when the folders are matched.';
        if (reading()) return 'Lite is reading the folders now. Keep this page open. Ask Help again when they are read.';
        if (!haveDesc()) return 'The line beside the button says how many were read. If no card has notes, the reason is on each card.';
        return 'They are copied. Paste them into the center\'s Candidate descriptions document, and tell the trainees it is shared with the assessor.';
      } },
    read_folders: { for: 'Read the trainees\' application folders, so each trainee gets a card (get the interview notes in, build the cards, read the folders again).', avail: function(){ return !!q('#readAll'); },
      steps: [{ text: function(){ var b = q('#readAll'); return 'Press ' + (b ? (b.textContent || '').trim() : 'Read the folders') + ', near the top. It takes about half a minute; keep the page open.'; }, aim: '#readAll', done: { click: '#readAll' } }],
      end: function(){ return reading() ? 'Lite is reading the folders now. Keep this page open until the line beside the button says they are read.' : 'The line beside the button says how many were read.'; } },
    link_folders: { for: 'Link the application folders, when the page says no folders are linked yet (match the folders).', avail: noFolders,
      steps: [{ text: 'Click Course admin, in the box near the top. There, under the assessor\'s documents, paste the application folder\'s link and press Match the folders.', aim: '#app .none a[href^="6_centre"]', done: { click: '#app .none a[href^="6_centre"]' } }],
      end: 'This is Course admin. Help is there too.' },
    open_files: { for: 'Open a trainee\'s own files: their application form, pre-interview task or the interviewer\'s notes, in Drive.', avail: { exists: '#app .files a' },
      steps: [{ text: 'Click a file under Their files, on the trainee\'s card. It opens in Drive, in a new tab.', aim: '#app .files a', done: { click: '#app .files a' } }],
      end: 'The file is open in a new tab.' },
    describe: { for: 'Change a trainee\'s description for the assessor (edit the candidate description).', avail: { exists: '#app .desc textarea' },
      steps: [
        { text: 'Click the trainee\'s box, under Candidate descriptions.', aim: '#app .desc textarea', done: { focus: '#app .desc textarea' }, skip: inDesc },
        { text: 'Change the words.', aim: function(){ return inDesc() ? h.active() : q('#app .desc textarea'); }, done: { edited: '#app .desc textarea' }, settle: true },
        { text: 'Click anywhere outside the box. It saves when you leave it.', aim: '#app h2.sec', done: function(){ return !inDesc(); } }
      ], end: function(){ var s = qa('#app .desc .saved').map(function(e){ return e.textContent || ''; }).join(' '); return /Not saved/.test(s) ? 'It was not saved. The line under the box says why.' : /demo/.test(s) ? 'This is a demo course: the change stays on this page.' : 'It is saved: the line under the box says Saved.'; } },
    copy_all: { for: 'Copy all the descriptions, to paste into the center\'s Candidate descriptions document.', avail: { exists: '#copyAll' },
      steps: [{ text: 'Press Copy them all, under Candidate descriptions.', aim: '#copyAll', done: { click: '#copyAll' } }],
      end: function(){ var s = (q('#copySaid') || {}).textContent || ''; return /Copied/.test(s) ? 'They are copied. Paste them into the Candidate descriptions document.' : s ? s : 'Paste them into the Candidate descriptions document.'; } },
    drive: { for: 'Open the application folders in Drive.', avail: { exists: '#app .lede a[href*="drive"], #app .lede a[target=_blank]' },
      steps: [{ text: 'Click Open the folders in Drive, in the line under Interview notes.', aim: '#app .lede a[target=_blank]', done: { click: '#app .lede a[target=_blank]' } }],
      end: 'The folders are open in a new tab.' },
    back: { for: 'Go back to the tutor dashboard.', steps: [{ text: 'Press Back, at the top left.', aim: '.wrap > a.back', done: { click: '.wrap > a.back' } }],
      end: 'This is the tutor dashboard. Help is there too.' }
  };
  var facts = [
    'This page shows what the interviewer saw in each trainee, and holds a short description of each trainee for the assessor. The order: press Read the folders, read the cards, check each description, then press Copy them all.',
    function(){
      if (nobody()) return 'Where to start and what to do next: nothing yet. The page says Nobody is on the course yet, so there are no cards. Once trainees are on the course, the first step here is Read the folders.';
      if (noFolders()) return 'Where to start and what to do next: no folders are linked yet. Link them on Course admin, under the assessor\'s documents, with Match the folders. Then come back here.';
      if (reading()) return 'What to do next: wait. Lite is reading the folders, and the cards fill in as each one is read.';
      if (q('#readAll') && !withNotes()) return 'Where to start and what to do next: press Read the folders, near the top, to build the cards.';
      if (haveDesc()) return 'Where to start and what to do next: the cards are read. Check each description under Candidate descriptions, then press Copy them all.';
      return '';
    },
    'There is nothing to write on a card: the cards are read from the folders. The only boxes to type in are the descriptions, under Candidate descriptions.',
    'The descriptions are drafted from the trainee\'s files when the folders are read. A tutor checks and changes them: they appear only for trainees whose folder has been read.',
    'Trainees are not added on this page, and nothing here is sent to anyone. The descriptions reach the assessor only when a tutor pastes them into the center\'s own document.',
    'This page is for the tutors only. The trainees and the assessor never see it.',
    'Everything on a card is read from the trainee\'s application folder at the center: the application form, the pre-interview task and the interviewer\'s assessment. Lite writes nothing on a card by itself.',
    'Read the folders reads every trainee\'s folder, three at a time, in about half a minute. Keep the page open until it says they are read.',
    'Read the folders again reads them once more. A teaching group a tutor has already set, and a description a tutor has rewritten, stay as they are.',
    'The interviewer saw lists their strengths; To watch lists the concerns. A card with something to watch has an amber edge.',
    'Their files, on each card, opens the trainee\'s own files in the center\'s Drive. They stay in Drive.',
    'A trainee with no folder linked says so on the card. Folders are matched on Course admin, under the assessor\'s documents.',
    'Candidate descriptions, under the cards, are short descriptions of each trainee for the assessor, drafted from the same files.',
    'A description saves when you leave its box. The line under it says Saved.',
    'Copy them all copies every description, to paste into the center\'s own Candidate descriptions document. Tell the trainees that document is shared with the assessor.',
    'On a demo course the folders are not read, and a changed description stays on this page.',
    'Mixing the teaching groups from what was read is done on Course admin, not here.',
    'The same card shows, closed, on the TP feedback cards.',
    'When the folders are read, the CELTA bingo squares for day one are written from them too.',
    'Each card is kept as soon as its folder is read. If the page was closed while reading, press Read the folders again for the rest.',
    'A card that could not be read says why, in red. Read the folders again tries it once more.',
    'If the line under a description says Not saved, the reason follows. Change the box and leave it again to try again.',
    'If the page says The course could not be read, check the internet connection and reload the page.'
  ];
  var tips = [
    { id: 'in-copy', when: { exists: '#copyAll' }, text: 'Copy them all puts every description on the clipboard, ready for the center\'s document.' },
    { id: 'in-again', when: { exists: '#readAll' }, text: 'Reading the folders again keeps any description you rewrote and any group you set.' },
    { id: 'in-amber', when: { exists: '#app article.tr.amber' }, text: 'A card with an amber edge has something under To watch.' },
    { id: 'in-tp', text: 'The same notes show, folded, on the TP feedback cards, so they are there while giving feedback.' }
  ];
  return { tutor: {
    about: 'the Interview notes page, for tutors only: a card for each trainee with what the center\'s interviewer saw, read from their application folder (strengths, things to watch, their tasks, their files), and under the cards a short description of each trainee for the assessor, to edit and copy',
    guide: guide, facts: facts, tips: tips,
    screen: { trainees: cards, cards_with_notes: withNotes, folders_linked: function(){ return !noFolders(); }, reading_now: reading,
      to_watch: { count: '#app article.tr.amber' }, descriptions: { count: '#app .desc textarea' }, demo_course: function(){ return !q('#app .readbar') && !noFolders(); } },
    names: function(){ return qa('#app article.tr header h2, #app .desc > b').map(function(e){ return e.textContent || ''; }); }
  } };
});
