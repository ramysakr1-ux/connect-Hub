/* Help on the candidate agreement (29_candidate_agreement.html), 30 Nov 2026. The center's agreement, in Handbook 6.3's
 * sections (written on Course admin), or a link to the center's own document, and a signature box at the bottom.
 * Only a trainee's own link signs: the declaration on special requirements is answered first, then Read and sign opens
 * the signature box (hub-ink.js), and Sign there signs. If the center changes the wording later, the box says so and
 * offers Sign the new wording. On a real course (not a demo) the trainee also confirms the name for the certificate,
 * once. A tutor or the assessor reads the agreement; with ?trainee=<id> (from the assessor's pack) they see that
 * trainee's signature. On a first visit (?first=1) the trainee is sent here before the course opens. */
HubHelpGuides.add('29_candidate_agreement', function(h){
  var q = h.q, val = h.val;
  var signBtn = function(){ return q('#signBtn'); };
  var signed = function(){ var b = q('.signbox h2'); return !!(b && /^Signed$/.test((b.textContent || '').trim())); };
  var stale = function(){ return !!(signed() && signBtn()); };
  var inkOpen = function(){ return !!h.firstSeen('.ink-overlay'); };
  var declared = function(){ return !!q('input[name="decl"]:checked'); };
  var saidYes = function(){ return !!q('input[name="decl"][value="yes"]:checked'); };
  var certDone = function(){ return !!q('.certname .done'); };
  /* a line under a button that is an answer, not the page still working on it */
  var line = function(id){ var t = ((q(id) || {}).textContent || '').trim(); return !!t && !/^Confirming/.test(t); };
  var state = function(){
    if (q('.empty')) return 'no agreement on this course';
    if (q('#demoGo')) return 'a demo: no signature needed';
    if (stale()) return 'signed, but the wording has changed since';
    if (signed()) return 'signed';
    if (signBtn()) return 'not signed yet';
    var t = (q('.signbox h2') || {}).textContent || '';
    return /Not signed/.test(t) ? 'this trainee has not signed' : /Whose/.test(t) ? 'no trainee named' : /Sign it/.test(t) ? 'the name has not loaded yet' : 'unknown';
  };
  var ownDoc = { for: 'Open the center\'s own agreement document (the file, the PDF, the link).', avail: { exists: '.ownfile a' }, steps: [
    { text: 'Press Open it, in the line about the center\'s own document, near the top.', aim: '.ownfile a', done: { click: '.ownfile a' } }
  ], end: 'It opens in a new tab. This page stays here.' };
  var back = { for: 'Leave this page and go back (home, return, exit).', avail: { any: [{ shown: '#back' }, { shown: '#hubAkBack' }] }, steps: [
    { text: function(){ return h.firstSeen('#hubAkBack') ? 'Press Back to the assessor pack, the green button at the top left.' : 'Press Back, at the top left.'; }, aim: '#hubAkBack, #back', done: { click: '#hubAkBack, #back' } }
  ], end: 'Help is on the next page too.' };

  /* ---- the trainee ------------------------------------------------------------------------------------------ */
  var signSteps = [
    { text: 'Click the box with your name, under Your name on your CELTA certificate. Check the spelling, the accents and the order.', aim: '#certInput',
      done: { focus: '#certInput' }, skip: { any: [{ not: { exists: '#certInput' } }, { focus: '#certInput' }] } },
    { text: 'Answer the question under Candidate declaration: press No, or Yes if you need an arrangement.', aim: 'input[name="decl"]', done: { checked: 'input[name="decl"]' }, skip: declared },
    { text: 'Write the requirement and the arrangement you need, in the box under Yes.', aim: '#declText', done: { typed: '#declText', min: 6 }, settle: true,
      skip: function(){ return !saidYes() || val('#declText').trim().length >= 6; } },
    { text: function(){ var b = signBtn(); return 'Press ' + (b ? (b.textContent || 'Read and sign').trim() : 'Read and sign') + ', at the bottom.'; }, aim: '#signBtn',
      done: function(){ return inkOpen() || line('#status'); } },
    { text: function(){ return h.firstSeen('.ink-overlay .ink-name input') ? 'Write your name in the box that opened: your signature is written from it. Then press Sign. Cancel leaves it unsigned.' : 'Your signature is in the box that opened. Press Sign to sign. Your tutor and the assessor will see that you signed, and when. Cancel leaves it unsigned.'; }, aim: '.ink-overlay .ink-ok',
      done: { hidden: '.ink-overlay' }, skip: function(){ return !inkOpen(); } }
  ];
  var traineeGuide = {
    sign: { for: 'Sign the candidate agreement from start to finish (how do I sign this, where do I sign, what do I do here, where do I start, accept it, agree to it).', avail: { exists: '#signBtn' }, steps: signSteps,
      end: function(){ if (signed() && !stale()) return 'It is signed. The date is kept with your course record.'; var st = (q('#status') || {}).textContent || ''; return st ? 'It is not signed yet. The line under the button says why.' : 'It is not signed yet. Press the button again when you are ready.'; } },
    declaration: { for: 'Answer the special requirements question (where do I say I need special arrangements, candidate declaration, disability, extra time, an arrangement).', avail: { exists: 'input[name="decl"]' }, steps: [
      { text: 'Press No, or Yes if you need an arrangement, under Candidate declaration, in the box at the bottom of the page.', aim: 'input[name="decl"]', snap: function(){ var c = q('input[name="decl"]:checked'); return c ? c.value : ''; },
        ok: function(s){ var c = q('input[name="decl"]:checked'); return !!c && c.value !== s; } },
      { text: 'Write the requirement and the arrangement you need, in the box under Yes.', aim: '#declText', done: { typed: '#declText', min: 6 }, settle: true, skip: function(){ return !saidYes(); } }
    ], end: 'The answer is kept when you sign. It is not sent until then.' },
    confirm_name: { for: 'Confirm my name for the CELTA certificate (spelling, accents, the name printed on the certificate).', avail: { exists: '#certInput' }, steps: function(){
      var first = { text: 'Click the box with your name, under Your name on your CELTA certificate, and correct it if it needs it.', aim: '#certInput', done: { focus: '#certInput' }, skip: { focus: '#certInput' } };
      if (q('#certBtn')) return [first,
        { text: 'When the name is exactly as it should be printed, press Confirm my name, under the box. After that, only your tutor can change it.', aim: '#certBtn',
          done: function(){ return certDone() || line('#certStatus'); } }];
      return [first,
        { text: 'Your name is confirmed when you sign. Answer the question under Candidate declaration, then press Read and sign, at the bottom. After that, only your tutor can change the name.', aim: '#signBtn',
          done: function(){ return inkOpen() || line('#status'); } }];
    }, end: function(){ if (certDone()) return 'Your name is confirmed.'; if (inkOpen()) return 'Your name is confirmed. Press Sign in the box to sign the agreement.'; return 'It is not confirmed yet. The line under the button says why.'; } },
    demo_go: { for: 'Go on to the course on a demo, without signing.', avail: { exists: '#demoGo' }, steps: [
      { text: 'Press Continue to the course, at the bottom.', aim: '#demoGo', done: { click: '#demoGo' } }
    ], end: 'Your course opens. Help is on that page too.' },
    own_doc: ownDoc, back: back
  };
  var traineeFacts = [
    function(){ if (q('.empty')) return 'This page is for your center\'s candidate agreement. There is none on this course yet, so there is nothing to do here.';
      if (q('#demoGo')) return 'This page shows the candidate agreement. On a demo there is nothing to sign: press Continue to the course, at the bottom.';
      if (signed() && !stale()) return 'This page is your candidate agreement. You have signed it, so there is nothing left to do here. Back, at the top left, goes to your home page.';
      return 'This page has one job: read the agreement, then sign it. The order: read it, answer the special requirements question, press ' + (stale() ? 'Sign the new wording' : 'Read and sign') + ' at the bottom, then press Sign in the box that opens.'; },
    'Once it is signed, the box at the bottom says Signed, with your name and the date. Nothing else needs doing on this page.',
    'A signature cannot be taken back or changed on this page. If you have a question about the agreement, ask your tutor.',
    'The agreement says what the center asks of you and what you may ask of it. Read it, then sign at the bottom.',
    'Signing is two presses: Read and sign at the bottom, then Sign in the box that opens. Cancel in that box leaves it unsigned.',
    'The special requirements question is in the box at the bottom of the page, under Candidate declaration, just above the sign button. It must be answered before Read and sign works.',
    function(){ return 'Your signature is not drawn or typed. It is written from your name' + (q('#certInput') ? ', as you confirm it in the certificate box above.' : ': the one your center has for you.'); },
    'Your signature is the same every time you sign: here, on the course, and on Cambridge\'s booklet.',
    'Your tutors and the assessor can see that you signed and when, and your answer to the special requirements question.',
    function(){ return stale() ? 'Your center has changed the agreement since you signed it. Read it again and press Sign the new wording. Your signature is the same one.' : 'If your center changes the agreement after you sign, this page says so and asks you to sign the new wording.'; },
    function(){ return q('#certInput') || q('#certBtn') ? 'Write your name exactly as you want it printed on your certificate: spelling, accents, capital letters and order. You confirm it once; after that, only your tutor can change it.' : certDone() ? 'Your name for the certificate is confirmed. If it needs to change, ask your tutor.' : 'On a demo course there is no name to confirm for the certificate.'; },
    function(){ return /first=1/.test(location.search) ? 'This is your first visit. Your course opens as soon as you have signed.' : 'Back, at the top left, goes to your home page.'; },
    function(){ return q('.ownfile a') ? 'The center keeps its agreement as its own document as well: Open it, near the top, opens it in a new tab.' : 'This course has no separate agreement document. The agreement is the text on this page.'; },
    'If the page says there is no agreement yet, there is nothing for you to sign. Your course tutor will know if one is coming.',
    'If it says your name has not loaded yet, wait a moment and open the page again.',
    'Print hides the buttons, so pressing Control and P, or Command and P on a Mac, prints the agreement and your signature. On a demo course, printing is turned off.'
  ];
  var traineeTips = [
    { id: 'ag-t-decl', when: { exists: 'input[name="decl"]' }, text: 'Answer the special requirements question first: Read and sign waits for it.' },
    { id: 'ag-t-sig', after: 'sign', text: 'The signature you just made is the one on your CELTA 5 booklet too.' },
    { id: 'ag-t-name', when: { exists: '#certInput' }, text: 'Check the accents and the order of your names: the certificate is printed exactly as you confirm it.' },
    { id: 'ag-t-print', text: 'Control and P, or Command and P on a Mac, prints a copy of what you signed.' }
  ];

  /* ---- staff ------------------------------------------------------------------------------------------------- */
  var staffGuide = { own_doc: ownDoc, back: back };
  var staffFacts = function(who){ return [
    'For ' + (who === 'assessor' ? 'the assessor' : 'a tutor') + ' this page is to read: there is nothing to fill in, sign or send here. Nothing comes next on it. When you have read it, press ' + (who === 'assessor' ? 'Back to the assessor pack' : 'Back') + ', at the top left.',
    'To see who has signed, open the assessor\'s pack: the Candidate agreements row says how many have signed, and who. A signed trainee\'s journey there has the line Candidate agreement signed, which opens their copy with the date.',
    'This is the agreement each trainee reads and signs on joining. The words are the center\'s.',
    'Only the trainee\'s own link can sign. A ' + who + ' reads it.',
    function(){ return /trainee=/.test(location.search) ? 'This is one trainee\'s copy: the box at the bottom says whether they signed, when, and their answer on special requirements.' : 'Opened without a trainee, it shows the agreement itself but nobody\'s signature. Open it from a trainee\'s row in the assessor\'s pack to see theirs.'; },
    'The assessor\'s pack lists how many trainees have signed, and each trainee\'s journey has a line for the day they signed, which opens their copy.',
    'If the center changes the wording after a trainee has signed, the trainee is asked to sign the new wording.',
    function(){ return q('.ownfile a') ? 'The center keeps its agreement as its own document as well: Open it, near the top, opens it in a new tab.' : 'This course has no separate agreement document. The agreement is the text on this page.'; },
    'A section the center left empty is not shown. Notes to the center in square brackets are not shown either.',
    'Print hides the buttons, so pressing Control and P, or Command and P on a Mac, prints the agreement and the signature. On a demo course, printing is turned off.'
  ]; };
  var tutorFacts = staffFacts('tutor').concat([
    'The wording is written on Course admin, under the candidate agreement, or linked there as the center\'s own document.',
    'The agreement does not need sending to the trainees. On a trainee\'s first visit, their home asks them to read and sign it before the course opens.',
    'A trainee confirms the name on their certificate here, once, on a real course, when they sign. After that a tutor changes it with Change name, on Course admin.',
    function(){ return /trainee=/.test(location.search) ? 'Back, at the top left, goes to the assessor\'s pack.' : 'Back, at the top left, goes to the tutor dashboard.'; }
  ]);
  var assessorFacts = staffFacts('assessor').concat([
    'Nothing on this page can be changed by the assessor.',
    'Back to the assessor pack, the green button at the top left, goes to the assessor\'s pack.'
  ]);
  var staffTips = function(p){ return [
    { id: p + '-pack', text: 'From the assessor\'s pack, a trainee\'s line Candidate agreement signed opens their own copy, with the date.' },
    { id: p + '-print', text: 'Control and P, or Command and P on a Mac, prints the agreement with the signature box.' }
  ]; };
  var screen = { agreement_state: state, signed: function(){ return signed() && !stale(); }, wording_changed_since_signing: stale, declaration_answered: declared,
    certificate_name_confirmed: certDone, sections: { count: '.sec' }, own_document_link: { exists: '.ownfile a' }, signature_box_open: inkOpen, first_visit: function(){ return /first=1/.test(location.search); } };
  var names = function(){ var n = q('.signed b'); return [n ? n.textContent : '', val('#certInput'), (q('.certname .done') || {}).textContent || '']; };
  return {
    trainee: { about: 'the "Candidate agreement" page, where a trainee reads the center\'s agreement, answers the special requirements question and signs it', guide: traineeGuide, facts: traineeFacts, tips: traineeTips, screen: screen, names: names },
    tutor: { about: 'the "Candidate agreement" page: the center\'s agreement that each trainee signs, and, when a trainee is named, their signature', guide: staffGuide, facts: tutorFacts, tips: staffTips('ag-tu').concat([{ id: 'ag-tu-admin', text: 'The agreement\'s wording is on Course admin. A box left empty there is left off this page.' }]), screen: screen, names: names },
    assessor: { about: 'the "Candidate agreement" page: the center\'s agreement that each trainee signs, and, when a trainee is named, their signature', guide: staffGuide, facts: assessorFacts, tips: staffTips('ag-a'), screen: screen, names: names }
  };
});
