/* Help: what is true on every page of Connect Lite (30 Nov 2026).
 * Read by hub-help.js beside the page's own guide (help/<page>.js). Plain data: a walk's steps say what to press
 * (aim, a selector) and how Help knows it was done (done, a condition; see hub-help.js "A condition, written as
 * data"). Facts are short true sentences Help may answer from. Tips are WRITTEN under Help's line, never spoken:
 * one a page at most, never the same one twice. Every word here must be true on the page; nothing about anyone's
 * work, and no name. */
HubHelpGuides.add('common', function(h){
  var mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
  var key = mac ? 'Command' : 'Control';
  var pen = function(){ return !!h.firstSeen('.nbk-arc'); };
  var walks = {
    notebook: { for: 'Write a note in the notebook (a private note, a note to self, a message to a trainee or a tutor).', avail: pen, steps: [
      { text: 'Press the round green pen at the bottom right.', aim: '.nbk-arc', done: { shown: '.nbk-sheet.on' } },
      { text: 'Write the note in the box.', aim: '.nbk-sheet.on textarea', done: { typed: '.nbk-sheet.on textarea', min: 4 }, settle: true },
      { text: 'Press Save, or Send if it goes to someone.', aim: '.nbk-sheet.on .nbk-btn.go', done: { any: [{ hidden: '.nbk-sheet.on' }, { text: '.nbk-sheet.on .nbk-btn.go', has: 'Saved' }] } }
    ], end: 'The note is kept in the notebook.' },
    voice_note: { for: 'Record a voice note in the notebook instead of typing it.', avail: pen, steps: [
      { text: 'Press the round green pen at the bottom right.', aim: '.nbk-arc', done: { shown: '.nbk-sheet.on' }, skip: { shown: '.nbk-sheet.on' } },
      { text: 'Press Voice, then speak. I stop listening while you record.', aim: '.nbk-sheet.on .nbk-btn.rec', done: { shown: '.nbk-sheet.on .nbk-btn.rec.on' } }
    ], end: 'Press Stop when you have finished, then Save.' },
    say_something: { for: 'Tell Ramy something about Lite: a mistake on the page, an idea, a complaint (Say something, your opinion matters).', avail: function(){ return !!h.q('.say-pill'); }, steps: [
      { text: 'Scroll to the foot of the page and press Say something.', aim: '.say-pill', done: { click: '.say-pill' } }
    ], end: 'Write it in the box that opens, then send it. No name is kept.' },
    print: { for: 'Print this page, or save it as a PDF.', avail: function(){ return !!h.firstSeen('#pdfBtn, .btn-print, [data-print]'); }, steps: [
      { text: 'Press Print, at the bottom of the page.', aim: '#pdfBtn, .btn-print, [data-print]', done: { click: '#pdfBtn, .btn-print, [data-print]' } }
    ], end: 'In the print window, choose Save as PDF as the printer to keep a file.' }
  };
  var facts = [
    'Everything typed or chosen saves by itself. The small pill at the bottom left says Saving, then Saved. Safe to leave.',
    'If the pill says Could not reach the course, the page is showing what this browser already had. Check the internet connection, then reload the page.',
    'If the pill says Not saved, another Lite link was opened in this browser. Reload this page.',
    'To reload the page, press ' + key + ' and R, or the round arrow beside the address bar. Nothing saved is lost.',
    'To make the words bigger, press ' + key + ' and the plus key. ' + key + ' and the minus key makes them smaller, and ' + key + ' and 0 puts them back.',
    'To find a word on the page, press ' + key + ' and F, then type it.',
    'To open a link in a new tab, hold ' + key + ' while clicking it.',
    'Lite opens from the course link that was sent by email. Keep that email: the link is the way in, and there is no password.',
    'If the page says to open the course link, open it again from the email.',
    'The round green pen at the bottom right is the notebook: notes kept with the course, and messages to a trainee or a tutor.',
    'Say something, at the foot of the page, sends a line to Ramy, who built Lite. It keeps no name.',
    'Help hears only after the Help button is pressed, and only until it is pressed again. It works in Chrome and Edge on a computer.',
    'Help explains the page. It never presses anything, and it never writes, judges or grades anyone\'s work.'
  ];
  var tips = [
    { id: 'c-reload', text: 'If the page ever looks out of date, reload it (' + key + ' and R). What is saved stays.' },
    { id: 'c-zoom', text: key + ' and the plus key makes everything on the page bigger. ' + key + ' and 0 puts it back.' },
    { id: 'c-find', text: key + ' and F finds any word on a long page.' },
    { id: 'c-pen', text: 'The green pen keeps a note with the course, so it is there on any computer you open Lite on.', when: { shown: '.nbk-arc' } },
    { id: 'c-say', text: 'Something wrong on a page? Say something, at the foot of the page, goes straight to Ramy.', when: { exists: '.say-pill' } }
  ];
  var all = { guide: walks, facts: facts, tips: tips, screen: { notebook_pen_on_page: pen } };
  return { tutor: all, trainee: all, assessor: { guide: { print: walks.print, say_something: walks.say_something }, facts: facts.filter(function(f){ return !/notebook/.test(f); }), tips: tips.filter(function(t){ return t.id !== 'c-pen'; }) },
    volunteer: { guide: {}, facts: [facts[3], facts[4], facts[7], facts[11]], tips: [] } };
});
