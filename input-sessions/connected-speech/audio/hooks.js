/* Connected speech: where the house voices speak (Ramy, 22 Oct 2026). Every
   task here is "say it, work it out, then check", so each recording sits in
   the answer: the real sentence at natural speed, once the card is open. The
   link maze has none: hearing a phrase would tell you which way to move. The
   lines are in lines.json beside this file. */
(function(){
  var V = window.LiteVoice; if (!V) return;
  /* The button plays its own recording (20 Nov 2026). The click is stopped here so that a card does not shut when its
     Hear it is pressed, and that also stopped it reaching voices.js, which listens on the document: all 34 were silent. */
  var btn = function(label, items){ var b = V.button(label, items); b.addEventListener('click', function(e){ e.stopPropagation(); V.sayAll(items); }); return b; };
  var add = function(el, b){ if (el && !el.querySelector('.say-btn')) { el.appendChild(document.createTextNode(' ')); el.appendChild(b); } };

  // Lead-in: inside each card's answer.
  document.querySelectorAll('#decodeArea .reveal-card .a').forEach(function(a){ add(a, btn('Hear it', [{ text: a.textContent.trim() }])); });
  /* Only the lead-in speaks (Ramy, 28 Nov 2026: "the voices are completely unnatural ... just get rid of it and leave only
     the lead-in"). The house voices say every word carefully, which hides the connected speech the other tasks are about,
     so those tasks are said by the tutor and the trainees, not played. */
})();
