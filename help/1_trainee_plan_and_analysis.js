/* Help on the trainee's lesson plan and language analysis (1_trainee_plan_and_analysis.html), 30 Nov 2026.
 * A trainee's own page: Help says where things are and how the page works. It never writes, checks, rewords or judges
 * the plan or the analysis (Cambridge: the work is their own). Every label and place below is read from the page. */
HubHelpGuides.add('1_trainee_plan_and_analysis', function(h){
  var q = h.q, qa = h.qa, seen = h.seen, active = h.active, dialog = h.dialog;
  var v = function(sel){ var e = q(sel); return e ? String(e.value || '') : ''; };
  var said = function(sel){ return v(sel).replace(/[•\s]/g, '').length; };
  var narrow = function(){ return window.innerWidth <= 640; };
  var turnedIn = function(){ return seen(q('#takeBackBtn')); };
  var tbLocked = function(){ return seen(q('#tbLocked')); };
  var matOnly = function(){ return document.body.classList.contains('mat-only'); };
  var laOpen = function(){ var s = q('#laSection'); return !!s && !s.classList.contains('hidden'); };
  var vocab = function(){ return v('#typeSel') === 'vocab'; };
  var rows = function(){ return qa('#procBody .stg'); };
  var hereRow = function(){ var a = active(); return a && a.closest ? a.closest('#procBody .stg') : null; };
  var empty = function(el){ return !el || !String(el.value || '').replace(/[•\s]/g, ''); };
  /* the stage being worked on: the one with the cursor in it, else the first that wants the thing asked about */
  var rowFor = function(want){ var r = hereRow(); if (r) return r; var all = rows(); return all.filter(want)[0] || all[all.length - 1] || null; };
  var inRow = function(r, sel){ return r ? q(sel, r) : null; };
  var ints = function(){ return rows().map(function(r){ return (q('.t-int', r) || {}).value || ''; }).join('|'); };
  var menuOpen = function(){ return !!h.firstSeen('#procBody .imenu'); };
  var files = function(){ return qa('#matsLines .matsfile').length; };
  var linkOn = function(){ return !!v('#fMatsLink').trim(); };
  var firstEmpty = function(sel){ var all = qa(sel).filter(seen); return all.filter(empty)[0] || all[0] || null; };
  var driveOn = function(){ var o = q('#matsDriveOpt'); return !!(o && !o.hidden); };
  var tpIn = false, tpInNow = function(){ return /TP point is in your plan/.test((q('#status') || {}).textContent || ''); };
  var focusIn = function(sel){ var a = active(); try { return !!(a && a.closest && a.closest(sel)); } catch (e) { return false; } };

  /* A turned-in plan is locked. A walk that writes starts with taking it back. */
  var takeBackSteps = [
    { text: 'It is turned in, so it is locked. Press Take it back, at the top of the page.', aim: '#takeBackBtn',
      done: function(){ return !!dialog() || !turnedIn() || tbLocked(); } },
    { text: 'Press Take it back in the box that opened. Your tutor stops seeing it as sent until you turn it in again.', aim: '.confirm-overlay .confirm-action',
      done: function(){ return !dialog(); }, skip: function(){ return !dialog(); } }
  ];
  var takeBackEnd = function(){
    if (tbLocked()) return 'It is locked: teaching practice has started that day. Ask your tutor to give it back to you.';
    return turnedIn() ? 'It is still turned in. Nothing changed.' : 'It is a draft again. Make your change, then turn it in again.';
  };
  var writes = function(steps){ return function(){ return turnedIn() ? takeBackSteps : steps; }; };
  var after = function(e){ return function(){ return turnedIn() || tbLocked() ? takeBackEnd() : (typeof e === 'function' ? e() : e); }; };
  /* click the box, then write in it */
  var box = function(sel, where, aim){
    var at = aim || sel;
    return [
      { text: 'Click the box ' + where + '.', aim: at, done: { focus: sel }, skip: { focus: sel } },
      { text: 'Write it in your own words.', aim: function(){ return focusIn(sel) ? active() : (typeof at === 'function' ? at() : q(at)); }, done: { typed: sel, min: 8 }, settle: true }
    ];
  };
  var openLA = { text: 'Press Language Analysis, under the lesson procedure, to open it.', aim: '#laToggle', done: laOpen, skip: laOpen };

  /* THE WHOLE JOB (Ramy, 30 Nov 2026: "the basic questions should be covered"): the parts of the plan, top to bottom.
     A part already written is passed over. Seven steps at most; the analysis and Turn in have their own walks. */
  var anyIn = function(sel){ return qa(sel).some(function(e){ return !empty(e); }); };
  var part = function(sel, text, min){ return { text: text, aim: function(){ return firstEmpty(sel); }, done: { typed: sel, min: min || 8 }, settle: true, skip: function(){ return anyIn(sel) || !firstEmpty(sel); } }; };
  var planSteps = [
        part('#fMain', 'Start with the aim. Write the main aim of the lesson in the box under Main Aims.'),
        part('#fPers', 'Write your personal aims in the box under Personal Aims. They are what you are working on yourself.'),
        part('#probGrid .p-prob', 'Write a problem the learners may have, in the first box under Anticipated Problems and Solutions. The Solution box next to it is for what you will do.'),
        part('#fProfile', 'Write who the learners are, in the box under Class Profile.'),
        part('#fMats', 'List your materials in the box under Materials. Attach material, in the same card, adds the files or a link.'),
        part('#procBody .t-stage', 'Now the Lesson Procedure. Type a name for the first stage in its first box, Name this stage.', 3),
        part('#procBody .t-proc', { desktop: 'Write what happens in that stage, in the wide box to its right.', phone: 'Write what happens in that stage, in the box under its buttons.' })
  ];
  var guide = {
    write_plan: { for: 'Write the lesson plan from start to finish (how do I write my plan, how do I fill this in, how do I do this, where do I start, what do I do here, take me through the page).',
      avail: function(){ return !matOnly() && seen(q('#fMain')); },
      steps: function(){ return turnedIn() ? [] : planSteps; },
      end: function(){ return turnedIn() ? 'This plan is already turned in, so it is locked. To change it, press Take it back, at the top of the page. Then turn it in again.'
        : 'Those are the parts of the plan. Give each stage its minutes, and press + Add stage for more stages. Language Analysis is under the procedure. When it is all written, press Turn in, at the bottom left.'; } },
    turn_in: { for: 'Turn in the plan so your tutor has it (submit it, send it, hand it in, I have finished my plan).', avail: function(){ return seen(q('#turnInBtn')); },
      steps: [
        { text: function(){ var b = (q('#turnInBtn') || {}).textContent || 'Turn in'; return 'Press ' + b + ', at the bottom left. A box says what happens before anything is sent.'; },
          aim: '#turnInBtn', done: function(){ return !!dialog() || turnedIn(); } },
        { text: function(){ var a = q('.confirm-overlay .confirm-action'), l = a ? a.textContent : ''; return /Go to the link/.test(l) ? 'Your tutor cannot open your materials link, so it is not turned in. Press Close, then fix the link under Materials. The red line under it says why.'
            : 'Press ' + (l || 'Turn in') + ' in the box. Your tutor gets it, and it locks until you take it back or your tutor reopens it. Or press Cancel.'; },
          aim: function(){ var a = q('.confirm-overlay .confirm-action'); return a && /Go to the link/.test(a.textContent) ? q('.confirm-overlay .confirm-cancel') : a; },
          done: function(){ return !dialog(); }, skip: function(){ return !dialog(); } }
      ], end: function(){
        if (dialog()) return 'It is not turned in yet. The box on the page says why.';
        return turnedIn() ? 'It is turned in. Your tutor has it now. Take it back, at the top, makes it a draft again until teaching practice starts that day.' : 'It is not turned in. Nothing was sent.'; } },
    take_back: { for: 'Take back a plan you turned in, to change it (unsubmit, edit it again).', avail: turnedIn,
      why_not: function(){ return tbLocked() ? 'The first teaching practice of that day has started, so the plan is locked. Ask your tutor to give it back to you.' : 'Take it back shows only on a plan that is turned in. This plan is not turned in, so it can be changed as it is.'; },
      steps: takeBackSteps, end: takeBackEnd },
    go_home: { for: 'Go back to your home page (leave the plan).', steps: [
      { text: 'Press Back, at the top left. Nothing is lost.', aim: '.board > a.back', done: { click: '.board > a.back' } }
    ], end: 'You are on your home page. Help is there too.' },
    details: { for: 'Fill in or change the details at the top: your name, the TP number, the level, the date or the lesson length.', avail: { shown: '#fName' },
      steps: writes([
        { text: 'Click the box you want, at the top of the plan: Name, TP number, Level, Date or Lesson length.', aim: '#fName', done: { focus: '.details input' }, skip: { focus: '.details input' } },
        { text: 'Type it in. The Date box also opens a calendar.', aim: function(){ return focusIn('.details input') ? active() : q('#fName'); }, done: { edited: '.details input' }, settle: true }
      ]), end: after('It is in. The date and the lesson length fill from the timetable when their boxes are empty.') },
    main_aim: { for: 'Write the main aim or the subsidiary aim of the lesson (Main Aims, Subsidiary Aims, sub aim).', avail: { shown: '#fMain' },
      steps: writes(box('#fMain, #fSub', 'under Main Aims, or under Subsidiary Aims for the subsidiary aim', function(){ return firstEmpty('#fMain, #fSub'); })),
      end: after('It is in, and it saves by itself.') },
    personal_aims: { for: 'Write your personal aims (what you are working on yourself in this lesson).', avail: { shown: '#fPers' },
      steps: writes(box('#fPers', 'under Personal Aims')), end: after('It is in, and it saves by itself.') },
    bring_action_points: { for: 'Bring the starred action points from your last TP feedback into Personal Aims (carry them forward, last TP\'s action points).',
      avail: { shown: '#prevBtn' },
      steps: writes([
        { text: 'Press Bring in last TP\'s action points, at the top of the Personal Aims box.', aim: '#prevBtn', done: { click: '#prevBtn' } }
      ]), end: after(function(){ return /From my last feedback/.test(v('#fPers')) ? 'They are in Personal Aims, under From my last feedback. Write what you will do under each one.' : 'Nothing came in. The line in the bottom bar says why.'; }) },
    problems: { for: 'Write an anticipated problem and its solution (Anticipated Problems and Solutions).', avail: { shown: '#probGrid' },
      steps: writes([
        { text: 'Click an empty box under Problem, in Anticipated Problems and Solutions.', aim: function(){ return firstEmpty('#probGrid .p-prob'); },
          done: { focus: '#probGrid .p-prob' }, skip: { focus: '#probGrid .p-prob' } },
        { text: 'Write the problem.', aim: function(){ return focusIn('#probGrid .p-prob') ? active() : firstEmpty('#probGrid .p-prob'); }, done: { typed: '#probGrid .p-prob', min: 8 }, settle: true },
        { text: { desktop: 'Click the Solution box beside it.', phone: 'Click the Solution box under it.' },
          aim: function(){ var a = active(), p = a && a.closest ? a.closest('.prob-pair') : null; return p ? q('.p-sol', p) : firstEmpty('#probGrid .p-sol'); },
          done: { focus: '#probGrid .p-sol' }, skip: { focus: '#probGrid .p-sol' } },
        { text: 'Write the solution.', aim: function(){ return focusIn('#probGrid .p-sol') ? active() : firstEmpty('#probGrid .p-sol'); }, done: { typed: '#probGrid .p-sol', min: 8 }, settle: true }
      ]), end: after('Both are in. There are three pairs of boxes.') },
    class_profile: { for: 'Write the class profile (who the learners are).', avail: { shown: '#fProfile' },
      steps: writes(box('#fProfile', 'under Class Profile')), end: after('It is in, and it saves by itself.') },
    materials: { for: 'List the materials for the lesson (the Materials box: coursebook pages, handouts, slides).', avail: { shown: '#fMats' },
      steps: writes(box('#fMats', 'under Materials')), end: after('They are listed. To give your tutor the files themselves, use Attach material.') },
    attach_link: { for: 'Attach a link to your materials (a Google Drive folder or file, paste a link).', avail: { shown: '#matsAttach' },
      steps: writes([
        { text: function(){ return 'Press ' + ((q('#matsAttach') || {}).textContent || 'Attach material') + ', in the Materials card.'; }, aim: '#matsAttach',
          done: { any: [{ shown: '#matsMenu' }, { shown: '#matsLinkRow' }] }, skip: { any: [{ shown: '#matsMenu' }, { shown: '#matsLinkRow' }] } },
        { text: 'Press A link, in the list that opened.', aim: '#matsMenu [data-att="link"]', done: { shown: '#matsLinkRow' }, skip: { shown: '#matsLinkRow' } },
        { text: 'Paste the link into the box, Paste the link to your folder.', aim: '#fMatsLinkNew', done: { typed: '#fMatsLinkNew', min: 10 }, settle: true },
        { text: 'Press Attach, beside the box.', aim: '#matsLinkAttach', snap: function(){ return v('#fMatsLink'); },
          ok: function(s){ return !!dialog() || (!!v('#fMatsLink') && v('#fMatsLink') !== s) || !seen(q('#matsLinkRow')); } },
        { text: 'Your plan already has a link. Press Replace the link to use this one, or Keep the first one.', aim: '.confirm-overlay .confirm-action',
          done: function(){ return !dialog(); }, skip: function(){ return !dialog(); } }
      ]), end: after(function(){
        var c = q('#matsLinkCheck'), t = c && seen(c) ? (c.textContent || '') : '';
        if (/^Only (you|the trainee) can open|not a whole link|does not exist/.test(t)) return 'It is attached, but the red line under it says your tutor cannot open it. Fix that first, or the plan will not turn in.';
        return linkOn() ? 'It is attached, as a line with Open and Remove. Lite checks that your tutor can open it, and says so under it.' : 'No link was attached.'; }) },
    attach_file: { for: 'Attach your materials as a file from this computer or phone, or from your own Google Drive (upload a worksheet, a handout, slides).', avail: { shown: '#matsAttach' },
      steps: writes([
        { text: function(){ return 'Press ' + ((q('#matsAttach') || {}).textContent || 'Attach material') + ', in the Materials card.'; }, aim: '#matsAttach',
          done: { shown: '#matsMenu' }, skip: { shown: '#matsMenu' } },
        { text: function(){ return driveOn() ? 'Press From this device for a file on this computer or phone, or From my Google Drive for one already there. Google\'s window opens: pick the file there.'
            : 'Press From this device, then choose the file in the window that opens.'; },
          aim: '#matsMenu [data-att="device"]', done: { click: '#matsMenu [data-att="device"], #matsDriveOpt' } }
      ]), end: after(function(){ return driveOn() ? 'Pick the file in Google\'s window. Lite then asks to let anyone with the link view it, so that your tutor can open it. It shows under Materials as a line with Open and Remove.'
        : 'Choose the file in the window. It shows under Materials as a line with Open and Remove. A file can be up to 2 MB, and a plan holds five.'; }) },
    remove_attachment: { for: 'Take off a file or a link you attached (remove an attachment).', avail: function(){ return files() > 0 && !turnedIn(); },
      steps: [
        { text: 'Press Remove, on the line of the thing to take off, under Materials.', aim: '#matsLines .matsfile button',
          snap: files, ok: function(s){ return files() < s; } }
      ], end: 'It is off the plan.' },
    share_students: { for: 'Share your material with the volunteer students before the lesson, or stop sharing it.',
      avail: function(){ var b = q('#fShareVol'); return !!(b && !b.disabled && seen(q('#shareVol'))); },
      steps: [
        { text: function(){ var b = q('#fShareVol'); return b && b.checked ? 'Untick Share with the volunteer students, under Materials. They stop seeing it.' : 'Tick Share with the volunteer students, under Materials. The students, the other trainees and the tutors see it.'; },
          aim: '#shareVol .sv-row', done: { any: [{ click: '#shareVol' }, { edited: '#fShareVol' }] } }
      ], end: function(){ var t = (q('#shareVolNote') || {}).textContent || ''; return /^Shared/.test(t) ? 'Shared. The students see it on their own page.' : /^Taken back/.test(t) ? 'Taken back. The students no longer see it.' : 'The line under the switch says what happened.'; } },
    lesson_shape: { for: 'Choose a lesson shape, which names the stages (framework, PPP, test teach test, receptive skills).', avail: { shown: '#fwBtn' },
      steps: writes([
        { text: 'Press Choose a lesson shape, above Lesson Procedure.', aim: '#fwBtn', done: { shown: '#fwMenu' }, skip: { shown: '#fwMenu' } },
        { text: 'Click the shape you want in the list.', aim: function(){ return q('#fwMenu .fw-item:not(.on)'); },
          snap: function(){ return v('#fwSelect'); }, ok: function(s){ return !!dialog() || v('#fwSelect') !== s; } },
        { text: function(){ var a = q('.confirm-overlay .confirm-action'), l = a ? a.textContent : 'Replace anyway';
            return 'Your stages have writing in them, so the box asks first. Press ' + l + (/Clear/.test(l) ? ' to clear the stage names and their aims' : ' to rename the stages') + ', or Cancel.'; },
          aim: '.confirm-overlay .confirm-action',
          done: function(){ return !dialog(); }, skip: function(){ return !dialog(); } }
      ]), end: after(function(){ return v('#fwSelect') ? 'The stages are named. Write what each one is for.' : 'No shape is chosen.'; }) },
    tp_point: { for: 'Start the plan from your TP point (bring in what your tutor set for this lesson).', avail: { shown: '#tpStart' },
      steps: function(){ tpIn = false; return writes([
        { text: 'Press Start from your TP point, under Lesson shape.', aim: '#tpStart', done: function(){ if (tpInNow()) tpIn = true; return !!dialog() || tpIn; } },
        { text: 'You have already written in the stages, so the box asks first. Press Replace anyway, or Cancel.', aim: '.confirm-overlay .confirm-action',
          done: function(){ if (tpInNow()) tpIn = true; return !dialog(); }, skip: function(){ return !dialog(); } }
      ])(); }, end: after(function(){ return tpIn || tpInNow() ? 'It is in. The stage names, timings and interaction patterns are the ones your tutor set. Aims and procedure you had already written stayed.' : 'Nothing changed.'; }) },
    stage_name: { for: 'Name a stage of the lesson and say what it is for (stage name, stage aim).', avail: { shown: '#procBody .stg' },
      steps: writes([
        { text: 'Click Name this stage, the first box of the stage.', aim: function(){ return inRow(rowFor(function(r){ return empty(q('.t-stage', r)); }), '.t-stage'); },
          done: { focus: '#procBody .t-stage' }, skip: function(){ return focusIn('#procBody .t-stage') || focusIn('#procBody .t-aim'); } },
        { text: 'Type the name of the stage.', aim: function(){ return focusIn('#procBody .t-stage') ? active() : inRow(rowFor(function(){ return true; }), '.t-stage'); },
          done: { typed: '#procBody .t-stage', min: 3 }, settle: true, skip: function(){ return focusIn('#procBody .t-aim'); } },
        { text: 'Click the box under it, What this stage is for.', aim: function(){ return inRow(hereRow() || rowFor(function(r){ return empty(q('.t-aim', r)); }), '.t-aim'); },
          done: { focus: '#procBody .t-aim' }, skip: { focus: '#procBody .t-aim' } },
        { text: 'Write the stage aim.', aim: function(){ return focusIn('#procBody .t-aim') ? active() : inRow(rowFor(function(){ return true; }), '.t-aim'); },
          done: { typed: '#procBody .t-aim', min: 8 }, settle: true }
      ]), end: after('The stage is named. Its number and color show on the left.') },
    timing: { for: 'Set the minutes for a stage (timing, how long a stage takes).', avail: { shown: '#procBody .stg' },
      steps: writes([
        { text: 'Press the plus beside the minutes of the stage to add a minute. The minus takes one off. You can also type the minutes between them.',
          aim: function(){ return inRow(rowFor(function(r){ return empty(q('.t-time', r)); }), '.more'); },
          snap: function(){ return rows().map(function(r){ return (q('.t-time', r) || {}).value || ''; }).join('|'); },
          ok: function(s){ return rows().map(function(r){ return (q('.t-time', r) || {}).value || ''; }).join('|') !== s; } }
      ]), end: after(function(){ var t = (q('#total') || {}).textContent || ''; return t ? 'Set. The time budget above the procedure now reads ' + t.replace(/\s+/g, ' ').trim() + '.' : 'Set.'; }) },
    interaction: { for: 'Add the interaction pattern to a stage (pair work, group work, T to S, open class).', avail: { shown: '#procBody .iadd' },
      steps: writes([
        { text: 'Press add interaction on the stage. On a stage that has one already, it says edit.', aim: function(){ return inRow(rowFor(function(r){ return !(q('.t-int', r) || {}).value; }), '.iadd'); },
          done: menuOpen, skip: menuOpen },
        { text: 'Click the pattern, for example PW for pair work. Click it again to take it off.', aim: function(){ return h.firstSeen('#procBody .imenu button'); },
          snap: ints, ok: function(s){ return ints() !== s; } }
      ]), end: after('It is on the stage. A stage can have more than one pattern.') },
    procedure: { for: 'Write the procedure of a stage (what happens, step by step).', avail: { shown: '#procBody .t-proc' },
      steps: writes([
        { text: { desktop: 'Click the wide box to the right of the stage.', phone: 'Click the box under the stage\'s buttons.' },
          aim: function(){ return inRow(rowFor(function(r){ return empty(q('.t-proc', r)); }), '.t-proc'); },
          done: { focus: '#procBody .t-proc' }, skip: { focus: '#procBody .t-proc' } },
        { text: 'Write the procedure in short bullet points. Enter starts the next bullet.', aim: function(){ return focusIn('#procBody .t-proc') ? active() : inRow(rowFor(function(){ return true; }), '.t-proc'); },
          done: { typed: '#procBody .t-proc', min: 8 }, settle: true }
      ]), end: after('It is in. The stage\'s color lights up once its procedure is written.') },
    add_stage: { for: 'Add another stage to the lesson procedure (a new row).', avail: { shown: '#addRow' },
      steps: writes([
        { text: 'Press + Add stage, under the last stage.', aim: '#addRow', done: { count: '#procBody .stg' } }
      ]), end: after('A new stage is at the bottom.') },
    delete_stage: { for: 'Delete a stage from the lesson procedure (take out a row).', avail: function(){ return rows().length > 1; },
      steps: writes([
        { text: { desktop: 'Press the cross at the right of the stage\'s buttons. It shows when the pointer is over the stage. The stage goes at once, with what is written in it.',
                  phone: 'Press the cross at the right of the stage\'s buttons. The stage goes at once, with what is written in it.' },
          aim: function(){ var all = rows(), r = hereRow() || all[all.length - 1]; return inRow(r, '.del-btn'); },
          snap: function(){ return rows().length; }, ok: function(s){ return rows().length < s; } }
      ]), end: after('The stage is gone, and the others are numbered again.') },
    analysis_type: { for: 'Choose what the analysis is about: grammar, vocabulary or functional language.', avail: { shown: '#laToggle' },
      steps: writes([
        openLA,
        { text: 'Choose in the box What are you analyzing?, at the top of the analysis.', aim: '#typeSel',
          snap: function(){ return v('#typeSel'); }, ok: function(s){ return !!dialog() || v('#typeSel') !== s; } },
        { text: 'You have written in the analysis, and switching clears it. Press Switch anyway, or Cancel to keep it.', aim: '.confirm-overlay .confirm-action',
          done: function(){ return !dialog(); }, skip: function(){ return !dialog(); } }
      ]), end: after(function(){ return 'The analysis is set to ' + (((q('#typeSel') || {}).selectedOptions || [])[0] || {}).textContent + '.'; }) },
    analysis_write: { for: 'Write the language analysis (how do I do the analysis, where is it: the structure, marker sentence, meaning, form, pronunciation, vocabulary items).', avail: { shown: '#laToggle' },
      steps: writes([
        openLA,
        { text: function(){ return vocab() ? 'Click the first empty box in the vocabulary table. The heading of each column says what goes in it.' : 'Click the first empty box in the analysis. Its label is above it, and most boxes say inside what goes there.'; },
          aim: function(){ return vocab() ? firstEmpty('#vocabBody tr:not(.example) textarea') : firstEmpty('#blocks textarea'); },
          done: { focus: '#laSection textarea' }, skip: { focus: '#laSection textarea' } },
        { text: 'Write it in your own words.', aim: function(){ return focusIn('#laSection textarea') ? active() : null; }, done: { typed: '#laSection textarea', min: 8 }, settle: true }
      ]), end: after('It is in, and it saves by itself.') },
    add_block: { for: 'Add another structure, function or vocabulary item to the analysis.', avail: { shown: '#laToggle' },
      steps: writes([
        openLA,
        { text: function(){ var b = h.firstSeen('#addBlock, #addVocab'); return 'Press ' + ((b && b.textContent) || '+ Add another') + ', under the last one.'; },
          aim: '#addBlock, #addVocab', done: { count: '#blocks .blk, #vocabBody tr' } }
      ]), end: after(function(){ return vocab() ? 'There is a new empty row at the bottom of the table. The cross at the end of a row takes it out.' : 'There is a new one at the bottom. Remove, at its top right, takes it out again.'; }) },
    phonemic: { for: 'Type phonemic symbols (IPA, the phonemic chart, transcription).', avail: { shown: '#laToggle' },
      steps: writes([
        openLA,
        { text: function(){ return vocab() ? 'Click the box in the Vocab item column.' : 'Click the box under Phonetic transcription and stress.'; },
          aim: function(){ return vocab() ? firstEmpty('#vocabBody tr:not(.example) .v-item') : firstEmpty('#blocks .phon'); },
          done: { focus: '#laSection .phon' }, skip: { focus: '#laSection .phon' } },
        { text: 'Press the small /ə/ tab on the top right corner of the box. The symbols open under it. Or type a slash and carry on typing.', aim: '.ipakey',
          done: { shown: '.ipastrip' }, skip: { shown: '.ipastrip' } }
      ]), end: after('Click a symbol to put it in. Typing a slash and a letter offers the symbols it could be, too.') },
  };

  var facts = [
    function(){ return matOnly() ? 'For this TP this page is where you send your tutor the material for your lesson. Attach it under Materials, then press Send to your tutor, at the bottom left.'
      : 'This page is where you write the lesson plan and the language analysis for one TP. Work down the page: aims, problems, class profile, materials, then the stages. Language Analysis is under them. Last, press Turn in.'; },
    function(){ return turnedIn() ? 'This plan is turned in, so there is nothing more to do on this page. After you teach, the self-evaluation is next, from your home page.'
      : 'What to do next is any part not written yet. When every part is written, the last thing is Turn in, at the bottom left. Your tutor is not told it is ready until then.'; },
    'Your tutor\'s feedback is not on this page. It is on your home page, under Teaching practice feedback. The self-evaluation is on your home page too. Back, at the top left, goes there.',
    'The analysis asks at its top whether the language is the main aim of the lesson. Click Yes or No beside the question.',
    'There is no Save button. The plan saves by itself a moment after you type, and Saved automatically shows in the bottom bar.',
    'Turn in, at the bottom left, opens a box that says what it does and what is not filled in yet. Nothing is sent until you press the button in that box.',
    'A turned-in plan is locked. Take it back, at the top, makes it a draft again until the first teaching practice of that day starts. After that, ask your tutor to give it back to you.',
    'Your tutor\'s feedback page can show your plan while it is still a draft, marked Plan not turned in yet. Turning it in tells your tutor it is ready.',
    'The date and the lesson length fill themselves from the timetable when their boxes are empty. You can change them if the lesson moved. If the date and the timetable disagree, Turn in asks you to check, and still lets you turn in.',
    'Bring in last TP\'s action points, in Personal Aims, brings in only the points your tutor starred. Pressing it again brings them up to date and keeps what you wrote under each.',
    'Choosing a lesson shape renames the stages. A stage whose name changes loses its aim, time and interaction pattern. What you wrote in the procedure stays. No shape chosen, at the top of the list, clears the stage names and their aims.',
    'Start from your TP point shows only for TP1 and TP2, when your tutors have set the TP point, and only once the TP number box at the top has the number. From TP3 the plan is yours to build.',
    'A change made with a button (a lesson shape, Start from your TP point, an interaction pattern, a stage taken out) is saved with the next thing you type. Type in any box before you leave the page.',
    'The time budget, above Lesson Procedure, adds up the stages\' minutes against the lesson length and says what is spare or over.',
    function(){ return narrow() ? 'Before you teach, near the top, shows what is written and what is not yet. Nothing there is marked or blocked.'
      : window.innerWidth <= 1000 ? 'The bottom bar shows how many stages have their procedure written. Nothing there is marked or blocked.'
      : 'The words in the bottom bar (Aims, Problems, Class, Materials, Stages, Time) turn green as each part is written. Nothing there is marked or blocked.'; },
    function(){ return seen(q('#rehBox')) ? 'From your rehearsal, near the top, is what your group noticed when you rehearsed this lesson in micro-teaching.' : ''; },
    'Enter starts a new bullet in the boxes that use bullets. Each stage of the procedure takes short bullet points, one action a line.',
    'Language Analysis, under the procedure, opens the analysis sheet. Switching what you are analyzing clears what is typed in the analysis, and asks first.',
    'In any box of the plan or the analysis, type a slash and carry on typing, and the phonemic symbols show under the box. The small /ə/ tab at the top right of the box shows them all.',
    function(){ return driveOn() ? 'Attach material holds up to five files and one link. From this device and From my Google Drive both put the file on your own Google Drive. Each shows as a line with Open and Remove.'
      : 'Attach material holds up to five files and one link. A file from this device can be up to 2 MB; for a bigger one, put it on your own Drive and attach the link. Each shows as a line with Open and Remove.'; },
    'A materials link only you can open is refused. In Drive, set the file to Anyone with the link can view, then attach the link again.',
    'Share with the volunteer students works once a link or a file that reached Drive is attached. It puts your material on the students\' page. The other trainees and the tutors see it too. It stays open after you turn in, so you can stop sharing at any time.',
    function(){ return window.hubDemoLocked && window.hubDemoLocked() ? 'This is a demo course, so printing and downloading are turned off.' : 'Print / Save as PDF, in the bottom bar, makes the plan and the analysis into a document to print or save.'; },
    function(){ return matOnly() ? 'For this TP you send your material only, not a lesson plan. Send to your tutor, at the bottom left, sends it.' : 'Dictate is not on this page. The plan is written in your own words.'; },
    'See a worked example, at the top of the grammar or functional language analysis, shows a model. In the vocabulary table the first row is the example, and Hide the example row folds it away. The example is never part of your plan.',
    'Pressing Language Analysis again closes the analysis. Nothing in it is lost.'
  ];
  var tips = [
    { id: 'pl-enter', after: 'procedure', text: 'Enter starts the next bullet in the same stage, so one stage can hold several steps.' },
    { id: 'pl-ap', after: 'personal_aims', text: 'Bring in last TP\'s action points puts your tutor\'s starred points straight into Personal Aims.' },
    { id: 'pl-budget', after: 'timing', text: 'The time budget above Lesson Procedure says over by, in red, when the stages add up to more than the lesson.' },
    { id: 'pl-slash', after: 'analysis_write', text: 'Type a slash in the analysis and carry on typing: the phonemic symbols appear under the box.' },
    { id: 'pl-share', when: function(){ var b = q('#fShareVol'); return !!(b && !b.disabled && !b.checked); }, text: 'Share with the volunteer students, under Materials, puts your handout on their page before the lesson.' }
  ];
  return { trainee: {
    about: 'the trainee\'s "Lesson Plan & Language Analysis" page, where a trainee writes the plan for one teaching practice (aims, problems, class profile, materials, the lesson procedure stage by stage) and the language analysis, then turns it in to their tutor',
    guide: guide, facts: facts, tips: tips,
    names: function(){ return [v('#fName')]; },
    screen: {
      turned_in: turnedIn, take_back_locked: tbLocked, material_only: matOnly,
      stages: function(){ return rows().length; },
      stages_written: function(){ return rows().filter(function(r){ return !empty(q('.t-proc', r)); }).length; },
      main_aim_written: function(){ return said('#fMain') > 0; },
      time_over: function(){ var t = q('#total'); return !!(t && t.classList.contains('over')); },
      shape_chosen: function(){ return !!v('#fwSelect'); },
      tp_point_button: function(){ return seen(q('#tpStart')); },
      files_attached: files, link_attached: linkOn,
      shared_with_students: function(){ var b = q('#fShareVol'); return !!(b && b.checked); },
      analysis_open: laOpen, analysis_is_vocabulary: vocab,
      rehearsal_notes: function(){ return seen(q('#rehBox')); }
    }
  } };
});
