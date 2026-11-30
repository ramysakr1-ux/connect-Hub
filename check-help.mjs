/**
 * Help on every page, walked (30 Nov 2026).
 *
 *   node check-help.mjs                      every screen, every role that may open it, at a laptop's width
 *   ONLY='tutor · 10_' node check-help.mjs   the screens whose "role · file" matches
 *   WIDTH=390 node check-help.mjs            at a phone's width
 *   WALK=0 node check-help.mjs               only look, do not walk
 *   OUT=help-report.json                     where the full report goes
 *
 * It stands on the same made-up course as walk-with-data.mjs (EXPORT_SEED), with the store cut off, and with a made-up
 * Help pass in the browser, so Help loads. The service is never called: the check answers for it (HubHelpTest), so it
 * can start each walk by name. Then, for every walk the page offers, it does each step the way a person would (clicks
 * the thing lit up, types into it, picks an option) and asks whether Help saw the step done and moved on.
 *
 * What fails: a page that throws or logs an error; Help not loading where the person may be; a walk whose first
 * step lights up nothing; a step that, done, never moves the walk on. Nothing here reaches the live store.
 */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdtempSync, cpSync, existsSync, statSync, rmSync } from 'node:fs';
import { join, extname } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';

const HERE = new URL('.', import.meta.url).pathname;
const seedFile = join(tmpdir(), 'lite-help-seed-' + process.pid + '.json');
execFileSync(process.execPath, [join(HERE, 'walk-with-data.mjs')], { env: { ...process.env, EXPORT_SEED: seedFile }, stdio: 'inherit' });
const { SEED, PARAMS, ROOMS, SCREENS, course, roster } = JSON.parse(readFileSync(seedFile, 'utf8'));
rmSync(seedFile, { force: true });
/* the marking page in its two other states (30 Nov 2026): one script waiting to be marked (t-ali) and one fully marked by
   another tutor, which opens as second marking (t-gul). The seeded course has only returned ones. */
for (const R of [roster, SEED.tutor && SEED.tutor.connect_roster_v1].filter(Boolean)) {
  const T = R.trainees || {};
  if (T['t-ali'] && T['t-ali'].assignments && T['t-ali'].assignments.lsrt) Object.assign(T['t-ali'].assignments.lsrt, { stage: 'submitted', markers: { first: '', second: '', doubleMarked: false }, criteriaMarks: { sub1: [], sub2: [] }, feedback: { outcome: '', generalComment1: '', generalComment2: '' }, margin: { sub1: [] } });
  if (T['t-gul'] && T['t-gul'].assignments && T['t-gul'].assignments.lsrt) Object.assign(T['t-gul'].assignments.lsrt, { stage: 'submitted', markers: { first: 'Olivia Hart', second: '', doubleMarked: false }, criteriaMarks: { sub1: [true, true, true, true], sub2: [] }, feedback: { outcome: '', generalComment1: 'Clear work.', generalComment2: '' } });
}

/* the copy: copy, THEN cut the store off */
const DIR = mkdtempSync(join(tmpdir(), 'lite-help-'));
cpSync(HERE, DIR, { recursive: true, filter: s => !/node_modules|\.git$|\.git\/|_walk-shots/.test(s) });
process.on('exit', () => { try { rmSync(DIR, { recursive: true, force: true }); } catch (e) {} });
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(130));
const storePath = join(DIR, 'hub-store.js');
const store = readFileSync(storePath, 'utf8');
const dead = store.replace(/var URL = 'https:\/\/script\.google\.com[^']*'/, "var URL = 'http://127.0.0.1:9/dead'");
if (dead === store) { console.error('Could not cut the store off in the copy — refusing to run.'); process.exit(1); }
writeFileSync(storePath, dead);

const TYPES = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.ico':'image/x-icon', '.ttf':'font/ttf', '.webmanifest':'application/manifest+json' };
const srv = createServer((q, r) => {
  let f = join(DIR, decodeURIComponent(q.url.split('?')[0] || '/').replace(/^\//, '') || 'index.html');
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
});
await new Promise(r => srv.listen(0, r));
const PORT = srv.address().port;

const PASS = '20991231.' + '0'.repeat(64);        /* the right shape, never valid at Connect: the service is not called */
const ROLES = (process.env.ROLES || 'tutor,trainee,assessor,volunteer').split(',');
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
const WIDTH = parseInt(process.env.WIDTH, 10) || 1280;
const WALK = process.env.WALK !== '0';
const SKIP = new Set(['celta-c17-timetable.html', 'help-on.html', '17_how_it_works.html', 'for-trainers.html', 'offer.html', 'invite.html', 'register.html']);

const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
const report = [];
const failures = [];

function initScript([seed, pass]){
  try {
    if (!sessionStorage.getItem('hh:seeded')) {
      localStorage.clear();
      for (const k of Object.keys(seed)) localStorage.setItem(k, typeof seed[k] === 'string' ? seed[k] : JSON.stringify(seed[k]));
      localStorage.setItem('hub:o:help', pass);
      sessionStorage.setItem('hub:demoVisit', '1'); sessionStorage.setItem('hub:demoSeen', String(Date.now()));
      sessionStorage.setItem('hh:seeded', '1');
    }
  } catch (e) {}
  class FakeSR { start(){ window.__sr = this; } abort(){ const me = this; setTimeout(() => { me.onend && me.onend(); }, 0); } stop(){ this.abort(); } }
  window.SpeechRecognition = FakeSR; window.webkitSpeechRecognition = FakeSR;
  window.HubHelpTest = { answer: (body) => (window.__hhNext ? window.__hhNext(body) : { intent: 'none', say: '' }) };
}

/* A second way into a screen, where the first stands it in one state only (the seeded TP feedback is returned). */
const VARIANTS = { '3_tutor_feedback.html': ['?trainee=t-selin'], '4_feedback_returned.html': [], '10_tutor_assignment_marking.html': ['?trainee=t-ali&a=lsrt', '?trainee=t-gul&a=lsrt'] };
async function openPage(role, screen, query){
  const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 900 } });
  await ctx.route('http://127.0.0.1:9/dead', route => {
    let req = {}; try { req = JSON.parse(route.request().postData() || '{}') || {}; } catch (e) {}
    const tutorish = (role === 'tutor' && req.key === 'KEY') || (role === 'assessor' && req.a === 'AKEY');
    const result = req.op === 'course' && tutorish ? course : req.op === 'roster' && tutorish ? roster : null;
    if (!result) return route.abort();
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, result }) });
  });
  await ctx.route(/celtaconnect\.com/, route => route.abort());          /* never the service */
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => { const t = String(e); if (!/stopping this page on purpose|leaving for your own room|ServiceWorker/.test(t)) errs.push('threw: ' + t.slice(0, 160)); });
  page.on('console', c => { if (c.type() === 'error') { const t = c.text(); if (!/ERR_UNSAFE_PORT|Failed to load resource|net::|ERR_CONNECTION|ServiceWorker|cloudflareinsights|bad HTTP response/.test(t)) errs.push('console: ' + t.slice(0, 160)); } });
  page.on('dialog', d => d.dismiss().catch(() => {}));
  await page.addInitScript(initScript, [SEED[role], PASS]);
  await page.goto(`http://127.0.0.1:${PORT}/${screen}${query != null ? query : PARAMS[screen] || ''}`, { waitUntil: 'domcontentloaded' });
  for (let i = 0; i < 40; i++) { if (await page.evaluate(() => !!window.HubHelp).catch(() => false)) break; await page.waitForTimeout(150); }
  await page.waitForTimeout(400);
  return { ctx, page, errs };
}

const st = (page) => page.evaluate(() => window.HubHelp ? window.HubHelp.state() : null).catch(() => null);

/* Do a step the way a person would. */
async function doStep(page, step){
  const el = await page.evaluateHandle(() => document.querySelector('.hub-help-aim'));
  const has = await el.evaluate(e => !!e).catch(() => false);
  if (!has) return 'nothing lit';
  const info = await el.evaluate(e => ({ tag: e.tagName, type: e.type || '', ce: e.isContentEditable, opts: e.options ? e.options.length : 0, disabled: !!e.disabled }));
  try {
    if (info.tag === 'SELECT') {
      const vals = await el.evaluate(e => [...e.options].map(o => o.value));
      await el.selectOption(vals.find((v, i) => i > 0 && v) || vals[0]);
    } else if (/^type /i.test(step.text || '') && /for example, ([^ .,]+)/i.test(step.text || '') && (info.ce || info.tag === 'TEXTAREA' || info.tag === 'INPUT')) {
      const ex = (step.text.match(/for example, ([^ .,]+)/i) || [])[1];   /* "Type the code ... For example, 5f and a space." */
      await el.click({ timeout: 2500 }).catch(() => el.evaluate(e => e.focus()));
      await page.keyboard.press('End');
      await page.keyboard.type(' ' + ex + (/a space/i.test(step.text) ? ' ' : ''), { delay: 20 });
    } else if (/^delete/i.test(step.text || '') && (info.ce || info.tag === 'TEXTAREA' || info.tag === 'INPUT')) {
      await el.click({ timeout: 2500 }).catch(() => el.evaluate(e => e.focus()));
      await page.keyboard.press(process.platform === 'darwin' ? 'Meta+A' : 'Control+A');
      for (let i = 0; i < 4; i++) await page.keyboard.press('Backspace');
    } else if (/^(typed|edited)$/.test(step.kind) || (step.kind === 'fn' && step.settle) || ((info.tag === 'TEXTAREA' || (info.tag === 'INPUT' && /^(text|search|email|url|number|)$/.test(info.type)) || info.ce) && !/^(focus|click|fn)$/.test(step.kind))) {
      await el.click({ timeout: 2500 }).catch(() => el.evaluate(e => e.focus()));
      await page.keyboard.type(info.type === 'number' ? '45' : 'Testing the help walk on this page.', { delay: 4 });
    } else {
      /* a box of the trainee's words takes a click on a word, not on the space in the middle of it */
      const word = await el.evaluate(e => { if (!e.classList || !e.classList.contains('readonly')) return null;
        const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode()) && !/\w{3}/.test(n.nodeValue)) {}
        if (!n) return null; const i = n.nodeValue.search(/\w{3}/), r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 2);
        n.parentElement.scrollIntoView({ block: 'center' }); const b = r.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }).catch(() => null);
      if (word) { await page.mouse.click(word.x, word.y); await page.waitForTimeout(400); }
      else await el.click({ timeout: 2500 }).catch(() => el.evaluate(e => e.click()));
    }
  } catch (e) { return 'could not do it: ' + String(e).slice(0, 80); }
  return 'done';
}

async function walk(role, screen, id, query){
  const { ctx, page, errs } = await openPage(role, screen, query);
  const out = { id, steps: [] };
  try {
    await page.evaluate((id) => { window.__hhNext = (b) => b.event === 'said' ? { intent: 'start', task: id, say: ((window.HubHelp.steps(id).find(x => !x.skip) || {}).text) || 'start' } : { intent: 'answer', say: b.event }; window.HubHelp.heard('please walk me through it'); }, id);
    await page.waitForTimeout(500);
    for (let n = 0; n < 12; n++) {
      const s = await st(page);
      if (!s) { out.result = (out.steps.at(-1) || {}).reloads ? 'reloaded' : 'help gone'; break; }
      if (!s.task) { out.result = n === 0 ? 'ended at once' : 'finished'; break; }
      const steps = await page.evaluate((id) => window.HubHelp.steps(id), id);
      const step = steps[s.task.i] || {};
      if (process.env.SHOTS && n === 0 && (!process.env.SHOT_WALK || process.env.SHOT_WALK === id)) {   /* SHOTS=<dir>: the first step of each walk, as a person sees it */
        await page.waitForTimeout(700);
        await page.screenshot({ path: join(process.env.SHOTS, `${role}-${screen.replace('.html', '')}${query ? '-open' : ''}-${id}-${WIDTH}.png`) }).catch(() => {});
        if (process.env.SHOT_BARE) {   /* the same view with Help taken off, to tell Help's crowding from the page's own */
          await page.evaluate(() => document.querySelectorAll('#hubHelpBtn, #hubHelp').forEach(e => e.style.visibility = 'hidden'));
          await page.screenshot({ path: join(process.env.SHOTS, `${role}-${screen.replace('.html', '')}-${id}-${WIDTH}-bare.png`) }).catch(() => {});
          await page.evaluate(() => document.querySelectorAll('#hubHelpBtn, #hubHelp').forEach(e => e.style.visibility = ''));
        }
      }
      const url0 = page.url();
      let did = '', moved = false;
      /* a step can take more than one press (mark each criterion): the person keeps going, up to twelve times */
      for (let tries = 0; tries < 12 && !moved; tries++) {
        did = await doStep(page, step);
        if (process.env.DEBUG) console.log('   try', tries, did, await page.evaluate(() => ({ cards: document.querySelectorAll('#mkPanel .mkn-card').length, on: document.querySelectorAll('#mkPanel .mkn-met.on, #mkPanel .mkn-not.on').length, lit: (document.querySelector('.hub-help-aim') || {}).className || null, panel: (document.querySelector('#mkPanel') || {}).className })).catch(() => null));
        for (let k = 0; k < 30; k++) {
          await page.waitForTimeout(200);
          if (page.url().split('#')[0] !== url0.split('#')[0]) { moved = 'navigated'; break; }   /* a tab's own #hash is not leaving the page */
          const s2 = await st(page);
          if (!s2 && step.reload) { moved = 'reloaded'; break; }
          if (!s2 || !s2.task || s2.task.i !== s.task.i) { moved = true; break; }
        }
        if (did === 'nothing lit') break;
      }
      out.steps.push({ i: s.task.i, text: step.text, kind: step.kind, did, moved, reloads: !!step.reload });
      if (moved === 'navigated') { out.result = 'navigated'; break; }
      if (!moved) { out.result = 'stuck'; break; }
    }
    if (!out.result) out.result = 'too long';
  } catch (e) { out.result = 'error: ' + String(e).slice(0, 100); }
  out.errs = errs.slice();
  await ctx.close();
  return out;
}

/* MODEL=1: ask the real model each page's questions (tools/help-questions/<page>.json) through a Help service running on
   this computer, and compare what it chose with what was expected. HELP_AT is that service (e.g.
   http://localhost:3000/api/help/turn) and HELP_PASS a pass it accepts; neither is ever written in this repo. */
const MODEL = process.env.MODEL === '1';
async function askModel(body){
  const r = await fetch(process.env.HELP_AT, { method: 'POST', headers: { 'Content-Type': 'text/plain', Origin: 'http://localhost:8797' }, body: JSON.stringify({ ...body, pass: process.env.HELP_PASS }) });
  if (!r.ok) return { error: r.status };
  const reader = r.body.getReader(); let buf = Buffer.alloc(0);
  for (;;) { const { done, value } = await reader.read(); if (value) buf = Buffer.concat([buf, value]); const nl = buf.indexOf(10); if (nl >= 0) { reader.cancel().catch(() => {}); return JSON.parse(buf.subarray(0, nl).toString()); } if (done) return { error: 'no head' }; }
}
const modelRows = [];
async function modelPage(role, screen, query){
  const file = join(HERE, 'tools', 'help-questions', screen.replace(/\.html$/, '') + '.json');
  if (!existsSync(file)) return;
  /* BASIC=1 asks only the questions marked basic: the first things a reader asks on this page (30 Nov 2026) */
  const qs = JSON.parse(readFileSync(file, 'utf8')).filter(x => x.who === role && (process.env.BASIC !== '1' || x.basic));
  if (!qs.length) return;
  const { ctx, page } = await openPage(role, screen, query);
  let right = 0;
  for (const x of qs) {
    const body = await page.evaluate((said) => window.HubHelp && window.HubHelp.payload('said', said), x.say);
    if (!body) break;
    const got = await askModel(body).catch(e => ({ error: String(e).slice(0, 60) }));
    const chose = got.error ? 'ERROR ' + got.error : got.intent === 'start' ? got.task : got.intent;
    const ok = chose === x.expect || (Array.isArray(x.expect) && (x.expect.includes(chose) || (x.expect.includes('answer') && /^(answer|repeat|where)$/.test(chose)))) || (x.expect === 'answer' && /^(answer|repeat|where)$/.test(chose)) || (x.expect === 'unknown' && chose === 'unknown');
    if (ok) right++;
    modelRows.push({ where: `${role} · ${screen}`, say: x.say, basic: !!x.basic, expect: x.expect, chose, said: got.say || '', ok });
  }
  console.log(`${role} · ${screen}: ${right} of ${qs.length} as expected`);
  await ctx.close();
}
const JOBS = [];
for (const role of ROLES) for (const screen of SCREENS) { JOBS.push([role, screen, null]); for (const v of VARIANTS[screen] || []) JOBS.push([role, screen, v]); }
for (const [role, screen, query] of JOBS) {
  {
    if (SKIP.has(screen)) continue;
    const want = (ROOMS[screen] || {})[role] || 'open';
    if (want === 'refuse' || want.startsWith('goes:')) continue;
    const where = `${role} · ${screen}${query ? ' ' + query : ''}`;
    if (ONLY && !ONLY.test(where)) continue;
    if (MODEL) { if (!query) await modelPage(role, screen, (VARIANTS[screen] || [])[0] || null); continue; }   /* the open state, where there is one */
    const { ctx, page, errs } = await openPage(role, screen, query);
    const look = await page.evaluate(() => {
      const H = window.HubHelp; if (!H) return { mounted: false, text: (document.body.innerText || '').slice(0, 160) };
      const ids = H.ids();
      return { mounted: true, who: H.who, about: H.about, own: !/^the page called /.test(H.about), button: !!document.getElementById('hubHelpBtn'),
        inBar: !!(document.getElementById('hubHelpBtn') || {}).closest?.call(document.getElementById('hubHelpBtn'), '.actionbar'),
        guide: H.guide().map(g => g.id), all: ids, tips: H.tips().length, facts: H.facts().length,
        first: Object.fromEntries(ids.filter(id => H.avail(id)).map(id => { const s = H.steps(id).find(x => !x.skip); return [id, s ? { text: s.text, found: s.found, shown: s.shown } : null]; })),
        sideways: document.documentElement.scrollWidth > innerWidth + 1 };
    }).catch(e => ({ mounted: false, err: String(e).slice(0, 100) }));
    await ctx.close();
    const row = { where, role, screen, ...look, errs: errs.slice(), walks: [] };
    if (!look.mounted && /This room belongs to/.test(look.text || '')) { row.refused = true; console.log(`  ${where}: room refused to this role, Help stays off (correct)`); report.push(row); continue; }
    if (!look.mounted) failures.push(`${where}: Help did not load (${(look.text || look.err || '').replace(/\s+/g, ' ').slice(0, 80)})`);
    else {
      for (const [id, f] of Object.entries(look.first || {})) if (f && !f.found) row.notes = (row.notes || []).concat(`${id}: first step lights nothing ("${f.text}")`);
      if (look.sideways) failures.push(`${where}: the page scrolls sideways with Help on it`);
      if (WALK) for (const id of look.guide) {
        const w = await walk(role, screen, id, query);
        row.walks.push(w);
        if (w.result === 'stuck' || /^error|help gone|too long/.test(w.result)) failures.push(`${where} · ${id}: ${w.result} at step ${(w.steps.at(-1) || {}).i} ("${(w.steps.at(-1) || {}).text || ''}", ${(w.steps.at(-1) || {}).did || ''})`);
        for (const e of w.errs) if (!row.errs.includes(e)) row.errs.push(e);
      }
    }
    for (const e of row.errs) failures.push(`${where}: ${e}`);
    report.push(row);
    const walked = row.walks.map(w => `${w.id}:${w.result}`).join(' ');
    console.log(`${where}: ${look.mounted ? `Help (${look.who}${look.own ? '' : ', common guide only'}) ${look.guide.length} walks, ${look.facts} facts, ${look.tips} tips` : 'NO HELP'}${walked ? ' | ' + walked : ''}`);
  }
}
await browser.close(); srv.close();
if (MODEL) {
  writeFileSync(process.env.OUT || join(tmpdir(), 'lite-help-model.json'), JSON.stringify(modelRows, null, 1));
  const bad = modelRows.filter(r => !r.ok);
  console.log(`\n${modelRows.length - bad.length} of ${modelRows.length} questions answered as expected.`);
  for (const b of bad) console.log(`  ${b.where}: "${b.say}" expected ${b.expect}, got ${b.chose}: ${b.said}`);
  process.exit(0);
}
writeFileSync(process.env.OUT || join(tmpdir(), 'lite-help-report.json'), JSON.stringify(report, null, 1));
console.log(`\n${report.length} pages looked at. Report: ${process.env.OUT || join(tmpdir(), 'lite-help-report.json')}`);
if (!failures.length) { console.log('Help loads and every walk moves on.\n'); process.exit(0); }
console.log(`\n${failures.length} TO LOOK AT:\n`); for (const f of failures) console.log('  ' + f); console.log('');
process.exit(1);
