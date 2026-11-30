/* Help on the final course report (16_final_report.html), 30 Nov 2026. One trainee's end-of-course report, made from
 * the grades report; tutors and the assessor read and print it, nobody types on it. A trainee's link is refused at the
 * door. Four states: no trainee in the link (a list to choose from), no final grade yet, an outcome that is not a grade
 * (withdrawn, extension, deferral), and the report itself. */
HubHelpGuides.add('16_final_report', function(h){
  var q = h.q, qa = h.qa, seen = h.seen;
  var tutorNames = function(){ try { return String((JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}).tutorNames || '').split(/[,\n;]+/); } catch (e) { return []; } };
  var report = function(){ return !!h.firstSeen('.sheet.cover'); };
  var choosing = function(){ return !!h.firstSeen('.pick a'); };
  var noGrade = function(){ var e = q('.missing h2'); return !!(e && seen(e) && /no final grade yet/.test(e.textContent || '')); };
  var outcome = function(){ var e = q('.missing h2'); return !!(e && seen(e) && /(withdrew|extension|deferred)/.test(e.textContent || '')); };
  var PRINT = '.bar button.btn';
  var print = { for: 'Print the final report, or save it as a PDF.', avail: report, steps: [
    { text: 'Press Print / Save as PDF, at the top of the page.', aim: PRINT, done: { click: PRINT } }
  ], end: 'In the print window, choose Save as PDF as the printer to keep a file. The cover and the full report each take one A4 page.' };
  var toGrades = { for: 'Go to the grades report (where the final grade, hours attended and the overall comment are written).', steps: [
    { text: function(){ return h.who === 'assessor' ? 'Press Grades report, at the top left, just under Back to the assessor pack.' : 'Press Grades report, at the top left.'; }, aim: '#backLink', done: { click: '#backLink' } }
  ], end: 'Help is on the grades report too.' };
  var choose = { for: 'Open another trainee\'s final report (choose a trainee).', avail: choosing, steps: [
    { text: 'Press the trainee\'s name in the list.', aim: '.pick a', done: { click: '.pick a' } }
  ], end: 'Their report opens. Help is there too.' };
  var noun = function(){ return report() ? 'the report itself' : choosing() ? 'the list of trainees to choose from' : noGrade() ? 'a line saying this trainee has no final grade yet' : outcome() ? 'a line saying this trainee has no report, because their course ended without a grade' : 'no trainee'; };
  var common = [
    'The final report is made from the grades report. Nothing is typed on this page.',
    'To change what the report says, change it on the grades report, then open the report again.',
    'The report shows once the trainee has a final grade on the grades report. Until then the page says they have no final grade yet.',
    'A trainee whose final grade is Withdrawn, Extension or Deferral has no report, because there is no grade to state.',
    'The cover confirms the hours attended, the course and its dates, and the grade, over the tutors\' names. The grade is the final grade chosen on the grades report; the cover calls it the provisional grade awarded, because Cambridge has still to confirm it.',
    'The second page is the full report: the grade for teaching, the grade for the written assignments, the overall grade, Cambridge\'s performance descriptor for that grade, and the overall comment.',
    'The written assignments read Pass only when all four are passed, first time or on resubmission. One Fail makes them Fail. Anything not finished shows a dash.',
    'Hours attended and the overall comment are written on the grades report, in the Final course report box under the trainee\'s name.',
    'The course hours, the delivery mode and the tutors\' names come from the course settings on Course admin.',
    'The teaching practice hours are worked out from the TP sessions on the course timetable. With no TP sessions on the timetable, the paragraph is read off the trainee\'s returned lessons instead.',
    'The performance descriptors are Cambridge\'s own words, from Appendix 2 of the CELTA 5.',
    'Trainees cannot open this page. The center gives a trainee their report after the course, once the grade is confirmed.',
    'Print / Save as PDF, at the top of the page, prints the cover and the report on two A4 pages.',
    function(){ return 'Right now the page shows ' + noun() + '.'; }
  ];
  var nameList = function(){
    return ['.sheet .name', '.rhead h1', '.missing h2', '.signname', '.signature'].reduce(function(a, s){ return a.concat(qa(s).map(function(e){ return e.textContent || ''; })); }, [])
      .concat(qa('.pick a').map(function(e){ return e.textContent || ''; })).concat(tutorNames()).map(function(t){ return t.replace(/ (has no final grade yet|withdrew from the course|has been granted an extension|has deferred)$/, ''); });
  };
  var screen = {
    report_showing: report, choosing_a_trainee: choosing, no_final_grade_yet: noGrade, outcome_not_a_grade: outcome,
    email_button_showing: { shown: '#mailReport' }
  };
  var tutor = {
    about: 'the "Final Course Report" for one trainee: a cover and a full report, made from the final grade, hours attended and overall comment on the grades report, for the tutors to print or save and send to the trainee',
    guide: {
      print: print,
      grades: toGrades,
      record_grade: { for: 'Give this trainee a final grade, so the report fills itself in.', avail: noGrade, steps: [
        { text: 'This trainee has no final grade yet. Press grades report, in the line under the heading.', aim: '.missing a[href="13_grades_report.html"]', done: { click: '.missing a[href="13_grades_report.html"]' } }
      ], end: 'Choose the final grade in their profile on the grades report. Help is on that page too.' },
      choose: choose,
      email: { for: 'Email the report to the trainee (send it to them).', avail: { shown: '#mailReport' }, steps: [
        { text: 'First press Print / Save as PDF, at the top of the page, and save the report as a PDF.', aim: PRINT, done: { click: PRINT } },
        { text: 'Press Email it to the trainee, at the top right. Your mail app opens with their address and the subject filled in.', aim: '#mailReport', done: { click: '#mailReport' } }
      ], end: 'Attach the PDF you saved, then send it from your mail app. Lite sends nothing itself.' }
    },
    facts: common.concat([
      'Email it to the trainee shows only when the roster has the trainee\'s email address. It opens your own mail app with the address and the subject; Lite sends nothing.',
      'Save the report as a PDF before pressing Email it to the trainee, then attach the file to the message.',
      'The assessor can read and print this report from the assessor pack. They cannot change it.'
    ]),
    tips: [
      { id: 'fr-pdf-first', text: 'Save the PDF first: Email it to the trainee opens a message ready for the file, but does not attach it.', when: { shown: '#mailReport' } },
      { id: 'fr-where', text: 'Hours attended and the overall comment are written on the grades report, under the trainee\'s name, in Final course report.' },
      { id: 'fr-nograde', text: 'The report fills itself in the moment a final grade is chosen on the grades report.', when: noGrade },
      { id: 'fr-another', text: 'On the grades report, each trainee\'s profile has its own button to their final report.', after: 'print' }
    ],
    screen: screen,
    names: nameList
  };
  var assessor = {
    about: 'one trainee\'s "Final Course Report", read only through the assessor link: the cover with the grade awarded (the final grade on the grades report, still to be confirmed by Cambridge) and the full report, made from the grades report',
    guide: {
      print: print,
      grades: toGrades,
      choose: choose,
      pack: { for: 'Go back to the assessor pack.', avail: { shown: '#hubAkBack' }, steps: [
        { text: 'Press Back to the assessor pack, at the top left.', aim: '#hubAkBack', done: { click: '#hubAkBack' } }
      ], end: 'Help is on the assessor pack too.' }
    },
    facts: common.concat([
      'The assessor link is read only. The report cannot be changed from it.',
      'The assessor pack\'s Course documents opens this page as the sample end-of-course report: it is the form every trainee\'s report is written on.',
      'Back to the assessor pack, at the top left, goes back to the pack. Grades report, just under it, opens the grades.'
    ]),
    tips: [
      { id: 'fra-grades', text: 'Grades report, at the top left, has every trainee\'s grades in Cambridge\'s own fields, ready to copy into Appian.' },
      { id: 'fra-print', text: 'Print / Save as PDF keeps a copy of this report as a file.', when: report }
    ],
    screen: screen,
    names: nameList
  };
  return { tutor: tutor, assessor: assessor };
});
