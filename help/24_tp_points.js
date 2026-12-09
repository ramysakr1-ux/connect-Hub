/* Help on TP points (24_tp_points.html), 30 Nov 2026.
 * A trainee reads their next lesson here: the aims, the procedure, the materials, the same afternoon's other lessons,
 * and prints it. A tutor chooses the TP point set for each group, deals a lesson to every trainee, changes any of them,
 * and releases them per group. The assessor reads. Every label here is the page's own. */
HubHelpGuides.add('24_tp_points', function(h){
  var q = h.q, qa = h.qa, seen = h.seen, firstSeen = h.firstSeen;
  var dealt = function(){ return !!firstSeen('.relstrip, section.group .ggrid, section.group .relbar'); };
  var relBtn = function(on){ return firstSeen('.relstrip [data-rel][data-on="' + on + '"]') || firstSeen('[data-rel][data-on="' + on + '"]'); };
  var label = function(el, dflt){ return el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : dflt; };

  /* ---- the trainee ---- */
  var openDay = function(){ return firstSeen('section.day:not(.past) .mine-block'); };
  var matOpen = function(){ return !!firstSeen('#hubReader'); };
  var printBtn = function(){ return firstSeen('section.day:not(.past) .ls-primary.printme') || firstSeen('.printme[onclick^="printTP"]'); };
  var traineeGuide = {
    /* the whole job (30 Nov 2026): read the lesson, open a material, print it */
    read_tp: { for: 'Read your TP point from start to finish: what you teach, when, the aims, the procedure and the materials, then print it (how do I see my lesson, what am I teaching, where do I start, what do I do here).',
      avail: function(){ return !!openDay() && !!printBtn(); },
      steps: [
        { text: 'Your lesson is the open card. Read When, the aims, the procedure and Before you teach. Then press a card under Your materials, at the right, to open a page.', aim: '.ls-mat', done: { shown: '#hubReader' }, skip: function(){ return matOpen() || !firstSeen('.ls-mat'); } },
        { text: 'Press Close, at the top, when you have read it. The other materials are under this one.', aim: '#hubReader .rd-close', done: { hidden: '#hubReader' }, skip: function(){ return !matOpen(); } },
        { text: function(){ return firstSeen('.ls-mat') ? 'Press Print my TP point, at the top right of your lesson, to print it or keep it as a PDF.' : 'Your lesson is the open card: When, the aims, the procedure and Before you teach. To print it, press Print my TP point, at the top right.'; },
          aim: printBtn, done: { click: '.printme[onclick^="printTP"]' } }
      ], end: 'That is your TP point. Before you teach, on the card, says what to write for it. The lesson plan is on its own page: press Back, then open it from your home.' },
    print_tp: { for: 'Print the TP point, or save it as a PDF (print my lesson).', avail: function(){ return !!firstSeen('.mine-block .ls-primary.printme, .mine-block .printme'); },
      steps: [{ text: 'Press Print my TP point, at the top right of your lesson.', aim: function(){ return firstSeen('section.day:not(.past) .ls-primary.printme') || firstSeen('.printme[onclick^="printTP"]'); }, done: { click: '.printme[onclick^="printTP"]' } }],
      end: 'In the print window, choose Save as PDF as the printer to keep a file. On an iPad, if the button says the pages are ready, press it again.' },
    print_pages: { for: 'Print only the pages of the book the lesson uses (print my pages).', avail: function(){ return !!firstSeen('.printme[onclick^="printPages"]'); },
      steps: [{ text: 'Press Print my pages, beside Print my TP point.', aim: '.printme[onclick^="printPages"]', done: { click: '.printme[onclick^="printPages"]' } }],
      end: 'The pages print one to a sheet. If the button said Getting your pages, it waits for them first.' },
    open_material: { for: 'Open one of the materials for the lesson: a page of the Student\'s Book, the Teacher\'s Book, a copy (your materials).', avail: function(){ return !!firstSeen('.ls-mat'); },
      steps: [
        { text: 'Press a card under Your materials, at the right of your lesson.', aim: '.ls-mat', done: { shown: '#hubReader' }, skip: { shown: '#hubReader' } },
        { text: 'Press Close, at the top, when you have finished. The other materials are under this one.', aim: '#hubReader .rd-close', done: { hidden: '#hubReader' } }
      ], end: 'The page is closed.' },
    same_afternoon: { for: 'See what the others teaching on the same day are teaching (the other lessons, what they teach).', avail: function(){ return !!firstSeen('.ls-aft > summary'); },
      steps: [{ text: 'Press What they teach, beside one of the other lessons under The same afternoon.', aim: '.ls-aft > summary', done: function(){ return qa('details.ls-aft').some(function(d){ return d.open; }); } }],
      end: 'Their lesson is open there. Press it again to fold it away.' },
    earlier_tp: { for: 'Look again at an earlier TP point (one already taught, the TP before).', avail: function(){ return !!firstSeen('section.day.past > details > summary'); },
      steps: [{ text: 'Press the line of an earlier TP, at the top of the page.', aim: 'section.day.past > details > summary', done: function(){ return qa('section.day.past > details').some(function(d){ return d.open; }); } }],
      end: 'That TP point is open. Press its line again to fold it away.' },
    micro_teaching: { for: 'Open micro-teaching for the lesson (rehearse it with the group).', avail: function(){ return !!firstSeen('.ls-fact a[href^="43_micro_teaching"]'); },
      steps: [{ text: 'Press Micro-teaching, under Rehearse it.', aim: '.ls-fact a[href^="43_micro_teaching"]', done: { click: '.ls-fact a[href^="43_micro_teaching"]' } }],
      end: 'Micro-teaching opens. Help is on that page too.' },
    back_home: { for: 'Go back (to the page before, or the course home).', steps: [{ text: 'Press Back, at the top left.', aim: '#back', done: { click: '#back' } }], end: 'The page you came from opens, or your home. Help is there too.' }
  };
  var traineeFacts = [
    'This page is for reading the next TP point: what to teach, when, the aims, the procedure and the materials. Nothing is written or turned in here. The order: read it, print it, then write the lesson plan on its own page.',
    'The lesson plan and the language analysis are not written or turned in on this page. They are on their own page: press Back, at the top left, then open the lesson plan from your home.',
    'What to do next: read the TP point, look at Before you teach for what to write and by when, then go to the lesson plan page from your home.',
    function(){ return firstSeen('.ls-mat') ? 'The book pages for the lesson are the cards under Your materials, at the right of the lesson. Press a card to open the page. Print my pages prints them.' : 'This TP point has no book pages added under Your materials, so there are no pages to open or print here. Ask your tutor which pages the lesson uses.'; },
    'Can a trainee change their lesson? No. A trainee cannot change or swap a TP point on this page. Only a tutor can change it, so ask your tutor.',
    'This page shows the trainee\'s own TP point: the lesson, its aims, the procedure, the materials and when it is.',
    'Only the next TP is open. The ones already taught fold away at the top and can be opened again. The ones after the next are not shown yet.',
    'The next TP point opens by itself, by the course\'s rule: usually when the day\'s teaching ends, or the day before at a set time. A tutor can also send it by hand.',
    'If the page says the tutor has not released the teaching practice points yet, the tutor releases them for the group first.',
    'Before you teach says what to write for this TP, a lesson plan and a language analysis or nothing, and by when.',
    'When says the time of the lesson, and which slot it is, for example Slot 1 of 3.',
    'Your materials are the pages and copies the lesson uses. Pressing one opens it over the whole window, with the lesson\'s other materials under it. A card that says no scan has been added means use it from the coursebook.',
    'To zoom a page, press plus or minus at the top. On a laptop each press, each notch of the wheel with Ctrl, or each pinch on the trackpad moves one step: Fit, 125%, 150%, 200%, 300%. On a phone two fingers pinch. A double click, or a double tap, zooms into the spot and a second one fits it back. Close, or Esc, goes back to the lesson.',
    'On a laptop, Side by side, at the top of an open material, puts it at the right so the lesson can be read beside it. Whole window takes it back. Lite remembers which one you chose.',
    'The same afternoon lists the other lessons on that day. What they teach opens one. Those lessons are not yours.',
    'Where two trainees are on the same page, the card says so and names each one\'s exercises.',
    'You write the main aim in full in your plan, on the cards for TP3 and TP4, means the card gives the aim in a word and the plan says it in full. Yours to choose means the sub aim is the trainee\'s own.',
    'Also yours: an unassessed lesson, on a card, is a lesson taught on the other teaching set\'s day. There is no lesson plan to write and no feedback, and it is not one of the six assessed hours.',
    'Missed, on a lesson, means it is taught later on the make-up day shown, before the next TP.',
    'Print my TP point prints the lesson. Print my pages prints only the book pages, one to a sheet.',
    'On an iPad or an iPhone the print button may say the pages are ready. Press it again to print.',
    'Nothing on this page is typed or saved by the trainee. It is for reading and printing.',
    'The planning grid is the page for TP7 and TP8, which are the trainee\'s own.'
  ];
  var traineeTips = [
    { id: 'tp-tr-pdf', after: 'print_tp', text: 'Choose Save as PDF as the printer to keep the TP point on your computer.' },
    { id: 'tp-tr-esc', after: 'open_material', text: 'The Escape key closes the page at the side too.' },
    { id: 'tp-tr-aft', when: { shown: '.ls-aft' }, text: 'The other lessons on your day are at the foot, under The same afternoon. Plan with the others so the lessons follow on.' },
    { id: 'tp-tr-past', when: { shown: 'section.day.past' }, text: 'Your earlier TPs stay at the top of the page. Open one to see what you taught.' }
  ];

  /* ---- the tutor ---- */
  var tutorGuide = {
    /* the whole job (30 Nov 2026): choose the lessons, deal, check, release */
    set_up_points: { for: 'Give the trainees their TP points from start to finish: choose the lessons, deal them, check them, release them to each group (how do I do the TP points, where do I start, how do I set this up, take me through it).',
      avail: function(){ return !!firstSeen('#typesOnly, [data-openpool], #build, #cbdeal, [data-rel]'); },
      steps: [
        { text: 'First choose the lessons under Step 1: Open the library, for a set written for a coursebook, or Or deal lesson types only.', aim: function(){ return firstSeen('#typesOnly') || firstSeen('[data-openpool]'); },
          done: function(){ var b = q('#build'); return !!(b && !b.disabled); }, skip: function(){ var b = q('#build'); return dealt() || !b || !b.disabled; } },
        { text: function(){ return firstSeen('#cbdeal') ? 'Press ' + label(q('#cbdeal'), 'Deal TP points') + ', under Lesson length. Every trainee gets a lesson for each TP.' : 'Press Deal the TP points, under Step 2. Every trainee gets a lesson for each TP.'; }, aim: '#cbdeal, #build', done: { click: '#cbdeal, #build' },
          skip: function(){ return dealt() || !firstSeen('#cbdeal, #build'); } },
        { text: function(){ return 'Check the lessons under each group. Then press ' + label(relBtn(1), 'Release to Group') + ', at the top. The trainees in that group then see their own TP points.'; }, aim: function(){ return relBtn(1); }, done: { click: '[data-rel][data-on="1"]' },
          skip: function(){ return !relBtn(1); } }
      ], end: function(){ return relBtn(1) ? 'A group still says Not released. Press its Release button, at the top, when its lessons are right.' : relBtn(0) ? 'That is the whole job: the lessons are dealt and released. Any lesson can still be changed: swap two trainees, Earlier, Later, or Materials.' : 'When the lessons are dealt, check them and release them to each group, at the top.'; } },
    take_set: { for: 'Take a TP point set from Lite\'s library, the TP Point Pool (choose a book for a group, Lite\'s library).',
      avail: function(){ return !!firstSeen('[data-openpool], #poolin'); },
      steps: [
        { text: function(){ var a = firstSeen('.tcard.lib'); return a ? 'Press Open the library, on Lite\'s library under Step 1.' : 'Press Browse the TP Point Pool.'; }, aim: '[data-openpool]', done: { shown: '#poolin' }, skip: { shown: '#poolin' } },
        { text: 'Press Take this set, beside the book and level your group teaches from. The level buttons at the top of the Pool narrow the list.', aim: '#poolin [data-ptake]', done: { click: '#poolin [data-ptake]' } }
      ], end: 'The set is copied onto this course. Nothing reaches a trainee until the points are dealt and released.' },
    types_only: { for: 'Deal lesson types only, without a set (no book, just grammar, vocabulary and skills).', avail: function(){ return !!firstSeen('#typesOnly'); },
      steps: [{ text: 'Press Or deal lesson types only, without a set, under the two cards.', aim: '#typesOnly', done: { hidden: '#typesOnly' } }],
      end: 'Deal the TP points, under Step 2, is ready now.' },
    deal: { for: 'Deal the TP points: give every trainee a lesson for each TP (build the rotation).', avail: function(){ var c = firstSeen('#cbdeal'); return !!(firstSeen('#build') || (c && !/again/.test(c.textContent || ''))); },
      steps: [
        { text: 'First choose the lessons under Step 1: Open the library, or Or deal lesson types only.', aim: function(){ return firstSeen('#typesOnly') || firstSeen('[data-openpool]'); },
          done: function(){ var b = q('#build'); return !!(b && !b.disabled); }, skip: function(){ var b = q('#build'); return !b || !b.disabled; } },
        { text: function(){ return firstSeen('#cbdeal') ? 'Press ' + label(q('#cbdeal'), 'Deal TP points') + ', under Lesson length.' : 'Press Deal the TP points, under Step 2.'; }, aim: '#cbdeal, #build', done: { click: '#cbdeal, #build' } }
      ], end: 'Every trainee has a lesson for each TP. Check them, then release them to each group.' },
    group_set: { for: 'Choose which set a group uses (change the book for a group).', avail: function(){ return !!firstSeen('select[data-cbset]'); },
      steps: [{ text: 'Choose the set in the list beside the group, under 1, Choose a set for each group.', aim: 'select[data-cbset]', done: { edited: 'select[data-cbset]' } }],
      end: 'The group uses that set now. Deal the TP points to give it out.' },
    lesson_length: { for: 'Change how many minutes each TP lesson lasts (the lesson length).', avail: function(){ return !!firstSeen('input[data-cblen]'); },
      steps: [{ text: 'Type the minutes in the box for that TP, under Lesson length.', aim: 'input[data-cblen]', done: { edited: 'input[data-cblen]' }, settle: true }],
      end: 'It saves when you leave the box. Between 15 and 120 minutes.' },
    release: { for: 'Release the TP points to a group, so the trainees see their lessons (send them, publish them).', avail: function(){ return !!relBtn(1); },
      steps: [{ text: function(){ return 'Press ' + label(relBtn(1), 'Release to Group') + ', at the top. The trainees in that group then see their own TP points.'; }, aim: function(){ return relBtn(1); }, done: { click: '[data-rel][data-on="1"]' } }],
      end: 'Released. The chip beside the group says Released.' },
    take_back: { for: 'Take the TP points back from a group, so the trainees no longer see them (unrelease, hide).', avail: function(){ return !!relBtn(0); },
      steps: [{ text: 'Press Take it back, beside Released, at the top. The trainees in that group then see nothing until you release again.', aim: function(){ return relBtn(0); }, done: { click: '[data-rel][data-on="0"]' } }],
      end: 'Taken back. Release it again whenever you like.' },
    swap: { for: 'Swap two trainees\' lessons in the same TP (change who teaches what).', avail: function(){ return !!firstSeen('.gchip'); },
      steps: [
        { text: 'Tap the initials on the lesson of the first trainee. On a laptop you can also drag the initials onto the other lesson.', aim: '.gchip', done: { shown: '.gchip.picked' }, skip: { shown: '.gchip.picked' } },
        { text: 'Tap the name of the other lesson, in the same TP, to swap with.', aim: function(){ var p = q('.gchip.picked'), row = p && p.closest('.grow'), c = row ? qa('.gcard[data-gcard]', row).filter(function(x){ return !x.contains(p); })[0] : null; return c ? q('.gt', c) || c : null; },
          done: { all: [{ click: '[data-gcard]' }, { hidden: '.gchip.picked' }] } }
      ], end: 'The two lessons are swapped. It is saved.' },
    reorder: { for: 'Change the order of the lessons in a day (who teaches first, second, third).', avail: function(){ return qa('[data-gmove]').some(function(b){ return seen(b) && !b.disabled; }); },
      steps: [{ text: 'Press Earlier or Later on the lesson you want to move. Its trainee moves with it.', aim: function(){ return qa('[data-gmove]').filter(function(b){ return seen(b) && !b.disabled; })[0]; }, done: { click: '[data-gmove]' } }],
      end: 'The order is changed. It is saved.' },
    materials: { for: 'Add or change a lesson\'s materials: the main aim, the sub aim, the pages, the coursebook link, the audio, scanned pages, or a make-up.',
      avail: function(){ return !!firstSeen('[data-mats]'); },
      steps: [
        { text: 'Press Materials, on the lesson.', aim: '.gacts [data-mats], [data-mats]', done: { shown: '.mats' }, skip: { shown: '.mats' } },
        { text: 'Write what you need in the box that opened, for example the Main aim. For a make-up, tick Missed it, teaches it later, at the top.', aim: '.mats [data-m="point"]', done: { edited: '.mats [data-m], .mats [data-mk], #matsFile' }, settle: true },
        { text: 'Press Close, at the bottom of the box.', aim: '#matsClose', done: { hidden: '.mats' } }
      ], end: 'It is saved. The trainee sees it on their card once the points are released.' },
    change_type: { for: 'Change a trainee\'s lesson type for one TP in the table of lesson types.', avail: function(){ return !!firstSeen('details.astable > summary'); },
      steps: [
        { text: 'Press The same, as a table of lesson types, under the lessons of the group.', aim: 'details.astable > summary', done: { open: 'details.astable' }, skip: { open: 'details.astable' } },
        { text: 'Choose the lesson type in the trainee\'s TP cell.', aim: 'details.astable[open] select[data-tp]', done: { edited: 'details.astable select[data-tp]' } }
      ], end: 'Changed. The checks under the group read what is on the page.' },
    see_as: { for: 'See the page as one trainee sees it (trainee view, see it as).', avail: function(){ return !!firstSeen('#viewas'); },
      steps: [{ text: 'Choose the trainee in See it as, above the groups.', aim: '#viewas', done: { edited: '#viewas' } }],
      end: 'This is their page as they read it. Nothing here is saved. My own view, in the same list, comes back.' },
    print_map: { for: 'Print the practice map: every trainee\'s lesson type for each TP.', avail: function(){ return qa('.gridlede button').some(seen); },
      steps: [{ text: 'Press Print the practice map, above the groups.', aim: '.gridlede button', done: { click: '.gridlede button' } }],
      end: 'In the print window, choose Save as PDF as the printer to keep a file.' },
    tp_out: { for: 'Choose when the next TP points go out to the trainees.', avail: function(){ return !!firstSeen('.tpout .oo'); },
      steps: [{ text: 'Choose one under When the next TP points go out: When they finish teaching, The day before their next TP, or By hand.', aim: '.tpout .oo', done: { click: '.tpout .oo' } }],
      end: function(){ return firstSeen('[data-send]') ? 'Saved. By hand: press Send TP and its number, beside each teaching set, when it is time.' : 'Saved. The trainees\' next points open by that rule.'; } },
    send_next: { for: 'Send a teaching set its next TP points by hand.', avail: function(){ return !!firstSeen('[data-send]'); },
      steps: [{ text: function(){ var b = firstSeen('[data-send]'); return 'Press ' + label(b, 'Send TP now') + ', beside the teaching set. Those trainees then see that TP point.'; }, aim: '[data-send]', done: { click: '[data-send]' } }],
      end: 'Sent. The line beside the set says which TP they have up to now.' },
    deal_again: { for: 'Deal the TP points again (rebuild the rotation).', avail: function(){ var c = firstSeen('#cbdeal'); return !!(firstSeen('#rebuild') || (c && /again/.test(c.textContent || ''))); },
      steps: [{ text: 'Press Deal TP points again. A lesson you changed by hand, and a make-up, are kept.', aim: '#rebuild, #cbdeal', done: { click: '#rebuild, #cbdeal' } }],
      end: 'Dealt again.' },
    write_set: { for: 'Write your own TP point set on the TP point sets page.', avail: function(){ return !!firstSeen('.tcard.own, a[href^="28_tp_point_sets"]'); },
      steps: [{ text: function(){ return firstSeen('.tcard.own') ? 'Press Write a set, on Your own set.' : 'Press Write a set.'; }, aim: '.tcard.own, a[href^="28_tp_point_sets"]', done: { click: '.tcard.own, a[href^="28_tp_point_sets"]' } }],
      end: 'The TP point sets page opens. Help is on that page too.' },
    how: { for: 'Read how this page works.', avail: function(){ return !!firstSeen('#tpHow'); },
      steps: [{ text: function(){ var b = q('#tpHow'); return b && /Hide/.test(b.textContent || '') ? 'Press Hide how it works, at the top.' : 'Press How it works, at the end of the line at the top.'; }, aim: '#tpHow', done: { click: '#tpHow' } }],
      end: function(){ return firstSeen('.tphow') ? 'How it works is open under the line at the top.' : 'It is folded away.'; } },
    first_days: { for: 'Open the Getting to know you activities for the first days.', avail: function(){ return !!firstSeen('a.gtkydoor[href^="31_"]'); },
      steps: [{ text: 'Press Open the activities, on Getting to know you.', aim: 'a.gtkydoor[href^="31_"]', done: { click: 'a.gtkydoor[href^="31_"]' } }],
      end: 'The activities open. Help is on that page too.' },
    demo_lessons: { for: 'Open the demo lessons for the first days.', avail: function(){ return !!firstSeen('a.gtkydoor[href*="demo-lessons"]'); },
      steps: [{ text: 'Press Open the demo lessons.', aim: 'a.gtkydoor[href*="demo-lessons"]', done: { click: 'a.gtkydoor[href*="demo-lessons"]' } }],
      end: 'The demo lessons open.' },
    back_dashboard: { for: 'Go back to the tutor dashboard.', steps: [{ text: 'Press Back, at the top left.', aim: '#back', done: { click: '#back' } }], end: 'The page you came from opens. Help is there too.' }
  };
  var tutorFacts = [
    'The order of the work on this page: first choose the lessons, then deal the TP points, then check and change any lesson, then release them to each group. Trainees see nothing until a group is released.',
    function(){ return !dealt() ? 'What to do next: the TP points are not dealt yet. Choose the lessons under Step 1, then press Deal the TP points under Step 2.' : relBtn(1) ? 'What to do next: a group is not released yet. Check its lessons, then press its Release button, at the top.' : 'Nothing is waiting here: the TP points are dealt and released. Any lesson can still be changed.'; },
    'Lesson plans, TP feedback and marking are not on this page. They open from the tutor dashboard: press Back, at the top left.',
    'This page has two steps: choose the lessons (a set from Lite\'s library, your own set, or lesson types only), then deal a lesson to every trainee.',
    'Dealing keeps the rotation balanced: nobody in a teaching set teaches the same type on the same day, and nobody meets a type twice within a level.',
    'Nothing reaches a trainee until the points are released to their group. The chip says Not released, and only tutors can see it.',
    'There is no Save button. Every change on this page saves by itself.',
    function(){ return (dealt() ? 'Any lesson can be changed by hand' : 'There are no lessons to change yet, because the TP points are not dealt. Once they are dealt, any lesson can be changed by hand') + ': swap two trainees, move a lesson Earlier or Later, or open Materials. Lite keeps what was changed, and any make-up, when it deals again.'; },
    'On a phone, tap a trainee\'s initials, then tap the lesson to swap with. On a laptop, drag the initials onto the other lesson.',
    'Materials holds the lesson\'s main aim, sub aim, lesson shape, coursebook link, materials lines, audio, scanned pages, and Missed it, teaches it later for a make-up.',
    'The checks under each group read what is on the page: no language-focus lesson, the same type on the same day, or the same type twice in one level.',
    'When the next TP points go out sets the rule for every trainee: when they finish teaching, the day before their next TP at a time, or by hand.',
    'See it as shows the page exactly as one trainee reads it. Nothing is saved, and nobody is signed in as them.',
    'Print the practice map prints every trainee\'s lesson type for each TP, one table per group.',
    'Unassessed, on a lesson, means a smaller teaching set has nobody for it. Taught by chooses who teaches it: someone from the other set, the tutor, someone else, or nobody.',
    'Worth a look, under the practice map line, lists things to check, such as a group of fewer than four or more than six trainees.',
    'Own lesson, on a lesson, keeps its type but clears the set\'s pages and aims from it, and opens Materials to write a lesson of your own.',
    'Which set each group uses, and the lesson length for each TP, are chosen under 1, Choose a set for each group, once a set is on the course.',
    'The TP point sets page is where a set is written or read. Write a set opens it.',
    'TP7 and TP8 are not dealt here. They are the trainees\' own, on the planning grid.'
  ];
  var tutorTips = [
    { id: 'tp-t-seeas', when: { shown: '#viewas' }, text: 'See it as, above the groups, shows any trainee\'s page as they read it, without signing in as them.' },
    { id: 'tp-t-tap', after: 'swap', text: 'On a phone, tap the initials and then the other lesson. Earlier and Later move a lesson in its day.' },
    { id: 'tp-t-map', after: 'release', text: 'Print the practice map gives every trainee\'s TP types on one sheet per group.' },
    { id: 'tp-t-keep', after: 'deal_again', text: 'Dealing again keeps the lessons you changed by hand.' },
    { id: 'tp-t-types', when: { shown: '#typesOnly' }, text: 'No set yet? Deal lesson types only now, and add the pages and aims under Materials later.' }
  ];

  /* ---- the assessor ---- */
  var assessorGuide = {
    materials: { for: 'Read a lesson\'s materials: its aims, pages and audio.', avail: function(){ return !!firstSeen('details.astable > summary'); },
      steps: [
        { text: 'Press The same, as a table of lesson types, under the lessons of the group.', aim: 'details.astable > summary', done: { open: 'details.astable' }, skip: { open: 'details.astable' } },
        { text: 'Press Materials, under the lesson type in the trainee\'s TP cell.', aim: 'details.astable[open] .mbtn[data-mats]', done: { shown: '.mats' }, skip: { shown: '.mats' } },
        { text: 'Press Close, at the bottom of the box, when you have read it.', aim: '#matsClose', done: { hidden: '.mats' } }
      ], end: 'It is closed.' },
    print_map: tutorGuide.print_map, first_days: tutorGuide.first_days, demo_lessons: tutorGuide.demo_lessons,
    back_pack: { for: 'Go back to the assessor pack.', avail: function(){ return !!firstSeen('#hubAkBack, #back'); }, steps: [
      { text: 'Press Back to the assessor pack, at the top left.', aim: '#hubAkBack, #back', done: { click: '#hubAkBack, #back' } }], end: 'The assessor pack opens. Help is there too.' }
  };
  var assessorFacts = [
    'The assessor reads here and changes nothing. Under each group, The same, as a table of lesson types shows every trainee\'s TPs, and Materials in a cell shows that lesson\'s aims and pages.',
    'This page shows the TP point set each group uses and the lesson dealt to each trainee for each TP. It is read-only on the assessor\'s link.',
    'The rotation keeps a balance: nobody in a teaching set teaches the same type on the same day, and nobody meets a type twice within a level.',
    'Grammar, vocabulary and functional language are the language-focus types. The checks under each group say if a trainee has none.',
    'Materials, in the table of lesson types under each group, shows a lesson\'s aims, pages, coursebook link and audio as the tutors entered them.',
    'Released, beside a group, means the trainees can see their own points.',
    'TP7 and TP8 are the trainees\' own, on the planning grid, not dealt here.',
    'If Step 1 and Step 2 are empty, the tutors have not dealt the TP points yet.'
  ];
  var assessorTips = [
    { id: 'tp-a-table', when: { shown: 'details.astable' }, text: 'The same, as a table of lesson types, under each group, shows every trainee\'s TPs in one table.' },
    { id: 'tp-a-map', when: { shown: '.gridlede button' }, text: 'Print the practice map gives every trainee\'s TP types on one sheet per group.' }
  ];
  var screen = {
    dealt: dealt, groups_released: { count: '.relstrip [data-rel][data-on="0"]' }, groups_not_released: { count: '.relstrip [data-rel][data-on="1"]' },
    choosing_lessons: { shown: '.tchoice' }, pool_open: { shown: '#poolin' }, deal_ready: function(){ var b = q('#build'); return !!(b && seen(b) && !b.disabled); },
    materials_open: { shown: '.mats' }, seeing_as_a_trainee: function(){ var s = q('#viewas'); return !!(s && s.value); }, warnings: { count: 'section.group .warn' },
    not_released_to_me: { text: '.empty', has: 'not released' }, my_lesson_on_screen: function(){ return !!openDay(); }, earlier_tps: { count: 'section.day.past' },
    material_cards: { count: '.ls-mat' }, material_open: { shown: '#hubReader' }, material_side_by_side: { exists: 'html.rd-docked #hubReader' }
  };
  var names = function(){ return qa('#viewas option, .vnote b, .gchip, details.letters label, .mats h4, [data-unwho] option').map(function(e){ return e.getAttribute('title') || e.textContent || ''; }); };
  return {
    trainee: { about: 'the TP points page, where a trainee reads their next teaching practice lesson: the aims, the procedure, the materials, the time, the other lessons that day, and prints it',
      guide: traineeGuide, facts: traineeFacts, tips: traineeTips, screen: screen, names: names },
    tutor: { about: 'the TP points page, where a tutor chooses the TP point set for each group, deals a lesson to every trainee for each TP, changes them, and releases them to each group',
      guide: tutorGuide, facts: tutorFacts, tips: tutorTips, screen: screen, names: names },
    assessor: { about: 'the TP points page, read-only on the assessor\'s link: the set each group uses and the lesson dealt to each trainee for each TP',
      guide: assessorGuide, facts: assessorFacts, tips: assessorTips, screen: screen, names: names }
  };
});
