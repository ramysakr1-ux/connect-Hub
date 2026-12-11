/* Help on the assessor pack (12_assessor_pack.html), 30 Nov 2026. One page, two views. Without a trainee in the link it
 * is the pack: the welcome card, the trainees (each with Open portfolio), the grades, the double-marking record, the
 * registers, the course documents and the briefs, folded into sections. With ?trainee= it is that trainee's portfolio:
 * the course as a line of weeks, each lesson opening the feedback as the trainee received it, then the CELTA 5, the
 * written work and the observation sheets. The assessor reads it through their link; a tutor reads it as "Portfolio",
 * with the tutors' own Before the visit list. Nothing on it is written. A trainee's link sees nothing here. */
HubHelpGuides.add('12_assessor_pack', function(h){
  var q = h.q, qa = h.qa, seen = h.seen;
  var tutorNames = function(){ try { return String((JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}).tutorNames || '').split(/[,\n;]+/); } catch (e) { return []; } };
  var one = function(){ return document.body.classList.contains('pf-one'); };
  var list = function(){ return !one() && !!q('#ap9Jump'); };
  var has = function(sel){ return function(){ return !!h.firstSeen(sel); }; };
  var onList = function(sel){ return function(){ return list() && !!q(sel); }; };
  var onOne = function(sel){ return function(){ return one() && !!h.firstSeen(sel); }; };
  var openId = function(){ var d = h.firstSeen('#pfSheet .doc:not([hidden])'); return d ? d.id : ''; };
  var docOpen = function(){ return !!h.firstSeen('#pfSheet .doc:not([hidden])'); };
  /* a pack section folded shut, opened by its heading; the link inside it last */
  var secOf = function(link){ var a = q(link); return a ? a.closest('details.sec') : null; };
  var openSec = function(link, name){
    var isOpen = function(){ var d = secOf(link); return !d || d.open; };
    return { text: 'Open ' + name + ': press its heading.', aim: function(){ var d = secOf(link); return d ? q('summary', d) : null; }, ok: isOpen, skip: isOpen };
  };
  var door = function(link, name, label, what){ return { for: what, avail: onList(link), steps: [
    openSec(link, name),
    { text: 'Press ' + label + ', under ' + name + '.', aim: link, done: { click: link } }
  ], end: 'It opens on its own page. Help is there too.' }; };
  var pfLinks = function(sel, label, where, what){ return { for: what, avail: onOne(sel), steps: [
    { text: 'Press ' + label + ', ' + where + '.', aim: sel, done: { click: sel } }
  ], end: h.who === 'assessor' ? 'It opens on its own page, read only. Help is there too.' : 'It opens on its own page. Help is there too.' }; };
  var nameText = function(e){ return e.matches('.docrow .nm') && e.childNodes[0] ? e.childNodes[0].textContent || '' : (e.textContent || '').replace(/^(Previous|Next)/, ''); };
  var sectionNames = function(){ return qa('#ap9Jump a').map(function(a){ return (a.textContent || '').trim(); }).filter(Boolean).join(', '); };

  /* ---- the pack itself ---- */
  var listWalks = {
    open_portfolio: { for: 'Read one trainee\'s portfolio: their lessons with the feedback, CELTA 5, written work and observations (how do I see a trainee\'s work, where do I start, read a candidate file).', avail: onList('#app .docrow a[href*="?trainee="]'), steps: [
      { text: 'Press Open portfolio, at the right of the trainee\'s name.', aim: '#app .docrow a[href*="?trainee="]', done: { click: '#app .docrow a[href*="?trainee="]' } }
    ], end: 'Their portfolio opens on this same page. Ask me there how to read it.' },
    jump: { for: 'Go to one part of the pack (jump to a section).', avail: onList('#ap9Jump a'), steps: [
      { text: function(){ return 'Press a section\'s name in the dark welcome card: ' + sectionNames() + '.'; }, aim: '#ap9Jump a', done: { click: '#ap9Jump a' } }
    ], end: 'The section opens and the page moves to it.' },
    open_section: { for: 'Open a folded section of the pack, such as Course documents or the Double-marking record.', avail: function(){ return list() && !!q('#app details.sec:not([open])'); }, steps: [
      { text: 'Press the heading of the section you want. A closed section has its arrow pointing right.', aim: '#app details.sec:not([open]) > summary',
        snap: function(){ return qa('#app details.sec[open]').length; }, ok: function(s){ return qa('#app details.sec[open]').length > s; } }
    ], end: 'It is open. Its heading closes it again.' },
    grades: door('#app a[href="13_grades_report.html"]', 'Grades', 'Open the grades', 'Open the grades report: provisional and final grades in Cambridge\'s fields, to copy into Appian.'),
    timetable: door('#app .docrow a[href="23_timetable.html"]', 'Course documents', 'Open the timetable', 'Open the course timetable and the teaching practice schedule.'),
    register: door('#app .docrow a[href="25_volunteer_register.html"]', 'Course documents', 'Open the register', 'Open the attendance register of the volunteer students.'),
    sample_report: door('#app .docrow a[href="16_final_report.html"]', 'Course documents', 'Open the report', 'Open the sample end-of-course report (the final report form).'),
    precourse: door('#app .docrow a[href="30_precourse_key.html"]', 'Course documents', 'Open the task', 'Open the pre-course task with its answer key.')
  };

  /* ---- one trainee's portfolio ---- */
  var PILLS = '#pf-c5 a.pf-pill, #pf-asg a.pf-pill, #pf-obs a.pf-pill';
  var oneWalks = {
    read_portfolio: { for: 'Read this trainee\'s portfolio from start to finish: a lesson\'s feedback, then the CELTA 5, the written work and the observations (how do I read this, where do I start, what do I do here).',
      avail: function(){ return one() && (!!h.firstSeen('button.pf-tp[data-doc]') || !!h.firstSeen(PILLS)); }, steps: [
        { text: { desktop: 'Press a lesson on the course line under the name, for example TP1. Its feedback opens under the line.', phone: 'Press a lesson on the course line, for example TP1. Its feedback opens under the line.' },
          aim: 'button.pf-tp[data-doc]:not(.on)', snap: openId, ok: function(s){ var n = openId(); return !!n && n !== s; }, skip: function(){ return docOpen() || !h.firstSeen('button.pf-tp[data-doc]:not(.on)'); } },
        { text: 'Read it. Then press Close, in the bar above the document.', aim: '[data-pfclose]', ok: function(){ return !docOpen(); }, skip: function(){ return !docOpen(); } },
        { text: 'Under the line are CELTA 5, Written work and Observation. Press the status word beside the line you want to read.', aim: PILLS, done: { click: PILLS }, skip: function(){ return !h.firstSeen(PILLS); } }
      ], end: function(){ return h.firstSeen(PILLS) ? 'It opens on its own page. Help is there too.' : 'That is the portfolio. Next, on the dark card, goes to the next trainee.'; } },
    read_tp: { for: 'Read a TP\'s feedback (or a plan) as the trainee received it.', avail: onOne('button.pf-tp[data-doc]:not(.on)'), steps: [
      { text: { desktop: 'Press a lesson on the course line under the name, for example TP1.', phone: 'Press a lesson on the course line, for example TP1.' }, aim: 'button.pf-tp[data-doc]:not(.on)', snap: openId, ok: function(s){ var n = openId(); return !!n && n !== s; } }
    ], end: 'It opens under the course line. Close, in its bar, puts it away.' },
    close_doc: { for: 'Close the document that is open.', avail: function(){ return one() && docOpen(); }, steps: [
      { text: 'Press Close, in the bar above the document.', aim: '[data-pfclose]', ok: function(){ return !docOpen(); } }
    ], end: 'It is closed.' },
    print_doc: { for: 'Print only the document that is open, or save it as a PDF (download it, keep a copy or a file of one TP\'s feedback or plan).', avail: function(){ return one() && docOpen(); }, steps: [
      { text: 'Press Print / Save as PDF, in the bar above the document.', aim: '[data-pfprint]', done: { click: '[data-pfprint]' } }
    ], end: 'Only that document prints. In the print window, choose Save as PDF as the printer to keep a file.' },
    assignment: pfLinks('#pf-asg a.pf-pill', 'the status word beside the assignment', 'under Written work', 'Open a written assignment\'s record: the work, the marks and any resubmission.'),
    celta5: pfLinks('#pf-c5 a.pf-pill', 'the status word beside a line', 'under CELTA 5', 'Open the trainee\'s CELTA 5 record booklet.'),
    observations: pfLinks('#pf-obs a.pf-pill', 'the status word beside a line', 'under Observation', 'Open the trainee\'s observation sheets.'),
    next_trainee: pfLinks('.switcher:not(.foot) .sw-next', 'Next and the name', 'at the top right of the dark card', 'Go to the next trainee\'s portfolio.'),
    previous_trainee: pfLinks('.switcher:not(.foot) .sw-prev', 'Previous and the name', 'at the top left of the dark card', 'Go to the previous trainee\'s portfolio.'),
    tracker: pfLinks('#toolbar a[href="7_candidate_tracker.html"]', 'Trainee tracker', 'at the top', 'Open the trainee tracker: every trainee at a glance.'),
    all_tps: pfLinks('.pf-all a', 'Print all of the returned TPs', 'at the foot of the page', 'Print every returned TP of this trainee in one go.'),
    interview: { for: 'Show the student interview for Focus on the Learner.', avail: onOne('[data-doc="gtky"]'), steps: [
      { text: 'Press Show the interview, under the FOL line in Written work.', aim: '[data-doc="gtky"]', done: { click: '[data-doc="gtky"]' } }
    ], end: 'The interview shows under it. The same button hides it.' },
    print: { for: 'Print this whole portfolio, or save all of it as a PDF (download the whole portfolio).', avail: onOne('#toolbar .btn-print'), steps: [
      { text: { desktop: 'Press Print / Save as PDF, at the top right.', phone: 'Press Print / Save as PDF, at the top, under the logo.' }, aim: '#toolbar .btn-print', done: { click: '#toolbar .btn-print' } }
    ], end: 'In the print window, choose Save as PDF as the printer to keep a file.' }
  };
  var merge = function(){ var out = {}; [].slice.call(arguments).forEach(function(g){ Object.keys(g).forEach(function(k){ out[k] = g[k]; }); }); return out; };

  var commonFacts = [
    'Nothing on this page can be changed. It reads the course as it stands; reload it to see the latest.',
    'Without a trainee open, the pack shows the trainees first, then the grades, the double-marking record, the attendance registers, the course documents and the assignment briefs.',
    'Sections fold: pressing a heading opens or closes it. The names in the dark welcome card go straight to each section.',
    'Each trainee has Open portfolio, which opens their whole record on this page: the lessons, the CELTA 5, the written work and the observation sheets.',
    'In a portfolio, the course is a line of weeks. Each returned lesson is a round mark: S+ above standard, S to standard, N not to standard, and a dot when no grade was given. Pressing it opens the feedback exactly as the trainee received it. A lesson marked no document stored does not open.',
    'A lesson whose plan is turned in but not yet taught opens its plan.',
    'To download one document, press Print / Save as PDF in the bar above it, then choose Save as PDF as the printer in the print window. Print / Save as PDF at the top of a portfolio does the same for the whole portfolio.',
    'To keep a PDF on an iPhone or iPad, press the share button in the print window, then Save to Files. On an Android phone, choose Save as PDF as the printer, at the top of the print window.',
    'Under the line, the status word beside each line is the way in: an assignment\'s opens its record, a CELTA 5 line opens the CELTA 5, an observation line opens the sheets.',
    'The round stamp on the dark card of a portfolio is the trainee\'s standing from their latest returned CELTA 5 stage, never one lesson. Before Stage 2 it says Stage 1 returned, or nothing; for a trainee who withdrew it says Withdrawn.',
    'Next and Previous, on the dark card and again at the foot of the portfolio, go through the trainees in the course\'s letter order.',
    'The double-marking record lists only what was double-marked. The heading says how many of each assignment Handbook 9.2.3 asks for.',
    'Course documents lists what Lite keeps (the timetable, the register, a sample final report, the pre-course task, and the candidate agreements when the center keeps them in Lite) and the documents the center has added on Course admin.',
    'Grades, Open the grades, opens the grades report: the provisional and final grades in Cambridge\'s own fields, to copy into Appian.',
    'A trainee\'s link cannot see this page.',
    'A grade cannot be changed on this page, and nothing else can. A final grade is changed on the grades report: Open the grades, under Grades, goes there. TP feedback, assignment marks and the CELTA 5 are each written on their own page.'
  ];
  var tutor = {
    about: 'the assessor pack, which a tutor reads as "Portfolio": every trainee\'s portfolio, read only, the way the assessor sees it, plus the tutors\' own Before the visit list',
    guide: merge(listWalks, oneWalks, {
      visit_check: { for: 'Get the pack ready for the assessor: fix what the Before the visit list says is still to do (choose trainees for the visit, add course documents, the visit date, what do I still need to do).', avail: onList('.vcheck a'), steps: [
        { text: 'Press Open, at the right of the line in Before the visit, at the top.', aim: function(){ return h.firstSeen('.vcheck li:not(.ok) a') || h.firstSeen('.vcheck a'); }, done: { click: '.vcheck a' } }
      ], end: 'The page where that is set opens. Help is there too.' },
      back: { for: 'Go back to the tutor dashboard (tutor home).', avail: { shown: '#backLink' }, steps: [
        { text: 'Press Back, at the top left.', aim: '#backLink', done: { click: '#backLink' } }
      ], end: 'Help is on the tutor dashboard too.' }
    }),
    facts: commonFacts.concat([
      'The assessor sees this same pack, without the tutors\' doors (no Before the visit list and no Back). The assessor also has Open Appian and, when the center gave one, Visit timetable at the top, and Take a tour of Lite at the foot.',
      'Before the visit is for the tutors only. Ready means it is done; Still to do means it is not. Each line\'s Open goes where it is set.',
      'The trainees the assessor will observe are chosen on Course admin. Until then the pack shows every trainee and says the center has not chosen.',
      'The visit date comes from Course admin, or from the Assessor tile on the timetable when that is empty.',
      'Course documents are added as links on Course admin. Only the ones added show here.',
      'The assessor\'s own link opens this pack, read only. It stops working at the end of the course\'s last day.',
      function(){ return one() ? 'This page is one trainee\'s portfolio, as the assessor reads it. A way to read it: press a lesson on the course line for its feedback, then the status words under CELTA 5, Written work and Observation. Nothing is written here.'
        : 'This page is the assessor pack, which a tutor reads as Portfolio. What a tutor does here: check Before the visit, at the top, and fix what is Still to do; then press Open portfolio beside a trainee to read their record as the assessor will.'; },
      function(){ if (one()) return ''; var n = qa('.vcheck li:not(.ok)').length; return q('.vcheck') ? (n ? 'Right now Before the visit has ' + n + ' still to do. Each line\'s Open goes to the page where it is set.' : 'Right now everything on Before the visit is Ready.') : ''; },
      'The pack is not sent from this page. The assessor opens it with their own link, which is kept on Course admin.'
    ]),
    tips: [
      { id: 'ap-tutor-same', text: 'The assessor reads this same pack, without Before the visit: a quick look before a visit shows what they will find.' },
      { id: 'ap-jump', text: 'The section names in the dark card jump straight to that part of the pack and open it.', when: list },
      { id: 'ap-next', text: 'Next, on the dark card, goes to the next trainee without going back to the list.', when: one },
      { id: 'ap-tp-envelope', text: 'A lesson on the line opens the feedback exactly as the trainee received it.', when: one, after: 'open_portfolio' }
    ],
    screen: {
      portfolio_open: one, trainees: function(){ return qa('#app .docrow a[href*="?trainee="]').length; },
      visit_items_still_to_do: function(){ return qa('.vcheck li:not(.ok)').length; },
      sections_open: function(){ return qa('#app details.sec[open]').length; },
      lessons_returned_on_line: function(){ return qa('button.pf-tp[data-doc^="tp"]').length; },
      document_open: docOpen
    },
    names: function(){ return qa('.docrow .nm, .jr-id h1, .switcher a, #app table td.name').map(nameText).concat(tutorNames()); }
  };
  var assessor = {
    about: 'the assessor pack, read only through the assessor link: everything the course holds for the visit, trainee by trainee, with the grades, the double-marking record, the registers, the course documents and the assignment briefs',
    guide: merge(listWalks, oneWalks, {
      appian: { for: 'Open Appian, Cambridge\'s site for the grades, in a new tab.', avail: has('.or-appian a'), steps: [
        { text: { desktop: 'Press Open Appian, at the top right of the pack.', phone: 'Press Open Appian, near the top of the pack.' }, aim: '.or-appian a', done: { click: '.or-appian a' } }
      ], end: 'Appian opens in a new tab, so the pack stays open here.' },
      visit_timetable: { for: 'Open the timetable for the visit day (what happens and when).', avail: has('.online-rooms a.or-join.first'), steps: [
        { text: 'Press Visit timetable, at the top of the pack.', aim: '.online-rooms a.or-join.first', done: { click: '.online-rooms a.or-join.first' } }
      ], end: 'It opens in a new tab.' },
      tour: { for: 'Take a tour of the rest of Lite: the trainee tracker, the TP points, the input sessions, the shared materials.', avail: onList('#tour'), steps: [
        { text: 'Open Take a tour of Lite: press its heading, at the foot of the pack.', aim: '#tour > summary', ok: function(){ var d = q('#tour'); return !!(d && d.open); }, skip: function(){ var d = q('#tour'); return !!(d && d.open); } },
        { text: 'Press Have a look beside the part you want to see.', aim: '#tour .docrow a', done: { click: '#tour .docrow a' } }
      ], end: 'It opens read only. Back to the assessor pack, at the top left there, comes back here. Help is there too.' },
      all_trainees: { for: 'Go back to the list of all trainees, from a portfolio.', avail: function(){ return one() && !!h.firstSeen('#backLink'); }, steps: [
        { text: 'Press Back, at the top left.', aim: '#backLink', done: { click: '#backLink' } }
      ], end: 'The pack is back, with every trainee.' }
    }),
    facts: commonFacts.concat([
      'The assessor link is read only: nothing here, or on the pages it opens, can be changed.',
      function(){ var a = ((q('#accessLine') || {}).textContent || '').replace(/^Read-only assessor view · /, ''); return /keeps working|stops working|does not expire/.test(a) ? 'About the assessor link: ' + a + '.' : ''; },
      'Trainees you are observing are the ones the center chose for the visit. Every other trainee is below them, and any of them can be read.',
      'Open Appian, at the top, opens Cambridge\'s Appian in a new tab. If the center gave a course notification reference, it shows beside it.',
      'Take a tour of Lite, at the foot, opens the rest of the course read only: the tracker, the TP points, the input sessions and the shared materials.',
      'A Lite page opened from the pack has Back to the assessor pack at the top left. Appian, the visit timetable and the center\'s own documents open in a new tab instead.',
      function(){ return one() ? 'This page is one trainee\'s portfolio. A way to read it: press a lesson on the course line for its feedback as the trainee received it, then the status words under CELTA 5, Written work and Observation.'
        : 'This page is the assessor pack: everything the course holds for the visit. A way to start: press Open portfolio beside a trainee you are observing, then come back for the grades, the double-marking record, the registers and the course documents.'; },
      'The assessor\'s report is not written on this page, or anywhere in Lite. The pack is only for reading the course. Open Appian, at the top, goes to Cambridge\'s own site.'
    ]),
    tips: [
      { id: 'apa-appian', text: 'Open Appian opens a new tab: the grades report here and Appian there, side by side.', when: has('.or-appian a') },
      { id: 'apa-jump', text: 'The section names in the dark welcome card jump straight to that part of the pack.', when: list },
      { id: 'apa-next', text: 'Next, on the dark card, goes to the next trainee without going back to the list.', when: one },
      { id: 'apa-back', text: 'A Lite page opened from here has Back to the assessor pack at its top left.' }
    ],
    screen: {
      portfolio_open: one, trainees: function(){ return qa('#app .docrow a[href*="?trainee="]').length; },
      trainees_chosen_for_visit: function(){ return qa('.ap9-obs .docrow').length; },
      sections_open: function(){ return qa('#app details.sec[open]').length; },
      lessons_returned_on_line: function(){ return qa('button.pf-tp[data-doc^="tp"]').length; },
      document_open: docOpen
    },
    names: function(){ return qa('.docrow .nm, .jr-id h1, .switcher a, #app table td.name, #app table.mid td:first-child').map(nameText).concat(tutorNames()); }
  };
  return { tutor: tutor, assessor: assessor };
});
