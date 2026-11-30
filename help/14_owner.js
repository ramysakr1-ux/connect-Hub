/* Help on the owner console (14_owner.html), 30 Nov 2026. Lite's own screen, behind the owner key: the demo and its
 * doors, sending Lite to someone, the live courses with their links and the message to the center, making a course,
 * and, folded away, earlier courses, the inbox, the settings and the bin. Help never presses anything here: every walk
 * that sends, makes, closes or deletes stops on the owner's own press, and most of those ask first. */
HubHelpGuides.add('14_owner', function(h){
  var q = h.q, qa = h.qa, seen = h.seen;
  var gate = function(){ return !!q('#ownerIn'); };
  var console_ = function(){ return !!q('#makeBtn'); };
  var menuOpen = function(){ return !!q('.more.on'); };
  var foldStep = function(id, name){ return { text: 'Click ' + name + ', further down the page, to open it.', aim: '#' + id + ' > summary', done: { open: '#' + id }, skip: { open: '#' + id } }; };
  /* the first button of that kind on a live course's row (the demo's card comes first on the page, and its menu says other words) */
  var liveFirst = function(sel){ return q('#app .card:not(.demo):not(.bin) .more ' + sel) || q('#app .more ' + sel); };
  var shownIn = function(sel){ return qa('#app .more.on ' + sel).some(seen); };
  var moreStep = function(sel){ return { text: 'Press the round button with three dots, at the right of the course\'s row.', aim: function(){ var b = liveFirst(sel); var m = b && b.closest('.more'); return m ? q('.moretog', m) : null; },
    done: function(){ return shownIn(sel); }, skip: function(){ return shownIn(sel); } }; };
  var validNumber = function(){ var v = ((q('#mkNumber') || {}).value || '').trim().toUpperCase().replace(/\s+/g, ''); return /^([A-Z]{2})?\d{3,5}[A-Z]?$/.test(v); };
  var making = function(){ return /^Making/.test((q('#status') || {}).textContent || ''); };
  var guide = {
    open_console: { for: 'Open the console with the owner key. Needed first, before anything else on this page: making a course, the demo, sending, deleting (how do I get in, sign in, where do I start, paste my key).', avail: gate,
      steps: [
        { text: 'Paste your owner key, or the whole link with it, into the box.', aim: '#ownerIn', done: { typed: '#ownerIn', min: 8 }, settle: 1500 },
        { text: 'Press Open the console.', aim: '#ownerGo', done: { click: '#ownerGo' } }
      ], end: 'This browser keeps the key from now on. When the console opens, the courses, the demo and Make a course are all on this page. Ask me again there.' },
    try_again: { for: 'Read the courses again after an error (try again).', avail: { exists: '#retryBtn' },
      steps: [{ text: 'Press Try again, beside the message.', aim: '#retryBtn', done: { click: '#retryBtn' } }], end: 'It is reading the courses again.' },
    other_key: { for: 'Use a different owner key.', avail: { exists: '#otherKeyBtn' },
      steps: [{ text: 'Press Use a different key, beside the message.', aim: '#otherKeyBtn', done: { click: '#otherKeyBtn' } }], end: 'Paste the other key in the box that opens.' },
    make_course: { for: 'Set a new center up from start to finish: make its course, then send the center its message with the link (how do I make a new course, create a course, add a center, give a center Lite, where do I start).', avail: console_,
      steps: [
        { text: 'Press Make a course, beside Courses at the top.', aim: '#makeBtn', done: { shown: '#makeRow' }, skip: { shown: '#makeRow' } },
        { text: 'Type the Cambridge center number, for example GB999.', aim: '#mkNumber', done: { typed: '#mkNumber', min: 3 }, settle: 1500, skip: validNumber },
        { text: 'Type the center\'s name, if Lite did not fill it in.', aim: '#mkName', done: { typed: '#mkName', min: 2 }, settle: 1500, skip: function(){ return !!((q('#mkName') || {}).value || '').trim(); } },
        { text: 'Press Make the course. Only a course with a real center number is made, and the center cannot change it afterward.', aim: '#makeGo', done: { click: '#makeGo' },
          /* only while the row is open and nothing is being made: the button is grey while the course is made too */
          abort: function(){ var b = q('#makeGo'), st = (q('#status') || {}).textContent || ''; return b && b.disabled && seen(q('#makeRow')) && !validNumber() && !/^(Making|Made)/.test(st) ? 'Make the course stays grey until the center number looks like a real one, such as GB999. Check the number.' : null; } },
        /* the new course's row comes in under Live courses once the store has made it; the walk waits for the row */
        { text: 'When the new course shows under Live courses, press Message to the center on its row. It copies a short message with the course admin\'s link in it.',
          aim: '#app .card.new [data-note]', done: { click: '#app .card.new [data-note]' }, skip: function(){ return !q('#app .card.new [data-note]') && !making(); },
          abort: function(){ return !q('#app .card.new [data-note]') && !making() ? 'The course was not made. The line at the foot of the page says why.' : null; } }
      ], end: function(){ return q('#app .card.new [data-note]') ? 'The message is copied: paste it to the center, or press Email it beside it. The center sets the course up from that link, on Course admin.' : 'Lite says on the page when the course is made. Then press Message to the center, on the course\'s row.'; } },
    send_card: { for: 'Send Lite to someone by email, from start to finish: the offer card with the demo, just the film, just the price, or the trainers\' card (show someone the demo, send the demo, send the offer).', avail: { exists: '#cardSend' },
      steps: [
        { text: 'Choose which card, in the first box under Send Lite to someone.', aim: '#cardKind', done: { any: [{ edited: '#cardKind' }, { focus: '#cardTo' }] } },
        { text: 'Type their email address.', aim: '#cardTo', done: { typed: '#cardTo', min: 5 }, settle: 1500 },
        { text: 'Press Send. It goes from the store to that address.', aim: '#cardSend', done: { click: '#cardSend' } }
      ], end: 'The line at the foot of the page says Sent, or why not.' },
    preview_card: { for: 'See the card before sending it (preview the email).', avail: { exists: '#cardPreview' },
      steps: [{ text: 'Press Preview, beside Send.', aim: '#cardPreview', done: { click: '#cardPreview' } }], end: 'It opens in a new tab.' },
    letter: { for: 'Change the letter on top of the card (the words of the email).', avail: { exists: '#demoNote' },
      steps: [
        { text: 'Click The letter on top, and the rest, under Send.', aim: '#sendcard details > summary', done: { open: '#sendcard details' }, skip: { open: '#sendcard details' } },
        { text: 'Change the words in the letter.', aim: '#demoNote', done: { typed: '#demoNote', min: 4 }, settle: true }
      ], end: 'It is kept in this browser, for that card. Put the standard letter back undoes it.' },
    copy_door: { for: 'Copy a link into the demo, as a tutor, a trainee, the assessor or a volunteer student.', avail: { exists: '#app .card.demo .door [data-copy]' },
      steps: [{ text: 'Press Copy the card, under the door you want, on the demo\'s card.', aim: '#app .card.demo .door [data-copy]', done: { click: '#app .card.demo [data-copy], #app .card.demo [data-door]' } }],
      end: 'The link is copied. It opens for as long as Links sent from here open for says.' },
    pass_days: { for: 'Choose how long the links sent from here stay open (a day, a week, never expires).', avail: { exists: '[data-passdays]' },
      steps: [{ text: 'Choose, in the box beside Links sent from here open for.', aim: '[data-passdays]', done: { edited: '[data-passdays]' } }],
      end: 'Every link copied or sent from now on opens for that long.' },
    present: { for: 'Start a Connect demo to present (a fresh empty course), or start it again.', avail: { exists: '#pdStart, #pdAgain' },
      steps: [{ text: function(){ return q('#pdAgain') ? 'Press Start again, under Connect demo. It asks first; the old one goes to the bin.' : 'Press Start a Connect demo, under Connect demo. Its course admin card opens in a new tab.'; },
        aim: '#pdStart, #pdAgain', done: { click: '#pdStart, #pdAgain' } }],
      end: 'The line at the foot of the page says when it is ready.' },
    center_message: { for: 'Send a center its link: copy the message for the center, with the course admin\'s link in it (message to the center, give a center their course, the tutor link for a center).', avail: { exists: '#app [data-note]' },
      steps: [{ text: 'Press Message to the center, on the course\'s row. It copies the message to paste anywhere.', aim: '#app [data-note]', done: { click: '#app [data-note]' } }],
      end: 'It is copied. Email it, beside it, writes it into an email instead.' },
    links_end: { for: 'Change when a course\'s links end, close the trainees\' links, or close or reopen the course for the tutors.', avail: { exists: '#app [data-access]' },
      steps: [moreStep('[data-access]'),
        { text: 'Press When its links end.', aim: '#app .more.on [data-access], #app [data-access]', done: { click: '[data-access]' } }],
      end: 'The box that opens says how the course stands. Each button in it acts at once, without asking: Close the trainees\' links now closes them straight away. Done closes the box.' },
    next_course: { for: 'Start the next course from this one (copy a course, clone it).', avail: { exists: '#app [data-clone]' },
      steps: [moreStep('[data-clone]'),
        { text: function(){ var b = q('#app .more.on [data-clone]'); return 'Press ' + (b ? (b.textContent || '').trim() : 'Start the next course from this') + '. It asks first, and says what carries over.'; }, aim: '#app .more.on [data-clone]', done: { click: '[data-clone]' } }],
      end: 'If you said yes, the new course is at the top of Live courses.' },
    clear_pin: { for: 'Clear a Course admin PIN that a center forgot.', avail: { exists: '#app [data-clearpin]' },
      steps: [moreStep('[data-clearpin]'),
        { text: 'Press Clear a forgotten Course admin PIN. It clears it at once, without asking. Whoever opens Course admin next chooses a new one.', aim: '#app .more.on [data-clearpin]', done: { click: '[data-clearpin]' } }],
      end: 'The line at the foot of the page says when it is cleared.' },
    delete_course: { for: 'Delete a course, or a demo (put it in the bin).', avail: { exists: '#app [data-delete]' },
      steps: function(){
        var del = { text: function(){ var b = q('#app .more.on [data-delete]') || h.firstSeen('#app [data-delete]'); return 'Press ' + (b ? (b.textContent || '').trim() : 'Delete') + '. It asks first, and you type the course\'s code to confirm. The course goes to the bin for 30 days, and its tutor and assessor links stop working.'; },
          aim: function(){ return q('#app .more.on [data-delete]') || h.firstSeen('#app [data-delete]'); }, done: { click: '[data-delete]' } };
        /* an old demo or an earlier course has its own Delete button on the row; a live course keeps it under the three dots */
        if (h.firstSeen('#app [data-delete]')) return [del];
        if (q('#app .card:not(.demo) .more [data-delete]')) return [moreStep('[data-delete]'), del];
        var e = q('#foldEarlier'); if (e && !e.open && q('#foldEarlier [data-delete]')) return [foldStep('foldEarlier', 'Earlier courses'), del];
        return [moreStep('[data-delete]'), del]; },
      end: 'Nothing is deleted until you type the code and confirm. From the bin it can be put back for 30 days.' },
    put_back: { for: 'Put a course back from the bin (undelete it).', avail: { exists: '#foldBin' },
      steps: [foldStep('foldBin', 'the bin'),
        { text: 'Press Put it back, on the course\'s row in the bin.', aim: '#foldBin [data-undelete]', done: { click: '[data-undelete]' } }],
      end: 'It is back, with its links working.' },
    gift: { for: 'Send a thank-you: a Connect CV link with someone\'s name on it.', avail: { exists: '#giftName' },
      steps: [
        { text: 'Type their name, under Say thank you with Connect CV.', aim: '#giftName', done: { typed: '#giftName', min: 2 }, settle: 1500 },
        { text: 'Press Copy the link. Or WhatsApp beside it; Email needs their address in the box beside their name, and sends the card.', aim: '#gCopy', done: { click: '#gCopy, #gWa, #gMail' } }
      ], end: 'The line under the card says what happened.' },
    settings: { for: 'Open the settings: the film link, the rates, and the keys for transcripts, web search, Drive and the paraphrase pass.', avail: { exists: '#foldSettings' },
      steps: [foldStep('foldSettings', 'Settings')], end: 'Settings are open. Each saves as it is typed, or with its own Save.' },
    rates: { for: 'Set the prices on the price card (the rates).', avail: { exists: '#foldSettings' },
      steps: [foldStep('foldSettings', 'Settings'),
        { text: 'Type the total for each package, beside The rates, in pounds.', aim: '#foldSettings [data-rate]', done: { typed: '#foldSettings [data-rate]', min: 1 }, settle: true }],
      end: 'Kept in this browser. Only the price card shows them.' },
    inbox: { for: 'Read what the people using Lite sent: sets offered and things said (the inbox).', avail: { exists: '#foldInbox' },
      steps: [foldStep('foldInbox', 'From the people using it')], end: 'It is open.' },
    earlier: { for: 'See the earlier courses and the old demos.', avail: { exists: '#foldEarlier' },
      steps: [foldStep('foldEarlier', 'Earlier courses')], end: 'They are listed. Their links still work.' },
    library: { for: 'Open the TP point library.', avail: { exists: '#libDoor' },
      steps: [{ text: 'Click TP point library, under Live courses.', aim: '#libDoor', done: { click: '#libDoor' } }], end: 'This is the TP point library. Help is there too.' }
  };
  var facts = [
    'This is the owner console, Lite\'s own screen for the person who runs it. It is for three jobs: making a course for a center and sending the center its message, showing Lite to someone through the demo, and looking after the courses (their links, the bin, the settings).',
    function(){ return gate() ? 'The console is closed now: the page shows only the box for the owner key. Nothing else can be done here until the key is pasted and Open the console is pressed. The courses, the demo and Make a course show after that.'
      : console_() ? 'The console is open. For a new center: press Make a course, type the center number, press Make the course, then press Message to the center on the new row. For someone who wants to see Lite: Send Lite to someone, on the demo\'s cards.' : ''; },
    'Not done on this page: trainees, tutors, dates and the timetable are set by the center itself, on its own Course admin, opened from the link in Message to the center. Marking and feedback are on the tutors\' pages. A live course is never used for trying things out: the demo is.',
    'Each live course\'s row has Tutor link and Assessor link, which copy that link, Volunteer link, which copies one student\'s own link, then Message to the center and Email it.',
    'The owner key is the private code that opens this console. It comes from running ownerKey in the store\'s Apps Script editor. This browser keeps it once it has been pasted. It is not for sharing: it opens every course.',
    'Live courses are real centers with real trainees. The demo is the one course every card points at.',
    'Each door on the demo\'s card copies, shows or sends one link: as a tutor, as a trainee, as the assessor, or as a volunteer student. WhatsApp and Email at the foot send all four with the film.',
    'Links sent or copied from here open for as long as Links sent from here open for says: a week unless it is changed. No date means the link never expires.',
    'Send Lite to someone sends the chosen card by email from the store. Preview shows it first.',
    'The letter on top of the card, the card\'s look and the copy to yourself are kept in this browser.',
    'Just the price needs all four rates, under Settings. Only the price card shows them.',
    'Make a course needs a real Cambridge center number. The center cannot change it afterward.',
    'Message to the center copies a short message with the course admin\'s link in it. Email it writes the same message into an email.',
    'The three dots on a live course\'s row hold: Start the next course from this, Clear a forgotten Course admin PIN, When its links end, and Delete this course. Delete is not there while a course has trainees and has not ended.',
    'The three dots on the demo\'s card hold Start a new course from this and Delete this demo. Delete asks first, and the course\'s code has to be typed to confirm.',
    'A deleted course sits in the bin for 30 days, with its links off, and can be put back. After that it goes for good. Put it back works at once.',
    'Empty the bin now asks you to type empty the bin. It then removes every course in the bin for good, one at a time, about six seconds each. Keep the page open until it says the bin is empty.',
    'The trainees\' links end when the course ends on its timetable. When its links end keeps them open to a later day, or closes them now.',
    'The buttons in the When its links end box act at once, without asking: Close the trainees\' links now, and Close the course for the tutors too.',
    'Clear a forgotten Course admin PIN clears it at once. The next person on Course admin chooses a new PIN.',
    'If it says the key was not recognized, paste it again, all of it. The key comes from running ownerKey in the store\'s Apps Script editor.',
    'A Connect demo is a fresh empty course to present. Start again makes a fresh copy, and the old one goes to the bin.',
    'The transcription, web search and paraphrase keys live in the store, never in a page. Saving one empty switches that feature off.',
    'Help never presses anything here. Every button that sends, makes, closes or deletes is the owner\'s own press, and most ask first. Clear a forgotten Course admin PIN, Put it back and the buttons in When its links end do not ask.'
  ];
  var tips = [
    { id: 'ow-days', when: { exists: '[data-passdays]' }, text: 'Links sent from here open for a week unless you choose otherwise, beside the demo\'s WhatsApp and Email.' },
    { id: 'ow-preview', after: 'send_card', text: 'Preview, beside Send, shows exactly what they will get.' },
    { id: 'ow-more', when: { exists: '.moretog' }, text: 'The three dots on a course\'s row hold its less common actions, such as When its links end.' },
    { id: 'ow-raw', when: { exists: '#toggleUrls' }, text: 'Show the raw links, under Settings, finds which course a key belongs to.' },
    { id: 'ow-bin', when: { exists: '#foldBin' }, text: 'A course in the bin can be put back for 30 days.' }
  ];
  /* At the key box, Help answers only from what is true there (what the page is, that it is closed, what is not done
     here, and the two facts about the key): the rest describes buttons that are not on the screen until the console opens. */
  var atGate = function(f, i){ return i < 3 || (typeof f === 'string' && /^(The owner key is|If it says the key was not recognized)/.test(f)); };
  facts = facts.map(function(f, i){ return atGate(f, i) ? f : function(){ return gate() ? '' : (typeof f === 'function' ? f() : f); }; });
  var owner = {
    about: 'the owner console of Connect Lite, the owner\'s own screen: the demo course and its doors, sending Lite to someone, the live courses with their links and the message to the center, making a course, and the earlier courses, inbox, settings and bin folded below',
    guide: guide, facts: facts, tips: tips,
    screen: { key_needed: gate, console_open: console_, live_courses: { count: '#app section.sec .row-course' },
      demo_card: { exists: '#app .card.demo' }, in_the_bin: function(){ var d = q('#foldBin .dot'); return d ? +(d.textContent || 0) || 0 : 0; },
      menu_open: menuOpen, make_row_open: { shown: '#makeRow' }, settings_open: { open: '#foldSettings' } },
    names: function(){ var r = (q('#roleLabel') || {}).textContent || ''; return [r.split('·').slice(1).join(' '), (q('#giftName') || {}).value || '']; }
  };
  /* The console is the owner's whatever course link this browser also holds, so every reader gets the owner's guide. */
  return { tutor: owner, all: owner };
});
