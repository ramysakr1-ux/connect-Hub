/* Help on the malpractice warning letter (35_malpractice_letter.html), 30 Nov 2026. The written warning after an
 * upheld malpractice case (Administration Handbook 6.3, 9.2.4). A tutor opens it from the trainee tracker with the
 * trainee named in the link, records the decision (four lines, required before issue), edits the drafted letter,
 * issues it, and can withdraw it. Once issued, the trainee reads it on their own link and signs; the assessor reads it.
 * It is not the Fail warning letter (22_fail_letter). Every label is the page's own. */
HubHelpGuides.add('35_malpractice_letter', function(h){
  var q = h.q, qa = h.qa, seen = h.seen;
  var PRINT = '.board > .bar > button.btn';
  var issued = function(){ return seen(q('#doc .acts .pill.on')) || !!q('#unissue') || seen(q('#doc .sign')) && !!(q('#doc .sign').textContent || '').trim(); };
  var letter = function(){ return !!q('#doc .sheet'); };
  var nobody = function(){ return /Name a trainee in the link/.test((q('#doc .empty') || {}).textContent || ''); };
  var none = function(){ return /no warning for you/.test((q('#doc .empty') || {}).textContent || ''); };
  var signed = function(){ return !!q('#doc .ack .receipt .who'); };
  var param = function(n){ try { return new URLSearchParams(location.search).get(n) || ''; } catch (e) { return ''; } };
  var rosterName = function(){ try { var r = JSON.parse(localStorage.getItem('connect_roster_v1') || '{}') || {}, t = (r.trainees || {})[param('trainee')]; return t && t.name || ''; } catch (e) { return ''; } };
  var box = function(k){ return q('#doc .mcase [data-case="' + k + '"]'); };
  var caseDone = function(){ var e = box('evidence'), c = box('conversation'), b = box('by'), s = box('basis');
    return !!(e && e.checked && c && c.checked && b && b.value.trim() && s && s.value.trim()); };
  var byWho = function(t){ var out = [], re = /(?:For|by) ([^·\n:]+)/g, m; while ((m = re.exec(t || ''))) out.push(m[1]); return out; };
  var names = function(){ return [rosterName(), String((q('#doc .sign') || {}).innerHTML || '').split(/<br\s*\/?>/)[0], (q('#doc .receipt .who b') || {}).textContent || '', (box('by') || {}).value || '']
    .concat(byWho((q('#doc .meta') || {}).textContent), byWho(qa('#doc .lhist li').map(function(e){ return e.textContent || ''; }).join('\n'))); };
  var print = { for: 'Print the warning, or save it as a PDF.', avail: letter,
    steps: [{ text: 'Press Print / Save as PDF, at the top right.', aim: PRINT, done: { click: PRINT } }],
    end: 'In the print window, choose Save as PDF as the printer to keep a file.' };

  var DECISION = [
          { text: 'Tick The evidence has been reviewed, under The decision.', aim: '#doc .mcase [data-case="evidence"]', done: { checked: '#doc .mcase [data-case="evidence"]' }, skip: { checked: '#doc .mcase [data-case="evidence"]' } },
          { text: 'Tick The trainee has been spoken to about it.', aim: '#doc .mcase [data-case="conversation"]', done: { checked: '#doc .mcase [data-case="conversation"]' }, skip: { checked: '#doc .mcase [data-case="conversation"]' } },
          { text: 'Write who made the decision, in the box under Decided by.', aim: '#caseby', done: { typed: '#caseby', min: 3 }, settle: true, skip: function(){ return !!((box('by') || {}).value || '').trim(); } },
          { text: 'Write the basis, in the box under On what basis. For example, Administration Handbook 9.2.4 and the center\'s own-work policy.', aim: '#casebasis', done: { typed: '#casebasis', min: 3 }, settle: true, skip: function(){ return !!((box('basis') || {}).value || '').trim(); } },
          { text: 'Choose where the work came from, under Where the work came from.', aim: '#casesrc', done: { edited: '#casesrc' }, skip: function(){ return !!((box('source') || {}).value || ''); } }
  ];
  var tutor = {
    about: 'the malpractice warning letter for one trainee: the written warning after an upheld malpractice case (plagiarism, collusion, work generated with AI). The tutor records the decision, edits the letter drafted from the marking record and the candidate agreement, and issues it; it is not the Fail warning letter',
    guide: {
      decision: { for: 'Record the decision before the letter can be issued (the evidence, the conversation, who decided, on what basis, where the work came from).', avail: { exists: '#doc .mcase' },
        steps: DECISION, end: function(){ return caseDone() ? 'The decision is recorded. Issue this letter can be pressed now. Start again from the record puts the decision into the letter.' : 'Something in The decision is still empty.'; } },
      edit: { for: 'Change the words of the warning (edit the draft).', avail: { exists: '#body' },
        steps: [
          { text: 'Click into the letter, under The letter.', aim: '#body', done: { focus: '#body' }, skip: { focus: '#body' } },
          { text: 'Change the words. It saves as you type.', aim: '#body', done: { typed: '#body', min: 8 }, settle: true }
        ], end: function(){ return q('#unissue') ? 'It is saved. The warning is issued, so the trainee reads the new words too.' : 'It is saved. The trainee sees nothing until it is issued.'; } },
      issue: { for: 'Issue the warning to the trainee (send it, release it).', avail: { exists: '#issue' },
        /* Issue this letter is grey until The decision is filled in, so the walk fills it in first (each line skipped once done) */
        steps: DECISION.slice(0, 4).concat([{ text: 'Press Issue this letter, under The decision. It asks for your name, and then the trainee can read and sign it.', aim: '#issue', done: { click: '#issue' } }]),
        end: function(){ return q('#unissue') ? 'It is issued. The trainee can read and sign it now.' : caseDone() ? 'It is not issued yet. Press Issue this letter and give your name.' : 'It is not issued yet.'; } },
      withdraw: { for: 'Withdraw a warning that was issued (take it back, cancel it).', avail: { exists: '#unissue' },
        steps: [{ text: 'Press Withdraw the letter, under the letter. It asks why; the reason stays on the staff record only.', aim: '#unissue', done: { click: '#unissue' } }],
        end: function(){ return q('#issue') ? 'It is withdrawn. The trainee no longer sees it.' : 'It is still issued.'; } },
      redraft: { for: 'Start the warning again from the record (a fresh draft that includes the decision and Assignment 5).', avail: { exists: '#reset' },
        steps: [{ text: 'Press Start again from the record, under the letter. It asks first, then replaces the text with a fresh draft.', aim: '#reset', done: { click: '#reset' } }],
        end: 'If you said yes, the letter is a fresh draft from the record.' },
      print: print,
      tracker: { for: 'Go back to the trainee tracker.', steps: [{ text: 'Press Trainee tracker, at the top left.', aim: '#backLink', done: { click: '#backLink' } }],
        end: 'This is the trainee tracker. Help is there too.' }
    },
    facts: [
      'There is no Save button. The letter and The decision save a moment after each change, and Saved shows beside the buttons.',
      'The trainee sees nothing until the warning is issued. Before that it is the tutors\' draft.',
      'Issue this letter stays grey until The decision has both ticks, Decided by and On what basis. Where the work came from is not needed to issue it.',
      'Issue this letter and Withdraw the letter each ask in a small box from the browser. Cancel there changes nothing.',
      'Where the work came from is the tutor\'s to choose. The own-work check finds pages online and other candidates\' work; it cannot tell that a text was written by AI.',
      'The letter drafts itself from the marking record (the assignment recorded as a Fail and the decision), the candidate agreement and Cambridge\'s rules. After changing The decision, Start again from the record puts it into the letter.',
      'Assignment 5 is set from the marking page, not here. Once it is set, the letter mentions it and the trainee\'s home shows it beside the warning.',
      'Issue this letter asks for your name. The letter then shows Issued, the date and your name.',
      'Once issued, the trainee signs the acknowledgement from their own link. It confirms receipt, not necessarily agreement. Until then it says Not signed yet.',
      'Withdraw the letter asks why. The reason and the old version stay in Letter history, for staff only.',
      'The letter can still be edited after it is issued, and the trainee then reads the new words.',
      'Administration Handbook 6.3 says the candidate agreement must specify the consequences, including written warnings before sanctions. 9.2.4 says centers should have a plagiarism policy and deal with cases by it.',
      'This is not the Fail warning letter. That one is about the course outcome; this one is about conduct.',
      'The letter opens on one trainee, named in the link from the trainee tracker. Without one it says to name a trainee in the link.',
      'Help never writes the letter or decides a case.'
    ],
    tips: [
      { id: 'ml-redraft', after: 'decision', text: 'After filling in The decision, Start again from the record writes it into the letter.' },
      { id: 'ml-a5', when: { exists: '#doc .mcase' }, text: 'Assignment 5 is set on the marking page. The letter mentions it once it is set.' },
      { id: 'ml-hist', when: { shown: '#doc .lhist' }, text: 'Letter history keeps every version issued, and why one was withdrawn. The trainee never sees it.' },
      { id: 'ml-pdf', text: 'Print / Save as PDF, at the top, keeps a copy of the warning as a file.' }
    ],
    screen: { trainee_named: function(){ return !nobody(); }, issued: issued, signed: signed, decision_complete: caseDone,
      issue_button_enabled: function(){ var b = q('#issue'); return !!(b && !b.disabled); }, versions: { count: '#doc .lhist li' } },
    names: names
  };
  var trainee = {
    about: 'the trainee\'s own written warning about academic integrity, once the tutors have issued it: the warning, and the acknowledgement they sign to say it was received',
    guide: {
      sign: { for: 'Sign the acknowledgement that I have read and received the warning.', avail: { exists: '#signLetter' },
        steps: [{ text: 'Press Sign the acknowledgement, under the warning. A box opens for your signature.', aim: '#signLetter', done: { click: '#signLetter' } }],
        end: function(){ return signed() ? 'It is signed, with the date.' : 'It is not signed yet. Sign in the box that opens, then confirm it.'; } },
      print: print,
      home: { for: 'Go back to the home page.', steps: [{ text: 'Press Home, at the top left.', aim: '#backLink', done: { click: '#backLink' } }],
        end: 'This is your home page. Help is there too.' }
    },
    facts: [
      function(){ return none() ? 'There is no warning here for you. A warning shows here only once the tutors have issued it.' : 'This warning was issued by the tutors. It is kept in your portfolio.'; },
      'Signing confirms that the warning was received and read. It does not mean you agree with it.',
      'Once signed, the acknowledgement shows your signature and the date.',
      'The warning is not a final grade decision.',
      'The tutors can see whether it has been signed.',
      'To talk about the warning, ask your tutors. Help cannot say whether the course will be passed.',
      'Print / Save as PDF, at the top right, keeps a copy.',
      'The warning stays on your home page. Once signed, the home page says when it was signed.',
      'If the warning is withdrawn and issued again, it asks to be signed again.'
    ],
    tips: [
      { id: 'ml-t-pdf', when: { exists: '#doc .sheet' }, text: 'Print / Save as PDF, at the top, keeps your own copy of the warning.' },
      { id: 'ml-t-ask', when: { exists: '#doc .sheet' }, text: 'Not sure whether some help or a source is allowed? The warning says to ask your tutor before you submit.' }
    ],
    screen: { warning_issued: letter, signed: signed, can_sign: { exists: '#signLetter' } },
    names: names
  };
  var assessor = {
    about: 'a trainee\'s malpractice warning letter, read-only for the assessor: the written warning as issued, whether the trainee has signed it, and its history',
    guide: { print: print,
      tracker: { for: 'Go back to the trainee tracker.', steps: [{ text: 'Press Trainee tracker, at the top left.', aim: '#backLink', done: { click: '#backLink' } }],
        end: 'This is the trainee tracker. Help is there too.' } },
    facts: [
      'This page is read-only for the assessor.',
      function(){ return issued() ? 'This warning has been issued. The line under the course name gives the date and who issued it.' : 'This warning has not been issued. Until it is, it is the tutors\' draft and the trainee does not see it.'; },
      'The trainee signs the acknowledgement from their own link. Not signed yet means they have not.',
      'Letter history lists every version issued and any withdrawal, with the reason.',
      'The tutors record the decision before issuing: the evidence reviewed, the trainee spoken to, who decided and on what basis.',
      'Print / Save as PDF, at the top right, prints it or keeps it as a file.'
    ],
    tips: [{ id: 'ml-a-hist', when: { shown: '#doc .lhist' }, text: 'Letter history, under the warning, shows each version and any withdrawal.' },
      { id: 'ml-a-pdf', text: 'Print / Save as PDF keeps a copy of the warning as a file.' }],
    screen: { trainee_named: function(){ return !nobody(); }, issued: issued, signed: signed, versions: { count: '#doc .lhist li' } },
    names: names
  };
  return { tutor: tutor, trainee: trainee, assessor: assessor };
});
