/* Help on the course record (15_course_record.html), 30 Nov 2026: the whole course in one printable document. Tutors
 * only (the trainee's and the assessor's links are turned away at the door). The page only shows and prints. */
HubHelpGuides.add('15_course_record', function(h){
  var q = h.q, qa = h.qa;
  var tutorNames = function(){ try { return String((JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}).tutorNames || '').split(/[,\n;]+/); } catch (e) { return []; } };
  var heads = function(){ return qa('.cand-head h1').map(function(e){ return e.textContent || ''; }).concat(tutorNames()); };
  var tutor = {
    about: 'the "Course record": the whole course as one printable document for the center to keep, with every trainee\'s CELTA 5 summary, their returned TP records and their written assignments',
    guide: {
      print: { for: 'Save the whole course as one PDF, or print it: the one job of this page (how do I save the course, keep a copy, download everything, archive it, what do I do here).',
        steps: [
          { text: 'Press Print / Save as PDF, at the very bottom of the page, after the last trainee.', aim: '#printBtn', done: { click: '#printBtn' } }
        ], end: 'In the print window, choose Save as PDF as the printer to keep one file of the whole course.' },
      back: { for: 'Leave this page and go back to the tutor dashboard.',
        steps: [
          { text: 'Press Back to dashboard, at the top left.', aim: 'a.back', done: { click: 'a.back' } }
        ], end: 'Help is on the tutor dashboard too.' }
    },
    facts: [
      'This page only shows and prints. Nothing can be changed or typed here, and nothing is saved from it.',
      'It is the whole course in one document: a cover, then every trainee in order of name, each starting on a new printed page.',
      'For each trainee it shows the CELTA 5 and Section A records first: the stages returned and signed, attendance, the observation sheets turned in, and the final declaration.',
      'After that come the trainee\'s returned TP records, oldest first, and then their written assignment records.',
      'Each TP record carries the lesson plan, the language analysis sheet and the self-evaluation inside it.',
      'Only returned TP feedback is in the record. A TP whose feedback is still being written is not.',
      'A written assignment shows here once the trainee has handed it in. A draft does not.',
      'The cover counts the trainees, the TP records and the written assignments in the document.',
      'The grades report and the assessor pack are not in this document. Each is printed on its own.',
      'The CELTA 5 booklet itself is not printed here. It prints, and downloads on Cambridge\'s own form, from the trainee\'s CELTA 5 page.',
      'The date after Saved on the cover is today\'s date on the course\'s own calendar.',
      'Only tutors can open this page. A trainee\'s link and the assessor\'s link are turned away.',
      'To keep it as a file, press Print / Save as PDF and choose Save as PDF as the printer.',
      'The Print / Save as PDF button is at the very bottom of the page, after the last trainee.',
      'Each trainee\'s section starts with their name in large letters, their group, and how many TPs and assignments they have.',
      'What to do here, and what is next: this page has one job, keeping the whole course as one file. Scroll through it to check it, then press Print / Save as PDF at the very bottom and choose Save as PDF. After that, nothing more is done here.',
      'It shows the course as it stands now. For a newer copy later, open the page again and save it again.',
      'Marks, feedback and grades are not written or changed here. Each is written on its own page, which opens from the tutor dashboard.',
      'To save just one trainee: that is not done on this page, which always saves everyone. It is done on the assessor pack: press Open portfolio beside the trainee, then Print / Save as PDF there.',
      function(){ return q('#doc > p.nothing') ? 'Right now the page has no trainees to show, so there is nothing to save yet.' : ''; }
    ],
    tips: [
      { id: 'cr-find', text: 'Find on the page (Command or Control and F) with a trainee\'s name jumps straight to their section.' },
      { id: 'cr-print-end', text: 'The Print / Save as PDF button is at the very foot of the page, after the last trainee.' },
      { id: 'cr-one-file', text: 'Saved as a PDF, this is every trainee\'s TPs and assignments in one file, ready to keep with the center\'s records.', after: 'print' },
      { id: 'cr-c5', text: 'The CELTA 5 booklet on Cambridge\'s own form downloads from each trainee\'s CELTA 5 page, not from here.' }
    ],
    screen: {
      trainees: { count: '.cand-head' },
      tp_records: { count: '.tp-doc' },
      written_assignments: function(){ return qa('.part-label').filter(function(e){ return /Written assignment/i.test(e.textContent || ''); }).length; },
      no_trainees_yet: { shown: '#doc > p.nothing' }
    },
    names: heads
  };
  return { tutor: tutor };
});
