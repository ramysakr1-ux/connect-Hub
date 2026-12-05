/* Help, the voice guide (Ramy, 29 and 30 Nov 2026: "help is help on every page").
 *
 * Press Help, ask out loud how to do something on the page, and hear the answer: one step at a time, with the thing to
 * press lit up. Help waits until the page shows the step was done, then gives the next one. It stays on until Help is
 * pressed again, or until it is thanked or sent away, and turns itself off when nothing is asked for a while. It stays on
 * from one page to the next in the same tab (see ONTO THE NEXT PAGE, near the end). Now and then, after it has answered, it adds a
 * written tip under its line: never spoken, at most one a page, never twice the same.
 *
 * ONE ENGINE, A GUIDE PER PAGE. This file is the same on every page. What can be done on a page, its facts and its
 * tips, live in help/<page>.js; what is true on every page lives in help/common.js. A page with no guide of its own
 * still has the common one.
 *
 * ON FOR EVERYONE, NO SWITCH (Ramy, 30 Nov 2026: "help is just going to be part of Connect Lite. There's no on and off
 * switch for it"). hub-store.js loads this file on every page for every reader. What holds the spending is Connect's own
 * ceiling of turns a day, and its door answering Lite only.
 *
 * WHAT LEAVES THE PAGE. The words said to Help (with the names this browser knows taken out), the page's own guide,
 * and the state of the page as counts and yes or no answers. Never what is written in a box.
 *
 * HELP NEVER PRESSES ANYTHING. It says where things are and lights them up. It does not listen while Dictate or a
 * voice note has the microphone, and it never listens while it speaks.
 *
 * EVERY BROWSER. Chrome and Edge listen. Safari, and every browser on an iPhone or iPad, get a box to type the question
 * in as well, because listening there is missing or cannot be relied on.
 * Colours are tokens (check-colours.py gives a new file no raw hex).
 */
(function(){
  'use strict';
  if (window.HubHelp || window.__hubHelpLoading) return;
  window.__hubHelpLoading = true;
  try {
    /* the old switch's pass, from Help's first two days, is not needed and is cleared from this browser */
    try { window.localStorage.removeItem('hub:o:help'); } catch (e) {}

    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var ua = navigator.userAgent || '';
    var WEBKIT = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) || (/Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(ua));
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || !window.fetch || !window.ReadableStream || !window.TextDecoder) return;
    /* SAFARI, AND EVERY IPHONE AND IPAD (Ramy, 30 Nov 2026: "she's on Safari, make it work there"). Help was kept out of
       any browser that cannot listen the way Chrome does, so the second tutor on the course had no Help at all. It now
       opens everywhere. Where listening is missing or cannot be trusted (TYPE), a box under Help's line takes a typed
       question, and Help answers out loud and in writing exactly as it does to a spoken one. Safari is still asked to
       listen where it says it can; if it refuses, the box is already there. */
    var TYPE = !SR || WEBKIT;

    var PAGE = (location.pathname.split('/').pop() || 'index.html').replace(/\.html?$/, '') || 'index';
    if (!/^[A-Za-z0-9_-]{1,48}$/.test(PAGE)) return;
    var AT = 'https://www.celtaconnect.com/api/help/turn';
    var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    /* On this computer only, while the work is tried out: the service can be the one running here. */
    if (LOCAL) { try { AT = window.localStorage.getItem('hub:o:helpAt') || AT; } catch (e) {} }

    /* ---- the guides: help/common.js and help/<page>.js, at this file's own ?v= -------------------------------- */
    var REG = {};
    window.HubHelpGuides = { add: function(name, fn){ if (typeof name === 'string' && typeof fn === 'function') REG[name] = fn; } };
    var me = document.currentScript || document.querySelector('script[src*="hub-help.js"]');
    var src = (me && me.getAttribute('src')) || 'hub-help.js';
    var v = src.indexOf('?v=') !== -1 ? src.slice(src.indexOf('?v=')) : '';
    var base = src.replace(/hub-help\.js.*$/, '');
    var pending = 2;
    var loaded = function(){ if (--pending === 0) whenReady(); };
    ['common', PAGE].forEach(function(n){
      var sc = document.createElement('script');
      sc.src = base + 'help/' + n + '.js' + v;
      sc.onload = loaded; sc.onerror = loaded;                      /* a page without its own guide still has the common one */
      (document.head || document.documentElement).appendChild(sc);
    });

    var started = false;
    function whenReady(){
      var go = function(){ setTimeout(start, 0); };
      document.addEventListener('hub:ready', go);
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(start, 1200); });
      else setTimeout(start, 600);
    }
    function who(){
      try {
        var H = window.HubStore;
        if (H) {
          if (H.isTemplate && H.isTemplate()) return null;            /* the trainee-view tab is a look, not a person */
          if (H.isVolunteer && H.isVolunteer()) return 'volunteer';
          if (window.HubMode === 'volunteer') return 'volunteer';
          if (H.isAssessor && H.isAssessor()) return 'assessor';
          if (H.isTrainee && H.isTrainee()) return 'trainee';
          if (H.isTutor && H.isTutor()) return 'tutor';
        }
      } catch (e) { return null; }
      /* the Ask page holds no key of its own (hub-store.js leaves its code alone): its reader is someone at a
         presentation, a teacher or a trainer, so Help speaks to them as it does to a tutor */
      return PAGE === '14_owner' || PAGE === 'ask' ? 'tutor' : null;
    }
    function start(){
      if (started) return;
      if (document.querySelector('script[type="text/x-hub-app"]')) return;          /* the page has not run yet */
      var body = (document.body && document.body.innerText || '').slice(0, 4000);
      if (/This room belongs to/i.test(body) || /^\s*Loading the course/i.test(body)) return;   /* a page that refused this link, or is still loading */
      var w = who(); if (!w) return;
      started = true;
      try { mount(w); } catch (e) {}
    }

    function mount(WHO){
      var q = function(sel, root){ try { return (root || document).querySelector(sel); } catch (e) { return null; } };
      var qa = function(sel, root){ try { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); } catch (e) { return []; } };
      var seen = function(el){ return !!(el && el.isConnected && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden'); };
      var firstSeen = function(sel){ var all = qa(sel); for (var i = 0; i < all.length; i++) if (seen(all[i]) && !all[i].closest('#hubHelp')) return all[i]; return null; };
      var active = function(){ return document.activeElement; };
      var val = function(sel){ var e = q(sel.charAt(0) === '#' || /[.\[ ]/.test(sel) ? sel : '#' + sel); return e ? (e.value != null ? String(e.value) : (e.textContent || '')) : ''; };
      var words = function(el){ return el ? String(el.value != null && el.tagName !== 'BUTTON' ? el.value : (el.textContent || '')).replace(/[• \s]/g, '').length : 0; };
      var dialog = function(){ return firstSeen('.confirm-overlay'); };
      var phone = function(){ return window.innerWidth <= 600; };
      var wide = function(){ return window.innerWidth >= 1080; };
      var dictating = function(){ return !!q('.dictbtn.rec'); };
      var notebookOpen = function(){ return !!q('.nbk-sheet.on .nbk-btn.rec.on'); };          /* a voice note being recorded */

      /* What the person did since a step began: clicks and edits, for "done" conditions that are events, not states. */
      var acts = [];
      var log = function(kind){ return function(e){ var t = e.target; if (!t || !t.closest || t.closest('#hubHelp, #hubHelpBtn')) return; acts.push({ k: kind, t: Date.now(), el: t }); if (acts.length > 60) acts.shift(); }; };
      document.addEventListener('click', log('click'), true);
      document.addEventListener('input', log('edit'), true);
      document.addEventListener('change', log('edit'), true);
      var didSince = function(kind, sel, since){ for (var i = acts.length - 1; i >= 0; i--) { var a = acts[i]; if (a.t < since) break; if (a.k === kind) { try { if (a.el.closest(sel)) return true; } catch (e) { return false; } } } return false; };
      var textLen = function(sel){ return qa(sel).reduce(function(n, el){ return n + words(el); }, 0); };

      /* A condition, written as data in a guide: { focus | click | edited | typed (+min) | shown | hidden | exists | checked |
         open | value (+is) | text (+has) | count (+min) | url | phone | wide | all | any | not | never } or a function. */
      var compile = function(spec){
        if (typeof spec === 'function') return { snap: function(){ return null; }, ok: spec };
        if (!spec || typeof spec !== 'object') return { snap: function(){ return null; }, ok: function(){ return false; } };
        if (spec.all || spec.any) {
          var parts = (spec.all || spec.any).map(compile), every = !!spec.all;
          return { snap: function(){ return parts.map(function(p){ return p.snap(); }); },
            ok: function(s){ s = s || []; return every ? parts.every(function(p, i){ return p.ok(s[i]); }) : parts.some(function(p, i){ return p.ok(s[i]); }); } };
        }
        if (spec.not) { var inner = compile(spec.not); return { snap: inner.snap, ok: function(s){ return !inner.ok(s); } }; }
        var now = function(){ return Date.now(); };
        if (spec.focus) return { snap: now, ok: function(){ var a = active(); try { return !!(a && a.closest && a.closest(spec.focus)); } catch (e) { return false; } } };
        if (spec.click) return { snap: now, ok: function(s){ return didSince('click', spec.click, s || 0); } };
        if (spec.edited) return { snap: now, ok: function(s){ return didSince('edit', spec.edited, s || 0); } };
        if (spec.typed) return { snap: function(){ return textLen(spec.typed); }, ok: function(s){ return textLen(spec.typed) >= (s || 0) + (spec.min || 8); } };
        if (spec.shown) return { snap: now, ok: function(){ return !!firstSeen(spec.shown); } };
        if (spec.hidden) return { snap: now, ok: function(){ return !firstSeen(spec.hidden); } };
        if (spec.exists) return { snap: now, ok: function(){ return !!q(spec.exists); } };
        if (spec.checked) return { snap: now, ok: function(){ return qa(spec.checked).some(function(e){ return !!e.checked; }); } };
        if (spec.open) return { snap: now, ok: function(){ var e = q(spec.open); return !!(e && e.open); } };
        if (spec.value) return { snap: function(){ return val(spec.value); }, ok: function(s){ var x = val(spec.value); return spec.is != null ? x === spec.is : (!!x && x !== s); } };
        if (spec.text) return { snap: now, ok: function(){ return qa(spec.text).some(function(e){ return seen(e) && (e.textContent || '').indexOf(spec.has || '') !== -1; }); } };
        if (spec.count) return { snap: function(){ return qa(spec.count).filter(seen).length; }, ok: function(s){ return qa(spec.count).filter(seen).length >= (spec.min != null ? spec.min : (s || 0) + 1); } };
        if (spec.url) return { snap: now, ok: function(){ return location.href.indexOf(spec.url) !== -1; } };
        if (spec.phone) return { snap: now, ok: phone };
        if (spec.wide) return { snap: now, ok: wide };
        return { snap: function(){ return null; }, ok: function(){ return false; } };
      };
      var holds = function(spec){ if (spec == null) return true; var c = compile(spec); try { return !!c.ok(c.snap()); } catch (e) { return false; } };

      var H = { q: q, qa: qa, seen: seen, firstSeen: firstSeen, active: active, val: val, words: words, dialog: dialog, phone: phone, wide: wide,
        holds: holds, textLen: textLen, who: WHO, page: PAGE };

      /* ---- this page's guide, and the common one ------------------------------------------------------------- */
      var pick = function(name){
        var fn = REG[name]; if (!fn) return null;
        try { var all = fn(H) || {}; return all[WHO] || all.all || null; } catch (e) { return null; }
      };
      var COMMON = pick('common') || {};
      var OWN = pick(PAGE);
      if (!OWN && !COMMON.guide) return;
      OWN = OWN || {};
      var ABOUT = OWN.about || ('the page called ' + (document.title || PAGE).replace(/^Connect Lite\s*[—-]\s*/, '') + ' in Connect Lite');
      /* A step's aim: a selector (the first one on screen), or a function. */
      var aimOf = function(a){ if (!a) return null; if (typeof a === 'function') { try { return a(); } catch (e) { return null; } } return firstSeen(a) || q(a); };
      var normStep = function(s){
        var done = compile(s.done || s.ok);
        var kind = typeof (s.done || s.ok) === 'function' ? 'fn' : s.done ? Object.keys(s.done)[0] : 'none';
        return { kind: kind, text: s.text, aim: s.aim, snap: s.snap || done.snap, ok: s.snap ? (s.ok || done.ok) : done.ok,
          skip: s.skip == null ? null : (typeof s.skip === 'function' ? s.skip : function(){ return holds(s.skip); }),
          settle: s.settle === true ? 3000 : s.settle || 0, reload: s.reload || null, abort: s.abort || null };
      };
      var GUIDE = {};
      [COMMON.guide || {}, OWN.guide || {}].forEach(function(g){ Object.keys(g).forEach(function(id){ if (/^[a-z0-9_]{1,40}$/.test(id)) GUIDE[id] = g[id]; }); });
      var stepsOf = function(id){ var g = GUIDE[id], s = typeof g.steps === 'function' ? g.steps() : g.steps; return (s || []).map(normStep); };
      var availOf = function(id){ var a = GUIDE[id].avail; if (a == null) return true; try { return typeof a === 'function' ? !!a() : holds(a); } catch (e) { return false; } };
      var FACTS = [].concat(COMMON.facts || [], OWN.facts || []);
      var TIPS = [].concat(OWN.tips || [], COMMON.tips || []).filter(function(t){ return t && t.id && t.text; });
      var pick1 = function(x){ return typeof x === 'function' ? x() : x; };
      var stepText = function(s){ var t = s.text; if (typeof t === 'function') { try { t = t(); } catch (e) { t = ''; } } if (t && typeof t === 'object') t = phone() ? (t.phone || t.desktop) : (t.desktop || t.phone); return String(t || ''); };
      var endText = function(t){ var e = t.end; if (typeof e === 'function') { try { e = e(); } catch (x) { e = ''; } } return String(e || ''); };
      var factsNow = function(){ return FACTS.map(function(f){ try { return pick1(f); } catch (e) { return ''; } }).filter(Boolean).slice(0, 40); };
      var firstOpen = function(steps, from){ var i = from; while (i < steps.length && steps[i].skip && steps[i].skip()) i++; return i; };
      var guideNow = function(){
        return Object.keys(GUIDE).filter(availOf).slice(0, 30).map(function(id){
          var st = stepsOf(id), i = firstOpen(st, 0);
          return { id: id, for: pick1(GUIDE[id].for), first_step: i < st.length ? stepText(st[i]) : endText(GUIDE[id]) };
        });
      };
      /* WHAT CANNOT BE DONE HERE RIGHT NOW, AND WHY (Ramy, 5 Dec 2026: "build troubleshooting into help so it can explain
         stuck or missing buttons from what's on the screen"). A walk that is not offered now and carries a why_not goes
         with the question, so "where is Reopen?" is answered with the page's own reason, not a guess. */
      var notNow = function(){
        return Object.keys(GUIDE).filter(function(id){ return GUIDE[id].why_not && !availOf(id); }).slice(0, 15).map(function(id){
          var w = ''; try { w = pick1(GUIDE[id].why_not); } catch (e) {}
          return w ? { id: id, for: pick1(GUIDE[id].for), why: String(w).slice(0, 240) } : null;
        }).filter(Boolean);
      };
      var screenNow = function(){
        var out = { phone: phone(), page: PAGE };
        /* the save pill's own words (Saving, Saved, Not saved, Could not reach the course), so "it's stuck" can be read */
        try { var sp = document.getElementById('hubSync'); var sw = sp && seen(sp) ? (sp.textContent || '').replace(/\s+/g, ' ').trim() : ''; if (sw) out.save_status = sw.slice(0, 60); } catch (e) {}
        var add = function(spec){ Object.keys(spec || {}).forEach(function(k){ var s = spec[k], x;
          try { x = typeof s === 'function' ? s() : s && s.count ? qa(s.count).filter(seen).length : holds(s); } catch (e) { x = null; }
          if (typeof x === 'number' || typeof x === 'boolean') out[k] = x; else if (typeof x === 'string') out[k] = x.slice(0, 60); }); };
        add(COMMON.screen); add(OWN.screen);
        return out;
      };
      /* The names this browser knows never go with a question: the reader's own, the person a page is about, a tutor's. */
      var noNames = function(text){
        var names = [];
        var addName = function(n){ String(n || '').split(/[^A-Za-zÀ-ɏ'-]+/).forEach(function(w){ if (w.length >= 3 && !/^(TP|the|and|tutor|trainee)$/i.test(w)) names.push(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); }); };
        try { addName(localStorage.getItem('chub:tutorName')); } catch (e) {}
        try { var m = JSON.parse(localStorage.getItem('hub:me') || 'null'); if (m && m.name) addName(m.name); } catch (e) {}
        try { var vol = JSON.parse(localStorage.getItem('hub:volunteer') || 'null'); if (vol && vol.name) addName(vol.name); } catch (e) {}
        [].concat(pick1(COMMON.names) || [], pick1(OWN.names) || []).forEach(addName);
        return names.length ? text.replace(new RegExp('\\b(' + names.join('|') + ')\\b', 'g'), 'this person') : text;
      };

      /* ---- the button, the line and the tip ------------------------------------------------------------------- */
      var css = document.createElement('style');
      css.textContent = ''
        /* In the page's bottom bar where it has one, ahead of the writing aids (Ramy, 29 Nov 2026: not floating on top of
           the notebook pen). Where a page has no bar, a small pill at the foot, to the left of the pen. */
        + '#hubHelpBtn{position:relative;flex:none;display:inline-flex;gap:7px;align-items:center;white-space:nowrap;background:var(--a-mustard);color:var(--ink);border:2px solid var(--a-mustard);padding:9px 16px;border-radius:20px;font-family:Karla,sans-serif;font-size:0.86rem;font-weight:700;line-height:1.15;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color .16s ease,border-color .16s ease,color .16s ease;}'
        + '#hubHelpBtn.hh-float{position:fixed;z-index:879;box-shadow:0 2px 4px rgba(35,34,32,.1),0 14px 30px -14px rgba(35,34,32,.45);}'
        + '#hubHelpBtn.hh-float.hh-tuck{transform:translateY(140%);opacity:0;pointer-events:none;}'
        + '#hubHelpBtn:hover{background:var(--a-mustard) !important;color:var(--ink);box-shadow:0 0 0 2px var(--a-forest);}'
        + '#hubHelpBtn:focus-visible{outline:3px solid var(--a-forest);outline-offset:2px;}'
        + '#hubHelpBtn svg{width:17px;height:17px;display:block;flex:none;}'
        + '#hubHelpBtn .dot{display:none;width:9px;height:9px;border-radius:50%;background:var(--ink);flex:none;}'
        + '#hubHelpBtn[data-state="listening"] svg{display:none;}'
        + '#hubHelpBtn[data-state="listening"] .dot{display:inline-block;animation:hubHelpDot 1s infinite;}'
        + '#hubHelpBtn[data-state="thinking"],#hubHelpBtn[data-state="thinking"]:hover{background:var(--a-stone) !important;border-color:var(--a-stone);}'
        + '#hubHelpBtn[data-state="speaking"],#hubHelpBtn[data-state="speaking"]:hover{background:var(--a-forest) !important;border-color:var(--a-forest);color:var(--paper);}'
        + '@keyframes hubHelpDot{0%,100%{opacity:1}50%{opacity:.3}}'
        + '#hubHelp{position:fixed;right:18px;z-index:881;display:flex;flex-direction:column;align-items:flex-end;gap:6px;pointer-events:none;font-family:Karla,Helvetica,sans-serif;}'
        + '#hubHelpSay{pointer-events:none;background:var(--paper);color:var(--ink);border:1px solid var(--sand-line);border-radius:12px;padding:8px 12px;font-size:14px;line-height:1.4;box-shadow:0 6px 18px rgba(35,34,32,.14);max-width:360px;min-width:0;}'
        + '#hubHelpAsk{pointer-events:auto;display:flex;gap:6px;align-items:center;background:var(--paper);border:1px solid var(--sand-line);border-radius:12px;padding:6px;box-shadow:0 6px 18px rgba(35,34,32,.14);width:360px;max-width:100%;box-sizing:border-box;}'
        + '#hubHelpAsk[hidden]{display:none;}'
        + '#hubHelpAsk input{flex:1;min-width:0;border:1px solid var(--sand-line);border-radius:8px;padding:8px 10px;font:inherit;font-size:16px;color:var(--ink);background:var(--paper);}'
        + '#hubHelpAsk input:focus{outline:2px solid var(--a-forest);outline-offset:1px;}'
        + '#hubHelpAsk button{flex:none;border:0;border-radius:8px;padding:9px 14px;background:var(--a-forest);color:var(--paper);font:inherit;font-size:14px;font-weight:700;cursor:pointer;}'
        + '#hubHelpSay small{display:block;font-weight:700;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--grey);}'
        + '#hubHelpSay button{pointer-events:auto;float:right;border:0;background:none;color:var(--grey);font:inherit;font-size:12.5px;margin-left:8px;padding:0;cursor:pointer;text-decoration:underline;}'
        /* The tip: written, quiet, under the line. A thin gold edge and small grey words; it goes by itself. */
        + '#hubHelpTip{pointer-events:auto;background:var(--paper);color:var(--grey);border:1px solid var(--sand-line);border-left:3px solid var(--a-mustard);border-radius:10px;padding:7px 11px;font-size:13px;line-height:1.4;max-width:360px;box-shadow:0 4px 14px rgba(35,34,32,.1);transition:opacity .4s ease;}'
        + '#hubHelpTip b{color:var(--ink);font-weight:700;margin-right:4px;}'
        + '#hubHelpTip button{border:0;background:none;color:var(--grey);font:inherit;font-size:12.5px;margin-left:8px;padding:0;cursor:pointer;text-decoration:underline;}'
        + '#hubHelpTip.hh-going{opacity:0;}'
        + '.hub-help-aim{outline:3px solid var(--a-mustard) !important;outline-offset:3px !important;border-radius:6px;}'
        + '.hub-help-aim.hub-help-pulse{animation:hubHelpAim 1s ease-in-out 3;}'
        + '@keyframes hubHelpAim{50%{outline-offset:8px}}'
        + '@media (max-width:600px){#hubHelp{left:14px;right:14px;align-items:stretch;}#hubHelpSay,#hubHelpTip{max-width:none;font-size:13px;}#hubHelpAsk{width:auto;}#hubHelpBtn{padding:8px 13px;order:1;}}'
        + '@media (prefers-reduced-motion:reduce){#hubHelpBtn .dot,.hub-help-aim.hub-help-pulse{animation:none !important;}#hubHelpTip{transition:none;}}'
        + '@media print{#hubHelp,#hubHelpBtn{display:none !important;}}';
      document.head.appendChild(css);
      var btn = document.createElement('button'); btn.type = 'button'; btn.id = 'hubHelpBtn'; btn.dataset.state = 'idle'; btn.title = TYPE ? 'Ask how to do something on this page' : 'Ask out loud how to do something on this page';
      btn.setAttribute('aria-label', TYPE ? 'Help: ask how to do something on this page' : 'Help: ask out loud how to do something on this page');
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5h16v10.5h-8.5L7 20v-4H4z"/><path d="M9.8 9.3a2.3 2.3 0 1 1 3.4 2c-.7.4-1.1.8-1.1 1.5"/><path d="M12.1 14.6v.01"/></svg><span class="dot" aria-hidden="true"></span><span id="hubHelpLabel">Help</span>';
      var barOf = function(){ var b = firstSeen('.actionbar'); return b && getComputedStyle(b).position === 'fixed' ? b : null; };
      /* Into the bar, ahead of the writing aids (Typing, then the language and Dictate) so they stay together, and before
         Print where there are none. On a phone a wrapped bar puts Help on its second row, at the right. Looked at again as
         the page settles, because pages dock Dictate into the bar themselves. */
      var dock = function(){
        var bar = barOf();
        if (!bar) { if (!btn.classList.contains('hh-float') || btn.parentNode !== document.body) { btn.classList.add('hh-float'); document.body.appendChild(btn); } return; }
        btn.classList.remove('hh-float', 'hh-tuck'); btn.style.bottom = btn.style.right = '';
        var r = q('.rhs', bar) || bar;
        var tp = q('#typePill', r), d = q('.dictbar', r), pr = q('#pdfBtn', r) || q('.btn-print', r);
        var before = tp && tp.parentNode === r ? tp : d && d.parentNode === r ? d : pr && pr.parentNode === r ? pr : null;
        if (btn.parentNode === r && btn.nextElementSibling === before) return;
        r.insertBefore(btn, before);
        try { if (window.hubReserveForBar) window.hubReserveForBar(); } catch (e) {}
      };
      dock();
      var box = document.createElement('div'); box.id = 'hubHelp';
      box.innerHTML = '<div id="hubHelpSay" role="status" hidden><button type="button" id="hubHelpEnd">End</button><small id="hubHelpWord">Help</small><span id="hubHelpText"></span></div>'
        + '<div id="hubHelpTip" hidden><b>Tip</b><span id="hubHelpTipText"></span><button type="button" id="hubHelpTipOk">Got it</button></div>'
        + '<form id="hubHelpAsk" hidden autocomplete="off"><input type="text" id="hubHelpQ" maxlength="300" enterkeyhint="send" placeholder="Type your question" aria-label="Type your question for Help"><button type="submit">Ask</button></form>';
      document.body.appendChild(box);
      var sayBox = q('#hubHelpSay'), sayText = q('#hubHelpText'), sayWord = q('#hubHelpWord'), label = q('#hubHelpLabel'), tipBox = q('#hubHelpTip');
      var askBox = q('#hubHelpAsk'), askIn = q('#hubHelpQ');
      /* the typed question's box: there while Help is on, in a browser that types (TYPE) */
      var askShow = function(on){ var was = askBox.hidden; askBox.hidden = !(on && TYPE); if (askBox.hidden !== was) place(); };
      /* Where the floating pill and the line go: the pill beside the notebook pen (to its left, on the same line), above
         the page's own fixed bars; the line just above whichever is higher. */
      var place = function(){
        dock();
        var vh = window.innerHeight, vw = window.innerWidth, bottom = 16, arc = q('.nbk-arc');
        try {
          var sb = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sync-bottom')) || 0;
          var bar = barOf();
          if (bar) {
            var br = bar.getBoundingClientRect(); if (br.height) bottom = Math.max(bottom, vh - br.top + 10);
            /* and clear of the notebook pen, which sits above the bar: the caption never covers it (30 Nov 2026, phone) */
            if (arc && getComputedStyle(arc).display !== 'none') { var ar = arc.getBoundingClientRect(); if (ar.height && ar.top < vh - bottom) bottom = Math.max(bottom, vh - ar.top + 8); }
          }
          else {
            var penOn = arc && getComputedStyle(arc).display !== 'none';
            var pb = penOn ? parseFloat(getComputedStyle(arc).bottom) || 16 : Math.max(16, sb);
            var pr = penOn ? (parseFloat(getComputedStyle(arc).right) || 18) + arc.offsetWidth + 10 : 18;
            btn.style.bottom = Math.ceil(pb + (penOn ? (arc.offsetHeight - btn.offsetHeight) / 2 : 0)) + 'px';
            btn.style.right = Math.ceil(pr) + 'px';
            btn.classList.toggle('hh-tuck', !!(arc && arc.classList.contains('nbk-tuck')) && btn.dataset.state === 'idle' && sayBox.hidden);
            var bb = btn.getBoundingClientRect(); if (bb.height) bottom = Math.max(bottom, vh - bb.top + 10);
            if (penOn) { var ab = arc.getBoundingClientRect(); if (ab.height) bottom = Math.max(bottom, vh - ab.top + 10); }
          }
        } catch (e) {}
        box.style.bottom = Math.ceil(bottom) + 'px';
        box.style.right = vw > 600 ? '18px' : '';
      };
      place(); window.addEventListener('resize', place); setTimeout(place, 700); setTimeout(place, 2600);
      var show = function(state){
        btn.dataset.state = state; sayWord.textContent = state === 'listening' ? 'Listening' : state === 'thinking' ? 'One moment' : 'Help';
        label.textContent = state === 'listening' ? 'Listening' : 'Help';
        btn.setAttribute('aria-pressed', voice ? 'true' : 'false');
        askShow(voice);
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

      /* ---- tips: written only, at most one a page, never the same one twice ---------------------------------- */
      var TIP_KEY = 'hub:o:helpTips', tipShown = false, tipTimer = null;
      var tipsSeen = function(){ try { return JSON.parse(localStorage.getItem(TIP_KEY) || '[]') || []; } catch (e) { return []; } };
      var hideTip = function(){ clearTimeout(tipTimer); tipBox.classList.add('hh-going'); setTimeout(function(){ tipBox.hidden = true; tipBox.classList.remove('hh-going'); place(); }, 400); };
      var offerTip = function(after){
        if (tipShown || task || !TIPS.length) return;
        var had = tipsSeen();
        var fits = function(t){ if (had.indexOf(t.id) !== -1) return false; if (t.when != null && !holds(t.when)) return false; return true; };
        var t = TIPS.filter(function(x){ return x.after && x.after === after && fits(x); })[0] || (after === '*' ? null : TIPS.filter(function(x){ return !x.after && fits(x); })[0]);
        if (!t) return;
        tipShown = true;
        q('#hubHelpTipText').textContent = pick1(t.text);
        tipBox.hidden = false; place();
        try { had.push(t.id); localStorage.setItem(TIP_KEY, JSON.stringify(had.slice(-200))); } catch (e) {}
        clearTimeout(tipTimer); tipTimer = setTimeout(hideTip, 14000);
      };
      q('#hubHelpTipOk').addEventListener('click', hideTip);

      /* ---- the service ---------------------------------------------------------------------------------------- */
      var task = null, turn = 0, ready = null, settleTimer = null, settleFor = -1, hearing = false, off = false;
      var history = [];
      var lastAsk = null, walkAsk = null, walkEndAt = 0;   /* the request that started the walk now open, for the next page */
      var note = function(who, text){ if (text) { history.push({ who: who, text: String(text).slice(0, 300) }); if (history.length > 8) history.shift(); } };
      var leftAfter = function(t, i){ var n = 0; for (var k = i + 1; k < t.steps.length; k++) if (!(t.steps[k].skip && t.steps[k].skip())) n++; return n; };
      var taskView = function(t, i){ return { id: t.id, done: t.steps.slice(0, i).map(stepText), doing: i < t.steps.length ? stepText(t.steps[i]) : null, left: leftAfter(t, i), can_skip: !!(t.steps[i] && t.steps[i].settle), end: i >= t.steps.length ? endText(t) : '' }; };
      var who4 = WHO;
      var payload = function(event, said){
        return { screen_name: 'lite:' + PAGE.toLowerCase(), about: ABOUT, who: who4, event: event, said: said || '', task: task ? taskView(task, task.i) : null, screen: screenNow(), guide: guideNow(), not_now: notNow(), facts: factsNow(), history: history };
      };
      var join = function(a, b){ var c = new Uint8Array(a.length + b.length); c.set(a, 0); c.set(b, a.length); return c; };
      /* One call. The answer is a line of JSON (the words), then the voice as raw sound, which is kept as it arrives. */
      var call = function(body){
        var rep = { head: null, chunks: [], ended: false, wake: null };
        if (window.HubHelpTest && typeof window.HubHelpTest.answer === 'function') {          /* the checks answer for the service */
          rep.ended = true; rep.head = Promise.resolve(window.HubHelpTest.answer(body)); return rep;
        }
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
      var line = function(name){ if (!lines[name]) lines[name] = call({ screen_name: 'lite:' + PAGE.toLowerCase(), about: ABOUT, who: who4, event: 'line', line: name }); return lines[name]; };
      /* The next line, asked for while they are still doing the current step, so it is ready the moment they finish. */
      var prepare = function(){
        ready = null; if (!task || task.i >= task.steps.length) return;
        var t = task, i = firstOpen(t.steps, t.i + 1), last = i >= t.steps.length;
        if (last && typeof GUIDE[t.id].end === 'function') return;         /* what it says at the end depends on what they do */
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
          if (!rep || !ctx || !rep.chunks || ctx.state !== 'running') { res(true); return; }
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
        var t = task, s = t.steps[t.i]; aim(aimOf(s.aim));
        return speakReply(rep, head, stepText(s)).then(function(ok){ if (task === t) { prepare(); if (ok) listen(); } });
      };
      var finish = function(rep, head){
        var t = task; clearTimeout(settleTimer); task = null; walkEndAt = Date.now(); ready = null; clearAim();
        return speakReply(rep, head, endText(t)).then(function(ok){ if (!task) { offerTip(t.id); if (ok) listen(); setTimeout(function(){ if (!task && !speaking) caption(''); }, 6000); } });
      };
      var end = function(){ clearTimeout(settleTimer); task = null; ready = null; clearAim(); stopListening(); sayBox.hidden = true; askShow(voice); place(); };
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

      /* The page shows a step done. Looked at after anything the person does, and twice a second while a walk is open. */
      var check = function(fromEvent){
        if (dictating() || notebookOpen()) { quiet(); return; }
        if (!task || task.i >= task.steps.length) return;
        var t = task, k = t.i, s = t.steps[k], ok = false;
        /* A step can end its walk: a box closed without doing the thing, say. */
        if (s.abort) { var why = null; try { why = s.abort(); } catch (e) { why = null; } if (why) { turn++; hush(); end(); caption(String(why)); setTimeout(function(){ if (!task && !speaking) caption(''); }, 6000); return; } }
        try { ok = !!s.ok(t.snap); } catch (e) { ok = false; }
        /* the page drew itself again and the lit thing went with it (a marking panel redrawn after each mark): light the
           step's thing again where it is now, without moving the page (30 Nov 2026) */
        if (!ok && !q('.hub-help-aim')) { try { var el2 = aimOf(s.aim); if (el2 && el2.isConnected) el2.classList.add('hub-help-aim'); } catch (e) {} }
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
      ['input', 'click', 'change', 'focusin', 'keyup', 'toggle'].forEach(function(type){
        document.addEventListener(type, function(e){ if (e.target && e.target.closest && e.target.closest('#hubHelp, #hubHelpBtn')) return; clearTimeout(checkSoon); checkSoon = setTimeout(function(){ check(true); }, 120); }, true);
      });
      setInterval(function(){
        check(false); place();
        /* Left on by accident: a minute with no question answered, or three with a walk open and no step done, and it turns itself off. */
        if (voice && !speaking && btn.dataset.state !== 'thinking' && Date.now() - lastActive > (task ? WALK_QUIET : QUIET)) { voice = false; turn++; hush(); end(); }
      }, 500);
      /* Dictate or a voice note has the microphone: Help says nothing and hears nothing until it is pressed again. */
      var quiet = function(){
        if (!voice && !speaking && !task) return;
        var wasDictate = dictating();
        turn++; hush(); voice = false; end();
        caption(wasDictate ? 'Dictation is on. I have stopped listening. Press Help when you want me again.' : 'I have stopped listening while you record. Press Help when you want me again.');
        setTimeout(function(){ if (!task && !speaking && !voice) caption(''); }, 7000);
      };

      /* Something was said. */
      var heard = function(text){
        text = noNames((text || '').trim()); if (!text) return;
        if (task && task.i >= task.steps.length) { task = null; ready = null; clearAim(); }
        var my = ++turn; clearTimeout(settleTimer); settleFor = -1; hush();
        note('tutor', text); lastAsk = { text: text, at: Date.now() };
        if (/^(stop|stop it|never ?mind|cancel( that)?|that'?s (all|enough))[.!]?$/i.test(text)) { end(); play(line('okay')); return; }
        /* THANKED OR SENT AWAY (Ramy, 1 Dec 2026: "until I say like thank you or stop or go away"): Help turns off. */
        if (/^(ok(ay)?[, ]+)?(thank you|thanks|cheers|go away|bye|goodbye|you can (stop|go)( now)?|i'?m (done|fine|good)( now)?|that'?s it)([, ]+(so much|very much|a lot|help|bye|goodbye|that'?s all))*[.!]?$/i.test(text)) {
          voice = false; end(); askShow(false); play(line('okay')).then(function(){ show('idle'); }); return;
        }
        show('thinking');
        /* no word while it thinks (Ramy, 30 Nov 2026: "is it always going to be sure? ... sounds like it's not really
           listening"): the caption says One moment, and the next thing heard is the answer */
        var rep = ask('said', text);
        rep.head.then(function(j){
          clearTimeout(fillTimer);
          if (my !== turn) return;
          if (!j) return lost();
          var intent = j.intent;
          if (intent === 'none' || (intent === 'ack' && !j.say)) { show('idle'); listen(); return; }
          lastActive = Date.now();
          if (intent === 'stop') { end(); return speakReply(rep, j).then(function(){ if (!task) { sayBox.hidden = true; place(); } }); }
          if (intent === 'start') walkAsk = lastAsk;
          if (intent === 'start' && typeof j.task === 'string' && Object.prototype.hasOwnProperty.call(GUIDE, j.task) && availOf(j.task)) {
            var steps = stepsOf(j.task), i = firstOpen(steps, 0);
            clearAim(); ready = null;
            task = { id: j.task, steps: steps, i: i, end: GUIDE[j.task].end, snap: null };
            if (i >= steps.length) return finish(rep, j);
            enter(task);
            return stepNow(rep, j);
          }
          if (task && intent === 'next' && task.steps[task.i] && task.steps[task.i].settle) {
            var t = task;
            return speakReply(rep, j).then(function(){ if (my !== turn || task !== t) return; return advance(t, my); });
          }
          if (task && (intent === 'where' || intent === 'repeat' || intent === 'next')) {
            var s = task.steps[task.i], t2 = task; aim(aimOf(s.aim), intent !== 'repeat');
            return speakReply(rep, j, stepText(s)).then(function(ok){ if (ok && task === t2) listen(); });
          }
          /* An answer, or anything else: say it, and keep any walk open. */
          var t3 = task;
          return speakReply(rep, j).then(function(ok){
            if (task && task === t3) { if (ok) listen(); }
            else if (!task) { if (intent === 'answer') offerTip('*'); if (ok) listen(); setTimeout(function(){ if (!task && !speaking) caption(''); }, 7000); }
          });
        }).catch(function(){ if (my === turn) { show('idle'); listen(); } });
      };

      /* ---- voice in. Once Help is pressed it stays on until it is pressed again (Ramy, 29 Nov 2026), so a
              conversation carries on. A minute with nothing asked and no walk open, and it turns itself off. */
      var rec = null, wantListen = false, voice = false, QUIET = 60000, WALK_QUIET = 180000, deaf = false;
      var listen = function(){
        if (speaking || !voice || dictating() || notebookOpen()) return;
        wantListen = true;
        if (rec) return;
        if (window.HubHelpTest) { show('listening'); return; }                    /* the checks speak through HubHelp.heard */
        if (!SR || deaf) { askShow(true); return; }                               /* no listening here: the typed box is the way in */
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
          if (TYPE && /not-allowed|service-not-allowed|audio-capture|network|language-not-supported/.test(err)) {
            deaf = true; wantListen = false; askShow(true);                       /* this browser will not listen: carry on in writing */
            if (!task && !speaking) { caption('Type your question in the box below.'); setTimeout(function(){ if (!task && !speaking) caption(''); }, 6000); }
            return;
          }
          if (/not-allowed|service-not-allowed|audio-capture|network/.test(err)) {
            voice = false; wantListen = false;
            caption(err === 'network' ? 'I cannot hear you just now. Check the connection, then press Help again.' : 'The microphone is turned off for this page. Allow it in the address bar, then press Help.');
            return;
          }
          if (wantListen && !speaking) {
            if (Date.now() - lastActive > (task ? WALK_QUIET : QUIET)) { if (TYPE) { wantListen = false; return; }   /* the box stays; only the microphone rests */
              voice = false; wantListen = false; turn++; end(); return; }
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
      /* HELP LISTENS FIRST (Ramy, 30 Nov 2026: "If I press on help and I start talking, it should not also start talking
         ... we're just talking over each other"). A press only listens. If nothing is said for a few seconds it says
         what it is for, once: four seconds after the first press, seven after a later one. */
      var nudgeSoon = function(first){
        clearTimeout(nudgeTimer); var at = turn;
        if (first) line('hi');                                                       /* fetched now, so it is ready if needed */
        nudgeTimer = setTimeout(function(){ if (turn !== at || task || speaking || hearing || !voice) return;
          (first ? sayLine('hi', 'Hi. Ask me how to do anything on this page.') : sayLine('more', 'How can I help?')).then(function(){ if (off) { lost(); return; } listen(); }); }, first ? 4000 : 7000);
      };
      btn.addEventListener('mousedown', function(e){ e.preventDefault(); });        /* the cursor stays in the box being written */
      btn.addEventListener('click', function(){
        if (dictating()) { caption('Press Stop dictating first, then press Help.'); setTimeout(function(){ if (!task && !speaking) caption(''); }, 6000); return; }
        if (rec || (window.HubHelpTest && btn.dataset.state === 'listening') || (TYPE && voice && !speaking)) { voice = false; stopListening(); askShow(false); show('idle'); if (!task) caption(''); return; }       /* listening, or the typed box open: turn Help off */
        try { if (!ctx) ctx = new AC(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { ctx = null; }
        off = false; voice = true; lastActive = Date.now(); turn++; hush();          /* idle or speaking: stop talking and listen */
        /* The first press says what it is for; after that it just listens. If nothing is said for a few seconds
           it asks once (someone who presses it and does not know what to do). */
        var first = !greeted; greeted = true;
        listen(); nudgeSoon(first);
        if (TYPE) { askShow(true); if (!SR || deaf) setTimeout(function(){ try { askIn.focus(); } catch (er) {} }, 60); }   /* nothing to hear with: the cursor goes to the question */
      });
      q('#hubHelpEnd').addEventListener('click', function(){ turn++; hush(); voice = false; end(); askShow(false); });
      /* A TYPED QUESTION is a heard one: the same words go to the same place, and the answer is spoken and written. */
      askBox.addEventListener('submit', function(e){
        e.preventDefault();
        var t = (askIn.value || '').trim(); if (!t) return;
        askIn.value = ''; clearTimeout(nudgeTimer); lastActive = Date.now();
        try { if (!ctx) ctx = new AC(); if (ctx.state === 'suspended') ctx.resume(); } catch (er) { ctx = null; }
        hush(); stopListening(); heard(t);
      });
      /* A step that reloads the page ends the walk there. One written line says where things stand afterwards. */
      var AFTER_KEY = 'hub:o:helpAfter';
      window.addEventListener('pagehide', function(){ try { var s = task && task.steps[task.i]; if (s && s.reload) window.sessionStorage.setItem(AFTER_KEY, JSON.stringify({ at: Date.now(), page: PAGE, text: typeof s.reload === 'string' ? s.reload : '' })); } catch (e) {} });
      try {
        var after = JSON.parse(window.sessionStorage.getItem(AFTER_KEY) || 'null'); window.sessionStorage.removeItem(AFTER_KEY);
        if (after && after.text && after.page === PAGE && Date.now() - after.at < 30000) { caption(after.text); setTimeout(function(){ if (!task && !speaking && !voice) caption(''); }, 9000); }
      } catch (e) {}
      /* ONTO THE NEXT PAGE (Ramy, 1 Dec 2026: "you click on it, and then you end up in a different page, and obviously
         help stops ... could it carry over to the next page until I say like thank you or stop or go away"). While Help is
         on, leaving the page writes a note in this tab's own storage: that it was on, what was said, and, if a walk was
         open or had just ended, what was asked for. The next page's Help reads it once, within a minute and a half, and
         comes on by itself. With a walk, it asks what comes next on this page; without one, it asks how it can help. It
         stops when it is thanked or sent away, when Help is pressed, after the usual quiet minute, or when the tab is
         closed. Words only: nothing written on the page goes in the note. */
      var CARRY_KEY = 'hub:o:helpCarry';
      window.addEventListener('pagehide', function(){
        try {
          if (!voice) { window.sessionStorage.removeItem(CARRY_KEY); return; }
          var goal = walkAsk && (task || Date.now() - walkEndAt < 15000) ? walkAsk.text : '';
          window.sessionStorage.setItem(CARRY_KEY, JSON.stringify({ at: Date.now(), from: PAGE, history: history.slice(-8), goal: goal }));
        } catch (e) {}
      });
      try {
        var carry = JSON.parse(window.sessionStorage.getItem(CARRY_KEY) || 'null'); window.sessionStorage.removeItem(CARRY_KEY);
        if (carry && Date.now() - carry.at < 90000 && !dictating()) {
          (carry.history || []).forEach(function(h){ if (h && (h.who === 'tutor' || h.who === 'help')) note(h.who, h.text); });
          try { if (!ctx) ctx = new AC(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { ctx = null; }
          /* sound may wait for a first click on a new page: the first click or key wakes it, and the words are written meanwhile */
          var wake = function(){ try { if (ctx && ctx.state === 'suspended') ctx.resume(); } catch (e) {} document.removeEventListener('pointerdown', wake, true); document.removeEventListener('keydown', wake, true); };
          document.addEventListener('pointerdown', wake, true); document.addEventListener('keydown', wake, true);
          off = false; voice = true; greeted = true; lastActive = Date.now(); show('idle'); if (TYPE) askShow(true);
          if (carry.goal) {
            /* the walk went on to this page: Help is asked, with what was said, what comes next here */
            setTimeout(function(){ if (voice && !task && !speaking) heard('I have just opened this page from the last one. If what I asked for goes on here, give me the next step. If not, ask how you can help.'); }, 500);
          } else {
            setTimeout(function(){ if (voice && !task && !speaking) sayLine('more', 'How can I help?').then(function(){ if (voice) listen(); }); }, 500);
          }
        }
      } catch (e) {}
      /* For the checks that walk each page: what Help is doing, its guide, and a way to speak to it without a microphone. */
      window.HubHelp = {
        heard: heard,
        state: function(){ return { on: voice, button: btn.dataset.state, task: task ? { id: task.id, i: task.i, n: task.steps.length } : null, said: sayBox.hidden ? null : sayText.textContent, tip: tipBox.hidden ? null : q('#hubHelpTipText').textContent, aim: (function(){ var a = q('.hub-help-aim'); return a ? (a.id || a.className) : null; })() }; },
        guide: function(){ return guideNow(); }, screen: function(){ return screenNow(); }, facts: function(){ return factsNow(); },
        page: PAGE, who: WHO, about: ABOUT,
        payload: function(event, said){ return payload(event, said); },
        steps: function(id){ return GUIDE[id] ? stepsOf(id).map(function(s){ var el = aimOf(s.aim); return { kind: s.kind, text: stepText(s), aim: typeof s.aim === 'string' ? s.aim : (s.aim ? 'fn' : null), found: !!el, shown: seen(el), skip: !!(s.skip && s.skip()), settle: !!s.settle, reload: !!s.reload }; }) : null; },
        avail: function(id){ return GUIDE[id] ? availOf(id) : null; },
        ids: function(){ return Object.keys(GUIDE); },
        tips: function(){ return TIPS.map(function(t){ return { id: t.id, after: t.after || null, text: pick1(t.text) }; }); }
      };
      try { document.dispatchEvent(new Event('hub:help')); } catch (e) {}
    }
  } catch (e) {}
})();
