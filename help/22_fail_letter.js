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

  var tutor = {
    about: 'the Fail warning letter for one trainee, which Administration Handbook 10.2 recommends for a potential Fail. It drafts itself from the course record and the action points in the CELTA 5; the tutor edits it, issues it to the trainee, and can withdraw it',
    guide: {
      edit: { for: 'Change the words of the letter (edit the draft, write the letter).', avail: { exists: '#body' },
        steps: [
          { text: 'Click into the letter, under The letter.', aim: '#body', done: { focus: '#body' }, skip: { focus: '#body' } },
          { text: 'Change the words. It saves as you type.', aim: '#body', done: { typed: '#body', min: 8 }, settle: true }
        ], end: function(){ return q('#unissue') ? 'It is saved. The letter is issued, so the trainee reads the new words too.' : 'It is saved. The trainee sees nothing until the letter is issued.'; } },
      issue: { for: 'Issue the letter to the trainee (send it, release it, give the warning).', avail: { exists: '#issue' },
        steps: [{ text: 'Press Issue this letter, under the letter. It asks for your name, and then the trainee can read it on their own link.', aim: '#issue', done: { click: '#issue' } }],
        end: function(){ return q('#unissue') ? 'It is issued. The trainee can read and sign it now.' : 'It is not issued. Press Issue this letter and give your name to issue it.'; } },
      withdraw: { for: 'Withdraw a letter that was issued (take the warning back, cancel it).', avail: { exists: '#unissue' },
        steps: [{ text: 'Press Withdraw the letter, under the letter. It asks why; the reason stays on the staff record only.', aim: '#unissue', done: { click: '#unissue' } }],
        end: function(){ return q('#issue') ? 'It is withdrawn. The trainee no longer sees it.' : 'It is still issued.'; } },
      redraft: { for: 'Start the letter again from the course record (a fresh draft, undo my edits).', avail: { exists: '#reset' },
        steps: [{ text: 'Press Start again from the record, under the letter. It asks first, then replaces the text with a fresh draft.', aim: '#reset', done: { click: '#reset' } }],
        end: 'If you said yes, the letter is a fresh draft from the record.' },
      print: print,
      tracker: { for: 'Go back to the trainee tracker.', steps: [{ text: 'Press Trainee tracker, at the top left.', aim: '#backLink', done: { click: '#backLink' } }],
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
      'The words of the letter are the tutor\'s. Help never writes or changes them.'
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
      sign: { for: 'Sign the acknowledgement that I have read and received the letter.', avail: { exists: '#signLetter' },
        steps: [{ text: 'Press Sign the acknowledgement, under the letter. A box opens for your signature.', aim: '#signLetter', done: { click: '#signLetter' } }],
        end: function(){ return signed() ? 'It is signed, with the date.' : 'It is not signed yet. Sign in the box that opens, then confirm it.'; } },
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
      'If the letter is withdrawn and issued again, it asks to be signed again.'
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
      tracker: { for: 'Go back to the trainee tracker.', steps: [{ text: 'Press Trainee tracker, at the top left.', aim: '#backLink', done: { click: '#backLink' } }],
        end: 'This is the trainee tracker. Help is there too.' } },
    facts: [
      'This page is read-only for the assessor.',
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
