/* Help on a volunteer student's certificate (27_volunteer_certificate.html), 30 Nov 2026.
 * A landscape certificate of the level a volunteer student completed, signed for the center. The student opens their
 * own on their link once the hours at their level are reached; a tutor opens anyone's from the register (?who=) and may
 * print it before then. Above it: Print, or save as PDF; Email it; and for a tutor, Back to the register. Lite sends no
 * email: Email it opens the reader's own mail app with a message written. Every label below is the page's own. */
HubHelpGuides.add('27_volunteer_certificate', function(h){
  var q = h.q, qa = h.qa;
  var has = function(sel){ return function(){ return !!h.firstSeen(sel); }; };
  var names = function(){
    var out = [];
    qa('.sheet h1.who, .sign .l, .bar .note').forEach(function(e){ out.push(e.textContent || ''); });
    try { var v = JSON.parse(localStorage.getItem('hub:volunteer') || 'null'); if (v && v.name) out.push(v.name); } catch (e) {}
    try { var r = JSON.parse(localStorage.getItem('connect_volunteers_v1') || '{}') || {}; (r.students || []).forEach(function(s){ out.push((s && s.name) || ''); }); } catch (e) {}
    try { var s = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}; if (s.certSigner) out.push(s.certSigner.name || ''); } catch (e) {}
    return out.filter(Boolean);
  };
  var print = { for: 'Print the certificate, or save it as a PDF.', avail: has('#print'), steps: [
    { text: 'Press Print, or save as PDF, at the top.', aim: '#print', done: { click: '#print' } }
  ], end: 'In the print window, choose Save as PDF as the printer to keep a file. It prints landscape on one page, without the buttons.' };
  var email = { for: 'Email the certificate (send it, attach it).', avail: has('.bar a[href^="mailto:"]'), steps: [
    { text: 'Press Email it, at the top. Your mail app opens with a message written. You attach the PDF there yourself.', aim: '.bar a[href^="mailto:"]', done: { click: '.bar a[href^="mailto:"]' } }
  ], end: 'Type the address, attach the PDF and send it. Lite does not send email itself.' };
  var earned = function(){ return !!q('.sheet'); };
  var notYet = function(){ return !q('.sheet') && /Not quite yet/.test((q('#app') || {}).textContent || ''); };
  var tutor = {
    about: 'a volunteer student\'s certificate, opened by a tutor from the volunteer register to print it, save it as a PDF or email it',
    guide: {
      print: print, email: email,
      back: { for: 'Go back to the volunteer register.', avail: has('.bar a[data-back]'), steps: [
        { text: 'Press Back to the register, at the top.', aim: '.bar a[data-back]', done: { click: '.bar a[data-back]' } }
      ], end: 'The register opens. Help is on that page too.' }
    },
    facts: [
      'The certificate is earned when the student reaches the hours for their level, counting this course and any hours carried in from earlier courses at the center. The hours needed depend on the level: 100 for A1 and A2, 200 for B1, B2 and C1, and 400 for C2, unless the center has its own number for the course.',
      'A tutor can open and print a certificate before it is earned. The line above it then says how many hours there are so far.',
      'The certificate names the level completed, not the hours. The hours are the center\'s rule for when it is earned.',
      'It is signed for the center, not by a tutor. The name and signature are set once on Course admin, under Who signs the volunteers\' certificates. Without them, the line above says so.',
      'The date on it is the day the student\'s hours reached the target. Before that, the Date line is empty.',
      'The attendance comes from the volunteer register, the same count the student sees on their own page. The level is the one set on the student\'s row there.',
      'Print, or save as PDF prints it landscape on one page, without the buttons. Choose Save as PDF in the print window to keep a file.',
      'Lite does not send email. Email it opens your own mail app with a message to the student written and no address in it. Type their email and attach the PDF by hand.',
      'A certificate is opened from the volunteer register, with the Certificate button on the student\'s row. Opened any other way, it asks for a student.',
      'Back to the register, at the top, goes back to the volunteer register.'
    ],
    tips: [
      { id: 'vc-pdf', after: 'print', text: 'Choose Save as PDF as the printer to keep a file you can attach to an email.' },
      { id: 'vc-sign', when: { text: '.bar .note', has: 'No signature yet' }, text: 'The signature goes on every certificate once it is set on Course admin, under Who signs the volunteers\' certificates.' },
      { id: 'vc-mail', after: 'email', text: 'Save the PDF before pressing Email it, so it is ready to attach.' }
    ],
    names: names,
    screen: { certificate_shown: earned, needs_a_student: function(){ return !q('.sheet') && /needs a student/.test((q('#app') || {}).textContent || ''); },
      signed: function(){ return !!q('.sign .inkwrap, .sign .typed'); }, earned: function(){ return earned() && !/so far/.test((q('.bar .note') || {}).textContent || ''); } }
  };
  var volunteer = {
    about: 'the volunteer student\'s own certificate, which they can print or save as a PDF once they have the hours for their level',
    guide: { print: print, email: email },
    facts: [
      'Your certificate comes when you have the hours for your level. Until then, this page says how many more classes you need.',
      'It appears here by itself when you have the hours.',
      'Your hours come from the register the course tutors keep. Your own page shows them under Your attendance.',
      'Print, or save as PDF prints it. To keep a file, choose Save as PDF in the print window.',
      'Email it opens your own mail app with a message already written, as from the center to you. Change the words and type the address before you send it, and attach the PDF there. Lite does not send email.',
      'There is no Back button on this page. Your browser\'s back button, or your own link, takes you to your page.',
      'It is signed for the center, and it is yours to keep. It says you completed your level of English as a volunteer student at the center. It is from the center, not from an exam.'
    ],
    tips: [
      { id: 'vcv-pdf', after: 'print', text: 'Choose Save as PDF to keep your certificate on your phone or computer.' },
      { id: 'vcv-wait', when: notYet, text: 'Your own page, from your link, shows how many classes are left.' }
    ],
    names: names,
    screen: { certificate_shown: earned, not_yet: notYet }
  };
  return { tutor: tutor, volunteer: volunteer };
});
