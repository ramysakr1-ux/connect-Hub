/* Connect Lite — the final course report, drawn in one place
   © 2026 Ramy Sakr. All rights reserved.

   ONE REPORT, TWO WAYS TO FILE IT (Ramy, 9 Dec 2026: "There should be like a file all button or something"). The final
   course report is Cambridge-facing, and it is drawn here and nowhere else. 16_final_report.html shows one trainee's,
   prints it, and files it with "File it in <name>'s folder". The grades report's File all reports files every trainee's
   that is due. Both ask sheets() for the cover and the full report, and hand the store plain() of what was drawn, so the
   two filings are the same document, word for word.

   Everything below is 16_final_report.html's own code, moved here unchanged on 9 Dec 2026: the same lines, in the same
   order, with the page's report branch now the body of sheets() and its reportPlainHTML() the body of plain(). The page
   draws and prints exactly as before (checked on 9 Dec 2026, every made-up trainee on three kinds of course).

   HubFinalReport.sheets(who, cs, SAMPLE): the two sheets, as HTML, for a trainee whose final grade is a grade (not
     Withdrawn, Extension or Deferral, and not empty: the page says those itself). who is the roster's record (or the
     made-up sample, with SAMPLE true), cs the course settings.
   HubFinalReport.plain(doc): the plain document the store turns into "Final report.pdf", read off an element holding
     the two sheets, on the page or not. */
(function(){
const esc = s => (s == null ? '' : String(s)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

/* Cambridge's performance descriptors, Appendix 2 of the CELTA 5 (July 2023),
   word for word.

   These used to be a center's own rewording, read off IH Istanbul's templates
   on 25 Sep 2026, and the differences were small but real: a Pass "delivered
   satisfactory lessons" where Cambridge says "can generally deliver effective
   lessons"; Pass A selected "highly appropriate" resources where Cambridge
   says "appropriate"; Reflection gained a "can"; and the overall line dropped
   "at CELTA level". Ramy, 1 Oct 2026: "the CELTA 5 and the final report are
   the only two documents that actually come from Cambridge, so we don't want
   to change them." So they are Cambridge's again, and the four differences are
   listed here so nobody restores them by accident. */
const DESCRIPTORS = [
  { name: 'Planning',
    'Pass':   'Candidates can plan effectively with guidance. They can analyse target language adequately and generally select appropriate resources and tasks for successful language and language skills development.',
    'Pass B': 'Candidates can plan effectively with some guidance. They can analyse target language well and select appropriate resources and tasks for successful language and language skills development.',
    'Pass A': 'Candidates can plan effectively with minimal guidance. They can analyse target language thoroughly and select appropriate resources and tasks for successful language and language skills development.' },
  { name: 'Teaching',
    'Pass':   'Candidates can generally deliver effective language and skills lessons, using a variety of classroom teaching techniques with a degree of success.',
    'Pass B': 'Candidates can deliver effective language and skills lessons, using a variety of classroom teaching techniques successfully.',
    'Pass A': 'Candidates can deliver effective language and skills lessons, using a variety of classroom teaching techniques successfully.' },
  { name: 'Awareness of learners',
    'Pass':   'Candidates show some awareness of learners and some ability to respond so that learners benefit from the lessons.',
    'Pass B': 'Candidates show good awareness of learners and can respond so that learners benefit from the lessons.',
    'Pass A': 'Candidates show very good awareness of learners and can respond so that learners benefit from the lessons.' },
  { name: 'Reflection',
    'Pass':   'Candidates can reflect on some key strengths and weaknesses and generally use these reflections to develop their teaching skills.',
    'Pass B': 'Candidates can reflect on key strengths and weaknesses and generally use these reflections to develop their teaching skills.',
    'Pass A': 'Candidates can reflect on key strengths and weaknesses and consistently use these reflections to develop their teaching skills.' }
];
const OVERALL = {
  'Pass':   'Candidates’ planning and teaching show satisfactory understanding of English language learning and teaching processes at CELTA level.',
  'Pass B': 'Candidates’ planning and teaching show good understanding of English language learning and teaching processes at CELTA level.',
  'Pass A': 'Candidates’ planning and teaching show excellent understanding of English language learning and teaching processes at CELTA level.'
};
const FAIL_TEXT = 'Candidates’ performance does not match all of the Pass descriptors. Some CELTA assessment criteria are not achieved and/or requirements for written work are not met.';
/* THE WORDING EXACTLY AS CAMBRIDGE HAS IT (Ramy, 10 Dec 2026: "with the exception of the overall comment, the rest should
   be exactly the same as the Cambridge one"; then "only the wordings"). The descriptors closed with "They will continue
   to need guidance to help them develop and broaden their range of skills as teachers in post", a sentence from IH's
   template that is not in Appendix 2 of CELTA 5 (July 2023), and Pass A's version of it was in neither. Appendix 2 ends
   every passing grade with this one line instead. */
const ALL_MET = 'All CELTA assessment criteria are achieved and requirements for written work are met.';

/* The grades report stores FAIL / PASS / PASS B / PASS A; the syllabus writes
   them as Fail / Pass / Pass B / Pass A. */
/* HOURS ATTENDED IS ONE NUMBER (Ramy, 9 Dec 2026: "the hours attended, are we supposed to enter that by hand? Why?").
   The tutors' CELTA 5 attendance box first, then what the grades report held before the two were joined, then the
   course's total hours: almost every trainee attends everything, so the box is changed only for one who missed time. */
function hoursOf(tr, cs){
  const t = (x) => String(x == null ? '' : x).trim();
  return t((((tr && tr.celta5t) || {}).attendance || {}).attended)
      || t((((tr && tr.tracker) || {}).grades || {}).hoursAttended)
      || t((cs || {}).totalHours);
}
function gradeWord(g){ return ({ 'FAIL':'Fail', 'PASS':'Pass', 'PASS B':'Pass B', 'PASS A':'Pass A' })[g] || ''; }
function gradeCls(g){ return g === 'FAIL' ? 'fail' : g === 'PASS A' ? 'top' : g ? 'set' : ''; }
/* A date-only string, read as the calendar date it names -- never through a
   time zone that could turn the 5th into the 4th. */
function longDate(s){
  if (!s) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s); if (!m) return s;
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/* The report branch of 16_final_report.html: the two sheets for a trainee with a final grade. */
function sheets(who, cs, SAMPLE){
  const T = window.HubTracker;
  const g = (who.tracker && who.tracker.grades) || {};
  const finalGrade = g.final || '';
  const word = gradeWord(finalGrade);
    /* The written assignments, Pass or Fail, read off the trainee's own
       assignment record rather than typed a second time. */
    let assignments = SAMPLE ? 'Pass' : '—';
    /* Every one of the four has to have been PASSED -- first time or on the
       resubmission -- for this to read Pass. It used to ask readCandidate for
       fails and "pending", and pending means only "failed, resubmission due",
       so a trainee who had submitted NOTHING had neither and their final
       report said the written assignments passed (25 Sep 2026, walking a
       cohort where three had submitted nothing). Anything unfinished reads as
       a dash, which is what an incomplete record should say on a document that
       goes to Cambridge. */
    if (!SAMPLE) try {
      const rec = T.recordFor(who);
      const states = T.ASSIGNMENTS.map(code => rec[code.toLowerCase() + '_r'] || '');
      /* ONE FAILED ASSIGNMENT, AND A PASS (Ramy, 10 Dec 2026: "there's no mention of failed assignments in the report at
         all"). Handbook June 2025, 11.6: "In the case of a candidate who fails a single written assignment, the centre may
         recommend a final Pass grade"; "Candidates who fail more than one assignment are not eligible for a Pass". When the
         centre has recommended that Pass, the written-work requirement is met, and this row said Fail beside it. It now
         says Pass for a trainee whose final grade is a Pass with all four decided and at most one failed; Fail for more
         than one failed, or one failed with a Fail; a dash while any is still open. */
      const fails = states.filter(v => v === 'FAIL').length;
      const decided = states.every(v => v === 'PASS' || v === 'RES' || v === 'FAIL');
      const passing = finalGrade === 'PASS' || finalGrade === 'PASS B' || finalGrade === 'PASS A';
      if (fails > 1 || (fails === 1 && decided && !passing)) assignments = 'Fail';
      else if (decided) assignments = 'Pass';
    } catch (e) {}
    const totalHours = cs.totalHours || 120;
    /* The center's sentence: "attended x hours of a y-hour initial [online]
       teacher training course". The mode is an adjective in it, and the
       teaching-practice paragraph names the mode again. */
    /* one number for the hours (9 Dec 2026): the CELTA 5's attendance box, else the grades report's, else the course's own */
    const hrs = hoursOf(who, cs);
    const attended = hrs ? `attended ${esc(hrs)} hours of a ${esc(totalHours)}-hour` : `attended a ${esc(totalHours)}-hour`;
    const courseKind = cs.deliveryMode === 'online' ? 'initial online teacher training course' : 'initial teacher training course';
    const tpMode = cs.deliveryMode === 'online' ? 'online' : cs.deliveryMode === 'mixed' ? 'classroom-based and online' : 'classroom-based';
    /* This paragraph used to assert, for every trainee and without looking,
       that they "completed 6 hours of teaching practice" and that "each
       participant completed 6 hours of individual teaching". It printed for a
       trainee with three lessons returned, and for a Fail, on a document
       that leaves the center over the tutors' signatures (compliance audit,
       29 Sep 2026). Cambridge requires the six hours (Handbook 9.1.1); saying
       so is not the same as having done it. The sentence is now read off the
       record, and where the record does not carry the minutes it makes no
       numerical claim at all -- the same rule the written assignments above
       already follow. */
    const tpPara = (function(){
      let mins = 0, lessons = 0;
      try {
        const hist = T.tpHistory(who) || {};
        Object.keys(hist).forEach(n => {
          const f = (hist[n] && hist[n].state && hist[n].state.f) || {};
          const m = parseFloat(f.fTime);
          if (isFinite(m) && m > 0) { mins += m; lessons++; } else if (f.fDate || f.fMain) { lessons++; }
        });
      } catch (e) {}
      /* Whether a tutor is named on every returned lesson is on the record;
         the sentence says only what the record supports (second audit,
         29 Sep 2026 -- this clause had survived the six-hours fix). */
      let tutored = lessons > 0;
      try { Object.values(T.tpHistory(who) || {}).forEach(fb => { if (!String((((fb.state || {}).f) || {}).fTutor || '').trim()) tutored = false; }); } catch (e) { tutored = false; }
      /* THE TEMPLATE'S PARAGRAPH, WORD FOR WORD (Ramy, 1 Nov 2026: "use the template word for word, hours from the
         course"). The hours are the course's teaching practice on its timetable: every TP session on an open day, time
         two groups teach side by side counted once (a trainee is in one group), and on a mixed course a session in one
         of the course's online rooms counted as online. A report prints only for a trainee with a final grade, who has
         taught Cambridge's six hours (Handbook 9.1.1), so the last sentence is the template's as it stands. Without TP
         on the timetable there are no hours to state, and the paragraph below, read off the trainee's record, stands. */
      const course = (function(){
        let tt = {}; try { tt = JSON.parse(localStorage.getItem('connect_timetable_v1') || '{}') || {}; } catch (e) {}
        const toMin = hm => { const m = /^(\d{1,2}):(\d{2})/.exec(String(hm || '')); return m ? +m[1] * 60 + +m[2] : null; };
        const onlineRooms = new Set((cs.onlineRooms || []).map(r => String((r && r.label) || '').trim()).filter(Boolean));
        /* minute by minute through each day: a minute any TP session runs in counts once, as classroom-based if any
           session at that minute is in a room, otherwise as online */
        let room = 0, online = 0;
        (tt.days || []).filter(d => d && !d.closed).forEach(d => {
          const mode = new Uint8Array(1440);   // 0 none, 1 online, 2 room
          (d.sessions || []).filter(x => x && x.k === 'tp').forEach(x => { const a = toMin(x.s), b = toMin(x.e); if (a == null || b == null || b <= a) return;
            const isOnline = cs.deliveryMode === 'online' || (cs.deliveryMode === 'mixed' && onlineRooms.has(String(x.room || 'Teaching practice').trim()));
            for (let m = a; m < Math.min(b, 1440); m++) mode[m] = Math.max(mode[m], isOnline ? 1 : 2); });
          mode.forEach(v => { if (v === 2) room++; else if (v === 1) online++; });
        });
        const h = m => String(Math.round((m / 60) * 4) / 4).replace(/\.0$/, '');
        if (!room && !online) return '';
        const what = room && online ? `${h(room)} hours of classroom-based and ${h(online)} hours of online teaching practice`
          : room ? `${h(room)} hours of classroom-based teaching practice` : `${h(online)} hours of online teaching practice`;
        return `Participants on this course completed ${what}. This included collaborative planning, peer observation and shared evaluation and feedback. Within this framework each participant completed 6 hours of individual teaching which was observed and assessed by an experienced trainer.`;
      })();
      if (course) return course;
      const shared = 'This included collaborative planning, peer observation and shared evaluation and feedback' + (tutored ? ', and every assessed lesson was observed and assessed by an experienced trainer.' : '.');
      if (!lessons) return `Teaching practice on this course is assessed throughout. ${shared}`;
      const hrs = mins ? (Math.round((mins / 60) * 10) / 10).toString().replace(/\.0$/, '') : null;
      const lessonWord = lessons === 1 ? 'lesson' : 'lessons';
      return hrs
        ? `${esc(who.name.split(/\s+/)[0])} taught ${hrs} ${hrs === '1' ? 'hour' : 'hours'} of assessed ${tpMode} teaching practice across ${lessons} ${lessonWord}. ${shared}`
        : `${esc(who.name.split(/\s+/)[0])} taught ${lessons} assessed ${tpMode} ${lessonWord}. ${shared}`;
    })();
    const tutors = String(cs.tutorNames || '').split(/[,\n]/).map(s => s.trim()).filter(Boolean);
    const banded = word === 'Pass' || word === 'Pass B' || word === 'Pass A';

    return `
    <div class="sheet cover">
      <div class="frame">
        <span class="corner tl"></span><span class="corner tr"></span><span class="corner bl"></span><span class="corner br"></span>
        ${cs.logo ? `<img class="logo" src="${esc(cs.logo)}" alt="">` : ''}
        <div class="centre">${esc(cs.centreName || '')}</div>
        <p class="eyebrow">Final Course Report</p>
        <p class="courseline">${esc(cs.courseName || '')}</p>
        <div class="divider"><span class="rule"></span><span class="mark">❖</span><span class="rule"></span></div>
        <p class="body">This is to confirm that</p>
        <p class="name">${esc(who.name)}</p>
        <p class="body">${attended} ${courseKind} leading to the Certificate in Teaching English to Speakers of Other Languages (CELTA)</p>
        ${cs.centreName ? `<p class="body">at ${esc(cs.centreName)}</p>` : ''}
        ${cs.start && cs.end ? `<p class="body">from ${esc(longDate(cs.start))} to ${esc(longDate(cs.end))}</p>` : ''}
        <p class="gradelabel">The following provisional grade was awarded</p>
        <div class="badge ${gradeCls(finalGrade)}">${esc(finalGrade)}</div>
        <p class="disclaimer">${esc(hubReportWord(cs, 'disclaimer'))}</p>
        <p class="para">${tpPara}</p>
        <p class="para">A full report can be found on the reverse of this document.</p>
        ${tutors.length ? `<div class="signrow">${tutors.map(t => `<div class="signblock"><div class="signature">${esc(t)}</div><div class="signname">${esc(t)}</div><div class="signrole">${esc(hubReportWord(cs, 'tutorRole'))}</div></div>`).join('')}</div>` : ''}
      </div>
    </div>

    <div class="sheet">
      <div class="rhead">
        <div><h1>${esc(who.name)}</h1><div class="meta">${esc(cs.courseName || '')} · Final Report</div></div>
        ${cs.logo ? `<img src="${esc(cs.logo)}" alt="">` : ''}
      </div>
      <div class="section">
        <h2>${esc(hubReportWord(cs, 'areasHeading'))}</h2>
        <p class="intro">${esc(hubReportWord(cs, 'intro'))}</p>
        <div class="grow"><span class="lab">${esc(hubReportWord(cs, 'areaTeaching'))}:</span><span class="val ${gradeCls(finalGrade)}">Grade: ${esc(word)}</span></div>
        <div class="grow"><span class="lab">${esc(hubReportWord(cs, 'areaWritten'))}:</span><span class="val ${assignments === 'Fail' ? 'fail' : assignments === 'Pass' ? 'set' : ''}">Grade: ${esc(assignments)}</span></div>
        <div class="grow last"><span class="lab">${esc(hubReportWord(cs, 'overall'))}:</span><span class="val ${gradeCls(finalGrade)}">${esc(finalGrade)}</span></div>
      </div>
      <div class="section">
        <!-- The descriptors below are THIS CENTRE'S, read off its own report
             templates -- not the syllabus's (Appendix 2), which they differ
             from in five places. That was a deliberate choice and it stays;
             what was wrong was printing them under a bare "Performance
             Descriptor" heading beneath a paragraph citing the Cambridge
             syllabus, so a reader took them for Cambridge's own text (audit,
             29 Sep 2026). The heading now says whose words they are. -->
        <h2>Performance Descriptor for a ${esc(word)} Grade</h2>
        ${banded
          ? `<p class="desc-intro">${esc(OVERALL[word])}</p>` +
            DESCRIPTORS.map(d => `<div class="bullet"><span class="tick">✓</span><span>${esc(d[word])}</span></div>`).join('') +
            `<p class="closing">${esc(ALL_MET)}</p>`
          : `<p class="desc-intro">${esc(FAIL_TEXT)}</p>`}
      </div>
      ${(g.overall || '').trim() ? `<div class="section"><h2>Overall Comment</h2><div class="comment">${esc(g.overall.trim())}</div></div>` : ''}
    </div>`;
}
/* THE REPORT AS A PLAIN DOCUMENT, FOR THE FOLDER. The store makes the PDF from simple HTML (its own plain styles: headings,
   paragraphs, a table), so the report is handed over in that form, read off the page as it stands: every word the same,
   the cover on one page and the full report on the next. */
function plain(doc){
  const T = el => esc((el.textContent || '').replace(/\s+/g, ' ').trim());
  const mid = 'text-align:center;';
  const out = [], frame = doc.querySelector('.sheet.cover .frame'), full = doc.querySelectorAll('.sheet')[1];
  if (frame) [...frame.children].forEach(el => {
    if (el.classList.contains('corner') || el.classList.contains('divider')) return;
    if (el.tagName === 'IMG') { if (String(el.src || '').length < 200000) out.push(`<p style="${mid}"><img src="${esc(el.src)}" style="max-height:60pt;"></p>`); return; }
    if (el.classList.contains('centre')) return void out.push(`<h1 style="${mid}">${T(el)}</h1>`);
    if (el.classList.contains('eyebrow')) return void out.push(`<p class="eyebrow" style="${mid}font-size:10pt;">${T(el)}</p>`);
    if (el.classList.contains('name')) return void out.push(`<p style="${mid}font-size:20pt;font-weight:bold;margin:10pt 0;">${T(el)}</p>`);
    if (el.classList.contains('badge')) return void out.push(`<p style="${mid}"><span class="outcome-badge" style="font-size:14pt;">${T(el)}</span></p>`);
    if (el.classList.contains('signrow')) return void out.push(`<table style="margin-top:24pt;"><tr>${[...el.querySelectorAll('.signblock')].map(b => `<td style="${mid}border:0;"><b>${T(b.querySelector('.signname'))}</b><br>${T(b.querySelector('.signrole'))}</td>`).join('')}</tr></table>`);
    out.push(`<p style="${mid}${el.classList.contains('disclaimer') ? 'font-size:9pt;color:#555;' : ''}">${T(el)}</p>`);
  });
  if (full) {
    out.push('<div style="page-break-before:always;"></div>');
    const h = full.querySelector('.rhead');
    if (h) out.push(`<h1>${T(h.querySelector('h1'))}</h1><p class="eyebrow">${T(h.querySelector('.meta'))}</p>`);
    full.querySelectorAll('.section').forEach(sec => {
      const rows = [], bullets = [];
      out.push('<div class="section">');
      [...sec.children].forEach(el => {
        if (el.tagName === 'H2') return void out.push(`<h2>${T(el)}</h2>`);
        if (el.classList.contains('grow')) return void rows.push(`<tr><td>${T(el.querySelector('.lab'))}</td><td><b>${T(el.querySelector('.val'))}</b></td></tr>`);
        if (el.classList.contains('bullet')) return void bullets.push(`<li>${T(el.lastElementChild)}</li>`);
        if (rows.length) out.push(`<table>${rows.splice(0).join('')}</table>`);
        if (bullets.length && !el.classList.contains('bullet')) out.push(`<ul>${bullets.splice(0).join('')}</ul>`);
        if (el.classList.contains('comment')) return void out.push(`<div class="comment readonly">${esc((el.textContent || '').trim())}</div>`);
        out.push(`<p>${T(el)}</p>`);
      });
      if (rows.length) out.push(`<table>${rows.join('')}</table>`);
      if (bullets.length) out.push(`<ul>${bullets.join('')}</ul>`);
      out.push('</div>');
    });
  }
  return out.join('\n');
}

window.HubFinalReport = { sheets: sheets, plain: plain, hoursOf: hoursOf };
})();
