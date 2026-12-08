/* The highest teaching-practice NUMBER any screen will accept. Handbook 9.1.2
   says candidates "should teach on a minimum of eight occasions" -- a minimum,
   and a "should", and no maximum anywhere. The cap sat at 8, which made the
   Handbook's OWN worked example unenterable: 10.2 reasons about "a course
   [that] consists of nine 40-minute TP lessons" (audit, 29 Sep 2026). Twelve
   covers that and the shortest sensible lessons inside six hours; the
   planning grid already allowed twelve. This is a bound on numbering, not a
   requirement -- the eight is a note beside the field on Course admin, in
   Cambridge's own words. */
window.HUB_MAX_TP = 12;

/* WHICH observation sheets a trainee turns in, and what Cambridge asks of
   the set. Four screens each held the literal list
   ['filmed1'..'filmed4','live1','live2'], so a center that imported a
   different split -- three filmed and three live, which is what 10.1 actually
   allows -- broke them: live3 never counted and filmed4 was demanded forever,
   so the home page asked for a sheet that did not exist (audit, 29 Sep 2026).
   The set now comes from the course's own wording, falling back to the
   shipped sheets.

   11.2 lists six hours of observation among what trainees "are required
   to" do to meet the course requirements. 10.1, in its own verbs: trainees are given six hours' directed
   observation; "All six hours CAN be live observation, but a center MAY
   choose to provide up to three hours of filmed lessons", and "three hours of
   live online or face-to-face observation MUST be provided by the center".
   So: at most three filmed hours, at least three live hours, six in total --
   and the count that matters is HOURS, not sheets. Lite counted sheets and
   reported "All six turned in", which reads as the six-hour requirement
   discharged when six sheets could total two hours. */
window.hubObservationSet = function(){
  var w = null;
  try { w = JSON.parse(localStorage.getItem('connect_observation_wording_v1')); } catch (e) {}
  var src = (w && (w.filmed || w.live)) ? w : (window.CONNECT_HUB_OBSERVATION_DEFAULTS || {});
  var ids = function(g){ return ((src && src[g]) || []).map(function(t){ return t && t.id; }).filter(Boolean); };
  var filmed = ids('filmed'), live = ids('live');
  return { filmed: filmed, live: live, all: filmed.concat(live) };
};
/* Minutes turned in, per group, from the sheets' own Length header. */
/* Minutes as a person says them: "3 h 15 min", not "3.3" (walk, 24 Oct 2026:
   195 minutes read as 3.3 of 6 hours). */
window.hubHoursText = function(min){
  min = Math.max(0, Math.round(Number(min) || 0));
  var h = Math.floor(min / 60), m = min % 60;
  return h ? h + ' h' + (m ? ' ' + m + ' min' : '') : m + ' min';
};
/* A sheet's Length as minutes (1 Dec 2026). The digits were run together, so a video length written as a clock time read
   "1:03:41" as 10,341 minutes, and a trainee showed 406 h of 6 h watched. A clock time is h:mm:ss, or mm:ss (or h:mm up to
   4 hours); "1 h 30", "1h30m" and "90 min" read as they say; a plain number is minutes. */
window.hubLengthMinutes = function(v){
  var t = String(v == null ? '' : v).trim().toLowerCase(); if (!t) return 0;
  var c = t.match(/(\d+)\s*[:.]\s*(\d{1,2})(?:\s*[:.]\s*(\d{1,2}))?/);
  if (c && /:/.test(t)) { var a = +c[1], b = +c[2];
    if (c[3] != null) return Math.round(a * 60 + b + (+c[3]) / 60);
    return a <= 4 ? a * 60 + b : Math.round(a + b / 60); }
  var h = t.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h)(?![a-z])/), mm = t.match(/(\d+)\s*(?:minutes?|mins?|m)(?![a-z])/);
  if (h || mm) { var hm = h ? parseFloat(h[1]) * 60 : 0, rest = mm ? +mm[1] : (h ? (+((t.slice(t.indexOf(h[0]) + h[0].length).match(/\d+/) || [0])[0])) : 0); return Math.round(hm + rest); }
  var n = t.match(/\d+/); return n ? +n[0] : 0;
};
window.hubObservationHours = function(records){
  var set = window.hubObservationSet(), w = records || {};
  /* A sheet that declares its own length counts at that length when the
     trainee has not written one over it -- the two live sheets are 90
     minutes each. */
  var declared = {};
  (function(){
    var d = null;
    try { d = JSON.parse(localStorage.getItem('connect_observation_wording_v1')); } catch (e) {}
    var from = (d && (d.filmed || d.live)) ? d : (window.CONNECT_HUB_OBSERVATION_DEFAULTS || {});
    ['filmed', 'live'].forEach(function(g){ ((from && from[g]) || []).forEach(function(t){ if (t && t.id && t.minutes) declared[t.id] = t.minutes; }); });
  })();
  var mins = function(list){ var t = 0, n = 0;
    list.forEach(function(k){ var r = w[k]; if (!r || !r.turnedInAt) return; n++;
      /* THE COURSE SETS THE LENGTH (Ramy, 1 Dec 2026: "the length of the observation tasks are the same, and the length of
         the demo lessons are the same"): a sheet whose length is set on Observation wording counts at that length, whatever
         the trainee typed; a sheet with none still reads the trainee's own. */
      var m = declared[k] || window.hubLengthMinutes((r.a || {}).hLength);
      if (m > 0) t += m; });
    return { minutes: t, turnedIn: n }; };
  var f = mins(set.filmed), l = mins(set.live);
  var total = f.minutes + l.minutes;
  var notes = [];
  /* The live check used to need some live minutes before it would speak, so a
     course with NO live observation said nothing at all -- the one case that
     most needs saying. It now waits for the sheets to be in, then answers. */
  var complete = (f.turnedIn + l.turnedIn) >= set.all.length && set.all.length > 0;
  if (f.minutes > 180) notes.push('over three hours of filmed observation \u2014 10.1 lets a center provide up to three');
  if (complete && l.minutes < 180) notes.push('under three hours of live observation \u2014 10.1: three hours of live online or face-to-face observation must be provided');
  if (complete && total < 360) notes.push('under six hours in total \u2014 11.2: trainees are required to observe experienced teachers for a total of six hours');
  return { filmed: f, live: l, totalMinutes: total, turnedIn: f.turnedIn + l.turnedIn, of: set.all.length, notes: notes };
};

// Shared by every screen: the styled confirm (screen 1 had its own since the
// 22 Aug 2026 three-fixes spec; screens 2, 3, 4, 8 and the home page still
// called the browser's confirm(), which shows the page origin in its chrome
// and, in an embedded browser, can be dismissed before anyone sees it --
// "Start next TP" on screen 4 did nothing in review, Hub walk 20 Sep 2026),
// and one date formatter, so a plan dated 2026-09-24 prints as
// 24 September 2026 in the assembled documents.
(function(){
  if(!document.getElementById('hub-shared-css')){
    var css=document.createElement('style'); css.id='hub-shared-css';
    css.textContent=".confirm-overlay{position:fixed; inset:0; background:rgba(35,25,15,0.4); display:flex; align-items:center; justify-content:center; z-index:1000; padding:20px; animation:hubFadeIn 180ms ease-out;}"+
      "@keyframes hubFadeIn{from{opacity:0} to{opacity:1}} @media (prefers-reduced-motion: reduce){.confirm-overlay{animation:none}}"+
      ".confirm-modal{background:var(--paper,#fdfcf9); border-radius:6px; border-top:3px solid var(--brick,#8c2f1f); padding:22px 24px; max-width:400px; width:100%; box-shadow:0 8px 30px rgba(0,0,0,0.18);}"+
      ".confirm-message{margin:0 0 18px; font-size:0.92rem; color:var(--ink,#2b2620); line-height:1.55;}"+
      ".confirm-actions{display:flex; justify-content:flex-end; gap:10px;}"+
      ".confirm-actions button{font-family:'Karla',sans-serif; font-size:0.85rem; font-weight:600; padding:9px 18px; border-radius:20px; border:1.5px solid var(--sand-line,#e2d9c8); cursor:pointer;}"+
      // The cancel button is a control, so it takes the control fill (--box) like
// every other button in Lite; the literal is the same warm tone, for a page
// that has not declared the token.
      ".confirm-cancel{background:var(--box,#faf1e4); color:var(--ink,#2b2620);}"+
      ".confirm-cancel:hover{background:var(--sand-deep,#f3efe6);}"+
      ".confirm-type{display:block; margin:0 0 16px;}"+
      ".confirm-type span{display:block; font-family:'Karla',sans-serif; font-size:0.78rem; font-weight:600; color:var(--grey,#6d655c); margin-bottom:6px;}"+
      ".confirm-type input{width:100%; box-sizing:border-box; font-family:'Karla',sans-serif; font-size:0.92rem; padding:9px 11px; border:1.5px solid var(--sand-line,#e2d9c8); border-radius:6px; background:var(--box,#faf1e4); color:var(--ink,#2b2620);}"+
      ".confirm-type input:focus{outline:none; border-color:var(--teal,#0f4a4b);}"+
      ".confirm-action[disabled]{opacity:.45; cursor:not-allowed;}"+
      ".confirm-action{background:var(--brick,#8c2f1f); color:var(--paper,#fdfcf9); border-color:var(--brick,#8c2f1f);}"+
      ".confirm-action:hover{background:oklch(40% 0.15 27);}";
    document.head.appendChild(css);
  }
  // One hover rule for every clickable card, one for every pill and button
  // (Ramy, 20 Sep 2026: "one rule for all the cards, one rule for all the
  // pills"), on every screen. Chosen states keep their own color; disabled
  // things do nothing.
  //
  // The ring and wash carry NO HUE (Ramy, 23 Sep 2026: "that green hover on
  // the pills is a bit too much... a softer green or a different color
  // altogether", then option D of four). They used to be teal in three
  // places at once -- ring, wash and border -- which put a green halo on
  // every control whatever color the control itself was, and once the
  // structural color went gold that meant a green ring around a gold fill.
  // Hue-free, hover says "your mouse is on something" and nothing else, so
  // gold still means "the action here" and teal "the decision".
  //
  // A control with a fill of its own is left out of the wash, or the wash
  // replaces the fill -- which is what happened to .btn-gold and .btn-add
  // the moment they existed. Any new filled class has to be added here too.
  if(!document.getElementById('hub-hover-css')){
    var hcss=document.createElement('style'); hcss.id='hub-hover-css';
    // Ramy, 20 Sep 2026: the credit is a watermark like Connect's -- in the header band beside the mark, on the landing screens only, never a door.
    hcss.textContent=":root{ --hub-ring: 0 0 0 2px oklch(86% 0.014 82); --hub-wash: oklch(96% 0.009 82); --bronze: oklch(50% 0.09 62); }"+
      ".hub-credit{ font-family:'Karla',sans-serif; font-size:11px; letter-spacing:0.01em; color:color-mix(in oklab, var(--bronze) 85%, transparent); white-space:nowrap; margin-left:12px; align-self:center; }"+
      ".hub-credit b{ font-weight:700; }"+
      "@media (max-width:768px){ .hub-credit{ display:none; } }"+
      "a.card, a.room, .tk-card[href], .cell, .list-row > button:first-child{ transition: transform .12s ease, box-shadow .12s ease, border-color .12s ease; }"+
      "a.card:hover, a.room:hover, .cell:hover{ transform: translateY(-1px); box-shadow: var(--hub-ring); }"+
      ".cell:hover .chip{ box-shadow: none; }"+
      "button:not(:disabled), .btn, a.act, .chip[data-role], .pchip, .crit-toggle, .picker button, .filter, .tab, .sg, .rb, .copyfirst, .rowbtn, .export-return, .order-arrows button{ transition: box-shadow .12s ease, background-color .12s ease, border-color .12s ease; }"+
      "button:not(:disabled):not(.tab):not(.filter):not(.sg):not(.say-pill):hover, .btn:not(:disabled):hover, a.act:hover, .chip[data-role]:not(.disabled):hover, .pchip:hover, .crit-toggle:hover, .picker button:hover, .rb:hover, .copyfirst:hover, .rowbtn:hover{ box-shadow: var(--hub-ring); }"+
      /* .btn is excluded too. On a course page .btn is already a FILLED teal
         button (hub-house: .hub-course .btn) with its own lift, but it carries
         none of the class names listed above -- so this rule out-specified the
         lift and washed the fill out to near-white while the label stayed
         paper-coloured. Ramy, 4 Oct 2026, on the Apply button: "it completely
         disappears when you hover over it." */
      /* ...and the say-something pill, a filled plum button with a hover of
         its own (hub-say.js). Ramy, 6 Oct 2026, on the tutor's dashboard: "it
         just goes completely washed." This rule was turning the plum to the
         wash with the label still paper. */
      /* ...and every other filled one the hover sweep found (26 Oct 2026, 947 controls on every screen): a chosen tab or
         language, the red "today" day, a red deadline, a gold Save, Print my TP point. hub-house.css lifts them instead. */
      /* ONE HOVER FOR EVERY PILL (Ramy, 11 Nov 2026: "have one rule for all of them ... make it rise and just the edge
         would change color"). The wash that stood here swapped a button's background for near-white, so every filled
         button had to be named as an exception, and each new one that was not named turned white under the mouse.
         It is gone: a hover never changes a fill. hub-house.css lifts the pill and colours its edge. */
      "@media (prefers-reduced-motion: reduce){ a.card, a.room, .cell, button, .btn{ transition: none; } a.card:hover, a.room:hover, .cell:hover{ transform: none; } }";
    document.head.appendChild(hcss);
  }
  /* Nothing pinned to the screen belongs on paper. The sync pill and the
     dictation bar are both position:fixed and both were printing into the
     corner of every document the TP loop produces -- the lesson plan, the
     self-evaluation, the teaching practice record and the assignment record,
     which are exactly the pages that go into the trainee's portfolio and in
     front of the assessor. Only screens 12 and 13 had thought to hide the pill
     (print sweep, 21 Sep 2026). Done once here so a new screen cannot forget. */
  if(!document.getElementById('hub-print-css')){
    var pcss=document.createElement('style'); pcss.id='hub-print-css';
    pcss.textContent='@media print{#hubSync,.dictbar,.ipa-bar,.credit-pill{display:none !important;}}';
    document.head.appendChild(pcss);
  }
  if(!document.getElementById('hub-steps-css')){
    var scss=document.createElement('style'); scss.id='hub-steps-css';
    scss.textContent=".hub-steps{list-style:none; margin:14px auto 0; padding:0; display:flex; flex-wrap:wrap; justify-content:center; gap:6px 14px; max-width:760px;}"+
      ".hub-steps li{font-family:'Karla',sans-serif; font-size:0.8rem; color:var(--grey,#6b6259); display:flex; align-items:center; gap:6px;}"+
      ".hub-steps li b{font-family:'Karla',sans-serif; font-weight:700; font-size:0.7rem; width:18px; height:18px; border-radius:50%; background:var(--teal,#1E6B63); color:#fff; display:inline-flex; align-items:center; justify-content:center; flex:none;}";
    document.head.appendChild(scss);
  }
  // Connect's auto-bullets (src/lib/bullet-list.ts): an empty field seeds its
  // first bullet on focus, Enter starts the next, Backspace on an empty bullet
  // removes it. Applied to list-type fields only, never to prose.
  /* The online rooms strip (Zoom, Meet, Teams) -- Course admin -> Settings
     -> Online rooms. Returns '' when the course has none, so a page can drop
     it into a container and hide nothing by hand. */
  /* Ramy, 28 Sep 2026: "they should be able to access all rooms and choose
     theirs." Everyone sees every room. A room's optional "For" group never
     hides it: on a trainee's home (opts.group = their group) their group's
     rooms come first and say "your group"; on the tutor and assessor screens
     (opts.all) every button shows its group. Lite does not know which tutor
     is which -- one tutor key -- so tutors pick theirs like everyone else. */
  /* A thing that is leaving fades over 160 ms and goes when the fade has
     ENDED -- not on a timer that could fire mid-fade. The fade starts on the
     next frame so the transition is registered before the opacity moves
     (1 Oct 2026: a timer-based fade was removed at opacity 0.74 and the frame
     scan of the film still saw a cut). */
  window.hubFadeAway=function(el, after){
    if(!el){ if(after) after(); return; }
    var gone=false; function go(){ if(gone) return; gone=true; try{ el.remove(); }catch(e){} if(after) after(); }
    el.style.transition='opacity 160ms ease-in';
    el.addEventListener('transitionend', go, { once:true });
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ el.style.opacity='0'; }); });
    setTimeout(go, 420);
  };
  window.hubOnlineRoomsHTML=function(settings, opts){
    opts=opts||{};
    var rooms=(settings&&Array.isArray(settings.onlineRooms)?settings.onlineRooms:[]).filter(function(r){ return r&&r.url&&/^https?:\/\//i.test(r.url); });
    /* Ramy, 28 Sep 2026: the assessor "should only see the rooms assigned to
       them by the MCT -- too confusing otherwise." opts.assessor keeps the
       ticked rooms only; none ticked, no strip. */
    if(opts.assessor) rooms=rooms.filter(function(r){ return !!r.assessor; });
    /* "ONLY THE ASSESSOR" (Ramy, 4 Dec 2026: "Why is the Zoom link with the assessor meeting showing on the timetable?").
       The store already keeps such a room from trainees and volunteer students; a tutor sees every room, and nothing
       said this one was not the trainees'. It now says "tutor view only" beside its name (his wording, the same evening). The filter below is a
       second lock for a page reading an older copy of the settings. */
    if(window.HubMode!=='tutor'&&window.HubMode!=='assessor') rooms=rooms.filter(function(r){ return !r.assessorOnly; });
    if(!rooms.length) return '';
    var mine=String(opts.group||'');
    if(mine) rooms=rooms.slice().sort(function(a,b){ return (String(b.group||'')===mine)-(String(a.group||'')===mine); });
    var e=function(v){ return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); };
    /* An assessor is not choosing between rooms -- the center has ticked the
       one they are joining -- so the button does not need the center's own
       label for it. Ramy, 1 Oct 2026: "the assessor link, the online room,
       should not read teaching practice, it should just say join here." It
       says Join the room -- generic on purpose, because the same room holds
       the lesson, the feedback, the tutorial and the grading meeting (Ramy,
       1 Oct 2026: "don't say join the lesson") -- and `opts.when` puts the
       time beside it. */
    var lbl=function(r){ return opts.assessor ? 'Join the room' : (r.label||'Join'); };
    /* The assessor's strip carries no label: two pills that say what they are
       need no heading over them (Ramy, 1 Oct 2026). */
    return '<div class="online-rooms">'+(opts.assessor?'':'<span class="or-lbl">Online rooms</span>')+rooms.map(function(r){
      var g=String(r.group||''), who='';
      if(opts.assessor) who='';
      else if(r.assessorOnly) who='<small>tutor view only</small>';
      else if(g&&mine&&g===mine) who='<small>your group</small>';
      else if(g&&(opts.all||mine)) who='<small>Group '+e(g)+'</small>';
      /* The camera says it is an online room (Ramy, 25 Oct 2026); it takes the place of the dot. */
      return '<a class="or-join has-cam'+(g&&mine&&g===mine?' mine':'')+'" href="'+e(r.url)+'" target="_blank" rel="noopener noreferrer"><svg class="cam" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="14" height="12" rx="2.5"/><path d="M16 10.5l6-3.5v10l-6-3.5z"/></svg>'+e(lbl(r))+who+'</a>'; }).join('')+'</div>';
  };
  /* An initials tile for a person (Ramy, 28 Sep 2026: "should trainees have
     avatars as well, with their initials, like the tutors? perhaps a
     different color?"). Staff are teal, trainees sand with ink initials,
     so the two read apart at a glance; the color never follows the person. */
  window.hubInitials=function(name){ return String(name||'').trim().split(/\s+/).slice(0,2).map(function(w){ return w[0]||''; }).join('').toUpperCase(); };
  /* ONE RULE FOR A TRAINEE'S TILE (Ramy, 24 Oct 2026: "lose the avatar with
     the initials ... keep the letters all the way through everywhere"). A
     trainee is their teaching-set letter, A to F in each group, as the course
     admin places them (settings.slotOf) and hub-rotation deals them. Never
     initials, never an alphabetical count: where no letter is known there is
     no tile. Staff keep their initials. */
  var LETTERS = null;
  window.hubLetters = function(){
    if (LETTERS) return LETTERS;
    var out = { byToken: {}, byName: {} };
    if (!window.hubRotation || !hubRotation.lettersFor) return out;
    var r = null; try { r = JSON.parse(localStorage.getItem('connect_roster_v1') || 'null'); } catch (err) {}
    var by = {};
    Object.values((r && r.trainees) || {}).forEach(function(t){ if (!t || !t.name) return; var g = String(t.group || ''); (by[g] = by[g] || []).push({ token: String(t.id || t.token || ''), name: t.name }); });
    Object.keys(by).forEach(function(g){ hubRotation.lettersFor(by[g]).forEach(function(p){ if (!p.letter) return; var v = { letter: p.letter, idx: p.idx, group: g }; out.byToken[p.token] = v; out.byName[p.name] = v; }); });
    if (Object.keys(out.byToken).length) LETTERS = out;
    return out;
  };
  window.hubLetterOf = function(token, name){
    var L = window.hubLetters();
    var v = (token && L.byToken[String(token)]) || (name && L.byName[name]);
    if (v) return v.letter;
    /* a trainee's browser has no roster: the places the course admin set say it directly */
    var s = null; try { s = JSON.parse(localStorage.getItem('connect_course_settings') || 'null'); } catch (err) {}
    return (token && s && s.slotOf && /^[A-F]$/.test(String(s.slotOf[String(token)] || ''))) ? String(s.slotOf[String(token)]) : '';
  };
  window.hubAvatar=function(name, kind, token){
    var e=function(v){ return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); };
    if (kind==='staff') return '<span class="avi avi-staff" aria-hidden="true">'+e(window.hubInitials(name))+'</span>';
    var l = window.hubLetterOf(token, name);
    return l ? '<span class="avi avi-cand" aria-hidden="true">'+e(l)+'</span>' : '';
  };

  /* The install hint, on the pages people live on; never when already
     installed. Chrome/Edge hand us a real Install button (beforeinstallprompt);
     iPhone gets the words for Share -> Add to Home Screen; anything else gets
     the plain sentence.

     IT SHRINKS, IT DOES NOT LEAVE. Ramy, 6 Oct 2026, walking as a tutor: "Not
     now is the only one that is clickable, but I'm afraid if I click on it, it
     won't come back... it should just always be there, like a small coin, out
     of the way but still kind of there... treat it as something important."
     It used to vanish for a week on Not now. Now Not now folds the card into a
     small chip in the same place, the chip stays on every visit until the app
     is installed, and pressing it opens the card again.

     ALREADY INSTALLED, OPENED IN A TAB. Chrome will not fire
     beforeinstallprompt for an app that is installed, so the person who has
     it and happens to open the link in a browser tab (Ramy, today) got the
     sentence with nothing to press. navigator.getInstalledRelatedApps, with
     the manifest listing itself under related_applications, tells us; then
     the card says so and offers nothing to install. */
  window.hubInstallHint = function(host, who){
    if (!host) return;
    try {
      if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone) return;
      if (localStorage.getItem('chub:installHintDone') === 'installed') return;
    } catch (e) { return; }
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
    /* Ramy, 17 Oct 2026, in Chrome on his Mac: the card said "use Install in
       the address bar" and there was no Install. Chrome offers Install only
       when it will install the page; when it will not -- most often because
       another Lite app (the tutor's, a trainee's) is already installed, and
       they share one address -- the card now says so instead of pointing at
       a button that is not there. Safari on a Mac gets its own words, and
       Firefox, which cannot install it, says so. */
    var ua = navigator.userAgent;
    var macSafari = !ios && /Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome|Chromium|Edg\//.test(ua);
    var firefox = /Firefox\//.test(ua);
    /* One state per page, whatever redraws the card: Chrome fires
       beforeinstallprompt once, so a card drawn after it must still know. */
    var G = window.__hubInstall || (window.__hubInstall = { deferred: null, already: false, t0: Date.now(), hosts: [] });
    var noOffer = false;
    var deferred = G.deferred, already = G.already;
    var folded = (function(){ try { return !!localStorage.getItem('chub:installHintDone'); } catch (e) { return false; } })();
    var MARK = '<svg viewBox="8 28 104 64" width="16" height="10" fill="none" aria-hidden="true"><path d="M56.1 42.2 A 24 24 0 1 0 56.1 77.8" stroke="currentColor" stroke-width="13" stroke-linecap="round"></path><path d="M96.1 42.2 A 24 24 0 1 0 96.1 77.8" stroke="currentColor" stroke-width="13" stroke-linecap="round" opacity=".55"></path></svg>';
    var draw = function(){
      /* Only when there is something to press or follow (Ramy, 18 Oct 2026: "I
         can't really put it anywhere. The only thing I can click on is not
         now"): Chrome's own Install button, or Safari's and the iPhone's steps.
         Chrome that will not install, Firefox, or an app already installed:
         no card at all. */
      if (already || !(ios || macSafari || deferred)) { host.hidden = true; return; }
      host.hidden = false;
      host.classList.toggle('coin', folded);
      if (folded) {
        host.innerHTML = '<button type="button" class="install-chip">' + MARK + 'Put Connect Lite on your ' + (ios ? 'phone' : 'phone or computer') + '</button>';
        host.querySelector('.install-chip').addEventListener('click', function(){ folded = false; draw(); });
        return;
      }
      var how = already ? '<span>It is already installed here — this tab is the website. Open <b>Connect Lite</b> from your apps and it remembers your link.</span>'
              : deferred ? '<button type="button" class="btn-install">Install Connect Lite</button>'
              : ios ? '<span>Tap <b>Share</b>, then <b>Add to Home Screen</b>.</span>'
              : macSafari ? '<span>In Safari, choose <b>File</b>, then <b>Add to Dock</b>.</span>'
              : firefox ? '<span>Firefox cannot install it. Open this link in Chrome, Edge or Safari to install it.</span>'
              : noOffer ? '<span>This browser is not offering to install it here. That usually means Connect Lite is already installed on this ' + (/Android|Mobi/i.test(ua) ? 'phone' : 'computer') + ': look for it in your apps.</span>'
              : '<span>Checking whether this browser can install it\u2026</span>';
      host.innerHTML = '<span><b>Put Connect Lite on your ' + (ios ? 'phone' : 'phone or computer') + '.</b> It opens like an app and remembers your link.</span>' + how + '<button type="button" class="dismiss">Not now</button>';
      var b = host.querySelector('.btn-install'); if (b) b.addEventListener('click', function(){ if (!deferred) return; deferred.prompt(); deferred.userChoice.then(function(r){ if (r && r.outcome === 'accepted') installed(); }); });
      host.querySelector('.dismiss').addEventListener('click', fold);
    };
    var fold = function(){ try { localStorage.setItem('chub:installHintDone', String(Date.now())); } catch (e) {} folded = true; draw(); };
    var installed = function(){ try { localStorage.setItem('chub:installHintDone', 'installed'); } catch (e) {} host.hidden = true; };
    window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); G.deferred = deferred = e; if (!folded) draw(); });
    window.addEventListener('appinstalled', installed);
    try {
      if (navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(function(apps){ if (apps && apps.length) { G.already = already = true; if (!folded) draw(); } }, function(){});
    } catch (e) {}
    draw();
    /* Chrome fires beforeinstallprompt within a moment of loading when it
       will install; silence after that means it will not, here. */
    if (!ios && !macSafari && !firefox) setTimeout(function(){ if (!G.deferred && !G.already) { noOffer = true; if (!folded) draw(); } }, Math.max(0, 3500 - (Date.now() - G.t0)));
  };
  window.hubBullets=function(el){
    if(!el || el.dataset.hubBullets) return; el.dataset.hubBullets='1';
    var B='\u2022 ';
    el.addEventListener('focus',function(){ if(el.value==='' && !el.disabled){ el.value=B; try{ el.setSelectionRange(B.length,B.length); }catch(e){} } });
    el.addEventListener('keydown',function(e){
      var s=el.selectionStart, t=el.selectionEnd, v=el.value; if(s==null) return;
      if(e.key==='Enter'){ e.preventDefault(); var next=v.slice(0,s)+'\n'+B+v.slice(t); el.value=next; var c=s+1+B.length; el.setSelectionRange(c,c); el.dispatchEvent(new Event('input',{bubbles:true})); }
      else if(e.key==='Backspace' && s===t){ var lineStart=v.lastIndexOf('\n',s-1)+1; if(v.slice(lineStart,s)===B){ e.preventDefault(); var cut=lineStart>0?lineStart-1:0; el.value=v.slice(0,cut)+v.slice(s); el.setSelectionRange(cut,cut); el.dispatchEvent(new Event('input',{bubbles:true})); } }
    });
    el.addEventListener('blur',function(){ if(el.value.trim()===B.trim()){ el.value=''; el.dispatchEvent(new Event('input',{bubbles:true})); } });
  };
  if(!window.confirmModal){
    /* A third argument asks the person to TYPE something before the action
       opens: confirmModal(msg, 'Delete', { type:'c4', hint:'Type c4 to delete it' }).
       Used where a click alone is too cheap for what it does. It resolves with
       the typed text, so a caller can pass the very words the person wrote on
       to the store rather than filling the confirmation in for them. */
    window.confirmModal=function(message, actionLabel, opts){
      opts = opts || {};
      var want = opts.type == null ? null : String(opts.type);
      return new Promise(function(resolve){
        var overlay=document.createElement('div');
        overlay.className='confirm-overlay';
        overlay.innerHTML='<div class="confirm-modal" role="alertdialog" aria-modal="true"><p class="confirm-message"></p>'
          + (want==null ? '' : '<label class="confirm-type"><span></span><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false"></label>')
          + '<div class="confirm-actions"><button type="button" class="confirm-cancel">Cancel</button><button type="button" class="confirm-action"></button></div></div>';
        overlay.querySelector('.confirm-message').textContent=message;
        if(opts.cancel) overlay.querySelector('.confirm-cancel').textContent=opts.cancel;   /* a name for the cancel button, e.g. Go back (1 Nov 2026) */
        var actionBtn=overlay.querySelector('.confirm-action');
        actionBtn.textContent=actionLabel||'Continue';
        var input=overlay.querySelector('.confirm-type input');
        if(input){
          overlay.querySelector('.confirm-type span').textContent=opts.hint||('Type '+want+' to confirm');
          actionBtn.disabled=true;
          /* Case-insensitive, because the thing being typed is usually on
             screen in a different case: the owner console's cards head with the
             minted handle "C2 - 20 September 2026" while the id is "c2", so
             copying what you can see left the button dead and said nothing
             about why (walk, 21 Sep 2026). Matching still demands the right
             id -- which course goes is the whole point of the guard -- and the
             resolved value is the canonical one, so the store is handed the id
             it stores rather than the reader's capitalisation. */
          input.addEventListener('input',function(){ actionBtn.disabled = input.value.trim().toLowerCase()!==want.toLowerCase(); });
          input.addEventListener('keydown',function(e){ if(e.key==='Enter' && !actionBtn.disabled) actionBtn.click(); });
        }
        document.body.appendChild(overlay);
        function cleanup(result){ document.removeEventListener('keydown',onKey); hubFadeAway(overlay); resolve(result); }
        function onKey(e){ if(e.key==='Escape') cleanup(false); }
        document.addEventListener('keydown',onKey);
        overlay.addEventListener('mousedown',function(e){ if(e.target===overlay) cleanup(false); });
        overlay.querySelector('.confirm-cancel').addEventListener('click',function(){ cleanup(false); });
        actionBtn.addEventListener('click',function(){ if(actionBtn.disabled) return; cleanup(input ? (want==null ? input.value.trim() : want) : true); });
        (input||actionBtn).focus();
      });
    };
  }
  /* Takes a date, or a timestamp with a date at the front. It used to accept
     ONLY a bare YYYY-MM-DD and hand anything else straight back, so passing a
     returnedAt printed "Last updated 2026-10-12T10:00:00.000Z" on screen --
     a formatting slip turning into visible machinery rather than an error
     (21 Sep 2026). A timestamp's date part is read as written, not converted:
     the callers store local days, and a zone shift would move one. */
  window.niceDate=function(iso){
    var s=String(iso||''), m=s.match(/^(\d{4}-\d{2}-\d{2})/);
    if(!m) return s;
    var d=new Date(m[1]+'T00:00:00');
    if(isNaN(d.getTime())) return s;
    return d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
  };
})();

/* Bringing something into view, and actually getting there.

   Three screens asked the browser to scroll smoothly -- the tracker to its
   detail strip, the assessor pack to a teaching practice it was deep-linked
   to, the owner console to a course just made. `behavior: 'smooth'` is
   SILENTLY A NO-OP in some engines: measured on 21 Sep 2026, both
   scrollIntoView and window.scrollTo moved nothing at all with it and moved
   correctly without it. So a tutor clicking a cell on the tracker opened a
   detail strip below the fold and saw nothing happen, and the owner console's
   new course was never brought up.

   Same shape as hubCopy: ask for the nice thing, then check, and guarantee the
   outcome. Reduced motion skips straight to the reliable one. */
window.hubScrollIntoView = function(el, block){
  if (!el || !el.scrollIntoView) return;
  var where = block || 'center';
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(e){}
  var seen = function(){
    var r = el.getBoundingClientRect();
    return r.top < (window.innerHeight || 0) && r.bottom > 0;
  };
  if (seen()) return;
  if (reduce) { try { el.scrollIntoView({ block: where }); } catch(e){} return; }
  var was = window.scrollY;
  try { el.scrollIntoView({ behavior: 'smooth', block: where }); } catch(e){}
  setTimeout(function(){
    if (Math.abs(window.scrollY - was) < 2 && !seen()) {
      try { el.scrollIntoView({ block: where }); } catch(e){}
    }
  }, 300);
};

/* Course admin and the assignment-wording editor are the CENTRE's rooms, and
   they never checked who was in them. An assessor -- or a trainee -- who
   reached either got the full form: 13 editable fields and a live Save on
   Course admin, 41 on the wording editor. hub-sync blocks the write, so
   nothing they typed ever reached the course and the center's record was never
   at risk. But the screen said "Saved -- <course>." and their own copy of the
   course took the change, so from then on they were reading a course that did
   not exist: walking the assessor role on 21 Sep 2026 the header read
   "ASSESSOR CHANGED THIS" for the rest of the session.

   A door, not a disabled form: there is nothing here for them to read, so the
   room says whose it is and points them back to their own. Tutors are
   untouched. */
/* Whose room a screen belongs to. A link that is not for this room gets the
   refusal below rather than the working screen: before this, a trainee or an
   assessor who reached the center's setup got the full editable form and a
   Save that said "Saved" while hub-sync quietly dropped the write (walk,
   21 Sep 2026) -- and the tutor's feedback screen and the trainee's
   submission form were still open to everyone (walk, 22 Sep 2026). */
function hubRoomRefusal(title, who, mode){
  var back = mode === 'assessor'
    ? { href: '12_assessor_pack.html', label: 'Open your assessor pack' }
    : mode === 'tutor'
      ? { href: '5_tutor_dashboard.html', label: 'Back to your dashboard' }
      : mode === 'volunteer'
        ? { href: '26_volunteer.html', label: 'Back to your page' }
        : { href: 'index.html', label: 'Back to your course' };
  document.documentElement.style.background = 'oklch(92.5% 0.012 85)';
  document.body.style.cssText = 'margin:0;background:oklch(92.5% 0.012 85);';
  document.body.innerHTML =
    '<div style="max-width:560px;margin:0 auto;padding:16vh 20px 0;font-family:Karla,Helvetica,sans-serif;color:oklch(23.5% 0.017 65);">'
    + '<div style="display:flex;align-items:center;gap:9px;margin-bottom:26px;">'
    + '<span style="width:30px;height:30px;border-radius:7px;background:#f8f6f1;box-shadow:inset 0 0 0 1px oklch(85% 0.02 80);display:inline-flex;align-items:center;justify-content:center;">'
    + '<svg viewBox="8 28 104 64" width="20" height="12" fill="none">'
    + '<path d="M56.1 42.2 A 24 24 0 1 0 56.1 77.8" stroke="#a8803f" stroke-width="13" stroke-linecap="round"></path>'
    + '<path d="M96.1 42.2 A 24 24 0 1 0 96.1 77.8" stroke="#2b2218" stroke-width="13" stroke-linecap="round"></path>'
    + '</svg></span>'
    + '<span style="position:relative;display:inline-block;">'
    + '<span style="font-family:Instrument Serif,Georgia,serif;font-style:italic;font-size:21px;line-height:0.85;color:oklch(63% 0.096 72);">Connect</span>'
    + '<span style="position:absolute;left:1px;top:100%;margin-top:2px;font-family:Instrument Sans,Karla,sans-serif;font-weight:600;font-size:8px;line-height:1;letter-spacing:0.24em;text-transform:uppercase;">Lite</span>'
    + '</span></div>'
    + '<h1 style="font-family:Newsreader,Georgia,serif;font-weight:700;font-size:1.9rem;line-height:1.2;margin:0 0 10px;">' + title + '</h1>'
    + '<p style="font-size:0.92rem;line-height:1.65;color:oklch(42% 0.02 68);margin:0 0 20px;">' + who + ' Nothing you change here would reach the course.</p>'
    + '<a href="' + back.href + '" style="font-family:Karla,sans-serif;font-size:0.82rem;font-weight:600;height:34px;padding:0 15px;border-radius:6px;border:1.5px solid oklch(89.5% 0.012 82);background:oklch(96.2% 0.02 80);color:oklch(23.5% 0.017 65);display:inline-flex;align-items:center;text-decoration:none;">' + back.label + '</a>'
    + '</div>';
  return true;
}

window.hubCentreRoomOnly = function(){
  var mode = window.HubMode;
  if (mode === 'tutor' || !mode) return false;
  return hubRoomRefusal('This room belongs to the center',
    mode === 'assessor'
      ? 'Your link is read-only, and this page is where the center sets the course up.'
      : 'This page is where your center sets the course up.', mode);
};

/* The tutor's own screens: writing feedback, marking an assignment.
   `hubTutorRoomOnly({ assessor: true })` lets the assessor in as well, for a
   screen that is the tutors' to WRITE but the assessor's to READ. The grades
   report is the one: agreeing the final grades and filing them is the
   assessor's own job, and that page has always had a read-only mode built for
   them -- it was this guard, added on 22 Sep 2026 to keep a trainee out,
   that swept the assessor out with them. Read-only is enforced separately, by
   the page's own RO flag and by the store, which refuses every write from an
   assessor key. */
/* THE FINAL COURSE REPORT'S OWN WORDS (Ramy, 1 Nov 2026: "it should be editable anyway"). The printed headings and
   lines a center may want in its own words or spelling. Course admin keeps a center's version in settings.reportWording;
   a box left empty prints these. Read by 16_final_report.html; shown as each box's placeholder in Course admin.
   WORD FOR WORD the center's end-of-course report template (Ramy, 1 Nov 2026: "Cambridge insists that the final reports
   should read that way. Word for word"), British spelling included: this is a Cambridge document, not Lite's American. */
window.HUB_REPORT_WORDING = {
  areasHeading: 'Achievements in Individual Assessment Areas',
  intro: 'The grades in this section refer to the two assessment areas in the Cambridge CELTA Syllabus and Assessment Guidelines. Please note that written assignments are graded Pass or Fail. Classroom teaching skills are graded as Pass A, Pass B, Pass or Fail. A full description of topics covered in each area can be found on the Cambridge website (www.cambridgeesol.org)',
  areaTeaching: 'Preparing, planning and practising teaching',
  areaWritten: 'Written assignments',
  overall: 'Overall recommended grade',
  tutorRole: 'CELTA course Tutor',
  disclaimer: 'Please note that this is an internal course report and that the final grade has not yet been confirmed by Cambridge English.'
};
window.hubReportWord = function(cs, k){
  var own = cs && cs.reportWording && String(cs.reportWording[k] || '').trim();
  return own || window.HUB_REPORT_WORDING[k] || '';
};

window.hubTutorRoomOnly = function(opts){
  var mode = window.HubMode;
  if (mode === 'tutor' || !mode) return false;
  if (opts && opts.assessor && mode === 'assessor') return false;
  return hubRoomRefusal('This room belongs to your tutors',
    mode === 'assessor'
      ? 'Your link is read-only. The returned feedback and the marked records are in your pack.'
      : 'This is where your tutors write up your teaching practice. What they return to you is on your own feedback page.', mode);
};

/* A VOLUNTEER STUDENT'S OWN PAGES (30 Sep 2026). A member of the public who
   came in to be taught has exactly two: their own page and the certificate
   printed from it. `hubVolunteerRoomOnly({ tutor: true })` lets a tutor in as
   well, for the certificate, which a center sometimes has to print from the
   register. */
window.hubVolunteerRoomOnly = function(opts){
  var mode = window.HubMode;
  if (mode === 'volunteer' || !mode) return false;
  if (opts && opts.tutor && mode === 'tutor') return false;
  return hubRoomRefusal('This room belongs to a volunteer student',
    mode === 'tutor'
      ? 'Each student who comes in to be taught has a link of their own, and this is what it opens. Their links are on the volunteer register.'
      : 'Each student who comes in to be taught has a link of their own, and this is what it opens.', mode);
};

/* The course's own rooms, which a volunteer is not part of. They are not on
   the course; they come in to be taught, and their own page carries the only
   part of it they need. */
window.hubNotVolunteerRoom = function(){
  if (window.HubMode !== 'volunteer') return false;
  /* The house voice for every refusal is "This room belongs to ...", and the
     screen check reads it: a refusal worded any other way reads as the room
     opening (sweep, 30 Sep 2026). */
  return hubRoomRefusal('This room belongs to the course',
    'Your own page has your classes, what your teachers have shared and your attendance.', 'volunteer');
};

/* The trainee's own writing screens. */
window.hubTraineeRoomOnly = function(){
  var mode = window.HubMode;
  if (mode === 'trainee' || !mode) return false;
  /* Trainee view (Ramy, 28 Oct 2026: "just say trainee view, and then we show what the trainee actually gets ... view
     only"): a tutor may open the assignment page itself with ?view=trainee, empty and read-only. */
  if (mode === 'tutor' && /[?&]view=trainee(&|$)/.test(location.search)) return false;
  return hubRoomRefusal('This room belongs to the trainee',
    mode === 'assessor'
      ? 'Your link is read-only. Submitted work is in the trainee portfolios and the assignment records.'
      : 'This is the trainee\u2019s own submission form. What they have submitted is on your marking screen.', mode);
};

/* The three writing screens (plan, self-evaluation, tutor feedback) put their
   controls in a `position:fixed` bar across the bottom, and reserve room for it
   with a fixed padding on the body -- 150px on the plan, 110px on the other
   two. The bar WRAPS on a narrow screen: at 375px the self-evaluation's grew
   from 132px to 186px against a 110px reserve, so the bottom 36px of the last
   field ("What do you want to work on in the next TP?") sat behind the bar and
   could not be scrolled clear (walk, 21 Sep 2026).

   The reserve now follows the bar's real height. It is published as a custom
   property rather than set inline, so the print rule's `body{padding:0}` still
   wins and nothing reserves a strip on paper. */
/* On a phone the dictation language reads UK / US / AU, so the pill, the
   language and Dictate fit on one row above the bar (10 Oct 2026). The full
   name stays as the option's title. The bar is built by each screen's own
   script, which has run by hub:ready. */
(function(){
  function shorten(){
    try { if (!window.matchMedia || !matchMedia('(max-width:560px)').matches) return; } catch (e) { return; }
    var SHORT = { 'en-GB':'UK', 'en-US':'US', 'en-AU':'AU' };
    document.querySelectorAll('.dictbar select option').forEach(function(o){ if (SHORT[o.value] && o.textContent !== SHORT[o.value]) { o.title = o.textContent; o.textContent = SHORT[o.value]; } });
    var sel = document.querySelector('.dictbar select'); if (sel) sel.setAttribute('aria-label', 'Dictation language');
  }
  document.addEventListener('hub:ready', function(){ shorten(); setTimeout(shorten, 0); });
})();
window.hubReserveForBar = function(selector){
  var bar = document.querySelector(selector || '.actionbar');
  if (!bar) return;
  var GAP = 28;
  function fit(){
    var h = 0;
    try { h = getComputedStyle(bar).position === 'fixed' ? bar.getBoundingClientRect().height : 0; } catch(e){ return; }
    if (h > 0) {
      var root = document.documentElement;
      /* The sync pill is fixed to the bottom-left corner, which on a screen
         with an action bar is underneath it -- and on the plan, on top of
         Turn in (23 Sep 2026). It rides above the bar instead. */
      root.style.setProperty('--sync-bottom', Math.ceil(h + 14) + 'px');
      /* The reserve clears whatever floats above the bar, measured where it
         actually sits once --sync-bottom is set: the dictation controls and
         the sync pill. Worked out by width before -- the phone's row was
         counted and a tablet's was not, so on an iPad in Chrome, Dictate sat
         on the last line of the page, the credit (10 Oct 2026; the phone
         case was walk-with-data.mjs, 6 Oct). */
      var need = h + GAP;
      try {
        var vh = window.innerHeight;
        [document.querySelector('.dictbar'), document.getElementById('hubSync')].forEach(function(el){
          if (!el) return;
          var r = el.getBoundingClientRect(); if (!r.height) return;
          if (el.id === 'hubSync' && getComputedStyle(el).opacity === '0') return;
          need = Math.max(need, vh - r.top + 14);
        });
      } catch (e) {}
      root.style.setProperty('--bar-reserve', Math.ceil(need) + 'px');
    } else {
      document.documentElement.style.removeProperty('--bar-reserve');
      document.documentElement.style.removeProperty('--sync-bottom');
    }
  }
  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', fit);
  if (window.ResizeObserver) { try { new ResizeObserver(fit).observe(bar); } catch(e){} }
  document.addEventListener('hub:ready', fit);
  return fit;
};

/* Copying a link is the whole product of two screens -- the owner console hands
   a center its course, and the roster hands a trainee their workspace -- and it
   used to be able to fail in total silence. Both called
   navigator.clipboard.writeText and, if it threw, prompt(). Walking the owner
   console on 21 Sep 2026 both failed at once: the clipboard refused with
   NotAllowedError and prompt() threw "not supported". The click did nothing at
   all -- no copy, no dialog, no message, the button still reading "Copy". A
   link that silently does not arrive is worse than one that visibly fails.

   So: the modern API, then execCommand, which needs no permission, and if both
   are gone the link is put on screen, selected, to be copied by hand. */
window.hubCopy = async function(text, html){
  /* With html, the clipboard carries both: a document (Google Docs, Word) pastes the formatted one, a chat or a
     plain field the text (the lesson plan, 27 Oct 2026). */
  if (html) {
    try { if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([text], { type: 'text/plain' }), 'text/html': new Blob([html], { type: 'text/html' }) })]);
      return true; } } catch(e){}
    try {
      var put = function(e){ e.clipboardData.setData('text/plain', text); e.clipboardData.setData('text/html', html); e.preventDefault(); };
      document.addEventListener('copy', put, { once: true });
      if (document.execCommand('copy')) return true;
      document.removeEventListener('copy', put);
    } catch(e){}
  }
  try { await navigator.clipboard.writeText(text); return true; } catch(e){}
  try {
    var ta=document.createElement('textarea');
    ta.value=text; ta.setAttribute('readonly','');
    ta.style.cssText='position:fixed; top:0; left:0; width:1px; height:1px; opacity:0;';
    document.body.appendChild(ta);
    ta.select(); try{ ta.setSelectionRange(0,text.length); }catch(e2){}
    var ok=document.execCommand('copy');
    ta.remove();
    if(ok) return true;
  } catch(e){}
  return false;
};

/* The button-shaped version: says "Copied", and when it cannot, shows the link
   instead of pretending. Pass the button and what should land on the clipboard. */
window.hubCopyButton = async function(btn, text, html){
  /* A ticket (the console's ticket book, 1b) is a whole button with a small
     state line inside it: only that line says "Copied", or the ticket's name
     and note would be wiped. */
  var lbl = (btn.querySelector && btn.querySelector('.tk-state')) || btn;
  if(!btn.dataset.copyLabel) btn.dataset.copyLabel = lbl.textContent;
  var back = btn.dataset.copyLabel;
  var host = btn.closest('.link, .tk') || btn.parentElement || btn;
  /* Every revealed link goes, not just this row's: they are one per row, so
     copying the tutor link and then the assessor link left both on screen at
     once, and a link revealed earlier outlived a later successful copy. Only
     ever one, and only where the copy has just failed (walk, 21 Sep 2026). */
  var stale = document.querySelectorAll('.copy-fallback');
  for (var i = 0; i < stale.length; i++) stale[i].remove();
  if(await window.hubCopy(text, html)){
    /* "Copied ✓" for 1.8s, and the row it sits in lit while it lasts (the
       link cards, 7 Oct 2026); a page with no .copied style just sees the
       word change, as before. */
    lbl.textContent='Copied \u2713';
    btn.classList.add('copied'); if (host !== btn) host.classList.add('copied');
    clearTimeout(btn._copyT);
    btn._copyT=setTimeout(function(){ lbl.textContent=back; btn.classList.remove('copied'); host.classList.remove('copied'); },1800);
    return true;
  }
  var wrap=document.createElement('div');
  wrap.className='copy-fallback';
  wrap.style.cssText='flex-basis:100%; width:100%; display:flex; gap:8px; align-items:center; margin-top:9px; flex-wrap:wrap;';
  var note=document.createElement('span');
  note.textContent='Copying is blocked here \u2014 select this and copy it:';
  note.style.cssText='font-size:0.78rem; color:var(--grey,#6f6257);';
  var inp=document.createElement('input');
  inp.type='text'; inp.readOnly=true; inp.value=text;
  inp.style.cssText="flex:1; min-width:200px; font-family:'Karla',sans-serif; font-size:0.78rem; height:30px; padding:0 10px; border:1.5px solid var(--sand-line,#e2d9c8); border-radius:6px; background:var(--box,#faf1e4); color:var(--ink,#2b2620);";
  inp.addEventListener('focus',function(){ inp.select(); });
  wrap.appendChild(note); wrap.appendChild(inp);
  host.appendChild(wrap);
  inp.focus(); inp.select();
  return false;
};

// A center's assignment wording. Screen 8 writes this key; every other screen
// reads it, so the center's own wording is what a trainee writes against and
// what a tutor marks from.
//
// It used to travel as a FILE between browsers (Ramy, 20 Sep 2026: "export the
// wording from screen 8"), which is what this note described until 21 Sep.
// The store replaced that: the key is a COURSE_KEY in hub-sync (carried as
// `wording`), so an edit on screen 8 reaches the course by itself and there is
// no export to look for. Screen 8's "Import from a file" is a different thing
// and still earns its place -- it lifts section text out of the center's own
// document into the editor.
// Schema: connect-hub-wording-v1.
window.HUB_WORDING_KEY = 'connect_assignment_wording_v2';
/* AN ASSIGNMENT WITH ONLY A DEADLINE (10 Oct 2026). The timetable's import
   from a sheet wrote {title, due} for an assignment the course had no wording
   for yet, and every page treated that as the course's wording: the wording
   editor and the trainee's submission page threw on the missing criteria, and
   the standard wording never filled in. An assignment that has no sections or
   no criteria takes them from the standard wording here; whatever the course
   did set (its title, its deadline, its release) stays. Nothing is written
   back; the next save from the wording editor carries it to the store. */
/* A DEADLINE PER TEACHING SET (10 Oct 2026). Ramy: "what we're going to do is
   identical to C18" -- and on C/18 the LRT is due Monday for DEF and Tuesday
   for ABC, because nobody hands in on a day they teach. An assignment may
   carry `dueSets`, { '<group>': [first set's instant, second set's] }; an
   empty entry falls back to the assignment's own deadline. An extension still
   sits on top of whichever applies (HubDue.forPerson).

   hubSetIndexOf: which teaching set a trainee is in -- 0 or 1 -- read from
   the sets the TP points screen stored when it dealt the rotation, which is
   what a trainee's own page holds too; failing that, worked out from the
   roster the way the rotation does. -1 when it cannot be told. */
window.hubSetIndexOf = function(token, group){
  var g = String(group == null ? '' : group);
  try {
    var pts = JSON.parse(localStorage.getItem('connect_tp_points_v1') || 'null');
    /* a tutor's record keys the sets by group; the copy a trainee is handed
       carries only their own group's, as a bare list */
    var sets = pts && pts.sets && (Array.isArray(pts.sets) ? pts.sets : pts.sets[g]);
    if (sets && sets.length) for (var i = 0; i < sets.length; i++) if ((sets[i] || []).indexOf(token) >= 0) return i;
  } catch (e) {}
  try {
    var roster = JSON.parse(localStorage.getItem('connect_roster_v1') || 'null');
    var people = Object.values((roster && roster.trainees) || {}).filter(function(t){ return t && String(t.group || '') === g; })
      .map(function(t){ return { token: t.id || t.token, name: t.name }; });
    if (people.length && window.hubRotation) {
      var ss = window.hubRotation.setsFor(people);
      for (var j = 0; j < ss.length; j++) if (ss[j].some(function(p){ return p.token === token; })) return j;
    }
  } catch (e) {}
  return -1;
};
/* THE COURSE'S DEMO LESSONS, IN ORDER (4 Nov 2026). Read off the timetable: the demo-kind tiles whose title says
   demo (student interviews share the kind and are not lessons). Two 45-minute tiles with the same title on one day
   are one 90-minute lesson. The first demo lesson of the course is Live 1 on the observation tasks, the second Live
   2, unless the title itself carries a number ("Demo lesson 2"). Each entry: n, date, title, from, to, minutes. */
window.hubDemoLessons = function(TT){
  var out = [];
  var days = ((TT && TT.days) || []).filter(function(d){ return d && /^\d{4}-\d{2}-\d{2}$/.test(String(d.date || '')); })
    .slice().sort(function(a, b){ return String(a.date).localeCompare(String(b.date)); });
  var mins = function(s){ var m = /^(\d{1,2}):(\d{2})/.exec(String(s || '')); return m ? (+m[1]) * 60 + (+m[2]) : null; };
  var seq = 0;
  days.forEach(function(d){
    var byTitle = {};
    (d.sessions || d.slots || []).forEach(function(x){
      if (!x || x.k !== 'demo') return;
      var t = String(x.t || x.title || '').trim();
      if (!/\bdemo/i.test(t) || /interview/i.test(t)) return;
      var key = t.toLowerCase();
      var e = byTitle[key] || (byTitle[key] = { date: d.date, title: t, from: x.s || '', to: x.e || '', minutes: 0 });
      var a = mins(x.s), b = mins(x.e);
      if (a != null && b != null && b > a) e.minutes += b - a;
      if (x.s && (!e.from || String(x.s) < String(e.from))) e.from = x.s;
      if (x.e && (!e.to || String(x.e) > String(e.to))) e.to = x.e;
      if (!e.mat && x.mat && /^https?:\/\//i.test(String(x.mat))) e.mat = String(x.mat);   /* the tile's materials link, for the home card (12 Nov 2026) */
    });
    Object.keys(byTitle).sort(function(p, q){ return String(byTitle[p].from).localeCompare(String(byTitle[q].from)); }).forEach(function(key){
      var e = byTitle[key], m = /(\d+)/.exec(e.title);
      seq++;
      e.n = m ? +m[1] : seq;
      out.push(e);
    });
  });
  return out;
};
/* The deadline that applies to one trainee before any extension. */
window.hubDueFor = function(a, token, group){
  if (!a) return '';
  var base = a.dueAt || a.due || '';
  var g = a.dueSets && a.dueSets[String(group == null ? '' : group)];
  if (!g) return base;
  var i = window.hubSetIndexOf(token, group);
  return (i >= 0 && g[i]) || base;
};
/* ONE DEADLINE, TWO NAMES (10 Oct 2026). The assignment screens -- the wording
   editor, the trainee's submission, marking, the tracker -- keep a deadline as
   `dueAt` (24 Sep); the timetable, the dashboard's deadline strip and the demo
   seed as `due` (29 Sep). Neither saw the other's: a deadline moved on the
   timetable never reached the trainee, and one set in the wording editor never
   showed on the timetable. Every writer now sets both; here, a course that
   holds only one has the other filled from it, so every reader agrees. */
var HUB_ASG_TEXT = ['title', 'wordMin', 'wordMax', 'format', 'criteria', 'sections'];
/* Is this assignment Connect's? Chosen as Connect's, or (a course from before the choice) still word for word as shipped. */
window.hubIsConnectsAsg = function(k, a){
  var D = window.CONNECT_HUB_DEFAULT_WORDING, d = D && D[k];
  if (!a || !d) return false;
  if (a.source) return a.source === 'connect';
  var t = function(x){ return JSON.stringify({ s: x.sections || [], c: (x.criteria || []).map(function(c){ return typeof c === 'string' ? c : c && c.text; }) }); };
  var ta = t(a); if (ta === t(d)) return true;
  /* an older copy of Connect's own wording is still Connect's (assignment-history.js, tools/wording-history.mjs) */
  var h = 5381; for (var i = 0; i < ta.length; i++) h = ((h * 33) ^ ta.charCodeAt(i)) >>> 0;
  var fp = h.toString(36) + '.' + ta.length.toString(36), F = window.CONNECT_HUB_WORDING_FP;
  return !!(F && F[k] && F[k].indexOf(fp) >= 0);
};
/* The footer on Connect's assignments (Ramy, 28 Oct 2026: "I wanted a footer ... not in someone's face ... not like
   it's a Cambridge document"): the two Connect arcs, small, in their own colors (gold and ink), and "Connect's
   assignment". Never on a center's own, so the two look different. */
window.hubConnectFooter = function(){
  /* just the mark, small and faint, centered at the foot: you look to see it (28 Oct 2026: "don't write Connect assignment,
     just show the mark ... small, faint ... not an advertisement, just the distinction") */
  return '<div class="cx-foot" title="Connect\u2019s assignment"><svg viewBox="8 28 104 64" width="16" height="10" aria-hidden="true" focusable="false"><path d="M56.1 42.2 A 24 24 0 1 0 56.1 77.8" stroke="var(--gold)" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M96.1 42.2 A 24 24 0 1 0 96.1 77.8" stroke="var(--ink)" stroke-width="13" stroke-linecap="round" fill="none"/></svg></div>';
};
(function(){
  var st = document.createElement('style');
  /* faint, a watermark you barely see (Ramy, 28 Oct 2026: "emphasis on faint") */
  st.textContent = '.cx-foot{display:flex;justify-content:center;margin:28px 0 6px;opacity:.16;}'
    + '@media print{.cx-foot{margin-top:28px;}}';
  (document.head || document.documentElement).appendChild(st);
})();
window.hubWordingFilled = function(w){
  var D = window.CONNECT_HUB_DEFAULT_WORDING;
  if (!w || typeof w !== 'object') return w;
  Object.keys(w).forEach(function(k){
    var a = w[k];
    if (a && typeof a === 'object') {
      if (a.dueAt == null && a.due != null) a.dueAt = a.due;
      else if (a.due == null && a.dueAt != null) a.due = a.dueAt;
    }
  });
  if (!D) return w;
  Object.keys(w).forEach(function(k){
    var a = w[k], d = D[k];
    if (!a || typeof a !== 'object' || !d) return;
    /* CONNECT'S ASSIGNMENT IS NOT EDITED (Ramy, 28 Oct 2026: "they should not be edited ... they can have their own"):
       a course that chose it carries only its dates; the wording is always Connect's current one. */
    if (a.source === 'connect') { HUB_ASG_TEXT.forEach(function(f){ if (d[f] !== undefined) a[f] = JSON.parse(JSON.stringify(d[f])); else delete a[f]; }); return; }
    if (Array.isArray(a.criteria) && Array.isArray(a.sections)) return;
    var full = JSON.parse(JSON.stringify(d));
    Object.keys(a).forEach(function(f){ if (a[f] != null) full[f] = a[f]; });
    if (!Array.isArray(full.criteria)) full.criteria = JSON.parse(JSON.stringify(d.criteria || []));
    if (!Array.isArray(full.sections)) full.sections = JSON.parse(JSON.stringify(d.sections || []));
    w[k] = full;
  });
  return w;
};

// Assignment 5 (the plagiarism reflection) is a center sanction, not one of
// the four: it exists for a trainee only once a tutor has set it after a
// plagiarism finding. Ramy, 20 Sep 2026: "I don't want assignment five to be
// visible... can we have it out of the way somehow?" Nothing lists it until
// then; a submission of it already on file counts as set.
/* THE BRIEF'S FINGERPRINT (the specification's R30: "attach the governing assignment brief version to every attempt").
   What the trainee answers is the brief's title, length, format, criteria and sections; the dates, the release and the
   time it was saved are not the brief. The same brief always gives the same short key, so an attempt can say which
   version it answered, and the course keeps each version by its key (course kind briefs). */
window.hubBriefCore = function(b){ b = b || {}; return { title: b.title || '', wordMin: b.wordMin || '', wordMax: b.wordMax || '', format: b.format || '', criteria: b.criteria || [], sections: b.sections || [] }; };
/* THE AI LINE IS NOT THE TASK (24 Nov 2026). One paragraph on AI was added at the end of "Before you start" in FOL,
   LRT, LSRT and LFC that morning (assignment-defaults.js). It changes nothing a trainee answers, so the key is made
   without it: a brief that has it gives the same key as the same brief without it, and every script handed in before
   it still answers "the brief as it is now". The text stays in the brief and in the copy the course keeps.
   A key saved on 24 Nov with the line inside is still recognized: hubBriefSame accepts either key. */
window.HUB_BRIEF_AI_LINES = [
  'AI: you can use it to plan, prepare and organize, and to check spelling and punctuation. You cannot use it to write or rewrite your work. Declare any use below, with a link to the conversation in English.'
];
function hubBriefHash_(core){
  var s = JSON.stringify(core), h = 5381;
  for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return ('0000000' + h.toString(16)).slice(-8);
}
function hubBriefNoAi_(core){
  var lines = window.HUB_BRIEF_AI_LINES || [];
  core.sections = (core.sections || []).map(function(x){
    if (!x || typeof x.body !== 'string' || x.body.indexOf('AI:') < 0) return x;
    var paras = x.body.split('\n\n'), kept = paras.filter(function(p){ return lines.indexOf(String(p).trim()) < 0; });
    if (kept.length === paras.length) return x;
    var y = {}; Object.keys(x).forEach(function(k){ y[k] = x[k]; }); y.body = kept.join('\n\n');
    return y;
  });
  return core;
}
window.hubBriefKey = function(b){ return hubBriefHash_(hubBriefNoAi_(window.hubBriefCore(b))); };
/* the key as it was made before 24 Nov 2026, AI line included */
window.hubBriefKeyWithAi = function(b){ return hubBriefHash_(window.hubBriefCore(b)); };
/* does this saved key name this brief? */
window.hubBriefSame = function(h, b){ return !!h && (h === window.hubBriefKey(b) || h === window.hubBriefKeyWithAi(b)); };
/* REFLECT BEFORE READING, ONE RULE FOR EVERY PAGE (Ramy, 19 Nov 2026: "Just want to make sure that he can't open his
   feedback"). The feedback page waited for the self-evaluation; the CELTA 5, "Bring in last TP's action points" on the
   self-evaluation and on the next plan, and the Lessons from the Classroom desk did not, and each showed a part of it.
   The store holds the document back now (v263); these two say the same thing to a page that still has an older copy.
     hubHeldTp()           the TP whose returned feedback this trainee may not read yet (0: none; -1: held, number unknown)
     hubReadableHistory()  their returned TPs without that one
   In a tutor's or the assessor's browser there is no trainee's own record, so nothing is held. */
window.hubHeldTp = function(){
  var rd = function(k){ try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  var fb = rd('chub:feedback'), se = rd('chub:selfeval');
  if (!fb || fb.status !== 'returned' || (se && se.status === 'turned_in')) return 0;
  var m = String((fb.state && fb.state.f && fb.state.f.fTP) || fb.label || '').match(/\d+/);
  return m ? parseInt(m[0], 10) : -1;
};
window.hubReadableHistory = function(h){
  if (!h) { try { h = JSON.parse(localStorage.getItem('chub:tpHistory') || '{}') || {}; } catch (e) { h = {}; } }
  var n = window.hubHeldTp(), out = {};
  Object.keys(h || {}).forEach(function(k){ var r = h[k]; if (!r || r.held) return; if (n > 0 && parseInt(k, 10) === n) return; out[k] = r; });
  return out;
};
/* MOVING ON TO THE NEXT TP BY ITSELF (Ramy, 19 Nov 2026: "No one reads their feedback and then click on start next TP
   right after. They just go to lesson plan and start a new one, or they wait for the hero card to tell them TP2 points
   and then start. Like it's just unnatural to have start next TP at the foot of the previous TP." Six of eight C/21
   trainees had not pressed it by the morning of TP2, and one had typed TP2 over the TP1 plan, which left the TP1
   self-evaluation and feedback in place under a TP2 plan.)
   A teaching practice is finished when its feedback is back and readable and the self-evaluation is turned in. Then,
   when the trainee opens the lesson plan, it is filed away and the plan, the self-evaluation and the feedback start
   fresh -- what Start next TP did. A plan already for a later TP is kept. The self-evaluation page does the same for
   that case only, so a trainee who typed the next plan over the last one gets a fresh self-evaluation. The feedback
   stays on Read your feedback with the rest of the record. Returns true when it filed something.
     hubMoveOn('plan' | 'self') */
window.hubMoveOn = function(page){
  try {
    if (!(window.HubSync && HubSync.mode === 'trainee')) return false;
    /* NEVER FROM AN OLD COPY (24 Nov 2026). A phone holding the last TP's records moved on from them before the store had
       answered, and its empty plan replaced the one turned in on the laptop. Until the store has answered for this page
       (HubSync.isFresh, hub-sync.js), nothing moves on; the page is drawn again once it has. (The test is made below, once
       this copy says moving on is due, so a page only owes a move-on it would have made.) */
    var rd = function(k){ try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
    var num = function(r){ var m = String((r && r.state && r.state.meta && r.state.meta.tp) || (r && r.state && r.state.f && r.state.f.fTP) || (r && r.label) || '').match(/\d+/); return m ? parseInt(m[0], 10) : 0; };
    var plan = rd('chub:plan'), se = rd('chub:selfeval'), fb = rd('chub:feedback');
    if (!fb || fb.status !== 'returned' || !fb.docHTML || fb.held) return false;
    if (!se || se.status !== 'turned_in') return false;
    var nF = num(fb), nP = num(plan); if (!nF) return false;
    var later = !!(plan && nP > nF);
    if (page === 'self' && !later) return false;
    if (plan && !later && !(plan.status === 'turned_in' && (!nP || nP === nF))) return false;
    if (HubSync.isFresh && !HubSync.isFresh()) { if (HubSync.owe) HubSync.owe(page); return false; }
    var h = rd('chub:tpHistory') || {};
    if (!h[nF]) h[nF] = fb;
    /* THE SELF-EVALUATION IS FILED WITH ITS TP, NEVER JUST CLEARED (Ramy, 23 Nov 2026: "some of the trainees submitted
       their self-eval, but [their tutor] can't find it"). When the feedback went back BEFORE the self-evaluation came in,
       the returned document has no self-evaluation in it, and this function then removed the only copy: on C/21 five
       past TPs lost theirs that way. It now goes onto the TP's filed record (lateSelf) before anything is removed. This
       copy is the trainee's own; the tutors' copy is filed by the store at the same moment (fileLateSelf_, v299). */
    try {
      var rec = h[nF], inDoc = /self-?evaluation/i.test(String(rec.docHTML || '')) || !!(rec.state && rec.state.doc && rec.state.doc.self);
      if (!inDoc && !rec.lateSelf && se.state) {
        var ans = se.state.self || se.state, keep = {};
        Object.keys(ans).forEach(function(k){ if (k !== 'doc') keep[k] = ans[k]; });
        rec.lateSelf = { self: keep, turnedInAt: se.turnedInAt || null };
      }
    } catch (e2) {}
    localStorage.setItem('chub:tpHistory', JSON.stringify(h));
    if (!later) localStorage.removeItem('chub:plan');
    localStorage.removeItem('chub:selfeval');
    localStorage.removeItem('chub:feedback');
    return true;
  } catch (e) { return false; }
};
/* RECOMMENDED RESOURCES, GROUPED AND CLICKABLE (Ramy, 19 Nov 2026: "at the bottom of every assignment, they have recommended
   resources. Why don't we make them clickable? ... FOL, we can take the Turkish chapter and the other book and just put it
   at the bottom with the rest ... organize them, books related to pronunciation, ones to grammar, vocab, functional
   language ... a bit more organized").
   The list stays the course's own wording, one resource a line. Here it is drawn in groups, by what each one is about,
   and each line opens: a web address as it is written, a book from the course's library. The library's addresses are
   the course's, in its settings (settings.library: [{ match: 'words in the title', url, label?, add?: ['fol', ...] }]),
   never in this code, which is public: an entry with `add` is also listed on those assignments (the Turkish chapter
   on FOL). A book the library does not have stays plain text.
     hubResourcesHTML(text, key) -> HTML */
window.hubResourcesHTML = function(text, key){
  var e = function(v){ return String(v == null ? '' : v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); };
  var cs = null; try { cs = JSON.parse(localStorage.getItem('connect_course_settings') || 'null'); } catch (err) {}
  var lib = (cs && Array.isArray(cs.library)) ? cs.library.filter(function(x){ return x && x.url && /^https:\/\//i.test(x.url); }) : [];
  var lines = String(text || '').split('\n').map(function(l){ return l.replace(/^\s*[•\-*]\s*/, '').trim(); }).filter(Boolean);
  var items = lines.map(function(l){ return { text: l }; });
  lib.forEach(function(x){ if (Array.isArray(x.add) && x.add.indexOf(key) > -1 && x.label) items.unshift({ text: x.label, lib: x }); });
  var WEB = /\b((?:https?:\/\/)?(?:[a-z0-9-]+\.)+(?:org|com|net|edu|co\.uk|org\.uk|ac\.uk)(?:\/[^\s—–,;)]*)?)/i;
  var GROUPS = [
    ['Learners and their languages', /learner english|speakers\b|first language|mother tongue/i],
    ['Grammar', /grammar|english usage|how english works/i],
    ['Vocabulary', /vocabular|lexi|collocation/i],
    ['Pronunciation', /pronunc|ship or sheep|tree or three|minimal pair|phonolog|sound foundations/i],
    ['Functional language', /function/i],
    ['Teaching the skills', /\b(reading|writing|speaking|listening)\b/i],
    ['Teaching in general', /./]
  ];
  var groups = {};
  items.forEach(function(it){
    var t = it.text, web = WEB.exec(t), url = '', name = it.lib ? it.lib.label : '';
    if (it.lib) url = it.lib.url;
    else if (web) url = /^https?:/i.test(web[1]) ? web[1] : 'https://' + web[1].replace(/^www\./i, 'www.');
    else { var lt = t.toLowerCase(); var hit = lib.filter(function(x){ return x.match && String(x.match).toLowerCase().split(/\s+/).every(function(w){ return lt.indexOf(w) > -1; }); })[0]; if (hit) url = hit.url; }
    var g = web && !it.lib ? 'Websites and dictionaries' : (GROUPS.filter(function(G){ return G[1].test(t); })[0] || GROUPS[GROUPS.length - 1])[0];
    if (!it.lib && /dictionar/i.test(t)) g = 'Websites and dictionaries';
    (groups[g] = groups[g] || []).push(url ? '<li><a href="' + e(url) + '" target="_blank" rel="noopener">' + e(t) + '</a></li>' : '<li>' + e(t) + '</li>');
  });
  var order = GROUPS.map(function(G){ return G[0]; }).concat(['Websites and dictionaries']);
  return '<div class="resgroups">' + order.filter(function(g){ return groups[g]; }).map(function(g){ return '<div class="resgroup"><h4>' + e(g) + '</h4><ul>' + groups[g].join('') + '</ul></div>'; }).join('') + '</div>';
};
window.a5InPlay = function(subs){
  var s = subs && subs.a5;
  return !!(s && (s.assigned || (s.stage && s.stage !== 'draft')));
};

// Held back, or open to trainees? The flag lives on the wording, per assignment
// (screen 8 sets it). ABSENT MEANS RELEASED -- every course that existed before
// the toggle keeps all four open, and holding one back is a deliberate act.
// Assignment 5 is not covered here: it has its own gate, a5InPlay.
/* A course link the trainees may see: off only when switched off. The
   timetable is never switched (Ramy: "they should see it anyway"). */
/* WHEN THE GETTING-TO-KNOW-YOU RUNS, AND FOR HOW LONG. Day one on the
   timetable is the demonstration lesson and then forty-five minutes of
   unassessed teaching (23_timetable), which is where the activities go; so
   the day and the hour are read off the timetable, and the center may type
   over either on Course admin (settings.gtkyWhen, settings.gtkyMinutes).
   Ramy, 8 Oct 2026: "not necessarily the first afternoon... this should be
   editable, but also connected to the timetable". A trainee's browser holds
   no roster, so the minutes are only ever stated when the center set them;
   otherwise the page says the slot is shared. */
window.hubGtkyPlan = function(settings, tt){
  var cs = settings || {}, T = tt || {};
  var out = { when: String(cs.gtkyWhen || '').trim(), minutes: parseInt(cs.gtkyMinutes, 10) || 0, slotMinutes: 45, fromTimetable: false, slot: '' };
  if (!out.when) {
    var day = (T.days || [])[0], tp = (T.slots || []).filter(function(sl){ return sl && sl.kind === 'tp'; });
    var slot = tp[2] || tp[tp.length - 1] || null;
    /* THE COURSE'S OWN SESSION (11 Oct 2026). This assumed Lite's default
       first day -- the third TP slot, "the unassessed teaching slot". C/18's
       is Student interviews at that hour, and its getting-to-know-you with the
       students on Day 1 is that ("the interview is in a way our getting to know
       you activity ... we're just going by what's on the timetable"). So the
       first session in the course called getting to know you, GTKY or
       interview wins, in the timetable's own words -- never the orientation's
       GTKY, which is the trainees meeting each other -- then a first day's
       "unassessed" slot, then the default words. */
    var gt = null;
    (T.days || []).some(function(dd){ return (dd && !dd.closed && Array.isArray(dd.sessions) ? dd.sessions : []).some(function(x){
      var t = String(x && x.t || '');
      /* a session with the students, never an input ("jobs and interviews") */
      if (/^(input|plan|feedback|reflect|task|break|lunch)$/.test(String(x && x.k || ''))) return false;
      if (/getting to know|gtky|interview/i.test(t) && !/orientation|welcome/i.test(t)) { gt = { day: dd, s: x }; return true; }
      return false; }); });
    if (!gt && day && Array.isArray(day.sessions)) { var un = day.sessions.filter(function(x){ return x && /unassessed/i.test(String(x.t || '')); })[0]; if (un) gt = { day: day, s: un }; }
    if (gt) day = gt.day;
    var at = gt ? gt.s : null;
    var m = day && String(day.date || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) {
      var d = new Date(+m[1], +m[2] - 1, +m[3]);
      var name = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
      var from = at ? at.s : (slot && slot.from);
      out.when = 'on ' + name + (from ? ' at ' + window.hubClock(from) : '');
      out.fromTimetable = true;
    } else out.when = 'on the first day of the course';
    out.slot = at ? String(at.t) : 'the unassessed teaching slot';
  }
  return out;
};
/* THE CLOCK, the course's choice (Ramy, 10 Oct 2026: "two options for the
   clock ... the course admin can decide if they want to go with the 24 or the
   12-hour clock"). Course admin, Clock: 12-hour, the default since 8 Oct
   ("I'm really bad with the 24-hour clock"), or 24-hour. Times are stored as
   HH:MM either way; this is only how they read. 12-hour: "9:05 AM", "1:30 PM",
   and a range shares its AM or PM when both ends are in the same half:
   "1:30–2:15 PM". 24-hour: "09:05", "13:30", "13:30–14:15". */
/* INTERVIEW NOTES (14 Nov 2026; first called Before the course, renamed the same day: Ramy, "not a big fan of the naming"). Ramy, on the Candidate folders link: "It needs to have those substantial added value,
   otherwise we don't need it." What the center's interviewer saw, read from the candidate's folder by the store
   (folderRead) and kept in the tutors-only record `intake` as { card, files, description }. hubBeforeOf(t) gives it or
   null; hubBeforeFold(t) is the closed line a tutor opens beside a trainee. Tutors only: the store never sends `intake`
   to a trainee or the assessor. */
window.hubBeforeOf = function(t){
  var r = (t && t.records) || {}, it = Object.assign({}, r.intake || {}, (t && t.intake) || {}), c = it.card || {};
  var has = !!(c.background || (c.strengths || []).length || (c.concerns || []).length || c.tasks || c.offer);
  if (!has && !(it.files || []).length) return null;
  return { has: has, card: c, files: it.files || [], teach: it.teach || '', why: it.why || '', at: it.at || '', description: it.description != null ? it.description : (c.description || '') };
};
window.hubBeforeFold = function(t){
  var b = window.hubBeforeOf(t); if (!b || !b.has) return '';
  var esc = function(x){ return String(x == null ? '' : x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); };
  if (!document.getElementById('hubBeforeCss')) { var st = document.createElement('style'); st.id = 'hubBeforeCss';
    st.textContent = '.hbc{margin:12px 0 0; border-top:1px solid var(--sand-line); padding-top:10px; font-size:13.5px; line-height:1.45;}.hbc summary{cursor:pointer; font-weight:700; color:var(--teal); list-style:none;}.hbc summary::-webkit-details-marker{display:none;}.hbc summary small{font-weight:500; color:var(--grey); margin-left:6px;}.hbc p{margin:8px 0 2px; font-size:11px; letter-spacing:.14em; text-transform:uppercase; font-weight:700; color:var(--grey);}.hbc ul{margin:0; padding-left:16px;}.hbc .src{display:block; margin-top:8px; color:var(--grey); font-size:12px;}@media print{.hbc{display:none;}}';
    document.head.appendChild(st); }
  var c = b.card, n = (c.concerns || []).length;
  return '<details class="hbc"><summary>Interview notes<small>' + (n ? n + ' to watch' : 'what the interviewer saw') + '</small></summary>'
    + ((c.strengths || []).length ? '<p>The interviewer saw</p><ul>' + c.strengths.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '')
    + (n ? '<p>To watch</p><ul>' + c.concerns.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '')
    + (c.offer ? '<p>With the offer</p>' + esc(c.offer) : '')
    + '<a class="src" href="42_interview_notes.html">Open Interview notes</a></details>';
};
/* THE LEVELS (Ramy, 30 Oct 2026: "since the books can't really seem to agree we're just gonna have to go with those levels
   ... this change should apply everywhere"). Every level on the platform reads as one of six names. Underneath, one code each
   stays where something counts on it: a volunteer's hours (Beginner and Elementary 100, the rest 200) and the store's match of
   a volunteer's level to the lessons for homework. hubLevelName reads anything ever saved -- a name, a code, "A1/A2",
   "A2+/B1 (pre-intermediate)" -- and gives the name; HUB_LEVELS is the list a form offers, code first. */
window.HUB_LEVELS = [['A1', 'Beginner'], ['A2', 'Elementary'], ['A2+', 'Pre-intermediate'], ['B1', 'Intermediate'], ['B2', 'Upper-intermediate'], ['C1', 'Advanced']];
window.hubLevelName = function(v){
  var s = String(v == null ? '' : v).trim(); if (!s) return '';
  var low = s.toLowerCase();
  if (/pre[- ]?int/.test(low)) return 'Pre-intermediate';
  if (/upper[- ]?int/.test(low)) return 'Upper-intermediate';
  if (/\bintermediate/.test(low)) return 'Intermediate';
  if (/elementary/.test(low)) return 'Elementary';
  if (/beginner|starter/.test(low)) return 'Beginner';
  if (/advanced|proficien/.test(low)) return 'Advanced';
  var codes = s.toUpperCase().match(/[ABC][12]\+?/g); if (!codes) return s;
  if (codes.length === 2 && /^A2\+?$/.test(codes[0]) && codes[1] === 'B1') return 'Pre-intermediate';   /* A2/B1 is between: pre-intermediate */
  var map = { 'A1': 'Beginner', 'A2': 'Elementary', 'A2+': 'Pre-intermediate', 'B1': 'Intermediate', 'B1+': 'Intermediate', 'B2': 'Upper-intermediate', 'B2+': 'Upper-intermediate', 'C1': 'Advanced', 'C2': 'Advanced' };
  var out = []; codes.forEach(function(c){ var n = map[c]; if (n && out.indexOf(n) === -1) out.push(n); });
  return out.join('/') || s;
};
/* TWO LEVELS THAT MEAN THE SAME (12 Nov 2026). The register keeps a student's level as a code ("B2", "A2+"); a lesson
   plan's Level box is filled as a word ("Upper-intermediate"). Compared as written they never matched, so a handout a
   trainee shared was hidden from the very class it was for. Both are read as the level's name first; two codes that
   share a band ("A2" and "A2+") also count, as they did before. */
window.hubSameLevel = function(a, b){
  var n = function(v){ return String(window.hubLevelName(v) || '').trim().toLowerCase(); };
  var c = function(v){ var m = String(v || '').match(/\b([ABC][12])/i); return m ? m[1].toUpperCase() : ''; };
  var x = n(a), y = n(b); if (!x || !y) return false;
  return x === y || (!!c(a) && c(a) === c(b));
};
/* where a full name will not fit (Ramy, 30 Oct 2026: "use abbreviation like pre-int, upper-int ... and if you can, the full wording") */
window.hubLevelShort = function(v){ var n = window.hubLevelName(v); return n.replace(/Pre-intermediate/g, 'Pre-int').replace(/Upper-intermediate/g, 'Upper-int').replace(/(^|\/)Intermediate/g, '$1Int'); };
/* HOW LONG A TP LESSON IS (Ramy, 30 Oct 2026: "they start 20 minutes and then by TP8 it's an hour"; the Courseboard spec, his
   friend's: "no duplicate timetable truth"). One reader for TP points, the set editor's stage clock and the trainee's card:
   the published timetable's TP slot on that TP's day first; else the course's own provisional length for that TP, kept in
   the TP points record under set.lengths (everything there lives under `set`, or the store drops it); else the set's old
   single length; else 45. */
window.hubTpLength = function(tp, tpRec, set){
  var n = Number(tp), mm = function(h){ var a = String(h || '').match(/^(\d{1,2}):(\d{2})/); return a ? +a[1] * 60 + +a[2] : null; };
  var tt = null; try { tt = JSON.parse(localStorage.getItem('connect_timetable_v1') || 'null'); } catch (e) {}
  if (tt && tt.published && Array.isArray(tt.days)) {
    var day = tt.days.filter(function(d){ return d && !d.closed && Number(d.tp) === n; })[0];
    if (day) {
      var sl = ((window.hubSlotsFor ? window.hubSlotsFor(tt, day.date) : tt.slots) || []).filter(function(x){ return x && x.kind === 'tp'; })[0];
      var len = sl ? mm(sl.to) - mm(sl.from) : 0;
      if (len >= 10 && len <= 180) return { min: len, from: 'timetable' };
    }
  }
  var L = tpRec && tpRec.set && tpRec.set.lengths ? parseInt(tpRec.set.lengths[n], 10) : NaN;
  if (L >= 15 && L <= 120) return { min: L, from: 'course' };
  var S = set ? parseInt(set.minutes, 10) : NaN;
  if (S >= 15 && S <= 120) return { min: S, from: 'set' };
  return { min: 45, from: 'default' };
};
window.hubClockIs24 = function(){
  try { var cs = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}; return String(cs.clock || '') === '24'; }
  catch (e) { return false; }
};
window.hubClock = function(hhmm){
  var m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})/); if (!m) return String(hhmm || '');
  var h = +m[1], mm = m[2];
  if (window.hubClockIs24()) return (h < 10 ? '0' : '') + h + ':' + mm;
  var pm = h >= 12, h12 = h % 12 || 12;
  return h12 + ':' + mm + ' ' + (pm ? 'PM' : 'AM');
};
window.hubClockRange = function(a, b){
  var A = window.hubClock(a), B = window.hubClock(b); if (!A) return B; if (!B) return A;
  if (window.hubClockIs24()) return A + '\u2013' + B;
  var sa = A.slice(-2), sb = B.slice(-2);
  return (sa === sb ? A.slice(0, -3) : A) + '\u2013' + B;
};
/* A moment (a Date, milliseconds or ISO) on the course's clock: "2:32 PM" or
   "14:32". Every "saved at", "posted at" and "due at" goes through here, so a
   course on the 24-hour clock never meets a stray AM or PM. */
window.hubTimeOf = function(when, timeZone){
  var d = when instanceof Date ? when : new Date(when); if (isNaN(d)) return '';
  var h24 = window.hubClockIs24();
  var o = h24 ? { hour: '2-digit', minute: '2-digit', hour12: false } : { hour: 'numeric', minute: '2-digit', hour12: true };
  if (timeZone) o.timeZone = timeZone;
  try { return d.toLocaleTimeString(h24 ? 'en-GB' : 'en-US', o); } catch (e) { return ''; }
};
/* THE DAY'S SHAPE FOR A DATE (9 Oct 2026). A timetable has one usual day
   (`slots`) and may have more shapes (`shapes`), each used from a date, on
   certain weekdays, or both: C/18's teaching practice moves from 3 PM to 2 PM
   from 26 Oct (Ramy: "the second half of the course is changing the time"),
   and a part-time course can have a long Saturday and a short Tuesday. The
   most particular shape wins: one tied to weekdays beats one that is not, then
   the later start date, then the later one in the list. Every page that reads
   a time off the timetable asks this, so they all agree. */
window.hubShapeFor = function(tt, dateISO){
  var T = tt || {}, m = String(dateISO || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  var dow = m ? new Date(+m[1], +m[2] - 1, +m[3]).getDay() : -1, iso = m ? m[0] : '';
  var best = null, bestKey = '';
  (Array.isArray(T.shapes) ? T.shapes : []).forEach(function(sh, i){
    if (!sh || !Array.isArray(sh.slots) || !sh.slots.length) return;
    if (sh.from && (!iso || iso < sh.from)) return;
    var days = Array.isArray(sh.days) ? sh.days : [];
    if (days.length && days.indexOf(dow) === -1) return;
    if (!sh.from && !days.length) return;          // a shape used nowhere
    var key = (days.length ? '1' : '0') + (sh.from || '0000-00-00') + ('000' + i).slice(-4);
    if (key > bestKey) { bestKey = key; best = sh; }
  });
  return best;
};
/* Since stage 1 of the timetable system (9 Oct 2026) a day keeps its own
   SESSIONS, each with a kind and its own times. This hands them to the rest of
   Lite as slots, so every page that asks "what are this day's times?" gets
   the day's own answer without knowing the new shape. */
window.hubSessionSlots = function(sessions){
  var KIND = { input:'input', tp:'tp', demo:'event', assessor:'event', plan:'plan', feedback:'feedback', reflect:'feedback', prep:'prep', 'break':'break', lunch:'break', event:'event', task:'task' };
  var LABEL = { input:'Input', tp:'Teaching practice', plan:'Lesson planning', feedback:'TP feedback', reflect:'Reflection', 'break':'Break', lunch:'Lunch', demo:'', assessor:'', event:'', task:'' };
  return (sessions || []).filter(function(x){ return x && x.s && x.e; }).slice().sort(function(a, b){ return a.s < b.s ? -1 : a.s > b.s ? 1 : 0; })
    .map(function(x){ return { key: x.id, from: x.s, to: x.e, kind: KIND[x.k] || 'event', label: x.t || LABEL[x.k] || '', room: x.room || (x.k === 'tp' ? 'Teaching practice' : x.k === 'input' ? 'Input' : '') }; });
};
window.hubSlotsFor = function(tt, dateISO){
  var T = tt || {}, iso = String(dateISO || '').slice(0, 10), days = Array.isArray(T.days) ? T.days : [];
  for (var i = 0; i < days.length; i++) if (days[i] && days[i].date === iso && Array.isArray(days[i].sessions)) return window.hubSessionSlots(days[i].sessions);
  var sh = window.hubShapeFor(T, dateISO);
  return sh ? sh.slots : (Array.isArray(T.slots) ? T.slots : []);
};
/* The assessment date, one fact in two places (Ramy, 17 Oct 2026: "having it
   in the timetable is not enough. It has to be here as well."). Course admin's
   date wins when it is typed; left empty, the day of the timetable's Assessor
   tile stands in, so a course that only put the visit on the timetable still
   tells the assessor when. Only days the tutors placed tiles on count -- a
   course shape is a default, not a visit. */
window.hubAssessorDayFromTimetable = function(tt){
  var days = (tt && Array.isArray(tt.days)) ? tt.days : [], found = '';
  days.forEach(function(d){
    if (!d || !d.date || !Array.isArray(d.sessions)) return;
    /* The raw tile kind: as slots, an Assessor tile becomes a general event. */
    if (d.sessions.some(function(x){ return x && x.k === 'assessor'; }) && (!found || d.date < found)) found = String(d.date).slice(0, 10);
  });
  return found;
};
/* THE VISIT TIMETABLE (Ramy, 3 Dec 2026: "it should read from the timetable. The only thing that is missing is the grades
   meeting"). Only what the assessor attends, read from the visit day on the course timetable as it stands: the Assessor
   tile, the TPs, a break between two TPs, TP feedback. The grades meeting is not on the trainees' timetable, so it comes
   from Course admin (settings.gradesMeeting { s, e }). Lines in time order: { s, e, t }. */
window.hubVisitPlan = function(settings, tt){
  var v = window.hubVisitDate(settings, tt), iso = v && v.date;
  var day = iso && tt && Array.isArray(tt.days) ? tt.days.filter(function(d){ return d && d.date === iso; })[0] : null;
  var ss = (day && Array.isArray(day.sessions) ? day.sessions : []).filter(function(x){ return x && x.s; })
    .slice().sort(function(a, b){ return String(a.s).localeCompare(String(b.s)); });
  /* who teaches in each TP: the places trainees took in the teaching order on the TP7-TP8 page (3 Dec 2026). Seat 1 on the
     day is the day's first TP, seat 2 the second. Not shown on the line: the pack lists the trainees observed in this order. */
  var rd = function(k){ try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  var grid = rd('connect_tp_grid_v1') || {}, roster = rd('connect_roster_v1') || {};
  var people = roster.trainees ? (Array.isArray(roster.trainees) ? roster.trainees : Object.keys(roster.trainees).map(function(k){ return roster.trainees[k]; })) : [];
  var seats = {};
  Object.keys(grid.rows || {}).forEach(function(id){
    var row = grid.rows[id] || {}, p = people.filter(function(q){ return q && q.id === id; })[0];
    if (!p || p.withdrawn) return;
    Object.keys(row).forEach(function(k){
      var pl = row[k] && row[k].place; if (!/^tp\d+$/.test(k) || typeof pl !== 'string') return;
      var bits = pl.split('|'); if (bits[0] !== iso) return;
      var n = parseInt(bits[1], 10); if (!(n >= 1)) return;
      (seats[n] = seats[n] || []).push({ id: id, name: p.name || '', group: String(p.group || '') });
    });
  });
  var tpAt = 0, tpCount = ss.filter(function(x){ return x.k === 'tp'; }).length;
  var whoFor = function(i){
    var list = [];
    Object.keys(seats).forEach(function(n){ n = +n; if (Math.min(n, tpCount) === i) list = list.concat(seats[n]); });
    return list.sort(function(a, b){ return a.group.localeCompare(b.group); }).map(function(x){ return x.id; });
  };
  var out = [];
  ss.forEach(function(x, i){
    var prev = ss[i - 1], next = ss[i + 1];
    if (x.k === 'assessor') out.push({ s: x.s, e: x.e || '', t: x.t || 'Assessor meeting' });
    else if (x.k === 'tp') { tpAt++; out.push({ s: x.s, e: x.e || '', t: 'TP' + (day && day.tp ? day.tp : ''), ids: whoFor(tpAt) });   /* with its number, from the timetable's day */ }
    else if (x.k === 'feedback') out.push({ s: x.s, e: x.e || '', t: x.t || 'TP feedback' });
    else if (x.k === 'break' && prev && next && prev.k === 'tp' && next.k === 'tp') out.push({ s: x.s, e: x.e || '', t: 'Break' });
  });
  var g = settings && settings.gradesMeeting;
  if (g && g.s) out.push({ s: g.s, e: g.e || '', t: 'Grades meeting' });
  return out.sort(function(a, b){ return String(a.s).localeCompare(String(b.s)); });
};
/* the trainees teaching on the visit day, in the order they teach (3 Dec 2026) */
window.hubVisitOrder = function(settings, tt){
  var ids = []; (window.hubVisitPlan(settings, tt) || []).forEach(function(x){ (x.ids || []).forEach(function(id){ if (ids.indexOf(id) < 0) ids.push(id); }); });
  return ids;
};
window.hubVisitDate = function(settings, tt){
  var typed = String((settings && settings.visitDate) || '').slice(0, 10);
  if (typed) return { date: typed, from: 'admin' };
  var t = window.hubAssessorDayFromTimetable(tt);
  return t ? { date: t, from: 'timetable' } : null;
};
/* Which weekdays the course meets on (0 = Sunday). Full-time is Monday to
   Friday, the default; a part-time course ticks only its own days. */
/* THE COURSE'S TUTORS, from both lists on Course admin (10 Oct 2026; put back 7 Nov 2026: it went out with the tutor
   colours on 27 Oct, and every page fell back to the signatures field alone, so a tutor added under "Add a tutor" never
   reached the timetable: Ramy, "it's still only says RS"). The signatures first, in their order (an input tile names its
   tutor by place in this list, so the order must not move); anyone in the contacts who is not already there follows. */
window.hubTutorNames = function(cs){
  cs = cs || {};
  var out = [];
  var add = function(n){ n = String(n || '').trim(); if (n && !out.some(function(x){ return x.toLowerCase() === n.toLowerCase(); })) out.push(n); };
  String(cs.tutorNames || '').split(/[,\n;]+/).forEach(add);
  (Array.isArray(cs.tutorContacts) ? cs.tutorContacts : []).forEach(function(c){ if (c) add(c.name); });
  return out;
};
/* YOUR NAME IS CHOSEN, NOT TYPED (Ramy, 24 Nov 2026: "why is the name becoming a problem all of a sudden? this comes
   from course admin"). Every tutor opens the same link, so the only way Lite knows who is at a browser is the name kept
   in it (chub:tutorName). It was typed by hand, so one tutor could be "belma " on one computer and "Belma" on another,
   and the marking page had to guess whether two names were one person. Now, where Course admin lists the course's
   tutors, the name is chosen from that list, so every name Lite keeps for a tutor is Course admin's own spelling.
   A course with no list yet (a new course, a demo with none) keeps the typed box exactly as before.
   - hubTutorNameList(): Course admin's tutors (hubTutorNames over connect_course_settings), [] when none.
   - hubTutorNameMatch(name, list): the one listed tutor a kept name clearly is (the same apart from capitals and
     spaces, that tutor's first name, or the start of that tutor's full name), or '' when it is none or more than one.
   - hubTutorNameSettle(): a kept name that clearly is one listed tutor is stored in the listed spelling at once.
     Anything else is left as it is: never wiped, only replaced when the tutor chooses.
   - hubTutorNameField(input, opts): swaps a name <input> for a <select> of the listed names (same id, class, title),
     first line "Choose your name" while none is chosen. It fires 'input' and 'change' as the box did, so every reader
     of .value and every 'input' listener keeps working. With no list it hands back the input untouched. It returns
     the element now on the page.
   - hubKeepTutorName(name): what a signing page calls where it used to write chub:tutorName itself. A listed name
     already chosen is never overwritten; a signer's name that is a listed tutor is kept in the listed spelling. */
(function(){
  var KEY = 'chub:tutorName';
  var norm = function(v){ return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().toLowerCase(); };
  var get = function(){ try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
  window.hubTutorNameList = function(cs){
    if (!cs) { try { cs = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}; } catch (e) { cs = {}; } }
    try { return (window.hubTutorNames(cs) || []).slice(); } catch (e) { return []; }
  };
  window.hubTutorNameMatch = function(name, list){
    var n = norm(name); list = list || window.hubTutorNameList();
    if (!n || !list.length) return '';
    var exact = list.filter(function(t){ return norm(t) === n; });
    if (exact.length) return exact.length === 1 ? exact[0] : '';
    /* that tutor's first name, whole, first: "ramy" is Ramy Sakr even when Ramyar Ali is listed too */
    var firsts = list.filter(function(t){ return norm(t).split(' ')[0] === n; });
    if (firsts.length) return firsts.length === 1 ? firsts[0] : '';
    /* only then the start of a full name, and never from one or two letters */
    if (n.length < 3) return '';
    var hits = list.filter(function(t){ return norm(t).indexOf(n) === 0; });
    return hits.length === 1 ? hits[0] : '';
  };
  /* is this exactly one of the listed names, as Course admin spells it */
  window.hubTutorNameListed = function(name, list){
    list = list || window.hubTutorNameList(); var v = String(name == null ? '' : name);
    return !!v && list.indexOf(v) >= 0;
  };
  window.hubTutorNameSettle = function(list){
    list = list || window.hubTutorNameList();
    var cur = get(); if (!list.length || !cur || list.indexOf(cur) >= 0) return cur;
    var m = window.hubTutorNameMatch(cur, list);
    if (m) { try { localStorage.setItem(KEY, m); } catch (e) {} return m; }
    return cur;
  };
  window.hubKeepTutorName = function(name){
    name = String(name == null ? '' : name).replace(/\s+/g, ' ').trim(); if (!name) return;
    var list = window.hubTutorNameList(), cur = get();
    if (!list.length) { try { localStorage.setItem(KEY, name); } catch (e) {} return; }
    if (list.indexOf(cur) >= 0) return;                       /* a listed name, chosen: it stays */
    var m = window.hubTutorNameMatch(name, list);
    if (m) { try { localStorage.setItem(KEY, m); } catch (e) {} }
    else if (!String(cur).trim()) { try { localStorage.setItem(KEY, name); } catch (e) {} }
  };
  /* settled once as soon as any tutor page loads, so a page that reads chub:tutorName itself (the handover, TP
     feedback, the registers, the letters) signs with the listed spelling too, not only the dashboard and marking.
     Only in a tutor's browser: a trainee's, an assessor's, a volunteer's and the trainee-view tab are left alone. */
  try {
    var q = new URLSearchParams(location.search);
    var tutorHere = (q.get('k') || localStorage.getItem('hub:k')) && !q.get('t') && !q.get('ak') && !q.get('v')
      && !localStorage.getItem('hub:t') && !localStorage.getItem('hub:a') && sessionStorage.getItem('liteTraineeViewTab') !== '1';
    if (tutorHere && get()) window.hubTutorNameSettle();
  } catch (e) {}
  var styled = false;
  var addStyle = function(){
    if (styled || !document.head) return; styled = true;
    var s = document.createElement('style');
    s.textContent = 'select.hub-namepick{min-height:44px;max-width:100%;box-sizing:border-box;cursor:pointer;}'
      + 'select.hub-namepick.is-unchosen{color:var(--gold-deep,#8a6a1f);font-weight:600;}'
      + 'select.hub-namepick option{color:var(--ink,#1f2a2a);font-weight:400;}';
    document.head.appendChild(s);
  };
  window.hubTutorNameField = function(input, opts){
    opts = opts || {};
    if (!input) return input;
    var list = opts.list || window.hubTutorNameList(opts.settings);
    if (!list.length) return input;                            /* no tutors on Course admin: the typed box, as before */
    addStyle();
    var kept = window.hubTutorNameSettle(list);
    var pre = opts.value != null ? String(opts.value) : kept;
    var chosen = list.indexOf(pre) >= 0 ? pre : (window.hubTutorNameMatch(pre, list) || '');
    var sel = document.createElement('select');
    ['id', 'class', 'title', 'aria-label', 'style', 'aria-describedby'].forEach(function(a){ var v = input.getAttribute(a); if (v != null) sel.setAttribute(a, v); });
    /* a select has no placeholder: a box named only by its placeholder keeps that name for a screen reader */
    if (!sel.getAttribute('aria-label') && !input.getAttribute('aria-labelledby') && !(input.closest && input.closest('label')) && !(input.id && document.querySelector('label[for="' + input.id + '"]'))) {
      var ph = input.getAttribute('placeholder'); if (ph) sel.setAttribute('aria-label', ph);
    }
    sel.classList.add('hub-namepick');
    sel.setAttribute('autocomplete', 'off');
    var first = document.createElement('option'); first.value = ''; first.textContent = opts.choose || 'Choose your name';
    sel.appendChild(first);
    list.forEach(function(n){ var o = document.createElement('option'); o.value = n; o.textContent = n; sel.appendChild(o); });
    sel.value = chosen;
    var paint = function(){ sel.classList.toggle('is-unchosen', !sel.value); if (sel.value) first.disabled = true; };
    paint();
    /* a choice made fires 'input' then 'change' in every browser Lite runs in; one that fires only 'change' gets an
       'input' sent for it, so a listener written for the typed box still hears it */
    var heard = false;
    sel.addEventListener('input', function(){ heard = true; paint(); });
    sel.addEventListener('change', function(){ if (!heard) sel.dispatchEvent(new Event('input', { bubbles: true })); heard = false; paint(); });
    /* the dashboard's other boxes set this one's value by hand: keep the look in step */
    var desc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
    if (desc && desc.set) Object.defineProperty(sel, 'value', { configurable: true, get: function(){ return desc.get.call(sel); },
      set: function(v){ var x = String(v == null ? '' : v); if (x && list.indexOf(x) < 0) x = window.hubTutorNameMatch(x, list) || ''; desc.set.call(sel, x); paint(); } });
    if (input.parentNode) input.parentNode.replaceChild(sel, input);
    return sel;
  };
})();
/* THE CLASSES (Ramy, 7 Nov 2026: "after TP4 they change level and they swap trainers ... so TP points now will also be
   different ... different contact person. And Lite will be able to read this. Send them to the right door").
   A CLASS is a level with its book's TP point set, its tutor and its room. Each group is in one class for the first half
   and another for the second; the change is a DAY (the new-class day on the timetable, else the first day of the second
   level's TP). First kept on the course settings as
     classes: { list: [{ id, level, set, tutor, room }], groups: { "1": [before id, after id] }, change: "YYYY-MM-DD" }
   and, since 10 Nov 2026, with a plan per group by TP (see hubClassBlocks below).
   Every reader asks these, so the TP points, getting to know you, tutorials, consultations, "email your tutor", the
   timetable and the handover all follow one record. A course with no classes set reads exactly as before.
   The store keeps its own copy of the tutor rule (ownTutor_ in store/gas/Code.js): change one, change both. */
window.hubClasses = function(cs){
  var c = cs && cs.classes;
  return (c && Array.isArray(c.list) && c.list.some(function(x){ return x && x.id; })) ? c : null;
};
window.hubLevelAt = function(cs){ var n = parseInt((cs && cs.tpCount) || '', 10) || 8; return Math.floor(n / 2) + 1; };
/* THE CHANGE IS A TP, NOT A DATE (Ramy, 10 Nov 2026, setting C/21's classes: "can we not make it a date? Can we just make
   it like after how many TPs instead ... some centers maybe do two, four, two ... there's always room for other courses
   with other combinations"). Each group has a PLAN: the class it teaches, block by block, each block ending on a TP.
     classes.plan = { "1": [{ k: 'k1', to: 4 }, { k: 'k2', to: 8 }], "3": [{ k: 'k3', to: 2 }, { k: 'k4', to: 6 }, { k: 'k3', to: 8 }] }
   The DAY a group is with its next class is worked out from the timetable (hubClassStart): the board's new-class day
   where it falls between the two classes' TPs, else the course day after the group's last TP in the old class.
   A course saved before this (groups: { g: [before, after] }, change: a date) reads as it always did: two blocks at the
   half-way TP, changing on its saved date. Course admin still writes those two old fields beside the plan, for a page
   or a store that has not caught up. The store's copy of the tutor rule is ownTutor_ (store/gas/Code.js). */
/* [{ k: the class, from: its first TP, to: its last }] for a group, or null when the course has no classes for it */
window.hubClassBlocks = function(cs, group){
  var c = window.hubClasses(cs); if (!c) return null;
  var g = String(group == null ? '' : group), tps = parseInt((cs && cs.tpCount) || '', 10) || 8;
  var by = function(id){ for (var i = 0; i < c.list.length; i++) if (c.list[i] && id && c.list[i].id === id) return c.list[i]; return null; };
  var plan = c.plan && c.plan[g], out = [];
  if (Array.isArray(plan) && plan.length) {
    var from = 1;
    plan.forEach(function(b, i){
      if (from > tps) return;
      var k = by(b && b.k), to = i === plan.length - 1 ? tps : Math.max(from, Math.min(tps, parseInt(b && b.to, 10) || tps));
      if (k) out.push({ k: k, from: from, to: to });
      from = to + 1;
    });
    if (out.length) out[out.length - 1].to = tps;
  } else {
    var row = (c.groups || {})[g]; if (!Array.isArray(row)) return null;
    var a = by(row[0]), z = by(row[1]); if (!a && !z) return null;
    a = a || z; z = z || a;
    var half = window.hubLevelAt(cs);
    out = [{ k: a, from: 1, to: half - 1 }, { k: z, from: half, to: tps }];
  }
  return out.length ? out : null;
};
/* [the first class, the class after the first change] for a group: what the handover reads */
window.hubClassPlan = function(cs, group){
  var b = window.hubClassBlocks(cs, group); if (!b) return null;
  return [b[0].k, (b[1] || b[0]).k];
};
window.hubClassChange = function(cs){ var c = window.hubClasses(cs); return c ? String(c.change || '').slice(0, 10) : ''; };
/* the timetable this browser holds, parsed once per copy */
var hubTTRaw = null, hubTTVal = null;
function hubTTNow(){
  var raw = null; try { raw = localStorage.getItem('connect_timetable_v1'); } catch (e) {}
  if (raw !== hubTTRaw) { hubTTRaw = raw; try { hubTTVal = JSON.parse(raw || 'null'); } catch (e) { hubTTVal = null; } }
  return hubTTVal;
}
/* the day a group is with the class whose first TP is `tp`: the timetable's new-class day where it falls after the last
   lesson of TP (tp - 1) and no later than the first lesson of TP tp; else the course day after that last lesson. '' when
   the timetable cannot say. */
window.hubClassStart = function(tt, tp){
  var days = (tt && Array.isArray(tt.days)) ? tt.days.filter(function(d){ return d && d.date && !d.closed; }).slice().sort(function(a, b){ return String(a.date).localeCompare(String(b.date)); }) : [];
  var last = '', first = '';
  days.forEach(function(d){ if (+d.tp === tp - 1 && d.date > last) last = d.date; if (+d.tp === +tp && (!first || d.date < first)) first = d.date; });
  if (!last) return '';
  for (var i = 0; i < days.length; i++) if (days[i].how === 'newclass' && days[i].date > last && (!first || days[i].date <= first)) return days[i].date;
  for (var j = 0; j < days.length; j++) if (days[j].date > last) return days[j].date;
  return '';
};
/* each block's first day for a group: ['', '2026-11-30', ...] (the first block has none) */
window.hubClassStarts = function(cs, group, tt){
  var b = window.hubClassBlocks(cs, group); if (!b) return [];
  var c = window.hubClasses(cs), planned = !!(c.plan && Array.isArray(c.plan[String(group == null ? '' : group)]));
  var t = tt || hubTTNow(), saved = String(c.change || '').slice(0, 10);
  return b.map(function(x, i){
    if (!i) return '';
    var day = window.hubClassStart(t, x.from);
    /* a course saved with a date keeps its date; a plan goes by the timetable, and falls back on the saved day */
    return planned ? (day || (i === 1 ? saved : '')) : (i === 1 && saved ? saved : day);
  });
};
/* the class a group is in on a day (YYYY-MM-DD) */
window.hubClassOn = function(cs, group, date){
  var b = window.hubClassBlocks(cs, group); if (!b) return null;
  var starts = window.hubClassStarts(cs, group), d = String(date || '').slice(0, 10);
  for (var i = b.length - 1; i > 0; i--) if (starts[i] && d && d >= starts[i]) return b[i].k;
  return b[0].k;
};
/* the class a group teaches a TP in */
window.hubClassAtTp = function(cs, group, tp){
  var b = window.hubClassBlocks(cs, group); if (!b) return null;
  for (var i = 0; i < b.length; i++) if (+tp >= b[i].from && +tp <= b[i].to) return b[i].k;
  return (+tp < b[0].from ? b[0] : b[b.length - 1]).k;
};
/* THE NEW CLASS'S FIRST TP POINTS (Ramy, 10 Nov 2026: "when they swap level ... the TP points should be released on
   Friday. The Friday before"). One choice for the whole course, classes.out: 'before' = the last course day before the
   group meets its new class, 'day' = the day it meets it, anything else = the course's usual rule. Returns that day for
   a TP that opens a new class, '' for any other TP. The TP points page and the trainee's home both ask this first. */
window.hubClassOutDay = function(cs, group, tp, tt){
  var c = window.hubClasses(cs); if (!c || (c.out !== 'before' && c.out !== 'day')) return '';
  var b = window.hubClassBlocks(cs, group); if (!b) return '';
  var i = -1; b.forEach(function(x, n){ if (n && x.from === +tp && x.k !== b[n - 1].k) i = n; });
  if (i < 0) return '';
  var t = tt || hubTTNow(), start = window.hubClassStarts(cs, group, t)[i]; if (!start) return '';
  if (c.out === 'day') return start;
  var days = (t && Array.isArray(t.days)) ? t.days.filter(function(d){ return d && d.date && !d.closed; }).map(function(d){ return d.date; }).sort() : [], prev = '';
  days.forEach(function(d){ if (d < start) prev = d; });
  return prev || start;
};
/* which class a tutorial tile belongs to by its name: a Stage 2 tutorial looks back on the first half (the class of the
   last TP before half way), a Stage 3 tutorial is with the last class's tutor, whatever day it falls on; anything else
   goes by the day */
window.hubTutorForTile = function(cs, group, date, title){
  var b = window.hubClassBlocks(cs, group);
  if (b) {
    var t = String(title || ''), tps = parseInt((cs && cs.tpCount) || '', 10) || 8;
    if (/stage\s*2/i.test(t)) return (window.hubClassAtTp(cs, group, window.hubLevelAt(cs) - 1) || {}).tutor || '';
    if (/stage\s*3/i.test(t)) return (window.hubClassAtTp(cs, group, tps) || {}).tutor || '';
  }
  return window.hubTutorOn(cs, group, date);
};
/* A TUTORIAL WITH BOTH TUTORS (Ramy, 11 Nov 2026: "it'll have to read both tutors ... it should also be linked to the
   zoom link if there's one"). A tile named Tutorial with its tutor set to all of them is one sheet with a list of places
   for each tutor, side by side for the tile's length; a trainee's Join is their own tutor's room from Course admin >
   Contacts (c.room). Places stay numbered 1, 2, 3 ... through the lists in tutor order, so the store's bookings keep their shape:
   with three places a tutor, place 4 is the second tutor's first. The store's copy is sheetSplit_ in Code.js: change
   one, change both. */
window.hubSheetSplit = function(cs, x){
  var names = window.hubTutorNames ? window.hubTutorNames(cs) : [];
  var mm = function(hm){ var m = /^(\d{1,2}):(\d{2})/.exec(String(hm || '')); return m ? +m[1] * 60 + +m[2] : 0; };
  var pl = x && [10, 15, 20, 30, 45, 60].indexOf(+x.pl) >= 0 ? +x.pl : 15;
  var per = x ? Math.max(1, Math.floor((mm(x.e) - mm(x.s)) / pl)) : 1;
  /* no tutor named counts as all of them (Ramy, 11 Nov 2026: "trainees have their own view anyway, so they should only be
     able to see their own tutorials"): a course with two tutors gets a list each without touching the tile */
  var noOne = !x || x.by === undefined || x.by === null || x.by === '';
  var split = !!x && /tutorial/i.test(x.t || '') && (x.by === 'all' || noOne) && names.length > 1;
  return { split: split, tutors: split ? names : [], per: per, total: split ? per * names.length : per, pl: pl, start: x ? mm(x.s) : 0 };
};
/* place n of a sheet: whose list it is on, and when it starts */
window.hubSheetPlace = function(cs, x, n){
  var s = window.hubSheetSplit(cs, x), i = Math.max(0, (+n || 1) - 1);
  var ti = s.split ? Math.floor(i / s.per) : -1, slot = s.split ? i % s.per : i, m = s.start + slot * s.pl;
  /* the tutor's own room: their row in Course admin > Contacts (Ramy, 11 Nov 2026: "we already decided which group which
     tutor ... I don't know if you actually need to have that on the timetable") */
  var link = '';
  if (ti >= 0) (cs && Array.isArray(cs.tutorContacts) ? cs.tutorContacts : []).forEach(function(c){
    if (!link && c && c.name && String(c.name).trim().toLowerCase() === s.tutors[ti].toLowerCase() && /^https?:\/\//i.test(String(c.room || ''))) link = String(c.room);
  });
  return { ti: ti, tutor: ti >= 0 ? s.tutors[ti] : '', slot: slot, at: ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2), link: link };
};
/* which list on a both-tutors sheet is this trainee's: their own tutor's for that tutorial; -1 when it cannot be told */
window.hubSheetListFor = function(cs, x, group, date){
  var s = window.hubSheetSplit(cs, x); if (!s.split) return -1;
  var own = String(window.hubTutorForTile ? window.hubTutorForTile(cs, group, date, x && x.t) : '').trim().toLowerCase();
  for (var i = 0; i < s.tutors.length; i++) if (own && s.tutors[i].toLowerCase() === own) return i;
  return -1;
};
/* a trainee's own tutor on a day: their class's tutor; with no classes, their group's row in Tutor contacts */
window.hubTutorOn = function(cs, group, date){
  var k = window.hubClassOn(cs, group, date || (window.hubToday ? window.hubToday() : new Date().toISOString().slice(0, 10)));
  if (k && k.tutor) return String(k.tutor);
  var rows = (cs && Array.isArray(cs.tutorContacts)) ? cs.tutorContacts : [], g = String(group == null ? '' : group);
  for (var i = 0; i < rows.length; i++) if (rows[i] && rows[i].name && g && String(rows[i].group || '') === g) return String(rows[i].name);
  return '';
};
/* WHO MARKS WHAT (Ramy, 28 Nov 2026: "LSRT, we mark the first group. LRT, we mark the second group. And then FOL back to
   the first group. And then LFC, the second group"). Course admin > Assignments names a tutor per assignment and group
   (settings.markers[key][group]); with none named, the trainee's own tutor on the day marks it, as before. */
window.hubMarkerFor = function(cs, key, group, date){
  var m = cs && cs.markers && cs.markers[key], n = m && m[String(group == null ? '' : group)];
  return n ? String(n) : (window.hubTutorOn ? window.hubTutorOn(cs, group, date) : '');
};
/* the level a group teaches on a day, from its class: '' with no classes (the readers then fall back to the set or room) */
window.hubLevelOn = function(cs, group, date){
  var k = window.hubClassOn(cs, group, date || (window.hubToday ? window.hubToday() : ''));
  return k && k.level ? String(k.level) : '';
};
/* THE LEVEL FOR A LESSON, WHEN NOBODY HAS TYPED ONE (Ramy, 9 Nov 2026, the rehearsal: Level was empty on the plan and the
   feedback). The group's class on that day (Course admin > Classes), else the level of the TP point set the group teaches
   from: a tutor's copy names it in set.library and set.setFor, a trainee's carries it as `level`. As a word: "Elementary". */
window.hubLevelFor = function(group, date){
  var cs = {}, P = {};
  try { cs = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}; } catch (e) {}
  try { P = JSON.parse(localStorage.getItem('connect_tp_points_v1') || '{}') || {}; } catch (e) {}
  var lv = window.hubLevelOn ? window.hubLevelOn(cs, group, date) : '';
  if (!lv) { var st = P.set || {}, lib = st.library || {}, id = (st.setFor || {})[String(group == null ? '' : group)], s = id && lib[id]; lv = (s && s.level) || P.level || ''; }
  return lv ? (window.hubLevelName ? window.hubLevelName(lv) : String(lv)) : '';
};
/* the contact row (name, email, role) for a tutor by name */
window.hubTutorContact = function(cs, name){
  var n = String(name || '').trim().toLowerCase(); if (!n) return null;
  var rows = (cs && Array.isArray(cs.tutorContacts)) ? cs.tutorContacts : [];
  for (var i = 0; i < rows.length; i++) if (rows[i] && String(rows[i].name || '').trim().toLowerCase() === n) return rows[i];
  return null;
};
/* the change day the timetable proposes: its new-class day, else the first day of the second level's first TP */
window.hubClassChangeFromTimetable = function(cs, tt){
  var days = (tt && Array.isArray(tt.days)) ? tt.days.filter(function(d){ return d && !d.closed; }) : [];
  for (var i = 0; i < days.length; i++) if (days[i].how === 'newclass') return days[i].date;
  var at = window.hubLevelAt(cs), first = '';
  days.forEach(function(d){ if (+d.tp === at && (!first || d.date < first)) first = d.date; });
  return first;
};
window.hubMeets = function(tt){
  var m = tt && Array.isArray(tt.meets) ? tt.meets.filter(function(n){ return n >= 0 && n <= 6; }) : [];
  return m.length ? m : [1, 2, 3, 4, 5];
};
window.hubLinkIsTimetable = function(l){ return /timetable/i.test(String((l && l.label) || '') + ' ' + String((l && l.card) || '')); };
/* The CELTA 5 and the TP points are Lite's own rooms now (20_celta5, 24_tp_points),
   so a bare row by that name shows the trainees nothing; a row the center LINKED
   under that name is theirs and stays (8 Oct 2026). */
window.hubLinkIsNative = function(l){ return !!l && !l.url && /^(celta ?5|tp points)$/i.test(String(l.label || '').trim()); };
/* Shown when switched on, or from the moment the center set (showFrom, an
   instant, the noticeboard's publishAt rule): an input session held back
   until its day (Ramy, 8 Oct 2026: "the default should be that trainees
   cannot see it... shown depending on the date and time, or triggered
   manually"). */
window.hubLinkShown = function(l){
  if (!l) return false;
  if (window.hubLinkIsTimetable(l)) return true;
  if (l.show !== false) return true;
  return !!(l.showFrom && window.HubDue && HubDue.state(l.showFrom).past);
};
/* Switched off, an assignment can still have a time it opens by itself
   (`releaseFrom`, an instant; Ramy, 17 Oct 2026: "where do I set the dates for
   the assignments to be released?"). From that moment the trainees see it, on
   the course's clock (hubNow, so the demo's pinned day counts too). */
/* THE DATE IS THE SWITCH (29 Oct 2026). The opening date is set on the timetable and Course admin has no switch any more:
   with a date, the trainees see the assignment from that moment; without one, they see it. The old `released` flag is
   no longer read, so a course cloned with every assignment switched off cannot hide one for good. */
window.hubReleased = function(wording, key){
  var x = wording && wording[key];
  if (!x || !x.releaseFrom) return true;
  var t = Date.parse(x.releaseFrom), now = window.hubNow ? window.hubNow() : Date.now();
  return isNaN(t) || now >= t;
};

// The four assignments in the order this center runs them. The order lives
// in the wording as `_order` (screen 8 sets it; Ramy, 20 Sep 2026: "the
// order also could change, maybe depending on the center"). Anything missing
// falls in after in the default order; Assignment 5 is always last.
window.hubAssignmentOrder = function(wording){
  var base = ['fol', 'lrt', 'lsrt', 'lfc'];
  var o = (wording && Array.isArray(wording._order)) ? wording._order.filter(function(k){ return base.indexOf(k) > -1; }) : [];
  base.forEach(function(k){ if (o.indexOf(k) === -1) o.push(k); });
  return o.concat(['a5']);
};

// The center on the documents (Ramy, 20 Sep 2026: "put the center name and
// logo on the documents"). Course admin's Settings hold the center's name,
// number and logo; the store boots them into this browser, so every page and
// every assembled document can carry them. A document keeps the letterhead it
// was assembled with.
window.hubCentre = function(){
  var cs = {}; try { cs = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}; } catch (e) {}
  return { name: cs.centreName || '', number: cs.centreNumber || '', logo: cs.logo || '', course: cs.courseName || '' };
};
/* NO LOGO ON A DOCUMENT THAT IS KEPT (17 Nov 2026). C/21's first returned feedback was refused, "Too large to store": the
   document was 91,000 characters, 62,000 of them the center's logo written into the letterhead as its own picture data,
   and a record holds 50,000. Ramy: "remove the logo from the TP feedback. We'll still keep the center name ... keep it on
   the home page." A kept document (keep = true) carries the center's name and number, no picture. Documents returned
   before this keep the picture they were stored with. */
window.hubLetterheadHTML = function(eyebrow, keep){
  var c = window.hubCentre(); if (!c.name && (!c.logo || keep)) return '';
  var esc = function(t){ return String(t || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); };
  return '<div style="display:flex;align-items:center;gap:12px;padding:0 0 12px;margin:0 0 16px;border-bottom:1px solid #e3ddd0;">'
    + (c.logo && !keep ? '<img src="' + c.logo + '" alt="" style="height:44px;width:auto;max-width:160px;object-fit:contain;flex-shrink:0;">' : '')
    + '<div><div style="font-family:Newsreader,Georgia,serif;font-size:16pt;font-weight:700;color:#1e4d4a;line-height:1.15;">' + esc(c.name) + '</div>'
    + (c.number || eyebrow ? '<div style="font-family:Karla,Calibri,Arial,sans-serif;font-size:8.5pt;letter-spacing:0.12em;text-transform:uppercase;color:#6b665c;margin-top:3px;">' + esc([c.number ? 'Cambridge center ' + c.number : '', eyebrow].filter(Boolean).join(' \u00b7 ')) + '</div>' : '')
    + '</div></div>';
};
// The page headers' "Center logo" box and centre-name line, filled from the settings.
window.hubApplyCentre = function(){
  var c = window.hubCentre();
  document.querySelectorAll('.hub-centre-logo').forEach(function(slot){
    /* No logo: the slot GOES. It used to stay, a dashed box reading "Center
       logo" -- an instruction addressed to the center, sitting on the
       trainee's own lesson plan, self-evaluation and teaching practice
       record, where it reads as a broken image (walk, 21 Sep 2026). The
       letterhead in the printed document has always simply left the logo out;
       the on-screen header now does the same. Course admin's own upload box is
       a different element (#logoSlot) and keeps its prompt, which is the one
       place the instruction belongs. */
    if (!c.logo) { slot.style.display = 'none'; return; }
    slot.style.display = '';
    /* The logo keeps its own shape: height fixed at the slot's, width follows
       (7 Oct 2026, the IH wordmark came out a sliver in a 44px square and the
       round mark on its own sat in a box). */
    slot.innerHTML = '<img src="' + c.logo + '" alt="' + c.name.replace(/"/g,'&quot;') + ' logo" style="height:44px;width:auto;max-width:140px;object-fit:contain;display:block;">';
    slot.style.border = 'none';
    slot.style.width = 'auto';
    slot.style.borderRadius = '0';
  });
  document.querySelectorAll('.hub-centre-name').forEach(function(el){
    if (!c.name) return;
    if (el.tagName === 'INPUT') { if (!el.value) el.value = c.name; el.readOnly = true; el.style.borderBottomColor = 'transparent'; el.title = 'Set on course admin\u2019s Settings tab'; }
    else el.textContent = c.name;
  });
};
/* THE RULE (Ramy, 8 Oct 2026): "the assessor, trainee, trainer sort of
   landing pages should show the center name and the center logo." Each of
   those pages writes its center line (name, number, dates); this puts the
   logo in front of it, in the logo's own shape, 28px high and up to 84 wide.
   Call it AFTER the line's text is set -- setting textContent clears it. */
window.hubCentreLogo = function(el){
  if (!el) return;
  var c = window.hubCentre();
  var old = el.querySelector && el.querySelector('img.hub-centre-mark');
  if (!c.logo || !/^(data:image\/|https:\/\/)/.test(String(c.logo))) { if (old) old.remove(); el.classList.remove('hub-with-logo'); return; }
  if (!document.getElementById('hub-centre-mark-css')) {
    var st = document.createElement('style'); st.id = 'hub-centre-mark-css';
    st.textContent = '.hub-with-logo{display:flex; align-items:center; gap:10px; flex-wrap:wrap;}'
      + '.hub-centre-mark{height:32px; width:auto; max-width:112px; object-fit:contain; display:block; flex:none;}';  /* 5 Nov 2026: a wide logo needs the width */
    document.head.appendChild(st);
  }
  var img = old || document.createElement('img');
  img.className = 'hub-centre-mark'; img.alt = ''; if (img.getAttribute('src') !== c.logo) img.src = c.logo;
  if (!old) el.insertBefore(img, el.firstChild);
  el.classList.add('hub-with-logo');
  // a centred line (the assessor's pack) stays centred with its logo
  try { if (getComputedStyle(el).textAlign === 'center') el.style.justifyContent = 'center'; } catch (e) {}
};
document.addEventListener('hub:ready', window.hubApplyCentre);
if (!window.HubStore) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', window.hubApplyCentre); else window.hubApplyCentre(); }



/* ---- one assignment's record, as it prints -------------------------------
   Lifted out of 11_assignment_record.html on 23 Sep 2026 so the course record
   (screen 15) prints exactly what the single-assignment screen prints. Copying
   it would have been two records that drift; this is the one. The caller adds
   its own letterhead, because screen 15 wants one for the whole document
   rather than one per assignment. */
(function(){
  function esc(s){ return (s||'').toString().replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function nl2br(s){ return esc(s).replace(/\n/g,'<br>'); }

  /* A passage attached to the record (10_, 25 Oct 2026) is marked where it sits in the text.
     The text is escaped first, so the quote is matched escaped; a long quote is matched on its
     first sixty characters when the whole of it does not sit on one line. */
  function markFlags(html, flags){
    (flags || []).forEach(function (f) {
      var q = esc(String(f.quote || '').trim()); if (q.length < 12) return;
      var at = html.indexOf(q), len = q.length;
      if (at < 0) { var head = esc(String(f.quote).trim().slice(0, 60)); at = html.indexOf(head); len = head.length; if (at < 0 || head.length < 12) return; }
      html = html.slice(0, at) + '<mark class="flag">' + html.slice(at, at + len) + '</mark>' + html.slice(at + len);
    });
    return html;
  }
  function submissionHTML(a, snap, flags){
    if (!snap) return '<p class="readonly">Nothing submitted.</p>';
    let out = '';
    /* The materials link the trainee gave, first, so a marker or an assessor
       reading the record can open what the writing refers to (24 Sep 2026). */
    var ml = (snap && snap.materialsLink || '').trim();
    if (ml) out += '<p style="margin:0 0 10px;"><a href="' + esc(ml) + '" target="_blank" rel="noopener" style="display:inline-block;font-size:0.78rem;font-weight:700;padding:5px 12px;border-radius:16px;background:oklch(37.5% 0.058 195);color:#fff;text-decoration:none;">Open the materials</a></p>';
    /* files the trainee attached from their own Drive, each to open (23 Nov 2026) */
    var mf = (snap && Array.isArray(snap.materialsFiles) ? snap.materialsFiles : []).filter(function(f){ return f && f.url; });
    if (mf.length) out += '<p style="margin:0 0 10px;">' + mf.map(function(f){ return '<a href="' + esc(f.url) + '" target="_blank" rel="noopener" style="display:inline-block;margin:0 6px 6px 0;font-size:0.78rem;font-weight:700;padding:5px 12px;border-radius:16px;border:1.5px solid currentColor;text-decoration:none;">' + esc(f.name || 'Attached file') + '</a>'; }).join('') + '</p>';
    a.sections.forEach((s,i) => {
      if (s.type==='text' && !/before you start/i.test(s.label) && snap.text && snap.text[i]) {
        out += `<div class="roundlabel">${esc(s.label)}</div><div class="readonly">${markFlags(nl2br(snap.text[i]), flags)}</div>`;
      } else if (s.type==='picker' && snap.picked && snap.picked[i]) {
        /* the old picker (catA, catB) and the new one (cats: any number of groups, some fixed) alike (3 Dec 2026:
           the LRT's new picker threw here, so a passed LRT was never filed in the center's folder) */
        const p = snap.picked[i];
        const lines = window.hubPickerCats(s).map(c => esc(c.label) + ': ' + ((c.fixed ? c.options : (p[c.key] || [])).map(esc).join(', ') || '\u2014'));
        out += `<div class="roundlabel">${esc(s.label)}</div><div class="readonly">${lines.join('\n')}</div>`;
      } else if (s.type==='fields' && snap.fields) {
        const items = (snap.picked && (function(){ for(let j=i-1;j>=0;j--){ if(a.sections[j].type==='picker') return window.hubPickedItems(a.sections[j], snap.picked[j]); } return []; })());
        (items||[]).forEach((item, ii) => {
          out += `<div class="roundlabel">${esc(s.label)} \u2014 ${esc(item)}</div>`;
          s.fields.forEach((f,fi) => {
            const v = snap.fields[`s${i}_i${ii}_f${fi}`];
            if (v) out += `<div class="readonly"><strong>${esc(f.label)}:</strong> ${nl2br(v)}</div>`;
          });
        });
      } else if (s.type==='declaration' && snap.decl && snap.decl[i]) {
        const d = snap.decl[i];
        out += `<div class="roundlabel">Declaration</div><div class="readonly">${s.items.map((it,ci)=>`${d.checks[ci]?'\u2611':'\u2610'} ${esc(it)}`).join('\n')}${s.aiToggle?`\nAI used: ${d.aiUsed==='yes'?('Yes'+[d.aiTool, d.aiPurpose, d.aiMaterial ? 'used: '+d.aiMaterial : '', d.aiChecked ? 'checked or changed: '+d.aiChecked : '', d.aiLink].filter(Boolean).map(x=>' \u2014 '+esc(x)).join('')):'No'}`:''}</div>`;
      }
    });
    return out || '<p class="readonly">Nothing submitted.</p>';
  }

  function criteriaTable(a, marksRound1, marksRound2, commentsRound1, commentsRound2, hasRound2){
    const crit = a.criteria || [];
    if (!crit.length) return '';
    return `<table class="crit"><tr><th>Criterion</th><th>1st sub.</th>${hasRound2?'<th>2nd sub.</th>':''}</tr>
      ${crit.map((c,i)=>{
        const m1 = marksRound1[i]; const m2 = hasRound2 ? marksRound2[i] : undefined;
        const cm1 = commentsRound1[i]; const cm2 = hasRound2 ? commentsRound2[i] : '';
        /* The comment goes with the mark whatever the mark is. It used to print
           only under "Not met", so a tutor's comment on a criterion they HAD met
           was stored, shown to the trainee on their own screen, and missing
           from this record -- the one Handbook 12.1.1 puts in the portfolio the
           assessor reads (walk, 21 Sep 2026). The marking screen offers the box
           on every criterion regardless of the mark, so the tutor has no way to
           know which of their comments will survive. */
        const note = cm => cm ? `<div class="note" style="font-weight:400; text-transform:none; font-size:0.8rem; margin-top:3px; color:var(--ink);">${nl2br(cm)}</div>` : '';
        const cell = (m,cm) => m===true ? `<td class="mark met">Met${note(cm)}</td>` : m===false ? `<td class="mark not">Not met${note(cm)}</td>` : `<td class="mark">\u2014${note(cm)}</td>`;
        return `<tr><td>${esc(c.text)}</td>${cell(m1,cm1)}${hasRound2?cell(m2,cm2):''}</tr>`;
      }).join('')}
    </table>`;
  }

  window.hubAssignmentRecordHTML = function(a, sub){
    if (!a || !sub || sub.stage === 'draft') return '';
    var fb = sub.feedback || {};
    var isPass = /Pass/.test(fb.outcome || '');
    var marks = sub.criteriaMarks || { sub1: [], sub2: [] };
    var comments = sub.criteriaComments || { sub1: [], sub2: [] };
    var html = '<div class="header"><p class="eyebrow">Cambridge CELTA \u00b7 written assignment record</p>'
      + '<h1>' + esc(a.title) + '</h1>'
      + (fb.outcome ? '<div class="outcome-badge ' + (isPass ? 'pass' : 'fail') + '">' + esc(fb.outcome) + '</div>' : '')
      + '</div>'
      + '<div class="section"><h2>First submission</h2>' + submissionHTML(a, sub.sub1, (sub.flags || {}).sub1) + '</div>';
    if (sub.sub2) html += '<div class="section"><h2>Resubmission</h2>' + submissionHTML(a, sub.sub2, (sub.flags || {}).sub2) + '</div>';
    /* PASSAGES FOUND ELSEWHERE (Ramy, 25 Oct 2026): what the tutor attached from the own-work check
       goes back with the assignment, for the trainee and the assessor alike. Each is marked in the
       text above and listed here with where it was found: a course and a center, or a web page,
       never a person. The warning letter stays the letter. */
    var FL = sub.flags || {}, fl = function (r) { return (FL[r] || []).filter(Boolean); };
    if (fl('sub1').length || fl('sub2').length) {
      var where = function (f) {
        var code = String(f.code || '').toUpperCase();
        if (f.kind === 'web') return 'Found on the web: <a href="' + esc(f.link || '') + '" target="_blank" rel="noopener">' + esc(f.title || f.link || '') + '</a>';
        if (f.kind === 'paraphrase') return 'Says the same, in other words, as a passage in ' + esc(f.course || 'another course') + (f.centre ? ' (' + esc(f.centre) + ')' : '') + (code ? ', ' + esc(code) : '') + (f.pair ? ': <em>\u201C' + esc(f.pair) + '\u201D</em>' : '') + (f.note ? ' \u2014 ' + esc(f.note) : '');
        return 'Also in ' + (code ? esc(code) + ' ' : '') + 'on ' + esc(f.course || 'another course') + (f.centre ? ' (' + esc(f.centre) + ')' : '') + (f.round === 'sub2' ? ', the resubmission' : '') + (f.pct ? ' \u00b7 ' + f.pct + '% of this text shared' : '');
      };
      var whenF = function (iso) { if (!iso) return ''; var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };
      html += '<div class="section flags"><h2>Passages found elsewhere</h2><p class="readonly" style="white-space:normal;">Marked in the text above. Attached by the tutors from the own-work check; the center\u2019s plagiarism policy in the candidate agreement says what follows.</p>' + ['sub1', 'sub2'].map(function (r) {
        var l = fl(r); if (!l.length) return '';
        return (sub.sub2 ? '<div class="roundlabel">' + (r === 'sub1' ? 'In the first submission' : 'In the resubmission') + '</div>' : '') +
          l.map(function (f) { return '<div class="comment"><em>\u201C' + esc(f.quote) + '\u201D</em><br>' + where(f) + ((f.by || f.at) ? ' <span style="color:#777;">(' + esc([f.by, whenF(f.at)].filter(Boolean).join(', ')) + ')</span>' : '') + '</div>'; }).join('');
      }).join('') + '</div>';
    }
    html += '<div class="section"><h2>Assessment criteria</h2>'
      + criteriaTable(a, marks.sub1 || [], marks.sub2 || [], comments.sub1 || [], comments.sub2 || [], !!sub.sub2) + '</div>';
    /* The tutors' comments on the text itself (17 Oct 2026): what each one
       was about, in the trainee's words, then the comment. Empty ones never
       reach the record. */
    var mg = sub.margin || {};
    var mList = function (r) { return (mg[r] || []).filter(function (c) { return c && (c.text || (c.tick && c.quote)); }); };
    if (mList('sub1').length || mList('sub2').length) {
      html += '<div class="section"><h2>Comments on the text</h2>' + ['sub1', 'sub2'].map(function (r) {
        var l = mList(r); if (!l.length) return '';
        return (sub.sub2 ? '<div class="roundlabel">' + (r === 'sub1' ? 'On the first submission' : 'On the resubmission') + '</div>' : '') +
          l.map(function (c) { if (c.tick) return '<div class="comment">\u2713' + ((c.n || 1) > 1 ? ' \u00d7' + c.n : '') + ' <em>\u201C' + esc(c.quote) + '\u201D</em>' + (c.by ? ' <span style="color:#777;">(' + esc(c.by) + ')</span>' : '') + '</div>'; return '<div class="comment">' + (c.crit != null && c.crit !== '' ? '<span style="font-size:11px; letter-spacing:.06em; text-transform:uppercase; color:#777;">Criterion ' + (+c.crit + 1) + '</span><br>' : '') + (c.quote ? '<em>\u201C' + esc(c.quote) + '\u201D</em><br>' : '') + nl2br(c.text) + (c.by ? ' <span style="color:#777;">(' + esc(c.by) + (c.role === 'second' ? ', second marker' : '') + ')</span>' : '') + '</div>'; }).join('');
      }).join('') + '</div>';
    }
    /* THE SECOND MARKER'S COMMENT (24 Nov 2026): written for the trainee, printed under the general comments with the
       second marker's name, and only once signed. A draft never reaches the record. */
    var SEC = sub.second || {}, signedR = function (r) { var x = SEC[r]; return x && typeof x === 'object' && (x.signed === true || x.done === true) ? x : null; };
    var secC = ['sub1', 'sub2'].map(function (r) { var x = signedR(r); return x && x.signed === true && String(x.comment || '').trim() ? { r: r, x: x } : null; }).filter(Boolean);
    html += '<div class="section"><h2>Tutor\u2019s general comments</h2>'
      + (fb.generalComment1 ? '<div class="roundlabel">On the first submission</div><div class="comment">' + nl2br(fb.generalComment1) + '</div>' : '')
      + (fb.generalComment2 ? '<div class="roundlabel">On the resubmission</div><div class="comment">' + nl2br(fb.generalComment2) + '</div>' : '')
      + secC.map(function (c) { return '<div class="roundlabel">Second marker\u2019s comment' + (secC.length > 1 || sub.sub2 ? (c.r === 'sub1' ? ', on the first submission' : ', on the resubmission') : '') + '</div><div class="comment">' + nl2br(String(c.x.comment).trim()) + (c.x.by ? ' (' + esc(c.x.by) + ', second marker)' : '') + '</div>'; }).join('')
      + ((!fb.generalComment1 && !fb.generalComment2 && !secC.length) ? '<p class="readonly">No general comment \u2014 feedback is per-criterion above.</p>' : '')
      + '</div>';
    /* Handbook 9.2.3: the record carries who marked it, and whether it was
       double-marked (found missing on the 20 Sep 2026 tutor walk). */
    var mk = sub.markers || {};
    var when = function(iso){ if (!iso) return ''; var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day:'numeric', month:'long', year:'numeric' }); };
    html += '<div class="section"><h2>Marking record</h2><p class="readonly">First marker: <strong>' + esc(mk.first || '\u2014') + '</strong>'
      + (sub.marked1At ? ' \u00b7 ' + esc(when(sub.marked1At)) : '')
      + (sub.marked2At ? ' \u00b7 resubmission marked ' + esc(when(sub.marked2At)) : '')
      + '<br>Second marker: <strong>' + esc(mk.second || '\u2014') + '</strong> \u00b7 ' + (mk.doubleMarked ? 'double-marked' : 'not double-marked')
      + '</p>' + (function () {
        /* Double marking is not blind: the second marker saw the first's marks
           and agreed or disagreed with each (17 Oct 2026). */
        var sec = sub.second || {}, out = '';
        var whenT = function (iso) { if (!iso) return ''; var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };
        ['sub1', 'sub2'].forEach(function (r) {
          /* only a signed record is printed (24 Nov 2026): a comment still being written is not a signature */
          var x = sec[r]; if (!x || !x.crit || !(x.signed === true || x.done === true)) return;
          if (x.signed === true && !Object.keys(x.crit).length) {
            /* a mark changed after the signature (24 Nov 2026): the signature stands, and the record says so in one line */
            var nm = function (l) { return JSON.stringify((l || []).map(function (v) { return v === true ? 1 : v === false ? 0 : null; })); };
            var moved = Array.isArray(x.marks) && nm(x.marks) !== nm((sub.criteriaMarks || {})[r]);
            out += '<p class="readonly">' + (sec.sub1 && sec.sub2 ? (r === 'sub1' ? 'First submission: ' : 'Resubmission: ') : '') + esc(x.by || 'The second marker') + ' agreed and signed as 2nd marker' + (x.at ? ' \u00b7 ' + esc(whenT(x.at)) : '') + '.'
              + (moved ? '<br>A mark changed after ' + esc(x.by || 'the second marker') + ' signed.' : '') + '</p>';
            return;
          }
          var n = (a.criteria || []).length, keys = Object.keys(x.crit).filter(function (i) { return typeof x.crit[i].agree === 'boolean'; });
          var dis = keys.filter(function (i) { return x.crit[i].agree === false; });
          out += '<p class="readonly">' + (sec.sub1 && sec.sub2 ? (r === 'sub1' ? 'First submission: ' : 'Resubmission: ') : '') + esc(x.by || 'The second marker') + ' agreed with ' + (keys.length - dis.length) + ' of ' + n + ' marks' + (dis.length ? '; disagreed on criterion ' + dis.map(function (i) { return +i + 1; }).join(' and ') : '') + '.' +
            dis.map(function (i) { return x.crit[i].note ? '<br>' + (+i + 1) + ': ' + esc(x.crit[i].note) : ''; }).join('') + '</p>';
        });
        return out;
      })() + '</div>';
    return html;
  };
})();

/* The offline shell (sw.js): one registration here, since every screen loads
   this file. Same-origin pages and assets are kept in the browser once
   visited -- and the whole shell on first visit -- so a page can be opened
   with no connection. Online, nothing changes: network first. */
try { if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js'); } catch (e) {}

/* Tables that stack on a phone.
 *
 * The plan, the language analysis and the marked assignment are stored as
 * HTML, generated for A4, with no classes on anything -- so at 390px a four
 * column procedure table is far wider than the screen and has to be shoved
 * about sideways to be read (Ramy, 24 Sep 2026: "stack the plan table on a
 * phone").
 *
 * Rather than change the generator, which would only help records written
 * from today, each table is labeled as it is rendered: the first row is the
 * header, so its cells name the columns, and every cell below carries its
 * column's name in data-l. hub-house.css turns that into a stacked row at
 * narrow widths and ignores it everywhere else, so A4 and print are untouched.
 *
 * A cell spanning columns (the procedure table's Total) has no single column
 * to be named by, and says so instead. */
window.hubStackTables = function(root){
  var scope = root || document;
  [].forEach.call(scope.querySelectorAll('table'), function(t){
    if (t.getAttribute('data-stacked')) return;
    var rows = t.rows;
    /* THE DETAILS BAND (8 Dec 2026): the one-row strip across the top of a stored plan or feedback (Name, TP,
       Level, Date, Length), each cell a small capital label over its value. Five cells side by side are wider than
       a phone, and the last of them ran off the right edge of the plan in the assessor pack (Ramy, 8 Dec 2026:
       "yes, fix the table"). It is marked here and hub-house.css wraps it into two columns under 640px; A4,
       print and laptops keep the strip. It has no header row, so it is never stacked. */
    if (rows && rows.length === 1 && rows[0].cells.length > 1 && [].every.call(rows[0].cells, function(c){
      var k = c.children; return k.length === 2 && k[0].tagName === 'DIV' && /^[A-Z][A-Z .]*$/.test((k[0].textContent || '').trim());
    })) { t.setAttribute('data-stacked', '1'); t.classList.add('hub-band'); return; }
    if (!rows || rows.length < 2) return;
    var labels = [].map.call(rows[0].cells, function(c){
      return ((c.textContent || '').trim().split('\n')[0] || '').trim();
    });
    /* A row of <th> IS a header, however few rows follow it -- which is how
       the assessor pack's two tables say so, and they can have one trainee
       on them. Everything else has to earn it by having rows to spare, because
       the stored documents mark their header row with a background color on
       plain <td>s and a label/value grid's first row is data. */
    var headRow = [].every.call(rows[0].cells, function(c){ return c.tagName === 'TH'; });
    if (!headRow && rows.length < 3) return;
    /* Only a table that is genuinely too wide, and genuinely has a header row.
       Three columns or more, three rows or more: that is the procedure table
       and the criteria table, and it leaves alone the label/value grids -- the
       feedback points, the analysis sheets, the meta band -- whose first row
       is DATA, not headings. Stacking those put "Strengths in planning" over
       every row beneath it (caught on a phone, 24 Sep 2026). */
    /* Three columns or more, and enough of them named to be worth labeling --
       a trailing empty heading (the pack's actions column) is allowed. */
    if (labels.length < 3 || labels.filter(Boolean).length < 3) return;
    for (var i = 1; i < rows.length; i++){
      /* Count COLUMNS, not cells: the procedure table's Total row spans three,
         so the number after it is the fourth column and was being labeled
         with the second one's name. */
      var col = 0;
      [].forEach.call(rows[i].cells, function(c){
        if (c.colSpan > 1) { c.setAttribute('data-full', '1'); col += c.colSpan; return; }
        if (labels[col]) c.setAttribute('data-l', labels[col]);
        col += 1;
      });
    }
    t.setAttribute('data-stacked', '1');
    t.classList.add('hub-stack');
  });
};

/* ---- assignment sections: two shapes a real center's assignments need ----
 *
 * Both came out of copying IH Istanbul's C/17 assignments into Lite word for
 * word (25 Sep 2026). Neither could be expressed before, and both are general:
 * they are not about that center.
 *
 * 1. A picker with more than two groups, each with its own count, and a group
 *    the trainee does not choose. C/17's Language Related Tasks analyses
 *    FOUR items -- one grammar structure chosen from three, one functional
 *    exponent that is fixed for everyone, and two vocabulary items chosen from
 *    three. The picker was hard-wired to exactly two categories sharing one
 *    pickCount, so that assignment could not be written down.
 *
 * 2. Reference material the trainee reads and does not write in: the letter
 *    the items come from, the three texts, the class profile, the submission
 *    rules. A text section always rendered a textarea, with one exception
 *    keyed on the LABEL being "Before you start" -- so the only read-only block
 *    an assignment could have was one called that, and only one of it.
 */

/* Every group in a picker, old shape or new, as one array.
 * Old: catA + catB + pickCount (both groups share the count).
 * New: cats: [{ key, label, options, pick, fixed }] -- any number of groups,
 * each with its own count. `fixed` means the group is not chosen: its options
 * are simply part of the assignment, shown and always included. */
window.hubPickerCats = function(s){
  if (s && Array.isArray(s.cats) && s.cats.length) {
    return s.cats.map(function(c, i){
      return { key: c.key || String.fromCharCode(65 + i), label: c.label || '',
               options: c.options || [], pick: c.fixed ? (c.options || []).length : (c.pick == null ? 1 : c.pick),
               fixed: !!c.fixed };
    });
  }
  var n = s && s.pickCount == null ? 1 : s.pickCount;
  return ['A','B'].filter(function(k){ return s && s['cat'+k]; }).map(function(k){
    return { key: k, label: s['cat'+k].label || '', options: s['cat'+k].options || [], pick: n, fixed: false };
  });
};

/* What a trainee ends up with from a picker, in the groups' own order.
 * A fixed group contributes its options whether or not anything was clicked,
 * which is what makes "everyone analyses this one" expressible. */
window.hubPickedItems = function(s, picked){
  picked = picked || {};
  var out = [];
  window.hubPickerCats(s).forEach(function(c){
    if (c.fixed) { c.options.forEach(function(o){ if (out.indexOf(o) < 0) out.push(o); }); return; }
    (picked[c.key] || []).forEach(function(o){ if (out.indexOf(o) < 0) out.push(o); });
  });
  return out;
};

/* ---- A FINISHED DOCUMENT GOES TO THE CENTER'S FOLDER (21 Nov 2026). Ramy: "when assignments done and passed, they also
   migrate". The page that finishes a document hands it to the store, which files it as a PDF in that trainee's folder
   (store op fileDoc). A tutor's link only. It never gets in the way: no folder on the course, a demo, or a failure
   answers quietly, and the promise never rejects. give: { token, name, html } or { token, name, pdf: Uint8Array }. */
window.hubFileDoc = function(give){
  try {
    /* a tutor files a trainee's documents; a trainee files one thing by themselves, their own observation sheet (give.own) */
    var mayFile = window.HubStore && ((HubStore.isTutor && HubStore.isTutor()) || (give && give.own && HubStore.isTrainee && HubStore.isTrainee() && !(HubStore.isTemplate && HubStore.isTemplate())));
    if (!give || !give.token || !give.name || !mayFile) return Promise.resolve({ filed: false });
    var body = { op: 'fileDoc', token: give.token, name: give.name };
    if (give.pdf) { var b = '', u = give.pdf; for (var i = 0; i < u.length; i += 0x8000) b += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); body.pdf = btoa(b); }
    else body.html = String(give.html || '');
    return HubStore.call(body, 120000).then(function(r){ return r || { filed: false }; }).catch(function(){ return { filed: false }; });
  } catch (e) { return Promise.resolve({ filed: false }); }
};

/* ---- A SELF-EVALUATION AS ROWS (21 Nov 2026). The self-evaluation has two shapes. The first (to 21 Nov 2026) is five
   boxes: well, not, learn, diff, next. The second (Ramy, 21 Nov 2026: "should be a bit meatier", from the mock-up he chose)
   is v:2: aim ('yes' | 'partly' | 'no'), learn (how they know), strengths [{s, where}], work [{what, why, instead}], next.
   Every page that SHOWS one (the trainee's own print, the tutor's feedback form, the brief for Ask Connect) asks here, so
   one written in the first shape keeps showing exactly as it was written and the two cannot drift.
   Returns [[label, text], ...]; text is plain lines, a list as "• " lines. short: the tutor's narrow first column. */
/* WHEN A PLAN OR SELF-EVALUATION WAS TURNED IN (24 Nov 2026; Ramy). The first turn-in time is kept (firstTurnedInAt,
   store v304) and a later one is said beside it: "Turned in 24 Nov 13:42, turned in again 18:38". A record from before
   has only turnedInAt, which is then the first. first and again are the words: "Turned in" and "turned in again" unless
   given. Plain text; '' times are left out. */
window.hubTurnedInWhen = function(rec, first, again){
  first = first || 'Turned in'; again = again || 'turned in again';
  try {
    var at = function(v){ var d = new Date(+v || v); return v && !isNaN(d) ? d : null; };
    var a = at(rec && (rec.firstTurnedInAt || rec.turnedInAt)), b = at(rec && rec.turnedInAt);
    if (!a) return first;
    var day = function(d){ return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
    var out = first + ' ' + day(a) + ' ' + window.hubTimeOf(a);
    if (b && b.getTime() > a.getTime()) out += ', ' + again + ' ' + (day(b) === day(a) ? '' : day(b) + ' ') + window.hubTimeOf(b);
    return out;
  } catch (e) { return first; }
};
/* A self-evaluation filed after its feedback went back (rec.lateSelf, see hubMoveOn): the part to show under the returned
   document, in the document's own plain style. '' when the record has none. */
window.hubLateSelfHTML = function(rec){
  try {
    var ls = rec && rec.lateSelf; if (!ls || !ls.self || !window.hubSelfRows) return '';
    var e = function(v){ return String(v == null ? '' : v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); };
    var rows = hubSelfRows(ls.self, false).filter(function(r){ return String(r[1] || '').trim(); });
    if (!rows.length) return '';
    var when = ''; try { var d = new Date(+ls.turnedInAt || ls.turnedInAt); if (!isNaN(d)) when = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }); } catch (x) {}
    return '<div class="late-self" style="margin-top:22px;"><h2 style="font-family:\'Newsreader\',Georgia,serif;font-size:1.15rem;margin:0 0 4px;">Self-evaluation</h2>'
      + '<p style="font-size:0.84rem;color:#6b6963;margin:0 0 10px;">Turned in' + (when ? ' on ' + e(when) : '') + ', after this feedback was returned.</p>'
      + '<table style="width:100%;border-collapse:collapse;">' + rows.map(function(r){ return '<tr><td style="width:30%;vertical-align:top;padding:7px 10px;border:1px solid #ddd;font-weight:700;">' + e(r[0]) + '</td><td style="vertical-align:top;padding:7px 10px;border:1px solid #ddd;">' + e(r[1]).replace(/\n/g, '<br>') + '</td></tr>'; }).join('') + '</table></div>';
  } catch (err) { return ''; }
};
/* A TUTOR'S COMMENT ON A SELF-EVALUATION, WRITTEN AT ANY TIME (Ramy, 23 Nov 2026: "you should still be able to comment on
   the self-eval even, like, after the fact"). Kept on the TP's record as selfNote { text, by, at } and drawn under the
   self-evaluation for the trainee, the tutors and the assessor. '' when there is none. */
window.hubSelfNoteHTML = function(rec){
  try {
    var n = rec && rec.selfNote; if (!n || !String(n.text || '').trim()) return '';
    var e = function(v){ return String(v == null ? '' : v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); };
    var when = ''; try { var d = new Date(n.at); if (!isNaN(d)) when = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }); } catch (x) {}
    return '<div class="self-note" style="margin-top:18px;padding:14px 16px;border:1px solid #ddd;border-left:4px solid #1f6f6b;border-radius:8px;">'
      + '<p style="margin:0 0 6px;font-weight:700;">Tutor\u2019s comment on the self-evaluation</p>'
      + '<p style="margin:0;white-space:pre-wrap;">' + e(n.text) + '</p>'
      + ((n.by || when) ? '<p style="margin:8px 0 0;font-size:0.82rem;color:#6b6963;">' + e([n.by, when].filter(Boolean).join(', ')) + '</p>' : '') + '</div>';
  } catch (err) { return ''; }
};
window.hubSelfRows = function(s, short){
  s = s || {};
  var t = function(v){ return String(v == null ? '' : v).trim(); };
  /* this TP's focus, first, on a sheet that has one (s.st: the sheet by stage, 21 Nov 2026) */
  var focusRow = s.st && (s.focusName || t(s.focus)) ? [[(short ? 'Focus: ' : 'This TP\u2019s focus: ') + (s.focusName || ''), s.focus || '']] : [];
  if (s.v === 2) {
    var AIM = { yes: 'Yes', partly: 'Partly', no: 'No' };
    var one = function(v){ return t(v).replace(/^•\s*/, '').replace(/\s*\n\s*(•\s*)?/g, ' '); };   /* one item, one line */
    var st = (s.strengths || []).filter(function(x){ return x && (t(x.s) || t(x.where)); })
      .map(function(x){ return '• ' + one(x.s) + (one(x.where) ? (one(x.s) ? ': ' : '') + one(x.where) : ''); }).join('\n');
    var wk = (s.work || []).filter(function(x){ return x && (t(x.what) || t(x.why) || t(x.instead)); })
      .map(function(x){ var end = function(v){ return /[.!?]$/.test(v) ? v : v + '.'; };
        return '• ' + [one(x.what) && end(one(x.what)), one(x.why) && end('Why: ' + one(x.why)), one(x.instead) && end('Instead: ' + one(x.instead))].filter(Boolean).join(' '); }).join('\n');
    /* THE STAGE SHEETS (21 Nov 2026): s.st 3 (TP5-6) adds one learner and one error, s.st 4 (TP7-8) adds the trainee's
       choices and what they changed, and neither has Strengths; on TP8 the last box is about after the course. */
    var parts = function(pairs){ return pairs.filter(function(p){ return one(p[1]); }).map(function(p){ return '• ' + p[0] + ': ' + one(p[1]); }).join('\n'); };
    var rows = focusRow.concat([
      [short ? 'Main aim achieved?' : 'Did you achieve your main aim?', AIM[s.aim] || ''],
      [short ? 'How they know' : 'How do you know?', s.learn || '']]);
    if (s.st === 3) { var er = s.err || {};
      rows.push(['One learner', s.learner || '']);
      rows.push(['One error I heard', parts([['The learner said', er.said], ['What I did', er.did], ['What else I could have done', er.could]])]); }
    if (s.st === 4) { var ch = s.choices || {};
      rows.push([short ? 'Their choices' : 'My choices', parts([['What I chose or adapted', ch.what], ['Why', ch.why], ['Did it work', ch.worked]])]);
      rows.push([short ? 'Changed during the lesson' : 'What I changed during the lesson', s.changed || '']); }
    if (!(s.st >= 3)) rows.push(['Strengths', st]);
    rows.push(['To work on', wk]);
    rows.push(s.st === 4 && +s.tp === 8 ? [short ? 'After the course' : 'After the course: what I will keep working on', s.next || '']
      : [short ? 'Wants to work on next' : 'What I want to work on in the next TP', s.next || '']);
    return rows;
  }
  return focusRow.concat(short
    ? [['Went to plan', s.well], ["Didn't go as planned", s.not], ['Evidence of learning', s.learn], ['Would do differently', s.diff], ['Wants to work on next', s.next]]
    : [['What went to plan?', s.well], ["What didn't go as planned, and why?", s.not], ['Evidence that the learners had learned', s.learn], ['What I would do differently', s.diff], ['What I want to work on in the next TP', s.next]]);
};

/* Reference material, not a question. True for a section the trainee reads
 * and does not write in. The "Before you start" label keeps working so that
 * every assignment written before this stays as it was. */
window.hubIsReference = function(s){
  return !!(s && (s.readonly === true || /before you start/i.test(s.label || '')));
};

/* ---- the course's clock -------------------------------------------------
 * Ramy, 29 Sep 2026: "how does Lite deal with different time zones? Trainees
 * and trainers in different time zones, with deadlines and timings."
 *
 * Lite answers that in three different ways, on purpose, because the three
 * things are not alike:
 *   a DEADLINE is an INSTANT — stored with its offset, rendered in each
 *     reader's own clock (hub-due.js). Nobody sets a zone, nobody sets it
 *     wrong;
 *   a course DATE is a DAY — the 5th of October is the 5th everywhere, so it
 *     is stored bare and never read as a moment;
 *   a TIMETABLE TIME is a WALL CLOCK in the course's own zone. "Input at
 *     10:00" means ten in the morning where the course is, on every day of
 *     the course, through a daylight-saving change. It is not an instant,
 *     because it does not move when the clocks do.
 *
 * So a timetable time needs the course's zone to mean anything to somebody
 * reading it from elsewhere — which an online course with join links on the
 * timetable is, by definition. That is what this is for.
 */
(function(){
  /* What a zone's offset is at a given instant, in ms. Intl knows the rules,
     including daylight saving, so nothing here has a table of its own. */
  function offsetAt(t, tz){
    try {
      var dtf = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour12:false,
        year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit' });
      var p = {}; dtf.formatToParts(new Date(t)).forEach(function(x){ p[x.type] = x.value; });
      var asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, (+p.hour) % 24, +p.minute, +p.second);
      return asUTC - t;
    } catch (e) { return 0; }
  }
  /* A wall-clock time in a zone, as an instant. Guess, then correct: the
     first guess can land on the wrong side of a daylight-saving change, so
     the offset is taken again at the corrected instant. */
  window.hubZonedInstant = function(dateISO, hhmm, tz){
    var d = String(dateISO || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    var t = String(hhmm || '').match(/^(\d{1,2}):(\d{2})/);
    if (!d || !t || !tz) return null;
    var guess = Date.UTC(+d[1], +d[2] - 1, +d[3], +t[1], +t[2]);
    var inst = guess - offsetAt(guess, tz);
    return guess - offsetAt(inst, tz);
  };
  /* The reader's own zone, as the browser reports it. */
  window.hubReaderZone = function(){
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; }
  };
  /* The short name a zone goes by on screen: "Istanbul", not
     "Europe/Istanbul", because the second half is the only part anyone says. */
  window.hubZoneName = function(tz){
    return String(tz || '').split('/').pop().replace(/_/g, ' ');
  };
  /* What a timetable time reads as for THIS reader. Returns the course's own
     label always, and a local one only when the reader is somewhere that
     makes it a different time — a face-to-face center never sees two clocks. */
  /* THE DEMO CLOCK (30 Sep 2026). Ramy: "a demo for a course that has no end
     date so it would last... one showing the beginning of the course and one
     towards the end before the assessor visit." A course pinned to a day
     (settings.demoToday, YYYY-MM-DD) reads THAT day as today on every screen
     that decides anything by the date -- the timetable's marks, the
     register's past/future blocks, the volunteer's next class, hub-due's
     deadline states -- so a demo planted on day 6 is still on day 6 next
     spring. The time of day stays real, so "your class is at 13:30" still
     turns into "today" and "in an hour" naturally. Stamps on records (turned
     in at, signed at) are never touched: they are history, and the seed
     writes them consistent with the pinned day. Never set on a real course. */
  window.hubDemoToday = function(){
    try { var cs = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}; var d = String(cs.demoToday || ''); return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : ''; }
    catch (e) { return ''; }
  };
  /* A DATE, AS THE DAY IT NAMES (10 Oct 2026). A course's start and end and a
     TP's date are stored as bare dates, "2026-03-02", and new Date() reads a
     bare date as midnight in London: anywhere west of London that is still
     the evening before, so a course starting 2 March read "1 March" on the
     course record, the dashboard and the CELTA 5. A bare date is read here as
     that day wherever the reader is; anything with a time is left as it is. */
  window.hubDateOf = function(s){
    var m = String(s == null ? '' : s).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(s);
  };
  /* THE COURSE'S DAY (27 Oct 2026): a demo's pinned day, or a PRESENTATION course's day (settings.presentToday),
     which moves the same clock but saves for real. Only the demo is read-only; hubDemoToday stays the demo's alone,
     so a presentation course prints, downloads and saves like any course. */
  window.hubCourseDay = function(){
    var d = window.hubDemoToday(); if (d) return d;
    try { var cs = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}; var p = String(cs.presentToday || ''); return /^\d{4}-\d{2}-\d{2}$/.test(p) ? p : ''; }
    catch (e) { return ''; }
  };
  window.hubToday = function(){
    var d = window.hubCourseDay(); if (d) return d;
    var n = new Date(); return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
  };
  window.hubNow = function(){
    var d = window.hubCourseDay(); if (!d) return Date.now();
    var n = new Date(), p = d.split('-');
    return new Date(+p[0], +p[1] - 1, +p[2], n.getHours(), n.getMinutes(), n.getSeconds()).getTime();
  };
  /* AN OPENING TIME (Ramy, 5 Dec 2026: the last page "when the second TP8 is done on Thursday"; Life after CELTA "on Tuesday
     at 5"). A setting written "YYYY-MM-DDTHH:MM" is that time on the course's own clock (settings.timeZone). hubOpenTime
     gives the moment, hubOpenPassed whether it has come; the demo clock moves it as it moves the day. */
  window.hubOpenTime = function(v, cs){
    var m = String(v || '').match(/^(\d{4}-\d{2}-\d{2})[T ](\d{1,2}:\d{2})/); if (!m) return null;
    var i = (cs && cs.timeZone) ? window.hubZonedInstant(m[1], m[2], cs.timeZone) : null;
    if (i == null) i = new Date(m[1] + 'T' + (m[2].length === 4 ? '0' + m[2] : m[2]) + ':00').getTime();
    return isNaN(i) ? null : i;
  };
  window.hubOpenPassed = function(v, cs){ var t = window.hubOpenTime(v, cs); return t != null && window.hubNow() >= t; };
  window.hubTimeFor = function(dateISO, hhmm, courseZone){
    var out = { course: String(hhmm || ''), local: '', differs: false, zone: courseZone || '' };
    var reader = window.hubReaderZone();
    if (!courseZone || !reader || courseZone === reader) return out;
    var inst = window.hubZonedInstant(dateISO, hhmm, courseZone);
    if (inst == null) return out;
    /* `local` is HH:MM on the 24-hour clock, like `course`, so the two
       compare and a page formats both the same way (hubClock). It was handed
       back already formatted ("4:30 PM"), and the volunteer's page formatted
       it again: hubClock read the "4:30" and printed "4:30 AM" for a class at
       half past four in the afternoon (10 Oct 2026). */
    var local;
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: reader }).formatToParts(new Date(inst));
      var hh = (parts.find(function(x){ return x.type === 'hour'; }) || {}).value, mi = (parts.find(function(x){ return x.type === 'minute'; }) || {}).value;
      if (!hh || !mi) return out;
      local = hh + ':' + mi;
      /* the reader's own date, when their clock has crossed midnight from the course's (30 Oct 2026) */
      var dp = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: reader }).format(new Date(inst));
      if (dp && dp !== String(dateISO).slice(0, 10)) { out.localDate = dp; out.dayShift = dp > String(dateISO).slice(0, 10) ? 1 : -1; }
    } catch (e) { return out; }
    var pad = function(x){ var m = String(x).match(/^(\d{1,2}):(\d{2})/); return m ? (m[1].length < 2 ? '0' : '') + m[1] + ':' + m[2] : String(x); };
    out.local = local;
    out.differs = local !== pad(out.course);
    return out;
  };
})();


/* ---- THE DATE PICKER (8 Oct 2026) ------------------------------------------
   The browser's own calendar cannot be styled and looks like a spreadsheet
   dropped on the page (Ramy: "can we make it prettier somehow"). flatpickr,
   vendored under assets/ so the shell caches it and nothing is fetched from
   anyone else's server, is put on every date and date-time box, dressed in
   the house colors (hub-house.css, .flatpickr-*). The box's own value stays
   exactly what the page reads -- YYYY-MM-DD, or YYYY-MM-DDTHH:MM -- and the
   picker shows a readable copy beside it. On a phone the native picker is
   kept: it is the better one there. If the script does not load, nothing
   changes: the native box is still a native box. */
(function(){
  if (typeof document === 'undefined' || !document.currentScript) return;
  var src = document.currentScript.getAttribute('src') || '';
  var stamp = (src.match(/\?v=([0-9]+)/) || [])[1];
  var q = stamp ? '?v=' + stamp : '';
  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'assets/flatpickr.min.css' + q;
  document.head.appendChild(css);
  var js = document.createElement('script'); js.src = 'assets/flatpickr.min.js' + q; js.defer = true;
  js.onload = function(){ start(); };
  document.head.appendChild(js);

  var seen = [];
  /* On a phone or tablet flatpickr keeps the native picker by adding a box of
     its own (.flatpickr-mobile) -- itself a date box. Dressing that one adds
     another, and the observer below dresses that: on every iPhone, iPad and
     Android the page locked up the moment it showed a date (10 Oct 2026, the
     tablet check, lesson plan). Its own boxes are never dressed. */
  function wanted(el){ return el && el.tagName === 'INPUT' && (el.type === 'date' || el.type === 'datetime-local' || el.type === 'time') && !el._fp && !el.disabled && !el.classList.contains('flatpickr-mobile'); }
  function dress(el){
    if (!window.flatpickr || !wanted(el)) return;
    var withTime = el.type === 'datetime-local', onlyTime = el.type === 'time';
    var fmt = onlyTime ? 'H:i' : withTime ? 'Y-m-d\\TH:i' : 'Y-m-d';
    var fp = window.flatpickr(el, {
      dateFormat: fmt, enableTime: withTime || onlyTime, noCalendar: onlyTime, time_24hr: false, minuteIncrement: 5,
      altInput: true, altFormat: onlyTime ? 'h:i K' : withTime ? 'D j M Y, h:i K' : 'D j M Y', allowInput: false,
      locale: { firstDayOfWeek: 1 }, disableMobile: false, monthSelectorType: 'static',
      onChange: function(){ try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} },
      onOpen: function(){ sync(el); }
    });
    el._fp = fp; el._fpLast = el.value;
    if (fp.altInput) { fp.altInput.placeholder = el.getAttribute('placeholder') || (onlyTime ? 'Time' : withTime ? 'Pick a day and time' : 'Pick a day'); /* the box people see is the picker's own, and the page's <label for> points at the hidden one: a screen reader heard
       "Pick a day" and not "Starts" (accessibility pass, 12 Nov 2026). The label's words go on the visible box. */
    var lab = ''; try { var lb = el.id && document.querySelector('label[for="' + el.id + '"]'); lab = lb ? (lb.textContent || '').replace(/\s+/g, ' ').trim() : ''; } catch (e) {}
    fp.altInput.setAttribute('aria-label', el.getAttribute('aria-label') || lab || el.title || ''); }
    seen.push(el);
  }
  /* A page that sets a box's value from script (every settings load does)
     leaves the readable copy stale; so a value that changed under the picker
     is read back in, on open and once a second. */
  function sync(el){ var fp = el._fp; if (!fp) return; if (el.value !== el._fpLast) { el._fpLast = el.value; if (el.value) fp.setDate(el.value, false, fp.config.dateFormat); else fp.clear(false); } }
  function sweep(root){ (root || document).querySelectorAll('input[type=date], input[type=datetime-local], input[type=time]').forEach(dress); }
  function start(){
    sweep(document);
    try { new MutationObserver(function(){ sweep(document); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    setInterval(function(){ seen.forEach(sync); }, 1000);
  }
})();

/* THE BRAND, ALWAYS THERE (Ramy, 8 Oct 2026: "we're going to use this logo
   everywhere where it says Connect Lite and next to my credit... this is a
   branding, so it's always going to be there"). A screen that does not
   already carry the mark and the credit gets them as one quiet line at its
   foot: the tile, Connect LITE, designed and built by Ramy. A screen with its
   own credit (the landings, the cards, the console) keeps its own; a page can
   opt out with data-brand="off" on <body>. Never on paper -- the printed
   documents are Cambridge's and the trainee's, not ours. */
/* THE CREDIT (the rule, Ramy 19 Oct 2026): the logo alone, then "designed and
   built by" in the quiet bronze, then Ramy in gold. Nothing between the logo
   and the credit -- the product's name lives on top, never in this line. */
window.hubMark = function(size){
  var s = size || 18;
  return '<span class="hub-lockup"><span class="hub-lockup-tile" style="width:' + s + 'px;height:' + s + 'px;border-radius:' + Math.round(s * 0.23) + 'px">'
    + '<svg viewBox="8 28 104 64" width="' + Math.round(s * 0.66) + '" height="' + Math.round(s * 0.4) + '" fill="none" aria-hidden="true">'
    + '<path d="M56.1 42.2 A 24 24 0 1 0 56.1 77.8" stroke="#a8803f" stroke-width="13" stroke-linecap="round"></path>'
    + '<path d="M96.1 42.2 A 24 24 0 1 0 96.1 77.8" stroke="#2b2218" stroke-width="13" stroke-linecap="round"></path></svg></span></span>';
};
/* The turning mark, for anything Lite is waiting on (21 Oct 2026). */
window.hubSpinner = function(size){
  var s = size || 18;
  return '<span class="hub-spin hub-lockup-tile" style="width:' + s + 'px;height:' + s + 'px;border-radius:' + Math.round(s * 0.23) + 'px;background:#f8f6f1;box-shadow:inset 0 0 0 1px oklch(85% 0.02 80)" aria-hidden="true">'
    + '<svg viewBox="8 28 104 64" width="' + Math.round(s * 0.66) + '" height="' + Math.round(s * 0.4) + '" fill="none">'
    + '<path d="M56.1 42.2 A 24 24 0 1 0 56.1 77.8" stroke="#a8803f" stroke-width="13" stroke-linecap="round"></path>'
    + '<path d="M96.1 42.2 A 24 24 0 1 0 96.1 77.8" stroke="#2b2218" stroke-width="13" stroke-linecap="round"></path></svg></span>';
};
window.hubCredit = function(size){ return window.hubMark(size || 16) + '<span class="hub-cred">designed and built by <b>Ramy</b></span>'; };
/* The day the pre-course things open: the last working day before the course (Friday for a Monday start).
   Ramy, 26 Oct 2026. One rule for the home and the answer key page. */
window.hubPreOpens = function(start){
  var m = String(start || '').match(/^(\d{4})-(\d{2})-(\d{2})/); if (!m) return '';
  var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  do { d.setUTCDate(d.getUTCDate() - 1); } while (d.getUTCDay() === 0 || d.getUTCDay() === 6);
  return d.toISOString().slice(0, 10);
};
window.hubLockup = function(size){
  var s = size || 18;
  return '<span class="hub-lockup"><span class="hub-lockup-tile" style="width:' + s + 'px;height:' + s + 'px;border-radius:' + Math.round(s * 0.23) + 'px">'
    + '<svg viewBox="8 28 104 64" width="' + Math.round(s * 0.66) + '" height="' + Math.round(s * 0.4) + '" fill="none" aria-hidden="true">'
    + '<path d="M56.1 42.2 A 24 24 0 1 0 56.1 77.8" stroke="#a8803f" stroke-width="13" stroke-linecap="round"></path>'
    + '<path d="M96.1 42.2 A 24 24 0 1 0 96.1 77.8" stroke="#2b2218" stroke-width="13" stroke-linecap="round"></path></svg></span>'
    + '<span class="hub-lockup-c">Connect</span><span class="hub-lockup-l">Lite</span></span>';
};
(function(){
  /* The wordmark's two faces, for the screens whose own font link never
     asked for them. */
  if (!document.querySelector('link[href*="Instrument+Serif"]') && !document.getElementById('hub-brand-fonts')) {
    var fl = document.createElement('link'); fl.id = 'hub-brand-fonts'; fl.rel = 'stylesheet';
    fl.href = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@1&family=Instrument+Sans:wght@500&display=swap';
    document.head.appendChild(fl);
  }
  if (!document.getElementById('hub-brand-css')) {
    var c = document.createElement('style'); c.id = 'hub-brand-css';
    c.textContent = ".hub-lockup{display:inline-flex; align-items:center; gap:7px; vertical-align:middle;}"
      + ".hub-lockup-tile{display:inline-flex; align-items:center; justify-content:center; flex:none; background:#f8f6f1; box-shadow:inset 0 0 0 1px oklch(85% 0.02 80);}"
      + ".hub-lockup-c{font-family:'Instrument Serif',Georgia,serif; font-style:italic; font-size:17px; line-height:.85; color:oklch(63% 0.096 72);}"
      + ".hub-lockup-l{font-family:'Instrument Sans','Karla',sans-serif; font-weight:500; font-size:8px; letter-spacing:.24em; text-transform:uppercase; color:inherit; margin-left:-3px;}"
      + ".hub-brand-foot{display:flex; align-items:center; justify-content:center; gap:10px; flex-wrap:wrap; margin:28px auto 22px; padding:0 16px;"
      +   " font-family:'Karla',sans-serif; font-size:11px; color:oklch(50% 0.09 62);}"
      + ".hub-brand-foot .hub-lockup{color:var(--ink, oklch(23.5% 0.017 65));}"
      + ".hub-brand-foot b{font-weight:700;}"
      /* the name is gold, the words are not: everywhere the credit appears */
      + ".hub-credit b, .hub-brand-foot b, .hub-cred b, .credit .by b, .fp-foot b, .foot .hub-credit b, .tpcredit .hub-cred b{color:oklch(63% 0.096 72) !important; font-weight:700; opacity:1;}"
      + ".hub-cred{white-space:nowrap;}"
      /* the words quiet grey, so the gold name stands apart (as in Connect: muted words, Ramy in gold) */
      + ".hub-credit, .hub-brand-foot, .hub-cred, .credit .by, .fp-foot > span:first-child, .foot .hub-credit{color:oklch(42% 0.02 68) !important;}"
      /* the mark turns while Lite is waiting on something (Ramy, 21 Oct 2026:
         "every time there is a checking your link... the logo to spin, so
         people understand it's not stuck. Also, it looks cool"). The same
         turn the home's mark makes, quicker. */
      + "@keyframes hub-spin{from{transform:rotateY(0deg);}to{transform:rotateY(360deg);}}"
      + ".hub-spin{display:inline-flex; align-items:center; justify-content:center; flex:none; perspective:300px; vertical-align:middle;}"
      + ".hub-spin svg{animation:hub-spin 1.4s cubic-bezier(.45,.05,.55,.95) infinite; transform-origin:50% 50%;}"
      + "@media (prefers-reduced-motion: reduce){.hub-spin svg{animation-duration:3s;}}"
      + "@media print{.hub-brand-foot{display:none !important;}}";
    document.head.appendChild(c);
  }
  function foot(){
    var b = document.body; if (!b || b.dataset.brand === 'off') return;
    if (document.querySelector('.hub-brand-foot, .hub-credit, .credit, .fp-foot')) return;
    var f = document.createElement('footer'); f.className = 'hub-brand-foot';
    f.innerHTML = window.hubCredit(16);
    /* A screen whose body is a centred row (the assignment page, say) would
       put the footer beside its column, not under it: give it a line of its
       own. */
    var cs = getComputedStyle(b);
    if (/flex/.test(cs.display) && !/column/.test(cs.flexDirection)) { b.style.flexWrap = 'wrap'; f.style.flexBasis = '100%'; }
    else if (/grid/.test(cs.display)) { f.style.gridColumn = '1 / -1'; }
    b.appendChild(f);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', foot); else foot();
})();

/* A NOTICE STAYS WHILE IT MATTERS, THEN LEAVES THE BOARD (Ramy, 22 Nov 2026, seeing a notice of 17 November still up on
   the 22nd: "Announcement would stay as long as it's relevant. And then it goes away ... If there are always things on
   the notice board, people stop reading. They have to notice a change"; and "course days only"). The rule, for the
   trainees' board and the tutors' alike:
     every notice                      stays the day it goes out and the next course day (the timetable's next open day,
                                       so a Friday notice lasts to the end of Monday).
   After that it is not deleted: it folds under "Older notices". Nothing is written; this only decides what shows. */
window.hubNoticeCurrent = function(p){
  if (!p) return false;
  try {
    var now = window.hubNow ? window.hubNow() : Date.now();
    /* a notice's old countdown no longer keeps it up (22 Nov 2026): the deadline is on the assignment card */
    var out = (p.publishAt && String(p.publishAt) > String(p.at)) ? p.publishAt : p.at, t0 = Date.parse(out);
    /* A NOTICE WITH A TIME TO COME DOWN (Ramy, 23 Nov 2026: "it should stay there until micro teaching time. And then after
       that, it will go down"): up until then, however many days that is, and under Older notices after */
    var down = p.downAt ? Date.parse(p.downAt) : NaN;
    if (!isNaN(down)) return now < down;
    if (isNaN(t0)) return true;
    var cs = {}, tt = {}; try { cs = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}; tt = JSON.parse(localStorage.getItem('connect_timetable_v1') || '{}') || {}; } catch (e) {}
    var ymd = function(ms){ try { return new Date(ms).toLocaleDateString('en-CA', cs.timeZone ? { timeZone: cs.timeZone } : undefined); } catch (e) { return new Date(ms).toISOString().slice(0, 10); } };
    var outDay = ymd(t0), today = window.hubToday ? window.hubToday() : ymd(now);
    var next = (tt.days || []).filter(function(x){ return x && x.date && !x.closed && x.date > outDay; }).map(function(x){ return x.date; }).sort()[0] || ymd(t0 + 86400000);
    return today <= next;
  } catch (e) { return true; }
};

/* THE DAY WORDS FOLLOW THE CALENDAR (Ramy, 23 Nov 2026: "Something was announced yesterday and it says tomorrow. Then we can
   either say like on Monday or the date, or it will change from tomorrow to today"). A notice's "today", "tonight",
   "tomorrow" and "yesterday" are read from the day it went out: on a later day "tomorrow" reads "today" when that is
   today, and the date when it has gone. Only the screen changes; the words in the course stay as they were written.
   THE NEXT MORNING READS AS ENGLISH (7 Dec 2026, from the readers of the cover, which reads its words from here since
   that morning; Ramy: "fix them"). "Tomorrow morning", read the next day, says "this morning", and "tomorrow night"
   says "tonight", not "today morning" or "today night". The part of the day counts only after a plain space: a tab is
   a pasted table's next cell and a line break is the tutor's own. On a day that has gone the words read as they did
   before ("on Tuesday 8 December morning"). A possessive takes no "on", with a curly apostrophe as with a straight
   one, and after the part of the day too ("Monday 7 December’s TP", "Tuesday 8 December morning’s session"). An
   address that starts with https:// or www. is left as written, up to a space, a closing bracket or a dash. The words
   after which no "on" is added stay as they were. "For", "to" and "at" cannot join them: after a verb they need the
   "on" ("the slides we looked at on Monday 7 December"). */
window.hubNoticeText = function(p){
  var text = String((p && p.text) || '');
  try {
    if (!/\b(today|tonight|tomorrow|yesterday)\b/i.test(text)) return text;
    var out = (p.publishAt && String(p.publishAt) > String(p.at)) ? p.publishAt : p.at, t0 = Date.parse(out);
    if (isNaN(t0)) return text;
    var cs = {}; try { cs = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {}; } catch (e) {}
    var tz = cs.timeZone ? { timeZone: cs.timeZone } : {};
    var ymd = function(ms){ try { return new Date(ms).toLocaleDateString('en-CA', tz); } catch (e) { return new Date(ms).toISOString().slice(0, 10); } };
    var now = window.hubNow ? window.hubNow() : Date.now();
    var outDay = ymd(t0), today = window.hubToday ? window.hubToday() : ymd(now);
    if (today <= outDay) return text;
    var dayNo = function(d){ var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000 : NaN; };
    var base = dayNo(outDay), nowNo = dayNo(today);
    var name = function(n){ return new Date(n * 86400000).toLocaleDateString('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }); };
    var cap = function(w, src){ return /^[A-Z]/.test(src) ? w.charAt(0).toUpperCase() + w.slice(1) : w; };
    var OFF = { today: 0, tonight: 0, tomorrow: 1, yesterday: -1 };
    var swap = function(s){
      /* sp is the part of the day as typed, after plain spaces only; on a day that has gone it is put back as it was */
      return s.replace(new RegExp("(\\b(?:by|until|till|from|before|after|since|on)\\s+)?\\b(today|tonight|tomorrow|yesterday)\\b([ \\u00a0]+(morning|afternoon|evening|night)\\b)?(['\u2019]s)?", 'gi'), function(all, prep, w, sp, part, poss){
        var lw = w.toLowerCase(), pt = part ? part.toLowerCase() : '', n = base + OFF[lw];
        if (n === nowNo) return (prep || '') + cap(pt === 'night' || lw === 'tonight' ? 'tonight' : pt ? 'this ' + pt : 'today', w) + (poss || '');
        return (prep || '') + cap(((prep || poss) ? '' : 'on ') + name(n), w) + (sp || '') + (poss || '');
      });
    };
    /* an address that starts with https:// or www. is never rewritten: only the words between addresses are */
    return text.split(/(https?:\/\/[^\s<)\u2014]+|\bwww\.[^\s<)\u2014]+)/i).map(function(part, i){ return i % 2 ? part : swap(part); }).join('');
  } catch (e) { return text; }
};

/* SIGN OUT (15 Oct 2026). Ramy: "there is no sign out... I can't close the
   page", on a phone he opens many trainees' links on. A link is the login and
   the device remembers the last one opened, so on a shared phone or computer
   the next person lands in the last person's work. "They sign in with a PIN
   now, right?" -- yes, so this says what it is: Sign out. It sits top right in
   the header of the landing pages, beside the role label.

   What it does: asks once; sends anything not yet sent (the course keeps the
   work, and "clearing localStorage is a write" -- never silently drop an
   unsent draft); if something still has not reached the course, says so and
   makes the person choose; then forgets this device (the remembered link, the
   PIN, the cached course) and goes to the front page. The link itself still
   works: opening it again brings the person back. */
(function(){
  var KEEP_NOT = /^(hub|chub|connect)[:_]/;
  function pending(){
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('hub:pending:') === 0) { var v = JSON.parse(localStorage.getItem(k) || '{}'); if (v && Object.keys(v).length) return true; } } } catch (e) {}
    return false;
  }
  function leave(){
    /* the browser forgets; nothing taken away here is sent to the course as a deletion (24 Nov 2026: removing the plan
       through localStorage asked the course to clear it) */
    try { if (window.HubSync && HubSync.forget) HubSync.forget(); } catch (e) {}
    try { var gone = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && KEEP_NOT.test(k)) gone.push(k); } gone.forEach(function(k){ localStorage.removeItem(k); }); } catch (e) {}
    try { sessionStorage.clear(); } catch (e) {}
    location.replace(/14_owner\.html$/.test(location.pathname) ? '14_owner.html' : 'index.html');
  }
  function ask(msg, label){ return window.confirmModal ? window.confirmModal(msg, label) : Promise.resolve(window.confirm(msg)); }
  window.hubSignOut = function(){
    ask('Sign out of Connect Lite on this device? Your work is saved on the course. Open your link again to come back.', 'Sign out').then(function(ok){
      if (!ok) return;
      var sent = (window.HubSync && HubSync.flushNow) ? HubSync.flushNow(true).catch(function(){}) : Promise.resolve();
      sent.then(function(){
        if (!pending()) { leave(); return; }
        ask('Some of your changes have not reached the course yet. If you sign out now, they are lost. Wait a moment and try again, or sign out and lose them.', 'Sign out and lose them').then(function(yes){ if (yes) leave(); });
      });
    });
  };
  /* Only where a link is held on this device: the front page a stranger sees
     has nothing to sign out of. */
  function signedIn(){ try { return !!(localStorage.getItem('hub:t') || localStorage.getItem('hub:k') || localStorage.getItem('hub:a') || localStorage.getItem('hub:v') || localStorage.getItem('hub:o')); } catch (e) { return false; } }
  /* A page with no header strip of its own (the assessor's pack, a volunteer's
     page) asks for the same control floated top right: body data-signout="float". */
  function mountFloat(){
    if (!signedIn() || document.body.dataset.signout !== 'float' || document.querySelector('.hub-signout')) return;
    var st = document.createElement('style'); st.id = 'hub-signout-float-css';
    st.textContent = '.hub-signout-float{position:absolute; top:14px; right:18px; z-index:60; font-family:inherit; font-size:.74rem; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--teal, #1f4f4c); background:none; border:0; padding:8px 0; cursor:pointer; text-decoration:underline; text-underline-offset:3px; text-decoration-color:var(--gold, #b8863f);} .hub-signout-float:hover{color:var(--ink, #2b2622);} @media print{.hub-signout-float{display:none !important;}}';
    document.head.appendChild(st);
    if (getComputedStyle(document.body).position === 'static') document.body.style.position = 'relative';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'hub-signout hub-signout-float'; b.textContent = 'Sign out';
    b.addEventListener('click', window.hubSignOut); document.body.appendChild(b);
  }
  /* A link-only visitor has nothing to sign out of (Ramy, 31 Oct 2026: "why does the assessor's page read sign
     out? If it's only a link ... the assessor and the volunteer students should not be able to sign in and sign
     out"). Trainees and tutors keep it. */
  function linkOnly(){ var S = window.HubStore; return !!(S && ((S.isAssessor && S.isAssessor()) || (S.isVolunteer && S.isVolunteer()))); }
  function mount(){
    if (!signedIn() || linkOnly()) return;
    mountFloat();
    document.querySelectorAll('.chrome .role').forEach(function(role){
      if (role.dataset.signout === 'off' || role.parentNode.querySelector('.hub-signout')) return;
      if (!document.getElementById('hub-signout-css')) {
        var st = document.createElement('style'); st.id = 'hub-signout-css';
        st.textContent = '.hub-chrome-right{display:flex; align-items:center; gap:16px;}'
          + '.hub-signout{font-family:inherit; font-size:.74rem; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--teal, #1f4f4c); background:none; border:0; padding:8px 0; cursor:pointer; text-decoration:underline; text-underline-offset:3px; text-decoration-color:var(--gold, #b8863f);}'
          + '.hub-signout:hover{color:var(--ink, #2b2622);}'
          + '@media print{.hub-signout{display:none !important;}}';
        document.head.appendChild(st);
      }
      var wrap = document.createElement('div'); wrap.className = 'hub-chrome-right';
      role.parentNode.insertBefore(wrap, role); wrap.appendChild(role);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'hub-signout'; b.textContent = 'Sign out';
      b.addEventListener('click', window.hubSignOut); wrap.appendChild(b);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();

/* THE ASSESSOR READS, NOTHING MORE (Ramy, 31 Oct 2026: "make sure that the assessor when they take a tour of Lite
   that it's also view only, read only? Including when they go to the TP points"). The store already refuses an
   assessor's writes; this makes every page say so before anyone tries: on an assessor's link each field is read
   only (a checkbox, radio or choice cannot be changed), nothing is editable in place, and a button that saves,
   adds, releases, signs or takes back is not shown. What only changes the view stays: a select labelled Show or
   marked data-view, Print, Open, Show, Reveal, the films and the sounds. Pages draw late, so it looks again as
   they do. */
(function(){
  /* hub-shared loads before hub-store on some pages, so who is looking is asked once the page is in */
  var WRITE = /\b(save|add|delete|remove|edit|share|stop sharing|release|upload|post|issue|withdraw|submit|send|sign|book|cancel my place|clear|reset|move|put back|publish|take it back|give it back|rename|swap|create|start again|import|record|tick|mark as|answered|to mark|connect with)\b/i;
  var VIEW = /\b(print|open|show|hide|reveal|play|listen|watch|next|previous|close|full screen|days across|days down|by week|by topic|more|less|turn)\b/i;
  function viewOnly(el){ return el.hasAttribute('data-view') || /^(show|filter|view|see)\b/i.test(el.getAttribute('aria-label') || ''); }
  function lock(root){
    (root || document).querySelectorAll('input, textarea, select').forEach(function(el){
      if (el.dataset.roDone || el.type === 'hidden' || el.type === 'search' || viewOnly(el)) return;
      el.dataset.roDone = '1';
      if (el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'radio' || el.type === 'file' || el.type === 'range' || el.type === 'color') el.disabled = true;
      else el.readOnly = true;
      el.classList.add('hub-ro');
    });
    (root || document).querySelectorAll('[contenteditable]').forEach(function(el){ if (el.getAttribute('contenteditable') !== 'false') { el.setAttribute('contenteditable', 'false'); el.classList.add('hub-ro'); } });
    (root || document).querySelectorAll('button, a.btn, [role=button]').forEach(function(el){
      var t = (el.innerText || el.getAttribute('aria-label') || el.title || '').replace(/\s+/g, ' ').trim();
      if (t && WRITE.test(t) && !VIEW.test(t)) el.classList.add('hub-ro-hide');
    });
  }
  function go(){
    var S = window.HubStore;
    if (!S || !S.isAssessor || !S.isAssessor()) return;
    /* The owner's entry page is Connect's, not a course's: an assessor key left in this browser from a visit must not
       lock it (1 Nov 2026, the role-by-role review's R6). The owner signs in there with their own passphrase. */
    if (/14_owner\.html$/.test(location.pathname)) return;
    var st = document.createElement('style');
    st.textContent = '.hub-ro-hide{display:none !important;} textarea.hub-ro, input.hub-ro{background:transparent !important; cursor:default;} .hub-ro:focus{outline:none !important;}';
    document.head.appendChild(st);
    lock(); try { new MutationObserver(function(){ lock(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

/* THE MARKING GUIDANCE (17 Oct 2026). Ramy: "do we have like a marking
   guidelines? Like we do with C18 on Classroom." Per assignment: a general
   note, one note per criterion (same order as the criteria) and a
   section-by-section note. It lives in its own course record that the store
   sends to the tutors and the assessor only -- never in the wording, which
   every trainee reads, and never in this public code: the defaults are kept
   in the store. Plain text; a line starting "• " is a bullet, a short line
   with no full stop followed by text is a heading. */
/* A course's criteria can be the syllabus's, the center's own rows among them,
   or any list a tutor has made, so the guidance for a criterion is found by the
   criterion's WORDS, not its position (18 Oct 2026): each entry carries
   critText, the criterion it is for, and a criterion whose words begin with
   (or are begun by) another's counts as the same. A record with no critText is
   positional, as it always was. */
window.hubGuidanceCrit = function(x, criteria){
  var c = (x && x.crit) || [], t = x && x.critText;
  if (!t || !criteria) return c;
  var norm = function(v){ return String(v && v.text != null ? v.text : v).toLowerCase().replace(/[^a-z0-9]+/g, ''); };
  return criteria.map(function(cr){
    var n = norm(cr), k = t.findIndex(function(y){ var m = norm(y); return m === n || (Math.min(m.length, n.length) > 24 && (m.indexOf(n) === 0 || n.indexOf(m) === 0)); });
    return k >= 0 ? (c[k] || '') : '';
  });
};
window.hubGuidance = function(key){
  try {
    var g = JSON.parse(localStorage.getItem('connect_marking_guidance_v1') || 'null');
    var x = g && g.items && g.items[key];
    if (!x) return null;
    if (x.critText) {
      var w = JSON.parse(localStorage.getItem('connect_assignment_wording_v2') || 'null'), cr = w && w[key] && w[key].criteria;
      if (cr) x = Object.assign({}, x, { crit: hubGuidanceCrit(x, cr) });
    }
    return x.general || x.sections || (x.crit && x.crit.some(Boolean)) ? x : null;
  } catch (e) { return null; }
};
window.hubGuidanceHTML = function(text){
  var esc = function(s){ return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); };
  return String(text || '').split(/\n{2,}/).map(function(block){
    /* "Quick:" lines are the marking bar's one-tap comments, not guidance to read */
    var lines = block.split('\n').filter(function(l){ return !/^Quick:/.test(l); }), out = '', list = [];
    var flush = function(){ if (list.length) { out += '<ul>' + list.map(function(l){ return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>'; list = []; } };
    lines.forEach(function(l, i){
      if (/^\s*[•\-]\s+/.test(l)) { list.push(l.replace(/^\s*[•\-]\s+/, '')); return; }
      flush();
      var head = i === 0 && lines.length > 1 && l.length < 70 && !/[.:;]$/.test(l.trim());
      var m = l.match(/^(Met|Shortfalls|Meaning|Form|Pronunciation|Use|Problems|References|CCQs)(:)/);
      out += head ? '<h4>' + esc(l) + '</h4>' : '<p>' + (m ? '<b>' + esc(m[1]) + ':</b>' + esc(l.slice(m[0].length)) : esc(l)) + '</p>';
    });
    flush();
    return out;
  }).join('');
};

/* THE HIDDEN WORD (17 Oct 2026). Ramy, after the C/18 guides, which hide a
   word in white text in every section of each assignment file: "add the trap
   words to the assignments online... one word per assignment, and all
   different sections. And this word will be disclosed in the guidelines for
   each assignment." The word is wording[k].trap. On the trainee's page it is
   invisible -- transparent, 1px, no space taken -- and aria-hidden so a screen
   reader never says it; but it is real text, so copying the brief, or any
   tool that reads the page, carries it. The marking page looks for it in the
   submission and tells the tutor; the trainee is never told. It is a prompt to
   look closer, never proof.

   RETIRED 30 Oct 2026 (Ramy, "go for it", on the Connect Lite specification's R28: "remove the
   hidden-word trap; use transparent human-reviewed authorship evidence"). No brief carries the
   word any more and no marking page looks for it. A course's stored word (wording[k].trap) is
   left where it is and simply not used; the own-work check, the declaration and the tutor's
   judgement are the authorship evidence. */
(function(){
  if (document.getElementById('hub-tw-css')) return;
  var st = document.createElement('style'); st.id = 'hub-tw-css';
  st.textContent = '.hub-tw{color:transparent !important; font-size:1px !important; line-height:0 !important; letter-spacing:0 !important; user-select:text; -webkit-user-select:text;} @media print{.hub-tw{color:#fff !important;}}';
  (document.head || document.documentElement).appendChild(st);
})();
window.hubTrapSpan = function(){ return ''; };
/* Every piece of writing in one submission round, as one string. */
window.hubSubmissionText = function(round){
  if (!round) return '';
  var out = [];
  var walk = function(v){ if (v == null) return; if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (typeof v === 'object') Object.keys(v).forEach(function(k){ walk(v[k]); }); };
  walk(round.text); walk(round.fields); walk(round.links); walk(round.materials); walk(round.aiNote); walk(round.ai);
  return out.join('\n');
};
window.hubTrapFound = function(word, sub){
  return false;   // retired 30 Oct 2026, see above
  word = String(word || '').replace(/[^A-Za-z]/g, '');
  if (!word || !sub) return false;
  var re = new RegExp('\\b' + word + '\\b', 'i');
  return [sub.sub1, sub.sub2].some(function(r){ return r && re.test(window.hubSubmissionText(r)); });
};
window.hubTrapNote = function(word){
  return '';   // retired 30 Oct 2026
  word = String(word || '').replace(/[^A-Za-z]/g, '');
  return word ? 'The hidden word for this assignment is ' + word + '. It is in every section of the brief: invisible on the page and in print, but anything that copies or reads the page’s text picks it up. If it appears in a trainee’s answer, the work was probably produced from a copy of the brief rather than from the brief as read. Treat it as a prompt to look more closely at how the work was produced, and follow the center’s usual process rather than acting on it alone. Lite checks every submission for it and tells you on the marking page.' : '';
};
/* Words for the hidden word: odd enough never to turn up in a CELTA
   assignment on their own, none of them the C/18 files' words. */
window.HUB_TRAP_WORDS = ['PELICAN','TAMBOURINE','PAPRIKA','ARMADILLO','HARMONICA','NUTMEG','ACCORDION','PISTACHIO','WALRUS','MANDOLIN','TOUCAN','CARDAMOM','OCARINA','CHINCHILLA','PERSIMMON','XYLOPHONE','MONGOOSE','TAPIOCA','BASSOON','QUINCE','PLATYPUS','SAFFRON','CORMORANT','BANJO','LORIKEET','TAMARIND','UKULELE','WOMBAT','KOHLRABI','CASTANET','NARWHAL','RHUBARB','DIDGERIDOO','AARDVARK','GOOSEBERRY','PICCOLO','IGUANA','PARSNIP','TRUMPETER','MARMOSET'];
window.hubPickTrap = function(taken){
  var t = {}; (taken || []).forEach(function(w){ if (w) t[String(w).toUpperCase()] = 1; });
  var free = window.HUB_TRAP_WORDS.filter(function(w){ return !t[w]; });
  var a = new Uint32Array(1); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : (a[0] = Date.now());
  return free[a[0] % free.length];
};

/* THE CHECKS LITE CAN DO ON A PIECE OF WRITTEN WORK (17 Oct 2026). One list,
   worded for whoever reads it: the tutor before marking (hub-marking.js), the
   trainee before Submit (9_assignment_submission.html). Only what can be told
   from the text; a flag is never a mark. who = 'tutor' | 'trainee'. The
   hidden word, the AI declaration and the declaration itself are the tutor's
   only: a trainee is never told there is a hidden word. */
window.hubWorkChecks = function (a, snap, key, who) {
  var T = who === 'trainee', items = [];
  var add = function (state, label, tutor, trainee) { items.push({ state: state, label: label, detail: (T ? trainee : tutor) || '' }); };
  var isRef = window.hubIsReference || function () { return false; };
  var isBib = function (l) { return /bibliograph|^references?\b|references used/i.test(l); };
  var textOf = function (test) {
    var out = [];
    (a.sections || []).forEach(function (sec, i) {
      if (sec.type === 'text' && !isRef(sec) && test(sec.label || '')) out.push((snap.text || {})[i] || '');
      if (sec.type === 'fields') (sec.fields || []).forEach(function (f, fi) {
        if (!test(f.label || '')) return;
        Object.keys(snap.fields || {}).forEach(function (k) { var m = k.match(/^s(\d+)_i\d+_f(\d+)$/); if (m && +m[1] === i && +m[2] === fi) out.push(snap.fields[k]); });
      });
    });
    return out.join('\n');
  };
  var fieldVals = function (re) { var out = []; (a.sections || []).forEach(function (sec, i) { if (sec.type !== 'fields') return; (sec.fields || []).forEach(function (f, fi) { if (!re.test(f.label || '')) return; Object.keys(snap.fields || {}).forEach(function (k) { var m = k.match(/^s(\d+)_i\d+_f(\d+)$/); if (m && +m[1] === i && +m[2] === fi) out.push(snap.fields[k] || ''); }); }); }); return out; };
  /* words */
  if (a.wordMin) {
    var w = (Object.keys(snap.text || {}).map(function (i) { return hubBareText(snap.text[i], ((a.sections || [])[i] || {}).heads); }).join(' ') + ' ' + Object.values(snap.fields || {}).join(' ')).match(/\S+/g); w = w ? w.length : 0;
    var inR = w >= a.wordMin && w <= a.wordMax;
    add(inR ? 'ok' : 'look', w + ' words',
      w < a.wordMin ? 'Under ' + a.wordMin + '. Not a criterion, but thin work usually fails on the analysis anyway.' : w > a.wordMax ? 'Over ' + a.wordMax + '. Not a criterion: do not fail it for length.' : 'In the range.',
      w < a.wordMin ? 'The brief asks for ' + a.wordMin + '–' + a.wordMax + ' words. A short answer often leaves out something the criteria need.' : w > a.wordMax ? 'The brief asks for ' + a.wordMin + '–' + a.wordMax + ' words. Cut what repeats.' : 'In the range.');
  }
  /* sources in the text and in the bibliography (LRT names them per item instead) */
  var body = textOf(function (l) { return !isBib(l); }), bib = textOf(isBib);
  if (key !== 'lrt' && (bib || /\(\D*\d{4}\)/.test(body))) {
    var set = {}, m, re1 = /\(([A-Z][A-Za-z’'\-]+)(?:\s+(?:and|&)\s+[A-Z][A-Za-z’'\-]+)?(?:\s+et al\.?)?,?\s*(\d{4})/g, re2 = /\b([A-Z][A-Za-z’'\-]+)(?:\s+(?:and|&)\s+[A-Z][A-Za-z’'\-]+)?(?:\s+et al\.?)?\s+\((\d{4})/g;
    while ((m = re1.exec(body))) set[m[1]] = 1;
    while ((m = re2.exec(body))) if (!/^(In|The|See|Page|Appendix|TP|Section|Text)$/.test(m[1])) set[m[1]] = 1;
    var cited = Object.keys(set), missing = cited.filter(function (n) { return bib.indexOf(n) < 0; });
    var names = bib.split(/\n+/).map(function (l) { var mm = l.trim().match(/^([A-Z][A-Za-z’'\-]+),/); return mm ? mm[1] : ''; }).filter(Boolean);
    var unused = names.filter(function (n, i) { return body.indexOf(n) < 0 && names.indexOf(n) === i; });
    if (!cited.length) add(key === 'lfc' ? 'info' : 'look', 'No source cited in the text',
      key === 'lfc' ? 'LFC has no referencing criterion: credit reading where it is cited.' : 'A source in the bibliography but never used in the body does not meet the referencing criterion.',
      key === 'lfc' ? 'Not required here, but a book you mention by name in the text counts in your favor.' : 'Name your reading in the text where you use it, for example (Harmer, 2015). A bibliography on its own is not enough.');
    else add(missing.length ? 'look' : 'ok', 'Sources in the text: ' + cited.join(', '),
      missing.length ? 'Not in the bibliography: ' + missing.join(', ') + '.' : 'Each one is in the bibliography.',
      missing.length ? 'Add to your bibliography: ' + missing.join(', ') + '.' : 'Each one is in your bibliography.');
    if (unused.length && key !== 'lfc') add('info', 'In the bibliography only: ' + unused.join(', '), 'Listed but not used in the text.', 'Listed, but not mentioned in the text. Use it where it helps, or leave it out.');
  }
  /* LRT: a source per item with a page; phonemic script and stress */
  if (key === 'lrt') {
    var refs = fieldVals(/^references?/i), pron = fieldVals(/^pronunciation/i);
    if (refs.length) { var pg = refs.filter(function (r) { return /\bpp?\.\s*\d|\b\d{1,4}\s*[–\-]\s*\d{1,4}\b|,\s*\d{1,4}\b/.test(r); }).length;
      add(pg === refs.length ? 'ok' : 'look', 'Page numbers: ' + pg + ' of ' + refs.length + ' items', pg === refs.length ? 'Each item names a source with a page.' : 'The brief asks for a page number where the source has one.', pg === refs.length ? 'Each item names a source with a page.' : 'Give a page number for each source where it has one.'); }
    if (pron.length) {
      var ipa = pron.filter(function (t) { return /\/[^\/\n]*[ɐ-ʯˈˌːəθð][^\/\n]*\//.test(t); }).length;
      var st = pron.filter(function (t) { return /ˈ/.test(t); }).length;
      add(ipa === pron.length ? 'ok' : 'look', 'Phonemic script: ' + ipa + ' of ' + pron.length + ' items', ipa === pron.length ? 'Check the symbols themselves as you read.' : 'An item with no phonemic script fails criterion 1.', ipa === pron.length ? 'Every item has it.' : 'Write the pronunciation in phonemic script, between slashes, for every item.');
      add(st === pron.length ? 'ok' : (T ? 'look' : 'info'), 'Stress marked: ' + st + ' of ' + pron.length + ' items', 'Missing stress is usually a note, not a fail, unless stress is the point of the item.', st === pron.length ? 'Every item has it.' : 'Mark the main stress with ˈ before the stressed syllable.');
    }
  }
  /* FoL: IPA in the pronunciation section */
  if (key === 'fol') {
    var pr = textOf(function (l) { return /pronunciation/i.test(l); });
    if (pr) { var has = /[ɐ-ʯəˈːθð]/.test(pr);
      add(has ? 'ok' : 'look', has ? 'IPA in the pronunciation problem' : 'No IPA in the pronunciation problem', has ? 'There is phonemic script in section C.' : 'Missing IPA is a criterion 3 failure.', has ? 'There is phonemic script in section C.' : 'Section C asks for the sounds in IPA, both what the student said and the correct form.'); }
  }
  /* the materials link the brief asks for */
  var intro = ((a.sections || []).filter(function (x) { return /^before you start$/i.test((x.label || '').trim()); })[0] || {}).body || '';
  if (/materials link|appendi/i.test(intro)) { var hasMat = snap.materialsLink || (Array.isArray(snap.materialsFiles) && snap.materialsFiles.length); add(hasMat ? 'ok' : 'look', hasMat ? 'Materials attached' : 'No materials attached', hasMat ? 'Open it from the top of the work.' : 'The brief asks for the tasks to be attached.', hasMat ? 'Your tutor can open it.' : 'The brief asks you to attach your tasks: use Attach material in the declaration at the foot of the page.'); }
  if (T) return items;
  /* the tutor's only */
  var d = null; (a.sections || []).forEach(function (sec, i) { if (sec.type === 'declaration') d = (snap.decl || {})[i]; });
  if (d) {
    var all = (d.checks || []).every(Boolean);
    add(all ? 'ok' : 'look', all ? 'Declaration signed' : 'Declaration not complete', all ? '' : 'Every line of the declaration should be ticked.');
    /* the AI-use record (30 Oct 2026): tool, purpose and what was checked or changed; a link is optional, never expected */
    if (d.aiUsed === 'yes') { var full = d.aiTool && d.aiPurpose && d.aiChecked; var what = [d.aiTool, d.aiPurpose].filter(Boolean).join(', '); add(full ? 'info' : 'look', 'AI declared' + (what ? ': ' + what : ''), full ? 'Check it is one of the permitted uses and cited in the text.' : (d.aiTool || d.aiPurpose ? 'It does not say what was checked or changed.' : 'It does not say which tool or what for.')); }
    else if (d.aiUsed) add('ok', 'No AI declared');
  }
  /* the hidden-word row went with the hidden word, 30 Oct 2026 */
  return items;
};

/* THE TUTOR'S MARGIN COMMENTS, ON THE TRAINEE'S PAGE (17 Oct 2026). Each
   [data-loc][data-round] block holds one piece of returned work; a comment on
   it highlights the words it is about and sits under the block, from "Your
   tutor". Read-only: the tutor writes them on the marking page. */
/* BESIDE THE WORDS (23 Nov 2026): a caller may pass { beside: true }. The block is then marked tm-has so the page can
   set the comments in a column beside the text on a wide screen, each card carries the id of its highlight
   (data-tmc) so the page can line the two up, and the card is headed by its kind ("Your tutor · good", "Your tutor ·
   to work on", "Your tutor") with the quoted words on a second line. With no third argument nothing changes. */
window.hubPaintMargin = function (root, margin, opts) {
  if (!root || !margin) return;
  var beside = !!(opts && opts.beside);
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  [].forEach.call(root.querySelectorAll('.tmloc[data-loc]'), function (loc) {
    var items = (margin[loc.getAttribute('data-round')] || []).filter(function (c) { return c.loc === loc.getAttribute('data-loc') && (c.text || c.tick || c.typo); });
    if (!items.length) return;
    var box = loc.querySelector('.readonly'), gut = loc.querySelector('.tmgut');
    items.forEach(function (c, n) {
      var id = c.id || ('n' + n);
      var at = hubHighlight(box, c.quote, id, c.typo ? 'tmc tmc-typo' : c.tick ? 'tmc tmc-tick' : 'tmc' + (c.tone ? ' tmc-' + c.tone : ''), 'tmc', c.occ);
      if (c.typo) return;   /* a typo is the yellow on the words alone (24 Nov 2026) */
      if (at >= 0 && c.tick) hubTickSpots(c.quote, c.n || 1).forEach(function (sp) {
        var span = document.createElement('span'); span.className = 'tmc-mark'; span.setAttribute('role', 'img'); span.setAttribute('aria-label', 'ticked by your tutor');
        span.innerHTML = hubTickSVG('draw'); hubInsertAt(box, at + sp, span);
      });
      if (c.tick) return;
      if (beside) {
        loc.classList.add('tm-has');
        gut.insertAdjacentHTML('beforeend', '<div class="tmcard' + (c.tone ? ' tone-' + c.tone : '') + '" data-tmc="' + esc(id).replace(/"/g, '&quot;') + '"><span>Your tutor' + (c.tone === 'good' ? ' \u00b7 good' : c.tone === 'fix' ? ' \u00b7 to work on' : '') + '</span>' + (c.quote ? '<i class="tmq">\u201C' + esc(c.quote.length > 60 ? c.quote.slice(0, 58) + '\u2026' : c.quote) + '\u201D</i>' : '') + '<p>' + esc(c.text) + '</p></div>');
        return;
      }
      gut.insertAdjacentHTML('beforeend', '<div class="tmcard' + (c.tone ? ' tone-' + c.tone : '') + '"><span>Your tutor' + (c.quote ? ', on “' + esc(c.quote.length > 60 ? c.quote.slice(0, 58) + '…' : c.quote) + '”' : '') + '</span><p>' + esc(c.text) + '</p></div>');
    });
  });
  if (!document.getElementById('hub-tmc-css')) {
    var st = document.createElement('style'); st.id = 'hub-tmc-css';
    st.textContent = 'mark.tmc{background:oklch(72% 0.035 250 / .2); color:inherit; border-bottom:2px solid oklch(52% 0.045 250); border-radius:2px; padding:0 1px;}' +
      'mark.tmc.tmc-good{background:oklch(70% 0.1 158 / .22); border-bottom-color:oklch(46% 0.1 158);} mark.tmc.tmc-fix{background:oklch(72% 0.11 40 / .24); border-bottom-color:oklch(52% 0.13 40);}' +
      /* the trainee sees only the ticks, not a highlight under them (Ramy, 18 Oct 2026: "the trainees should only see the ticks... highlight will either go for the good comments or the action points"); the tutor's marking page keeps the highlight */ 'mark.tmc-tick{background:none !important; border-bottom:0 !important; padding:0 !important;} .tmc-mark{white-space:nowrap;}' +
      'mark.tmc.tmc-typo, body.rt-on mark.tmc.tmc-typo{background:oklch(92% 0.15 98) !important; border-bottom:0 !important; box-shadow:none !important; color:inherit;}' +
      '.tmgut:empty{display:none;} .tmgut{display:flex; flex-direction:column; gap:8px; margin:6px 0 10px;}' +
      '.tmcard{background:var(--paper); border:1px solid var(--sand-line); border-left:3px solid oklch(52% 0.045 250); border-radius:10px; padding:8px 11px; font-size:0.86rem; line-height:1.5;}' +
      '.tmcard.tone-good{border-left-color:oklch(46% 0.1 158);} .tmcard.tone-fix{border-left-color:oklch(52% 0.13 40);}' +
      '.tmcard span{display:block; font-size:0.72rem; font-weight:700; color:var(--grey); text-transform:uppercase; letter-spacing:.05em;} .tmcard p{margin:3px 0 0;}';
    document.head.appendChild(st);
  }
};

/* HIGHLIGHTING AND TICKING IN A BLOCK OF WORK (18 Oct 2026). One flat reading
   of a block, shared by the tutor's page and the trainee's: its text nodes
   joined in order, a line break counting as one space, so a quote that runs
   over several lines is still found. */
window.hubFlat = function (box) {
  var all = '', nodes = [], w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null), n;
  while ((n = w.nextNode())) {
    if (n.nodeType === 3) { nodes.push([n, all.length]); all += n.nodeValue; }
    else if (n.nodeName === 'BR') { all += ' '; }
  }
  return { all: all, nodes: nodes };
};
/* Wrap the first match of quote in <mark>s (one per text node it touches).
   Returns where it starts in the flat reading, or -1. */
/* WHICH OCCURRENCE (Ramy, 24 Nov 2026: a tick on "think" at the end of a paragraph landed on the first "think"
   above it). A comment made since then carries occ, which occurrence of its words in that answer it was made on
   (0 = the first); it is drawn there. A comment without occ, or whose answer no longer has that many, is drawn on
   the first, as before. */
window.hubOccurrence = function (all, quote, start) {
  var n = 0, i = all.indexOf(quote);
  while (i >= 0 && i < start) { n++; i = all.indexOf(quote, i + 1); }
  return n;
};
window.hubHighlight = function (box, quote, id, cls, key, occ) {
  if (!quote) return -1;
  var f = hubFlat(box), at = f.all.indexOf(quote); if (at < 0) return -1;
  for (var k = 0, nx; k < (+occ || 0); k++) { nx = f.all.indexOf(quote, at + 1); if (nx < 0) break; at = nx; }
  var end = at + quote.length;
  f.nodes.forEach(function (pair) {
    var node = pair[0], start = pair[1], stop = start + node.nodeValue.length;
    if (stop <= at || start >= end) return;
    var a = Math.max(0, at - start), b = Math.min(node.nodeValue.length, end - start);
    var mid = node.splitText(a); mid.splitText(b - a);
    var m = document.createElement('mark'); m.className = cls || 'mc'; m.dataset[key || 'mc'] = id;
    mid.parentNode.insertBefore(m, mid); m.appendChild(mid);
  });
  return at;
};
/* Put an element at a place in the flat reading. */
window.hubInsertAt = function (box, off, el) {
  var f = hubFlat(box), node = null, local = 0;
  for (var i = 0; i < f.nodes.length; i++) {
    var st = f.nodes[i][1], len = f.nodes[i][0].nodeValue.length;
    if (off >= st && off <= st + len) { node = f.nodes[i][0]; local = off - st; if (off < st + len) break; }
  }
  if (!node) return;
  if (local < node.nodeValue.length) { var tail = node.splitText(local); tail.parentNode.insertBefore(el, tail); }
  else node.parentNode.insertBefore(el, node.nextSibling);
};
/* WHERE n TICKS GO IN A QUOTE (Ramy, 18 Oct 2026: "if I click good twice it
   should show two ticks... spread out around the paragraph... three presses,
   three ticks, on each line"). The ticks sit at the ends of sentences, spread
   evenly: one tick at the end, two at the end of the middle and the last, and
   so on; more ticks than sentences are spread by words. Sentences, not
   screen lines, because a line is a different place on a phone. */
window.hubTickSpots = function (quote, n) {
  var q = String(quote || '').replace(/\s+$/, ''); if (!q) return [];
  n = Math.max(1, Math.min(+n || 1, 12));
  var ends = [], re = /[.!?…]+["'”’)\]]*(?=\s|$)/g, m;
  while ((m = re.exec(q))) ends.push(m.index + m[0].length);
  if (!ends.length || ends[ends.length - 1] < q.length) ends.push(q.length);
  var S = ends.length, out = [], k;
  if (n <= S) { for (k = 0; k < n; k++) out.push(ends[Math.min(S - 1, Math.max(0, Math.round((k + 1) * S / n) - 1))]); }
  else { for (k = 0; k < n; k++) { var pos = Math.round((k + 1) * q.length / n), sp = q.indexOf(' ', Math.max(0, pos - 1)); out.push(sp < 0 || sp > q.length ? q.length : sp); } }
  return out.filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(function (x, y) { return x - y; });
};

/* THE TICK (17 Oct 2026). Ramy: "instead of typing good... a nice tick...
   make it like worth it." A green badge with a hand-drawn tick that draws
   itself in, the same on the tutor's marking page and the trainee's page.
   Still under reduced motion: it simply appears. */
window.hubTickSVG = function(cls){
  return '<svg class="hub-tick' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="11"></circle><path d="M6.4 12.9 C7.7 14.1 9 15.4 10.3 16.8 C12.7 13.5 15.1 10.4 18 7.3"></path></svg>';
};
(function(){
  if (document.getElementById('hub-tick-css')) return;
  var st = document.createElement('style'); st.id = 'hub-tick-css';
  st.textContent =
    '.hub-tick{display:inline-block; width:1.15em; height:1.15em; vertical-align:-0.22em; margin:0 1px 0 4px; overflow:visible; filter:drop-shadow(0 1px 1.5px oklch(30% 0.05 160 / .28));}' +
    '.hub-tick circle{fill:oklch(46% 0.1 158); stroke:oklch(98% 0.02 158 / .9); stroke-width:1.4;}' +
    '.hub-tick path{fill:none; stroke:#fff; stroke-width:2.7; stroke-linecap:round; stroke-linejoin:round; stroke-dasharray:22; stroke-dashoffset:0;}' +
    '.hub-tick.draw{animation:hubTickPop .42s cubic-bezier(.2,1.5,.4,1) both;} .hub-tick.draw path{stroke-dashoffset:22; animation:hubTickDraw .5s ease-out .18s forwards;}' +
    '@keyframes hubTickPop{from{transform:scale(.4); opacity:0;} to{transform:scale(1); opacity:1;}} @keyframes hubTickDraw{to{stroke-dashoffset:0;}}' +
    '@media (prefers-reduced-motion: reduce){ .hub-tick.draw, .hub-tick.draw path{animation:none; stroke-dashoffset:0;} }' +
    '@media print{ .hub-tick{filter:none;} }';
  (document.head || document.documentElement).appendChild(st);
})();

/* HEADLINES FOR THE PARTS OF AN ANSWER (18 Oct 2026). Ramy: "give headlines to
   each part of the assignment, for the trainees to write under... length,
   level, genre... in a different color... it's already organized, we just
   give it a bit of a nudge... and on the trainee side too."
   A text section may carry `heads`: ["Level", "Length", ...]. The trainee
   writes under each headline in its own box; the answer is still STORED as
   one piece of text, each part starting "Level: ", so every other screen,
   the record, the word count and a resubmission work as they did. Each
   headline stays a signpost for a paragraph of prose, not a form field. */
window.hubJoinHeads = function (heads, vals) {
  return (heads || []).map(function (h, k) { var v = String((vals || [])[k] || '').replace(/^\s+|\s+$/g, ''); return v ? h + ': ' + v : ''; }).filter(Boolean).join('\n\n');
};
window.hubSplitHeads = function (text, heads) {
  var t = String(text || ''), vals = (heads || []).map(function () { return ''; });
  if (!t) return vals;
  var found = [], from = 0;
  (heads || []).forEach(function (h, k) {
    var at = (k === 0 || from === 0) && t.indexOf(h + ': ') === 0 ? 0 : t.indexOf('\n\n' + h + ': ', from);
    if (at < 0) return;
    var cs = at + (at === 0 && t.indexOf(h + ': ') === 0 ? 0 : 2) + h.length + 2;
    found.push({ k: k, at: at, cs: cs }); from = cs;
  });
  if (!found.length) {
    var ps = t.split('\n\n');
    if (heads.length > 1 && ps.length === heads.length) return ps.map(function (x) { return x.replace(/^\s+|\s+$/g, ''); });
    vals[0] = t; return vals;
  }
  var lead = found[0].at > 0 ? t.slice(0, found[0].at).replace(/^\s+|\s+$/g, '') : '';
  found.forEach(function (f, n) { vals[f.k] = t.slice(f.cs, n + 1 < found.length ? found[n + 1].at : t.length).replace(/^\s+|\s+$/g, ''); });
  /* writing before the first headline is not lost: it goes in the first box */
  if (lead) vals[0] = found[0].k > 0 ? lead : lead + '\n\n' + vals[0];
  return vals;
};
/* the text with its headline labels taken off, for counting words */
window.hubBareText = function (text, heads) {
  var t = String(text || ''); if (!heads || !heads.length) return t;
  return t.split('\n\n').map(function (p) { var h = heads.filter(function (x) { return p.indexOf(x + ': ') === 0; })[0]; return h ? p.slice(h.length + 2) : p; }).join('\n\n');
};
/* the same text, read-only, with each headline in its color on its own line */
window.hubHeadHTML = function (text, heads) {
  var e = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var paras = String(text || '').split('\n\n'), hs = heads || [];
  var named = paras.map(function (p) { return hs.filter(function (x) { return p.indexOf(x + ': ') === 0; })[0] || null; });
  /* An answer written before headlines existed, with one paragraph for each
     headline, still gets them: the k-th paragraph under the k-th headline. */
  var positional = hs.length > 1 && paras.length === hs.length;
  return paras.map(function (p, k) {
    var h = named[k], body = e(p).replace(/\n/g, '<br>');
    if (h) { var lab = e(h + ': '); return '<span class="hl">' + lab + '</span>' + body.slice(lab.length); }
    if (positional && named.indexOf(hs[k]) < 0) return '<span class="hl">' + e(hs[k] + ': ') + '</span>' + body;
    return body;
  }).join('<br><br>');
};
(function () {
  if (document.getElementById('hub-hl-css')) return;
  var st = document.createElement('style'); st.id = 'hub-hl-css';
  st.textContent = '.hl{display:block; font:700 0.72rem Karla,sans-serif; letter-spacing:.08em; text-transform:uppercase; color:var(--as, var(--teal)); margin:2px 0 1px;}' +
    /* no rule beside the heading (Ramy, 21 Nov 2026: "that long line, it's useless really"), and the heading is bigger */
    '.hdl{display:block; font:700 0.86rem Karla,sans-serif; letter-spacing:.06em; text-transform:uppercase; color:var(--as, var(--teal)); margin:18px 0 6px;}' +
    '.hdl:first-of-type{margin-top:4px;}';
  (document.head || document.documentElement).appendChild(st);
})();

/* ---- THE TEXTS TO READ (Ramy, 18 Oct 2026: "when the trainee says I chose text B,
   I should be able to click on Text B and see what it is... the text chosen should
   be a link"; then "add the links on the trainee's page too"). An assignment
   carries its texts as reading sections ("Text A — ...", "Text B — ...");
   every mention of one in the writing, and the "Text chosen" headline, opens it
   in a reader with all three a tab away. Used by the marking page and the
   trainee's own page; the look is in hub-house.css. */
(function(){
  var CUR = null; /* {a, key, chosen} of the page that linked last */
  function esc(s){ return (s||'').toString().replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function of(a) {
    return ((a && a.sections) || []).map(function (sec) {
      var m = String(sec.label || '').match(/^\s*Text\s+([A-C])\b[\s—–:\-]*(.*)$/i);
      return m && window.hubIsReference && hubIsReference(sec) ? { id: m[1].toUpperCase(), title: m[2].trim(), body: String(sec.body || '') } : null;
    }).filter(Boolean);
  }
  function chosen(snap) {
    if (!snap) return '';
    var vals = [];
    if (snap.text) Object.keys(snap.text).sort(function (x, y) { return x - y; }).forEach(function (k) { vals.push(snap.text[k]); });
    if (snap.fields) Object.keys(snap.fields).sort().forEach(function (k) { vals.push(snap.fields[k]); });
    for (var i = 0; i < vals.length; i++) { var m = String(vals[i] || '').match(/\b[Tt]ext\s+([ABC])\b/); if (m) return m[1].toUpperCase(); }
    return '';
  }
  /* THE LETTER THE TRAINEE WROTE UNDER "TEXT CHOSEN" (24 Nov 2026). chosen() takes the first "Text X" anywhere in
     the work, which can be one they turned down ("Why not the other texts: Text A ..."). pick() reads one answer:
     a lone letter first ("B", "B, because ..."), then the first "Text X" in it ("I chose Text B", "text b").
     answered() finds the "Text chosen:" answer in a snapshot and picks from it. The new marking layout uses these;
     the trainee's page and the old layout keep chosen(). */
  function pick(t) {
    t = String(t || '');
    var m = t.match(/^[\s*_]*([abc])[\s*_]*(?=$|[.,;:()\u2014\u2013!-])/i) || t.match(/\btext\s+([abc])\b/i);
    if (m) return m[1].toUpperCase();
    /* a number or a place for the letter ("3", "the third text", 24 Nov 2026: a trainee wrote "Text chosen: 3") */
    var d = t.match(/^[\s*_]*([123])[\s*_]*(?=$|[.,;:()\u2014\u2013!-])/) || t.match(/\btext\s+([123])\b/i);
    if (d) return 'ABC'.charAt(+d[1] - 1);
    var w = t.match(/\b(first|second|third)\s+(?:one|text)\b/i);
    return w ? 'ABC'.charAt(['first', 'second', 'third'].indexOf(w[1].toLowerCase())) : '';
  }
  function answered(snap) {
    if (!snap) return '';
    var vals = [];
    if (snap.text) Object.keys(snap.text).sort(function (x, y) { return x - y; }).forEach(function (k) { vals.push(snap.text[k]); });
    if (snap.fields) Object.keys(snap.fields).sort().forEach(function (k) { vals.push(snap.fields[k]); });
    for (var i = 0; i < vals.length; i++) {
      var m = String(vals[i] || '').match(/(?:^|\n)[ \t*_]*text chosen[ \t*_]*:([^\n]*)/i);
      if (m) { var l = pick(m[1]); if (l) return l; }
    }
    return '';
  }
  function open(letter) {
    if (!CUR) return;
    var texts = of(CUR.a); if (!texts.length) return;
    var ch = CUR.chosen, cur = texts.filter(function (x) { return x.id === letter; })[0] || texts.filter(function (x) { return x.id === ch; })[0] || texts[0];
    var wrap = document.getElementById('hubTexts');
    if (!wrap) { wrap = document.createElement('div'); wrap.id = 'hubTexts'; document.body.appendChild(wrap); }
    wrap.className = 'tx-wrap as-' + CUR.key;
    var body = esc(cur.body).replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
    wrap.innerHTML = '<div class="tx-sheet" role="dialog" aria-label="The texts"><div class="tx-tabs">' + texts.map(function (x) { return '<button type="button" class="tx-tab' + (x.id === cur.id ? ' on' : '') + '" data-txtab="' + x.id + '"><b>Text ' + x.id + '</b>' + (x.id === ch ? '<span>chosen</span>' : '') + '</button>'; }).join('') + '</div>' +
      '<h3>Text ' + cur.id + (cur.title ? ' · ' + esc(cur.title) : '') + '</h3><div class="tx-body">' + body + '</div></div>';
    wrap.hidden = false;
  }
  function close() { var w = document.getElementById('hubTexts'); if (w) w.hidden = true; }
  /* root: where the writing is; sel: its read-only blocks inside root */
  function link(root, sel, a, key, ch, title) {
    CUR = { a: a, key: key, chosen: ch };
    if (!root || !of(a).length) return;
    [].forEach.call(root.querySelectorAll('.hl'), function (h) {
      if (!/^\s*text chosen/i.test(h.textContent) || h.querySelector('a') || !ch) return;
      var l = document.createElement('a'); l.href = '#'; l.className = 'txtlink'; l.setAttribute('data-text', ch); l.title = title || 'Read the text';
      while (h.firstChild) l.appendChild(h.firstChild); h.appendChild(l);
    });
    [].forEach.call(root.querySelectorAll(sel), function (box) {
      var w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, null), nodes = [], n;
      while ((n = w.nextNode())) if (!(n.parentNode.closest && n.parentNode.closest('a, .hl'))) nodes.push(n);
      nodes.forEach(function (node) {
        var re = /\b[Tt]ext\s+([ABC])\b/g, m, last = 0, frag = null, v = node.nodeValue;
        while ((m = re.exec(v))) {
          if (!frag) frag = document.createDocumentFragment();
          frag.appendChild(document.createTextNode(v.slice(last, m.index)));
          var l = document.createElement('a'); l.href = '#'; l.className = 'txtlink'; l.setAttribute('data-text', m[1].toUpperCase()); l.textContent = m[0]; frag.appendChild(l);
          last = m.index + m[0].length;
        }
        if (frag) { frag.appendChild(document.createTextNode(v.slice(last))); node.parentNode.replaceChild(frag, node); }
      });
    });
  }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var l = t.closest('a.txtlink'); if (l) { e.preventDefault(); open(l.getAttribute('data-text')); return; }
    if (t.closest('[data-readtexts]')) { open(''); return; }
    var tab = t.closest('[data-txtab]'); if (tab) { open(tab.getAttribute('data-txtab')); return; }
    var w = document.getElementById('hubTexts'); if (w && !w.hidden && !t.closest('.tx-sheet')) close();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  window.hubTexts = { of: of, chosen: chosen, answered: answered, pick: pick, link: link, open: open, close: close };
})();

/* ---- ONE MIC THAT FOLLOWS THE CURSOR (Ramy, 18 Oct 2026: "one mic that follows
   the cursor, like TP feedback"; the same rule he set in Connect on 12 Sep).
   A Dictate button at the bottom right writes into whichever box you last
   clicked in. Spoken punctuation as on the TP feedback page ("comma", "full
   stop", "new line"). Chrome and Edge only: WebKit (Safari, and every browser
   on iPhone and iPad) stops after one sentence, so the button is not shown
   there; the Mac's own dictation and the phone keyboard's mic do the job.
   hubMic.bar(scope) puts the button on the page once; scope is the selector
   of the boxes it writes into. The look is .dictbar / .dictbtn in hub-house.css. */
(function(){
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var ua = navigator.userAgent;
  var WEBKIT = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) || (/Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(ua));
  var OK = !!SR && !WEBKIT;
  var rec = null, on = false, target = null, BAR = null, SCOPE = null;
  var LANG = 'en-GB';   /* as on the TP feedback page */
  var SPOKEN = [
    [/\b(full stop|fullstop|period)\b/gi,'.'], [/\b(question mark)\b/gi,'?'], [/\b(exclamation mark|exclamation point)\b/gi,'!'],
    [/\b(comma)\b/gi,','], [/\b(semicolon|semi colon)\b/gi,';'], [/\b(colon)\b/gi,':'],
    [/\b(new paragraph)\b/gi,'\n\n'], [/\b(new line|next line)\b/gi,'\n'], [/\b(dash|em dash)\b/gi,' — '], [/\b(hyphen)\b/gi,'-'],
    [/\b(open bracket|open parenthesis)\b/gi,'('], [/\b(close bracket|close parenthesis)\b/gi,')'],
    [/\b(open quote|open quotes)\b/gi,'“'], [/\b(close quote|close quotes)\b/gi,'”'], [/\b(ellipsis|dot dot dot)\b/gi,'…']
  ];
  function punctuate(t){
    SPOKEN.forEach(function(p){ t = t.replace(p[0], p[1]); });
    t = t.replace(/\s+([,.;:?!…])/g,'$1').replace(/([,;:])(?=\S)/g,'$1 ').replace(/([.?!])(?=\S)/g,'$1 ')
         .replace(/\s*\n\s*/g,'\n').replace(/[ \t]{2,}/g,' ').replace(/\(\s+/g,'(').replace(/\s+\)/g,')')
         .replace(/“\s+/g,'“').replace(/\s+”/g,'”');
    t = t.replace(/^\s*([a-z])/, function(m,c){ return c.toUpperCase(); });
    t = t.replace(/([.?!]\s+|\n)([a-z])/g, function(m,p,c){ return p + c.toUpperCase(); });
    return t.trim();
  }
  function insert(text){
    if (!target || !target.isConnected) { stop(); return; }
    var s = target.selectionStart == null ? target.value.length : target.selectionStart;
    var e = target.selectionEnd == null ? target.value.length : target.selectionEnd;
    var before = target.value.slice(0, s);
    /* a new sentence after one that ended starts with a capital; mid-sentence it doesn't */
    if (before.trim() && !/[.?!\n]\s*$/.test(before)) text = text.replace(/^([A-Z])(?![A-Z])/, function(m){ return m.toLowerCase(); });
    var pad = before && !/\s$/.test(before) ? ' ' : '';
    target.value = before + pad + text + target.value.slice(e);
    var pos = s + pad.length + text.length;
    try { target.setSelectionRange(pos, pos); } catch (x) {}
    target.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function paint(){
    if (!BAR) return;
    var b = BAR.querySelector('.dictbtn'); b.classList.toggle('rec', on);
    b.querySelector('.lbl').textContent = on ? 'Stop dictating' : 'Dictate';
  }
  function stop(){ on = false; if (rec) { try { rec.stop(); } catch (x) {} } paint(); var a = document.activeElement; if (BAR && !(a && a.matches && a.matches(SCOPE))) BAR.hidden = true; }
  function start(){
    if (!target || !target.isConnected) { var n = BAR.querySelector('.dict-hint'); n.hidden = false; setTimeout(function(){ n.hidden = true; }, 2600); return; }
    if (!rec) {
      rec = new SR(); rec.continuous = true; rec.interimResults = false; rec.lang = LANG;
      rec.onresult = function(ev){
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          if (!ev.results[i].isFinal) continue;
          var t = punctuate(ev.results[i][0].transcript.trim()); if (!t) continue;
          /* only the punctuation you say: no full stop added when you pause (Ramy, 18 Oct 2026) */
          insert(/\n$/.test(t) ? t : t + ' ');
        }
      };
      rec.onend = function(){ if (on && target && target.isConnected) { try { rec.start(); } catch (x) {} } else { on = false; paint(); } };
      rec.onerror = function(ev){ if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') { on = false; paint(); } };
    }
    rec.lang = LANG; target.setAttribute('lang', LANG); target.focus();
    on = true; try { rec.start(); } catch (x) {}
    paint();
  }
  /* opts.under (24 Nov 2026, Ramy: "the dictate button ... is covering the comment box. It should sit at the bottom"):
     the bar is not fixed to the corner of the screen but sits just under the box being written in, at its right. */
  var UNDER = false;
  function place(t){
    if (!UNDER || !BAR || !t || !t.isConnected) return;
    if (BAR.previousElementSibling !== t) t.insertAdjacentElement('afterend', BAR);
  }
  function bar(scope, opts){
    if (!OK || BAR) return;
    UNDER = !!(opts && opts.under);
    /* tutors only (16 Nov 2026): a trainee or a student gets no dictation, as they get no spell check */
    try { if (window.HubStore && (HubStore.isTrainee() || HubStore.isVolunteer())) return; } catch (e) {}
    SCOPE = scope || 'textarea';
    BAR = document.createElement('div'); BAR.className = 'dictbar' + (UNDER ? ' dict-under' : '');
    BAR.innerHTML = '<span class="dict-hint" hidden>Click into a box first</span>' +
      '<select title="Dictation language: English (UK), (US) or (Australia)" aria-label="Dictation language"><option value="en-GB">UK</option><option value="en-US">US</option><option value="en-AU">AU</option></select>' +
      '<button type="button" class="dictbtn" title="Say the punctuation: comma, full stop, question mark, colon, dash, open bracket, close bracket, new line, new paragraph"><span class="dot"></span><span class="lbl">Dictate</span></button>';
    var sel = BAR.querySelector('select'); sel.value = LANG;
    sel.addEventListener('change', function(){ LANG = sel.value; if (rec) rec.lang = LANG; if (target) target.setAttribute('lang', LANG); if (on) { rec.stop(); setTimeout(function(){ try { rec.start(); } catch (x) {} }, 250); } });
    var btn = BAR.querySelector('.dictbtn');
    btn.addEventListener('mousedown', function(e){ e.preventDefault(); });   /* the box keeps its cursor */
    btn.addEventListener('click', function(){ if (on) stop(); else start(); });
    document.body.appendChild(BAR);
    /* It shows only while you are in a box it writes into, or while it is
       listening (Ramy, 19 Oct 2026: it sat on Save & return). */
    BAR.hidden = true;
    document.addEventListener('focusin', function(e){
      var t = e.target; if (!t.matches || !t.matches(SCOPE)) return;
      if (on && target !== t) { target = t; t.setAttribute('lang', LANG); } else target = t;
      place(t);
      BAR.hidden = false;
    });
    document.addEventListener('focusout', function(){
      setTimeout(function(){ var a = document.activeElement; if (!on && !(a && a.matches && a.matches(SCOPE)) && !(a && BAR.contains(a))) BAR.hidden = true; }, 150);
    });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && on) stop(); }, true);
  }
  if (OK) {
    var st = document.createElement('style');
    st.textContent = '.dictbar .dict-hint{font:600 0.78rem Karla,sans-serif; color:var(--ink); background:var(--paper); border:1px solid var(--sand-line); border-radius:12px; padding:6px 10px;}' +
      '.dictbar .dict-hint[hidden]{display:none;} .dictbar[hidden]{display:none !important;}' +
      '.dictbar.dict-under{position:static !important; inset:auto !important; justify-content:flex-end; margin:6px 0 0; z-index:auto;}' +
      '.dictbar.dict-under select{width:auto !important; flex:none; min-width:0;} .dictbar.dict-under .dictbtn{flex:none;}';
    (document.head || document.documentElement).appendChild(st);
  }
  window.hubMic = { ok: OK, bar: bar, stop: stop };
})();

/* ---- PHONEMIC SYMBOLS, FROM THE SLASH (Ramy, 11 Nov 2026: "not just LRT, but also FOL, LSRT, like it's just
   there ... maybe the trainer feedback"; and the same night, of the pill this first shipped as: "a pill that is sort
   of hovering around. Something subtle. Bit more clever"). Phonemic script sits between two slashes, so the slash is
   the switch: type / and carry on with ordinary letters, and the box's own bottom edge offers what the last letter
   could be (o: ɒ ɔː əʊ ɔɪ). Click one or press its number and the letter becomes the symbol; the closing / puts the
   strip away. A small /ə/ tab on the box's top edge opens the whole set for anyone who does not know the slash.
   Nothing shows until a box has the cursor. hubIPA.bar(scope) switches it on for a page; the look is .ipa* in
   hub-house.css. Works in a textarea and in the feedback form's contenteditable points. */
(function(){
  var SETS = [['Vowels','iː ɪ e æ ɑː ɒ ɔː ʊ uː ʌ ɜː ə'], ['Diphthongs','eɪ aɪ ɔɪ əʊ oʊ aʊ ɪə eə ʊə'], ['Consonants','p b t d k ɡ f v θ ð s z ʃ ʒ h m n ŋ l r j w tʃ dʒ'], ['Marks','ˈ ˌ ː / . ‿']];
  var KIN = { a:'æ ɑː ʌ ə aɪ aʊ', e:'e ɜː ə eɪ eə', i:'ɪ iː aɪ ɪə', o:'ɒ ɔː əʊ ɔɪ', u:'ʊ uː ʌ ʊə', s:'ʃ', z:'ʒ', t:'θ ð tʃ', d:'ð dʒ', n:'ŋ', c:'tʃ k', j:'dʒ j', g:'ɡ ŋ dʒ', y:'j', "'":'ˈ ˌ', '’':'ˈ ˌ', ':':'ː' };
  var SCOPE = null, target = null, STRIP = null, KEY = null, all = false, byKey = false, shut = false, RO = null;
  var isBox = function(e){ return e && e.value != null; };
  /* the words on this line, up to the cursor */
  function before(){
    if (!target) return '';
    if (isBox(target)) { var v = target.value.slice(0, target.selectionStart == null ? target.value.length : target.selectionStart); return v.slice(v.lastIndexOf('\n') + 1); }
    var sel = window.getSelection(); if (!sel.rangeCount || !target.contains(sel.anchorNode)) return '';
    var r = sel.getRangeAt(0).cloneRange(); r.collapse(true); r.setStart(target, 0); var t = r.toString(); return t.slice(t.lastIndexOf('\n') + 1);
  }
  /* is the cursor between two slashes? A slash opens only at the start of a line or after a space or an opening mark, so "and/or" is left alone. */
  function inside(line){ var open = false; for (var i = 0; i < line.length; i++) { if (line[i] !== '/') continue; if (open) open = false; else if (i === 0 || /[\s(\[“"‘:;,=]/.test(line[i - 1])) open = true; } return open; }
  function put(sym, swap){
    if (!target || !target.isConnected) return;
    target.focus();
    if (swap) { if (isBox(target)) { var s = target.selectionStart; target.setSelectionRange(Math.max(0, s - 1), target.selectionEnd); } else { try { window.getSelection().modify('extend', 'backward', 'character'); } catch (x) {} } }
    var done = false; try { done = document.execCommand('insertText', false, sym); } catch (x) {}   /* keeps undo, and the page's own input handlers save it */
    if (!done && isBox(target)) { var a = target.selectionStart, z = target.selectionEnd; target.value = target.value.slice(0, a) + sym + target.value.slice(z); try { target.setSelectionRange(a + sym.length, a + sym.length); } catch (x) {} target.dispatchEvent(new Event('input', { bubbles: true })); }
  }
  function place(){
    if (!target || !target.isConnected) return;
    var r = target.getBoundingClientRect(), x = window.scrollX, y = window.scrollY;
    KEY.style.left = Math.round(r.right + x - KEY.offsetWidth - 12) + 'px'; KEY.style.top = Math.round(r.top + y - KEY.offsetHeight / 2) + 'px';
    if (STRIP.hidden) return;
    STRIP.style.left = Math.round(r.left + x) + 'px'; STRIP.style.top = Math.round(r.bottom + y - 1) + 'px'; STRIP.style.width = Math.round(r.width) + 'px';
    /* never under the page's bottom bar or off the screen: the page moves up */
    /* the floor is the top of whatever is fixed at the foot of the page: the bottom bar, and Dictate, which floats above it
       (11 Nov 2026: on a phone the Marks row sat behind Dictate). The full set is cut to the room there is, and scrolls inside. */
    var floor = window.innerHeight;
    ['.actionbar', '.dictbar'].forEach(function(q){ var el = document.querySelector(q); if (!el || getComputedStyle(el).position !== 'fixed') return; var b = el.getBoundingClientRect(); if (b.height > 0 && b.top > window.innerHeight / 2) floor = Math.min(floor, b.top); });
    floor -= 10;
    STRIP.style.maxHeight = STRIP.classList.contains('full') ? Math.max(150, Math.round(floor - 70 - r.height)) + 'px' : '';
    var over = STRIP.getBoundingClientRect().bottom - floor; if (over > 0) window.scrollBy(0, Math.min(over, Math.max(0, r.top - 70)));
  }
  function paint(){
    if (!STRIP) return;
    var line = before(), on = inside(line); if (!on) shut = false;
    var show = !!target && (byKey || (on && !shut));
    if (target) target.classList.toggle('ipa-open', show);
    STRIP.hidden = !show; KEY.classList.toggle('on', show && byKey);
    if (!show) { all = false; place(); return; }
    var full = byKey || all, last = line.slice(-1).toLowerCase(), kin = on && !byKey ? (KIN[last] || '').split(' ').filter(Boolean) : [];
    var h = '';
    if (full) h = SETS.map(function(g){ return '<span class="ipagrp"><span class="ipalbl">' + g[0] + '</span>' + g[1].split(' ').map(function(x){ return '<button type="button" class="ipasym"' + (kin.indexOf(x) > -1 ? ' data-swap="1"' : '') + ' tabindex="-1">' + x + '</button>'; })   /* reached from the slash, a symbol the last letter could be takes that letter's place */.join('') + '</span>'; }).join('') +
      (byKey ? '<span class="ipasay ipatip">Quicker: type / and carry on typing. Lite offers the symbols as you go.</span>' : '<button type="button" class="ipamore" tabindex="-1">Fewer</button>');
    else h = '<span class="ipasay">' + (kin.length ? '“' + last + '” could be' : 'Type as you would. The symbols appear here.') + '</span>' +
      kin.map(function(x, i){ return '<button type="button" class="ipasym" data-swap="1" tabindex="-1">' + x + '<kbd>' + (i + 1) + '</kbd></button>'; }).join('') + '<button type="button" class="ipamore" tabindex="-1">All symbols</button>';
    if (STRIP.dataset.h !== h) { STRIP.innerHTML = h; STRIP.dataset.h = h; }
    STRIP.classList.toggle('full', full);
    place();
  }
  /* A TUTOR'S WORD, TRANSCRIBED (Ramy, 20 Nov 2026: "if you open a slash and then you start typing inside ... it should just
     automatically be transcribed phonetically for the trainers. But for the trainees, then it will open the chart and then make
     some suggestions as it is now"). For a tutor, closing the slash after plain words (/water/) puts the British transcription in
     their place (/ˈwɔːtə/), from library/ipa-en.json (Britfone, MIT; see library/ipa-en-LICENSE.txt). A word the dictionary does
     not know leaves the whole thing as typed. Cmd+Z puts the words back. Trainees keep the chart and the suggestions. */
  var DICT = null, DICT_ASKED = false;
  var HERE_IPA = (function(){ var s = document.currentScript && document.currentScript.src; return s ? s.replace(/[?#].*$/, '').replace(/[^\/]*$/, '') : ''; })();
  function tutor(){ try { return !!(window.HubStore && HubStore.isTutor && HubStore.isTutor()); } catch (e) { return false; } }
  function wantDict(){ if (DICT_ASKED || !tutor()) return; DICT_ASKED = true;
    fetch(HERE_IPA + 'library/ipa-en.json').then(function(r){ return r.ok ? r.json() : null; }).then(function(d){ if (d) DICT = d; }).catch(function(){}); }
  var CONTR = { "'ve": 'v', "'m": 'm', "'s": 'z', "'ll": 'l', "'d": 'd', "'re": 'ə' };
  function sayWord(w){
    w = String(w || '').toLowerCase().replace(/[’‘]/g, "'").replace(/^[^a-z']+|[^a-z']+$/g, '');
    if (!w) return null; if (DICT[w]) return DICT[w];
    var m = w.match(/^(.+)('ve|'m|'s|'ll|'d|'re)$/); if (m && DICT[m[1]]) return DICT[m[1]] + CONTR[m[2]];
    return null;
  }
  function transcribe(){
    if (!DICT || !target) return;
    var line = before(); if (line.slice(-1) !== '/') return;
    var prior = line.slice(0, -1), openAt = -1, open = false;
    for (var i = 0; i < prior.length; i++) { if (prior[i] !== '/') continue; if (open) open = false; else if (i === 0 || /[\s(\[“"‘:;,=]/.test(prior[i - 1])) { open = true; openAt = i; } }
    if (!open) return;
    var inner = prior.slice(openAt + 1);
    if (!inner.trim() || /\s$/.test(inner) || /[^\x00-\x7f’‘]/.test(inner)) return;   /* already in symbols, or nothing to say */
    var words = inner.trim().split(/\s+/), said = words.map(sayWord);
    if (said.some(function(x){ return !x; })) return;
    var text = said.join(' ');
    if (isBox(target)) {
      var end = target.selectionStart - 1, start = end - inner.length;
      target.setSelectionRange(start, end);
      var ok = false; try { ok = document.execCommand('insertText', false, text); } catch (x) {}
      if (!ok) { target.value = target.value.slice(0, start) + text + target.value.slice(end); target.dispatchEvent(new Event('input', { bubbles: true })); }
      var at = start + text.length + 1; try { target.setSelectionRange(at, at); } catch (x) {}
    } else {
      var sel = window.getSelection(); if (!sel.rangeCount) return;
      try { sel.modify('move', 'backward', 'character'); for (var k = 0; k < inner.length; k++) sel.modify('extend', 'backward', 'character'); } catch (x) { return; }
      try { document.execCommand('insertText', false, text); } catch (x) { return; }
      try { sel.modify('move', 'forward', 'character'); } catch (x) {}
    }
    shut = true; paint();
  }
  function leave(){ if (target) target.classList.remove('ipa-open'); target = null; byKey = false; all = false; shut = false; if (STRIP) STRIP.hidden = true; if (KEY) KEY.hidden = true; if (RO) RO.disconnect(); }
  function bar(scope){
    if (STRIP) return;
    SCOPE = scope || 'textarea';
    STRIP = document.createElement('div'); STRIP.className = 'ipastrip'; STRIP.hidden = true; STRIP.setAttribute('role', 'group'); STRIP.setAttribute('aria-label', 'Phonemic symbols');
    KEY = document.createElement('button'); KEY.type = 'button'; KEY.className = 'ipakey'; KEY.hidden = true; KEY.tabIndex = -1; KEY.textContent = '/ə/';
    KEY.title = 'Phonemic symbols. Or type / and carry on typing: Lite offers the symbols as you go.'; KEY.setAttribute('aria-label', 'Phonemic symbols');
    document.body.appendChild(STRIP); document.body.appendChild(KEY);
    [STRIP, KEY].forEach(function(el){ el.addEventListener('mousedown', function(e){ e.preventDefault(); }); });   /* the box keeps its cursor */
    KEY.addEventListener('click', function(){ byKey = !byKey; all = false; paint(); });
    STRIP.addEventListener('click', function(e){
      var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
      if (b.classList.contains('ipamore')) { all = !all; paint(); return; }
      put(b.firstChild.textContent, !!b.dataset.swap); paint();
    });
    if (window.ResizeObserver) RO = new ResizeObserver(function(){ place(); });
    document.addEventListener('focusin', function(e){
      var t = e.target; if (!t.matches || !t.matches(SCOPE) || t.disabled || t.readOnly) return;
      if (target && target !== t) leave();
      target = t; KEY.hidden = false; wantDict(); if (RO) { RO.disconnect(); RO.observe(t); } paint();
    });
    document.addEventListener('focusout', function(){ setTimeout(function(){ var a = document.activeElement; if (!(a && a.matches && a.matches(SCOPE))) leave(); }, 150); });
    document.addEventListener('input', function(e){ if (e.target === target) { all = false; if (DICT && e.inputType === 'insertText' && e.data === '/' && tutor()) { transcribe(); return; } paint(); } });
    document.addEventListener('selectionchange', function(){ if (target && document.activeElement === target) paint(); });
    document.addEventListener('keydown', function(e){
      if (!target || e.target !== target || STRIP.hidden) return;
      if (e.key === 'Escape') { shut = true; byKey = false; all = false; paint(); return; }
      if (/^[1-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey && !STRIP.classList.contains('full')) { var b = STRIP.querySelectorAll('button[data-swap]')[+e.key - 1]; if (b) { e.preventDefault(); put(b.firstChild.textContent, true); paint(); } }
    }, true);
    window.addEventListener('resize', place);
  }
  window.hubIPA = { bar: bar };
})();

/* THE DEMO IS VIEW ONLY (Ramy, 24 Oct 2026: "I want it to be view only. For
   everyone ... they can't download anything"). On a demo course (the demo
   clock is set) printing and downloading say so instead of happening: the
   print buttons, Cmd+P, a link marked download, a Drive download link and the
   files the pages build themselves (Word, PDF, spreadsheets). Each check is
   made at the moment of the click, so a page opened before the course
   settings arrived is still covered. The public pages (the offer card, the
   films) are never a course, so they are left alone. */
(function(){
  if (/\/(offer\.html|film\/|brand\/)/.test(location.pathname)) return;
  var MSG = 'This is a demo course. Printing and downloading are turned off.';
  function demo(){ try { return !!(window.hubDemoToday && window.hubDemoToday()); } catch (e) { return false; } }
  function say(msg){
    var t = document.getElementById('hubDemoLock');
    if (!t) {
      t = document.createElement('div'); t.id = 'hubDemoLock'; t.setAttribute('role', 'status');
      t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2000;max-width:calc(100vw - 32px);'
        + 'background:var(--ink,#1f1a14);color:var(--paper,#fdfcf9);font:600 0.88rem/1.4 Karla,sans-serif;padding:11px 18px;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.18);text-align:center;';
      document.body.appendChild(t);
    }
    t.textContent = msg || MSG; t.hidden = false;
    clearTimeout(say._t); say._t = setTimeout(function(){ t.hidden = true; }, 3200);
  }
  var st = document.createElement('style');
  st.textContent = '@media print{html.hub-demo-lock body > *{display:none !important;} html.hub-demo-lock body::before{content:"' + MSG + '";display:block;padding:40px;font:16px Karla,sans-serif;}}';
  (document.head || document.documentElement).appendChild(st);
  var realPrint = window.print;
  window.print = function(){ if (demo()) { say(); return; } return realPrint.apply(window, arguments); };
  window.addEventListener('beforeprint', function(){ document.documentElement.classList.toggle('hub-demo-lock', demo()); });
  function isDownload(a){ return !!a && (a.hasAttribute('download') || /export=download|drive\.usercontent\.google\.com\/download/.test(a.href || '')); }
  document.addEventListener('click', function(e){
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (isDownload(a) && demo()) { e.preventDefault(); e.stopPropagation(); say(); return; }
    /* The demo center's own documents are placeholders (drive.google.com/.../demo-...),
       and opened a Drive error (assessor walk, 24 Oct 2026). Say what would open. */
    /* Every link on the Course files card, too (Ramy, 25 Oct 2026): on the demo its rows are the center's own
       files, and one of them opened Cambridge's site instead of saying what it is. */
    if (a && demo() && a.closest && a.closest('.room.files') && a.target === '_blank') {
      e.preventDefault(); e.stopPropagation(); say('This is a demo course. On a real course this opens the file itself.'); return;
    }
    /* The demo's online rooms are made-up Zoom links that open nothing (Ramy, 25 Oct 2026: "Nothing happens"). */
    if (a && demo() && a.closest && a.closest('.rooms .rm, .online-rooms .or-join')) {
      e.preventDefault(); e.stopPropagation(); say('This is a demo course. On a real course this opens the online room.'); return;
    }
    /* The demo's people have made-up addresses (31 Oct 2026, walking C/1): an email link opened a mail to nobody. */
    if (a && demo() && /^mailto:/i.test(a.getAttribute('href') || '') && /\.example\b/i.test(a.getAttribute('href') || '')) {
      e.preventDefault(); e.stopPropagation(); say('This is a demo course, so no email is sent. On a real course this writes to them.'); return;
    }
    if (a && /drive\.google\.com\/drive\/folders\/demo-/.test(a.href || '') && demo()) {
      e.preventDefault(); e.stopPropagation(); say('This is a demo course. On a real course this opens the file itself.');
    }
  }, true);
  var realClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function(){ if (isDownload(this) && demo()) { say(); return; } return realClick.apply(this, arguments); };
  window.hubDemoLocked = demo; window.hubDemoSay = say;
})();

/* ---- A PRESENTATION COURSE (27 Oct 2026) ---------------------------------
   Ramy: "open a new course in front of everyone ... a tab on top that says fill in, and it would just fill in
   everything ... I want to see it live being filled in." A course made for a presentation (settings.presentToday)
   loads hub-present.js: the day it is, a switch to move the day, and Fill in on every page that has something to
   fill. Every other course never fetches it. */
(function(){
  var src0 = (document.currentScript && document.currentScript.src) || '';
  var base = src0.replace(/hub-shared\.js.*$/, '') || '';
  var ver = (src0.match(/[?&]v=([^&#]+)/) || [])[1] || String(Date.now()).slice(0, 8);   /* the page's own stamp, so a push reaches the room */
  function maybe(){
    try {
      if (window.HubPresent || document.getElementById('hubPresentJs')) return;
      var cs = JSON.parse(localStorage.getItem('connect_course_settings') || '{}') || {};
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(cs.presentToday || ''))) return;
      if (/\/(offer\.html|film\/|brand\/|cv\/)/.test(location.pathname)) return;
      var sc = document.createElement('script'); sc.id = 'hubPresentJs'; sc.src = base + 'hub-present.js?v=' + ver; sc.defer = true;
      document.head.appendChild(sc);
    } catch (e) {}
  }
  maybe();
  /* a trainee's first page can open before the course's settings arrive */
  document.addEventListener('hub:ready', maybe);
})();

/* BACK IS BACK (Ramy, 29 Oct 2026: "going back does not take me back to the door I came from ... it takes me back to the
   dashboard. If I want to go to the dashboard, I'll click on Tutor home. Back is back."). Any link on a page that says
   Back, or that is the page's back link (a.back, #back, #backLink), goes to the page this one was opened from, when that
   was a Lite page in this tab; the link's own address stays for a page opened fresh (a new tab, a bookmark, an email). 
   26 Nov 2026 ("stuck in a loop ... between the assignment and the tracker"): a named Back button (data-back) steps back
   too; the marking page's own Back steps back when it was opened from a Lite page, and its arrows replace. A Back that
   opens a page instead of stepping back makes a loop: the page it opens steps back into the one you left. */
(function () {
  /* THE WAY BACK IS KEPT BY LITE (Ramy, 2 Dec 2026: "I'm kind of in a loop between observation tasks and his portfolio. I
     can't go out"). Back used to step the browser's own history whenever the page had been opened from another Lite
     page. The browser's history is not always the way you came: a page that is the first in its tab has nothing behind
     it, and a Back that then opens its own page (the sheets' Back opens the portfolio) puts the page you left behind
     the new one, so the two Backs point at each other. Lite now keeps its own trail for the tab (sessionStorage
     hub:trail: the Lite pages opened, in order). Back goes to the page before this one on the trail, and the page you
     leave by Back comes OFF the trail, so no Back can ever lead to the page it was pressed on. With nothing on the
     trail before this page, the link goes where it says. The browser's own history is still used for the step when it
     agrees with the trail (the page keeps its scroll); otherwise the page is opened. */
  var KEY = 'hub:trail', FLAG = 'hub:trailBack';
  var here = function () { return location.pathname + location.search; };
  var read = function () { try { var t = JSON.parse(sessionStorage.getItem(KEY) || '[]'); return Array.isArray(t) ? t : []; } catch (e) { return []; } };
  var write = function (t) { try { sessionStorage.setItem(KEY, JSON.stringify(t.slice(-40))); } catch (e) {} };
  function arrive() {
    var t = read(), cur = here(), byBack = false;
    try { byBack = sessionStorage.getItem(FLAG) === '1'; sessionStorage.removeItem(FLAG); } catch (e) {}
    if (t[t.length - 1] === cur) return;                           /* the same page again: a reload, or Back landed where the trail said */
    var i = t.lastIndexOf(cur);
    if (byBack) t = i > -1 ? t.slice(0, i + 1) : [cur];            /* Back opened a page that was not behind this one: the trail starts again there */
    else if (t.length > 1 && t[t.length - 2] === cur) t.pop();     /* the browser's own back button */
    else t.push(cur);
    write(t);
  }
  arrive();
  window.addEventListener('pageshow', function (e) { if (e.persisted) arrive(); });   /* a page the browser kept and showed again */
  function before() { var t = read(); return t.length > 1 && t[t.length - 1] === here() ? t[t.length - 2] : ''; }
  /* does one step of the browser's history lead to that page? Only then is the browser's step used. */
  function browserAgrees(prev) {
    try {
      var nav = window.navigation;
      if (nav && nav.currentEntry && nav.entries) { var es = nav.entries(), k = nav.currentEntry.index; if (k < 1) return false; var u = new URL(es[k - 1].url); return u.origin === location.origin && u.pathname + u.search === prev; }
      if (window.history.length < 2 || !document.referrer) return false;
      var r = new URL(document.referrer); return r.origin === location.origin && r.pathname + r.search === prev;
    } catch (e) { return false; }
  }
  function isBack(a) {
    if (!a || a.tagName !== 'A') return false;
    if (a.id === 'hubAkBack') return false;   /* the assessor's pill goes to the pack, by name */
    if (a.id === 'mknAll' || a.id === 'mknAll2') return false;   /* the marking page's Back goes to where the marking was opened from, not to the trainee before (24 Nov 2026) */
    var t = (a.textContent || '').trim();
    return /^back$/i.test(t) || ((a.classList.contains('back') || a.id === 'back' || a.id === 'backLink' || a.hasAttribute('data-back')) && /^back\b/i.test(t));
  }
  /* a back link that names a place ("Back to dashboard") says Back when it goes back, so it never names the wrong place */
  function relabel() { if (!before()) return; document.querySelectorAll('a.back, a#back, a#backLink, a[data-back]').forEach(function (a) { if (a.id !== 'hubAkBack' && /^back to\b/i.test((a.textContent || '').trim())) a.textContent = 'Back'; }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', relabel); else relabel();
  setTimeout(relabel, 1500);
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!isBack(a)) return;
    var prev = before(), t = read();
    /* this page comes off the trail whichever way Back goes, and the next page is told it was reached by Back */
    if (t[t.length - 1] === here()) { t.pop(); write(t); }
    try { sessionStorage.setItem(FLAG, '1'); } catch (x) {}
    if (!prev) return;                                             /* nothing behind this page: the link goes where it says */
    e.preventDefault();
    /* window.history, never the bare name: a page with its own `history` (the feedback page's TP history) hid it, and Back did nothing */
    if (browserAgrees(prev)) window.history.back(); else location.href = prev;
  }, true);
  window.hubBackTrail = { before: before };
})();

/* A MODAL HOLDS THE KEYBOARD (1 Nov 2026, the role-by-role review's R7: opening a timetable session left focus on the
   tile behind it, and Shift+Tab walked out of the volunteer's information note while it stayed open). hubTrapFocus moves
   focus into the dialog, keeps Tab and Shift+Tab inside it, makes the rest of the page inert while it is open, closes on
   Escape when it can be closed, and gives focus back to whatever opened it. It returns the function that lets go. */
window.hubTrapFocus = function(dlg, opts){
  opts = opts || {};
  var back = document.activeElement, backSel = opts.backSel || '';
  var FOC = 'a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  var items = function(){ return Array.prototype.filter.call(dlg.querySelectorAll(FOC), function(e){ return e.offsetWidth || e.offsetHeight || e.getClientRects().length; }); };
  var top = dlg; while (top.parentElement && top.parentElement !== document.body) top = top.parentElement;
  var muted = Array.prototype.filter.call(document.body.children, function(e){
    /* the Connect demo's bar stays live over any dialog: the presenter moves between roles with it (3 Nov 2026) */
    return e !== top && e.id !== 'hpBar' && !e.inert && !e.hidden && e.tagName !== 'SCRIPT' && !(opts.keep && e.matches(opts.keep));
  });
  muted.forEach(function(e){ e.inert = true; });
  var first = (opts.focus && dlg.querySelector(opts.focus)) || items()[0];
  if (!first) { dlg.tabIndex = -1; first = dlg; }
  try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); }
  function key(e){
    if (e.key === 'Escape' && opts.onClose) { e.preventDefault(); opts.onClose(); return; }
    if (e.key !== 'Tab') return;
    var f = items(); if (!f.length) { e.preventDefault(); return; }
    var a = f[0], z = f[f.length - 1];
    if (!dlg.contains(document.activeElement)) { e.preventDefault(); a.focus(); }
    else if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  }
  document.addEventListener('keydown', key, true);
  var done = false;
  return function(){
    if (done) return; done = true;
    document.removeEventListener('keydown', key, true);
    muted.forEach(function(e){ e.inert = false; });
    /* a page that redraws as the dialog closes gets a moment first; if another dialog has opened by then, it keeps focus */
    setTimeout(function(){
      var a = document.activeElement; if (a && a !== document.body && a.closest && !dlg.contains(a) && a.closest('[aria-modal="true"]:not([hidden])')) return;
      var to = back && back.isConnected ? back : (backSel ? document.querySelector(backSel) : null);
      if (to && to.focus) try { to.focus({ preventScroll: true }); } catch (e) { to.focus(); }
    }, 0);
  };
};

/* THE DAY MOVES ON BY ITSELF (Ramy, 9 Nov 2026: "why can't the hero card update itself as the day progresses?"). A home
   left open all day kept the morning's card. hubAtBoundaries(fn) calls fn at each moment today's timetable changes what a
   card says: every session's start, a quarter of an hour before it, its end, and midnight, on the course's clock. A moment
   that passes while the tab is hidden runs when it is shown again. fn is never run while someone is typing: it waits for
   them to leave the box. */
window.hubAtBoundaries = function(fn){
  var timer = null, owed = false;
  function rd(k){ try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function now(){ return window.hubNow ? window.hubNow() : Date.now(); }
  function typing(){ var a = document.activeElement; return !!(a && (a.matches && a.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]), textarea, select, [contenteditable=""], [contenteditable=true]'))); }
  function next(){
    var cs = rd('connect_course_settings') || {}, tt = rd('connect_timetable_v1') || {}, tz = cs.timeZone || '';
    var today = window.hubToday ? window.hubToday() : new Date(now()).toISOString().slice(0, 10), t = now(), best = null;
    var at = function(hm){ if (!/^\d{1,2}:\d{2}/.test(String(hm || ''))) return null; if (window.hubZonedInstant && tz) { var v = window.hubZonedInstant(today, String(hm).slice(0, 5), tz); if (v != null) return v; } var p = today.split('-'), h = String(hm).split(':'); return new Date(+p[0], +p[1] - 1, +p[2], +h[0], +h[1] || 0).getTime(); };
    var d = (tt.days || []).filter(function(x){ return x && x.date === today; })[0];
    ((d && (d.sessions || d.slots)) || []).forEach(function(x){
      [at(x.s), at(x.s) != null ? at(x.s) - 15 * 60000 : null, at(x.e)].forEach(function(v){ if (v != null && v > t + 500 && (best == null || v < best)) best = v; });
    });
    var mid = new Date(t); mid.setHours(24, 0, 5, 0); if (best == null || mid.getTime() < best) best = mid.getTime();
    return best;
  }
  function fire(){ if (document.hidden) { owed = true; return; } if (typing()) { owed = true; return; } owed = false; try { fn(); } catch (e) {} schedule(); }
  function schedule(){ clearTimeout(timer); var b = next(); timer = setTimeout(fire, Math.min(Math.max(1000, b - now() + 1000), 6 * 3600000)); }
  document.addEventListener('visibilitychange', function(){ if (!document.hidden && owed) fire(); });
  document.addEventListener('focusout', function(){ if (owed) setTimeout(function(){ if (owed && !typing()) fire(); }, 300); });
  schedule();
};
/* the page itself, again: for a card that is drawn once, as the trainee's home is. The reader keeps their place. */
window.hubReloadAtBoundaries = function(){
  try { var y = sessionStorage.getItem('hub:keepY:' + location.pathname); if (y != null) { sessionStorage.removeItem('hub:keepY:' + location.pathname); window.addEventListener('load', function(){ setTimeout(function(){ window.scrollTo(0, +y || 0); }, 50); }); } } catch (e) {}
  window.hubAtBoundaries(function(){ try { sessionStorage.setItem('hub:keepY:' + location.pathname, String(window.scrollY || 0)); } catch (e) {} location.reload(); });
};

/* A POOL SET ARRIVES COMPLETE (10 Nov 2026). Ramy: "the audio for the TP points and the pages should just be there ...
   they inherit the whole thing. It's a set." The Pool's public file carries the writing and NAMES each page and track;
   the store hands a tutor the same set with the pages and recordings behind those names (store v209, op poolSet).
   This lays one over the other: a page gets its file where the book and page number agree, a track line gets its
   link where the track's name agrees, a teaching day gets its one PDF. Nothing written is touched and nothing is
   added that the public copy does not already name, so a set and its library copy drifting apart costs a missing
   page, never a wrong one. `hubPoolTake` is the whole act for a page: ask the store, lay it over, say how much
   came. An older store, or no connection, answers nothing and the set arrives as it always did, to be pointed at
   the centre's own PDF. */
window.hubPoolFill = function(got, full){
  var n = { pages: 0, tracks: 0, wanted: 0 };
  if (!got || !got.sessions) return n;
  var name = function(line){ return String(line || '').split('|')[0].trim().toLowerCase(); };
  Object.keys(got.sessions).forEach(function(k){
    var a = got.sessions[k] || {}, b = (full && full.sessions && full.sessions[k]) || {};
    if (b.dayPdf && b.dayPdf.url && !(a.dayPdf && a.dayPdf.url)) a.dayPdf = JSON.parse(JSON.stringify(b.dayPdf));
    (a.slots || []).forEach(function(sl, i){
      var fs = (b.slots || [])[i] || {};
      if (!sl) return;
      (sl.files || []).forEach(function(f){
        if (!f || f.url) return;
        n.wanted++;
        var m = (fs.files || []).filter(function(x){ return x && x.url && ((f.src && x.src === f.src && String(x.page) === String(f.page)) || (f.name && x.name === f.name)); })[0];
        if (m) { f.url = m.url; n.pages++; }
      });
      var theirs = String(fs.tracks || '').split('\n').map(function(x){ return x.trim(); }).filter(Boolean);
      var lines = String(sl.tracks || '').split('\n');
      var changed = false;
      lines = lines.map(function(line){
        if (!line.trim() || /https?:\/\//.test(line)) return line;
        n.wanted++;
        var m = theirs.filter(function(x){ return /https?:\/\//.test(x) && name(x) === name(line); })[0];
        if (!m) return line;
        n.tracks++; changed = true; return m;
      });
      if (changed) sl.tracks = lines.join('\n');
    });
  });
  return n;
};
window.hubPoolTake = function(got, libId){
  var S = window.HubStore;
  if (!S || !S.poolSet || !got) return Promise.resolve({ pages: 0, tracks: 0, wanted: 0, asked: false });
  return S.poolSet(libId).then(function(r){
    var full = r && r.found && r.data ? r.data : null;
    var n = window.hubPoolFill(got, full); n.asked = !!full; return n;
  }, function(){ return { pages: 0, tracks: 0, wanted: 0, asked: false }; });
};

/* A SET TAKEN BEFORE SETS ARRIVED COMPLETE IS MENDED WHEN A TUTOR OPENS TP POINTS (14 Nov 2026). C/21's two sets were
   taken days before 10 Nov, so their track lines were names with no file, and every trainee's card sent them to the
   whole book's audio folder (Ramy, on Maya's card: "why is Maya's audio leading to the entire book's audio?"). For each
   Pool set on the course that still names a page or a track with nothing behind it, ask the store once and lay the
   library's copy over it (hubPoolTake); then give the dealt cards their track links, where a card is still that
   lesson (the same place in the set, the same track names). Only what is empty is filled. Answers how many things
   were filled, so the page saves only when something was. */
window.hubCarryTracks = function(P, lib){
  var n = 0; if (!P || !P.groups || !lib) return 0;
  var names = function(t){ return String(t || '').split('\n').map(function(l){ return l.split('|')[0].trim().toLowerCase(); }).filter(Boolean).join('\n'); };
  var mend = function(cell){
    if (!cell || !cell.audio) return;
    var u = String(cell.audio.url || ''); if (!u.trim() || /https?:\/\//.test(u)) return;
    var m = /^(\d+[AB])\s*·\s*(\d)$/.exec(String(cell.from || '')); if (!m) return;
    Object.keys(lib).some(function(k){
      var sl = (((lib[k] || {}).sessions || {})[m[1]] || {}).slots; sl = sl && sl[+m[2] - 1];
      var t = sl && String(sl.tracks || '');
      if (!t || !/https?:\/\//.test(t) || names(t) !== names(u)) return false;
      cell.audio.url = t.trim(); n++; return true;
    });
  };
  Object.keys(P.groups).forEach(function(g){ Object.keys(P.groups[g] || {}).forEach(function(tk){ var row = P.groups[g][tk] || {};
    Object.keys(row).forEach(function(key){ if (key === 'un') Object.keys(row.un || {}).forEach(function(x){ mend(row.un[x]); }); else mend(row[key]); }); }); });
  return n;
};
window.hubPoolMend = function(P){
  var lib = P && P.set && P.set.library; if (!lib) return Promise.resolve(0);
  var bare = function(S){ return Object.keys(S.sessions || {}).some(function(k){ return ((S.sessions[k] || {}).slots || []).some(function(sl){
    return sl && (String(sl.tracks || '').split('\n').some(function(l){ return l.trim() && !/https?:\/\//.test(l); }) || (sl.files || []).some(function(f){ return f && !f.url; })); }); }); };
  var ids = Object.keys(lib).filter(function(k){ var S = lib[k]; return S && !S.own && /^s\d{1,3}$/.test(String(S.from || '')) && bare(S); });
  return Promise.all(ids.map(function(k){ return window.hubPoolTake(lib[k], lib[k].from); })).then(function(rs){
    var n = 0; rs.forEach(function(r){ n += (r.pages || 0) + (r.tracks || 0); });
    return n + window.hubCarryTracks(P, lib);
  }, function(){ return 0; });
};

/* SKIP TO MAIN CONTENT (accessibility pass, 12 Nov 2026). The first Tab on any page shows a link that jumps past the
   header to the page's heading; Course admin is long and its header has a dozen stops. Unseen until it has focus. */
(function(){
  function add(){
    if (document.getElementById('hubSkip') || !document.body) return;
    var h = document.querySelector('main h1, h1, main, .wrap h2'); if (!h) return;
    if (!h.id) h.id = 'hubMain'; if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
    var st = document.createElement('style');
    st.textContent = '#hubSkip{position:fixed;left:12px;top:-60px;z-index:9999;padding:13px 18px;min-height:44px;box-sizing:border-box;border-radius:10px;background:var(--a-forest,#1E3B2F);color:#fff;font:700 15px Karla,sans-serif;text-decoration:none;transition:top .12s ease;}#hubSkip:focus{top:12px;outline:3px solid var(--a-gold-ink,#B8862E);outline-offset:2px;}#' + h.id + ':focus{outline:none;}@media print{#hubSkip{display:none;}}';
    document.head.appendChild(st);
    var a = document.createElement('a'); a.id = 'hubSkip'; a.href = '#' + h.id; a.textContent = 'Skip to main content';
    a.addEventListener('click', function(e){ e.preventDefault(); var t = document.getElementById(h.id); if (t) { t.focus(); t.scrollIntoView({ block: 'start' }); } });
    document.body.insertBefore(a, document.body.firstChild);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
  document.addEventListener('hub:ready', function(){ setTimeout(add, 60); });
})();

/* ---- BACK STAYS WITH THE SCREEN ON THE LONG FORMS (Ramy, 21 Nov 2026: "with the long forms ... do you think Back should
   sort of stay on top with the screen, the same way Dictate and Typing stay with the screen without obstructing
   anything? ... make sure it's quiet"). On the lesson plan, the self-evaluation, the TP feedback, the assignment, the
   marking screen, the observation sheet and the CELTA 5 (added 22 Nov 2026: "It's also a long document"), Course admin and the assessor pack (added 3 Dec 2026: "especially with the settings, because it's quite a long one"), the page's own Back link keeps its place at the top left as the page
   scrolls: a small pale pill, no shadow, the same words and the same door. Short pages are left as they were. In the
   Trainee view it sits under that view's strip. Not printed. */
(function(){
  if (!/\/(1_trainee_plan_and_analysis|2_trainee_self_evaluation|3_tutor_feedback|9_assignment_submission|10_tutor_assignment_marking|18_observation_tasks|20_celta5|6_centre_admin_dashboard|12_assessor_pack)\.html$/.test(location.pathname)) return;
  try {
    /* THE WORDS AT THE TOP, AN ARROW ONCE YOU SCROLL (Ramy, 21 Nov 2026: "When you get to the top, it will be back. When
       you start scrolling down, it turns into an arrow"; the arrow is his own exception to no arrows on labels: "we can
       violate the arrow rule"). At the top of the page the link is exactly as it always was. Scrolled, it stays at the
       top left as a small pale pill holding an arrow; its words stay as its name for a screen reader and its tooltip. */
    var st = document.createElement('style');
    st.textContent = '.back{position:sticky !important; top:var(--back-top, 8px) !important; z-index:40;}'
      + ' .back .bk-a{display:none;}'
      + ' html.back-stuck .back{padding:6px 8px; line-height:0; border-radius:999px; background:rgba(255,255,255,.86); border:1px solid var(--sand-line, #ddd6c8); -webkit-backdrop-filter:blur(4px); backdrop-filter:blur(4px);}'
      + ' html.back-stuck .back .bk-w{display:none;} html.back-stuck .back .bk-a{display:block;}'
      + ' @media print{ .back{display:none !important;} }';
    document.head.appendChild(st);
    var ARROW = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block"><path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/></svg>';
    /* a page that rewrites the link's words later is dressed again, with the new words */
    var dress = function(){ [].forEach.call(document.querySelectorAll('.back'), function(a){ if (a.querySelector('.bk-a')) return;
      var words = (a.textContent || '').trim() || 'Back'; a.setAttribute('aria-label', words); a.title = words;
      a.innerHTML = '<span class="bk-w"></span><span class="bk-a">' + ARROW + '</span>'; a.querySelector('.bk-w').textContent = words; }); };
    var stuck = function(){ document.documentElement.classList.toggle('back-stuck', (window.scrollY || 0) > 70); };
    var fit = function(){ dress(); stuck(); var b = document.getElementById('hubTraineeView'); document.documentElement.style.setProperty('--back-top', ((b ? b.offsetHeight : 0) + 8) + 'px'); };
    window.addEventListener('scroll', stuck, { passive: true });
    fit(); document.addEventListener('DOMContentLoaded', fit); document.addEventListener('hub:ready', fit); window.addEventListener('resize', fit); setTimeout(fit, 1500);
  } catch (e) {}
})();

/* ---- A RETURNED TP, READ BY A TUTOR OR THE ASSESSOR, IN LABELLED PARTS (Ramy, 21 Nov 2026: the assessor's view "looks
   nice, looks colorful, but I can't tell anything from it ... can we make it look a bit more organized or just easier
   to tell what's what"; mock-up shown, "build it"). The stored document is one long run: the tutor's feedback, the
   lesson plan and its procedure, the language analysis, the self-evaluation. On the screen it is laid out as numbered
   parts, the feedback open and the rest a click away, under one line that says what this TP is: the grade, the TP,
   the date, the tutor, how many strengths and action points, whether the self-evaluation is in. Everything in that
   line is read from the document itself. THE RECORD IS NOT CHANGED: the stored document, the PDF in the portfolio
   folder and what the trainee received are as they were, and on paper every part prints open, under its own heading,
   exactly as before. hubTpParts(el) lays out one document element; calling it twice does nothing the second time. */
window.hubTpParts = function(doc){
  try {
    if (!doc || doc.dataset.tpParts) return;
    var h0 = doc.querySelector('h1'); if (!h0) return;
    var root = h0.parentNode;
    var heads = [].filter.call(root.children, function(x){ return x.tagName === 'H1'; });
    if (heads.length < 2) return;   /* one part only: nothing to tell apart */
    doc.dataset.tpParts = '1';
    if (!document.getElementById('tpPartsCss')) {
      var st = document.createElement('style'); st.id = 'tpPartsCss';
      st.textContent = '.tp-part{border:1px solid var(--sand-line, #d9cfba); border-radius:12px; margin:0 0 12px; background:var(--paper, #fffdf8); overflow:hidden;}'
        + ' .tp-part > summary{list-style:none; cursor:pointer; display:flex; align-items:center; gap:12px; padding:12px 18px; font:700 1.05rem Newsreader,Georgia,serif; color:var(--a-forest, #1E3B2F); background:var(--sand-deep, #f3eadb);}'
        + ' .tp-part > summary::-webkit-details-marker{display:none;}'
        + ' .tp-part > summary .n{flex:none; width:26px; height:26px; border-radius:50%; background:var(--a-forest, #1E3B2F); color:#fff; font:700 .8rem Karla,sans-serif; display:inline-flex; align-items:center; justify-content:center;}'
        + ' .tp-part > summary .oc{margin-left:auto; font:600 .78rem Karla,sans-serif; color:var(--grey, #6b6558);}'
        + ' .tp-part[open] > summary .oc::after{content:"Hide";} .tp-part:not([open]) > summary .oc::after{content:"Open";}'
        + ' .tp-part > summary:focus-visible{outline:2px solid var(--gold-lifted, #c9a227); outline-offset:-2px;}'
        + ' .tp-part > .in{padding:14px 18px 18px; overflow-x:auto;} .tp-part > .in > h1{display:none;}'
        + ' .tp-sum{display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin:0 0 14px;}'
        + ' .tp-sum span{font:600 .84rem Karla,sans-serif; color:var(--ink, #3a362f); padding:5px 12px; border-radius:999px; background:#fff; border:1px solid var(--sand-line, #d9cfba);}'
        + ' .tp-sum span.g{background:var(--a-forest, #1E3B2F); color:#fff; border-color:var(--a-forest, #1E3B2F);} .tp-sum span.g.wrong{background:#A33227; border-color:#A33227;}'
        + ' @media (max-width:600px){ .tp-part > summary{padding:11px 13px; font-size:.98rem;} .tp-part > .in{padding:12px 12px 14px;} }'
        + ' @media print{ .tp-sum, .tp-part > summary{display:none !important;} .tp-part{border:0; border-radius:0; margin:0; background:none; overflow:visible;} .tp-part > .in{padding:0; overflow:visible;} .tp-part > .in > h1{display:block;} }';
      document.head.appendChild(st);
      /* on paper every part is open, as the document always printed */
      var was = [];
      window.addEventListener('beforeprint', function(){ was = [].map.call(document.querySelectorAll('details.tp-part'), function(d){ var o = d.open; d.open = true; return [d, o]; }); });
      window.addEventListener('afterprint', function(){ was.forEach(function(x){ x[0].open = x[1]; }); was = []; });
    }
    var NAMES = [[/tutor.s feedback/i, 'Tutor’s feedback'], [/^lesson plan/i, 'Lesson plan and procedure'], [/analysis/i, 'Language analysis'], [/self.?evaluation/i, 'Self-evaluation']];
    var text = function(x){ return String((x && x.textContent) || '').replace(/\s+/g, ' ').trim(); };
    /* the line on top, from the document's own words */
    var bits = [], grade = '', fbEnd = heads[1];
    var inFeedback = function(el){ return !!(el.compareDocumentPosition(fbEnd) & Node.DOCUMENT_POSITION_FOLLOWING); };
    [].forEach.call(root.querySelectorAll('p'), function(p){ var m = text(p).match(/^Lesson grade at this stage of the course:\s*(.+)$/); if (m && inFeedback(p) && !/^[—-]$/.test(m[1])) grade = m[1]; });
    var band = {}; var t0 = null;
    [].some.call(root.querySelectorAll('table'), function(t){ if (inFeedback(t)) { t0 = t; return true; } return false; });
    if (t0) [].forEach.call(t0.querySelectorAll('td, th'), function(c){ var kids = c.children; if (kids.length >= 2) band[text(kids[0]).toLowerCase()] = text(kids[kids.length - 1]); });
    var count = function(re){ var n = 0; [].forEach.call(root.querySelectorAll('tr'), function(r){ var c = r.children; if (c.length < 2 || !inFeedback(r) || !re.test(text(c[0]))) return;
      var li = c[1].querySelectorAll('li').length; n += li || (text(c[1]) ? 1 : 0); }); return n; };
    var nS = count(/^Strengths in/i), nA = count(/^Action points in/i);
    var hasSelf = heads.some(function(h){ return /self.?evaluation/i.test(text(h)); });
    var esc = function(x){ return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
    if (grade) bits.push('<span class="g' + (/^not/i.test(grade) ? ' wrong' : '') + '">' + esc(grade) + '</span>');
    if (band.tp) bits.push('<span>' + esc(band.tp) + '</span>');
    if (band.date) bits.push('<span>' + esc(band.date) + '</span>');
    if (band.tutor) bits.push('<span>' + esc(band.tutor) + '</span>');
    bits.push('<span>' + nS + (nS === 1 ? ' strength' : ' strengths') + '</span>');
    bits.push('<span>' + nA + (nA === 1 ? ' action point' : ' action points') + '</span>');
    bits.push('<span>' + (hasSelf ? 'Self-evaluation in' : 'No self-evaluation in this document') + '</span>');
    var sum = document.createElement('div'); sum.className = 'tp-sum'; sum.innerHTML = bits.join('');
    root.insertBefore(sum, heads[0]);
    /* the parts: each heading and everything up to the next one */
    var cur = null, n = 0;
    [].slice.call(root.childNodes).forEach(function(k){
      if (k === sum) return;
      if (k.nodeType === 1 && k.tagName === 'H1') { n++;
        var nm = (NAMES.filter(function(x){ return x[0].test(text(k)); })[0] || [0, text(k)])[1];
        cur = document.createElement('details'); cur.className = 'tp-part'; if (n === 1) cur.open = true;
        var sm = document.createElement('summary'); sm.innerHTML = '<span class="n">' + n + '</span><span class="nm"></span><span class="oc"></span>'; sm.querySelector('.nm').textContent = nm;
        var inner = document.createElement('div'); inner.className = 'in';
        cur.appendChild(sm); cur.appendChild(inner); root.insertBefore(cur, k); }
      if (cur) cur.lastChild.appendChild(k);
    });
  } catch (e) {}
};

/* TP7 & TP8 MATERIAL: WHICH LESSONS A TRAINEE IS OFFERED (Ramy, 26 Nov 2026). "We would like to encourage them to choose
   a new skill or a new language that they haven't taught yet ... 3 options of a new skill ... or 3 options of new
   language ... per trainee", "it doesn't have to come from the same book", and "Lite should be able to do it on its
   own". From the Pool sets at the level of the class the group teaches TP7 in, leaving out the books the course already
   uses and any lesson built on an earlier one (library/follows.json), three lessons for the language aims the trainee has
   not taught and three for the skills they have not taught. When every aim of a kind has been taught, the least taught.
   Spread across books, and across the group, so two trainees seldom meet the same lesson.
   in:  { trainees: [{ token, group, taught: ['Grammar', ...] }], level(group) -> 'Upper-intermediate', sets: { sNN: set },
          skip: ['s9', ...], follows: {...} }
   out: { <token>: [{ k: 'sNN|3B|0', t: 'Functional language' }] } */
window.hubTp78Pick = function(o){
  var LANG = ['Grammar', 'Vocabulary', 'Functional language'], SKILL = ['Reading', 'Listening', 'Speaking', 'Writing'];
  var band = function(v){ var m = /\(([^)]+)\)/.exec(String(v || '')); return String(m ? m[1] : v || '').trim().toLowerCase(); };
  var hash = function(s){ var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  var used = {}, out = {};
  (o.trainees || []).forEach(function(t){
    var want = band(o.level(t.group)); if (!want) return;
    var sets = Object.keys(o.sets || {}).filter(function(id){ var S = o.sets[id]; return S && (o.skip || []).indexOf(id) === -1 && band(S.level) === want; });
    var cands = [];
    sets.forEach(function(id){ var S = o.sets[id], fol = (o.follows || {})[id] || {};
      Object.keys(S.sessions || {}).forEach(function(day){ ((S.sessions[day] || {}).slots || []).forEach(function(sl, i){
        if (!sl || fol[day + '.' + (i + 1)]) return;
        if (!(sl.files || []).some(function(f){ return f && f.url; })) return;
        cands.push({ k: id + '|' + day + '|' + i, t: sl.type || '', set: id }); }); }); });
    var count = {}; (t.taught || []).forEach(function(a){ count[a] = (count[a] || 0) + 1; });
    var pick = function(kind){
      var fresh = kind.filter(function(a){ return !count[a] || (t.failed || []).indexOf(a) !== -1; });
      var aims = fresh.length ? fresh : (function(){ var have = kind.filter(function(a){ return cands.some(function(c){ return c.t === a; }); }); var min = Math.min.apply(null, have.map(function(a){ return count[a] || 0; })); return have.filter(function(a){ return (count[a] || 0) === min; }); })();
      var pool = cands.filter(function(c){ return aims.indexOf(c.t) !== -1; })
        .sort(function(a, b){ return (used[a.k] || 0) - (used[b.k] || 0) || hash(t.token + a.k) - hash(t.token + b.k); });
      var got = [], books = {};
      for (var pass = 0; pass < 3 && got.length < 3; pass++) pool.forEach(function(c){
        if (got.length >= 3 || got.indexOf(c) !== -1) return;
        if (pass === 0 && books[c.set]) return;                       // a different book each, first
        if (pass === 0 && aims.length > 1 && got.some(function(g){ return g.t === c.t; }) && pool.some(function(x){ return got.indexOf(x) === -1 && !got.some(function(g){ return g.t === x.t; }); })) return;
        got.push(c); books[c.set] = 1; });
      /* Too few lessons for the new aim at this level (Group 1, 27 Nov 2026: two functional language lessons in the two
         pre-intermediate books that play): the rest of the three come from the aim of that kind taught least. */
      if (got.length < 3) {
        var rest = cands.filter(function(c){ return kind.indexOf(c.t) !== -1 && aims.indexOf(c.t) === -1 && got.indexOf(c) === -1; })
          .sort(function(a, b){ return (count[a.t] || 0) - (count[b.t] || 0) || (used[a.k] || 0) - (used[b.k] || 0) || hash(t.token + a.k) - hash(t.token + b.k); });
        while (got.length < 3 && rest.length) got.push(rest.shift());
      }
      got.forEach(function(c){ used[c.k] = (used[c.k] || 0) + 1; });
      return got.map(function(c){ return { k: c.k, t: c.t }; });
    };
    var list = pick(LANG).concat(pick(SKILL));
    if (list.length) out[t.token] = list;
  });
  return out;
};

/* TP7 & TP8 MATERIAL, MADE WITHOUT ANYONE OPENING THE GRID (Ramy, 26 Nov 2026: "Light will not just know from the
   timetable"). Any tutor page calls this once its data is in (the tutor home does, on hub:ready): for each group whose
   planning grid is open, by hand or by its time, every trainee without lessons gets their six (hubTp78Pick), from the
   TPs returned so far. A group whose grid is not open yet gets nothing, so the TPs still to come are never left out.
   Remembers who already has lessons, so a page asks the store only when someone is still waiting. */
window.hubTp78Ensure = function(){
  if (window.HubMode !== 'tutor' || !window.HubStore || !window.hubTp78Pick || window.__tp78Busy) return Promise.resolve(0);
  var rec = function(k){ try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  var cs = rec('connect_course_settings') || {}, g = rec('connect_tp_grid_v1') || {}, ro = (rec('connect_roster_v1') || {}).trainees || {};
  var total = parseInt(cs.tpCount, 10); total = (total >= 2 && total <= 12) ? total : 8;
  var T = window.HubTracker, tps = [total - 1, total];
  var P = rec('connect_tp_points_v1') || {}, plib = (P.set && P.set.library) || {};
  var norm = function(a){ a = String(a || ''); return /^lexis|^vocab/i.test(a) ? 'Vocabulary' : /^function/i.test(a) ? 'Functional language' : a; };
  /* What a trainee has taught, and what they will teach before TP7 (Ramy, 26 Nov 2026: "Light should know what their aims
     are for TP5 and TP6 ... if someone was to fail one of those lessons, then Light will just have to suggest that sort of
     same aim again"): a returned TP gives its aim, unless it was not to standard, when the aim is offered again; a TP not
     yet returned gives the aim on the trainee's TP points. */
  var facts = function(t){
    var taught = [], failed = [], f = {};
    try { f = T.recordFor(t); } catch (e) {}
    var cells = ((P.groups || {})[String(t.group || '')] || {})[t.id] || {};
    for (var n = 1; n <= total; n++) { if (tps.indexOf(n) !== -1) continue;
      var a = f['tp' + n + '_aim'];
      if (a) { if (a === 'Pronunciation') continue; if (f['tp' + n] === 'NOTSTD') failed.push(norm(a)); else taught.push(norm(a)); continue; }
      var c = cells['tp' + n]; if (c && c.aim) taught.push(norm(c.aim)); }
    taught.sort(); failed.sort();
    return { taught: taught, failed: failed, sig: 'v4|' + taught.join(',') + '|' + failed.join(',') };   // v2: lessons built on an earlier one marked in four more books (26 Nov 2026)
  };
  var chose = function(id){ var r = (g.rows || {})[id] || {}; return tps.some(function(n){ return (r['tp' + n] || {}).lesson; }); };
  var sigs = rec('chub:tp78Sig') || {};
  var people = Object.keys(ro).map(function(k){ return ro[k]; }).filter(function(t){ return t && t.id; }).map(function(t){ var x = facts(t); return { t: t, x: x }; })
    .filter(function(p){ return p.x.taught.length && sigs[p.t.id] !== p.x.sig && !chose(p.t.id); });
  if (!people.length) return Promise.resolve(0);
  window.__tp78Busy = true;
  var skip = Object.keys(plib).map(function(k){ return plib[k] && plib[k].from; }).filter(Boolean);
  var levelOf = function(grp){ var k = window.hubClassAtTp ? window.hubClassAtTp(cs, grp, tps[0]) : null, lv = k && k.level ? String(k.level) : '';
    if (!lv) { var id = ((P.set || {}).setFor || {})[String(grp)]; lv = (plib[id] || {}).level || ''; }
    return lv && window.hubLevelName ? window.hubLevelName(lv) : lv; };
  var band = function(v){ var m = /\(([^)]+)\)/.exec(String(v || '')); return String(m ? m[1] : v || '').trim().toLowerCase(); };
  var finish = function(n){ window.__tp78Busy = false; return n; };
  var keep = function(){ try { localStorage.setItem('chub:tp78Sig', JSON.stringify(sigs)); } catch (e) {} };
  return window.HubStore.call({ op: 'tp78' }).then(function(r){
    var have = ((r && r.tp78) || {}).offers || {}, stored = ((r && r.tp78) || {}).sig || {};
    var need = people.filter(function(p){ if ((have[p.t.id] || []).length && stored[p.t.id] === p.x.sig) { sigs[p.t.id] = p.x.sig; return false; } return true; })
      .map(function(p){ return { token: p.t.id, group: String(p.t.group || ''), taught: p.x.taught, failed: p.x.failed, sig: p.x.sig }; });
    keep();
    if (!need.length) return finish(0);
    return fetch('library/tp-point-sets.json', { cache: 'no-store' }).then(function(x){ return x.json(); }).then(function(lib){
      var all = (lib && !Array.isArray(lib) && lib.sets) || lib, meta = {};
      if (Array.isArray(all)) all.forEach(function(x){ if (x && /^s\d+$/.test(String(x.id || ''))) meta[x.id] = x; });
      else Object.keys(all || {}).forEach(function(id){ if (/^s\d+$/.test(id) && all[id]) meta[id] = all[id]; });
      var want = {}; need.forEach(function(t){ var b = band(levelOf(t.group)); if (b) want[b] = 1; });
      var ids = Object.keys(meta).filter(function(id){ return want[band(meta[id].level)] && skip.indexOf(id) === -1; });
      var sets = {};
      /* only the books whose files the store can open */
      return window.HubStore.call({ op: 'tp78Check', sets: ids }).then(function(c){ var ok = (c && c.sets) || {}; ids = ids.filter(function(id){ return ok[id] !== false; }); }, function(){})
        .then(function(){ return Promise.all(ids.map(function(id){ return window.HubStore.poolSet(id).then(function(p){ if (p && p.found && p.data) sets[id] = Object.assign({}, p.data, { level: p.data.level || meta[id].level }); }, function(){}); })); })
        .then(function(){ return fetch('library/follows.json', { cache: 'no-store' }).then(function(x){ return x.json(); }, function(){ return {}; }); })
        .then(function(follows){
          var offers = window.hubTp78Pick({ trainees: need, level: levelOf, sets: sets, skip: skip, follows: follows || {} });
          var toks = Object.keys(offers); if (!toks.length) return finish(0);
          var sg = {}; need.forEach(function(t){ sg[t.token] = t.sig; });
          return window.HubStore.call({ op: 'tp78Offer', offers: offers, replace: toks, sigs: sg }).then(function(){
            toks.forEach(function(k){ sigs[k] = sg[k]; }); keep(); return finish(toks.length); });
        });
    });
  }).catch(function(){ return finish(0); });
};

/* "COPY KEPT" BESIDE A TRAINEE'S LINK (2 Dec 2026, store v330). Lite keeps a copy of each file a trainee linked on a
   handed-in plan or a submitted assignment (the store's keepLinked_), so a tutor or the assessor still has it when the
   trainee stops sharing or deletes it. Wherever a tutor's or an assessor's page shows a link to such a file, a quiet
   "Copy kept" link follows it and opens Lite's copy. The trainee's own link is never changed, and a trainee's page
   shows nothing. One place for every page: the links are found by the file id in their address. */
(function(){
  var kept = function(){ try { return JSON.parse(localStorage.getItem('connect_kept_v1') || 'null') || {}; } catch (e) { return {}; } };
  var idOf = function(u){ u = String(u || ''); if (!/^https?:\/\/(drive|docs)\.google\.com\//.test(u)) return ''; var m = u.match(/\/folders\/([A-Za-z0-9_-]{20,})/) || u.match(/\/d\/([A-Za-z0-9_-]{20,})/) || u.match(/[?&]id=([A-Za-z0-9_-]{20,})/); return m ? m[1] : ''; };
  var css = false;
  function mark(){
    if (window.HubMode !== 'tutor' && window.HubMode !== 'assessor') return;   /* set by hub-sync, after this file */
    var K = kept(); if (!Object.keys(K).length) return;
    document.querySelectorAll('a[href*="google.com/"]:not([data-kept])').forEach(function(a){
      if (a.classList.contains('hub-kept')) return;
      a.setAttribute('data-kept', '1');
      var id = idOf(a.getAttribute('href')), url = id && K[id]; if (!url) return;
      if (!css) { css = true; var st = document.createElement('style'); st.textContent = '.hub-kept{margin-left:8px; font:600 0.78em Karla,sans-serif; color:var(--grey,#6B6B76); text-decoration:underline; text-underline-offset:2px; white-space:nowrap;} .hub-kept:hover{color:var(--a-forest,var(--teal,#1E6B63));} @media print{.hub-kept{display:none;}}'; document.head.appendChild(st); }
      var k = document.createElement('a'); k.className = 'hub-kept'; k.setAttribute('data-kept', '1'); k.href = url; k.target = '_blank'; k.rel = 'noopener';
      k.textContent = 'Copy kept'; k.title = 'Lite’s own copy of this file, kept when the work was handed in. Use it if the link does not open.';
      a.insertAdjacentElement('afterend', k);
    });
  }
  var t = null, soon = function(){ clearTimeout(t); t = setTimeout(mark, 300); };
  var start = function(){ mark(); try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); } catch (e) {} };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  document.addEventListener('hub:ready', soon);
})();
/* A TUTOR CORRECTS THE TOP OF AN OBSERVATION SHEET (Ramy, 2 Dec 2026: "we should have a way to edit the obs tasks";
   built for after C/21). Omar wrote his two demos' lesson focus the wrong way round, and a tutor could only read the
   sheet. A tutor can now correct the facts at the top of a filmed or demo sheet: the teacher, the lesson focus, the
   level, the learners present and the date. The trainee's own answers below stay the trainee's.
   The correction is kept on the trainee's tracker (tracker.obsFix[sheet][box] = { v, by, at }), which only tutors write,
   so a trainee's browser saving its older copy of the sheet can never put the old words back. Every reader of those
   boxes reads them through hubObsAnswers. The trainee sees the correction on the sheet, with a line saying who made it;
   if the trainee then changes that box, their own words win (a._fx[box] = the correction they changed). */
window.HUB_OBS_FIXABLE = { hTeacher: 'Teacher observed', hLesson: 'Lesson focus', hLevel: 'Level', hLearners: 'Learners present', hDate: 'Date' };
window.hubObsFixes = function(tracker, key){ var f = ((tracker || {}).obsFix || {})[key]; return f && typeof f === 'object' ? f : {}; };
window.hubObsAnswers = function(a, fixes){
  a = a || {}; var out = {}, seen = (a._fx && typeof a._fx === 'object') ? a._fx : {};
  Object.keys(a).forEach(function(k){ if (k !== '_fx') out[k] = a[k]; });
  Object.keys(fixes || {}).forEach(function(f){ var x = fixes[f]; if (x && window.HUB_OBS_FIXABLE[f] && seen[f] !== x.at) out[f] = x.v; });
  return out;
};
/* the correction still showing on a box, or null (the trainee has since written over it) */
window.hubObsFixOn = function(a, fixes, f){ var x = (fixes || {})[f]; if (!x) return null; var seen = ((a || {})._fx) || {}; return seen[f] === x.at ? null : x; };
