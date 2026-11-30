/* Help on The last page (32_last_page.html), 30 Nov 2026. One file, two sides. A trainee's link, from the course's last
 * day, draws their own page: the class photo, framed, their last lesson, how far they came, the numbers, their
 * notebook, what people said about them, Tell us about the course while the course feedback is open, Yours to keep
 * (Download your course card, Print it, Your feedback record, Your notebook) and the present (Open Connect CV, Email it
 * to me, Share). Before the last day it says Not yet. A tutor's link with no trainee draws the tutors' side: the class
 * photo, and for each trainee the warm phrases to tick (three at most) or a line of their own, then Save the last
 * pages. A tutor's link with ?trainee=<id> shows that trainee's page as they will see it. The assessor sees a trainee's
 * page only from the pack, read only. No grade, nothing about passing. */
HubHelpGuides.add('32_last_page', function(h){
  var q = h.q, qa = h.qa;
  var top = '.hero .top a';
  var notYet = function(){ var t = q('#app h1'); return !!(t && /^Not yet/.test((t.textContent || '').trim())); };
  var traineePage = function(){ return !!q('#dl'); };
  var tutorSide = function(){ return !!q('#save') && !!q('#drop'); };
  var said = function(id){ var e = q(id); var t = e ? (e.textContent || '').trim() : ''; return !!t && !/^(Saving|Sending)/.test(t); };
  var ticks = function(){ return qa('.who input[type=checkbox]:checked').length; };
  var back = { for: 'Leave this page and go back (home, return, exit).', avail: { any: [{ shown: top }, { shown: '[data-back]' }, { shown: '#hubAkBack' }] }, steps: [
    { text: function(){ if (h.firstSeen('#hubAkBack')) return 'Press Back to the assessor pack, the green button at the top left.'; var a = h.firstSeen(top + ', [data-back]'); return 'Press ' + (a ? (a.textContent || '').trim() : 'the link') + ', at the top left.'; },
      aim: '#hubAkBack, ' + top + ', [data-back]', done: { click: '#hubAkBack, ' + top + ', [data-back]' } }
  ], end: 'Help is on the next page too.' };

  /* ---- a trainee's page (also what a tutor sees with ?trainee=) ---------------------------------------------- */
  var pageGuide = {
    card: { for: 'Download the course card, a picture to frame or share (how do I save my card, keep the picture, the image).', avail: { exists: '#dl' }, steps: [
      { text: 'Press Download your course card, under Yours to keep.', aim: '#dl', done: { click: '#dl' } }
    ], end: function(){ return (window.hubDemoLocked && window.hubDemoLocked()) ? 'This is a demo course, so downloading is turned off.' : 'The card is saved as a picture in the downloads folder.'; } },
    print_card: { for: 'Print the course card, or save it as a PDF (frame it).', avail: { exists: '#pr' }, steps: [
      { text: 'Press Print it, under Yours to keep.', aim: '#pr', done: { click: '#pr' } }
    ], end: function(){ return (window.hubDemoLocked && window.hubDemoLocked()) ? 'This is a demo course, so printing is turned off.' : 'One A4 page prints: the class photo, the name and the course. Choose Save as PDF as the printer to keep a file.'; } },
    feedback_record: { for: 'Open the feedback record (all the TP feedback, the returned feedback).', avail: { exists: '.keep a[href^="4_feedback_returned"]' }, steps: [
      { text: 'Press Your feedback record, under Yours to keep.', aim: '.keep a[href^="4_feedback_returned"]', done: { click: '.keep a[href^="4_feedback_returned"]' } }
    ], end: 'The feedback record opens. Help is on that page too.' },
    notebook_page: { for: 'Open your notebook, to read your own notes.', avail: { exists: 'a[href^="37_notebook"]' }, steps: [
      { text: 'Press Your notebook, under Yours to keep.', aim: '.keep a[href^="37_notebook"], a[href^="37_notebook"]', done: { click: 'a[href^="37_notebook"]' } }
    ], end: 'The notebook opens. Help is on that page too.' },
    notebook_download: { for: 'Download the whole notebook as a page to keep (save my notes).', avail: { exists: '#nbDl' }, steps: [
      { text: 'Press Download your notebook, under In your own words.', aim: '#nbDl', done: { click: '#nbDl' } }
    ], end: function(){ return (window.hubDemoLocked && window.hubDemoLocked()) ? 'This is a demo course, so downloading is turned off.' : 'Your notebook is saved as a page, by day, in the downloads folder.'; } },
    course_feedback: { for: 'Give feedback on the course (the end-of-course questions).', avail: { exists: '.keep a[href^="33_course_feedback"]' }, steps: [
      { text: 'Press Give your feedback, under Tell us about the course.', aim: '.keep a[href^="33_course_feedback"]', done: { click: '.keep a[href^="33_course_feedback"]' } }
    ], end: 'The course feedback opens. Help is on that page too.' },
    open_cv: { for: 'Open Connect CV, the present: a teaching CV and cover letter (resume).', avail: { exists: '#present .go' }, steps: [
      { text: 'Press Open Connect CV, in the gold card near the bottom. It opens in a new tab.', aim: '#present .go', done: { click: '#present .go' } }
    ], end: 'Connect CV is in a new tab. Its link stays open after the course.' },
    email_present: { for: 'Email the present to myself (send me the card and the CV link).', avail: { exists: '#pMail' }, steps: [
      { text: 'Type your email in the box beside Email it to me.', aim: '#pAddr', done: { typed: '#pAddr', min: 6 }, settle: 2000, skip: { not: { exists: '#pAddr' } } },
      { text: 'Press Email it to me, in the gold card.', aim: '#pMail', done: { any: [{ text: '#pMail', has: 'Sent' }, { text: '#pSay', has: 'first' }, { text: '#pMail', has: 'Email it to me' }] },
        snap: function(){ return Date.now(); }, ok: function(s){ var b = q('#pMail'), t = b ? b.textContent || '' : ''; return /^Sent/.test(t) || (Date.now() - s > 400 && !/Sending/.test(t) && said('#pSay') && !/^Yours to keep/.test((q('#pSay') || {}).textContent || '')); } }
    ], end: function(){ var t = (q('#pMail') || {}).textContent || ''; return /^Sent/.test(t) ? t + '. The card and the link are in that inbox.' : 'It was not sent. The line under the buttons says why.'; } },
    share_present: { for: 'Share the Connect CV link (copy the link, send it to a friend).', avail: { exists: '#pShare' }, steps: [
      { text: 'Press Share, in the gold card.', aim: '#pShare', done: { click: '#pShare' } }
    ], end: function(){ return /copied/.test((q('#pShare') || {}).textContent || '') ? 'The link is copied, ready to paste.' : 'Where the device has a share menu, it opens. Otherwise the link is copied, and the button says Link copied.'; } }
  };
  var pageFacts = [
    'There is no grade on this page and nothing about passing. The grade is Cambridge\'s and the center\'s.',
    'The class photo is the one a tutor put up. It is on the course card too.',
    'How far you came sets the first starred point to work on, from the first TP, beside the first strength from the last TP.',
    'What people said about you is up to three short warm phrases, each from someone who wrote about the lessons: a tutor, or a classmate who watched. The tutors choose them; until they do, the page shows the best phrase from each writer.',
    'Yours to keep: Download your course card saves a picture, Print it prints one A4 page, and Your feedback record opens every TP\'s feedback.',
    'The course card has the class photo, the name, the course and the first of the warm phrases.',
    'The present is Connect CV: a teaching CV and cover letter from the course record. Its link stays open after the course.',
    'Email it to me sends the card and the CV link to the email address the center has, or to one typed in the box beside it. Share opens the device\'s share menu, or copies the link where there is none.',
    'This page keeps working after the course: the link stays the same.',
    'On a demo course, downloading and printing are turned off.'
  ];
  var tFacts = [
    function(){ return notYet() ? 'The last page is not open yet. It opens on the last day of the course, and the page says the date. There is nothing to do here until then.' : 'This is your last page. It is yours to keep.'; },
    function(){ return notYet() ? 'On the last day this page shows the class photo, your last lesson, how far you came, and things to keep: a course card to download or print, your feedback record and your notebook.'
      : 'What to do here: read down the page, then keep what you want under Yours to keep. Download your course card saves a picture, Print it prints it, and the gold card near the bottom is your present.'; },
    'There is nothing to write, submit or hand in on this page.',
    'Your CELTA certificate is not on this page. It comes from Cambridge, through your center, after the course.',
    'Your notebook is your own. Only you see it here: In your own words shows your first note and your latest, and Download your notebook saves them all.',
    'Tell us about the course shows here while the course feedback is open and you have not sent it.',
    'Your course, at the top left, goes back to your home.'
  ].concat(pageFacts);
  var tTips = [
    { id: 'lp-t-card', when: { exists: '#dl' }, text: 'Download your course card gives a picture the right shape to share on a phone.' },
    { id: 'lp-t-mail', when: { exists: '#pMail' }, text: 'Email it to me keeps the present safe in your inbox, whatever happens to this page.' },
    { id: 'lp-t-nb', when: { exists: '#nbDl' }, text: 'Download your notebook saves every note, by day, as a page you can open anywhere.' },
    { id: 'lp-t-wait', when: notYet, text: 'Your home offers this page on the last day. Nothing needs doing before then.' }
  ];

  /* ---- the tutors' side ------------------------------------------------------------------------------------- */
  var staffGuide = {
    prepare: { for: 'Get the last pages ready from start to finish (how do I set this up, what do I do here, where do I start: the class photo, the warm words for each trainee, then save).', avail: tutorSide, steps: [
      { text: 'Press the photo box, under The class photo, and choose one picture of everyone.', aim: '#drop', done: { click: '#drop' }, skip: { exists: '#drop img' } },
      { text: 'Under a trainee\'s name, tick the phrases you want on their page. Three at most for each trainee.', aim: '.who input[type=checkbox]:not(:checked)', snap: ticks, ok: function(s){ return ticks() !== s; },
        skip: { not: { exists: '.who input[type=checkbox]:not(:checked)' } } },
      { text: 'Go down the list the same way for each trainee. Then press Save the last pages, at the bottom. Every trainee\'s last page then shows the photo and the words ticked.', aim: '#save',
        done: { all: [{ click: '#save' }, function(){ return /^(Saved|Not saved)/.test(((q('#status') || {}).textContent || '').trim()); }] } }
    ], end: function(){ return /^Saved/.test((q('#status') || {}).textContent || '') ? 'Saved. Each trainee finds their page on the last day of the course. See their page, beside a name, previews it.' : 'It is not saved. The line beside the button says why.'; } },
    photo: { for: 'Put up the class photo, or change it (upload the group picture, a Zoom screenshot).', avail: { exists: '#drop' }, steps: [
      { text: 'Press the photo box, under The class photo, and choose the picture.', aim: '#drop', done: { click: '#drop' } }
    ], end: 'Once it shows, press Save the last pages, at the bottom, to put it on every trainee\'s page.' },
    pick_words: { for: 'Choose the warm words for a trainee\'s page (tick a phrase, what people said).', avail: { exists: '.who input[type=checkbox]' }, steps: [
      { text: 'Tick a phrase under the trainee\'s name. Three at most for each trainee.', aim: '.who input[type=checkbox]:not(:checked)', snap: ticks, ok: function(s){ return ticks() !== s; } }
    ], end: 'Ticked. Press Save the last pages, at the bottom, to put it on their page.' },
    own_line: { for: 'Add a line of your own for a trainee (a quote from anyone, a peer or a volunteer).', avail: { exists: '.who [data-add=text]' }, steps: [
      { text: 'Click Add a line from anyone, under the trainee\'s phrases.', aim: '.who [data-add=text]', done: { focus: '.who [data-add=text]' }, skip: { focus: '.who [data-add=text]' } },
      { text: 'Write the line.', aim: function(){ var a = h.active(); return a && a.matches && a.matches('[data-add=text]') ? a : q('.who [data-add=text]'); }, done: { typed: '.who [data-add=text]', min: 6 }, settle: true },
      { text: 'Write who said it in the box beside it, and where in the next one.', aim: function(){ var a = h.active(); var w = a && a.closest ? a.closest('.who') : null; return q('[data-add=by]', w || document); }, done: { typed: '.who [data-add=by]', min: 2 }, settle: true }
    ], end: 'Press Save the last pages, at the bottom, to put it on their page.' },
    save: { for: 'Save the last pages (put the photo and the words on every trainee\'s page, publish them).', avail: { exists: '#save' }, steps: [
      { text: 'Press Save the last pages, at the bottom. Every trainee\'s last page then shows the photo and the words ticked.', aim: '#save', done: { all: [{ click: '#save' }, function(){ return /^(Saved|Not saved)/.test(((q('#status') || {}).textContent || '').trim()); }] } }
    ], end: function(){ return /^Saved/.test((q('#status') || {}).textContent || '') ? 'Saved. Every trainee\'s last page has it now.' : 'It is not saved. The line beside the button says why.'; } },
    see_page: { for: 'See a trainee\'s last page as they will see it (preview).', avail: { exists: '.who h3 a' }, steps: [
      { text: 'Press See their page, beside the trainee\'s name.', aim: '.who h3 a', done: { click: '.who h3 a' } }
    ], end: 'Their page opens. Back to the tutors\' side, at the top left, comes back here.' },
    back: back
  };
  var staffFacts = [
    'What to do here, in order: put up the class photo, tick up to three warm phrases for each trainee, then press Save the last pages, at the bottom. That is the whole job.',
    'The last pages are not sent or released. Once saved, each trainee\'s page opens by itself on the last day of the course, from their home.',
    'The last page is what each trainee finds on the last day: the class photo, framed, how far they came, and a few warm words. No grade, nothing about passing.',
    'The trainees see their page from the last day of the course. Before that it says Not yet.',
    'The class photo is one picture of everyone, a Zoom screenshot or a photo from the room. It goes on every trainee\'s page and on their course card.',
    'A new photo is not saved until Save the last pages is pressed.',
    'Under each trainee are the warm phrases found in what was written about them: TP feedback, the marked assignments and the classmates\' observation sheets, each under the name of whoever wrote it.',
    'Tick up to three phrases for each trainee. A fourth is refused until one is unticked.',
    'Until a tutor saves, each trainee\'s page shows the best phrase from each writer, three at most.',
    'A line of your own goes in Add a line from anyone, with who said it and where. Without a name it is signed Your tutor.',
    'Nothing reaches the trainees until Save the last pages is pressed.',
    'See their page shows that trainee\'s last page as they will see it. Their course card is downloaded or printed from there.',
    'A trainee with nothing warm in their records gets no What people said section, unless a line is added.',
    'Tutors\' home, at the top left, goes to the tutor dashboard.'
  ];
  var staffTips = [
    { id: 'lp-tu-zoom', when: { exists: '#drop' }, text: 'A Zoom screenshot on the last afternoon works as the class photo. An upright phone photo gets a narrower frame.' },
    { id: 'lp-tu-save', after: 'pick_words', text: 'Ticks and photos wait for Save the last pages, at the bottom.' },
    { id: 'lp-tu-see', when: { exists: '.who h3 a' }, text: 'See their page, beside each name, previews it exactly as the trainee will see it.' },
    { id: 'lp-tu-card', text: 'Of the phrases ticked for a trainee, the one highest in their list is the line on the course card they download.' }
  ];
  var viewFacts = [
    'This is one trainee\'s last page, as they will see it. Back to the tutors\' side, at the top left, goes back to the list.',
    'Their notebook is private, so it is not on this view.'
  ].concat(pageFacts);
  var traineeBlock = {
    about: 'the trainee\'s "The last page": what a trainee finds at the end of the course, the class photo, their last lesson, how far they came, what people said about them, and things to keep',
    guide: (function(){ var g = { back: back }; Object.keys(pageGuide).forEach(function(k){ g[k] = pageGuide[k]; }); return g; })(),
    facts: tFacts, tips: tTips,
    screen: { not_open_yet: notYet, class_photo: { exists: '.photo img' }, what_people_said: { count: '.said .card' }, notebook_card: { exists: '#nbDl' }, course_feedback_open: { exists: '.keep a[href^="33_course_feedback"]' }, present_sent: { text: '#pMail', has: 'Sent' } },
    names: function(){ var t = (q('.hero h1') || {}).textContent || ''; return [t.replace(/^Congratulations,?\s*/, '').replace(/\.$/, '')].concat(qa('.said .sig span').map(function(e){ return e.textContent || ''; })); }
  };
  var tutorBlock = {
    about: 'the tutors\' side of "The last page": the class photo and, for each trainee, the warm words for the page they find at the end of the course; or, with a trainee named, that trainee\'s page as they will see it',
    guide: (function(){ var g = {}; Object.keys(staffGuide).forEach(function(k){ g[k] = staffGuide[k]; }); Object.keys(pageGuide).forEach(function(k){ if (!/^(email_present|notebook_download|notebook_page)$/.test(k)) g[k] = pageGuide[k]; }); return g; })(),
    facts: function(){ return []; }, tips: staffTips,
    screen: { tutors_side: tutorSide, trainee_page: traineePage, trainees: { count: '.who' }, phrases_ticked: ticks, class_photo: { exists: '#drop img, .photo img' } },
    names: function(){ return qa('.who h3 span, .said .sig span').map(function(e){ return e.textContent || ''; }).concat([((q('.hero h1') || {}).textContent || '').replace(/^Congratulations,?\s*/, '').replace(/\.$/, '')]); }
  };
  tutorBlock.facts = [function(){ return tutorSide() ? 'This is the tutors\' side. It is where the photo and the words are chosen.' : 'This is one trainee\'s page as they will see it.'; }]
    .concat(staffFacts.map(function(f){ return function(){ return tutorSide() ? f : ''; }; }))
    .concat(viewFacts.map(function(f){ return function(){ return traineePage() ? (typeof f === 'function' ? f() : f) : ''; }; }));
  var assessorBlock = {
    about: 'the trainees\' "The last page", what each trainee finds at the end of the course; on the assessor\'s link it shows one trainee\'s page only when the address names that trainee',
    guide: { back: back, card: pageGuide.card, print_card: pageGuide.print_card, feedback_record: pageGuide.feedback_record },
    facts: [
      function(){ return traineePage() ? 'This is one trainee\'s last page, as they see it. To leave it, use Back to the assessor pack. The link Back to the tutors\' side opens an empty page on this link.' : 'On the assessor\'s link, with no trainee named, this page shows nothing: it says to open it from your own course link. It is the trainees\' and the tutors\' page for the end of the course.'; },
      'The assessor\'s pack has no link to the last page. Each trainee\'s own record is in the pack.',
      'There is nothing for the assessor to do on this page. The last page is a keepsake for the trainee, with no grade on it, and it is not part of the assessment.',
      'There is no grade on this page and nothing about passing.',
      'The class photo and the warm words were chosen by the tutors.',
      'Nothing on this page can be changed by the assessor.',
      'A trainee\'s last page opens on the last day of the course. It has the class photo, their last lesson, how far they came and a few warm words.',
      'Back to the assessor pack, the green button at the top left, goes to the assessor\'s pack.'
    ],
    tips: [{ id: 'lp-a-pack', text: 'Everything for the visit is in the assessor\'s pack, from the green button at the top left.' }, { id: 'lp-a-print', when: { exists: '#pr' }, text: 'Print it prints the trainee\'s course card on one A4 page.' }],
    screen: { trainee_page: traineePage },
    names: tutorBlock.names
  };
  return { trainee: traineeBlock, tutor: tutorBlock, assessor: assessorBlock };
});
