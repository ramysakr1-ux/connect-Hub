/* Help on the Volunteer register (25_volunteer_register.html), 30 Nov 2026.
 * One row per volunteer student, with a small square for each class day taken from the timetable. A tutor taps a square
 * to mark who was in the room, adds students (typed, pasted or from a file), sends each their own link by email, sets
 * their level and earlier hours, and opens their certificate. The assessor reads the register. Trainees never open it.
 * Every label below is the page's own. */
HubHelpGuides.add('25_volunteer_register', function(h){
  var q = h.q, qa = h.qa;
  var has = function(sel){ return function(){ return !!h.firstSeen(sel); }; };
  var txt = function(sel){ var e = q(sel); return e ? (e.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
  var panelOpen = function(){ return !!h.firstSeen('.panel .mName'); };
  var tabNow = function(){ return txt('.lvtabs button[aria-selected="true"]'); };
  var isMail = function(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim()); };
  /* the email box on the same row as the first Send the invitation button */
  var inviteRowBox = function(){ var b = h.firstSeen('[data-invite]'); return b ? q('[data-email="' + b.getAttribute('data-invite') + '"]') : null; };
  var square = function(){ return h.firstSeen('.seg.vr9-today[data-i]') || h.firstSeen('.seg[data-i]'); };
  var names = function(){
    var out = [];
    qa('.who .nm').forEach(function(e){ out.push((e.firstChild && e.firstChild.textContent) || ''); });
    try { var r = JSON.parse(localStorage.getItem('connect_volunteers_v1') || '{}') || {}; (r.students || []).forEach(function(s){ out.push((s && s.name) || ''); }); } catch (e) {}
    try { var st = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}; String(st.tutorNames || '').split(/[,;\n]/).forEach(function(n){ out.push(n); }); if (st.volunteerContact) out.push(st.volunteerContact.name || ''); } catch (e) {}
    return out.filter(Boolean);
  };
  var openPanel = { text: 'Press Add students, at the top.', aim: '#addOpen', done: { shown: '.panel .mName' }, skip: panelOpen };
  var levelTab = { for: 'Show the students of another class or level (the level tabs, the other class).', avail: { count: '.lvtabs button', min: 2 }, steps: [
    { text: 'Press the other level\'s tab, above the list.', aim: '.lvtabs button[aria-selected="false"]', snap: tabNow, ok: function(s){ return tabNow() !== s; } }
  ], end: 'That class is showing. This browser remembers the tab.' };

  var tutorGuide = {
    mark: { for: 'Take the register: mark who was in the room on a class day (how do I take attendance, mark who came, who is here today, tick someone present, came for part of it).', avail: has('.seg[data-i]'), steps: [
      { text: function(){ var ring = h.firstSeen('.seg.vr9-today[data-i]') ? ' Today\'s square has a ring.' : ''; return (h.phone() ? 'Tap the student\'s square for the day, under their name.' : 'Click the student\'s square for the day, in their row.') + ring; },
        aim: square, done: { click: '.seg[data-i]' } }
    ], end: 'One tap marks In the room. A second tap makes it Came for part of it, and a third clears it. It saves by itself.' },
    add_students: { for: 'Add volunteer students to the register and send them their invitations (add a student, a new volunteer, set up the register for a new class, where do I start).', steps: [
      openPanel,
      { text: 'Type the student\'s name in the first Name box.', aim: '.panel .mName', done: { typed: '.panel .mName', min: 2 }, settle: true },
      { text: { desktop: 'Type their email in the box beside it. With no email, say next.', phone: 'Type their email in the box under it. With no email, say next.' }, aim: '.panel .mEmail', done: { typed: '.panel .mEmail', min: 5 }, settle: true },
      { text: 'Press Add and send the invitations, under the boxes. Each student with an email gets their own link by email.', aim: '#addSendAll', done: { click: '#addSendAll' } }
    ], end: function(){ var s = txt('.panel .sentnote') || txt('.bar .status'); return s ? 'Done. The line in the panel says how many were sent the invitation, and names anyone it did not reach.' : 'The line at the top says what happened.'; } },
    add_from_file: { for: 'Add students from an Excel or CSV file (import a list, a spreadsheet of names).', steps: [
      openPanel,
      { text: 'Press Choose an Excel or CSV file, at the top of the panel, and pick the file.', aim: '.panel .filebtn', done: { any: [{ click: '.panel .filebtn' }, { click: '#addFile' }] } }
    ], end: 'The people in the file fill the boxes. Check them, then press Add and send the invitations. Nobody is added before that.' },
    more_rows: { for: 'Add another row of boxes for one more student.', avail: panelOpen, steps: [
      { text: 'Press Add another row, under the boxes.', aim: '#moreRows', done: { click: '#moreRows' } }
    ], end: 'A new empty row is there.' },
    send_invite: { for: 'Send one student their invitation, or send it again (their link by email).', avail: has('[data-invite]'), steps: [
      { text: 'Type their email in the box under their name.', aim: inviteRowBox, done: { edited: 'input[data-email]' }, skip: function(){ var b = inviteRowBox(); return !!b && isMail(b.value); } },
      { text: function(){ var b = h.firstSeen('[data-invite]'); return 'Press ' + (b ? (b.textContent || '').trim() : 'Send the invitation') + ', beside the email. The email goes from Lite in the center\'s name.'; }, aim: '[data-invite]', done: { click: '[data-invite]' } }
    ], end: 'The line beside the button says when the invitation was sent.' },
    send_all: { for: 'Send the invitations to everyone who has an email and has not been sent one yet (send them all).', avail: has('#sendAllNow'), steps: [
      { text: function(){ return 'Press ' + txt('#sendAllNow') + ', at the top. A box asks first.'; }, aim: '#sendAllNow', done: { click: '#sendAllNow' } }
    ], end: 'Press OK in the box to send them. The line at the top says how many went.' },
    copy_link: { for: 'Copy a student\'s own link, to send it some other way (WhatsApp, a message).', avail: has('[data-copy]'), steps: [
      { text: { desktop: 'Press Copy their link, at the right of their row.', phone: 'Press Copy their link, under their day squares.' }, aim: '[data-copy]', done: { click: '[data-copy]' } }
    ], end: 'The button says Copied. Paste the link wherever you like. If it cannot copy, a box shows the link to copy by hand.' },
    set_level: { for: 'Set or change a student\'s level (move them up a level, put them in a class).', avail: has('select[data-lvl]'), steps: [
      { text: 'Choose the level in the box beside their name.', aim: 'select[data-lvl]', done: { edited: 'select[data-lvl]' } }
    ], end: 'If they had a level already, a box asks first. Their hours at the new level start today, and the hours at the old one stay on their record.' },
    earlier_hours: { for: 'Add the hours a student already had at this level at the center, from an earlier course (carried hours).', avail: has('input[data-carried]'), steps: [
      { text: 'Type the hours in the small box marked h at this level before, beside their level.', aim: 'input[data-carried]', done: { typed: 'input[data-carried]', min: 1 }, settle: true },
      { text: 'Click anywhere else on the page, such as the title, Volunteer register. A box asks where those hours were, so the certificate can say. Type the course or class and press OK.', aim: '#app h1',
        done: { any: [{ text: '.bar .status', has: 'carried in' }, { text: '.bar .status', has: 'Earlier hours cleared' }, { not: { focus: 'input[data-carried]' } }] } }
    ], end: 'The hours are saved on their row, with who entered them and where they were.' },
    access: { for: 'Keep a student\'s page open, or switch it off (paused, resting, access, Automatic).', avail: has('select[data-acc]'), steps: [
      { text: { desktop: 'Choose Automatic, Keep open or Off, in the box at the right of their row.', phone: 'Choose Automatic, Keep open or Off, in the box under their hours.' }, aim: 'select[data-acc]', done: { edited: 'select[data-acc]' } }
    ], end: 'It is saved. The word beside the box says what their page does now.' },
    order: { for: 'Change the order of the list: by attendance, or by who has joined.', avail: has('.ordbar button'), steps: [
      { text: function(){ return 'Press ' + txt('.ordbar button[aria-pressed="false"]') + ', above the list. The dark button is the order you are in.'; }, aim: '.ordbar button[aria-pressed="false"]', snap: function(){ return txt('.ordbar button[aria-pressed="true"]'); }, ok: function(s){ return txt('.ordbar button[aria-pressed="true"]') !== s; } }
    ], end: 'The list is in the other order for this visit.' },
    level_tab: levelTab,
    remove: { for: 'Take a student off the register (delete a volunteer).', avail: has('[data-rm]'), steps: [
      { text: { desktop: 'Press Remove, at the right of their row. A box asks first, and their attendance goes with them.', phone: 'Press Remove, under their day squares. A box asks first, and their attendance goes with them.' }, aim: '[data-rm]', done: { click: '[data-rm]' } }
    ], end: 'Press OK in the box only if they should go. Cancel keeps them.' },
    center_link: { for: 'Copy the link for the center (the register for reception, the center\'s page).', avail: has('#centerCopy'), steps: [
      { text: 'Press Copy the center\'s link, at the top.', aim: '#centerCopy', done: { click: '#centerCopy' } }
    ], end: 'The button says Copied. Send it to the center.' },
    new_center_link: { for: 'Make a new link for the center, so the old one stops working.', avail: has('#centerNew'), steps: [
      { text: 'Press Make a new link, at the top. A box asks first: the link the center has now stops working.', aim: '#centerNew', done: { click: '#centerNew' } }
    ], end: 'Press OK in the box to make it, then copy the new link and send it to the center.' },
    certificate: { for: 'Open a student\'s certificate, to print it or save it as a PDF.', avail: has('.acts a[href^="27_volunteer_certificate"]'), steps: [
      { text: { desktop: 'Press Certificate, at the right of their row.', phone: 'Press Certificate, under their day squares.' }, aim: '.acts a[href^="27_volunteer_certificate"]', done: { click: '.acts a[href^="27_volunteer_certificate"]' } }
    ], end: 'Their certificate opens. Help is on that page too.' },
    back: { for: 'Leave the register for the tutor dashboard (go back).', avail: has('#back'), steps: [
      { text: 'Press Back, at the top left.', aim: '#back', done: { click: '#back' } }
    ], end: 'The dashboard opens. Help is on that page too.' }
  };
  var nobody = function(){ return /Nobody on the register yet/.test(txt('#app')); };
  var noDays = function(){ return /no teaching days yet/.test(txt('#app')); };
  var tutorFacts = [
    'This page is the register of the volunteer students, the people the trainees teach. The order of the work: add the students, send each one their invitation, then on every class day tap a square for each person in the room. Their certificates open from here too.',
    function(){ return noDays() ? 'The register is empty because the timetable has no teaching days yet. Build the timetable first, on the timetable page. Then the days appear here.'
      : nobody() ? 'Nobody is on the register yet. The first thing to do is press Add students, at the top.'
      : h.firstSeen('#sendAllNow') ? 'Some students have an email and no invitation yet. The next thing to do is press ' + txt('#sendAllNow') + ', at the top. After that, on a class day, tap a square for each person in the room.'
      : 'The students are on the register. On a class day, the thing to do is tap today\'s square for each person in the room. There is no save or submit button: every tap saves by itself.'; },
    'Class days cannot be added or changed on this page. They are set on the timetable. The trainees are not on this register: their attendance is in the CELTA 5. Who signs the certificates is set on Course admin.',
    'The register has one row for each volunteer student and one square for each of their class days. The days come from the timetable: the TP days, and days with a slot in the Teaching practice room.',
    'One tap on a square marks In the room. A second tap makes it Came for part of it, and a third clears it. Nothing is ever marked by itself.',
    'In the room counts the whole day\'s hours. Came for part of it counts half of them. The line under the list says how many lessons a student must come to for In the room.',
    'Dark green is in the room, yellow is part of it, red is a day that has passed with no mark, and light grey is still to come. An empty outlined square is a day before they joined, or a class for another level.',
    'Everything saves by itself. The line beside the buttons at the top says what was saved.',
    'Each student has their own link. They agree to the center\'s joining note the first time they open it, and their row then says Agreed to the joining note.',
    'Send the invitation emails a student their own link, from Lite in the center\'s name. Replies go to the center\'s volunteer contact, never to a tutor.',
    'Send the invitations to, at the top, sends everyone who has an email and no invitation yet, in one go.',
    'Add students opens the boxes. Type each person, paste a whole list into a Name box, or choose an Excel or CSV file. Nobody is added until Add and send the invitations is pressed.',
    'A student added while a level\'s tab is showing joins that level, unless the list gives one.',
    'Changing a level asks first. The hours at the new level start that day, and the hours at the old level stay on their record.',
    'The small box h at this level before holds the hours a student already had at this level at the center. They count toward the certificate.',
    'Automatic pauses a student\'s page after 4 class days missed in a row, and switches it off if they never came in 5 class days. Paused rests their materials until they come back. Off shows them a resting page. Keep open overrides both.',
    'From the first class day the list is in order of attendance: Coming, then Paused, then Off. Before it, it shows Joined and Not joined yet. The button above the list switches between the two.',
    'Next class, under the list, when it is there, counts who said yes, who said no and who has not replied, from the Yes and No on the students\' own pages.',
    'A row that says No link yet has no link, invitation or certificate yet. The link comes once the course has finished loading from the store. Reload the page in a moment.',
    'Typing an email in the box under a name saves it by itself, and the line at the top says Email saved. Nothing is sent until Send the invitation is pressed.',
    'Invitation sent, under the email, says the day it went. Asked for no emails means the student stopped the class emails on their own page.',
    'Self-study, near the foot, counts how many students started each day\'s Self-study, checked it and played the vocab game, counted from 22 November.',
    'Certificate, on a row, opens that student\'s certificate to print or save as a PDF. Remove takes the student off with their attendance, after asking.',
    'Copy the center\'s link, when it is there, gives the center a page with this register only. There the center can add a student and move one to another level, and it stops working when the course ends.',
    'Trainees never see the register. The assessor can read it, and cannot change it.'
  ];
  var tutorTips = [
    { id: 'vr-paste', after: 'add_students', text: 'Paste a whole list, names one a line, into the first Name box, and every row fills at once.' },
    { id: 'vr-ring', after: 'mark', text: 'On a class day, today\'s squares have a ring, and the count above the list says how many are in the room today.' },
    { id: 'vr-tap', when: { shown: '.seg[data-i]' }, text: 'Tap a square again to change In the room to part of it, or to clear it.' },
    { id: 'vr-all', when: { shown: '#sendAllNow' }, text: 'Send the invitations to, at the top, sends everyone with an email in one go.' },
    { id: 'vr-hover', when: { wide: true }, text: 'Hold the pointer over a square to see its date and what the mark means.' }
  ];

  var assessorFacts = [
    'This page shows the assessor who came to teaching practice as a volunteer student, day by day, and the hours each one has. Each row is a student, and each square is one class day.',
    'For the assessor there is nothing to do on this page but read it, and there is no next step. Back to the assessor pack, at the top left, goes back when you have read it.',
    'The assessor cannot mark, add or remove anyone here, and there is nothing to sign or send. The trainees are not on this register: their attendance is in the CELTA 5, in each trainee\'s portfolio in the assessor\'s pack.',
    'The register has one row for each volunteer student and one square for each of their class days, taken from the timetable.',
    'Dark green is in the room, yellow is part of it, red is a day that has passed with no mark, and light grey is still to come. An empty outlined square is a day before they joined, or a class for another level.',
    'In the room counts the whole day\'s hours. Part of a day counts half. The line under the list says how many lessons count as being in the room.',
    'The hours beside each row are the hours they were credited. The days so far count only days that have passed, or that have a mark.',
    'The tutors mark the register. Nothing is ever marked by itself.',
    'Agreed to the joining note means the student agreed to the center\'s note when they first opened their own link.',
    'Next class, under the list, when it is there, counts who said they are coming.',
    'This is a read-only view. The tutors keep the register.',
    'Back to the assessor pack, at the top left, goes back to the pack.'
  ];
  return {
    tutor: {
      about: 'the Volunteer register, where a tutor keeps the volunteer students: one row each with a square for every class day, marked In the room or part of it, their level and hours, their invitations and links, and their certificates',
      guide: tutorGuide, facts: tutorFacts, tips: tutorTips, names: names,
      screen: {
        students_showing: { count: '.reg .who' }, level_tabs: { count: '.lvtabs button' }, add_boxes_open: panelOpen,
        not_yet_agreed: function(){ return qa('.agreed.no').length; }, invitations_to_send: has('#sendAllNow'),
        order: function(){ var o = txt('.ordbar button[aria-pressed="true"]'); return /attendance/i.test(o) ? 'by attendance' : o ? 'by who has joined' : ''; },
        paused: { count: '.acc-s.paused' }, off: { count: '.acc-s.off' }, center_link_ready: has('#centerCopy'),
        no_teaching_days: function(){ return /no teaching days yet/.test(txt('#app')); }, nobody_yet: function(){ return /Nobody on the register yet/.test(txt('#app')); }
      }
    },
    assessor: {
      about: 'the Volunteer register, read-only for the assessor: one row per volunteer student with a square for every class day, showing who was in the room and the hours credited',
      guide: { level_tab: levelTab,
        back: { for: 'Go back to the assessor\'s pack.', avail: has('#hubAkBack'), steps: [
          { text: 'Press Back to the assessor pack, at the top left.', aim: '#hubAkBack', done: { click: '#hubAkBack' } }
        ], end: 'The assessor\'s pack opens. Help is on that page too.' } },
      facts: assessorFacts,
      tips: [
        { id: 'vra-hover', when: { wide: true }, text: 'Hold the pointer over a square to see its date and what the mark means.' },
        { id: 'vra-print', text: 'Control and P, or Command and P on a Mac, prints the register.' }
      ],
      names: names,
      screen: { students_showing: { count: '.reg .who' }, level_tabs: { count: '.lvtabs button' } }
    }
  };
});
