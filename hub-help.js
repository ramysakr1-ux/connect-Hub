/* Help, the voice guide (Ramy, 29 Nov 2026).
 *
 * A tutor presses Help (in the bottom bar, beside Dictate), asks out loud how to do something on this screen, and hears the answer: one step at a time,
 * with the thing to press lit up. Help waits until the page shows the step was done, then gives the next one. It
 * stays on until Help is pressed again, and turns itself off after a quiet minute.
 *
 * ON FOR ONE BROWSER ONLY. Every tutor on a course opens the same link, so the link cannot say whose browser this is.
 * A Help pass can: Command Center hands one to the owner's browser (help-on.html keeps it under 'hub:o:help', a name
 * hub-sync's clean-ups leave alone and the store never sees). With no pass this file does nothing at all: no button,
 * no listener, no call. That check is the first thing it does.
 *
 * WHAT LEAVES THE PAGE. The words the tutor says to Help, this file's own guide (the steps below), and the state of
 * the screen as counts and yes or no answers. Never what is written in a box and never the plan. The page sends no
 * name either: the guide says "Return", not the name on the button, and the trainee's and tutor's names on this form
 * are taken out of the spoken words before they go. (A name of somebody else, said aloud, would still travel: Help
 * hears what it is told.) The answer comes from Connect's Help service; the pass is checked there too, so setting
 * the flag by hand opens nothing.
 *
 * HELP NEVER PRESSES ANYTHING. Return, Reopen for edits and Ask Connect change what a trainee can read; Help only
 * says where they are. It does not listen while Dictate is on (the browser runs one listener at a time, and Dictate
 * would type Help's voice into the box), and it never listens while it speaks.
 *
 * Chrome and Edge only, as Dictate is: every browser on an iPhone or iPad is WebKit, which cannot listen this way.
 * Colours are tokens (check-colours.py gives a new file no raw hex).
 */
(function(){
  'use strict';
  try {
    var PASS_KEY = 'hub:o:help';
    var pass = '';
    try { pass = window.localStorage.getItem(PASS_KEY) || ''; } catch (e) { pass = ''; }
    if (!pass) return;                                             /* everyone but the owner's browser stops here */
    if (!/^\d{8}\.[0-9a-f]{64}$/.test(pass)) return;
    var today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    if (pass.slice(0, 8) < today) return;                          /* a pass has a last day */

    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var ua = navigator.userAgent || '';
    var WEBKIT = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) || (/Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(ua));
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!SR || WEBKIT || !AC || !window.fetch || !window.ReadableStream || !window.TextDecoder) return;

    var SCREEN = 'lite-tp-feedback';
    var AT = 'https://www.celtaconnect.com/api/help/turn';
    /* On this computer only, while the work is tried out: the service can be the one running here. */
    if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) { try { AT = window.localStorage.getItem('hub:o:helpAt') || AT; } catch (e) {} }

    var started = false;
    var start = function(){
      if (started) return;
      if (!document.getElementById('returnBtn') || !document.getElementById('lST')) return;      /* not the feedback form */
      if (document.querySelector('script[type="text/x-hub-app"]')) return;                       /* the form has not run yet */
      try { if (!window.HubStore || !window.HubStore.isTutor() || window.HubStore.isTemplate()) return; } catch (e) { return; }
      started = true;
      try { mount(); } catch (e) {}
    };
    document.addEventListener('hub:ready', function(){ setTimeout(start, 0); });
    if (document.readyState !== 'loading') setTimeout(start, 0); else document.addEventListener('DOMContentLoaded', function(){ setTimeout(start, 0); });

    function mount(){
      var q = function(sel, root){ return (root || document).querySelector(sel); };
      var qa = function(sel, root){ return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
      var seen = function(el){ return !!(el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden'); };

      /* ---- the screen, as counts and yes or no answers ------------------------------------------------------- */
      var LISTS = ['lSP', 'lAP', 'lST', 'lAT'];
      var words = function(el){ return el ? (el.textContent || '').replace(/[• \s]/g, '').length : 0; };
      var rows = function(ids){ var n = 0; ids.forEach(function(id){ qa('#' + id + ' .pt-text').forEach(function(p){ if (words(p)) n++; }); }); return n; };
      var chars = function(ids){ var n = 0; ids.forEach(function(id){ qa('#' + id + ' .pt-text').forEach(function(p){ n += words(p); }); }); return n; };
      var tags = function(){ return qa('.pt-text .tag[data-c]').length; };
      var stars = function(){ return qa('#lAP .star.on, #lAT .star.on').length; };
      var returned = function(){ return seen(q('#turnStatus #reopenBtn')); };
      var planIn = function(){ return seen(q('#seen')); };
      var planSent = function(){ var e = q('#loadedInfo .st'); return !!(e && e.classList.contains('in') && /^Plan turned in/.test(e.textContent || '')); };
      var stageBox = function(){ return q('#seenBody .prow .tcol textarea.tc'); };
      var pastTP = function(){ var e = q('#turnStatus'); return !!(e && e.classList.contains('show') && /^Editing TP/.test(e.textContent || '')); };
      var railOpen = function(){ var f = q('#railFold'); return !f || !!f.open; };
      var bullets = function(ids){ var n = 0; ids.forEach(function(id){ qa('#' + id + ' .pt-text').forEach(function(p){ (p.textContent || '').split('\u2022').forEach(function(x){ if (x.replace(/[\u00a0\s]/g, '')) n++; }); }); }); return n; };
      var blankPoint = function(ids){ return inPoint(ids) && words(active()) === 0; };
      var planOpen = function(){ var b = q('#seenBody'); return !!(b && b.style.display !== 'none' && seen(b)); };
      var wide = function(){ return window.innerWidth >= 1080; };
      var phone = function(){ return window.innerWidth <= 600; };
      var railOff = function(){ return document.body.classList.contains('rail-off'); };
      var dictating = function(){ return !!q('.dictbtn.rec'); };
      var notebookOpen = function(){ return !!q('.nbk-sheet.on .nbk-btn.rec.on'); };          /* a voice note being recorded, not the notebook merely open */
      var active = function(){ return document.activeElement; };
      var inPoint = function(ids){ var a = active(); return !!(a && a.closest && a.classList.contains('pt-text') && ids.some(function(id){ return !!a.closest('#' + id); })); };
      var val = function(id){ var e = document.getElementById(id); return e ? (e.value || '') : ''; };
      var planChars = function(){ var n = 0; qa('#seenBody textarea.tc').forEach(function(t){ n += (t.value || '').replace(/[•\s]/g, '').length; }); return n; };
      var dialog = function(){ return q('.confirm-overlay'); };
      var screenNow = function(){
        return { returned: returned(), editing_an_earlier_tp: pastTP(), plan_on_screen: planIn(), plan_turned_in: planSent(), plan_showing: planOpen(), self_evaluation_in: seen(q('#tSelf')),
          strengths: rows(['lSP', 'lST']), action_points: rows(['lAP', 'lAT']), starred: stars(), criteria_tagged: tags(),
          grade_given: !!val('fGrade'), overall_comment_written: val('tOverall').trim().length > 0,
          criteria_list: railOff() ? 'hidden' : !wide() ? 'folded, under the grade' : railOpen() ? 'on the right' : 'on the right, folded shut', ask_connect_on: seen(q('#notesCard')),
          dictate_available: !!q('.dictbtn'), phone: phone() };
      };

      /* ---- the guide: what each walk is for, and its steps ----------------------------------------------------
         text: the step (the service words it for the voice). aim: what to light up. snap: what to remember when the
         step begins. ok: true once the page shows the step done. skip: already true, so pass over it.
         settle: a writing step, done once the tutor has stopped typing for that long. */
      var typeTag = function(){ return !wide() || railOff() || !railOpen(); };
      var emptyLine = function(a, b){ return q('#' + a + ' .pt:last-child .pt-text') || q('#' + b + ' .pt:last-child .pt-text'); };
      var writeSteps = function(teach, plan, name){
        return [
          { text: 'Click the empty line under Teaching, ' + name + '. For a point about the plan, use the one under Planning.', aim: function(){ return emptyLine(teach, plan); },
            ok: function(){ return blankPoint([teach, plan]); }, skip: function(){ return blankPoint([teach, plan]); } },
          { text: 'Write the point.', aim: function(){ return inPoint([teach, plan]) ? active() : emptyLine(teach, plan); },
            snap: function(){ return chars([teach, plan]); }, ok: function(s){ return chars([teach, plan]) >= s + 12; }, settle: 3000 }
        ];
      };
      var reopenSteps = [
        { text: 'This feedback has been returned. Press Reopen for edits, at the top of the page.', aim: function(){ return q('#reopenBtn'); },
          ok: function(){ return !!dialog() || !returned(); }, reload: true },
        { text: 'Press Reopen for edits in the box that opened. The page opens again, ready to change.', aim: function(){ return q('.confirm-overlay .confirm-action'); },
          ok: function(){ return false; }, skip: function(){ return !dialog(); }, reload: true }
      ];
      var GUIDE = {
        strength: { for: 'Write a strength: something the trainee did well, in the plan or in the lesson.', writes: true,
          steps: writeSteps('lST', 'lSP', 'Strengths'), end: 'The strength is in. It saves by itself.' },
        action: { for: 'Write an action point: something for the trainee to work on.', writes: true,
          steps: writeSteps('lAT', 'lAP', 'Action points'), end: 'The action point is in. A star sends it to their next TP.' },
        tag: { for: 'Tag a point with a criterion (link a strength or an action point to a criterion, add a code such as 5f).', writes: true, steps: [
          { text: 'Click into the point you want to tag.', aim: function(){ return q('.pt-text'); }, ok: function(){ return inPoint(LISTS); }, skip: function(){ return inPoint(LISTS); } },
          { text: function(){ return typeTag() ? 'Type the code of the criterion, then a space. For example, 5f and a space.' : 'Click the criterion in the Criteria list, on the right.'; },
            aim: function(){ return typeTag() ? (inPoint(LISTS) ? active() : null) : q('#railList'); }, snap: tags, ok: function(s){ return tags() > s; } }
        ], end: 'Tagged. A point can carry more than one criterion.' },
        star: { for: 'Star an action point so that it goes to the trainee\'s next TP (make it a priority, carry it forward).', writes: true, steps: [
          { text: 'First write an action point, under Action points.', aim: function(){ return emptyLine('lAT', 'lAP'); }, ok: function(){ return rows(['lAP', 'lAT']) > 0; }, skip: function(){ return rows(['lAP', 'lAT']) > 0; }, settle: 3000 },
          { text: 'Click the star at the right of the action point.', aim: function(){ var s = qa('#lAT .pt, #lAP .pt').filter(function(p){ return words(q('.pt-text', p)) && q('.star:not(.on)', p); })[0]; return s ? q('.star', s) : q('#lAT'); },
            snap: stars, ok: function(s){ return stars() > s; } }
        ], end: 'Starred. It goes to their next TP when the feedback is returned.' },
        plan_comment: { for: 'Comment on a stage of the trainee\'s lesson plan.', writes: true, avail: function(){ return planIn() && !!stageBox(); }, steps: [
          { text: 'Press Show, on What they planned.', aim: function(){ return q('#seenToggle'); }, ok: planOpen, skip: planOpen },
          { text: function(){ return window.innerWidth <= 640 ? 'Click the empty box under the stage.' : 'Click the Your comment box beside the stage.'; }, aim: stageBox,
            ok: function(){ var a = active(); return !!(a && a.matches && a.matches('#seenBody textarea.tc')); }, skip: function(){ var a = active(); return !!(a && a.matches && a.matches('#seenBody textarea.tc')); } },
          { text: 'Write your comment.', aim: function(){ var a = active(); return a && a.matches && a.matches('#seenBody textarea.tc') ? a : stageBox(); }, snap: planChars, ok: function(s){ return planChars() >= s + 8; }, settle: 3000 }
        ], end: 'It is saved with the feedback.' },
        grade: { for: 'Give or change the lesson grade.', writes: true, steps: [
          { text: 'Click a grade under Lesson grade: Above standard, To standard or Not to standard.', aim: function(){ return q('#gv2'); }, snap: function(){ return val('fGrade'); }, ok: function(s){ var v = val('fGrade'); return !!v && v !== s; } }
        ], end: 'The grade is set. Clicking it again clears it.' },
        overall: { for: 'Write the overall comment.', writes: true, steps: [
          { text: 'Click the box under Overall comment.', aim: function(){ return q('#tOverall'); }, ok: function(){ return active() === q('#tOverall'); }, skip: function(){ return active() === q('#tOverall'); } },
          { text: 'Write your comment.', aim: function(){ return q('#tOverall'); }, snap: function(){ return val('tOverall').length; }, ok: function(s){ return val('tOverall').length >= s + 15; }, settle: 3000 }
        ], end: 'The overall comment is in.' },
        send: { for: 'Return the feedback to the trainee (send it, release it, finish).', avail: function(){ return !returned(); }, steps: [
          { text: 'Press Return, at the bottom left. The button carries the trainee\'s first name.', aim: function(){ return q('#returnBtn'); }, ok: function(){ return !!dialog() || returned() || pastTP() && !seen(q('#returnBtn')); } },
          { text: 'Something is not filled in, and the box says what. Press Return anyway, or Cancel to go back and fill it in.', aim: function(){ return q('.confirm-overlay .confirm-action'); },
            ok: function(){ var b = q('#returnBtn'); return !dialog() && (returned() || (seen(b) && !/Returning/.test(b.textContent || ''))); }, skip: function(){ var a = q('.confirm-overlay .confirm-action'); return !a || !/Return anyway/.test(a.textContent || ''); } }
        ], end: function(){
          var st = (q('#status') || {}).textContent || '';
          if (dialog()) return 'It is not returned. The box on the page says why.';
          if (/not yet saved/.test(st)) return 'It is returned on this computer, but it has not reached the course yet. It will be sent again.';
          return returned() || /^Returned/.test(st) ? 'It is returned. The trainee can read it now.' : 'It is not returned yet. Fill in what was missing, then press Return again.'; } },
        reopen: { for: 'Change feedback that has already been returned (reopen it, edit it again, take it back).', avail: returned, steps: reopenSteps, end: 'The form is open again.' },
        dictate: { for: 'Dictate instead of typing: speak the feedback into a box.', avail: function(){ return !!q('.dictbtn') && !returned(); }, steps: [
          { text: 'Click into the box you want to dictate into.', aim: function(){ return emptyLine('lST', 'lSP'); }, ok: function(){ var a = active(); return !!(a && a.matches && a.matches('textarea, input[type=text], .pt-text')); }, skip: function(){ var a = active(); return !!(a && a.matches && a.matches('textarea, input[type=text], .pt-text')); } },
          { text: 'Press Dictate, in the bottom bar. I stop listening while you dictate.', aim: function(){ return q('.dictbtn'); }, ok: dictating }
        ], end: 'Dictation is on.' },
        ask_connect: { for: 'Use Ask Connect: sort the notes taken while watching into the boxes, and draft the overall comment.', writes: true, avail: function(){ return seen(q('#notesCard')); }, steps: [
          { text: 'Write what you saw in the While you watch box, any way you like.', aim: function(){ return q('#tNotes'); }, snap: function(){ return val('tNotes').length; }, ok: function(s){ return val('tNotes').length >= s + 15; }, skip: function(){ return val('tNotes').trim().length >= 15; }, settle: 3000 },
          { text: 'Tick Sort my lines into the boxes, or Draft the overall comment. Ask Connect needs one of them.', aim: function(){ return q('#optSort'); }, ok: function(){ var b = q('#askBtn'); return !!(b && !b.disabled); }, skip: function(){ var b = q('#askBtn'); return !!(b && !b.disabled); } },
          /* done once the button has been busy and has finished: the answer, or the reason there is none, is then on the page */
          { text: 'Press the Ask Connect button, under your notes.', aim: function(){ return q('#askBtn'); }, snap: function(){ return { saw: false }; },
            ok: function(s){ var b = q('#askBtn'), busy = !!(b && b.classList.contains('busy')); if (busy) s.saw = true; return s.saw && !busy; } }
        ], end: function(){ var u = q('#askUndo'); return u && !u.hidden && !val('tNotes').trim() ? 'Connect has used your notes. Undo, beside the button, takes it back out.' : 'Connect did not use your notes this time. The line beside the button says why.'; } },
        remove: { for: 'Delete a point: take out a strength or an action point.', writes: true, steps: [
          { text: 'Click into the point you want to delete.', aim: function(){ return q('.pt-text'); }, ok: function(){ return inPoint(LISTS); }, skip: function(){ return inPoint(LISTS); } },
          { text: 'Delete its words, then delete the bullet as well.', aim: function(){ return inPoint(LISTS) ? active() : null; }, snap: function(){ return bullets(LISTS); }, ok: function(s){ return bullets(LISTS) < s; } }
        ], end: 'It is gone.' },
        criteria: { for: 'Hide the Criteria list, or bring it back.', steps: [
          { text: function(){ return railOff() ? 'Press Show teaching criteria, above the Teaching boxes.' : 'Press Hide, at the top of the Criteria list.'; },
            aim: function(){ return railOff() ? q('#railShowT') : q('#railHide'); }, snap: railOff, ok: function(s){ return railOff() !== s; } }
        ], end: function(){ return railOff() ? 'The list is hidden. The buttons above the boxes bring it back.' : 'The Criteria list is back.'; } }
      };
      var FACTS = [
        'There is no Save button. The form saves by itself a moment after anything is typed or chosen, and Saved automatically shows in the bottom bar.',
        'Nothing reaches the trainee until Return is pressed.',
        function(){ return pastTP() ? 'This is an earlier TP, open for edits. The trainee still sees the version that was returned, until it is returned again.'
          : 'After Return the form is locked. Reopen for edits, at the top, takes the feedback back: the trainee cannot open it until it is returned again.'; },
        'Return asks first if the grade, a comment on the teaching or a star is missing. It can still be returned.',
        'A starred action point goes to the trainee\'s next TP: it shows in their next plan and their next self-evaluation. Only action points have a star.',
        'A criterion can be tagged three ways: click it in the Criteria list, click a suggestion under the point, or type its code and a space. A point can carry more than one.',
        'Points under Planning take the planning criteria, 4a to 4n. Points under Teaching take the others. The Criteria list follows the box that was clicked.',
        'Enter starts a new point in the same box. Deleting a point\'s words and then its bullet removes it.',
        function(){ return 'What they planned shows the trainee\'s plan, with a box for the tutor\'s comment ' + (window.innerWidth <= 640 ? 'under' : 'beside') + ' each stage, and their self-evaluation.'; },
        'Your comment on their self-evaluation shows only once the self-evaluation has been turned in.',
        'While you watch is the tutor\'s own. The trainee never sees those notes.',
        'Ask Connect is not Help. Ask Connect sorts the tutor\'s notes into the boxes and drafts the overall comment. Help only explains this page.',
        'Print, in the bottom bar, prints the feedback or saves it as a PDF.',
        'Dictate, in the bottom bar, types what the tutor says into the box they clicked. Help stops listening while Dictate is on.',
        'Back to dashboard, at the top, leaves the form. Nothing is lost.',
        'The lesson grade is the tutor\'s own decision. Help never suggests a grade and never writes feedback.'
      ];
      var factsNow = function(){ return FACTS.map(function(f){ return typeof f === 'function' ? f() : f; }); };
      /* The names on this form never go with a question: the trainee's and the tutor's are swapped out of the spoken words. */
      var noNames = function(text){
        var names = [];
        [(q('#whoTrainee') || {}).textContent || '', val('fTutor')].forEach(function(n){ String(n).split(/[^A-Za-z\u00c0-\u024f'-]+/).forEach(function(w){ if (w.length >= 3 && !/^(TP|the|and)$/i.test(w)) names.push(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); }); });
        return names.length ? text.replace(new RegExp('\\b(' + names.join('|') + ')\\b', 'g'), 'this person') : text;
      };
      var stepText = function(s){ return typeof s.text === 'function' ? s.text() : s.text; };
      var endText = function(t){ return typeof t.end === 'function' ? t.end() : t.end; };
      /* A walk that writes cannot start on a returned form: it becomes "reopen it first". */
      var stepsOf = function(id){ var g = GUIDE[id]; return g.writes && returned() ? reopenSteps : g.steps; };
      var firstOpen = function(steps, from){ var i = from; while (i < steps.length && steps[i].skip && steps[i].skip()) i++; return i; };
      var guideNow = function(){
        return Object.keys(GUIDE).filter(function(id){ return !GUIDE[id].avail || GUIDE[id].avail(); }).map(function(id){
          var st = stepsOf(id), i = firstOpen(st, 0);
          return { id: id, for: GUIDE[id].for, first_step: i < st.length ? stepText(st[i]) : endText(GUIDE[id]) };
        });
      };

      /* ---- the button and the one line ------------------------------------------------------------------------ */
      var css = document.createElement('style');
      css.textContent = ''
        /* In the bottom bar, just left of Dictate (Ramy, 29 Nov 2026: not floating on top of the notebook pen). The two
           are the page's "talk to it" controls, so they sit together: Dictate is the outlined one, Help the gold one. */
        + '#hubHelpBtn{position:relative;flex:none;display:inline-flex;gap:7px;align-items:center;white-space:nowrap;background:var(--a-mustard);color:var(--ink);border:2px solid var(--a-mustard);padding:9px 16px;border-radius:20px;font-family:Karla,sans-serif;font-size:0.86rem;font-weight:700;line-height:1.15;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color .16s ease,border-color .16s ease,color .16s ease;}'
        + '#hubHelpBtn:hover{background:var(--a-mustard) !important;color:var(--ink);box-shadow:0 0 0 2px var(--a-forest);}'
        + '#hubHelpBtn:focus-visible{outline:3px solid var(--a-forest);outline-offset:2px;}'
        + '#hubHelpBtn svg{width:17px;height:17px;display:block;flex:none;}'
        + '#hubHelpBtn .dot{display:none;width:9px;height:9px;border-radius:50%;background:var(--ink);flex:none;}'
        + '#hubHelpBtn[data-state="listening"] svg{display:none;}'
        + '#hubHelpBtn[data-state="listening"] .dot{display:inline-block;animation:hubHelpDot 1s infinite;}'
        + '#hubHelpBtn[data-state="thinking"],#hubHelpBtn[data-state="thinking"]:hover{background:var(--a-stone) !important;border-color:var(--a-stone);}'
        + '#hubHelpBtn[data-state="speaking"],#hubHelpBtn[data-state="speaking"]:hover{background:var(--a-forest) !important;border-color:var(--a-forest);color:var(--paper);}'
        + '@keyframes hubHelpDot{0%,100%{opacity:1}50%{opacity:.3}}'
        + '#hubHelp{position:fixed;right:18px;z-index:881;display:flex;justify-content:flex-end;pointer-events:none;font-family:Karla,Helvetica,sans-serif;}'
        + '#hubHelpSay{pointer-events:none;background:var(--paper);color:var(--ink);border:1px solid var(--sand-line);border-radius:12px;padding:8px 12px;font-size:14px;line-height:1.4;box-shadow:0 6px 18px rgba(35,34,32,.14);max-width:360px;min-width:0;}'
        + '#hubHelpSay small{display:block;font-weight:700;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--grey);}'
        + '#hubHelpSay button{pointer-events:auto;float:right;border:0;background:none;color:var(--grey);font:inherit;font-size:12.5px;margin-left:8px;padding:0;cursor:pointer;text-decoration:underline;}'
        + '.hub-help-aim{outline:3px solid var(--a-mustard) !important;outline-offset:3px !important;border-radius:6px;}'
        + '.hub-help-aim.hub-help-pulse{animation:hubHelpAim 1s ease-in-out 3;}'
        + '@keyframes hubHelpAim{50%{outline-offset:8px}}'
        + '@media (max-width:600px){#hubHelp{left:14px;right:14px;}#hubHelpSay{max-width:none;font-size:13px;}#hubHelpBtn{padding:8px 13px;order:1;}}'
        + '@media (prefers-reduced-motion:reduce){#hubHelpBtn .dot,.hub-help-aim.hub-help-pulse{animation:none !important;}}'
        + '@media print{#hubHelp,#hubHelpBtn{display:none !important;}}';
      document.head.appendChild(css);
      var btn = document.createElement('button'); btn.type = 'button'; btn.id = 'hubHelpBtn'; btn.dataset.state = 'idle'; btn.title = 'Ask out loud how to do something on this page';
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5h16v10.5h-8.5L7 20v-4H4z"/><path d="M9.8 9.3a2.3 2.3 0 1 1 3.4 2c-.7.4-1.1.8-1.1 1.5"/><path d="M12.1 14.6v.01"/></svg><span class="dot" aria-hidden="true"></span><span id="hubHelpLabel">Help</span>';
      /* Into the bar, ahead of the writing aids (Typing, then the language and Dictate) so they stay together, and before
         Print where there are none. On a phone the bar wraps to two rows; Help goes to the second, at the right, beside
         Print, so the first row (Return, Typing, Dictate) is as it was. Looked at again as the page
         settles, because the form docks Dictate into the bar itself. */
      var dock = function(){
        var r = q('.actionbar .rhs') || q('.actionbar'); if (!r) return;
        var tp = q('#typePill', r), d = q('.dictbar', r), pr = q('#pdfBtn', r);
        var before = tp && tp.parentNode === r ? tp : d && d.parentNode === r ? d : pr && pr.parentNode === r ? pr : null;
        if (btn.parentNode === r && btn.nextElementSibling === before) return;
        r.insertBefore(btn, before);
        try { if (window.hubReserveForBar) window.hubReserveForBar(); } catch (e) {}
      };
      dock();
      var box = document.createElement('div'); box.id = 'hubHelp';
      box.innerHTML = '<div id="hubHelpSay" role="status" hidden><button type="button" id="hubHelpEnd">End</button><small id="hubHelpWord">Help</small><span id="hubHelpText"></span></div>';
      document.body.appendChild(box);
      var sayBox = q('#hubHelpSay'), sayText = q('#hubHelpText'), sayWord = q('#hubHelpWord'), label = q('#hubHelpLabel');
      /* What Help says sits just above the bar, clear of the notebook pen beside it. */
      var place = function(){
        dock();
        var vh = window.innerHeight, bottom = 16, right = 18, arc = q('.nbk-arc');
        try {
          var bar = q('.actionbar'); if (bar && getComputedStyle(bar).position === 'fixed') { var br = bar.getBoundingClientRect(); if (br.height) bottom = Math.max(bottom, vh - br.top + 10); }
          if (arc && getComputedStyle(arc).display !== 'none' && window.innerWidth > 600) { var ar = arc.getBoundingClientRect(); if (ar.width && ar.left < window.innerWidth) right = Math.max(right, window.innerWidth - ar.left + 10); }
          else if (arc && getComputedStyle(arc).display !== 'none') { var ab = arc.getBoundingClientRect(); if (ab.height && ab.left < window.innerWidth - 20) bottom = Math.max(bottom, vh - ab.top + 10); }
        } catch (e) {}
        box.style.bottom = Math.ceil(bottom) + 'px';
        if (window.innerWidth > 600) box.style.right = Math.ceil(right) + 'px'; else box.style.right = '';
      };
      place(); window.addEventListener('resize', place); setTimeout(place, 700); setTimeout(place, 2600);
      var show = function(state){
        btn.dataset.state = state; sayWord.textContent = state === 'listening' ? 'Listening' : state === 'thinking' ? 'One moment' : 'Help';
        label.textContent = state === 'listening' ? 'Listening' : 'Help';
        btn.setAttribute('aria-pressed', voice ? 'true' : 'false');
      };
      var caption = function(text){ if (text) { sayText.textContent = text; sayBox.hidden = false; } else if (!task) { sayBox.hidden = true; } place(); };
      var clearAim = function(){ qa('.hub-help-aim').forEach(function(e){ e.classList.remove('hub-help-aim', 'hub-help-pulse'); }); };
      var aim = function(el, pulse){
        clearAim(); if (!el || !el.isConnected) return;
        el.classList.add('hub-help-aim'); if (pulse) el.classList.add('hub-help-pulse');
        try {
          var r = el.getBoundingClientRect(), h = box.getBoundingClientRect();
          var under = r.right > h.left && r.left < h.right && r.bottom > h.top && r.top < h.bottom;
          if (r.top < 70 || r.bottom > window.innerHeight - 130 || under) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        } catch (e) {}
      };

      /* ---- the service ---------------------------------------------------------------------------------------- */
      var task = null, turn = 0, ready = null, settleTimer = null, settleFor = -1, hearing = false, off = false;
      var history = [];
      var note = function(who, text){ if (text) { history.push({ who: who, text: String(text).slice(0, 300) }); if (history.length > 8) history.shift(); } };
      var leftAfter = function(t, i){ var n = 0; for (var k = i + 1; k < t.steps.length; k++) if (!(t.steps[k].skip && t.steps[k].skip())) n++; return n; };
      var taskView = function(t, i){ return { id: t.id, done: t.steps.slice(0, i).map(stepText), doing: i < t.steps.length ? stepText(t.steps[i]) : null, left: leftAfter(t, i), can_skip: !!(t.steps[i] && t.steps[i].settle), end: i >= t.steps.length ? endText(t) : '' }; };
      var payload = function(event, said){
        return { pass: pass, screen_name: SCREEN, event: event, said: said || '', task: task ? taskView(task, task.i) : null, screen: screenNow(), guide: guideNow(), facts: factsNow(), history: history };
      };
      var join = function(a, b){ var c = new Uint8Array(a.length + b.length); c.set(a, 0); c.set(b, a.length); return c; };
      /* One call. The answer is a line of JSON (the words), then the voice as raw sound, which is kept as it arrives. */
      var call = function(body){
        var rep = { head: null, chunks: [], ended: false, wake: null };
        var ctl = new AbortController(), timer = setTimeout(function(){ try { ctl.abort(); } catch (e) {} }, 20000);
        var fin = function(){ rep.ended = true; clearTimeout(timer); if (rep.wake) rep.wake(); };
        rep.head = fetch(AT, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body), signal: ctl.signal, credentials: 'omit', cache: 'no-store' }).then(function(r){
          if (r.status === 401 || r.status === 403 || r.status === 503) off = true;          /* not switched on: stop asking */
          if (!r.ok || !r.body) { fin(); return null; }
          var reader = r.body.getReader(), buf = new Uint8Array(0);
          return new Promise(function(res){
            var head = null, gotHead = false;
            var pump = function(){
              reader.read().then(function(x){
                if (x.done) { if (!gotHead) res(null); fin(); return; }
                if (!gotHead) {
                  buf = join(buf, x.value); var nl = buf.indexOf(10);
                  if (nl >= 0) { gotHead = true; try { head = JSON.parse(new TextDecoder().decode(buf.subarray(0, nl))); } catch (e) { head = null; } res(head); if (buf.length > nl + 1) { rep.chunks.push(buf.slice(nl + 1)); if (rep.wake) rep.wake(); } buf = null; }
                  else if (buf.length > 8000) { gotHead = true; res(null); }
                } else { rep.chunks.push(x.value); if (rep.wake) rep.wake(); }
                pump();
              }).catch(function(){ if (!gotHead) res(null); fin(); });
            };
            pump();
          });
        }).catch(function(){ fin(); return null; });
        return rep;
      };
      var ask = function(event, said){ return call(payload(event, said)); };
      var lines = {};
      var line = function(name){ if (!lines[name]) lines[name] = call({ pass: pass, screen_name: SCREEN, event: 'line', line: name }); return lines[name]; };
      /* The next line, asked for while they are still doing the current step, so it is ready the moment they finish. */
      var prepare = function(){
        ready = null; if (!task || task.i >= task.steps.length) return;
        var t = task, i = firstOpen(t.steps, t.i + 1), last = i >= t.steps.length;
        if (last && typeof t.end === 'function') return;                 /* what it says at the end depends on what they do */
        if (t.steps[t.i].reload) return;
        var p = payload(last ? 'task_done' : 'step_done'); p.task = taskView(t, i);
        ready = { task: t, i: i, rep: call(p) };
      };

      /* ---- voice out. A line that is cut off resolves false; only a line that finished may reopen the microphone. */
      var ctx = null, speaking = false, sayN = 0, sayDone = null, busyUntil = 0, lastActive = Date.now();
      var playing = [];
      var schedule = function(bytes, at){
        var n = bytes.length >> 1, view = new DataView(bytes.buffer, bytes.byteOffset, n * 2), buf = ctx.createBuffer(1, n, 24000), ch = buf.getChannelData(0);
        for (var i = 0; i < n; i++) ch[i] = view.getInt16(i * 2, true) / 32768;
        var src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination);
        var when = Math.max(at, ctx.currentTime + 0.05); src.start(when); playing.push(src);
        src.onended = function(){ var k = playing.indexOf(src); if (k >= 0) playing.splice(k, 1); };
        return when + buf.duration;
      };
      var silence = function(){ playing.slice().forEach(function(s){ try { s.onended = null; s.stop(); } catch (e) {} }); playing = []; busyUntil = 0; };
      var play = function(rep){
        return new Promise(function(res){
          stopListening();
          if (sayDone) sayDone(false);
          if (!rep || !ctx) { res(true); return; }
          var n = ++sayN, i = 0, pending = new Uint8Array(0), at = Math.max(busyUntil, 0), endTimer = null, over = false;
          speaking = true; show('speaking');
          var end = function(ok){
            if (over) return; over = true; rep.wake = null; clearTimeout(endTimer);
            if (n !== sayN || sayDone !== end) { res(false); return; }
            sayDone = null; speaking = false; lastActive = Date.now(); show('idle');
            if (ok === false) silence();
            res(ok !== false);
          };
          sayDone = end;
          var feed = function(){
            if (over) return;
            while (i < rep.chunks.length) pending = join(pending, rep.chunks[i++]);
            var usable = pending.length - (pending.length % 2);
            if (usable >= 4800 || (rep.ended && usable > 0)) { try { at = schedule(pending.subarray(0, usable), at); } catch (e) {} pending = pending.slice(usable); }
            if (rep.ended) { rep.wake = null; busyUntil = at; endTimer = setTimeout(function(){ end(true); }, Math.max(0, (at - ctx.currentTime) * 1000) + 80); }
          };
          rep.wake = feed; feed();
        });
      };
      var fillTimer = null;
      var hush = function(){ clearTimeout(fillTimer); if (sayDone) sayDone(false); sayDone = null; sayN++; speaking = false; if (ctx) silence(); show('idle'); };
      /* A short word while it thinks, so the pause is not silence. */
      var FILL = ['okay', 'sure', 'see', 'right'], fillN = 0;
      var filler = function(){
        var rep = lines[FILL[fillN % FILL.length]]; fillN++;
        if (!rep || !rep.ended || !rep.chunks.length || !ctx || speaking || !voice || dictating() || notebookOpen()) return;
        var all = rep.chunks.reduce(join, new Uint8Array(0)); try { busyUntil = schedule(all.subarray(0, all.length - (all.length % 2)), 0) + 0.12; } catch (e) {}
      };

      var speakReply = function(rep, head, fallback){
        var say = (head && head.say) || fallback || '';
        note('help', say); caption(say);
        return play(head ? rep : null);
      };
      var enter = function(t){ var s = t.steps[t.i]; t.snap = s && s.snap ? s.snap() : null; settleFor = -1; clearTimeout(settleTimer); };
      var stepNow = function(rep, head){
        var t = task, s = t.steps[t.i]; aim(s.aim && s.aim());
        return speakReply(rep, head, stepText(s)).then(function(ok){ if (task === t) { prepare(); if (ok) listen(); } });
      };
      var finish = function(rep, head){
        var t = task; clearTimeout(settleTimer); task = null; ready = null; clearAim();
        return speakReply(rep, head, endText(t)).then(function(ok){ if (!task) { if (ok) listen(); setTimeout(function(){ if (!task && !speaking) caption(''); }, 6000); } });
      };
      var end = function(){ clearTimeout(settleTimer); task = null; ready = null; clearAim(); stopListening(); sayBox.hidden = true; place(); };
      var lost = function(){
        if (off) { voice = false; end(); caption('Help is not switched on for this browser. Open Command Center and switch it on again.'); return Promise.resolve(false); }
        return speakReply(null, null, 'I lost my connection for a moment. Ask me again.').then(function(ok){ if (ok) listen(); });
      };
      /* On to the step after this one, or the end of the walk. */
      var advance = function(t, my){
        t.i = firstOpen(t.steps, t.i + 1);
        var last = t.i >= t.steps.length;
        if (!last) enter(t);
        var r = ready && ready.task === t && ready.i === t.i ? ready.rep : ask(last ? 'task_done' : 'step_done');
        show('thinking');
        return r.head.then(function(head){
          if (task !== t) return;
          if (my !== turn) { if (last) { task = null; ready = null; clearAim(); caption(''); } return; }      /* something else was said meanwhile: a finished walk is closed, never left half open */
          lastActive = Date.now();
          return last ? finish(r, head) : stepNow(r, head);
        });
      };

      /* The page shows a step done. Looked at after anything the tutor does, and twice a second while a walk is open. */
      var check = function(fromEvent){
        if (dictating() || notebookOpen()) { quiet(); return; }
        if (!task || task.i >= task.steps.length) return;
        var t = task, k = t.i, s = t.steps[k], ok = false;
        /* Reopen for edits was cancelled: the box has gone and the form is still returned. The walk ends there. */
        if (s.reload && k > 0 && !dialog() && returned()) { turn++; hush(); end(); caption('It is still returned. Nothing was changed.'); setTimeout(function(){ if (!task && !speaking) caption(''); }, 6000); return; }
        try { ok = !!s.ok(t.snap); } catch (e) { ok = false; }
        if (!ok) { if (settleFor === k) { clearTimeout(settleTimer); settleFor = -1; } return; }      /* undone before it settled */
        var go = function(){
          settleFor = -1;
          if (task !== t || t.i !== k) return;
          var still = false; try { still = !!s.ok(t.snap); } catch (e) { still = false; }
          if (!still) return;
          if (hearing) { settleTimer = setTimeout(go, 600); settleFor = k; return; }
          var my = ++turn; hush(); stopListening(); advance(t, my);
        };
        if (s.settle) { if (fromEvent || settleFor !== k) { clearTimeout(settleTimer); settleFor = k; settleTimer = setTimeout(go, s.settle); } }
        else if (settleFor !== k) { settleFor = k; clearTimeout(settleTimer); settleTimer = setTimeout(go, 250); }
      };
      var checkSoon = null;
      ['input', 'click', 'change', 'focusin', 'keyup'].forEach(function(type){
        document.addEventListener(type, function(e){ if (e.target && e.target.closest && e.target.closest('#hubHelp, #hubHelpBtn')) return; clearTimeout(checkSoon); checkSoon = setTimeout(function(){ check(true); }, 120); }, true);
      });
      setInterval(function(){
        check(false); place();
        /* Left on by accident: a minute with no question answered, or three with a walk open and no step done, and it turns itself off. */
        if (voice && !speaking && btn.dataset.state !== 'thinking' && Date.now() - lastActive > (task ? WALK_QUIET : QUIET)) { voice = false; turn++; hush(); end(); }
      }, 500);
      /* Dictate or a notebook voice note has the microphone: Help says nothing and hears nothing until it is pressed again. */
      var quiet = function(){
        if (!voice && !speaking && !task) return;
        var wasDictate = !!(task && task.id === 'dictate');
        turn++; hush(); voice = false; end();
        caption(wasDictate ? 'Dictation is on. I have stopped listening. Press Help when you want me again.' : 'I have stopped listening while you record. Press Help when you want me again.');
        setTimeout(function(){ if (!task && !speaking && !voice) caption(''); }, 7000);
      };

      /* The tutor said something. */
      var heard = function(text){
        text = noNames((text || '').trim()); if (!text) return;
        if (task && task.i >= task.steps.length) { task = null; ready = null; clearAim(); }
        var my = ++turn; clearTimeout(settleTimer); settleFor = -1; hush();
        note('tutor', text);
        if (/^(stop|stop it|never ?mind|cancel( that)?|that'?s (all|enough))[.!]?$/i.test(text)) { end(); play(line('okay')); return; }
        show('thinking');
        fillTimer = setTimeout(function(){ if (my === turn) filler(); }, 700);          /* only if the answer is slow */
        var rep = ask('said', text);
        rep.head.then(function(j){
          clearTimeout(fillTimer);
          if (my !== turn) return;
          if (!j) return lost();
          var intent = j.intent;
          if (intent === 'none' || (intent === 'ack' && !j.say)) { show('idle'); listen(); return; }
          lastActive = Date.now();
          if (intent === 'stop') { end(); return speakReply(rep, j).then(function(){ if (!task) { sayBox.hidden = true; place(); } }); }
          if (intent === 'start' && typeof j.task === 'string' && Object.prototype.hasOwnProperty.call(GUIDE, j.task) && (!GUIDE[j.task].avail || GUIDE[j.task].avail())) {
            var g = GUIDE[j.task], steps = stepsOf(j.task), i = firstOpen(steps, 0);
            clearAim(); ready = null;
            task = { id: j.task, steps: steps, i: i, end: steps === reopenSteps ? GUIDE.reopen.end : g.end, snap: null };
            if (i >= steps.length) return finish(rep, j);
            enter(task);
            return stepNow(rep, j);
          }
          if (task && intent === 'next' && task.steps[task.i] && task.steps[task.i].settle) {
            var t = task;
            return speakReply(rep, j).then(function(){ if (my !== turn || task !== t) return; return advance(t, my); });
          }
          if (task && (intent === 'where' || intent === 'repeat' || intent === 'next')) {
            var s = task.steps[task.i], t2 = task; aim(s.aim && s.aim(), intent !== 'repeat');
            return speakReply(rep, j, stepText(s)).then(function(ok){ if (ok && task === t2) listen(); });
          }
          /* An answer, or anything else: say it, and keep any walk open. */
          var t3 = task;
          return speakReply(rep, j).then(function(ok){
            if (task && task === t3) { if (ok) listen(); }
            else if (!task) { if (ok) listen(); setTimeout(function(){ if (!task && !speaking) caption(''); }, 7000); }
          });
        }).catch(function(){ if (my === turn) { show('idle'); listen(); } });
      };

      /* ---- voice in. Once Help is pressed it stays on until it is pressed again (Ramy, 29 Nov 2026), so a
              conversation carries on. A minute with nothing said and no walk open, and it turns itself off. */
      var rec = null, wantListen = false, voice = false, QUIET = 60000, WALK_QUIET = 180000;
      var listen = function(){
        if (speaking || !voice || dictating() || notebookOpen()) return;
        wantListen = true;
        if (rec) return;
        var r = new SR(), err = ''; rec = r; r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 1;
        r.onspeechstart = function(){ hearing = true; };          /* a voice in the room is not a question: only an answer or a step done keeps Help on */
        r.onresult = function(e){
          var last = e.results[e.results.length - 1], t = ((last[0] && last[0].transcript) || '').trim();
          if (!last.isFinal || !t) return;
          stopListening(); heard(t);
        };
        r.onerror = function(e){ err = e.error; };
        r.onend = function(){
          if (rec === r) rec = null; hearing = false; if (btn.dataset.state === 'listening') show('idle');
          if (/not-allowed|service-not-allowed|audio-capture|network/.test(err)) {
            voice = false; wantListen = false;
            caption(err === 'network' ? 'I cannot hear you just now. Check the connection, then press Help again.' : 'The microphone is turned off for this page. Allow it in the address bar, then press Help.');
            return;
          }
          if (wantListen && !speaking) {
            if (Date.now() - lastActive > (task ? WALK_QUIET : QUIET)) { voice = false; wantListen = false; turn++; end(); return; }
            listen();
          }
        };
        try { r.start(); show('listening'); } catch (e) { rec = null; }
      };
      function stopListening(){ wantListen = false; if (rec) { try { rec.abort(); } catch (e) {} } if (btn.dataset.state === 'listening') show('idle'); }

      var greeted = false, nudgeTimer = null;
      var sayLine = function(name, words){
        caption(words);
        var rep = line(name);
        return rep.head.then(function(head){ if (!head) delete lines[name]; return play(head ? rep : null); }).then(function(ok){ setTimeout(function(){ if (!task && !speaking) caption(''); }, 5000); return ok; });
      };
      var nudgeSoon = function(){
        clearTimeout(nudgeTimer); var at = turn;
        nudgeTimer = setTimeout(function(){ if (turn !== at || task || speaking || hearing || !voice) return; sayLine('more', 'How can I help?').then(function(){ listen(); }); }, 7000);
      };
      btn.addEventListener('mousedown', function(e){ e.preventDefault(); });        /* the cursor stays in the box being written */
      btn.addEventListener('click', function(){
        if (dictating()) { caption('Press Stop dictating first, then press Help.'); setTimeout(function(){ if (!task && !speaking) caption(''); }, 6000); return; }
        if (rec) { voice = false; stopListening(); if (!task) caption(''); return; }       /* listening: turn the microphone off */
        try { if (!ctx) ctx = new AC(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { ctx = null; }
        off = false; voice = true; lastActive = Date.now(); turn++; hush();          /* idle or speaking: stop talking and listen */
        /* The first press says what it is for; after that it just listens. If nothing is said for a few seconds
           it asks once (someone who presses it and does not know what to do). */
        if (!greeted) { greeted = true; FILL.slice(0, 2).forEach(function(n){ line(n); }); sayLine('hi', 'Hi. Ask me how to do anything on this page.').then(function(){ if (off) { lost(); return; } listen(); nudgeSoon(); }); return; }
        listen(); nudgeSoon();
      });
      q('#hubHelpEnd').addEventListener('click', function(){ turn++; hush(); voice = false; end(); });
      /* Reopen for edits reloads the page in the middle of its walk. One line says where things stand afterwards. */
      window.addEventListener('pagehide', function(){ try { if (task && task.steps[task.i] && task.steps[task.i].reload) window.sessionStorage.setItem('hub:o:helpAfter', String(Date.now())); } catch (e) {} });
      try {
        var after = Number(window.sessionStorage.getItem('hub:o:helpAfter') || 0); window.sessionStorage.removeItem('hub:o:helpAfter');
        if (after && Date.now() - after < 30000 && !returned()) { caption('The form is open again. Make your change, then press Return. Press Help if you want me.'); setTimeout(function(){ if (!task && !speaking && !voice) caption(''); }, 9000); }
      } catch (e) {}
      /* For the checks that walk this page: what Help is doing, and a way to say something to it without a microphone. */
      window.HubHelp = { heard: heard, state: function(){ return { on: voice, button: btn.dataset.state, task: task ? { id: task.id, i: task.i, n: task.steps.length } : null, said: sayBox.hidden ? null : sayText.textContent, aim: (function(){ var a = q('.hub-help-aim'); return a ? (a.id || a.className) : null; })() }; } };
    }
  } catch (e) {}
})();
