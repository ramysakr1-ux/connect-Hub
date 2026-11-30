/* Help on TP point sets (28_tp_point_sets.html), 30 Nov 2026.
 * A tutor's page: a set is the course's teaching practice points written once against a coursebook, a TP at a time,
 * three lessons a TP, each taught by a teaching set on its own day. A set from Lite's library reads as written; a set
 * begun with Write your own set is the tutor's to write. The TP points page deals the set to the trainees. Trainees and
 * the assessor see only "This is a tutor's page", so only the tutor has a guide here. Every label is the page's own. */
HubHelpGuides.add('28_tp_point_sets', function(h){
  var q = h.q, qa = h.qa, seen = h.seen, firstSeen = h.firstSeen;
  var editor = function(){ return !!firstSeen('.head'); };
  var lites = function(){ return !!firstSeen('.cxnote'); };
  var own = function(){ return editor() && !lites(); };
  var bodyOpen = function(){ return !!firstSeen('.sbody'); };
  var openTp = { text: 'Press a TP, in the list under the set, to open it. Each TP has three lessons, one for each trainee who teaches that day.',
    aim: '.shead', done: function(){ return bodyOpen(); }, skip: function(){ return bodyOpen(); } };
  var inBody = function(sel){ return function(){ return firstSeen('.sbody ' + sel); }; };
  var menuOpen = function(){ var d = q('.addmenu'); return !!(d && d.open); };
  var addMenu = { text: 'Press + Add a set, at the end of the tabs.', aim: '.addmenu > summary', done: menuOpen, skip: menuOpen };

  /* the whole job (30 Nov 2026): start a set, name it, write the first lesson of a TP */
  var writeSet = { for: 'Write a set of your own from start to finish: start it, name it, then write a TP\'s lessons (how do I write a set, how do I write the TP points, where do I start, what do I do here, take me through it).',
    avail: function(){ return own() || !!firstSeen('#make, .addmenu > summary'); },
    steps: [
      { text: 'Press Your own set, at the right.', aim: '#make', done: { shown: '.head' }, skip: function(){ return own() || !firstSeen('#make'); } },
      { text: addMenu.text, aim: addMenu.aim, done: menuOpen, skip: function(){ return own() || !!firstSeen('#make') || menuOpen(); } },
      { text: 'Press Write your own set, in the menu.', aim: '#addset', done: { click: '#addset' }, skip: function(){ return own() || !!firstSeen('#make'); } },
      { text: 'Write the set\'s name in the box beside This set is.', aim: '#setname', done: { edited: '#setname' }, settle: true },
      { text: 'Write the coursebook in the box beside Coursebook. Level, under it, is chosen from the list.', aim: '#book', done: { edited: '#book' }, settle: true },
      openTp,
      { text: 'Now the first lesson. Choose its type under Lesson type, in the slot of the lesson.', aim: inBody('select[data-sl$="|type"]'), done: { edited: '.sbody select[data-sl$="|type"]' } },
      { text: 'Write the main aim in the box beside Main aim, in the same slot.', aim: inBody('textarea[data-sl$="|aim"]'), done: { edited: '.sbody textarea[data-sl$="|aim"]' }, settle: true }
    ],
    end: 'That is one lesson begun. Sub aim, Pages and Add a stage are in the same slot. Each TP has three lessons. It saves by itself. When the set is written, deal it on TP points.' };
  var guide = {
    write_whole_set: writeSet,
    start_own: { for: 'Start a new, empty set of your own (begin a set, add a set).', avail: function(){ return !!firstSeen('#make, .addmenu > summary'); },
      steps: function(){
        if (firstSeen('#make')) return [{ text: 'Press Your own set, at the right.', aim: '#make', done: { shown: '.head' } }];
        return [addMenu, { text: 'Press Write your own set, in the menu.', aim: '#addset', done: { click: '#addset' } }];
      }, end: 'A new set is open, with every TP empty. Write it a TP at a time. It saves by itself.' },
    take_library: { for: 'Take a set from Lite\'s library, the TP Point Pool (sets already written for a coursebook, use a ready-made set).', avail: function(){ return !!firstSeen('#takelib, .addmenu > summary'); },
      steps: function(){
        if (firstSeen('#takelib')) return [{ text: 'Press Lite\'s library, at the left.', aim: '#takelib', done: { click: '#takelib' } }];
        return [addMenu, { text: 'Press Browse the TP Point Pool, in the menu.', aim: '#addlib', done: { click: '#addlib' } }];
      }, end: 'The Pool opens on the TP points page. Help is on that page too.' },
    switch_set: { for: 'Open another of the course\'s sets (another book, another group\'s set).', avail: function(){ return qa('.settab[data-set]').filter(seen).length > 1; },
      steps: [{ text: 'Press the set\'s tab, at the top. The open set\'s tab is filled in.', aim: '.settab[data-set]:not(.on)', done: { click: '.settab[data-set]' } }],
      end: 'That set is open.' },
    open_tp: { for: 'Open a TP of the set to read or write its three lessons.', avail: editor, steps: [openTp], end: 'The TP is open. Press its line again to close it.' },
    lesson_type: { for: 'Choose a lesson\'s type: grammar, vocabulary, functional language, reading, listening, speaking or writing.', avail: own,
      steps: [openTp, { text: 'Choose the type under Lesson type, in the slot of the lesson.', aim: inBody('select[data-sl$="|type"]'), done: { edited: '.sbody select[data-sl$="|type"]' } }],
      end: 'Saved. The rotation uses the type to keep the range.' },
    main_aim: { for: 'Write a lesson\'s main aim.', avail: own,
      steps: [openTp, { text: 'Write the main aim in the box beside Main aim, in the slot of the lesson.', aim: inBody('textarea[data-sl$="|aim"]'), done: { edited: '.sbody textarea[data-sl$="|aim"]' }, settle: true }],
      end: 'It saves when you leave the box.' },
    sub_aim: { for: 'Write a lesson\'s sub aim.', avail: own,
      steps: [openTp, { text: 'Write the sub aim in the box beside Sub aim, in the slot of the lesson.', aim: inBody('input[data-sl$="|sub"]'), done: { edited: '.sbody input[data-sl$="|sub"]' }, settle: true }],
      end: 'It saves when you leave the box.' },
    pages: { for: 'Write the pages and exercises a lesson teaches from.', avail: own,
      steps: [openTp, { text: 'Write the pages in the box beside Pages, one line each, for example SB page 12, exercises A to D.', aim: inBody('textarea[data-sl$="|pages"]'), done: { edited: '.sbody textarea[data-sl$="|pages"]' }, settle: true }],
      end: 'It saves when you leave the box. The number box beside it is the page the book opens at.' },
    add_stage: { for: 'Add a stage to a lesson\'s procedure.', avail: function(){ return own(); },
      steps: [openTp, { text: 'Press Add a stage, under Procedure in the slot of the lesson.', aim: inBody('[data-stadd]'), done: { click: '[data-stadd]' } }],
      end: 'A new stage is at the foot of the procedure. Write its name, and its time where the box asks for one.' },
    paste_stages: { for: 'Turn a written-up lesson into stages (paste a lesson, import the stages from text).', avail: own,
      steps: [openTp,
        { text: 'Press Paste a written-up lesson instead, under Add a stage.', aim: inBody('details.paste > summary'), done: function(){ return qa('.sbody details.paste').some(function(d){ return d.open; }); }, skip: function(){ return qa('.sbody details.paste').some(function(d){ return d.open; }); } },
        { text: 'Paste the lesson in the box. Each line shaped Name, a colon, then the text becomes a stage.', aim: function(){ var d = qa('.sbody details.paste').filter(function(x){ return x.open; })[0]; return d ? q('textarea', d) : null; }, done: { edited: '.sbody [data-paste]' }, settle: true },
        { text: 'Press Turn it into stages, under the box.', aim: function(){ var d = qa('.sbody details.paste').filter(function(x){ return x.open; })[0]; return d ? q('[data-pasted]', d) : null; }, done: { click: '[data-pasted]' } }
      ], end: 'The stages are in the procedure. Times and interaction are yours to add.' },
    scaffolding: { for: 'Change how much a TP gives the trainee: Full, Guided, Outline or Bare (the scaffolding).', avail: own,
      steps: [openTp, { text: 'Choose under Scaffolding, at the top of the TP.', aim: inBody('select[data-scaf]'), done: { edited: '.sbody select[data-scaf]' } }],
      end: 'Changed. The line under it says what that level gives.' },
    context: { for: 'Write the context of a TP\'s day, what its three lessons are about.', avail: own,
      steps: [openTp, { text: 'Write it in the box beside Context, at the top of the TP.', aim: inBody('input[data-ctx]'), done: { edited: '.sbody input[data-ctx]' }, settle: true }],
      end: 'It saves when you leave the box.' },
    name_set: { for: 'Name the set (what the tabs call it).', avail: own,
      steps: [{ text: 'Write the set\'s name in the box beside This set is.', aim: '#setname', done: { edited: '#setname' }, settle: true }],
      end: 'It saves when you leave the box.' },
    coursebook: { for: 'Write the set\'s coursebook and its level.', avail: own,
      steps: [{ text: 'Write the coursebook in the box beside Coursebook. Level, under it, is chosen from the list.', aim: '#book', done: { edited: '#book' }, settle: true }],
      end: 'It saves when you leave the box.' },
    book_link: { for: 'Add the link to the book, or to the audio folder (where the book lives).', avail: function(){ return !!firstSeen('#url'); },
      steps: [{ text: 'Paste the link in the box beside Link to the book. Link to the audio is under it.', aim: '#url', done: { edited: '#url, #audiourl' }, settle: true }],
      end: 'It saves when you leave the box. Every lesson\'s card links to it.' },
    contribute: { for: 'Offer this set to the TP Point Pool, for other centers to teach from (contribute it, share it).', avail: function(){ return !!firstSeen('#offer, #offerdl'); },
      steps: [
        { text: 'Press Contribute this set, under the TPs.', aim: '#offer', done: { shown: '#offerdl' }, skip: { shown: '#offerdl' } },
        { text: 'Write how the credit should read, in the box beside Credit it to.', aim: '#offerby', done: function(){ var e = q('#offerby'); return !!(e && e.value.trim()); }, skip: function(){ var e = q('#offerby'); return !!(e && e.value.trim()); }, settle: true },
        { text: 'Tick the first box: These lessons are our own work.', aim: '#offerown', done: { checked: '#offerown' }, skip: { checked: '#offerown' } },
        { text: 'Tick the second box: Connect may edit, ask about, decline or publish it.', aim: '#offerrev', done: { checked: '#offerrev' }, skip: { checked: '#offerrev' } },
        { text: 'Press Contribute. It goes to Connect, and nobody else sees it until it is in the Pool.', aim: '#offerdl', done: { click: '#offerdl' } }
      ], end: function(){ return firstSeen('.offered') ? 'It is sent. The set shows where the offer has got to.' : 'If it did not send, the line at the foot says so, and the set is in your downloads to email.'; } },
    take_off: { for: 'Take a set off this course (remove it, put it on the shelf).', avail: function(){ return !!firstSeen('#takeoff'); },
      steps: [{ text: 'Press take it off this course, beside On this course. A set of your own waits on the shelf. One of Lite\'s goes back to the Pool.', aim: '#takeoff', done: { click: '#takeoff' } }],
      end: 'It is off the course. Put back, on the shelf, brings one of your own back.' },
    put_back: { for: 'Put a set from the shelf back on the course.', avail: function(){ return !!firstSeen('[data-putback]'); },
      steps: [{ text: 'Press Put back, on the set on the shelf.', aim: '[data-putback]', done: { click: '[data-putback]' } }], end: 'It is back on the course.' },
    to_tp_points: { for: 'Go to TP points, to choose which set each group uses, the lesson length, or to deal the lessons.', avail: function(){ return !!firstSeen('.head a[href="24_tp_points.html"]'); },
      steps: [{ text: 'Press chosen on TP points, beside Used by.', aim: '.head a[href="24_tp_points.html"]', done: { click: 'a[href="24_tp_points.html"]' } }],
      end: 'TP points opens. Help is on that page too.' },
    back: { for: 'Go back to the page before.', steps: [{ text: function(){ var b = q('#back'); return 'Press ' + (b ? b.textContent.trim() : 'Back') + ', at the top left.'; }, aim: '#back', done: { click: '#back' } }],
      end: 'The page before opens. Help is there too.' }
  };
  var facts = [
    'The order of the work on this page: start a set of your own, or take one from Lite\'s library. Name it and write its coursebook. Open a TP and write its three lessons. Then deal the set on TP points.',
    function(){ return !editor() ? 'What to do next: no set is open. Choose Lite\'s library, at the left, for a set already written, or Your own set, at the right, to write one.' : lites() ? 'This set is Lite\'s and is ready as written. What to do next: deal it on TP points.' : 'What to do next: open a TP that is not written yet and write its three lessons. Each TP\'s line says whether it is written.'; },
    'A set is not given to the trainees from this page. To give it to them, go to TP points: choose the set for each group there, deal the TP points, and release them.',
    'This page is for tutors only. Trainees cannot open it. They read their lessons on their own TP points page.',
    'A set is the course\'s TP points written once against a coursebook: a TP at a time, each taught twice because the group teaches on alternate days, and three lessons in each.',
    'The set says what each lesson is. TP points deals the trainees into the lessons, and nothing reaches a trainee until it is dealt and released there.',
    'There is no Save button. A box saves when you leave it, and a choice saves at once. The line at the foot says Saved.',
    'Leaving a box redraws the page, so the click on the next box can be lost. Click the next box again if the cursor is not in it.',
    'A set from Lite\'s library cannot be edited: it says Lite\'s set at the top. The links to the book and the audio stay yours to add.',
    'A set begun with Write your own set, or Your own set, is the tutor\'s to write.',
    'Scaffolding steps down by TP: Full for TP1 and TP2, Guided for TP3 and TP4, Outline for TP5, and Bare for TP6. It can be changed for any TP.',
    'Not yet to the Connect standard, on a lesson, lists what the standard asks for at that TP\'s scaffolding, for example a main aim that starts By the end of the lesson at Full, or one word from TP3.',
    'Full lessons add up their stage minutes against the lesson length, and say when a lesson runs over.',
    'Import a document fills a TP\'s three lessons from a Word document written as Slot: 1, Slot: 2 and Slot: 3. Nothing is uploaded; the file is read on this computer.',
    'Attach a page, under Scans, adds the page itself to a lesson, so the trainee reads it in their card and can print it.',
    'Follows says a lesson is built on another, so a smaller teaching set gets it only together with the lesson it follows.',
    'Which group uses which set is chosen on TP points, not here. So is the lesson length.',
    'A set a group uses cannot be taken off. Choose another set for that group on TP points first.',
    'Contribute this set offers a set of your own to the TP Point Pool. The writing travels; scans, recordings and links do not.',
    'Something wrong with this lesson, on each lesson, sends a line about that lesson to Ramy, who built Lite.'
  ];
  var tips = [
    { id: 'ps-paste', after: 'add_stage', text: 'Paste a written-up lesson instead turns lines like Lead-in: ask two questions into stages at once.' },
    { id: 'ps-import', after: 'open_tp', text: 'Import a document, at the top of a TP, fills all three lessons from one Word document.' },
    { id: 'ps-map', when: { shown: '.sm-cell' }, text: 'The small grid of squares above the TPs opens a TP too, and shows which are written.' },
    { id: 'ps-shelf', when: { shown: '#shelf' }, text: 'Drag a tab onto the shelf to take a set off the course. Drag it back, or press Put back, to return it.' }
  ];
  var screen = {
    sets: function(){ return qa('.settab[data-set]').length; }, editing_a_set: editor, lites_set: lites, choosing_how_to_start: { shown: '.tchoice' },
    tp_open: bodyOpen, written_tps: { count: '.shead .state.done' }, standard_notes: { count: '.std-warn' }, offer_panel_open: { shown: '#offerdl' },
    sets_on_the_shelf: { count: '[data-putback]' }, used_by_a_group: function(){ return !firstSeen('#takeoff') && editor(); }
  };
  var tutor = { about: 'the TP point sets page, where a tutor takes a set of teaching practice lessons from Lite\'s library or writes the course\'s own, a TP at a time: each lesson\'s type, aims, pages, audio, scans and stages',
    guide: guide, facts: facts, tips: tips, screen: screen, names: function(){ return []; } };
  /* a trainee or the assessor who opens this page sees only "This is a tutor's page" */
  var trainee = { about: 'the TP point sets page, which is a tutor\'s page: a trainee sees only a line saying so',
    guide: {}, facts: ['This is a tutor\'s page, where tutors write the course\'s TP points. There is nothing for a trainee to do here.', 'A trainee\'s own TP points are on the course home. Open the course link again to go there.'], tips: [], screen: {} };
  var assessor = { about: 'the TP point sets page, which is a tutor\'s page: the assessor sees only a line saying so',
    guide: {}, facts: ['This is a tutor\'s page, where tutors write the course\'s TP points. There is nothing for the assessor to read here.', 'The lesson dealt to each trainee for each TP is on the TP points page, which opens from the assessor pack.'], tips: [], screen: {} };
  return { tutor: tutor, trainee: trainee, assessor: assessor };
});
