/* Word and sentence stress: where the house voices speak (Ramy, 22 Oct 2026).
   The tasks ask trainees to decide where the stress falls before they check,
   so a recording sits in the answer, never beside the question: decide, open
   the answer, then hear it. The lines are in lines.json beside this file. */
(function(){
  var V = window.LiteVoice; if (!V) return;
  var btn = function(label, items){ return V.button(label, items); };
  var add = function(el, b){ if (el && !el.querySelector('.say-btn')) { var p = document.createElement('p'); p.className = 'say-row'; p.appendChild(b); el.appendChild(p); } };

  /* Words only (Ramy, 28 Nov 2026: "the stress ones sound the same, remove them too"). The house voices did not move the
     sentence stress: the seven meanings, the questions, the café and Lisbon sounded alike, and the chant was said word by word.
     Those are said by the tutor now. Word stress and noun or verb keep their recordings. */
  // word stress: in each word's answer.
  document.querySelectorAll('#wordGrid details.word-card').forEach(function(d){
    var w = d.querySelector('summary').textContent.trim();
    add(d.querySelector('.bubbles'), btn('Hear it', [{ text: w }]));
  });

  // noun or verb: once they have chosen.
  var QUIZ = ['I bought a new record.', 'Please record the lesson.', "Here's your present.", "I'd like to present my idea.", 'Sign the contract.', 'They will contract a builder.', "What's that object on the desk?", 'I object to that decision.'];
  document.querySelectorAll('#quizBlock .quiz-word').forEach(function(w, i){
    if (!QUIZ[i]) return;
    var b = btn('Hear it', [{ text: QUIZ[i] }]); b.hidden = true;
    w.appendChild(b);
    w.querySelector('.quiz-options').addEventListener('click', function(e){ if (!e.target.closest('.opt-btn')) return; setTimeout(function(){ b.hidden = false; }, 0); });   /* an answer, not the row beside it: a stray click there gave the recording, and so the stress, before anything was chosen (20 Nov 2026) */
  });
})();
