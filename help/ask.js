/* Help on Ask a question (ask.html), 30 Nov 2026. The page someone in the room (or on a call) opens from the
 * presenter's link to send a question: a name, asked once and kept in this browser, then the question held to ask by
 * voice (thirty seconds) or typed, and Send. It goes to the presenter's question wall. No sign-in. */
HubHelpGuides.add('ask', function(h){
  var q = h.q, seen = h.seen;
  var closed = function(){ return !q('#go'); };
  var named = function(){ return seen(q('#hi.on')); };
  var nameStep = { text: 'Write your name in the box under Your name. A first name is enough.', aim: '#name', done: { typed: '#name', min: 2 }, settle: 1500, skip: function(){ return named() || !seen(q('#name')); } };
  var sendStep = { text: 'Press Send. The person presenting sees it as you send it.', aim: '#go', done: { click: '#go' } };
  var sendEnd = function(){ var m = q('#msg'); var t = m ? m.textContent || '' : ''; return /^Sent/.test(t) ? 'It is sent. They have it.' : /^Not sent/.test(t) ? 'It did not go. The line under Send says why.' : 'Look at the line under Send: it says Sent once it has gone.'; };
  var notOpen = 'This question page is not open, so nothing can be sent from it. Open it again from the link or the QR code the person presenting shares.';
  var block = {
    about: 'the Ask a question page, opened from the link of the person presenting: a name, then a question by voice or typed, and Send; it goes to the presenter\'s question wall',
    guide: {
      type_it: { for: 'Ask a question from start to finish: name, type it, Send (how do I ask, how do I send my question, where do I type it, what do I do here, where do I start).',
        steps: function(){ return closed() ? [] : [nameStep,
          { text: 'Type your question in the box that says Your question.', aim: '#text', done: { typed: '#text', min: 6 }, settle: 1500 },
          sendStep]; }, end: function(){ return closed() ? notOpen : sendEnd(); } },
      say_it: { for: 'Ask the question out loud from start to finish: name, hold the button and speak, Send (ask by voice, record my question instead of typing, use the microphone).', avail: function(){ return !closed() && !!q('#mic'); },
        steps: [nameStep,
          { text: 'Hold the Hold to ask button and speak, then let go. Or tap it once to start, and again to stop.', aim: '#mic', done: { any: [{ exists: '#mic.on' }, { exists: '#heard.on' }] } },
          { text: 'Let go, or tap Hold to ask again, to keep the recording.', aim: '#mic', done: { exists: '#heard.on' }, skip: { exists: '#heard.on' } },
          sendStep], end: sendEnd },
      retake: { for: 'Record the question again (take it again, delete the recording).', avail: { exists: '#heard.on' },
        steps: [{ text: 'Press Take it again, beside the recording.', aim: '#rm', done: { click: '#rm' } }], end: 'The recording is gone. Hold to ask records a new one.' },
      change_name: { for: 'Ask under another name (it shows someone else\'s name, not me).', avail: function(){ return named(); },
        steps: [{ text: 'Press Not you?, beside Asking as.', aim: '#chg', done: { click: '#chg' } }], end: 'Write your own name in the box, then ask.' }
    },
    facts: [
      function(){ return closed() ? 'This page is for sending a question to the person presenting. It is not open now, so nothing can be sent from it. Open it again from the link or the QR code the person presenting shares.'
        : 'This page sends a question to the person presenting. The order is: write your name, then say the question or type it, then press Send. That is all there is to do here.'; },
      'The answer does not come back on this page. The person presenting reads the question on their screen and answers it out loud.',
      'Yes, a name has to be given, once: Send stays grey without one. A first name is enough, and this browser keeps it for the next question.',
      'This page only sends questions. It cannot open the course, a lesson plan, feedback or anything else in Lite.',
      function(){ return closed() ? 'This question page is not open. It opens only from the link the person presenting shares.' : 'There is no sign-in. Your name is asked once and kept in this browser.'; },
      'A question can be said out loud, up to thirty seconds, or typed, up to 500 characters.',
      'Hold to ask records while it is held, and keeps it when it is let go. A quick tap starts it, and a second tap keeps it.',
      'The recording can be played back before sending. Take it again removes it.',
      'Send lights up once there is a name and a question.',
      'Sent. They have it. means the person presenting has the question.',
      'The person presenting sees the question with the name it was asked under.',
      'After Send, the name stays kept in this browser, so the next question needs only the question.',
      'Being muted on Zoom is fine: this page is separate from the call.',
      'One name can send only so many questions in an hour.',
      'If it says Not sent, the reason follows. The question is still on the page to try again.'
    ],
    tips: [
      { id: 'ask-tap', when: { exists: '#mic' }, text: 'No need to hold: tap Hold to ask once to start, and again to stop.' },
      { id: 'ask-mute', when: { exists: '#go' }, text: 'Muted on the call is fine. This page sends the question on its own.' }
    ],
    screen: { page_open: function(){ return !closed(); }, name_kept: named, recording_now: { exists: '#mic.on' }, recording_ready: { exists: '#heard.on' },
      question_typed: function(){ return !!((q('#text') || {}).value || '').trim(); }, send_ready: function(){ var b = q('#go'); return !!(b && !b.disabled); } },
    names: function(){ var b = q('#hi b'); return [b ? b.textContent || '' : '', (q('#name') || {}).value || '']; }
  };
  /* Anyone in the room opens this page, whatever Lite link their browser also holds: one guide for every reader. */
  return { tutor: block, trainee: block, all: block };
});
