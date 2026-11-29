/* Connect Lite — Error correction: every answer under its task, for "Print with the answers".
 * © 2026 Ramy Sakr. All rights reserved.
 *
 * 20 Nov 2026. Written after going through the session exercise by exercise in a browser (answers.js says how this
 * file is used; tools/answers-check.mjs error-correction <folder> shows what it prints).
 *
 * WHAT THE PRINT SHOWS, PART BY PART
 *   2  The decision flow       Part A and Part B: the page's own two answer keys (.answer-key), which the stylesheet
 *                              shows in this print without being asked (5 steps and 8 steps)
 *   3  Match the errors        under each of the eight errors: the type of mistake the page counts as right, in bold (8)
 *   4  How to correct          under each of the twelve ideas: the page's own explanation, the one behind the card (12)
 *   5  Practice 1 (A to G) and 6  Practice 2 (H to M)   in each row: the corrected sentence, the type of mistake and
 *                              a technique, each in its own column, in bold (13 rows)
 *   7  Correct me, live        the block behind "Reveal answer" (.reveal-block), shown by the stylesheet
 * The lead-in, 1 (Attitudes: "There are no right answers") and the notes in 7 hold no answer on the page, so none is
 * printed.
 *
 * WHERE EACH ANSWER COMES FROM. All of it from the page; nothing is copied into this file.
 *   3: the page's own list, errorItems (top-level in its script, the one Check answers marks against), read by name.
 *      Row i is the page's select err<i>; a row gets its line only if its words are the item's error and the answer
 *      is one of its own options. If the list is missing, nothing is written for it.
 *   4: the explanation is the hidden part of each card, written out as the page wrote it.
 *   5 and 6 (29 Nov 2026): the page holds no key for the practice tables; the one key is in the trainer notes. It is
 *      written out here (PRACTICE_KEY), each row with the utterance it answers. A row gets its line only if its letter
 *      and its utterance are the page's own; one that has changed gets nothing.
 * Nothing the trainee did is touched: no option is chosen, no card opened, no score moves. The dropdowns of part 3 are
 * put aside for this print, chosen or not, so an answered row prints the same as an untouched one and its answer is
 * said once; the order clicked in part 2 does not print (the page's own print rule).
 */
SessionAnswers.register(function(A){
  var esc = function(t){ return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var norm = function(t){ return String(t == null ? '' : t).replace(/\s+/g, ' ').trim(); };

  /* 3 · Match the errors with their descriptions */
  var items = null; try { items = errorItems; } catch (e) {}
  if (Array.isArray(items)) {
    items.forEach(function(it, i){
      var sel = document.getElementById('err' + i), row = sel && sel.closest('.fill-row');
      if (!row || !it || !it.error || !it.answer) return;
      var words = row.querySelector('span');
      if (!words || norm(words.textContent).indexOf(norm('"' + it.error + '"')) !== 0) return;
      var opt = [].filter.call(sel.options, function(o){ return o.value === it.answer; });
      if (opt.length !== 1) return;
      A.after(row, '<b>' + esc(opt[0].textContent) + '</b>');   /* after the row: inside it, the line would stand beside the error */
    });
    A.hide('#errorMatchArea select');
  }

  /* 5 and 6 · Practice 1 and 2: the key from the trainer notes, [letter, utterance, corrected, type, technique] */
  var PRACTICE_KEY = [
    ['A', 'We must to leave early today.', 'We must leave early today.', 'Grammar: modal + bare infinitive', 'Finger correction, take out "to"'],
    ['B', 'He yesterday visited the museum.', 'He visited the museum yesterday.', 'Grammar: word order', 'Repeat up to the error, rising tone'],
    ['C', "She's wearing hat.", "She's wearing a hat.", 'Grammar: article', 'Finger correction, a missing finger'],
    ['D', 'How much bottles did you buy?', 'How many bottles did you buy?', 'Grammar: countable, much or many', 'One-word question: "Countable?"'],
    ['E', 'He walk to work slowly every day.', 'He walks to work slowly every day.', 'Grammar: third person -s', 'Gesture: the S drawn in the air'],
    ['F', 'I stay three days in the hotel last week.', 'I stayed three days in the hotel last week.', 'Grammar: past simple', 'Timeline, or "Last week?" with a hand behind the shoulder'],
    ['G', '(Two friends talking together.) I would be most grateful if you could lend me your umbrella.', 'Can I borrow your umbrella?', 'Appropriacy: too formal between friends', '"Your friend? Really?" and a raised eyebrow'],
    ['H', 'I stayed at home because I was constipated.', 'I stayed at home because I had a cold.', 'Vocabulary: false friend (constipado)', 'Tell them, with the smile; then CCQ the two words'],
    ['I', "This lecture never ends. I'm boring.", "This lecture never ends. I'm bored.", 'Vocabulary: -ed and -ing adjectives', 'Echo "I\u2019m boring?" and point at yourself'],
    ['J', 'I always feel the tank on Fridays.', 'I always fill the tank on Fridays.', 'Pronunciation: /i\u02d0/ and /\u026a/', 'Phonemic chart, or draw a full tank'],
    ['K', 'I like to bek cakes on Sundays.', 'I like to bake cakes on Sundays.', 'Pronunciation: the diphthong', 'Model and drill the one word'],
    ['L', 'At the party she was very enjoy.', 'At the party she enjoyed herself a lot.', 'Grammar: enjoy is a verb, not an adjective', 'Board the sentence, let them find it'],
    ['M', 'Please bring a share.', 'Please bring a chair.', 'Pronunciation: /t\u0283/ and /\u0283/', 'Minimal pair on the board: share, chair']
  ];
  A.each('#practice1 tr, #practice2 tr', function(tr){
    var td = tr.querySelectorAll('td');
    if (td.length !== 5) return;
    var hit = PRACTICE_KEY.filter(function(k){ return k[0] === norm(td[0].textContent) && norm(td[1].textContent).indexOf(norm(k[1])) === 0; });   /* the cell also holds a Hear it button */
    if (hit.length !== 1) return;
    A.line(td[2], '<b>' + esc(hit[0][2]) + '</b>');
    A.line(td[3], '<b>' + esc(hit[0][3]) + '</b>');
    A.line(td[4], '<b>' + esc(hit[0][4]) + '</b>');
  });

  /* 4 · How to correct: the explanation behind each card */
  A.each('#ideasArea .flash', function(card){
    var d = card.querySelector(':scope > div:not(.ans-line)');
    if (d && norm(d.textContent)) A.line(card, d.innerHTML);
  });
});
