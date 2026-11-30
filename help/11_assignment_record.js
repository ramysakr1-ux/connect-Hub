/* Help on the assignment record (11_assignment_record.html), 30 Nov 2026. One written assignment's record, as it
 * prints: the work, the declaration, the criteria and their marks for each submission, the tutor's comments and the
 * marking record (1st and 2nd marker). Read only for everyone. The tutor opens it from the marking page, the trainee
 * from their assignment (Open the record), the assessor from the pack. Nothing on it can be changed here. */
HubHelpGuides.add('11_assignment_record', function(h){
  var q = h.q, qa = h.qa;
  var txt = function(sel){ var e = q(sel); return e ? (e.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
  var shown = function(){ return !!q('#doc .header'); };
  var nothing = function(){ return !!q('#doc .empty'); };
  var subs = function(){ return /resubmission/i.test(txt('#doc')) ? 2 : shown() ? 1 : 0; };
  var doubled = function(){ return shown() && !/not double-marked/.test(txt('#doc')); };
  var backSel = '#hubAkBack, #backLink';
  var print = { for: 'Print this record, or save it as a PDF.', avail: function(){ return !!h.firstSeen('#printBtn'); }, steps: [
    { text: 'Press Print / Save as PDF, under the record.', aim: '#printBtn', done: { click: '#printBtn' } }
  ], end: 'In the print window, choose Save as PDF as the printer to keep a file.' };
  var back = function(where){ return { for: 'Leave the record and go back (' + where + ').', steps: [
    { text: function(){ var b = h.firstSeen(backSel); return 'Press ' + (b ? (b.textContent || '').trim() : 'Back') + ', at the top.'; }, aim: backSel, ok: function(){ return false; } }
  ], end: 'Help is on that page too.' }; };
  var names = function(){ return qa('#doc .readonly strong').map(function(e){ return e.textContent || ''; }).filter(function(n){ return n && n !== '—'; }); };
  var screen = { record_shown: shown, nothing_to_show: nothing, submissions_shown: subs, double_marked: doubled,
    outcome_given: function(){ return /\b(Pass|Fail|Resubmission needed)\b/.test(txt('#doc .header')); } };
  var common = [
    'This is the record of one written assignment, as it prints. Nothing on it can be changed here.',
    'It shows the work as it was turned in, the declaration, each criterion with its mark for each submission, the comments on the text, the general comments and the marking record.',
    'Passages the tutors attached from the own-work check are listed under Passages found elsewhere, and marked in the text.',
    'The outcome, such as Pass or Resubmission needed, is at the top of the record, under the assignment\'s name.',
    'A dash in the criteria table means that criterion had no mark on that submission.',
    'The marking record names the 1st marker and says whether a 2nd marker double-marked it.',
    'Print / Save as PDF, under the record, prints it. Choosing Save as PDF as the printer keeps it as a file.',
    'Nothing to show yet means the assignment has not been turned in.',
    function(){ return nothing() ? 'This one says Nothing to show yet: the assignment has not been turned in.' : shown() && !q('#doc .outcome-badge') ? 'This one has no outcome yet: it is turned in, and not marked yet.' : ''; }
  ];
  var tutor = {
    about: 'the printable record of one trainee\'s written assignment: the work, the marks for each criterion, the comments and who marked it',
    guide: { print: print, back: back('to the page it was opened from, or the dashboard') },
    facts: common.concat([
      'Where the course has a center folder, this same record is filed there as a PDF when the marking is finished. The course record prints the same one.',
      'To change a mark or a comment, go to the marking page and press Take it back. A Pass or a Fail can always be taken back; work sent back for resubmission only while the trainee has not started on it.',
      'The trainee opens this record from their own assignment page, with Open the record, once the assignment has a Pass or a Fail. Where passages were attached, Open the marked record is there too.',
      'The assessor opens it from the assessor\'s pack.'
    ]),
    tips: [
      { id: 'rec-pdf', text: 'In the print window, Save as PDF keeps a copy of the record for your own files.' },
      { id: 'rec-course', text: 'The course record prints every assignment\'s record for a trainee in one document.' }
    ],
    names: names, screen: screen
  };
  var trainee = {
    about: 'the record of one of the trainee\'s own written assignments, as it prints: their work, the marks for each criterion, the tutor\'s comments and who marked it',
    guide: { print: print, back: back('to your assignments') },
    facts: common.concat([
      'This is your own record. The tutors and the assessor see the same record.',
      'Help explains where things are on this page. It never says whether work passes, and it never rewrites anyone\'s work.',
      'Back, at the top, goes back to your assignment page. The comments beside your words are there.',
      'To ask about a mark or a comment, talk to your tutor.'
    ]),
    tips: [
      { id: 'rec-t-pdf', text: 'Save as PDF, in the print window, keeps your own copy of this record.' },
      { id: 'rec-t-back', text: 'The assignment page, from Back to your assignments, shows the comments beside your words.' }
    ],
    names: names, screen: screen
  };
  var assessor = {
    about: 'the printable record of one trainee\'s written assignment, opened from the assessor\'s pack: the work, the marks for each criterion, the comments and who marked it',
    guide: { print: print, back: back('to the assessor\'s pack') },
    facts: common.concat([
      'Back to the assessor pack, at the top, goes back to the pack.',
      'The assessor\'s link reads the course and changes nothing.',
      'The marking guidance the tutors used is in the assessor\'s pack.',
      'The trainee sees this same record from their own assignment page.'
    ]),
    tips: [
      { id: 'rec-a-pdf', text: 'Save as PDF, in the print window, keeps a copy for the moderation file.' },
      { id: 'rec-a-two', text: 'The marking record, at the foot, says whether the script was double-marked.' }
    ],
    names: names, screen: screen
  };
  return { tutor: tutor, trainee: trainee, assessor: assessor };
});
