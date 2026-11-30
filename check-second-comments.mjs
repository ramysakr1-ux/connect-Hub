/**
 * The second marker's comments on the text, end to end (30 Nov 2026).
 *
 *   node check-second-comments.mjs            WIDTH=390 for a phone
 *
 * On a copy of the site with the real store cut off, and a store in memory that answers get and put for a trainee's
 * assignments and runs the store's own merge for a tutor's write (keepSigned_ and keepSecondMargin_, taken from
 * store/gas/Code.js), it checks:
 *   1. a script the 1st marker (Olivia Hart) has marked opens as second marking for another tutor (Selin Yilmaz);
 *      words can be highlighted and commented on there; the comment is the second marker's, carries SY, and the store has it;
 *   2. the 1st marker's tab, opened before that comment, saves a comment of its own: the store keeps both;
 *   3. the second marker deletes the comment: the store drops it, and the 1st marker's old tab saving again does not
 *      bring it back;
 * Nothing here reaches the live store.
 */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdtempSync, cpSync, existsSync, statSync, rmSync } from 'node:fs';
import { join, extname } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';

const HERE = new URL('.', import.meta.url).pathname;
const seedFile = join(tmpdir(), 'lite-c2-seed-' + process.pid + '.json');
execFileSync(process.execPath, [join(HERE, 'walk-with-data.mjs')], { env: { ...process.env, EXPORT_SEED: seedFile }, stdio: 'ignore' });
const { SEED, course, roster } = JSON.parse(readFileSync(seedFile, 'utf8'));
rmSync(seedFile, { force: true });

/* the store's own merge, as deployed */
const gas = readFileSync(join(HERE, 'store/gas/Code.js'), 'utf8');
const grab = name => { const i = gas.indexOf('function ' + name + '('); let d = 0, j = gas.indexOf('{', i); for (; j < gas.length; j++) { if (gas[j] === '{') d++; else if (gas[j] === '}' && !--d) break; } return gas.slice(i, j + 1); };
const merge = new Function(grab('keepSecondMargin_') + '\n' + grab('keepSigned_') + '\nreturn keepSigned_;')();

const DIR = mkdtempSync(join(tmpdir(), 'lite-c2-'));
cpSync(HERE, DIR, { recursive: true, filter: s => !/node_modules|\.git$|\.git\/|_walk-shots/.test(s) });
process.on('exit', () => { try { rmSync(DIR, { recursive: true, force: true }); } catch (e) {} });
const sp = join(DIR, 'hub-store.js'), st0 = readFileSync(sp, 'utf8');
const dead = st0.replace(/var URL = 'https:\/\/script\.google\.com[^']*'/, "var URL = 'http://127.0.0.1:9/dead'");
if (dead === st0) { console.error('Could not cut the store off in the copy.'); process.exit(1); }
writeFileSync(sp, dead);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const srv = createServer((q, r) => {
  let f = join(DIR, decodeURIComponent(q.url.split('?')[0]).replace(/^\//, '') || 'index.html');
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
});
await new Promise(r => srv.listen(0, r));
const PORT = srv.address().port, WIDTH = parseInt(process.env.WIDTH, 10) || 1280;

/* the script: one trainee's LSRT, submitted, marked in full by Olivia Hart, not returned; not a demo */
const TOK = Object.keys(roster.trainees)[1];
const A = roster.trainees[TOK].assignments;
const key = A.lsrt ? 'lsrt' : Object.keys(A)[0];
const sub = A[key];
/* the wording is Lite's shipped default (assignment-defaults.js): its criteria for this assignment */
const defs = readFileSync(join(HERE, 'assignment-defaults.js'), 'utf8');
const nCrit = (() => { const w = {}; try { new Function('window', defs)(w); } catch (e) {} const d = Object.values(w).find(v => v && v[key] && v[key].criteria); return d ? d[key].criteria.length : 4; })();
Object.assign(sub, { stage: 'submitted', markers: { first: 'Olivia Hart', second: '', doubleMarked: false },
  criteriaMarks: { sub1: Array(nCrit).fill(true), sub2: [] }, criteriaComments: { sub1: Array(nCrit).fill(''), sub2: [] },
  feedback: { outcome: '', generalComment1: 'Clear work.', generalComment2: '' }, margin: { sub1: [] }, sub1At: '2026-03-04T10:00:00.000Z' });
delete sub.marked1At;
const STORE = { [TOK]: JSON.parse(JSON.stringify(A)) };
const unDemo = s => { const c = JSON.parse(JSON.stringify(s)); if (c.connect_course_settings) { const cs = typeof c.connect_course_settings === 'string' ? JSON.parse(c.connect_course_settings) : c.connect_course_settings; delete cs.demoToday; c.connect_course_settings = cs; } return c; };

const browser = await chromium.launch();
const fails = [], ok = m => console.log('  ok  ' + m), bad = m => { fails.push(m); console.log('  FAIL ' + m); };
async function open(name, extra, path){
  const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 900 } });
  await ctx.route('http://127.0.0.1:9/dead', async route => {
    let q = {}; try { q = JSON.parse(route.request().postData() || '{}') || {}; } catch (e) {}
    if (process.env.LOG) console.log('    store <-', name, q.op, q.kind || '', q.token || '', q.key ? 'key' : '');
    const reply = o => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(o) });
    if (q.op === 'get' && q.kind === 'assignments' && STORE[q.token]) return reply({ ok: true, result: { data: JSON.parse(JSON.stringify(STORE[q.token])) } });
    if (q.op === 'put' && q.kind === 'assignments' && STORE[q.token]) {
      const was = STORE[q.token], now = q.data || {}, out = {};
      for (const k in now) { const S = was[k], I = now[k]; out[k] = S && I && S.stage === I.stage && String(S.sub1At) === String(I.sub1At) ? merge(S, I) : I; }
      STORE[q.token] = JSON.parse(JSON.stringify(out)); return reply({ ok: true, result: { saved: true } });
    }
    if (q.op === 'course' && q.key === 'KEY') return reply({ ok: true, result: course });
    if (q.op === 'roster' && q.key === 'KEY') return reply({ ok: true, result: roster });
    return reply({ ok: true, result: null });
  });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  page.on('dialog', d => d.accept().catch(() => {}));
  const seed = unDemo(SEED.tutor); seed['chub:tutorName'] = name; Object.assign(seed, extra || {});
  seed.connect_roster_v1 = JSON.parse(JSON.stringify(roster)); seed.connect_roster_v1.trainees[TOK].assignments = JSON.parse(JSON.stringify(STORE[TOK]));
  await page.addInitScript(s => { if (!sessionStorage.getItem('c2')) { localStorage.clear(); for (const k of Object.keys(s)) localStorage.setItem(k, typeof s[k] === 'string' ? s[k] : JSON.stringify(s[k])); sessionStorage.setItem('c2', '1'); } }, seed);
  await page.goto(`http://127.0.0.1:${PORT}/${path || `10_tutor_assignment_marking.html?a=${key}&trainee=${TOK}`}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  return { ctx, page, errs };
}
/* highlight the first words of the work and write a comment the way a tutor does */
async function comment(page, text){
  const where = await page.evaluate(() => {
    const box = document.querySelector('#mkWork .mloc .readonly'); if (!box) return null;
    const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode()) && n.nodeValue.trim().length < 12) {}
    if (!n) return null; const r = document.createRange(); const at = n.nodeValue.search(/\S/); r.setStart(n, at); r.setEnd(n, at + 10);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r); const b = r.getBoundingClientRect(); return { x: b.left + 4, y: b.top + b.height / 2 };
  });
  if (!where) return 'no text to highlight';
  await page.mouse.move(where.x, where.y); await page.evaluate(() => document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true })));
  await page.waitForTimeout(500);
  if (!(await page.locator('#mkSelBar:not([hidden]) .sb-main').count())) return 'no Comment button over the highlight';
  await page.click('#mkSelBar .sb-main'); await page.waitForTimeout(300);
  await page.fill('#meText', text); await page.click('[data-tone="fix"]'); await page.click('.me-save');
  await page.waitForTimeout(3500);
  return 'done';
}
const mine = (who) => (STORE[TOK][key].margin.sub1 || []).filter(c => c.by === who);

console.log(`second marker's comments · ${key} · width ${WIDTH}`);
/* the 1st marker's tab, opened first, before any second marker's comment */
const olivia = await open('Olivia Hart');
/* 1 */
const selin = await open('Selin Yilmaz');
const view = await selin.page.evaluate(() => document.body.innerText);
/second marking/i.test(view) ? ok('opens as second marking for another tutor') : bad('not second marking: ' + view.slice(0, 120));
const r1 = await comment(selin.page, 'Which word here carries the stress?');
r1 === 'done' ? ok('highlight and Comment work on the second marker\'s page') : bad(r1);
const s1 = mine('Selin Yilmaz');
s1.length === 1 && s1[0].role === 'second' && s1[0].tone === 'fix' ? ok('the store has it as the second marker\'s') : bad('store: ' + JSON.stringify(STORE[TOK][key].margin));
const card = await selin.page.evaluate(() => [...document.querySelectorAll('.mcard .mc-crit')].map(x => x.textContent).join(' | '));
!/SY/.test(card) ? ok('no initials on the card: ' + card) : bad('initials still on the card: ' + card);
JSON.stringify(STORE[TOK][key].criteriaMarks.sub1) === JSON.stringify(Array(nCrit).fill(true)) && STORE[TOK][key].markers.first === 'Olivia Hart' ? ok('the 1st marker\'s marks and name untouched') : bad('marks or name changed');
await selin.page.screenshot({ path: join(HERE, '../c2-second-' + WIDTH + '.png') });
/* 2 */
const r2 = await comment(olivia.page, 'Good choice of example.');
r2 === 'done' ? ok('the 1st marker\'s old tab comments') : bad('1st marker: ' + r2);
await olivia.page.reload(); await olivia.page.waitForTimeout(2500);
/Selin Yilmaz/.test(await olivia.page.evaluate(() => [...document.querySelectorAll('.mcard .mc-by')].map(x => x.textContent).join('|'))) ? ok('the 1st marker sees the second marker\'s name under the comment') : bad('no name under the second marker\'s comment on the 1st marker\'s page');
mine('Olivia Hart').length === 1 && mine('Selin Yilmaz').length === 1 ? ok('the store keeps both comments') : bad('after the 1st marker saved: ' + JSON.stringify(STORE[TOK][key].margin.sub1.map(c => c.by)));
/* 3 */
await selin.page.reload(); await selin.page.waitForTimeout(2500);
const del = selin.page.locator('[data-mdel]');
if (await del.count()) { await del.first().click(); await selin.page.waitForTimeout(3500); } else bad('no Delete on the second marker\'s own comment');
mine('Selin Yilmaz').length === 0 ? ok('deleting it takes it off the store') : bad('still there after delete');
const r3 = await comment(olivia.page, 'And here.');
mine('Selin Yilmaz').length === 0 ? ok('the 1st marker\'s old tab does not bring it back') : bad('it came back: ' + r3);
/* 4: the 1st marker asks for double marking; the other tutor's dashboard says so */
await olivia.page.reload(); await olivia.page.waitForTimeout(2500);
await olivia.page.click('#mknMore'); await olivia.page.waitForTimeout(300);
const askBtn = olivia.page.locator('[data-mknmenu="ask"]');
if (await askBtn.count()) { await askBtn.click(); await olivia.page.waitForTimeout(3500); } else bad('no Ask for double marking in More');
(STORE[TOK][key].markers.askSecond || {}).by === 'Olivia Hart' ? ok('asking is on the store, with who asked') : bad('store markers: ' + JSON.stringify(STORE[TOK][key].markers));
/Double marking asked/.test(await olivia.page.evaluate(() => document.body.innerText)) ? ok('the 1st marker\'s page says Double marking asked') : bad('no pill on the 1st marker\'s page');
const dash = await open('Selin Yilmaz', null, '5_tutor_dashboard.html#assignments');
const dt = await dash.page.evaluate(() => document.body.innerText);
/To double-mark/i.test(dt) ? ok('the other tutor\'s dashboard says To double-mark') : bad('dashboard: ' + dt.replace(/\s+/g, ' ').slice(0, 300));
await dash.page.evaluate(() => { const e = [...document.querySelectorAll('.trc')].find(x => /To double-mark/.test(x.textContent)); if (e) e.scrollIntoView({ block: 'center' }); }); await dash.page.waitForTimeout(500);
await dash.page.screenshot({ path: join(HERE, '../c2-dash-' + WIDTH + '.png') });
const odash = await open('Olivia Hart', null, '5_tutor_dashboard.html#assignments');
/To double-mark/i.test(await odash.page.evaluate(() => document.body.innerText)) ? bad('the 1st marker is asked to double-mark their own script') : ok('the 1st marker is not asked');
const selin2 = await open('Selin Yilmaz');   /* a page opened after the asking */
await selin2.page.screenshot({ path: join(HERE, '../c2-asked-' + WIDTH + '.png') });
/Double marking asked · not signed/.test(await selin2.page.evaluate(() => document.body.innerText)) ? ok('the second marker\'s page says it was asked') : bad('no asked pill on the second marker\'s page');
const errs = [...olivia.errs, ...selin.errs, ...dash.errs, ...odash.errs];
errs.length ? bad('page errors: ' + errs.join(' / ')) : ok('no page errors');
await browser.close(); srv.close();
console.log(fails.length ? `\n${fails.length} failed.` : '\nAll passed.');
process.exit(fails.length ? 1 : 0);
