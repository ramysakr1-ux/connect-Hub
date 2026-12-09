/* hub-reader.js: THE READER, one way to look at a material anywhere in Lite.

   Ramy, 10 Dec 2026: the materials "sit inside this kind of like a frame, and you try to zoom in and zoom out, and it's
   just very difficult to zoom in and out because they move very fast. So we need to come up with like a better design
   for that, for all of them". Agreed the same night ("I trust you ... go for it"): one reader for every material.

   - It opens over the whole window, not in a box. The page is as wide as the window allows (up to a comfortable
     reading width), and the reader is the only thing that scrolls: one scrollbar, nothing nested.
   - Zoom moves in fixed steps: Fit, 125%, 150%, 200%, 300%. A button, a key, a notch of the wheel or one pinch on a
     trackpad moves one step, and a step can follow another only after a short pause, so it never races. Ctrl or Cmd
     with plus, minus and 0 zoom the page here instead of the browser.
   - A zoomed page moves with a drag of the mouse, or the trackpad, as any page scrolls. A double click zooms into the
     spot and a second one fits it back.
   - On a phone two fingers pinch and the page follows them; a double tap zooms into the spot.
   - Close, or Esc, goes back to exactly where you were.

   - SIDE BY SIDE stays (Ramy, 19 Nov 2026: "difficult to see the TP plans and the material at the same time"). Where a
     page offers it (side: true) and the screen is wide, "Side by side" docks the reader at the right, and the page
     behind moves left, scrolls and can be read while the material is open. "Whole window" takes it back. The choice
     is kept on the device.

   It sits under Help and the voice guide (z-index 870 against their 879 and up), so both still work while it is open.

   window.hubReader.open({ label, pages, start, from, linesTitle, side })
     pages: [{ name, eyebrow, src, drive, open, openLabel, lines, note }], one or many; many stack, and the bar
       names the one in view.
       name       what the page is ("Student's Book, page 14")
       eyebrow    the small line above the name ("Your materials · 2 of 3"); left out, the reader counts the pages
       src        the picture of the page: a Drive thumbnail, or an image's own address
       drive      the Drive file id. A picture that does not come is asked for once more, then through the store
                  (HubStore.audio, which serves the files a trainee's TP points name), then Drive's own viewer
                  takes its place.
       open       where the page's own link goes, in one named tab ("lite-material") reused material after material
       openLabel  the words on that link; "Open in Drive" for a Drive file
       lines      what to use on the page, under it: [{ text, b }]
       note       a page with no picture and no file says this instead
     start: the page to open at. from: the element to give the focus back to on Close. side: offer Side by side.
*/
(function(){
  'use strict';
  if (window.hubReader) return;

  var STEPS = [1, 1.25, 1.5, 2, 3], MAXW = 1000, LOCK = 260, NEED = 40;
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var CSS = ''
    + '.rd{position:fixed; inset:0; z-index:870; display:flex; flex-direction:column; background:var(--sand-deep, var(--sand)); touch-action:pan-x pan-y; -webkit-text-size-adjust:100%;}'
    + '.rd-bar{flex:none; display:flex; align-items:center; gap:10px; padding:10px 16px; padding-top:max(10px, env(safe-area-inset-top)); background:var(--paper); border-bottom:1px solid var(--row-line); box-shadow:0 6px 18px -14px rgba(20,28,24,.5);}'
    + '.rd-tit{flex:1 1 auto; min-width:0; display:flex; flex-direction:column; gap:2px;}'
    + '.rd-eye{font:700 0.68rem/1.2 \'Karla\',sans-serif; letter-spacing:.08em; text-transform:uppercase; color:var(--grey); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;}'
    + '.rd-eye:empty{display:none;}'
    + '.rd-tit .rd-eye{color:var(--a-red, var(--brick));}'
    + '.rd-tit b{font-family:\'Newsreader\',Georgia,serif; font-size:1.2rem; font-weight:600; line-height:1.2; color:var(--a-forest, var(--teal)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;}'
    + '.rd-zoom{flex:none; display:flex; align-items:center; gap:2px; padding:2px; border-radius:999px; background:var(--sand);}'
    + '.rd-zoom[hidden]{display:none;}'
    + '.rd-zb{width:40px; height:40px; padding:0; border:0; border-radius:999px; background:transparent; color:var(--a-forest, var(--teal)); display:flex; align-items:center; justify-content:center; cursor:pointer;}'
    + '.rd-zb:hover:not(:disabled), .rd-zl:hover:not(:disabled){background:var(--paper);}'
    + '.rd-zb:disabled{opacity:.35; cursor:default;}'
    + '.rd-zl{min-width:56px; height:40px; padding:0 6px; border:0; border-radius:999px; background:transparent; font:700 0.86rem \'Karla\',sans-serif; color:var(--ink); cursor:pointer; font-variant-numeric:tabular-nums;}'
    + '.rd-zl:disabled{cursor:default;}'
    + '.rd-close{flex:none; min-height:44px; padding:0 18px; border-radius:var(--r-control, 10px); border:0; background:var(--a-forest, var(--teal)); color:var(--paper); font:600 0.9rem \'Karla\',sans-serif; cursor:pointer;}'
    + '.rd-zb:focus-visible, .rd-zl:focus-visible, .rd-close:focus-visible, .rd-open:focus-visible{outline:2px solid var(--a-forest, var(--teal)); outline-offset:2px;}'
    + '.rd-sc{flex:1 1 auto; position:relative; overflow:auto; overscroll-behavior:contain; outline:none; padding:0 24px;}'
    + '.rd-sc.rd-zoomed{cursor:grab;} .rd-sc.rd-grab{cursor:grabbing; user-select:none; -webkit-user-select:none;}'
    + '.rd-col{margin:0 auto; padding:18px 0 120px; display:flex; flex-direction:column; gap:28px;}'
    + '.rd-pg{display:flex; flex-direction:column; gap:8px;}'
    + '.rd-cap{position:sticky; left:0; box-sizing:border-box; display:flex; align-items:baseline; justify-content:space-between; gap:12px; width:min(100%, var(--rd-vw, 100%)); font:600 0.82rem/1.35 \'Karla\',sans-serif; color:var(--grey);}'
    + '.rd-cap b{color:var(--ink); font-weight:700; min-width:0;}'
    + '.rd-open{color:var(--a-forest, var(--teal)); font-weight:700; text-decoration:underline; text-underline-offset:3px; white-space:nowrap;}'
    + '.rd-sheet{background:var(--paper); border-radius:4px; box-shadow:0 1px 2px rgba(30,30,40,.08), 0 18px 36px -20px rgba(30,30,40,.4); overflow:hidden;}'
    + '.rd-img{display:block; width:100%; height:auto; aspect-ratio:auto 1 / 1.414; user-select:none; -webkit-user-select:none; -webkit-user-drag:none; -webkit-touch-callout:none;}'
    + '.rd-frame iframe{display:block; width:100%; height:calc(100vh - 150px); height:calc(100dvh - 150px); border:0;}'
    + '.rd-none{position:sticky; left:0; box-sizing:border-box; width:min(100%, var(--rd-vw, 100%)); padding:32px 24px; text-align:center; font:0.92rem/1.6 \'Karla\',sans-serif; color:var(--grey);}'
    + '.rd-none p{margin:0 0 12px;} .rd-none p:last-child{margin:0;}'
    + '.rd-none .rd-open{display:inline-flex; align-items:center; min-height:44px; padding:0 16px; border-radius:var(--r-control, 10px); border:1px solid var(--sand-line); text-decoration:none;}'
    + '.rd-uses{position:sticky; left:0; box-sizing:border-box; width:min(100%, var(--rd-vw, 100%), 640px); background:var(--paper); border-radius:var(--r-card, 14px); padding:14px 16px; box-shadow:var(--nb-shadow); display:flex; flex-direction:column; gap:6px;}'
    + '.rd-uses .rd-eye{margin:0 0 2px;}'
    + '.rd-use{display:flex; justify-content:space-between; gap:12px; font:0.88rem/1.45 \'Karla\',sans-serif; color:var(--ink);}'
    + '.rd-use b{color:var(--a-red, var(--brick)); font-weight:600; text-align:right;}'
    + '.rd-sidebtn{display:none; flex:none; min-height:44px; padding:0 14px; border-radius:var(--r-control, 10px); border:1px solid var(--sand-line); background:var(--paper); color:var(--a-forest, var(--teal)); font:600 0.86rem \'Karla\',sans-serif; cursor:pointer;}'
    + '.rd-sidebtn:hover{border-color:var(--a-forest, var(--teal));}'
    + 'html.rd-on:not(.rd-docked), html.rd-on:not(.rd-docked) body{overflow:hidden !important;}'
    + '@media (max-width:1099px){ html.rd-on.rd-docked, html.rd-on.rd-docked body{overflow:hidden !important;} }'
    + '@media (min-width:1100px){ .rd-side .rd-sidebtn{display:inline-flex; align-items:center;}'
      + ' html.rd-docked .rd{left:auto; width:min(760px, 52vw); box-shadow:-24px 0 48px -24px rgba(10,20,15,.45);}'
      + ' html.rd-docked body{padding-right:min(760px, 52vw);} }'
    + '@media (max-width:560px){ .rd-bar{padding:8px 10px; gap:6px;} .rd-zb{width:38px;} .rd-zl{min-width:46px; padding:0 2px;} .rd-close{padding:0 14px;} .rd-sc{padding:0 10px;} .rd-col{gap:20px; padding-top:12px;} .rd-tit b{font-size:1.02rem;} }'
    + '@media print{ .rd{display:none !important;} }';

  var MINUS = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 9h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var PLUS = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 9h10M9 4v10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  var R = null;

  function style(){
    if (document.getElementById('rdStyle')) return;
    var s = document.createElement('style'); s.id = 'rdStyle'; s.textContent = CSS; document.head.appendChild(s);
  }

  function pageHTML(p, i, o){
    var lines = (p.lines || []).filter(function(l){ return l && (l.text || l.b); });
    var openLabel = p.openLabel || (p.drive ? 'Open in Drive' : 'Open full size');
    var link = p.open ? '<a class="rd-open" href="' + esc(p.open) + '" target="lite-material" rel="noopener">' + esc(openLabel) + '</a>' : '';
    var sheet = p.src
      ? '<div class="rd-sheet"><img class="rd-img" src="' + esc(p.src) + '" alt="' + esc(p.name || 'Page') + '" draggable="false"></div>'
      : p.drive
        ? '<div class="rd-sheet rd-frame"><iframe src="https://drive.google.com/file/d/' + esc(p.drive) + '/preview?hl=en" title="' + esc(p.name || 'Page') + '" allow="fullscreen" allowfullscreen></iframe></div>'
        : '<div class="rd-sheet rd-none">' + (p.note ? '<p>' + esc(p.note) + '</p>' : '') + (p.open ? '<p>' + link + '</p>' : '') + '</div>';
    return '<section class="rd-pg" data-i="' + i + '">'
      + '<div class="rd-cap"><b>' + esc(p.name || '') + '</b>' + (p.src || p.drive ? link : '') + '</div>'
      + sheet
      + (lines.length ? '<div class="rd-uses"><span class="rd-eye">' + esc(o.linesTitle || 'On this page') + '</span>'
        + lines.map(function(l){ return '<div class="rd-use"><span>' + esc(l.text || '') + '</span>' + (l.b ? '<b>' + esc(l.b) + '</b>' : '') + '</div>'; }).join('') + '</div>' : '')
      + '</section>';
  }

  function open(o){
    o = o || {};
    var pages = (o.pages || []).filter(Boolean);
    if (!pages.length) return;
    if (R) close(true);
    style();
    var start = Math.max(0, Math.min(pages.length - 1, +o.start || 0));
    var root = document.createElement('div');
    root.className = 'rd' + (o.side ? ' rd-side' : ''); root.id = 'hubReader';
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', o.label || (pages[start].name || 'The page'));
    var zoomable = pages.some(function(p){ return p.src; });
    root.innerHTML = '<div class="rd-bar">'
        + '<div class="rd-tit"><span class="rd-eye"></span><b></b></div>'
        + '<div class="rd-zoom" role="group" aria-label="Zoom"' + (zoomable ? '' : ' hidden') + '>'
          + '<button type="button" class="rd-zb" data-rd-z="out" aria-label="Zoom out" title="Zoom out">' + MINUS + '</button>'
          + '<button type="button" class="rd-zl" data-rd-z="fit" title="Fit the page to the window">Fit</button>'
          + '<button type="button" class="rd-zb" data-rd-z="in" aria-label="Zoom in" title="Zoom in">' + PLUS + '</button>'
        + '</div>'
        + (o.side ? '<button type="button" class="rd-sidebtn" data-rd-side></button>' : '')
        + '<button type="button" class="rd-close" data-rd-close>Close</button>'
      + '</div>'
      + '<div class="rd-sc" tabindex="0" aria-label="' + esc(pages.length > 1 ? 'The pages' : 'The page') + '. Plus and minus zoom.">'
        + '<div class="rd-col">' + pages.map(function(p, i){ return pageHTML(p, i, o); }).join('') + '</div>'
      + '</div>';
    document.body.appendChild(root);
    document.documentElement.classList.add('rd-on');
    var keep = ''; try { keep = localStorage.getItem('hubReader.side') || ''; } catch (e) {}
    document.documentElement.classList.toggle('rd-docked', !!o.side && keep === '1');
    R = { root: root, o: o, pages: pages, start: start, z: 1, cur: -1, moved: false, acc: 0, wt: 0, lock: 0, gs: 1,
          pts: new Map(), pinch: null, drag: null, tap: null, raf: 0,
          from: o.from || document.activeElement,
          sc: root.querySelector('.rd-sc'), col: root.querySelector('.rd-col'),
          eye: root.querySelector('.rd-tit .rd-eye'), name: root.querySelector('.rd-tit b'),
          zl: root.querySelector('.rd-zl'), zin: root.querySelector('[data-rd-z="in"]'), zout: root.querySelector('[data-rd-z="out"]'),
          sideBtn: root.querySelector('[data-rd-side]') };
    R.secs = Array.prototype.slice.call(root.querySelectorAll('.rd-pg'));
    wire();
    size();
    toStart();
    track();
    try { R.sc.focus({ preventScroll: true }); } catch (e) { R.sc.focus(); }
  }

  function close(quiet){
    if (!R) return;
    var r = R; R = null;
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', onResize);
    if (r.root.parentNode) r.root.parentNode.removeChild(r.root);
    document.documentElement.classList.remove('rd-on', 'rd-docked');
    if (!quiet && r.from && r.from.focus && document.contains(r.from)) { try { r.from.focus({ preventScroll: true }); } catch (e) { r.from.focus(); } }
  }

  /* the width a page has at Fit: the window's, less its margins, up to MAXW */
  function base(){
    var cs = getComputedStyle(R.sc);
    var w = R.sc.clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0);
    return Math.max(160, Math.min(MAXW, w));
  }
  function size(){
    var b = base();
    R.root.style.setProperty('--rd-vw', Math.round(b) + 'px');
    R.col.style.width = Math.round(b * R.z) + 'px';
    show();
  }
  function show(){
    var fit = R.z <= 1.001;
    R.zl.textContent = fit ? 'Fit' : Math.round(R.z * 100) + '%';
    R.zl.disabled = fit;
    R.zout.disabled = fit;
    R.zin.disabled = R.z >= STEPS[STEPS.length - 1] - 0.001;
    R.sc.classList.toggle('rd-zoomed', !fit);
    var d = docked();
    if (R.sideBtn) R.sideBtn.textContent = document.documentElement.classList.contains('rd-docked') ? 'Whole window' : 'Side by side';
    R.root.setAttribute('aria-modal', d ? 'false' : 'true');
  }
  /* docked at the side, with the page behind still in use */
  function docked(){ return !!(R && document.documentElement.classList.contains('rd-docked') && window.matchMedia && matchMedia('(min-width:1100px)').matches); }
  function setSide(on){
    var c = [R.sc.clientWidth / 2, R.sc.clientHeight / 2], a = anchorAt(c[0], c[1]);
    document.documentElement.classList.toggle('rd-docked', on);
    try { localStorage.setItem('hubReader.side', on ? '1' : ''); } catch (e) {}
    size();
    if (a) { var r = a.el.getBoundingClientRect(), s = R.sc.getBoundingClientRect();
      R.sc.scrollLeft += r.left - (s.left + c[0] - a.fx * r.width); R.sc.scrollTop += r.top - (s.top + c[1] - a.fy * r.height); }
  }

  /* the page under a point of the reader, and where on it the point falls */
  function anchorAt(px, py){
    var s = R.sc.getBoundingClientRect(), x = s.left + px, y = s.top + py, best = null, bd = Infinity;
    R.col.querySelectorAll('.rd-sheet').forEach(function(el){
      var r = el.getBoundingClientRect(); if (!r.width) return;
      var d = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0;
      if (d < bd) { bd = d; best = { el: el, r: r }; }
    });
    if (!best) return null;
    var r = best.r;
    return { el: best.el, fx: Math.max(0, Math.min(1, (x - r.left) / r.width)), fy: Math.max(0, Math.min(1, (y - r.top) / r.height)) };
  }
  /* zoom to z, keeping the spot under (px, py) where it is */
  function zoomTo(z, px, py){
    z = Math.max(1, Math.min(STEPS[STEPS.length - 1], z));
    if (Math.abs(z - R.z) < 0.001) return;
    if (px == null) { px = R.sc.clientWidth / 2; py = R.sc.clientHeight / 2; }
    var a = anchorAt(px, py);
    R.z = z;
    R.col.style.width = Math.round(base() * z) + 'px';
    if (a) {
      var r = a.el.getBoundingClientRect(), s = R.sc.getBoundingClientRect();
      R.sc.scrollLeft += r.left - (s.left + px - a.fx * r.width);
      R.sc.scrollTop += r.top - (s.top + py - a.fy * r.height);
    }
    R.moved = true;
    show();
  }
  function step(dir, px, py){
    var z = R.z, next = null, i;
    if (dir > 0) { for (i = 0; i < STEPS.length; i++) if (STEPS[i] > z + 0.01) { next = STEPS[i]; break; } }
    else { for (i = STEPS.length - 1; i >= 0; i--) if (STEPS[i] < z - 0.01) { next = STEPS[i]; break; } }
    if (next != null) zoomTo(next, px, py);
  }
  function local(e){ var s = R.sc.getBoundingClientRect(); return [e.clientX - s.left, e.clientY - s.top]; }

  /* until the reader is moved by hand, the page it opened at stays at the top while the pages above it arrive */
  function toStart(){
    var sec = R.secs[R.start]; if (!sec) return;
    if (R.start === 0) { R.sc.scrollTop = 0; return; }
    R.sc.scrollTop += sec.getBoundingClientRect().top - R.sc.getBoundingClientRect().top - 8;
  }
  /* the page in view names the bar */
  function track(){
    if (!R) return;
    R.raf = 0;
    var s = R.sc.getBoundingClientRect(), line = s.top + Math.min(160, s.height * 0.35), cur = 0;
    R.secs.forEach(function(sec, i){ if (sec.getBoundingClientRect().top <= line) cur = i; });
    if (cur === R.cur) return;
    R.cur = cur;
    var p = R.pages[cur] || {};
    R.eye.textContent = p.eyebrow != null ? p.eyebrow : (R.pages.length > 1 ? 'Page ' + (cur + 1) + ' of ' + R.pages.length : (R.o.eyebrow || ''));
    R.name.textContent = p.name || R.o.label || '';
  }

  function failed(img){
    var sec = img.closest('.rd-pg'), p = sec && R && R.pages[+sec.dataset.i];
    if (!p) return;
    var n = +(img.dataset.tries || 0);
    if (n < 1 && /thumbnail\?/.test(img.src)) {
      img.dataset.tries = n + 1;
      var src = img.src.replace(/&r=\d+$/, '');
      setTimeout(function(){ img.src = src + '&r=1'; }, 800);
      return;
    }
    if (p.drive && n < 2 && window.HubStore && HubStore.audio) {
      img.dataset.tries = 2;
      HubStore.audio(p.drive).then(function(r){
        if (r && r.b64) img.src = 'data:' + (r.mime || 'image/jpeg') + ';base64,' + r.b64; else frame();
      }, frame);
      return;
    }
    frame();
    function frame(){
      var sh = img.closest('.rd-sheet'); if (!sh) return;
      if (p.drive) { sh.classList.add('rd-frame'); sh.innerHTML = '<iframe src="https://drive.google.com/file/d/' + esc(p.drive) + '/preview?hl=en" title="' + esc(p.name || 'Page') + '" allow="fullscreen" allowfullscreen></iframe>'; }
      else { sh.classList.add('rd-none'); sh.innerHTML = '<p>This page did not load.</p>' + (p.open ? '<p><a class="rd-open" href="' + esc(p.open) + '" target="lite-material" rel="noopener">' + esc(p.openLabel || 'Open full size') + '</a></p>' : ''); }
    }
  }

  function onKey(e){
    if (!R) return;
    var k = e.key, t = e.target;
    /* typing somewhere else (Help's own box) is left alone */
    if (t && t.closest && t.closest('input, textarea, select, [contenteditable]')) return;
    if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
    /* docked, the page behind is in use: its keys are its own unless the focus is in the reader */
    if (docked() && !R.root.contains(document.activeElement)) return;
    var cmd = e.ctrlKey || e.metaKey;
    if (k === '+' || k === '=' ) { e.preventDefault(); e.stopPropagation(); R.moved = true; step(1); return; }
    if (k === '-' || k === '_') { e.preventDefault(); e.stopPropagation(); R.moved = true; step(-1); return; }
    if (k === '0') { e.preventDefault(); e.stopPropagation(); R.moved = true; zoomTo(1); return; }
    if (cmd) return;
    if (k === 'Tab') {
      if (docked()) return;
      /* over the whole window, the focus stays in the reader */
      var f = Array.prototype.slice.call(R.root.querySelectorAll('button:not([disabled]), a[href], iframe, [tabindex="0"]'));
      if (!f.length) return;
      var i = f.indexOf(document.activeElement);
      if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
      return;
    }
    if (!R.root.contains(document.activeElement)) { try { R.sc.focus({ preventScroll: true }); } catch (x) { R.sc.focus(); } }
    R.moved = true;
  }
  function onResize(){ if (!R) return; var c = [R.sc.clientWidth / 2, R.sc.clientHeight / 2], a = anchorAt(c[0], c[1]); size();
    if (a) { var r = a.el.getBoundingClientRect(), s = R.sc.getBoundingClientRect();
      R.sc.scrollLeft += r.left - (s.left + c[0] - a.fx * r.width); R.sc.scrollTop += r.top - (s.top + c[1] - a.fy * r.height); } }

  function wire(){
    var root = R.root, sc = R.sc;
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', onResize);
    root.addEventListener('click', function(e){
      if (!R) return;
      if (e.target.closest('[data-rd-close]')) { close(); return; }
      if (e.target.closest('[data-rd-side]')) { setSide(!document.documentElement.classList.contains('rd-docked')); return; }
      var b = e.target.closest('[data-rd-z]'); if (!b || b.disabled) return;
      R.moved = true;
      if (b.dataset.rdZ === 'in') step(1); else if (b.dataset.rdZ === 'out') step(-1); else zoomTo(1);
    });
    root.querySelectorAll('.rd-img').forEach(function(img){
      img.addEventListener('load', function(){ if (R && !R.moved) toStart(); if (R) track(); });
      img.addEventListener('error', function(){ failed(img); });
    });
    sc.addEventListener('scroll', function(){ if (R && !R.raf) R.raf = requestAnimationFrame(track); }, { passive: true });

    /* Ctrl or Cmd and the wheel, which is also how a trackpad pinch arrives in Chrome, Edge and Firefox: one step per
       notch or per pinch, then a pause, however fast the wheel turns. Anywhere in the reader, so the browser itself
       never zooms the page underneath. */
    root.addEventListener('wheel', function(e){
      if (!R) return;
      if (!e.ctrlKey && !e.metaKey) { R.moved = true; return; }
      e.preventDefault();
      var now = Date.now();
      if (now - R.wt > 350) R.acc = 0;
      R.wt = now;
      if (now < R.lock) return;
      R.acc += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
      if (Math.abs(R.acc) < NEED) return;
      var p = local(e);
      step(R.acc < 0 ? 1 : -1, p[0], p[1]);
      R.acc = 0; R.lock = now + LOCK;
    }, { passive: false });
    /* Safari on a Mac sends a trackpad pinch as gesture events: the same steps. On an iPad or iPhone the fingers are
       pointers too, and the pinch below has them. */
    root.addEventListener('gesturestart', function(e){ if (!R || R.pts.size) return; e.preventDefault(); R.gs = e.scale || 1; }, { passive: false });
    root.addEventListener('gesturechange', function(e){
      if (!R || R.pts.size) return;
      e.preventDefault();
      var now = Date.now(); if (now < R.lock) return;
      var r = (e.scale || 1) / (R.gs || 1);
      if (r > 1.12 || r < 0.89) { var p = local(e); step(r > 1 ? 1 : -1, p[0], p[1]); R.gs = e.scale || 1; R.lock = now + LOCK; }
    }, { passive: false });
    root.addEventListener('gestureend', function(e){ if (R && !R.pts.size) e.preventDefault(); }, { passive: false });

    sc.addEventListener('dblclick', function(e){
      /* a double tap is handled below, as taps; the browser's own double click after it would undo it */
      if (!R || e.target.closest('a, button, iframe') || Date.now() - (R.touchAt || 0) < 900) return;
      var p = local(e); zoomTo(R.z > 1.001 ? 1 : 2, p[0], p[1]);
    });

    sc.addEventListener('pointerdown', function(e){
      if (!R) return;
      R.moved = true;
      if (e.pointerType === 'mouse') {
        if (e.button !== 0 || R.z <= 1.001 || e.target.closest('a, button, iframe')) return;
        R.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, l: sc.scrollLeft, t: sc.scrollTop };
        try { sc.setPointerCapture(e.pointerId); } catch (x) {}
        sc.classList.add('rd-grab');
        e.preventDefault();
        return;
      }
      R.touchAt = Date.now();
      R.pts.set(e.pointerId, [e.clientX, e.clientY, e.clientX, e.clientY]);
      if (R.pts.size === 2) { var a = Array.from(R.pts.values()); R.pinch = { d: Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) || 1, z: R.z }; R.tap = null; }
    });
    sc.addEventListener('pointermove', function(e){
      if (!R) return;
      if (R.drag && e.pointerId === R.drag.id) { sc.scrollLeft = R.drag.l - (e.clientX - R.drag.x); sc.scrollTop = R.drag.t - (e.clientY - R.drag.y); return; }
      var q = R.pts.get(e.pointerId); if (!q) return;
      q[0] = e.clientX; q[1] = e.clientY;
      if (R.pinch && R.pts.size === 2) {
        var a = Array.from(R.pts.values()), s = sc.getBoundingClientRect();
        zoomTo(R.pinch.z * Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) / R.pinch.d, (a[0][0] + a[1][0]) / 2 - s.left, (a[0][1] + a[1][1]) / 2 - s.top);
      }
    });
    var up = function(e){
      if (!R) return;
      if (R.drag && e.pointerId === R.drag.id) { R.drag = null; sc.classList.remove('rd-grab'); return; }
      var q = R.pts.get(e.pointerId);
      var was = R.pts.size;
      R.pts.delete(e.pointerId);
      if (R.pts.size < 2) R.pinch = null;
      /* a double tap zooms into the spot, and fits it back */
      if (e.type === 'pointerup' && q && was === 1 && Math.hypot(e.clientX - q[2], e.clientY - q[3]) < 12 && !e.target.closest('a, button, iframe')) {
        var now = Date.now();
        if (R.tap && now - R.tap.t < 320 && Math.hypot(e.clientX - R.tap.x, e.clientY - R.tap.y) < 32) {
          var p = local(e); zoomTo(R.z > 1.001 ? 1 : 2, p[0], p[1]); R.tap = null;
        } else R.tap = { t: now, x: e.clientX, y: e.clientY };
      }
    };
    sc.addEventListener('pointerup', up);
    sc.addEventListener('pointercancel', up);
  }

  window.hubReader = { open: open, close: function(){ close(); }, isOpen: function(){ return !!R; } };
})();
