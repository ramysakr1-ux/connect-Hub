// The Hub's pages were written against localStorage. This shim keeps them
// that way and moves the truth to the store: before a page's own script runs
// it fills the browser's storage from the store (the trainee's own records,
// or the whole roster for a tutor), and every write a page makes to a known
// key is pushed back to the store a moment later. Open the site with no link
// and there is no course to read, so the page does not run at all: it is
// replaced by a note asking for the link (Ramy, 21 Sep 2026: "get rid of solo
// mode"). Before that, a linkless visit rendered a working one-browser tool
// that moved work by exported files.
//
// Each page's app script is a <script type="text/x-hub-app"> block; it is
// run once the preload has finished.
(function(){
  /* A card drawn as a preview inside Course admin (invite.html ?preview=):
     no link, no boot, no gate, no writes. */
  if (window.HUB_PREVIEW) { window.HubMode = ''; return; }
  var S = window.HubStore;
  // Assessor mode (Ramy, 20 Sep 2026): boots like a tutor, writes nothing.
  var mode = !S ? '' : S.isTutor() ? 'tutor' : S.isAssessor() ? 'assessor' : S.isTrainee() ? 'trainee' : (S.isVolunteer && S.isVolunteer()) ? 'volunteer' : '';
  window.HubMode = mode;
  /* AN ASSESSOR ALWAYS HAS A WAY BACK (Ramy, 21 Oct 2026: "they don't know how this thing works... they
     should be able to easily get back"). On every page an assessor opens from the pack, a clear forest
     pill at the top goes back to it. Only for the assessor; the pack itself does not need it, and nor
     does the invitation card (23 Oct 2026): it is the way in, and the pill sat beside the card and
     pushed it off center. */
  if (mode === 'assessor' && !/(12_assessor_pack|invite)\.html/.test(location.pathname)) {
    var addWayBack = function(){
      if (!document.body || document.getElementById('hubAkBack')) return;
      var a = document.createElement('a');
      a.id = 'hubAkBack'; a.href = '12_assessor_pack.html'; a.textContent = 'Back to the assessor pack';
      a.style.cssText = 'display:inline-block;margin:14px 0 0 16px;padding:9px 16px;border-radius:999px;background:#1E3B2F;color:#fff;font:700 0.86rem Karla,Helvetica,sans-serif;text-decoration:none;box-shadow:0 1px 2px rgba(35,34,32,.08),0 6px 16px rgba(35,34,32,.1);position:relative;z-index:5;';
      document.body.insertBefore(a, document.body.firstChild);
      /* One way back, not two: the page's own back link to a dashboard or to the
         pack sat under the pill saying the same thing (assessor walk, 24 Oct 2026).
         A back link to somewhere else, such as the grades from a report, stays. */
      var st = document.createElement('style');
      st.textContent = 'a.back[href^="12_assessor_pack"],a.back[href^="5_tutor_dashboard"],a.back[href^="index.html"],a.back[href^="6_centre_admin"]{display:none !important;}';
      document.head.appendChild(st);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addWayBack); else addWayBack();
  }
  var TRAINEE_KEYS = { 'chub:pfKept':'pfKept', 'chub:plan':'plan', 'chub:selfeval':'selfeval', 'chub:feedback':'feedback', 'connect_assignment_submissions_v1':'assignments', 'chub:tpHistory':'tpHistory', 'chub:tracker':'tracker', 'connect_observations_v1':'observations', 'chub:links':'links', 'chub:celta5':'celta5', 'chub:celta5t':'celta5t', 'chub:agreement':'agreement', 'connect_fol_interview_v1':'interview', 'chub:notebook':'notebook', 'chub:about':'about' };  // notebook (25 Oct 2026): the trainee's own, private; the store never hands it to a tutor
  var TUTOR_ONLY = { feedback:1, tpHistory:1, tracker:1, links:1, celta5t:1 }; // links: a trainee's private links, the tutor's to write; celta5t: the tutors' half of the CELTA 5
  // staffLinks -- about a trainee, for staff only -- has no trainee key at all: the store never hands it to a trainee's token
  var COURSE_KEYS = { 'connect_assignment_wording_v2':'wording', 'connect_course_settings':'settings', 'connect_observation_wording_v1':'observations', 'connect_timetable_v1':'timetable', 'connect_tp_points_v1':'tppoints', 'connect_volunteers_v1':'volunteers', 'connect_marking_guidance_v1':'guidance' };
  var origSet = localStorage.setItem.bind(localStorage), origRemove = localStorage.removeItem.bind(localStorage);
  var origGet = localStorage.getItem.bind(localStorage);
  /* WHAT DOES NOT FIT IS KEPT IN THE PAGE (Ramy, 30 Nov 2026: Lite would not open in Safari). Safari lets a site keep
     about 5 MB in the browser and Chrome about 10. C/21's roster alone is 2.4 MB of text, the course another 0.6, and
     Safari counts every character twice: the course did not fit, the write threw, and the page stayed on "Checking your
     link..." for good. A value that does not fit is now kept in this page's memory, and read back from there by Lite
     and by the page, so the page opens and works as usual. Only that value is not in the browser's own copy, so the
     next open asks the store for it again. */
  /* SAFARI COUNTS ONE FOREIGN LETTER AS DOUBLE THE WHOLE TEXT (measured 30 Nov 2026). Safari and Chrome both let a site
     keep about 4.5 million characters. But in Safari a text holding even one character outside plain Latin (the Turkish
     dotless i in a name, a curly quote in feedback) is counted at two bytes a character, all of it: 2 million fit, not
     4.5. So a value that does not fit is written again with those characters spelled out the way JSON allows
     (ı), which reads back as exactly the same record and holds only plain characters, and Safari then counts it
     once. If it still does not fit, the big values already kept are rewritten the same way to make room. Only then is
     it kept in the page's memory. Nothing changes in a browser where everything fits. */
  var MEM = {};
  var full = function(e){ return !!e && (e.name === 'QuotaExceededError' || e.code === 22 || e.code === 1014 || /quota/i.test(String(e.message || ''))); };
  var WIDE = /[\u0080-￿]/, WIDE_G = /[\u0080-￿]/g;
  var spell = function(v){ return v.replace(WIDE_G, function(c){ return '\\u' + ('000' + c.charCodeAt(0).toString(16)).slice(-4); }); };
  /* the same JSON in plain characters, as a string the browser holds one byte a character; null when there is nothing to gain */
  var plain = function(v){
    v = String(v);
    if (!/^[\[{"]/.test(v) || !WIDE.test(v)) return null;
    var e = spell(v);
    try { var u = new Uint8Array(e.length); for (var i = 0; i < e.length; i++) u[i] = e.charCodeAt(i); return new TextDecoder('ascii').decode(u); }
    catch (er) { try { return JSON.parse(JSON.stringify(e)); } catch (er2) { return e; } }
  };
  var rawSet = origSet, rawRemove = origRemove, rawGet = origGet;
  var makeRoom = function(but){
    var big = [];
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k === but || !/^(connect_|chub[:_]|hub:)/.test(k)) continue; var v = rawGet(k) || ''; if (v.length > 20000 && WIDE.test(v)) big.push([k, v]); } } catch (e) {}
    big.sort(function(a, b){ return b[1].length - a[1].length; });
    big.forEach(function(kv){ var n = plain(kv[1]); if (!n) return; try { rawRemove(kv[0]); rawSet(kv[0], n); } catch (e) { MEM[kv[0]] = kv[1]; shelve(kv[0]); } });
    return big.length;
  };
  /* write k, whatever it takes: as it is, then in plain characters, then after making room, then in the page's memory */
  var keep = function(set, remove, k, v){
    try { set(k, v); delete MEM[k]; if (k !== 'hub:mem') unshelve(k); return; } catch (e) { if (!full(e)) throw e; }
    var n = plain(v);
    if (n) { try { set(k, n); delete MEM[k]; unshelve(k); return; } catch (e1) { if (!full(e1)) throw e1; } }
    if (makeRoom(k)) { try { set(k, n || v); delete MEM[k]; unshelve(k); return; } catch (e2) { if (!full(e2)) throw e2; } }
    MEM[k] = String(v); try { remove(k); } catch (e3) {}   /* never an older copy left to be read */
    shelve(k);
  };
  /* THE BIGGER SHELF (Ramy, 8 Dec 2026: on C/21 a tutor's feedback form for a trainee's TP7 opened empty; "do the proper
     cure too"). What did not fit above lived only in this page's memory, so the next page opened without it: C/21's
     trainees, and a feedback form that said "Nothing turned in yet". It is now also kept in the browser's other store
     (IndexedDB), which holds far more, and the next page reads it back from there before it is drawn.
     hub:mem lists each key kept there, with a stamp that changes on every write; the shelf keeps the same stamp beside the
     value. A page takes the shelf's copy only when the two stamps agree, so a write that never reached the shelf (a tab
     closed at once, another tab writing too) is never read as current: that page waits for the store, as on a first open. */
  var SHELF_DB = 'lite-shelf', SHELF_WAIT = {}, shelfOpen = null, MY_STAMP = {};
  function memMap(){ try { var m = JSON.parse(rawGet('hub:mem') || '{}'); return m && typeof m === 'object' && !Array.isArray(m) ? m : {}; } catch (e) { return {}; } }
  function memPut(k, st){ try { var m = memMap(); if (st == null) { if (!(k in m)) return false; delete m[k]; } else m[k] = st;
    if (Object.keys(m).length) rawSet('hub:mem', JSON.stringify(m)); else rawRemove('hub:mem'); return true; } catch (e) { return false; } }
  function shelf(){
    if (!shelfOpen) shelfOpen = new Promise(function(res, rej){
      try { var r = indexedDB.open(SHELF_DB, 1);
        r.onupgradeneeded = function(){ r.result.createObjectStore('kv'); };
        r.onsuccess = function(){ res(r.result); }; r.onerror = function(){ rej(r.error); }; r.onblocked = function(){ rej(new Error('blocked')); };
      } catch (e) { rej(e); }
    });
    return shelfOpen;
  }
  function shelfDo(mode, fn){ return shelf().then(function(db){ return new Promise(function(res, rej){
    var t = db.transaction('kv', mode), q = fn(t.objectStore('kv'));
    t.oncomplete = function(){ res(q && q.result); }; t.onerror = t.onabort = function(){ rej(t.error); };
  }); }); }
  /* the stamp first, then the value: until the value is on the shelf the two disagree, and nobody reads it */
  function shelve(k){
    var st = Date.now().toString(36) + '.' + Math.floor(Math.random() * 1e9).toString(36);
    /* a stamp that cannot be noted leaves no list to trust: the next page waits for the store */
    MY_STAMP[k] = st; if (!memPut(k, st)) { try { rawRemove('hub:mem'); } catch (e) {} } try { rawSet('lite-shelf', '1'); } catch (e) {}
    clearTimeout(SHELF_WAIT[k]); SHELF_WAIT[k] = setTimeout(function(){ shelfFlush(k); }, 400);
  }
  function shelfFlush(k){
    clearTimeout(SHELF_WAIT[k]); delete SHELF_WAIT[k];
    if (!Object.prototype.hasOwnProperty.call(MEM, k)) return;
    var v = MEM[k], st = MY_STAMP[k];
    try { shelfDo('readwrite', function(o){ o.put({ v: v, st: st }, k); }).catch(function(){}); } catch (e) {}
  }
  function unshelve(k){
    delete MY_STAMP[k]; clearTimeout(SHELF_WAIT[k]); delete SHELF_WAIT[k];
    if (!memPut(k, null)) return;
    try { shelfDo('readwrite', function(o){ o.delete(k); }).catch(function(){}); } catch (e) {}
  }
  /* read back into this page what is on the shelf; true only when every key came back with its stamp. An answer later
     than four seconds is not used at all: by then the page is asking the store, and an old copy must not land over its answer. */
  function shelfLoad(keys){
    var m = memMap(), done = false;
    return new Promise(function(res){
      var finish = function(ok){ if (done) return; done = true; res(ok); };
      setTimeout(function(){ finish(false); }, 4000);
      shelfDo('readonly', function(o){ var out = {}; keys.forEach(function(k){ var q = o.get(k); q.onsuccess = function(){ out[k] = q.result; }; }); return { result: out }; })
        .then(function(out){
          if (done) return;
          var ok = keys.every(function(k){ var r = out[k]; return !!r && r.st === m[k] && typeof r.v === 'string'; });
          if (ok) keys.forEach(function(k){ MEM[k] = out[k].v; });
          finish(ok);
        }, function(){ finish(false); });
    });
  }
  window.addEventListener('pagehide', function(){ Object.keys(SHELF_WAIT).forEach(shelfFlush); });
  /* NOTHING LEFT BEHIND (Ramy, 8 Dec 2026: "yes, add that"). Signing out empties this browser's copy, and the shelf goes
     with it, so a shared computer keeps no course. lite-shelf (outside the hub:, chub: and connect_ names that signing
     out takes away) says the shelf has been used; a page that finds it set and nothing listed in hub:mem empties the
     shelf, so a copy is never left there however the browser's copy was emptied. */
  function shelfWipe(){
    Object.keys(SHELF_WAIT).forEach(function(k){ clearTimeout(SHELF_WAIT[k]); delete SHELF_WAIT[k]; }); MY_STAMP = {};
    try { rawRemove('hub:mem'); } catch (e) {}
    var gone = function(){ try { rawRemove('lite-shelf'); } catch (e) {} };
    try { shelfDo('readwrite', function(o){ o.clear(); }).then(gone, function(){}); } catch (e) {}
  }
  try { if (rawGet('lite-shelf') && !Object.keys(memMap()).length) shelfWipe(); } catch (e) {}
  origSet = function(k, v){ keep(rawSet, rawRemove, k, v); };
  origRemove = function(k){ delete MEM[k]; rawRemove(k); unshelve(k); };
  origGet = function(k){ return Object.prototype.hasOwnProperty.call(MEM, k) ? MEM[k] : rawGet(k); };
  (function(){
    var pGet0 = Storage.prototype.getItem;
    Storage.prototype.getItem = function(k){ if (this === localStorage && Object.prototype.hasOwnProperty.call(MEM, k)) return MEM[k]; return pGet0.call(this, k); };
  })();
  var snapshot = {};   // tutor mode: token -> kind -> json, what the store holds
  var pill;

  function status(text, kind){
    if (kind === 'demo' && window.HubStore && HubStore.isTemplate && HubStore.isTemplate()) text = 'Trainee view \u00b7 nothing is saved';
    /* A page that saves nothing (the invitation card) never says it saved:
       <body data-sync-quiet>. Errors still show (20 Oct 2026: the card's
       corner read "Saved as you go" on a page with nothing to save). */
    if (document.body && document.body.hasAttribute('data-sync-quiet') && (kind === 'ok' || kind === 'busy' || kind === 'demo')) return;
    /* A pinned demo course says so on the pill, so nobody reading a demo
       wonders why "today" is a Tuesday in March. */
    /* On a phone the pill says it in fewer words (10 Oct 2026: the bars at the
       foot of the plan took a quarter of an iPhone's screen). */
    var narrow = false; try { narrow = window.matchMedia('(max-width:560px)').matches; } catch (e) {}
    /* A page whose work waits for its own Save button says so instead of
       "saved as you go" (the assignment editor, 11 Oct 2026): <body
       data-sync-ok="..." data-sync-ok-short="...">. */
    if (text === 'Live \u2014 saved to the course as you go' && document.body && document.body.dataset.syncOk) text = narrow ? (document.body.dataset.syncOkShort || document.body.dataset.syncOk) : document.body.dataset.syncOk;
    /* Shorter everywhere (Ramy, 19 Oct 2026: "unnecessarily big"). */
    if (text === 'Live \u2014 saved to the course as you go') text = 'Saved as you go';
    /* SAY WHAT TO DO (Ramy, 26 Nov 2026: "it'd be good to get a clear warning that they should wait until it is saved ...
       flash something that now it's saved, like it's safe to leave"). While a save is out the pill says to stay; when the
       course has it, that it is safe to leave; a save that failed says to stay, with the reason after it. */
    if (kind === 'busy' && text === 'Saving\u2026') text = narrow ? 'Saving\u2026 stay here' : 'Saving\u2026 stay on this page';
    if (kind === 'ok' && text === 'Saved to the course') text = 'Saved. Safe to leave.';
    if (kind === 'error' && /^Not saved \u2014 /.test(text)) text = 'Not saved yet. Stay on this page. ' + text.replace(/^Not saved \u2014 /, '');
    try { var cs0 = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}; if (cs0.demoToday && kind === 'ok' && !/^Demo/.test(text)) { text = narrow ? (text === 'Saved as you go' ? 'Saved' : text) + ' \u00b7 Demo ' + cs0.demoToday : text + ' \u00b7 Demo, today is ' + cs0.demoToday; kind = 'demo'; } } catch (e) {}
    /* Until the page has measured its bar (hubReserveForBar, once the app has
       run), the pill sat at the corner -- on top of Turn in for the whole of
       "Loading from the course..." (10 Oct 2026). It measures the bar itself
       the first time; the page's own fit takes over from there. */
    try {
      var root = document.documentElement;
      if (!root.style.getPropertyValue('--sync-bottom')) {
        var bar0 = document.querySelector('.actionbar');
        if (bar0 && getComputedStyle(bar0).position === 'fixed') { var h0 = bar0.getBoundingClientRect().height; if (h0 > 0) root.style.setProperty('--sync-bottom', Math.ceil(h0 + 14) + 'px'); }
      }
    } catch (e) {}
    if (!pill){ pill = document.createElement('div'); pill.id = 'hubSync'; pill.style.cssText = 'position:fixed;left:14px;bottom:var(--sync-bottom,14px);z-index:900;font:700 13.5px/1.25 Karla,sans-serif;padding:10px 15px;border-radius:999px;background:oklch(37.5% 0.058 195);color:#fff;opacity:1;pointer-events:none;transition:opacity .3s;box-shadow:0 6px 18px rgba(0,0,0,.14);max-width:calc(100vw - 28px);'; document.body.appendChild(pill); }
    pill.textContent = text; pill.style.background = kind === 'error' ? '#7A2E2E' : kind === 'busy' ? '#6B6963' : '#1E3B2F';
    /* the mark turns beside anything Lite is waiting on (21 Oct 2026) */
    if (kind === 'busy' && window.hubSpinner) { pill.insertAdjacentHTML('afterbegin', window.hubSpinner(14)); pill.style.display = 'inline-flex'; pill.style.alignItems = 'center'; pill.style.gap = '7px'; }
    pill.style.opacity = '1'; pill.style.fontSize = narrow ? '12.5px' : '13.5px';
    if (kind === 'ok' || kind === 'demo') setTimeout(function(){ if (pill.textContent === text) pill.style.opacity = '0'; }, kind === 'demo' ? 4000 : (text === 'Saved. Safe to leave.' ? 4000 : 1800));
    if (kind === 'demo') pill.style.background = 'oklch(52% 0.098 70)';   // gold: a demo, and it stays up
  }
  function parse(v){ try { return JSON.parse(v); } catch (e) { return null; } }
  function runApp(){
    var blocks = Array.prototype.slice.call(document.querySelectorAll('script[type="text/x-hub-app"]'));
    blocks.forEach(function(b){ var el = document.createElement('script'); el.textContent = b.textContent; b.parentNode.replaceChild(el, b); });
    document.dispatchEvent(new Event('hub:ready'));
  }

  // No link, no course. Every screen answers the same way rather than rendering
  // an empty shell of itself, and the page's own script never runs.
  /* Shutting the screen down before the gate paints over it.
   *
   * gate() replaced document.body and left everything else running. The
   * screen's own intervals kept ticking and its document-level listeners kept
   * firing against elements that no longer existed -- "Cannot set properties
   * of null (setting 'textContent')" from a handler writing to a status line
   * that had just been deleted. Harmless in that the page was already a dead
   * end, but a page that is dead should stop moving (24 Sep 2026).
   *
   * Three things end it, and none of them hides an error:
   *   1. every timer the page set, so nothing ticks;
   *   2. a capture-phase damper, so an event never reaches the screen's own
   *      handlers -- capture on document runs before anything the screens
   *      registered, and stopImmediatePropagation ends it there. The banner is
   *      let through, because it is the one thing still meant to work;
   *   3. a brand-new <body>, so nothing holds a live reference into the old
   *      one.
   */
  var STOPPED = false;
  function shutdown(){
    if (STOPPED) return; STOPPED = true;
    try {
      var last = setTimeout(function(){}, 0);
      for (var i = 1; i <= last; i++) { clearTimeout(i); clearInterval(i); }
    } catch (e) {}
    try {
      ['focusin','focusout','keydown','keyup','keypress','input','change',
       'click','mousedown','mouseup','paste','drop','submit'].forEach(function(t){
        document.addEventListener(t, function(e){
          var n = e.target;
          if (n && n.closest && n.closest('#hubUnsaved')) return;   // the banner still works
          e.stopImmediatePropagation();
        }, true);
      });
    } catch (e) {}
    try {
      if (document.body) document.documentElement.replaceChild(document.createElement('body'), document.body);
    } catch (e) {}
  }

  /* A PIN refusal (v87). The invitation card never asks, so for it the link
     is fine: the card says the link also has a PIN and stays drawn. On a
     course page the sheet has already asked: three wrong tries, or Not now,
     and the page gates with the way out, which is a new link from course
     admin, not another guess. */
  function pinRefused(err){
    if (window.HUB_NO_PIN_PROMPT) { try { document.body.dataset.pin = '1'; status('This link has a PIN \u2014 the page behind Open asks for it', 'ok'); } catch (e) {} return 'pin'; }
    gate(err.message === 'Wrong PIN'
      ? 'The PIN did not match three times. If you remember it, reload the page and try again. If not, ask your course admin for a new link; it lets you choose a PIN again.'
      : 'This link needs its PIN. Reload the page to type it.');
    return 'gated';
  }
  function gate(reason){
    shutdown();
    /* The heading is neutral and the store's reason, under it, says which:
       "not on the course" (a link that never was), "no longer opens the
       course" (a volunteer taken off the register), an expired assessor link.
       It said "This link no longer opens the course" for all of them, which is
       wrong for a link that never worked (bug walk, 10 Oct 2026). */
    /* A page may offer a front page for somebody who has no link at all
       (index.html does, through hub-front.js, 3 Oct 2026). A link that has
       STOPPED working carries a reason and always gets the plain refusal:
       that is news, not an invitation. */
    if (!reason && typeof window.hubNoLink === 'function') { window.hubNoLink(); return; }
    /* A COURSE THAT HAS ENDED IS NOT A BROKEN LINK (Ramy, 9 Dec 2026: "I also want to see like whether everyone gets
       the message or something when they try to log into Light after they've lost access"; shown this card, "yes,
       build both and show me"). The store's refusals for a finished course ("This course has ended. Its links stopped
       working when the course finished.", "This course has ended and is closed.", "This assessor link expired on
       <date>") got the broken-link card: a heading that read as a fault, and two lines ("Open the page from that link
       and everything appears", "Lost it? ...") that stop being true once a course is over. Now the card says the
       course has ended, and where to go next. A trainee goes to their portfolio, by the link this browser already
       holds: the trainee's read carries it for the course's last three days (settings.portfolio), and "I've kept the
       link" keeps it (chub:pfKept). A browser without it points to the email the center sent when the course ended.
       A tutor goes to the course owner, who can open the course again. Only a copy that belongs to this very link is
       read (hub:booted), so nobody is handed somebody else's folder. */
    var tutorsClosed = !!reason && /closed this course for the tutors/i.test(String(reason));   /* Course admin's switch (9 Dec 2026) */
    var ended = !!reason && (/has ended|expired on/i.test(String(reason)) || tutorsClosed);
    var x = function(t){ return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
    var folder = '', centre = '';
    if (ended && mode === 'trainee') {
      var mine = false; try { mine = localStorage.getItem('hub:booted') === identity; } catch (e0) {}
      if (mine) {
        try { var kraw = localStorage.getItem('chub:pfKept') || '', kv = kraw; try { kv = JSON.parse(kraw); } catch (e1) {}
          folder = (kv && typeof kv === 'object') ? String(kv.href || '') : String(kv || ''); } catch (e2) {}
        try { var ecs = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {};
          if (!folder) folder = String(ecs.portfolio || ''); centre = String(ecs.centreName || '').trim(); } catch (e3) {}
      }
      if (!/^https:\/\/(drive|docs)\.google\.com\//.test(folder)) folder = '';
    }
    var P = 'font-size:0.92rem;line-height:1.65;color:#55524c;margin:0;';
    var head = !reason ? 'Open your course link' : !ended ? 'The course could not be opened from this link' : mode === 'trainee' ? 'Your course has ended' : tutorsClosed ? 'This course is closed' : 'This course has ended';
    var next = !ended
      ? '<p style="' + P + '">This page reads one course, through the link your center sent you. Trainees have their own personal link, tutors share the tutor link, and an assessor has a read-only one. Open the page from that link and everything appears.</p>'
        + '<p style="' + P + 'margin-top:14px;">Lost it? Your course admin can send it again from the Roster and links tab.</p>'
      : mode === 'trainee'
        ? '<p style="' + P + '">Your teaching practices and assignments are in your portfolio.' + (folder ? '' : ' The link to it is in the email from ' + x(centre || 'your center') + '.') + '</p>'
          + (folder ? '<p style="margin:20px 0 0;"><a href="' + x(folder) + '" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 22px;border-radius:10px;background:var(--teal,#1f5f5b);color:#fff;font-family:Karla,Helvetica,sans-serif;font-weight:700;font-size:0.95rem;text-decoration:none;">Open your portfolio</a></p>' : '')
      : mode === 'tutor' ? '<p style="' + P + '">' + (tutorsClosed ? 'Ask the course admin to open it again.' : 'Ask the course owner to open it again.') + '</p>'
      : '';
    /* In the notebook (Ramy, 21 Oct 2026: it "doesn't match what we have now"): the Bright White page,
       a white card with the shadow, ink text, the cream mark. It used to be the old beige. */
    document.documentElement.style.background = '#F3F3F7';
    document.body.style.cssText = 'margin:0;background:#F3F3F7;min-height:100vh;';
    document.body.innerHTML =
      '<div style="max-width:560px;margin:14vh auto 40px;padding:30px 28px 28px;background:#fff;border-radius:16px;box-shadow:0 1px 2px rgba(35,34,32,.06),0 10px 30px rgba(35,34,32,.08);font-family:Karla,Helvetica,sans-serif;color:#232220;box-sizing:border-box;width:calc(100% - 32px);">'
      + '<div style="display:flex;align-items:center;gap:9px;margin-bottom:26px;">'
      + '<span style="width:30px;height:30px;border-radius:7px;background:#f8f6f1;box-shadow:inset 0 0 0 1px oklch(85% 0.02 80);display:inline-flex;align-items:center;justify-content:center;">'
      + '<svg viewBox="8 28 104 64" width="20" height="12" fill="none">'
      + '<path d="M56.1 42.2 A 24 24 0 1 0 56.1 77.8" stroke="#a8803f" stroke-width="13" stroke-linecap="round"></path>'
      + '<path d="M96.1 42.2 A 24 24 0 1 0 96.1 77.8" stroke="#2b2218" stroke-width="13" stroke-linecap="round"></path>'
      + '</svg></span>'
      + '<span style="position:relative;display:inline-block;">'
      + '<span style="font-family:Instrument Serif,Georgia,serif;font-style:italic;font-size:21px;line-height:0.85;color:#a8803f;">Connect</span>'
      + '<span style="position:absolute;left:1px;top:100%;margin-top:2px;font-family:Instrument Sans,Karla,sans-serif;font-weight:600;font-size:8px;line-height:1;letter-spacing:0.24em;text-transform:uppercase;">Lite</span>'
      + '</span></div>'
      + '<h1 style="font-family:Newsreader,Georgia,serif;font-weight:400;font-size:2rem;line-height:1.2;margin:0 0 12px;color:#232220;">' + head + '</h1>'
      + (reason ? '<p style="font-size:0.92rem;line-height:1.65;color:#7A2E2E;font-weight:700;margin:0 0 14px;">' + String(reason).replace(/[<&]/g, ' ') + '</p>' : '')
      + next
      + '</div>';
    /* This page has just been wiped. If anything of this person's is unsaved,
       that is the single most important thing on the screen. */
    try { showUnsaved(); } catch (e) {}
  }

  // ---- write-through --------------------------------------------------------
  // Writes are queued for 600 ms and sent together. A page that writes and
  // then navigates in the same breath ('Start next TP' clears three keys and
  // goes home) would lose them, so on pagehide whatever is still queued goes
  // out as beacons, which the browser delivers after the page is gone.
  var queue = {}, timer = null;
  // Unconfirmed writes are kept in the browser until the store has answered,
  // so a write handed to the beacon as a page closed is re-sent by the next
  // page, and a boot never overwrites a record this browser has changed but
  // the store has not confirmed yet (the cache-first race, 20 Sep 2026).
  /* A DEMO COURSE IS PRIVATE TO EACH VISIT (Ramy, 19 Oct 2026: "if I'm going to
     share this with other people, are they going to type over each other?").
     A demo course (one with a pinned demo date) is read from the store as
     usual, but nothing is ever sent back: each write is kept in THIS TAB's
     session storage, laid over the course on every page of the visit, and
     gone when the tab closes. The next visit starts from the clean demo.
     hub-store.js refuses the writes that do not come through here (emails,
     uploads, roster changes). */
  /* the trainee view (Maya, 12 Nov 2026) is private to the tab in the same way: read from the store, nothing sent back */
  function demoNow(){ try { if (window.HubStore && HubStore.isTemplate && HubStore.isTemplate()) return true; var c = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}; return !!c.demoToday; } catch (e) { return false; } }
  var DEMO = demoNow();
  window.HUB_DEMO = DEMO;
  function demoSession(){ try { return sessionStorage.getItem('hub:demoVisit') === '1'; } catch (e) { return false; } }
  function LS(){ return DEMO ? sessionStorage : localStorage; }
  var LEDGER = 'hub:pending:' + mode + ':' + (!S ? '' : mode === 'tutor' ? S.key() : mode === 'assessor' ? S.assessorKey() : mode === 'volunteer' ? S.volunteerToken() : S.token());
  /* A DEMO VISIT ENDS WITH THE TAB, OR AFTER AN HOUR LEFT ALONE (Ramy, 25 Oct 2026: "both demos should
     reset"). A tab left open overnight opens clean the next morning: the visit's writes, its ledger and
     the visitor's name go, and the boot waits for the clean course as on a first open. */
  if (DEMO) { try {
    var seen = +sessionStorage.getItem('hub:demoSeen') || 0;
    if (seen && Date.now() - seen > 3600000) { ['hub:demoVisit', 'hub:demoName', LEDGER].forEach(function(k){ sessionStorage.removeItem(k); }); }
    sessionStorage.setItem('hub:demoSeen', String(Date.now()));
    /* A NEW DEMO VISIT STARTS FROM NOTHING (Ramy, 25 Oct 2026: "every time I try to walk after spending hours fixing
       everything... nothing seems to be fixed... for all of them, and also reset for me, with the 1 hour rule"). The
       boot replaces the course's records, but pages keep their own memory in this browser too: what was dismissed,
       which envelope was opened, a draft, the tutors' notebook, and (until today) a past visit's TP history. So the
       first page of a visit -- a new tab, or the same tab after an hour left alone -- forgets everything Lite kept
       here except the link itself and anything a REAL course still has waiting to be sent, and the boot below
       waits for the clean course. Every person and every role, on every demo; a real course never comes here. */
    if (!demoSession()) {
      var KEEP = /^(hub:(t|k|a|v|o|p|kpin|pin|apin|adminSet)$|hub:o:|hub:pending:|hub:unsaved:|chub:tutorName$|chub:nameFor:|chub:passDays$|chub:card|chub:installHintDone$|mk:)/;
      var gone = [];
      for (var gi = localStorage.length - 1; gi >= 0; gi--) { var gk = localStorage.key(gi); if (gk && !KEEP.test(gk) && /^(chub[:_]|connect_|hub:)/.test(gk)) gone.push(gk); }
      gone.forEach(function(k){ try { origRemove(k); } catch (e) {} });
    }
    /* the name the visitor typed on the card is theirs at once, before the boot confirms it */
    if (mode === 'trainee') { var dn0 = sessionStorage.getItem('hub:demoName') || ''; if (dn0) { origSet('hub:name', dn0); var me0 = parse(origGet('hub:me')) || {}; me0.name = dn0; origSet('hub:me', JSON.stringify(me0)); } }
  } catch (e) {} }
  function ledger(){ return parse((function(){ try { return LS().getItem(LEDGER); } catch (e) { return null; } })()) || {}; }
  function ledgerSet(l){ try { var st = LS(); if (Object.keys(l).length) { if (st === localStorage) origSet(LEDGER, JSON.stringify(l)); else st.setItem(LEDGER, JSON.stringify(l)); } else { if (st === localStorage) origRemove(LEDGER); else st.removeItem(LEDGER); } } catch (e) {} }
  function remember(id, job){ var l = ledger(); l[id] = job; ledgerSet(l); }
  function confirmed(id){ var l = ledger(); if (l[id]) { delete l[id]; ledgerSet(l); } unnote(id); }

  /* WHAT DID NOT SAVE, kept apart from the ledger and outliving the page.
   *
   * Found 24 Sep 2026 on Ramy's own live course, with a real cohort two weeks
   * away. flush() used to read: if the error was not marked `transient`, call
   * confirmed(id) -- which DELETES the job from the ledger -- and rethrow. Only
   * TRANSPORT failures are marked transient (hub-store: timed out, could not
   * reach, did not answer as JSON). Everything the Apps Script returns as a
   * JSON error is therefore "permanent", so the write was thrown away and the
   * ledger was left EMPTY, which is indistinguishable from having saved. The
   * one signal was the sync pill reading "Not saved -- ...", on a page the
   * boot's gate() had already replaced. A tutor's feedback could go that way
   * in silence.
   *
   * So a rejected write now leaves a record that survives the page, the tab
   * and the browser being closed, and says so on screen until it saves or the
   * person dismisses it. The job also stays in the ledger to be retried on the
   * next page -- up to RETRIES, because an error that really is permanent
   * (a trainee removed from the course) must not be re-sent for ever. After
   * that it stops being sent and the record stays, which is the honest state:
   * this did not save, and nothing is still trying. */
  var UNSAVED = 'hub:unsaved:' + mode + ':' + (!S ? '' : mode === 'tutor' ? S.key() : mode === 'assessor' ? S.assessorKey() : mode === 'volunteer' ? S.volunteerToken() : S.token());
  var RETRIES = 3;
  function unsaved(){ return parse((function(){ try { return localStorage.getItem(UNSAVED); } catch (e) { return null; } })()) || {}; }
  function unsavedSet(u){ try { if (Object.keys(u).length) origSet(UNSAVED, JSON.stringify(u)); else origRemove(UNSAVED); } catch (e) {} }
  function note(id, job, err){
    var u = unsaved();
    var prev = u[id] || { tries: 0 };
    u[id] = { what: describe(job), message: (err && err.message) || String(err || 'refused'),
              at: Date.now(), tries: (prev.tries || 0) + 1, job: job };
    unsavedSet(u);
    return u[id].tries;
  }
  function unnote(id){ var u = unsaved(); if (u[id]) { delete u[id]; unsavedSet(u); showUnsaved(); } }
  /* Named for the person reading it, not for the wire. */
  function describe(job){
    var kind = job && job.kind;
    return ({ plan: 'a lesson plan', selfeval: 'a self-evaluation', feedback: 'tutor feedback',
              tpHistory: 'the teaching practice record', assignments: 'assignment work', observations: 'observation tasks', links: 'a trainee\u2019s links', staffLinks: 'a staff-only link', celta5: 'the CELTA 5', celta5t: 'the CELTA 5',
              tracker: 'the tracker', settings: 'the course settings', notebook: 'your notebook',
              wording: 'the assignment wording', roster: 'the roster' })[kind] || 'a change';
  }
  // Which storage key a queued job stands for, so a boot can leave it alone.
  function keyOfJob(id){
    if (id.indexOf('t:') === 0) { var kind = id.slice(2); for (var k in TRAINEE_KEYS) if (TRAINEE_KEYS[k] === kind) return k; }
    if (id.indexOf('c:') === 0) { var ck = id.slice(2); for (var c in COURSE_KEYS) if (COURSE_KEYS[c] === ck) return c; }
    if (id.indexOf('r:') === 0) return 'connect_roster_v1';
    return null;
  }
  /* The banner. It has to outlive the page it was raised on: the boot's gate()
     replaces document.body outright, and the failure that matters most is
     exactly the one that arrives alongside a refused boot. Hence the observer
     -- if the body loses it, it goes back. */
  var HIDDEN = false;
  function showUnsaved(){
    if (!document.body) { document.addEventListener('DOMContentLoaded', showUnsaved); return; }
    var u = unsaved(), ids = Object.keys(u);
    var el = document.getElementById('hubUnsaved');
    if (!ids.length || HIDDEN){ if (el) el.remove(); return; }
    if (!el){
      el = document.createElement('div');
      el.id = 'hubUnsaved';
      el.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:2147483000;' +
        'background:oklch(96% 0.03 27);border-bottom:2px solid oklch(45% 0.15 27);' +
        'color:oklch(23.5% 0.017 65);font:600 13px/1.5 Karla,Helvetica,sans-serif;' +
        'padding:11px 16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;';
    }
    var newest = ids.map(function(i){ return u[i]; }).sort(function(a,b){ return b.at - a.at; })[0];
    var what = ids.length === 1 ? newest.what : ids.length + ' changes';
    var stalled = ids.every(function(i){ return (u[i].tries || 0) >= RETRIES; });
    el.innerHTML =
      '<span style="flex:1;min-width:240px;">' +
      '<b style="color:oklch(45% 0.15 27);">Not saved to the course \u2014 ' + esc(what) + '.</b> ' +
      esc(newest.message) + '. It is still here in this browser' +
      (stalled ? ', and nothing is trying any more.' : ' and will be sent again.') +
      '</span>' +
      '<button type="button" data-u="retry" style="font:700 12px Karla,sans-serif;padding:7px 14px;border-radius:20px;border:1.5px solid oklch(45% 0.15 27);background:none;color:oklch(45% 0.15 27);cursor:pointer;">Try again</button>' +
      '<button type="button" data-u="hide" style="font:600 12px Karla,sans-serif;padding:7px 12px;border-radius:20px;border:none;background:none;color:oklch(42% 0.02 68);cursor:pointer;">Hide</button>';
    el.querySelector('[data-u=retry]').onclick = function(){
      var uu = unsaved();
      Object.keys(uu).forEach(function(i){ if (uu[i].job) schedule(i, uu[i].job); });
    };
    /* Hide, not dismiss: it is back on the next page, because the change is
       still unsaved and quietly forgetting it is the bug being fixed. */
    el.querySelector('[data-u=hide]').onclick = function(){ HIDDEN = true; el.remove(); };
    if (el.parentNode !== document.body) document.body.appendChild(el);
    document.documentElement.style.scrollPaddingTop = el.offsetHeight + 'px';
  }
  function esc(t){ return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  if (typeof MutationObserver === 'function') {
    var watch = function(){
      if (!document.body) return;
      new MutationObserver(function(){
        if (Object.keys(unsaved()).length && !document.getElementById('hubUnsaved')) showUnsaved();
      }).observe(document.body, { childList: true });
    };
    if (document.body) watch(); else document.addEventListener('DOMContentLoaded', watch);
  }

  function safeLedgerForm(job){ try { return ledgerForm(job); } catch (e) { return job; } }
  /* ...and the Course admin PIN, as hub-store's calls carry it: once Course admin has closed the course for the other
     tutors (9 Dec 2026), the store takes nothing on the tutor link without it */
  function payloadFor(job){ var pl = Object.assign({}, job); if (key()) { pl.key = key(); try { var ap = localStorage.getItem('hub:apin'); if (ap && pl.adminPin == null) pl.adminPin = ap; } catch (e) {} } return pl; }
  function key(){ return S.key(); }
  function schedule(id, job){
    /* R1 (1 Nov 2026): a page whose link has been replaced in this browser saves nothing, not even into its ledger */
    if (S.moved && S.moved()) { status('Not saved \u2014 another Lite link was opened in this browser. Reload this page.', 'error'); return; }
    queue[id] = job; remember(id, safeLedgerForm(job)); clearTimeout(timer); timer = setTimeout(flush, 600); status('Saving…', 'busy');
  }
  /* One flush at a time. Each flush used to start the moment it was asked,
     so a Return clicked while the last autosave was still on its way sent the
     returned record alongside the draft, and Apps Script finished them in
     whichever order it liked: the draft landed second and the store kept it,
     while both answered ok and the pill said "Saved to the course" (Ramy's
     walkthrough, practice course, 8 Oct 2026). Now a flush waits for the one
     in flight, then takes whatever is queued by then -- the later write is
     always the later arrival. */
  var inflight = Promise.resolve();
  function flush(){
    var run = inflight.then(flushOnce, flushOnce);
    inflight = run.catch(function(){});
    return run;
  }
  function flushOnce(){
    var jobs = queue; queue = {}; clearTimeout(timer); timer = null;
    var keys = Object.keys(jobs);
    if (!keys.length) return Promise.resolve();
    if (DEMO) { status('Demo \u00b7 kept on this device', 'demo'); return Promise.resolve(); }   /* stays in this tab's ledger; never sent */
    // One at a time: Apps Script copes badly with a burst.
    var all = keys.reduce(function(chain, k){ return chain.then(function(){ return S.call(wire(jobs[k])).then(function(r){ if (r && r.stale) return onStale(k, jobs[k], r); if (r && r.saved === false && r.kept) return onKept(k, jobs[k], r); confirmed(k); afterPut(jobs[k], r); return r; }, function(err){
      if (err && err.transient) throw err;          // stays in the ledger; the next page sends it again
      if (note(k, jobs[k], err) >= RETRIES) {       // recorded either way -- the record is the point
        var l = ledger(); if (l[k]) { delete l[k]; ledgerSet(l); }  // stop re-sending, KEEP the record
      }
      showUnsaved();
      throw err;
    }); }); }, Promise.resolve());
    all.then(function(){ if (KEPT.length) { keptShow(); return; } status('Saved to the course', 'ok'); markVer(); if (MERGED.length) mergedReload(); }).catch(function(err){ status('Not saved \u2014 ' + (err && err.message || err), 'error'); });
    return all;
  }
  /* THE STORE KEPT ITS COPY (store v303, 24 Nov 2026). A trainee's plan, self-evaluation or clearing of the feedback that
     would undo something newer from another device (a turn-in, the tutor's feedback) is refused: the store writes
     nothing and answers with what it holds (saved: false, kept, data). That copy is laid down here, the job is done with
     (sending it again would be refused again), and what this page had is kept in this browser (hub:refused:...) so it
     can be put back by hand. A page that writes these records then shows the store's copy, with one line saying why. */
  var KEPT = [], KEPT_KEYS = {};
  var REFUSED = 'hub:refused:' + identityOf();
  function identityOf(){ return mode + ':' + (!S ? '' : mode === 'tutor' ? S.key() : mode === 'assessor' ? S.assessorKey() : mode === 'volunteer' ? S.volunteerToken() : S.token()); }
  function onKept(id, job, r){
    /* words typed while the refused copy was on its way are kept as well (review, 24 Nov 2026) */
    var newer = queue[id] && queue[id] !== job ? queue[id] : null;
    confirmed(id); delete queue[id];
    try { var list = parse(origGet(REFUSED)) || []; list.push({ at: Date.now(), kind: job.kind, data: job.data }); if (newer) list.push({ at: Date.now(), kind: newer.kind, data: newer.data }); origSet(REFUSED, JSON.stringify(list.slice(-5))); } catch (e) {}
    var key = keyOfJob(id);
    /* a page that is drawn again with the store's copy sends nothing more for that record before it goes: a save made in
       between from its old form would be the old words over the store's copy (review, 24 Nov 2026) */
    if (key && WAIT && started) KEPT_KEYS[key] = 1;
    if (key) { delete dirty[key]; try { if (r.data == null) origRemove(key); else origSet(key, JSON.stringify(r.data)); } catch (e) {} }
    /* a second turn-in of a TP already turned in (store v304: why 'already') has its own line, with the TP's number */
    KEPT.push(r.why === 'already' ? 'already-' + job.kind + '-' + (parseInt(r.tp, 10) || '') : job.kind);
    return r;
  }
  function keptShow(){
    var kinds = KEPT.filter(function(k, i){ return KEPT.indexOf(k) === i; }); KEPT = [];
    /* never "Saved" for a refused save (review, 24 Nov 2026): a page that is not drawn again says so in one line */
    if (!(WAIT && started)) { status('Up to date with the course', 'ok'); keptLine(kinds.join(','), false); return; }
    try { sessionStorage.setItem('hub:kept', kinds.join(',')); sessionStorage.setItem(KEEP_Y, String(window.scrollY || 0)); } catch (e) {}
    location.reload();
  }
  // A page about to navigate awaits this, so nothing is left to the beacon.
  // A page about to navigate waits up to 2.5 s for the store; after that the
  // beacon and the ledger carry the rest, so 'Start next TP' never hangs.
  // A page that is STAYING passes `wait` and gets the store's actual answer,
  // however long it takes: the tutor's Return holds its button down on this,
  // and a 2.5 s cap would have let the screen say "Returned" with a 100 KB
  // document still on its way (26 Sep 2026).
  window.HubSync = { flushNow: function(wait){ var f = flush(); return wait ? f : Promise.race([f, new Promise(function(r){ setTimeout(r, 2500); })]); }, mode: mode };
  /* PAGES THAT WAIT FOR THE STORE (24 Nov 2026). A trainee's turned-in TP3 plan was replaced by a blank: her phone still
     held her TP2 records, and the plan page ran from that copy before the store answered, filed TP2 away, cleared the
     plan, the self-evaluation and the feedback (hubMoveOn), and saved an empty TP3 form over the plan she had turned in on
     her laptop. The pages that write these records, or move on to the next TP when they open -- the plan, the
     self-evaluation, the returned feedback -- now ask the store first, every time (the one-minute "same copy" shortcut
     does not apply), and draw only once it has answered, under a quiet "Getting your latest copy...". If it has not
     answered in eight seconds, the page is drawn from this browser's copy so she can read and type, and says that
     moving on to the next TP waits until the store answers; hubMoveOn does nothing until then.
       HubSync.isFresh()    true once the store has answered for this page (always true on every other page)
       HubSync.whenFresh()  a promise, resolved then
       HubSync.owe(page)    hubMoveOn was held back; the page is drawn again once the store answers, if nobody is at work */
  /* ...and the CELTA 5 (25 Nov 2026, the eve of C/21's Stage 2 tutorials): drawn from a phone's old copy, a tap there put
     Wednesday's Stage 2 back over the half she had submitted and signed on her laptop (store v304 keeps it now) */
  var WAIT = mode === 'trainee' && !DEMO && /(?:^|\/)(?:1_trainee_plan_and_analysis|2_trainee_self_evaluation|4_feedback_returned|20_celta5)\.html$/.test(location.pathname);
  var FRESH = !WAIT, FRESH_WAITERS = [], MOVE_OWED = false, LEAVING = false, DREW_STALE = false;
  /* the record this page's own form writes: when the store's copy of it is laid down under a form already drawn, the page
     is drawn again, even with somebody at work on it (review, 24 Nov 2026) -- its form shows an older copy, and a word typed
     into it would go out as that older copy */
  var OWN_KEY = !WAIT ? '' : /2_trainee_self_evaluation/.test(location.pathname) ? 'chub:selfeval' : /1_trainee_plan_and_analysis/.test(location.pathname) ? 'chub:plan' : /20_celta5/.test(location.pathname) ? 'chub:celta5' : '';
  function ownRedraw(ch){
    if (!(WAIT && started && OWN_KEY && (ch || []).indexOf(OWN_KEY) >= 0)) return false;
    try { sessionStorage.setItem('hub:kept', 'changed:' + OWN_KEY.slice(5)); sessionStorage.setItem(KEEP_Y, String(window.scrollY || 0)); } catch (e) {}
    flushBeacon(); location.reload();
    return true;
  }
  function markFresh(){
    if (FRESH) return; FRESH = true;
    /* this tab's answer is carried over a reload made in the next few seconds (below, JUST_ANSWERED): a page drawn again
       because the store answered does not wait for it a second time (on a slow store it would be drawn from the cache again) */
    try { sessionStorage.setItem('hub:answered', JSON.stringify({ p: location.pathname, at: Date.now() })); } catch (e) {}
    try { var ln = document.getElementById('hubStaleLine'); if (ln) ln.remove(); } catch (e) {}
    FRESH_WAITERS.splice(0).forEach(function(fn){ try { fn(true); } catch (e) {} });
  }
  window.HubSync.isFresh = function(){ return FRESH; };
  window.HubSync.whenFresh = function(){ return FRESH ? Promise.resolve(true) : new Promise(function(r){ FRESH_WAITERS.push(r); }); };
  window.HubSync.owe = function(){ MOVE_OWED = true; };
  /* signing out empties this browser's storage: those removals are not the trainee clearing her records (hub-shared.js) */
  window.HubSync.forget = function(){ LEAVING = true; queue = {}; clearTimeout(timer); timer = null; shelfWipe(); };
  /* A QUIET REFRESH (3 Nov 2026). A roster write (Add all, Remove, Rename) leaves this browser's copy behind, and the
     next page used to boot from scratch: it showed the old copy ("No trainees on the roster yet" on TP points), then
     reloaded itself a few seconds later, and a click made in between was lost (Ramy: "I have to click four or five
     times" to get back). The page that wrote now boots the course behind itself, without reloading, so the next page
     is current the moment it opens. Only what this page has not touched is laid down, as a full boot does. */
  window.HubSync.refresh = function(){
    return bootWithRetries().then(function(boot){
      if (boot && boot.__ver && S.verPut && S.cred) S.verPut({ cred: S.cred(), v: boot.__ver, at: Date.now() }); markVer();
      var p = plan(boot);
      if (p['connect_roster_v1'] != null) p['connect_roster_v1'] = mergeRoster(p['connect_roster_v1']);
      var ch = apply(p, function(k){ return !dirty[k] || k === 'connect_roster_v1'; }); noteBoot(p);
      rebuildSnapshot();
      return ch;   // the keys it changed (truthy, as before)
    });
  };
  function flushBeacon(){
    if (DEMO) { queue = {}; clearTimeout(timer); timer = null; return; }
    if (S.moved && S.moved()) return;   // R1: the beacon never carries another link's credentials; the ledger keeps the work
    var jobs = queue; queue = {}; clearTimeout(timer); timer = null;
    Object.keys(jobs).forEach(function(k){
      /* the beacon carries the base too: a stale beacon writes nothing, and the ledger (with its base) merges it next page */
      var body = JSON.stringify(payloadFor(wire(jobs[k])));
      var sent = false;
      try { sent = navigator.sendBeacon(S.url, new Blob([body], { type: 'text/plain' })); } catch (e) {}
      if (!sent) { try { fetch(S.url, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: body, keepalive: true }); } catch (e) {} }
    });
  }
  window.addEventListener('pagehide', flushBeacon);

  /* And if anything is still unsent, SAY SO before the tab goes.
   *
   * Ramy, 25 Sep 2026, after a deadline he had set looked right on his own
   * screen and had never reached the course: "someone could imagine that this
   * is actually working, because they can't see it." Quite. The pill says
   * "Saving…" and then "Saved to the course", but nothing stops you closing
   * the tab in between, and a page you have closed cannot tell you it failed.
   *
   * The beacon above is the belt: it hands what is queued to the browser to
   * deliver after the page is gone. This is the braces, for the case the
   * beacon cannot cover -- a write the store has already refused and which is
   * sitting in the ledger, or a queue that has not flushed yet. The browser
   * shows its own "Leave site?" dialog; the wording is the browser's and
   * cannot be changed, which is why the pill carries the detail.
   *
   * Only when something is genuinely outstanding, so an ordinary close is
   * never interrupted. */
  window.addEventListener('beforeunload', function(e){
    if (DEMO) return;   /* a demo's writes are meant to stay behind */
    if (window.__hubLeaveOk) return;   /* Leave anyway was pressed in Lite's own red box: one question is enough */
    var pending = Object.keys(queue).length || Object.keys(ledger()).length;
    if (!pending) return;
    e.preventDefault();
    e.returnValue = '';           // required for the dialog to appear at all
    return '';
  });
  /* A RED WARNING OF LITE'S OWN (Ramy, 26 Nov 2026: "that leave site should be reddish"). The browser's Leave site? box
     cannot be coloured or reworded, so a press on Back or any link to another Lite page, while something is still on its
     way to the course, gets Lite's own box first: red, saying to wait. It goes on by itself the moment the save lands, or
     at once on Leave anyway. Closing the tab and the browser's own back still get the browser's box above. */
  var leaveBox = null, leavePass = false;
  function pendingNow(){ return !DEMO && (Object.keys(queue).length || Object.keys(ledger()).length); }
  window.addEventListener('click', function(e){
    if (leavePass || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || /^(mailto|tel|javascript):/i.test(href)) return;
    try { if (new URL(a.href, location.href).origin !== location.origin) return; } catch (er) { return; }
    if (!pendingNow()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var go = function(){ if (leaveBox) { leaveBox.remove(); leaveBox = null; } window.__hubLeaveOk = true; setTimeout(function(){ window.__hubLeaveOk = false; }, 3000); leavePass = true; try { a.click(); } finally { leavePass = false; } };
    if (leaveBox) leaveBox.remove();
    leaveBox = document.createElement('div');
    leaveBox.setAttribute('role', 'alertdialog'); leaveBox.setAttribute('aria-live', 'assertive');
    leaveBox.style.cssText = 'position:fixed;inset:0;z-index:9990;background:rgba(35,34,32,.32);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Karla,sans-serif;';
    leaveBox.innerHTML = '<div style="background:#fff;border-radius:14px;max-width:380px;width:100%;box-shadow:0 18px 40px rgba(0,0,0,.25);border-top:4px solid #7A2E2E;padding:18px 20px;">'
      + '<b style="display:block;font-size:17px;color:#7A2E2E;margin-bottom:6px;">Still saving</b>'
      + '<p style="margin:0 0 16px;font-size:14.5px;line-height:1.5;color:#232220;">This takes a few seconds. What you wrote is on its way to the course, and this page moves on by itself as soon as it is saved.</p>'
      + '<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;"><button type="button" data-lv="go" style="font:700 14px Karla,sans-serif;padding:9px 14px;border-radius:999px;border:1.5px solid #DCDCE3;background:#fff;color:#6B6963;cursor:pointer;">Leave anyway</button>'
      + '<button type="button" data-lv="stay" style="font:700 14px Karla,sans-serif;padding:9px 16px;border-radius:999px;border:0;background:#7A2E2E;color:#fff;cursor:pointer;">Wait</button></div></div>';
    document.body.appendChild(leaveBox);
    var stay = leaveBox.querySelector('[data-lv="stay"]'); try { stay.focus(); } catch (er) {}
    leaveBox.addEventListener('click', function(ev){ var b = ev.target.closest('[data-lv]'); if (!b) return; if (b.dataset.lv === 'go') go(); else { leaveBox.remove(); leaveBox = null; } });
    var tick = setInterval(function(){ if (!leaveBox) { clearInterval(tick); return; } if (!pendingNow()) { clearInterval(tick); go(); } }, 300);
  }, true);
  function recordOf(tr){ return { plan: (tr.tp && tr.tp.plan) || null, selfeval: (tr.tp && tr.tp.selfeval) || null, feedback: (tr.tp && tr.tp.feedback) || null, tpHistory: (tr.tp && tr.tp.history) || {}, assignments: tr.assignments || {}, tracker: tr.tracker || {}, observations: tr.observations || {}, links: tr.links || [], staffLinks: tr.staffLinks || [], celta5: tr.celta5 || {}, celta5t: tr.celta5t || {} }; }
  /* The store's roster, with this browser's own unconfirmed records laid over
     it -- one trainee's one record at a time.
     The boot used to leave the WHOLE roster alone if anything in it was
     dirty: one pending write for one trainee, and every other trainee's
     records stayed as this browser last saw them. So the feedback screen for
     Defne opened locked on "Returned -- Reopen for edits" for a TP she had
     already filed away and moved on from, because Emily's return a minute
     earlier was still waiting on the store (demo course, 26 Sep 2026). A
     fresh browser boots clean, which is why no walk and no new device ever
     saw it. What this browser has written and the store has not confirmed
     -- a held job, or a write this page made -- is a (token, kind) pair, and
     that pair is what is kept; everything else is the store's. */
  var wrotePairs = {};
  function mergeRoster(incoming){
    var keep = Object.assign({}, heldPairs, wrotePairs);
    if (!Object.keys(keep).length) return incoming;
    var theirs = parse(incoming), mine = parse(current('connect_roster_v1'));
    if (!theirs || !theirs.trainees || !mine || !mine.trainees) return incoming;
    Object.keys(theirs.trainees).forEach(function(token){
      var m = mine.trainees[token]; if (!m) return;
      var t = theirs.trainees[token], rm = recordOf(m);
      Object.keys(rm).forEach(function(kind){
        if (!keep[token + ':' + kind]) return;
        if (kind === 'assignments' || kind === 'tracker' || kind === 'observations' || kind === 'links' || kind === 'staffLinks' || kind === 'celta5' || kind === 'celta5t') t[kind] = rm[kind];
        else { t.tp = t.tp || {}; t.tp[kind === 'tpHistory' ? 'history' : kind] = rm[kind]; }
      });
    });
    return JSON.stringify(theirs);
  }
  function route(key, value){
    if (mode === 'assessor' || mode === 'volunteer') return; // read-only: nothing this browser does reaches the course
    if (LEAVING) return;   // signing out: the browser forgets, the course keeps everything
    if (KEPT_KEYS[key]) return;   // the store kept its copy and this page is being drawn again with it (onKept)
    var data = value == null ? null : parse(value);
    if (mode === 'trainee' && TRAINEE_KEYS[key]) {
      if (!S.token()) return; // the link is gone from this browser: nothing to write to
      var kind = TRAINEE_KEYS[key];
      if (TUTOR_ONLY[kind] && !(kind === 'feedback' && data === null)) return; // the tutor's records: read here, never written
      schedule('t:' + kind, { op: 'put', token: S.token(), kind: kind, data: data });
    }
    if (mode === 'tutor' && COURSE_KEYS[key]) schedule('c:' + COURSE_KEYS[key], { op: 'putCourse', kind: COURSE_KEYS[key], data: data, page: PAGE_ID });
    if (mode === 'tutor' && key === 'connect_roster_v1' && data && data.trainees) {
      Object.keys(data.trainees).forEach(function(token){
        var rec = recordOf(data.trainees[token]);
        snapshot[token] = snapshot[token] || {};
        Object.keys(rec).forEach(function(kind){
          var json = JSON.stringify(rec[kind]);
          if (snapshot[token][kind] === json) return;
          var was = snapshot[token][kind];
          snapshot[token][kind] = json;
          if (started) wrotePairs[token + ':' + kind] = true;
          /* ONLY THE TP THAT CHANGED (rehearsal, 9 Nov 2026: Return took over ten seconds). The history went whole on every
             Return, every TP's feedback document in it, so it grew with the course. The store keeps each TP on its own row
             and writes only the TPs it is sent (it never deletes one), so the TP that changed is all it needs. A part still
             waiting in the ledger is kept: two Returns before a flush send both. */
          var out = rec[kind];
          if (kind === 'tpHistory' && was != null) {
            var prev = parse(was) || {}, delta = {}, n;
            for (n in (out || {})) if (JSON.stringify(out[n]) !== JSON.stringify(prev[n])) delta[n] = out[n];
            if (!Object.keys(delta).length) return;
            var waiting = ledger()['r:' + token + ':tpHistory'];
            out = Object.assign({}, (waiting && waiting.data) || {}, delta);
          }
          schedule('r:' + token + ':' + kind, { op: 'put', token: token, kind: kind, data: out });
        });
      });
    }
  }
  /* SAFARI (21 Oct 2026). Assigning localStorage.setItem = fn works in
     Chrome, but Safari (and Firefox) follow the Storage rules and store a
     key called "setItem" instead: the hook was never installed, and nothing
     a tutor saved through localStorage in Safari reached the course. Found
     when C/18's first volunteer would not save. The hook goes on the
     prototype, for this one storage object only, which every engine honours;
     the stray keys an earlier load left behind are cleared. */
  var pSet = Storage.prototype.setItem, pRemove = Storage.prototype.removeItem;
  Storage.prototype.setItem = function(k, v){
    if (this !== localStorage) return pSet.call(this, k, v);
    keep(function(a, b){ pSet.call(localStorage, a, b); }, function(a){ pRemove.call(localStorage, a); }, k, v);   /* fits, or in plain characters, or in the page */
    route(k, v);
  };
  Storage.prototype.removeItem = function(k){ if (this === localStorage) { delete MEM[k]; unshelve(k); } pRemove.call(this, k); if (this === localStorage) route(k, null); };
  try { ['setItem', 'removeItem'].forEach(function(k){ if (Object.prototype.hasOwnProperty.call(localStorage, k) || origGet(k) !== null) pRemove.call(localStorage, k); }); } catch (e) {}

  // ---- preload ------------------------------------------------------------------
  // Apps Script answers in 1.5-13 s even for a ping (measured 20 Sep 2026), so
  // a page cannot wait for it. Once this browser has booted this link once, the
  // page runs at once from what it holds (the same localStorage keys) and the
  // boot runs behind it; if the course has moved on and nothing was written
  // here in the meantime, the page reloads itself -- instantly, from the fresh
  // copy. A write made before the boot answers wins: the boot then only
  // refreshes the keys it did not touch and leaves the page alone.
  // gate(reason) treats its argument as the reason a link STOPPED working, so
  // handing it straight to addEventListener passed the DOMContentLoaded Event
  // as that reason: someone opening the bare URL with no link at all was told
  // "This link no longer opens the course" -- a different and much more
  // alarming claim than "Open your course link" -- over a paragraph reading
  // "[object Event]". Only on a page that had not finished parsing, which is
  // the ordinary case for a fresh visit, so this is what the live site showed
  // (walked 23 Sep 2026).
  if (!mode) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ gate(); }); else gate(); return; }
  showUnsaved();   // a refusal from an earlier session is still a refusal
  var identity = mode + ':' + (mode === 'tutor' ? S.key() : mode === 'assessor' ? S.assessorKey() : mode === 'volunteer' ? S.volunteerToken() : S.token());
  /* A DIFFERENT PERSON IN THIS BROWSER (26 Oct 2026, walking the launch course: Nour's first day said "TP 5", because
     this browser had last been Tomas's on the demo and the history rule further down kept his four returned TPs as if
     they were Nour's). A real course's records belong to one link: when another trainee's or tutor's link opens here,
     what the last link left in this browser goes first, as a demo visit's does, except the link itself and anything
     still waiting to be sent. A volunteer's phone is left alone: its notebook lives only there. */
  var lastOwner = null; try { lastOwner = localStorage.getItem('hub:booted'); } catch (e) {}
  var sameOwner = lastOwner === identity;
  /* ...except the presenter moving between the roles of one Connect demo (hub:present:*): the same person, the same course */
  var samePres = false; try {
    var pk = localStorage.getItem('hub:present:k') || '', pt = JSON.parse(localStorage.getItem('hub:present:trainees') || '[]') || [],
        pv = (JSON.parse(localStorage.getItem('hub:present:v') || 'null') || {}).token || '', pa = localStorage.getItem('hub:present:a') || '';
    var ours = function(id){ id = String(id || ''); return !!pk && (id === 'tutor:' + pk || (!!pa && id === 'assessor:' + pa) || (!!pv && id === 'volunteer:' + pv)
      || pt.some(function(x){ return x && id === 'trainee:' + x.t; })); };
    samePres = ours(lastOwner) && ours(identity);
  } catch (e) {}
  if (!DEMO && lastOwner && !sameOwner && (mode === 'trainee' || mode === 'tutor' || mode === 'assessor')) { try {
    /* chub:nbSeen (Ramy, 3 Dec 2026: the notebook "keeps just like showing number 2, and then it's the same 2 old messages"):
       the notebook's list of messages already opened. It held only on this link, so opening the library course or the
       trainee view cleared it, and C/21's old messages came back as new. It is a list of message ids, no words. */
    var KEEPN = /^(hub:(t|k|a|v|o|p|kpin|pin|apin|adminSet)$|hub:o:|hub:pending:|hub:unsaved:|chub:nameFor:|chub:nbSeen$|chub:passDays$|chub:card|chub:installHintDone$|mk:)/;
    /* A Connect demo is one presenter's browser playing every part (27 Oct 2026): its switch's own keys (hub:present:*,
       written only by hub-present.js on a presentation course) stay, whoever the last link was. A volunteer's page does
       not hold the course settings, so the course itself cannot be asked. */
    var goneN = [];
    for (var gn = localStorage.length - 1; gn >= 0; gn--) { var kn = localStorage.key(gn); if (kn && !KEEPN.test(kn) && !/^hub:present:/.test(kn) && !(samePres && /^chub:tutor(Name|SigKept)$/.test(kn)) && /^(chub[:_]|connect_|hub:)/.test(kn)) goneN.push(kn); }
    goneN.forEach(function(k){ try { origRemove(k); } catch (e) {} });
  } catch (e) {} }
  /* WHO IS AT THE KEYBOARD GOES WITH THE LINK (Ramy, 27 Oct 2026: a fresh Connect demo greeted him by name). A tutor's
     name and signature are kept on the device; when another link opens here they go, demo or not -- the clean-up
     above stands down when the last course was a demo, and a demo visit keeps the name for its own next visit. */
  /* EACH TUTOR LINK KEEPS ITS OWN NAME (Ramy, 13 Nov 2026: "every time I log in as a trainer, on C21, it asks me for my
     name"). The name below goes whenever another link opens in this browser -- the scratch course, a demo, the trainee
     view -- so coming back to C/21 asked again. Now the name a tutor link was signed with is kept for that link alone, on
     this device, and comes back when that same link opens again (a blank field never wipes it). Another link never sees it, so the 27 Oct rule stands. */
  var nameFor = function(id){ var h = 5381, x = String(id || ''); for (var i = 0; i < x.length; i++) h = ((h * 33) ^ x.charCodeAt(i)) >>> 0; return 'chub:nameFor:' + h.toString(36); };
  if (lastOwner && !sameOwner && !samePres) { ['chub:tutorName', 'chub:tutorSigKept', 'chub:setsUp', 'chub:joined', 'chub:setupSkipped'].forEach(function(k){ try { origRemove(k); } catch (e) {} }); }
  if (mode === 'tutor' && /^tutor:./.test(identity)) { try {
    var mine = JSON.parse(origGet(nameFor(identity)) || 'null');
    if (mine && mine.n && !(origGet('chub:tutorName') || '').trim()) { origSet('chub:tutorName', mine.n); if (mine.sig) origSet('chub:tutorSigKept', mine.n); }
  } catch (e) {} }
  /* ...and whenever this tutor link's name is typed or changed, on any page, it is kept for the link at once */
  if (mode === 'tutor' && /^tutor:./.test(identity)) {
    var keepName = function(){ try { var n = (origGet('chub:tutorName') || '').trim(); if (n) origSet(nameFor(identity), JSON.stringify({ n: n, sig: (origGet('chub:tutorSigKept') || '').trim() === n })); } catch (e) {} };
    keepName();
    var pSetN = Storage.prototype.setItem;
    Storage.prototype.setItem = function(k, v){ pSetN.call(this, k, v); if (this === localStorage && (k === 'chub:tutorName' || k === 'chub:tutorSigKept')) keepName(); };
  }
  /* MAYA ARRIVES SIGNED (Ramy, 16 Nov 2026, day one of C/21: "make sure that she's signing the agreement as a default ... I keep
     signing this every time"). The trainee view's tab starts empty each time, so her home was held at the agreement like a new
     trainee's. Her tab now holds a signed agreement from the start; it is this tab's own storage, and nothing is sent. */
  var mayaSigned = function(){ try { if (mode !== 'trainee' || String(S.token() || '').indexOf('maya.') !== 0) return; var a = null; try { a = JSON.parse(localStorage.getItem('chub:agreement') || 'null'); } catch (e) {} if (a && a.at) return; localStorage.setItem('chub:agreement', JSON.stringify({ name: 'Maya Ramsey', at: new Date().toISOString(), print: '' })); } catch (e) {} };
  mayaSigned();
  var cached = false; try { cached = localStorage.getItem('hub:booted') === identity; } catch (e) {}
  if (DEMO && !demoSession()) cached = false;   /* a new visit: wait for the clean course, not last visit's copy */
  /* what did not fit is read back from the shelf (THE BIGGER SHELF, above) before this page goes on: see go(), at the end */
  var SHELF_NEED = [];
  if (cached) SHELF_NEED = Object.keys(memMap()).filter(function(k){ return rawGet(k) == null && !Object.prototype.hasOwnProperty.call(MEM, k); });
  var dirty = {}, started = false;
  // Writes the store never confirmed: their keys are off-limits to the boot,
  // and they go out again now. A roster write is one trainee's one record,
  // and it is that PAIR the boot leaves alone, not the roster: held roster
  // jobs go into heldPairs and are merged in by mergeRoster below.
  var held = ledger(), heldPairs = {};
  Object.keys(held).forEach(function(id){
    if (id.indexOf('r:') === 0) { heldPairs[id.slice(2)] = true; return; }
    var k = keyOfJob(id); if (k) dirty[k] = true;
  });
  /* ONE COPY DOES NOT UNDO ANOTHER (store v205, 8 Nov 2026). The timetable, the assignment wording and the course settings
     are written whole, and a page left open used to write its old copy over a change made since: Tense and aspect, placed
     on C/21's Tue 17 Nov and saved, was gone hours later. Each write now says which version of the store's copy this page
     started from (REV) and keeps that copy (BASE). If the store has moved on, it writes nothing and sends its copy back;
     this page lays its own change over it (merge3), saves that, and reloads to show it. A version this page did not see
     (an older store, a write left over from another page) sends no base and writes as before. */
  var GUARD = { timetable: 1, wording: 1, settings: 1, tppoints: 1, volunteers: 1 };   // v208: the TP points and the volunteer register too
  var KEY_OF = {}; Object.keys(COURSE_KEYS).forEach(function(k){ KEY_OF[COURSE_KEYS[k]] = k; });
  var PAGE_ID = Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  var REV = {}, BASE = {}, BOOT_REVS = null, MERGED = [];
  function revsSave(){ try { origSet('hub:revs', JSON.stringify({ who: identity, revs: REV })); } catch (e) {} }
  (function(){
    if (mode !== 'tutor') return;
    var saved = parse((function(){ try { return localStorage.getItem('hub:revs'); } catch (e) { return null; } })());
    if (!saved || saved.who !== identity || !saved.revs) return;
    Object.keys(GUARD).forEach(function(kind){
      if (held['c:' + kind] || typeof saved.revs[kind] !== 'number') return;   // a write left over: its base is unknown
      REV[kind] = saved.revs[kind]; BASE[kind] = current(KEY_OF[kind]);
    });
  })();
  /* what a boot says the store holds, for each record this page has not changed */
  function noteBoot(p){
    if (mode !== 'tutor' || !BOOT_REVS) return;
    Object.keys(GUARD).forEach(function(kind){
      var key = KEY_OF[kind]; if (dirty[key] || !(key in p)) return;
      REV[kind] = Number(BOOT_REVS[kind] || 0); BASE[kind] = p[key];
    });
    revsSave();
  }
  function withBase(job){
    if (mode !== 'tutor' || !job || job.op !== 'putCourse' || !GUARD[job.kind] || job.page !== PAGE_ID || typeof REV[job.kind] !== 'number') return job;
    var out = Object.assign({}, job); out.base = REV[job.kind]; return out;
  }
  /* A WRITE LEFT BEHIND KEEPS ITS BASE (rehearsal, 9 Nov 2026). A tab closed while its write was on the wire, or before the
     store's "stale" came back, left the job in the ledger without the version it started from. The next page sent it
     with no base, which the store takes as a plain write: this page's old whole copy over a change made since. So the
     ledger keeps the job's base and the copy it started from (baseCopy); the next page sends that base, the store answers
     stale, and onStale lays the change over the newer copy as it would have here. baseCopy stays in this browser. */
  function ledgerForm(job){
    var j = withBase(job);
    if (j !== job && typeof BASE[job.kind] === 'string') j.baseCopy = BASE[job.kind];
    return j;
  }
  function wire(job){
    var out = withBase(job);
    if (out && 'baseCopy' in out) { out = Object.assign({}, out); delete out.baseCopy; }
    return out;
  }
  function afterPut(job, r){
    if (!job || job.op !== 'putCourse' || !GUARD[job.kind] || !r || typeof r.rev !== 'number') return;
    REV[job.kind] = r.rev; BASE[job.kind] = JSON.stringify(job.data); revsSave();
  }
  function localForm(kind, data){ return kind === 'wording' && data && window.hubWordingFilled ? window.hubWordingFilled(data) : data; }
  /* The store moved on: theirs, with this page's change laid over it, saved in one write. */
  function onStale(id, job, r, tries){
    var theirs = localForm(job.kind, r.data);
    var base = parse(job.page !== PAGE_ID && typeof job.baseCopy === 'string' ? job.baseCopy : BASE[job.kind]);   // a left-behind write merges from its own start
    var merged = merge3(base, job.data, theirs);
    REV[job.kind] = r.rev; BASE[job.kind] = JSON.stringify(theirs); revsSave();
    try { origSet(KEY_OF[job.kind], JSON.stringify(merged)); } catch (e) {}
    var next = Object.assign({}, job, { data: merged, page: PAGE_ID }); delete next.base; delete next.baseCopy;
    remember(id, ledgerForm(next));
    if (JSON.stringify(merged) !== JSON.stringify(job.data)) MERGED.push(job.kind);   // the store's copy was this browser's own write: nothing new to show
    return S.call(wire(next)).then(function(r2){
      if (r2 && r2.stale && (tries || 0) < 2) return onStale(id, next, r2, (tries || 0) + 1);
      confirmed(id); afterPut(next, r2); return r2;
    });
  }
  /* Three copies of one record: what this page started from, what it has now, what the store has now. Whatever only one
     side changed is kept; where both changed the same thing, this page's change wins (it is the newer). Lists whose
     items carry an id or a date (days, sessions) are matched item by item, so two tutors changing different days keep
     both. */
  function merge3(base, mine, theirs){
    var J = function(x){ return JSON.stringify(x); };
    if (J(mine) === J(base)) return theirs;
    if (J(theirs) === J(base) || J(mine) === J(theirs)) return mine;
    var isObj = function(x){ return !!x && typeof x === 'object' && !Array.isArray(x); };
    var has = function(o, k){ return isObj(o) && Object.prototype.hasOwnProperty.call(o, k); };
    if (isObj(mine) && isObj(theirs)) {
      var b = isObj(base) ? base : {}, out = {}, keys = [];
      Object.keys(theirs).concat(Object.keys(mine)).forEach(function(k){ if (keys.indexOf(k) === -1) keys.push(k); });
      keys.forEach(function(k){
        var m = has(mine, k), t = has(theirs, k), bb = has(b, k);
        if (!m) { if (bb && J(b[k]) === J(theirs[k])) return; out[k] = theirs[k]; return; }   // this page removed it
        if (!t) { if (bb && J(b[k]) === J(mine[k])) return; out[k] = mine[k]; return; }       // they removed it
        out[k] = merge3(bb ? b[k] : undefined, mine[k], theirs[k]);
      });
      return out;
    }
    var idOf = function(e){ return isObj(e) ? (e.id != null ? 'id:' + e.id : e.token ? 'token:' + e.token : e.date ? 'date:' + e.date : null) : null; };   // a volunteer student is their link
    var keyed = function(a){ if (!Array.isArray(a)) return false; var seen = {}; return a.every(function(e){ var k = idOf(e); if (!k || seen[k]) return false; seen[k] = 1; return true; }); };
    if (keyed(mine) && keyed(theirs)) {
      var bm = {}, mm = {}, tm = {}, res = [];
      (keyed(base) ? base : []).forEach(function(e){ bm[idOf(e)] = e; });
      mine.forEach(function(e){ mm[idOf(e)] = e; });
      theirs.forEach(function(e){
        var k = idOf(e);
        tm[k] = 1;
        if (k in mm) res.push(merge3(bm[k], mm[k], e));
        else if (!(k in bm) || J(bm[k]) !== J(e)) res.push(e);     // this page removed it only if they left it alone
      });
      mine.forEach(function(e){
        var k = idOf(e); if (tm[k]) return;
        if (k in bm && J(bm[k]) === J(e)) return;                  // they removed it, and this page left it alone
        res.push(e);
      });
      return res;
    }
    return mine;
  }
  window.HubSync && (window.HubSync.merge3 = merge3);
  /* AN OPEN PAGE CATCHES UP (Ramy, 8 Nov 2026: "yes, build both"). An open tab never read the store again, so a tab left
     open since the morning showed the morning's timetable, dates and register. PAGE_VER is the course's version as this
     page last knew it: from its boot, its quick check, or its own write (the store moves the version and hub-store keeps
     it only when nobody else wrote in between). Coming back to the tab asks for the version -- a few bytes -- and when the
     course has moved and nothing here is waiting to be sent, the page takes the course and reloads once. A minute apart
     at most; never in a demo. */
  var PAGE_VER = null, LAST_LOOK = 0, TOUCHED = false;
  ['input', 'change'].forEach(function(ev){ document.addEventListener(ev, function(e){ if (e.isTrusted !== false) TOUCHED = true; }, true); });
  /* a grade tile, a star, a tag, an opened section: work done with a press and no typing counts too. A link that leaves
     the page does not, and neither does a press on nothing in particular. */
  ['pointerdown', 'keydown'].forEach(function(ev){ document.addEventListener(ev, function(e){
    var t = e.target; if (!e.isTrusted || !t || !t.closest) return;
    if (t.closest('button, summary, input, select, textarea, [contenteditable], [role="button"]') && !t.closest('a[href]')) TOUCHED = true;
  }, true); });
  function markVer(){ try { var V = S.verGet && S.verGet(); if (V && V.v && (!S.cred || V.cred === S.cred())) PAGE_VER = V.v; } catch (e) {} }
  /* HUB_HOLD: a page with work in hand that a reload would lose (the set page while it cuts a book's pages, 10 Nov 2026) */
  function quiet(){ return !Object.keys(queue).length && !Object.keys(ledger()).length && !timer && !window.HUB_HOLD; }
  document.addEventListener('visibilitychange', function(){
    if (document.visibilityState !== 'visible' || DEMO || !started || !PAGE_VER || !S.version) return;
    /* a newer course already taken in the background, and not yet drawn: coming back to the tab draws it */
    if (OWED && quiet() && idle() && !TOUCHED) { quietReload(); return; }
    if (Date.now() - LAST_LOOK < 60000 || !quiet()) return;
    LAST_LOOK = Date.now();
    S.version().then(function(r){
      if (!r || !r.ver || r.ver === PAGE_VER || !quiet()) return;
      dirty = {};   // everything this page wrote is saved (quiet), so the course's copy of it is the one to take
      /* A PAGE SOMEBODY IS WORKING ON IS NOT RESET (Ramy, 18 Nov 2026, marking C/21's TPs: "too many resets in the TP
         feedback page still"). A tutor giving feedback goes to the plan and back all lesson, and each return reloaded the
         page whenever anybody on the course had saved: place, open sections and cursor gone. Once a person has typed or
         changed anything on a page, coming back to it takes the newer course in the background and leaves the page as it
         is. A page nobody has touched is still drawn again, quietly, with the reader kept where they were. */
      return window.HubSync.refresh().then(function(ch){
        markVer();
        if (ownRedraw(ch)) return;
        /* a page that waits for the store (WAIT), woken with the plan, self-evaluation or feedback changed elsewhere and
           nothing typed on it since it opened, is drawn again at once: its form was filled from the old copy, so the
           "words not sent" test below would hold it on that copy (24 Nov 2026) */
        if (WAIT && !TOUCHED && quiet() && (ch || []).some(function(k){ return /^chub:(plan|selfeval|feedback|tpHistory)$/.test(k); })) { quietReload(); return; }
        if (typeof window.HUB_REDRAW === 'function') { try { window.HUB_REDRAW(); return; } catch (e) {} }
        if (TOUCHED) return;
        if (!idle()) { OWED = true; return; }
        quietReload();
      });
    }).catch(function(){});
  });
  /* ...AND WITHOUT LEAVING THE TAB (Ramy, 17 Nov 2026, the evening of C/21's first TP: "the refresh needs to happen a bit
     more often. Hero cards need to realize that TP1 is finished and now they're moving to TP2"). Coming back to a tab was
     the only moment a page looked; a trainee's home left in front all afternoon, or a tutor's dashboard, never did. The
     two pages people leave open to glance at -- the home and the tutors' dashboard -- now look every two minutes while
     they are in front, and take the course when it has moved. And the home, whose card also follows the clock (a lesson
     that has ended, a session that has begun), is drawn afresh every ten minutes even when nothing was written. Never
     while somebody is typing, has a dialog open or has scrolled down the page, never with work waiting to be sent, never
     in a demo; the forms people write in are left alone, as before. */
  var GLANCE = /(?:^|\/)(?:index\.html|5_tutor_dashboard\.html)?$/.test(location.pathname), OPENED = Date.now();
  function idle(){
    var a = document.activeElement, tag = a && a.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (a && a.isContentEditable)) return false;
    if (document.querySelector('.confirm-overlay, dialog[open], [aria-modal="true"]:not([hidden])')) return false;
    /* words written and not sent yet (a notice typed on the dashboard, left for a moment) are never thrown away */
    if ([].some.call(document.querySelectorAll('textarea'), function(t){ return t.value && t.value !== t.defaultValue; })) return false;
    return true;
  }
  /* QUIETER (Ramy, 18 Nov 2026, C/21's TP week: "is there any way we make the screen stop resetting every time someone
     saves something. It happens too often ... make it stop or make it less visible"). With trainees and the other tutor
     saving all afternoon, the page reloaded nearly every two minutes. Now the look takes the newer course in the
     background, silently, and the page is drawn again with it at most once every ten minutes, with no pill, and the
     reader kept where they were on the page. Coming back to the tab, or opening another page, still shows the newest. */
  var KEEP_Y = 'hub:glanceY:' + location.pathname, OWED = false;
  try { var y0 = sessionStorage.getItem(KEEP_Y); if (y0 != null) { sessionStorage.removeItem(KEEP_Y); var back = function(){ setTimeout(function(){ window.scrollTo(0, +y0 || 0); }, 60); }; if (document.readyState === 'complete') back(); else window.addEventListener('load', back); } } catch (e) {}
  function quietReload(){ try { sessionStorage.setItem(KEEP_Y, String(window.scrollY || 0)); } catch (e) {} location.reload(); }
  if (GLANCE) setInterval(function(){
    if (document.visibilityState !== 'visible' || DEMO || !started || !PAGE_VER || !S.version || !quiet() || !idle()) return;
    /* the owed redraw takes the course once more first, so the page that opens is not sent round a second time */
    if (OWED && Date.now() - OPENED > 600000) { OWED = false; LAST_LOOK = Date.now(); dirty = {}; window.HubSync.refresh().then(function(){ markVer(); OWED = true; if (quiet() && idle()) quietReload(); }).catch(function(){ OWED = true; }); return; }
    if (Date.now() - LAST_LOOK < 110000) return;
    LAST_LOOK = Date.now();
    S.version().then(function(r){
      if (!quiet() || !idle()) return;
      if (r && r.ver && r.ver !== PAGE_VER) {
        dirty = {};
        return window.HubSync.refresh().then(function(){
          markVer();
          /* a page that can draw itself again from the new course (the tutors' dashboard: HUB_REDRAW) does so in place,
             with no reload at all; the others are owed one */
          if (typeof window.HUB_REDRAW === 'function') { try { window.HUB_REDRAW(); return; } catch (e) {} }
          OWED = true; if (Date.now() - OPENED > 600000 && quiet() && idle()) quietReload();
        });
      }
      /* nothing written, but the clock has moved: the home's card is drawn again, from this browser's copy */
      if (/(?:^|\/)(?:index\.html)?$/.test(location.pathname) && Date.now() - OPENED > 600000) quietReload();
    }).catch(function(){});
  }, 30000);
  var MERGE_NAMES = { timetable: 'the timetable', wording: 'the assignment dates', settings: 'the course settings', tppoints: 'the TP points', volunteers: 'the volunteer register' };
  function mergedReload(){
    var what = MERGED.filter(function(k, i){ return MERGED.indexOf(k) === i; }).map(function(k){ return MERGE_NAMES[k] || k; }).join(' and ');
    MERGED = [];
    try { sessionStorage.setItem('hub:merged', what); sessionStorage.setItem('hub:glanceY:' + location.pathname, String(window.scrollY || 0)); } catch (e) {}
    setTimeout(function(){ location.reload(); }, 150);
  }
  /* After the store kept its copy (onKept): one line, once. Drawn again: it says the page now shows the saved copy.
     Not drawn again (another page, or one not started yet): it says what this device had was not used. */
  function keptLine(kinds, redrawn){
    if (!kinds) return;
    var name = /plan/.test(kinds) ? 'Your plan' : /selfeval/.test(kinds) ? 'Your self-evaluation' : /celta5/.test(kinds) ? 'Your CELTA 5' : 'Your TP record';
    /* ALREADY TURNED IN (store v304, 24 Nov 2026). A TP's plan or self-evaluation is turned in once; turning it in again
       needs a take-back first (or the tutor giving it back). The store refuses a second turn-in, keeps the words that were
       sent, and the page says so plainly. */
    var al = /already-(plan|selfeval)-(\d*)/.exec(kinds);
    if (al) {
      var tpW = al[2] ? 'TP' + al[2] + ' ' : '';
      name = al[1] === 'plan' ? 'Your ' + tpW + 'lesson plan' : 'Your ' + tpW + 'self-evaluation';
    }
    var said = al ? name + ' is already turned in, so it was not turned in again.'
        + (redrawn ? ' This page now shows the one your tutor has.' : '')
        + ' What you typed on this device is saved as a separate copy. Ask your tutor if you need it.'
        + (al[1] === 'plan' ? ' To change your plan, take it back first, or ask your tutor to give it back.' : ' Ask your tutor if it needs changing.')
      : /^changed:/.test(kinds) ? name + ' was changed on another device after this page opened. This page now shows the newest copy.'
      : redrawn ? name + ' was saved on another device after this page opened. This page now shows the saved copy.'
      : /celta5/.test(kinds) ? name + ' was submitted or signed on another device, so that part stays as it was saved there.'
      : name + ' was saved on another device, so the changes made on this device were not used.';
    var show = function(){
      var old = document.getElementById('hubKept'); if (old) old.remove();
      var el = document.createElement('div');
      el.id = 'hubKept'; el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;left:16px;right:16px;margin:0 auto;top:14px;z-index:2147483000;max-width:560px;box-sizing:border-box;' +
        'background:oklch(97% 0.02 195);border:1px solid oklch(37.5% 0.058 195);border-top:3px solid oklch(37.5% 0.058 195);border-radius:12px;' +
        'color:oklch(23.5% 0.017 65);font:500 14px/1.5 Karla,Helvetica,sans-serif;padding:12px 14px;display:flex;gap:12px;align-items:flex-start;box-shadow:0 10px 30px -14px rgba(35,34,32,.35);';
      el.innerHTML = '<span style="flex:1">' + said + '</span>' +
        '<button type="button" style="font:700 12px Karla,sans-serif;padding:6px 12px;border-radius:20px;border:1.5px solid oklch(37.5% 0.058 195);background:none;color:oklch(37.5% 0.058 195);cursor:pointer;">OK</button>';
      el.querySelector('button').onclick = function(){ el.remove(); };
      document.body.appendChild(el);
    };
    if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
  }
  (function(){
    var kinds = ''; try { kinds = sessionStorage.getItem('hub:kept') || ''; if (kinds) sessionStorage.removeItem('hub:kept'); } catch (e) {}
    keptLine(kinds, true);
  })();
  /* After the reload: say what happened, once, in plain words. */
  (function(){
    var what = ''; try { what = sessionStorage.getItem('hub:merged') || ''; if (what) sessionStorage.removeItem('hub:merged'); } catch (e) {}
    if (!what) return;
    var show = function(){
      var el = document.createElement('div');
      el.id = 'hubMerged'; el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;left:16px;right:16px;margin:0 auto;top:14px;z-index:2147483000;max-width:560px;box-sizing:border-box;' +
        'background:oklch(97% 0.02 195);border:1px solid oklch(37.5% 0.058 195);border-top:3px solid oklch(37.5% 0.058 195);border-radius:12px;' +
        'color:oklch(23.5% 0.017 65);font:500 14px/1.5 Karla,Helvetica,sans-serif;padding:12px 14px;display:flex;gap:12px;align-items:flex-start;box-shadow:0 10px 30px -14px rgba(35,34,32,.35);';
      el.innerHTML = '<span style="flex:1">' + esc(what.charAt(0).toUpperCase() + what.slice(1)) + ' changed somewhere else while this page was open: in another tab, or by another tutor. Your change was added to the newer copy and saved. This is the page as it is now.</span>' +
        '<button type="button" style="font:700 12px Karla,sans-serif;padding:6px 12px;border-radius:20px;border:1.5px solid oklch(37.5% 0.058 195);background:none;color:oklch(37.5% 0.058 195);cursor:pointer;">OK</button>';
      el.querySelector('button').onclick = function(){ el.remove(); };
      document.body.appendChild(el);
    };
    if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
  })();
  if (Object.keys(held).length) setTimeout(function(){ Object.keys(held).forEach(function(id){ schedule(id, held[id]); }); }, 0);
  // ...and again the moment the connection comes back, without waiting for a
  // page change. Ramy, 24 Sep 2026: "I have it on my desktop and write the
  // plan, and then when the internet is back, we can upload." A write made
  // while offline fails as transient and sits in the ledger; until this it
  // only went out on the NEXT page load, so a tab left open all evening
  // never sent anything by itself.
  window.addEventListener('online', function(){
    var l = ledger(); var ids = Object.keys(l); if (!ids.length) return;
    status('Back online — sending what was written', 'busy');
    ids.forEach(function(id){ schedule(id, l[id]); });
  });
  var origRoute = route;
  route = function(k, v){ if (started) dirty[k] = true; origRoute(k, v); };

  // What a boot answer means for this browser's storage: key -> JSON or null.
  //
  // A null in here DELETES. That is right when the store has spoken and the
  // record is genuinely gone, and dangerous when the answer was not about this
  // person at all: `boot.me || { records: {} }` used to read an empty answer as
  // "you have nothing", and every draft in the browser went with it.
  //
  // The store never resolves a trainee boot without `me`, nor a tutor's or
  // assessor's without `roster` -- an unknown token or key throws instead. So a
  // resolved boot missing its own subject is a malformed answer, and the only
  // safe reading of it is that nothing is known: change nothing.
  //
  // Walking the trainee role on 21 Sep 2026 left `hub:me` as "{}" and
  // `hub:name` as "" with the course records gone -- which is exactly what
  // plan({}) writes. The trigger was not reproducible afterwards (a rejected
  // boot correctly changes nothing and says "showing this browser's copy"), but
  // the effect was real, and this makes it impossible rather than unlikely.
  function plan(boot){
    boot = boot || {};
    /* A VOLUNTEER'S BOOT is its own small shape (30 Sep 2026): the store
       answers with { volunteer, course:{settings, timetable} } and nothing
       else. Their page is made of exactly that, so that is all that lands. */
    if (mode === 'volunteer') {
      if (!boot.volunteer) return {};
      var vc = boot.course || {};
      return {
        'hub:volunteer': JSON.stringify(boot.volunteer),
        'connect_course_settings': vc.settings ? JSON.stringify(vc.settings) : null,
        'connect_timetable_v1': vc.timetable ? JSON.stringify(vc.timetable) : null,
        'connect_shared_v1': vc.shared ? JSON.stringify(vc.shared) : null
      };
    }
    if (mode === 'trainee' ? !boot.me : !boot.roster) return {};
    var course = boot.course || {}, out = {};
    BOOT_REVS = (mode === 'tutor' && course.revs && typeof course.revs === 'object') ? course.revs : null;
    /* The course's own id, for a tutor: the volunteer register mints each
       student's link as "<courseId>-<random>" and this is the only way the
       browser can learn which course it is on (store version 43). */
    if (course.id) out['hub:course'] = String(course.id);
    /* A correction to the shipped criteria, adopted once by a course that never
       had its own -- see CONNECT_HUB_ADOPT_CORRECTED_CRITERIA in
       assignment-defaults.js for why, and for the shape of the question it
       asks. Here are its guards.
         - Tutor only: one writer, and the putCourse below heals the store, so
           every trainee then reads the same criteria the tutor is marking to.
         - Nothing marked anywhere on the course: criteriaMarks are positional,
           and the corrected lists are shorter, so on marked work a Met would
           move to a different criterion.
       The put goes through the same queue as any other course write, so it is
       ledgered and retried like the rest, and a course that has already adopted
       no longer matches -- this cannot fire twice. */
    if (mode === 'tutor' && course.wording && window.CONNECT_HUB_ADOPT_CORRECTED_CRITERIA) {
      var marked = (boot.roster || []).some(function(t){
        var a = ((t || {}).records || {}).assignments;
        return !!a && Object.keys(a).length > 0;
      });
      if (!marked && window.CONNECT_HUB_ADOPT_CORRECTED_CRITERIA(course.wording).length) {
        schedule('c:wording', { op: 'putCourse', kind: 'wording', data: course.wording });
      }
    }
    out['connect_assignment_wording_v2'] = course.wording ? JSON.stringify(window.hubWordingFilled ? window.hubWordingFilled(course.wording) : course.wording) : null;
    out['connect_course_settings'] = course.settings ? JSON.stringify(course.settings) : null;
    /* The marking guidance (17 Oct 2026): the store sends it to the tutors and
       the assessor only, so a trainee's copy is always null here. */
    out['connect_marking_guidance_v1'] = course.guidance ? JSON.stringify(course.guidance) : null;
    out['connect_observation_wording_v1'] = course.observations ? JSON.stringify(course.observations) : null;
    /* the copies Lite keeps of what trainees linked (store v330, 2 Dec 2026): read-only, tutors and the assessor only */
    out['connect_kept_v1'] = course.kept ? JSON.stringify(course.kept) : null;
    /* The course stream (28 Sep 2026): read-only here for every mode -- a
       tutor posts through the store's own post/unpost ops, never by putting
       the list whole. */
    out['connect_course_stream_v1'] = course.stream ? JSON.stringify(course.stream) : null;
    /* The TP7-TP8 planning grid (28 Sep 2026): the store shapes it per
       reader -- a trainee gets their group's rows by name once released,
       nothing before; tutors the whole thing. Written through gridSet /
       gridRelease, never put whole. */
    out['connect_tp_grid_v1'] = course.grid ? JSON.stringify(course.grid) : null;
    /* The timetable (29 Sep 2026): one record for the whole course, read by
       everyone on it, written by the course admin through putCourse like
       settings and wording. There is nothing per-reader about a timetable --
       the same grid is what the trainee, the tutor and the assessor need to
       be looking at. */
    out['connect_timetable_v1'] = course.timetable ? JSON.stringify(course.timetable) : null;
    /* The rotated teaching-practice points (29 Sep 2026): the store shapes it
       per reader, the same rule as the planning grid -- a trainee gets their
       own group's points once released and nothing before, tutors and the
       assessor get the whole rotation. */
    out['connect_tp_points_v1'] = course.tppoints ? JSON.stringify(course.tppoints) : null;
    /* The volunteer register (30 Sep 2026). The store sends it to tutors and
       the assessor and nobody else: these are members of the public, and a
       trainee has no business holding a list of their names and who turned
       up when. Written whole by a tutor, like the timetable. */
    out['connect_volunteers_v1'] = course.volunteers ? JSON.stringify(course.volunteers) : null;
    /* v56 (1 Oct 2026): how many volunteer students are coming to the next
       class -- a count, no names -- for the home and the dashboard. */
    out['connect_coming_v1'] = course.coming ? JSON.stringify(course.coming) : null;
    /* What the trainees have shared with the volunteer students (30 Sep
       2026). Everyone on the course reads it -- it is the trainees' own
       handouts, not anybody's private data -- and it is written through the
       store's shareMaterial op, never put whole. */
    out['connect_shared_v1'] = course.shared ? JSON.stringify(course.shared) : null;
    /* A demo saves nothing at the store, so what this visitor picked or shared lives only here (rows marked demo-…):
       keep them across the visit's page loads instead of letting the store's list replace them (26 Oct 2026). */
    if (DEMO && sameOwner) { try {
      var mineDemo = (parse(current('connect_shared_v1')) || []).filter(function(x){ return x && /^demo-/.test(String(x.id || '')); });
      if (mineDemo.length) out['connect_shared_v1'] = JSON.stringify((course.shared || []).concat(mineDemo));
    } catch (e) {} }
    /* The Focus on the Learner pool (15 Oct 2026): what trainees heard in their
       student interviews, the trainee's TP group only (28 Oct 2026); tutors get who heard it. */
    out['connect_fol_pool_v1'] = course.folpool ? JSON.stringify(course.folpool) : null;
    /* the TP group's interviews (28 Oct 2026): answers, recordings and transcripts, the group's only */
    out['connect_fol_profiles_v1'] = course.folprofiles ? JSON.stringify(course.folprofiles) : null;
    /* The register as a trainee may read it: names, levels, and whether each
       student has agreed to be recorded. Tutors read the whole register above. */
    out['connect_volunteer_names_v1'] = course.volunteerNames ? JSON.stringify(course.volunteerNames) : null;
    /* The end-of-course feedback (23 Oct 2026): the answers, for the tutors
       only -- anonymous unless a trainee chose to add their name. Read-only
       here; a trainee sends through the store's courseFeedback op. */
    out['connect_course_feedback_v1'] = course.courseFeedback ? JSON.stringify(course.courseFeedback) : null;
    /* The notes classmates connected with this trainee (25 Oct 2026): read-only here, written
       through the store's shareNote op; a trainee's own notes are their `notebook` record. */
    out['connect_notes_v1'] = course.notes ? JSON.stringify(course.notes) : null;
    /* The peer sheets a classmate connected with this trainee (25 Oct 2026): one teacher's column each, answers
       held back by the store until the trainee's own self-evaluation for that TP is in. Read-only here; written
       through the store's shareSheet op by the one who watched. */
    out['connect_peer_sheets_v1'] = course.peerSheets ? JSON.stringify(course.peerSheets) : null;
    if (mode === 'trainee') {
      var me = boot.me || { records: {} };
      /* a demo that asked the visitor's name on the card: the visit is theirs (25 Oct 2026) */
      if (course.settings && course.settings.demoToday) { try { var dn = sessionStorage.getItem('hub:demoName') || ''; if (dn) me = Object.assign({}, me, { name: dn }); else if (course.settings.demoAskName) me = Object.assign({}, me, { name: '' }); } catch (e) {} }
      /* that this trainee has answered, and when -- never what */
      out['chub:courseFeedbackSent'] = me.records.courseFeedbackSent ? JSON.stringify(me.records.courseFeedbackSent) : null;
      out['hub:name'] = me.name || '';
      out['hub:me'] = JSON.stringify({ token: me.token, name: me.name, group: me.group });
      Object.keys(TRAINEE_KEYS).forEach(function(key){ var v = me.records[TRAINEE_KEYS[key]]; out[key] = v == null ? null : JSON.stringify(v); });
      /* The history is the tutor's to write, so a trainee's own filing of it
         never leaves this browser (TUTOR_ONLY, above). "Start next TP" files
         the returned feedback into the history and then DELETES the live copy,
         and that delete does reach the store -- so if the store's history had
         not already been given this teaching practice, the next boot replaced
         the local filing with the store's shorter one and the document was
         gone for good (trainee walk, 22 Sep 2026). The store still wins for
         every teaching practice it knows; this only keeps the ones it does
         not, which is the trainee's own copy of what they were returned. */
      out['chub:tpHistory'] = (function(){
        /* NOT ON A DEMO (Ramy, 25 Oct 2026: "my mid-course demo is not resetting"). The rule below keeps a filing only
           this browser holds, and on a demo that filing is a past visit's: a browser that saw the demo when it was
           pinned at the visit kept TP5-8 for good, and every later visit put them back. A demo's history is the
           store's, always. */
        if (DEMO || !sameOwner) return out['chub:tpHistory'];   /* only this person's own filings are kept */
        var theirs = me.records.tpHistory || {}, mine = parse(current('chub:tpHistory')) || {};
        var merged = null;
        Object.keys(mine).forEach(function(n){
          if (theirs[n] || !mine[n] || !mine[n].docHTML) return;
          if (!merged) merged = JSON.parse(JSON.stringify(theirs));
          merged[n] = mine[n];
        });
        if (!merged) return out['chub:tpHistory'];
        return JSON.stringify(merged);
      })();
      return out;
    }
    if (mode === 'assessor') out['hub:assessor'] = JSON.stringify(boot.assessor || {});
    var roster = { trainees: {} };
    /* The tutor's own filings, kept the way the trainee's are above. Returning
       feedback files the TP into this browser's copy of the history; if that
       write never reached the store -- a beacon that could not carry the
       document, a put the store turned down until the ledger gave up -- the
       boot used to replace the roster with the store's shorter one and the
       document was gone from everywhere (Emily Carter's TP2 on the demo
       course, 26 Sep 2026: store feedback null, history {1}). The store still
       wins for every teaching practice it knows, unless this browser returned
       that same one again later (a reopened and re-returned TP carries a newer
       returnedAt); a filing only this browser holds is kept, and sent, so the
       store catches up rather than the browser forgetting. Tutor only: an
       assessor writes nothing. */
    var mine = (mode === 'tutor' && !DEMO && sameOwner) ? (parse(current('connect_roster_v1')) || {}).trainees || {} : {};   // not on a demo: a past visit's filings are not this one's
    (boot.roster || []).forEach(function(t){
      var r = t.records || {};
      var history = r.tpHistory || {};
      var local = ((mine[t.token] || {}).tp || {}).history || {}, kept = false;
      Object.keys(local).forEach(function(n){
        if (!local[n] || !local[n].docHTML) return;
        if (history[n] && !((local[n].returnedAt || 0) > (history[n].returnedAt || 0))) return;
        if (!kept) { history = JSON.parse(JSON.stringify(history)); kept = true; }
        history[n] = local[n];
      });
      if (kept) schedule('r:' + t.token + ':tpHistory', { op: 'put', token: t.token, kind: 'tpHistory', data: history });
      /* v53: the address rides with the row for a tutor; the store already
         leaves it off an assessor's roster, so nothing to strip here. */
      /* THE FOURTH PLACE. Found 6 Oct 2026, after a trainee's signature was
         confirmed sent, confirmed kept by the store, confirmed returned in
         t.records.agreement -- and the assessor's pack still read "0 signed".
         This function names, by hand, every kind the store is allowed to carry
         onto the flattened object this page actually reads; a kind the store
         returns under t.records but that is not named here is dropped right
         here, before localStorage ever sees it. The store side (TRAINEE_WRITES,
         TRAINEE_READS in Code.gs) was the first two places and both were right
         days ago; nobody had reason to open this file as well, because every
         kind added before today -- celta5, celta5t, staffLinks -- had been
         added here in the same sitting as its store change. agreement was not. */
      roster.trainees[t.token] = { id: t.token, name: t.name, group: t.group, email: t.email || '', importedAt: t.created, tp: { plan: r.plan || null, selfeval: r.selfeval || null, feedback: r.feedback || null, history: history }, assignments: r.assignments || {}, tracker: r.tracker || {}, observations: r.observations || {}, links: r.links || [], staffLinks: r.staffLinks || [], celta5: r.celta5 || {}, celta5t: r.celta5t || {}, agreement: r.agreement || {}, interview: r.interview || {},
        /* what the trainee said about themselves (24 Nov 2026): read by the marking page for their pronouns, as the handover reads it; never written from here */
        about: r.about || {},
        /* whether they have sent the course feedback (11 Dec 2026): a yes or no for the tutors' count of how many have sent it; never shown by name, never the answers */
        cfSent: !!r.courseFeedbackSent };
    });
    out['connect_roster_v1'] = JSON.stringify(roster);
    return out;
  }
  function current(key){ try { return localStorage.getItem(key); } catch (e) { return null; } }
  // A page rewrites the roster in its own shape (extra fields, its own key
  // order), so the roster is compared record by record, not as a string.
  function rosterEqual(a, b){
    var ra = parse(a), rb = parse(b); if (!ra || !rb) return a === b;
    var ta = ra.trainees || {}, tb = rb.trainees || {};
    var ka = Object.keys(ta).sort(), kb = Object.keys(tb).sort();
    if (ka.join('|') !== kb.join('|')) return false;
    return ka.every(function(token){
      var x = ta[token], y = tb[token];
      if ((x.name || '') !== (y.name || '') || (x.group || '') !== (y.group || '')) return false;
      var rx = recordOf(x), ry = recordOf(y);
      return Object.keys(ry).every(function(kind){ return JSON.stringify(rx[kind]) === JSON.stringify(ry[kind]); });
    });
  }
  /* a copy kept in plain characters (see keep, above) is the same record as the store's, spelled differently */
  function same(key, incoming){ var now = current(key); if (key === 'connect_roster_v1') return rosterEqual(now, incoming); if (now === incoming) return true; return typeof now === 'string' && typeof incoming === 'string' && now.length !== incoming.length && now.indexOf('\\u') !== -1 && now === spell(incoming); }
  function apply(p, only){
    var changed = [];
    Object.keys(p).forEach(function(key){
      if (only && !only(key)) return;
      if (same(key, p[key])) return;
      changed.push(key);
      if (p[key] == null) origRemove(key); else origSet(key, p[key]);
    });
    return changed;
  }
  function rebuildSnapshot(){
    snapshot = {};
    var roster = parse(current('connect_roster_v1')); if (!roster || !roster.trainees) return;
    Object.keys(roster.trainees).forEach(function(token){
      var rec = recordOf(roster.trainees[token]); snapshot[token] = {};
      Object.keys(rec).forEach(function(kind){ snapshot[token][kind] = JSON.stringify(rec[kind]); });
    });
  }
  function afterBoot(){
    var was = DEMO; DEMO = demoNow(); window.HUB_DEMO = DEMO;
    if (DEMO) { try { sessionStorage.setItem('hub:demoVisit', '1'); } catch (e) {} }
    if (DEMO && !was) { var l0 = parse((function(){ try { return localStorage.getItem(LEDGER); } catch (e) { return null; } })()); if (l0) { try { origRemove(LEDGER); } catch (e) {} } }
  }
  function exposeMeta(){
    if (mode === 'trainee') window.HubMe = parse(current('hub:me')) || {};
    if (mode === 'assessor') window.HubAssessor = parse(current('hub:assessor')) || {};
    if (mode === 'volunteer') window.HubVolunteer = parse(current('hub:volunteer')) || {};
  }
  /* A refusal is the store's answer, not a bad minute: it is not retried.
     (With PINs, v87, a retry re-asked for the PIN after the person had given
     up, and the sheet came back over the refusal.) */
  function bootWithRetries(onFail){
    function again(err){ if (err && err.refused) throw err; if (onFail) onFail(err); return S.boot(); }
    /* with onFail (a waiting page), the first try is a single one, so a store that cannot be reached is known at once */
    var first = onFail && S.call ? S.call({ op: 'boot', token: S.token() || undefined, noRetry: 1 }, 60000) : S.boot();
    return first.catch(again).catch(function(err){ if (err && err.refused) throw err; return new Promise(function(res){ setTimeout(res, 1500); }).then(function(){ return S.boot(); }); });
  }
  function start(){ started = true; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', runApp); else runApp(); }
  /* A page that waits for the store (WAIT): covered until the store answers, so nothing on it can be typed into or moved
     on from this browser's copy; drawn from that copy after eight seconds, or at once when the store cannot be reached. */
  var waitEl = null;
  function waitCover(){
    try {
      waitEl = document.createElement('div');
      waitEl.id = 'hubWaiting'; waitEl.setAttribute('role', 'status'); waitEl.setAttribute('aria-live', 'polite');
      waitEl.style.cssText = 'position:fixed;inset:0;z-index:2147482000;background:#F3F3F7;display:flex;align-items:center;justify-content:center;font:500 0.95rem/1.5 Karla,Helvetica,sans-serif;color:oklch(42% 0.02 68);';
      waitEl.textContent = 'Getting your latest copy\u2026';
      (document.body || document.documentElement).appendChild(waitEl);
    } catch (e) { waitEl = null; }
  }
  function waitUncover(){ if (waitEl && waitEl.parentNode) waitEl.parentNode.removeChild(waitEl); waitEl = null; }
  function staleLine(){
    var put = function(){
      if (FRESH || document.getElementById('hubStaleLine')) return;
      var el = document.createElement('div');
      el.id = 'hubStaleLine'; el.setAttribute('role', 'status');
      el.style.cssText = 'position:relative;z-index:5;margin:0;padding:9px 16px;background:oklch(95% 0.03 80);border-bottom:1px solid oklch(80% 0.05 80);color:oklch(23.5% 0.017 65);font:500 13px/1.5 Karla,Helvetica,sans-serif;';
      el.textContent = 'The course could not be reached yet, so this is the copy kept on this device. You can read and type. Moving on to your next TP waits until the course answers.';
      document.body.insertBefore(el, document.body.firstChild);
    };
    if (document.body) put(); else document.addEventListener('DOMContentLoaded', put);
  }
  function drawStale(){ if (STOPPED || started) return; DREW_STALE = true; waitUncover(); start(); staleLine(); }
  /* the store has answered for this page */
  var LATE_CH = [];
  function answered(){
    if (!WAIT || FRESH) return;
    markFresh();
    if (!started) { exposeMeta(); rebuildSnapshot(); waitUncover(); start(); return; }
    /* drawn from this browser's copy while the store was slow: once it answers, a page with a move-on held back is drawn
       again (if nobody is at work on it), and moves on then */
    /* (not idle(): the plan page's boxes are filled by script, so its "words not sent" test always holds it; TOUCHED is
       what says somebody typed or pressed something here) */
    var a0 = document.activeElement, t0 = a0 && a0.tagName;
    var busy = t0 === 'INPUT' || t0 === 'TEXTAREA' || t0 === 'SELECT' || !!(a0 && a0.isContentEditable) || !!document.querySelector('.confirm-overlay, dialog[open], [aria-modal="true"]:not([hidden])');
    if (MOVE_OWED && quiet() && !busy && !TOUCHED) { quietReload(); return; }
    /* somebody is at work on it: it stays, and one line says a newer copy is waiting, with a button to show it (review,
       24 Nov 2026: the line saying "this is the copy on this device" went, and the page stayed on that copy in silence) */
    if (DREW_STALE && (MOVE_OWED || (LATE_CH || []).some(function(k){ return /^chub:(plan|selfeval|feedback|tpHistory)$/.test(k); }))) newerLine();
  }
  function newerLine(){
    var put = function(){
      if (document.getElementById('hubNewerLine')) return;
      var el = document.createElement('div');
      el.id = 'hubNewerLine'; el.setAttribute('role', 'status');
      el.style.cssText = 'position:relative;z-index:5;margin:0;padding:9px 16px;background:oklch(95% 0.03 80);border-bottom:1px solid oklch(80% 0.05 80);color:oklch(23.5% 0.017 65);font:500 13px/1.5 Karla,Helvetica,sans-serif;display:flex;gap:12px;align-items:center;flex-wrap:wrap;';
      var newer = (LATE_CH || []).some(function(k){ return /^chub:(plan|selfeval|feedback|tpHistory)$/.test(k); });
      el.innerHTML = '<span style="flex:1;min-width:200px">' + (newer ? 'The course has a newer copy of your TP records than this page shows.' : 'The course has answered, so your next TP can start now.') + '</span>' +
        '<button type="button" style="font:700 12px Karla,sans-serif;padding:6px 12px;border-radius:20px;border:1.5px solid oklch(37.5% 0.058 195);background:none;color:oklch(37.5% 0.058 195);cursor:pointer;">Show the latest copy</button>';
      el.querySelector('button').onclick = function(){ window.HubSync.flushNow().then(quietReload, quietReload); };
      document.body.insertBefore(el, document.body.firstChild);
    };
    if (document.body) put(); else document.addEventListener('DOMContentLoaded', put);
  }
  function unanswered(){ if (WAIT && !started) drawStale(); }

  /* A copy with a part missing is not a copy (8 Dec 2026): a key the shelf could not give back, or a tutor's or an
     assessor's course with no trainees in it (a browser that lost them before the shelf). The page waits for the store,
     as on a first open, so it is drawn whole. */
  var whole = function(){ return !((mode === 'tutor' || mode === 'assessor') && current('connect_roster_v1') == null); };
  if (cached && SHELF_NEED.length) shelfLoad(SHELF_NEED).then(function(all){
    if (!all) { SHELF_NEED.forEach(function(k){ delete MEM[k]; }); cached = false; }
    else Object.keys(REV).forEach(function(kind){ if (BASE[kind] == null) BASE[kind] = current(KEY_OF[kind]); });
    if (cached && !whole()) cached = false;
    go();
  });
  else { if (cached && !whole()) cached = false; go(); }
  function go(){
  if (cached) {
    // Instant: the page runs from this browser's copy; the course is checked behind it.
    // (A page that waits for the store -- WAIT, above -- is drawn once the store has answered, or after eight seconds.)
    exposeMeta(); rebuildSnapshot();
    if (!WAIT) start(); else waitCover();
    /* THE VERSION FIRST (v179, 29 Oct 2026; Ramy: "it's been a little bit slow"). The whole course is 2.5 MB and
       4 to 6 seconds to boot; its version is a few bytes. A page opened within a minute of the last check does not
       ask at all; otherwise it asks for the version, and boots only when the course has moved since this copy. */
    var V0 = S.verGet ? S.verGet() : null, CRED = S.cred ? S.cred() : '';
    var settledQuietly = function(){
      markVer();
      try { localStorage.setItem('hub:booted', identity); } catch (e) {}
      mayaSigned();
      afterBoot();
      status(DEMO ? 'Demo \u00b7 kept on this device' : mode === 'assessor' ? 'Assessor view \u2014 read-only' : mode === 'volunteer' ? 'Your page' : 'Live \u2014 saved to the course as you go', DEMO ? 'demo' : 'ok');
      answered();
    };
    var sameCopy = !!(V0 && V0.cred === CRED && V0.v && !Object.keys(held).length);
    /* a tutor's or assessor's copy with no trainees in it is never taken as current (3 Nov 2026): the roster only
       arrives with a boot, and a browser that added the trainees from a page has the version and not the roster */
    if (sameCopy && (mode === 'tutor' || mode === 'assessor')) { try { var r0 = parse(current('connect_roster_v1')); if (!r0 || !r0.trainees || !Object.keys(r0.trainees).length) sameCopy = false; } catch (e) {} }
    /* ...nor one without the course's settings (3 Nov 2026, walking the Connect demo: switching from a trainee back to the tutor
       left this browser holding the version and not the settings, so the tutor home asked for the course again and the demo
       bar lost its day). The settings are the course; a copy without them boots. */
    if (sameCopy && mode !== 'volunteer' && !current('connect_course_settings')) sameCopy = false;
    /* ...nor a tutor's copy that does not know its versions (store v205, 8 Nov 2026): without them the next write cannot
       say which copy it started from, and could undo a change made elsewhere. One full boot learns them; after that they
       are kept in this browser. */
    if (sameCopy && mode === 'tutor' && typeof REV.timetable !== 'number') sameCopy = false;
    /* ...nor a trainee's copy that holds only the note of their feedback although their self-evaluation is in (store
       v263, 19 Nov 2026): the store keeps a returned TP back until the self-evaluation is in, so the page after
       turning it in has to ask again, whatever the version says. One boot brings the document. */
    if (sameCopy && mode === 'trainee') { try { var fb9 = parse(current('chub:feedback')), se9 = parse(current('chub:selfeval'));
      if (fb9 && fb9.held && fb9.status === 'returned' && se9 && se9.status === 'turned_in') {
        /* once a minute at most: if the self-evaluation has not reached the store (no connection), asking on every page would not help */
        var ask9 = +(sessionStorage.getItem('hub:heldAsk') || 0);
        if (Date.now() - ask9 > 60000) { sessionStorage.setItem('hub:heldAsk', String(Date.now())); sameCopy = false; }
      } } catch (e) {} }
    var JUST_ANSWERED = false;
    if (WAIT) { try { var ja = parse(sessionStorage.getItem('hub:answered')); sessionStorage.removeItem('hub:answered');
      JUST_ANSWERED = !!(ja && ja.p === location.pathname && Date.now() - ja.at < 15000 && Date.now() - (V0 && V0.at || 0) < 15000 && !Object.keys(ledger()).length); } catch (e) {} }
    /* a tutor's CELTA 5 always asks the store too (25 Nov 2026): in a tutorial, "I've submitted, look now" is seconds old,
       and the one-minute shortcut showed the copy from before it */
    var C5_TUTOR = mode === 'tutor' && /(?:^|\/)20_celta5\.html$/.test(location.pathname);
    if (sameCopy && (!WAIT || JUST_ANSWERED) && !C5_TUTOR && Date.now() - (V0.at || 0) < 60000) { settledQuietly(); return; }
    var ASKING = false;
    var ask = function(){
      if (ASKING || STOPPED) return; ASKING = true;
      status('Checking the course\u2026', 'busy');
      var same = sameCopy && !Object.keys(ledger()).length;
      /* a waiting page asks once without the store door's own retries: a store that cannot be reached at all (no
         connection) draws this browser's copy at once, and the asking goes on behind it */
      var ver1 = function(){ return WAIT && S.call ? S.call({ op: 'version', token: S.token() || undefined, noRetry: 1 }, 20000) : S.version(); };
      (same && S.version ? ver1().then(function(r){ return r && r.ver === V0.v; }, function(err){ if (err && err.transient) unanswered(); return false; /* any trouble, an older store included: boot as before, and the boot says if the link is dead */ }) : Promise.resolve(false)).then(function(fresh){
        if (fresh) { if (S.verPut) S.verPut({ cred: CRED, v: V0.v, at: Date.now() }); settledQuietly(); return; }
        return fullBoot();
      }).catch(function(err){
        if (err && err.refused) { if (err.pin) { pinRefused(err); return; } gate(err.message); return; }
        status('Could not reach the course \u2014 ' + (err && err.message || err) + ' (showing this browser\u2019s copy)', 'error');
        unanswered();
      }).then(function(){ ASKING = false; });
    };
    /* what this browser still has to send goes out beside the ask (the held jobs, above); its keys stay this browser's
       until the store has answered them, and an answer that keeps the store's copy lays that down (onKept) */
    ask();
    if (WAIT) {
      setTimeout(function(){ if (!started && !STOPPED) drawStale(); }, 8000);
      /* ...and asked again when the connection or the tab comes back */
      window.addEventListener('online', function(){ if (!FRESH) ask(); });
      document.addEventListener('visibilitychange', function(){ if (document.visibilityState === 'visible' && !FRESH) ask(); });
    }
    return;
    function fullBoot(){
    return bootWithRetries(WAIT ? unanswered : null).then(function(boot){
      if (boot && boot.__ver && S.verPut) S.verPut({ cred: CRED, v: boot.__ver, at: Date.now() }); markVer();
      var p = plan(boot);
      if (p['connect_roster_v1'] != null) p['connect_roster_v1'] = mergeRoster(p['connect_roster_v1']);
      var untouched = Object.keys(p).every(function(k){ return !dirty[k]; });
      if (untouched) {
        var changed = apply(p); noteBoot(p);
        /* ...AND NOT A FEW SECONDS AFTER IT OPENS EITHER (18 Nov 2026). The page draws at once from this browser's copy and
           the course arrives four to six seconds later; with a class saving all lesson it had always moved, so every
           page a tutor opened was drawn twice, the second time under their hands. A page somebody has already started
           on (typed, pressed a control, or has the cursor in a box) keeps what it shows; the newer course is in this
           browser for its next save and the next page. A page nobody has started on is still drawn again. */
        var el0 = document.activeElement, tg0 = el0 && el0.tagName;
        var atWork = TOUCHED || tg0 === 'INPUT' || tg0 === 'TEXTAREA' || tg0 === 'SELECT' || !!(el0 && el0.isContentEditable) || !!document.querySelector('.confirm-overlay, dialog[open], [aria-modal="true"]:not([hidden])');
        if (ownRedraw(changed)) return;
        if (changed.length && !atWork && started) { status('The course has moved on \u2014 refreshing', 'busy'); flushBeacon(); try { sessionStorage.setItem('hub:glanceY:' + location.pathname, String(window.scrollY || 0)); } catch (e) {} setTimeout(function(){ location.reload(); }, 150); return; }
        if (changed.length) { rebuildSnapshot(); if (typeof window.HUB_REDRAW === 'function') { try { window.HUB_REDRAW(); } catch (e) {} } }
      } else {
        // The roster goes in merged: this page's own records are already laid over it.
        var changed = apply(p, function(k){ return !dirty[k] || k === 'connect_roster_v1'; }); noteBoot(p);
        rebuildSnapshot();
        if (ownRedraw(changed)) return;
      }
      LATE_CH = changed;
      try { localStorage.setItem('hub:booted', identity); } catch (e) {}
      mayaSigned();
      afterBoot();
      status(DEMO ? 'Demo \u00b7 kept on this device' : mode === 'assessor' ? 'Assessor view \u2014 read-only' : mode === 'volunteer' ? 'Your page' : 'Live \u2014 saved to the course as you go', DEMO ? 'demo' : 'ok');
      answered();
    }, function(err){
      // The store answering "no" is not the network failing. An expired
      // assessor link, a rotated tutor key, a trainee removed from the course:
      // the page says the link stops working, so it has to stop working, and
      // going on showing the cached course would make that line a lie (found
      // walking the assessor role, 21 Sep 2026). Nothing is deleted -- a
      // trainee may hold drafts the store never got -- the screen simply
      // refuses to render the course.
      /* A PIN refusal with no sheet to ask (the invitation card) is not a dead
         link: the card says the link also has a PIN and stays drawn (v87). */
      if (err && err.refused) { if (err.pin) { pinRefused(err); return; } gate(err.message); return; }
      status('Could not reach the course \u2014 ' + (err && err.message || err) + ' (showing this browser\u2019s copy)', 'error');
      unanswered();
    });
    }
    return;
  }

  // First time on this link in this browser: nothing to show yet, so wait.
  status('Loading from the course\u2026', 'busy');
  /* CHECKING YOUR LINK (10 Oct 2026). Until the store answers, the page's own
     empty frame was on screen -- a made-up trainee link showed "Your CELTA
     paperwork" for several seconds before it was refused, as if it had
     worked. The frame is covered until the answer: lifted for a link that
     opens, replaced by the refusal for one that does not (gate rewrites the
     body), lifted too if the course cannot be reached, so the page and its
     red pill show. */
  var cover = null;
  try {
    cover = document.createElement('div');
    cover.id = 'hubChecking'; cover.setAttribute('role', 'status'); cover.setAttribute('aria-live', 'polite');
    cover.style.cssText = 'position:fixed;inset:0;z-index:2147482000;background:#F3F3F7;display:flex;align-items:center;justify-content:center;transition:opacity .25s;font-family:Karla,Helvetica,sans-serif;color:oklch(42% 0.02 68);';
    /* the mark turns while the link is checked (21 Oct 2026) */
    cover.innerHTML = '<style>@keyframes hubChkSpin{from{transform:rotateY(0deg)}to{transform:rotateY(360deg)}}#hubChecking svg{animation:hubChkSpin 1.4s cubic-bezier(.45,.05,.55,.95) infinite;transform-origin:50% 50%}@media (prefers-reduced-motion:reduce){#hubChecking svg{animation-duration:3s}}</style>'
      + '<div style="display:flex;flex-direction:column;align-items:center;gap:16px;">'
      + '<span style="width:52px;height:52px;border-radius:12px;background:#f8f6f1;box-shadow:inset 0 0 0 1px oklch(85% 0.02 80),0 10px 30px -14px rgba(35,34,32,.25);display:inline-flex;align-items:center;justify-content:center;perspective:300px;">'
      + '<svg viewBox="8 28 104 64" width="34" height="21" fill="none" aria-hidden="true"><path d="M56.1 42.2 A 24 24 0 1 0 56.1 77.8" stroke="#a8803f" stroke-width="13" stroke-linecap="round"></path><path d="M96.1 42.2 A 24 24 0 1 0 96.1 77.8" stroke="#2b2218" stroke-width="13" stroke-linecap="round"></path></svg></span>'
      + '<span style="font-size:0.95rem;">Checking your link\u2026</span></div>';
    (document.body || document.documentElement).appendChild(cover);
  } catch (e) { cover = null; }
  var uncover = function(){ if (!cover) return; var c = cover; cover = null; c.style.opacity = '0'; setTimeout(function(){ if (c.parentNode) c.parentNode.removeChild(c); }, 260); };
  bootWithRetries().then(function(boot){
    if (boot && boot.__ver && S.verPut && S.cred) S.verPut({ cred: S.cred(), v: boot.__ver, at: Date.now() }); markVer();
    var p = plan(boot);
    if (p['connect_roster_v1'] != null) p['connect_roster_v1'] = mergeRoster(p['connect_roster_v1']);
    apply(p, function(k){ return !dirty[k] || k === 'connect_roster_v1'; }); noteBoot(p); exposeMeta(); rebuildSnapshot();
    try { localStorage.setItem('hub:booted', identity); } catch (e) {}
    afterBoot();
    status(DEMO ? 'Demo \u00b7 kept on this device' : mode === 'assessor' ? 'Assessor view \u2014 read-only' : mode === 'volunteer' ? 'Your page' : 'Live \u2014 saved to the course as you go', DEMO ? 'demo' : 'ok');
    markFresh();
  }, function(err){
    if (err && err.refused) { if (err.pin) { return pinRefused(err); } gate(err.message); return 'gated'; }
    status('Could not reach the course \u2014 ' + (err && err.message || err), 'error');
    if (WAIT) staleLine();
  })
    /* whatever went wrong after the answer came, the page is shown, never left under the cover (30 Nov 2026) */
    .catch(function(e){ try { status('Could not lay out the course \u2014 ' + (e && e.message || e), 'error'); } catch (e2) {} })
    .then(function(gated){ if (gated !== 'gated') { uncover(); start(); } });
  }
})();
