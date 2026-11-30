/* Help on the Fail warning letter (22_fail_letter.html), 30 Nov 2026. A tutor opens it from the trainee tracker with
 * the trainee named in the link: the letter drafts itself from the course record and the CELTA 5, the tutor edits it,
 * then issues it, and can withdraw it. Once issued, the trainee reads it on their own link and signs the
 * acknowledgement; the assessor reads it. Every label is the page's own. */
HubHelpGuides.add('22_fail_letter', function(h){
  var q = h.q, qa = h.qa, seen = h.seen;
  var PRINT = '.board > .bar > button.btn';
  var issued = function(){ return seen(q('#doc .acts .pill.on')) || !!q('#unissue') || seen(q('#doc .sign')) && !!(q('#doc .sign').textContent || '').trim(); };
  var letter = function(){ return !!q('#doc .sheet'); };
  var nobody = function(){ return /Name a trainee in the link/.test((q('#doc .empty') || {}).textContent || ''); };
  var none = function(){ return /no letter for you/.test((q('#doc .empty') || {}).textContent || ''); };
  var signed = function(){ return !!q('#doc .ack .receipt .who'); };
  var param = function(n){ try { return new URLSearchParams(location.search).get(n) || ''; } catch (e) { return ''; } };
  var rosterName = function(){ try { var r = JSON.parse(localStorage.getItem('connect_roster_v1') || '{}') || {}, t = (r.trainees || {})[param('trainee')]; return t && t.name || ''; } catch (e) { return ''; } };
  var lessonsLeft = function(){ var t = ((q('#doc .acts .pill.amb') || q('#doc .acts .status')) || {}).textContent || ''; var m = t.match(/(\d+) lessons?/); return m ? +m[1] : /no lessons/.test(t) ? 0 : -1; };
  /* the people the page names: the trainee (from the roster, or on the letter), whoever issued it, whoever signed it */
  var byWho = function(t){ var out = [], re = /(?:For|by) ([^\u00b7\n:]+)/g, m; while ((m = re.exec(t || ''))) out.push(m[1]); return out; };
  var names = function(){ return [rosterName(), String((q('#doc .sign') || {}).innerHTML || '').split(/<br\s*\/?>/)[0], (q('#doc .receipt .who b') || {}).textContent || '']
    .concat(byWho((q('#doc .meta') || {}).textContent), byWho(qa('#doc .lhist li').map(function(e){ return e.textContent || ''; }).join('\n'))); };
  var print = { for: 'Print the letter, or save it as a PDF.', avail: letter,
    steps: [{ text: 'Press Print / Save as PDF, at the top right.', aim: PRINT, done: { click: PRINT } }],
    end: 'In the print window, choose Save as PDF as the printer to keep a file.' };

  var inkOpen = function(){ return !!h.firstSeen('.ink-overlay'); };
  var readStep = { text: 'Read the draft under The letter. Change any words you want, then say next.', aim: '#body', done: { typed: '#body', min: 1 }, settle: true };
  var issueStep = { text: 'Press Issue this letter, under the letter. It asks for your name, and then the trainee can read it on their own link.', aim: '#issue', done: { click: '#issue' } };
  var issuedEnd = function(){ return q('#unissue') ? 'It is issued. The trainee can read and sign it now.' : 'It is not issued. Press Issue this letter and give your name to issue it.'; };
  var tutor = {
    about: 'the Fail warning letter for one trainee, which Administration Handbook 10.2 recommends for a potential Fail. It drafts itself from the course record and the action points in the CELTA 5; the tutor edits it, issues it to the trainee, and can withdraw it',
    guide: {
      write_and_issue: { for: 'Do the Fail warning letter from start to finish: read the draft, change it, then issue it to the trainee (how do I write the fail letter, how do I do this, where do I start, how do I warn a trainee).',
        avail: { exists: '#issue' }, steps: [readStep, issueStep], end: issuedEnd },
      edit: { for: 'Change the words of the letter (edit the draft, add a line, reword it).', avail: { exists: '#body' },
        steps: [
          { text: 'Click into the letter, under The letter.', aim: '#body', done: { focus: '#body' }, skip: { focus: '#body' } },
          { text: 'Change the words. It saves as you type.', aim: '#body', done: { typed: '#body', min: 8 }, settle: true }
        ], end: function(){ return q('#unissue') ? 'It is saved. The letter is issued, so the trainee reads the new words too.' : 'It is saved. The trainee sees nothing until the letter is issued.'; } },
      issue: { for: 'Issue the letter: this is how it is sent to the trainee (send it to the trainee, release it, give the warning).', avail: { exists: '#issue' },
        steps: [issueStep], end: issuedEnd },
      withdraw: { for: 'Withdraw a letter that was issued (take the warning back, cancel it).', avail: { exists: '#unissue' },
        steps: [{ text: 'Press Withdraw the letter, under the letter. It asks why; the reason stays on the staff record only.', aim: '#unissue', done: { click: '#unissue' } }],
        end: function(){ return q('#issue') ? 'It is withdrawn. The trainee no longer sees it.' : 'It is still issued.'; } },
      redraft: { for: 'Start the letter again from the course record (a fresh draft, undo my edits).', avail: { exists: '#reset' },
        steps: [{ text: 'Press Start again from the record, under the letter. It asks first, then replaces the text with a fresh draft.', aim: '#reset', done: { click: '#reset' } }],
        end: 'If you said yes, the letter is a fresh draft from the record.' },
      print: print,
      tracker: { for: 'Go back to the trainee tracker (choose another trainee, open a letter for someone else).', steps: [{ text: 'Press Trainee tracker, at the top left.', aim: '#backLink', done: { click: '#backLink' } }],
        end: 'This is the trainee tracker. Help is there too.' }
    },
    facts: [
      'There is no Save button. The letter saves a moment after each change, and Saved shows beside the buttons under it.',
      'Issue this letter and Withdraw the letter each ask in a small box from the browser. Cancel there changes nothing.',
      'The trainee sees nothing until the letter is issued. Before that it is the tutors\' draft.',
      'The letter can still be edited after it is issued, and the trainee then reads the new words.',
      'The letter writes itself from the course record: failed assignments, lessons not to standard, the stage standing, and the action points the tutors wrote, starred ones first.',
      'Issue this letter asks for your name. The letter then shows Issued, the date and your name, and the trainee can read it on their own link.',
      'Once issued, the trainee signs the acknowledgement from their own link. Until then it says Not signed yet.',
      'Signing says the letter was received and read, nothing more.',
      'Withdraw the letter asks why. The reason and the old version stay in Letter history, for staff; the trainee\'s pages do not show it.',
      'A letter issued again after a withdrawal is a new version, and the trainee is asked to sign it again.',
      'Start again from the record replaces the text with a fresh draft. It asks first.',
      'Beside the button, the page says how many lessons are left to teach. Cambridge says the letter should ideally be issued with at least two lessons left.',
      'Administration Handbook 10.2 says potential Fail candidates should be issued with a Fail letter. Cambridge recommends it; it does not require it.',
      'An issued letter becomes part of the portfolio, and the assessor can read it.',
      'The letter opens on one trainee, named in the link from the trainee tracker. Without one it says to name a trainee in the link.',
      'The words of the letter are the tutor\'s. Help never writes or changes them.',
      'This page is the Fail warning letter for one trainee. The order of the work: read the draft the page wrote, change any words, then press Issue this letter. After that the trainee reads it and signs it on their own link.',
      function(){ return nobody() ? 'Right now no trainee is named, so there is no letter on the page. Open it from the trainee tracker: in the trainee\'s profile, beside Fail warning letter, press Write the letter.'
        : q('#unissue') ? 'Right now this letter is issued. The trainee can read it' + (signed() ? ' and has signed it.' : ' and has not signed it yet.') + ' To take it back, press Withdraw the letter.'
        : 'Right now this letter is a draft. It is not issued, and the trainee cannot see it.'; },
      'The trainee signs the letter themselves, on their own link. A tutor cannot sign it for them.',
      'The letter does not set a grade. The final grade is chosen on the grades report.',
      'Issue this letter is what sends the letter to the trainee: once issued, it shows on the trainee\'s home page, to read and sign. Lite does not email it.'
    ],
    tips: [
      { id: 'fl-draft', after: 'edit', text: 'Start again from the record rebuilds the draft from the latest grades and action points.' },
      { id: 'fl-left', when: { exists: '#issue' }, text: 'The line beside Issue this letter counts the lessons left to teach. Cambridge suggests at least two.' },
      { id: 'fl-hist', when: { shown: '#doc .lhist' }, text: 'Letter history keeps every version issued, and why one was withdrawn. The trainee never sees it.' },
      { id: 'fl-pdf', text: 'Print / Save as PDF, at the top, keeps a copy of the letter as a file.' }
    ],
    screen: { trainee_named: function(){ return !nobody(); }, issued: issued, signed: signed, lessons_left: lessonsLeft,
      versions: { count: '#doc .lhist li' } },
    names: names
  };
  var trainee = {
    about: 'the trainee\'s own Fail warning letter, once the tutors have issued it: the letter, and the acknowledgement they sign to say it was received and read',
    guide: {
      sign: { for: 'Sign the letter from start to finish, to say I have read and received it (how do I sign this, what do I do here, the acknowledgement).', avail: { exists: '#signLetter' },
        steps: [
          { text: 'Read the letter first. Then press Sign the acknowledgement, under the letter.', aim: '#signLetter', ok: function(){ return inkOpen() || signed(); } },
          { text: 'Look at your signature in the box, then press Sign.', aim: '.ink-overlay .ink-ok', ok: function(){ return !inkOpen(); }, skip: function(){ var b = q('.ink-overlay .ink-ok'); return !inkOpen() || !!(b && b.disabled); } }
        ],
        end: function(){ return signed() ? 'It is signed, with the date. Your tutors can see that.' : 'It is not signed yet. Press Sign the acknowledgement when you are ready.'; } },
      print: print,
      home: { for: 'Go back to the home page.', steps: [{ text: 'Press Home, at the top left.', aim: '#backLink', done: { click: '#backLink' } }],
        end: 'This is your home page. Help is there too.' }
    },
    facts: [
      function(){ return none() ? 'There is no letter here for you. A letter shows here only once the tutors have issued it.' : 'This letter was issued by the tutors. It is part of your portfolio.'; },
      'Signing confirms that the letter was received and read, nothing more.',
      'Once signed, the acknowledgement shows your signature and the date.',
      'The letter is not a final grade decision. The final grade is decided at the end of the course.',
      'The tutors can see whether it has been signed.',
      'To talk about the letter, ask your tutors. Help cannot say whether the course will be passed.',
      'Print / Save as PDF, at the top right, keeps a copy.',
      'The letter stays on your home page. Once signed, the home page says when it was signed.',
      'If the letter is withdrawn and issued again, it asks to be signed again.',
      function(){ return none() ? 'This page is where a Fail warning letter from your tutors would show. There is none for you, so there is nothing to read or sign here, and nothing is next for you on this page. Home, at the top left, goes back to your home page.'
        : signed() ? 'This page is a letter from your tutors about the course outcome. You have signed it. There is nothing more to do here; you can read it again or print it.'
        : 'This page is a letter from your tutors about the course outcome. What to do here: read it, then press Sign the acknowledgement, under the letter.'; },
      'Can I write an answer to the letter here? No. This page has no box to write in, and nothing is attached or submitted here; the only thing to do is sign. To answer it or ask about it, talk to your tutors.',
      'Once signed, the signature cannot be taken back here.'
    ],
    tips: [
      { id: 'fl-t-pdf', when: { exists: '#doc .sheet' }, text: 'Print / Save as PDF, at the top, keeps your own copy of the letter.' },
      { id: 'fl-t-home', when: { exists: '#doc .sheet' }, text: 'The letter stays on your home page, so it can be opened again at any time.' }
    ],
    screen: { letter_issued: letter, signed: signed, can_sign: { exists: '#signLetter' } },
    names: names
  };
  var assessor = {
    about: 'a trainee\'s Fail warning letter, read-only for the assessor: the letter as issued, whether the trainee has signed it, and its history',
    guide: { print: print,
      pack: { for: 'Go back to the assessor pack.', avail: { shown: '#hubAkBack' }, steps: [{ text: 'Press Back to the assessor pack, at the top left.', aim: '#hubAkBack', done: { click: '#hubAkBack' } }],
        end: 'Help is on the assessor pack too.' },
      tracker: { for: 'Go back to the trainee tracker (see another trainee, leave this page).', steps: [{ text: 'Press Trainee tracker, at the top left.', aim: '#backLink', done: { click: '#backLink' } }],
        end: 'This is the trainee tracker. Help is there too.' } },
    facts: [
      'The assessor cannot change the letter. Only the tutors can. This page is read-only for the assessor.',
      function(){ return nobody() ? 'Right now no trainee is named in the link, so no letter shows. An issued letter opens from the trainee\'s portfolio in the assessor pack: it is on the course line, on the day it was issued.' : 'This page is one trainee\'s Fail warning letter, for the assessor to read: the letter, whether the trainee has signed it, and the Letter history under it.'; },
      'There is nothing to do on this page but read it and, if wanted, print it.',
      function(){ return issued() ? 'This letter has been issued. The line under the course name gives the date and who issued it.' : 'This letter has not been issued. Until it is, it is the tutors\' draft and the trainee does not see it.'; },
      'The trainee signs the acknowledgement from their own link. Not signed yet means they have not.',
      'Letter history lists every version issued and any withdrawal, with the reason.',
      'Administration Handbook 10.2 recommends a Fail letter for potential Fail candidates; 12.1.1 lists it as portfolio evidence where appropriate.',
      'Print / Save as PDF, at the top right, prints it or keeps it as a file.'
    ],
    tips: [{ id: 'fl-a-hist', when: { shown: '#doc .lhist' }, text: 'Letter history, under the letter, shows each version and any withdrawal.' },
      { id: 'fl-a-pdf', text: 'Print / Save as PDF keeps a copy of the letter as a file.' }],
    screen: { trainee_named: function(){ return !nobody(); }, issued: issued, signed: signed, versions: { count: '#doc .lhist li' } },
    names: names
  };
  return { tutor: tutor, trainee: trainee, assessor: assessor };
});
