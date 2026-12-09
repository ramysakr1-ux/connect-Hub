/* THE OVERALL COMMENT, DRAFTED BY LITE (Ramy, 9 Dec 2026: "the overall comment should be written by Light based on the
   trainee's performance, but it should also be a generic one where some adjectives could be edited by the trainer";
   "have a slightly different action point for each of them"; "we wish her or we wish him ... recommend them for a job";
   then, of the proposal, "yes to all four, build it").
   His model is the shape. The fixed sentences are his. The words that change come from the trainee's record: the
   strengths and action points from the TP feedback across the whole course, the progress from the CELTA 5 stages, the
   written-assignments sentence from the assignment record, the recommendation from the final grade, and the pronoun
   from the trainee's own answers. A tutor can change each of them, or edit the text freely. Read by the grades report
   (13_grades_report.html), which keeps the text in tracker.grades.overall and the choices beside it. */
(function (root) {
  var A = '’';   // the report's apostrophe
  /* One line per criterion: s = a strength, after "characterised by" (lesson criteria only);
     a = an action point, after "would benefit from"; r = what it would enable, after "This would enable her to".
     a2/r2 = a second wording the tutor can choose. */
  var BANK = {
    '1a': { s: 'a clear awareness of learners' + A + ' needs', a: 'responding more closely to the needs of the learner group', r: 'engage learners more fully' },
    '1b': { s: 'sensitivity to learners' + A + ' cultural backgrounds', a: 'taking greater account of cultural factors that may affect learning', r: 'meet the needs of a wider range of learners' },
    '1c': { s: 'good use of learners' + A + ' previous experience', a: 'drawing more fully on learners' + A + ' previous learning experiences', r: 'build more effectively on what learners already know' },
    '1d': { s: 'a positive rapport with learners', a: 'involving all learners more fully in learning activities', r: 'keep every learner actively engaged' },
    '2a': { s: 'an appropriate balance of teacher and student talking time', a: 'grading teacher language more closely to the level of the group', r: 'increase student talking time' },
    '2b': { s: 'sensitive error correction', a: 'correcting learners' + A + ' errors more systematically', r: 'improve the accuracy of learners' + A + ' language' },
    '2c': { s: 'clear contexts for new language', a: 'establishing clearer contexts for new language', r: 'show learners how new language is used in real communication' },
    '2d': { s: 'accurate models of language', a: 'providing clearer models of the target language', r: 'give learners a reliable model to work from' },
    '2e': { s: 'thorough clarification of new language', a: 'providing learners with more opportunities to discover language independently', r: 'further promote learner autonomy',
            a2: 'clarifying meaning, form and pronunciation in greater depth', r2: 'give learners a firmer grasp of new language' },
    '2f': { s: 'a good awareness of register', a: 'drawing learners' + A + ' attention more clearly to register', r: 'help learners choose language appropriate to the situation' },
    '2g': { s: 'well-designed controlled and freer practice', a: 'providing more extensive controlled and freer practice', r: 'help learners use new language with greater accuracy' },
    '3a': { s: 'well-staged receptive skills work', a: 'staging receptive skills tasks more carefully', r: 'develop learners' + A + ' receptive skills more fully' },
    '3b': { s: 'well-supported productive skills work', a: 'preparing learners more fully for productive skills tasks', r: 'help learners communicate with greater fluency' },
    '4a': { a: 'stating lesson aims more precisely', r: 'plan more focused lessons' },
    '4b': { a: 'ordering activities more logically towards the lesson aims', r: 'build each lesson more clearly towards its aims' },
    '4c': { a: 'adapting materials more closely to the learners' + A + ' needs', r: 'meet learners' + A + ' needs more closely' },
    '4d': { a: 'presenting materials more professionally', r: 'produce materials that are clear for learners to use' },
    '4e': { a: 'describing lesson procedures in more detail', r: 'anticipate how each stage will run in class' },
    '4f': { a: 'planning a wider range of interaction patterns', r: 'give learners more varied opportunities to interact' },
    '4g': { a: 'building more variety into lessons', r: 'maintain learners' + A + ' interest across the lesson' },
    '4h': { a: 'allocating more realistic timings to each stage', r: 'complete each lesson as planned' },
    '4i': { a: 'analysing target language in greater depth at the planning stage', r: 'clarify language more confidently in class' },
    '4j': { a: 'anticipating learners' + A + ' difficulties in more detail at the planning stage', r: 'deal more confidently with problems as they arise' },
    '4k': { a: 'planning more specific solutions to anticipated problems', r: 'deal more confidently with problems as they arise' },
    '4l': { a: 'using skills terminology more accurately in plans', r: 'describe the aims of skills lessons more precisely' },
    '4m': { a: 'working more closely with colleagues when planning', r: 'make the most of collaborative planning' },
    '4n': { a: 'evaluating plans more critically after each lesson', r: 'plan each lesson in the light of the last' },
    '5a': { s: 'a well-organised classroom', a: 'arranging the classroom more effectively for each stage', r: 'make interaction easier for learners' },
    '5b': { s: 'well-managed group work', a: 'managing group activities more efficiently', r: 'make better use of lesson time' },
    '5c': { s: 'a good range of teaching techniques', a: 'using a wider range of teaching techniques', r: 'meet the demands of different lesson types more effectively' },
    '5d': { s: 'a clear focus on the lesson aims', a: 'keeping lessons more closely focused on their main aims', r: 'achieve lesson aims more fully' },
    '5e': { s: 'skilful use of materials', a: 'exploiting materials more fully', r: 'support learning more effectively' },
    '5f': { s: 'clear instructions', a: 'giving clearer, more concise instructions', r: 'set up tasks more efficiently' },
    '5g': { s: 'effective checking techniques', a: 'checking learners' + A + ' understanding more systematically', r: 'build each stage on secure understanding' },
    '5h': { s: 'useful feedback on tasks', a: 'giving more thorough feedback on tasks', r: 'make the outcome of each task clear to learners' },
    '5i': { s: 'an appropriate pace', a: 'adjusting the pace of the lesson more closely to the learners', r: 'keep learners challenged throughout the lesson' },
    '5j': { s: 'purposeful monitoring', a: 'developing more purposeful monitoring techniques to inform subsequent feedback', r: 'respond more effectively to learners' + A + ' emerging language needs' },
    '5k': { s: 'good time management', a: 'managing time more carefully so that lessons finish on time', r: 'complete each lesson as planned' },
    '5l': { a: 'keeping the portfolio more fully up to date', r: 'keep an accurate record of progress across the course' },
    '5m': { a: 'reflecting more critically on lessons in the light of feedback', r: 'identify priorities for further development more clearly' },
    '5n': { a: 'acting more fully on feedback', r: 'build more steadily on each lesson' }
  };
  var ORDER = Object.keys(BANK);
  /* The comment never uses the subject pronoun: the subject is always the trainee's first name. */
  var PRON = { her: { pos: 'her', obj: 'her' }, his: { pos: 'his', obj: 'him' }, their: { pos: 'their', obj: 'them' } };
  /* the tutor's words, offered in place of Lite's (nothing in the record measures commitment or names an adjective) */
  var CHOICES = {
    c: ['consistent', 'strong', 'clear', 'growing'],
    f: ['responded positively', 'responded constructively', 'responded well', 'responded'],
    g: ['became increasingly', 'were consistently'],
    adj: ['learner-centred', 'well-structured', 'confident', 'engaging']
  };
  var NUM = ['', 'one', 'two', 'three', 'all four'];
  /* The closing. How strongly Lite recommends follows the final grade at first; the tutor can choose any of the three
     (9 Dec 2026: it used to offer none above the grade, so a Pass had nothing to choose). Cambridge says nothing about references (Handbook June 2025, 7.11; syllabus; CELTA 5): the center's own
     templates close every comment with a recommendation and good wishes. */
  var RECOMMEND = [
    function (o) { return 'would be happy to recommend ' + o + ' to future employers'; },
    function (o) { return 'would highly recommend ' + o + ' to future employers'; },
    function (o) { return 'would recommend ' + o + ' to future employers without hesitation'; }
  ];
  var REC_FOR = { 'PASS': 0, 'PASS B': 1, 'PASS A': 2 };
  /* the final grades a draft is written for: no draft for a Fail, or for Withdrawn, Extension or Deferral */
  var GRADED = ['PASS', 'PASS B', 'PASS A'];
  var cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  var str = function (x) { return typeof x === 'string' && x ? x : ''; };

  /* The trainee's own answers (About you), by the rule the marking page (mknPro) and the handover (pronounOf) use:
     their pronouns where they wrote any; otherwise their answer to the gender question (Female: her, Male: his);
     otherwise "their". Never guessed from a name. */
  function pronounOf(about) {
    about = about || {};
    var p = String(about.pronouns || '').trim().toLowerCase();
    var k = /^she\b/.test(p) ? 'her' : /^he\b/.test(p) ? 'his' : /^they\b/.test(p) ? 'their' : '';
    if (!k) { var g = String(about.gender || '').toLowerCase(); k = g === 'woman' ? 'her' : g === 'man' ? 'his' : ''; }
    return { p: k || 'their', known: !!k };
  }

  /* the criteria a feedback point is tagged with, as the TP feedback editor stores them (<span class="tag" data-c="5f">) */
  function codesOf(html) {
    var out = [], m, re = /<span\b([^>]*)>/g;
    while ((m = re.exec(String(html || '')))) {
      if (!/\bclass="[^"]*\btag\b/.test(m[1])) continue;
      var c = (m[1].match(/\bdata-c="([^"]*)"/) || [])[1];
      if (c && BANK[c.toLowerCase()] && out.indexOf(c.toLowerCase()) < 0) out.push(c.toLowerCase());
    }
    return out;
  }

  /* Every returned TP, criterion by criterion. The latest TP decides whether a criterion is a strength or an action
     point (Ramy, 20 Nov 2026: "if 2A was a problem earlier, but now it's fixed, then it should no longer be a problem");
     within one TP an action point outweighs a strength. Planning and teaching both count. */
  function tally(history) {
    var crit = {};
    Object.keys(history || {}).map(Number).filter(function (n) { return n >= 1 && history[n] && history[n].state && history[n].state.lists; })
      .sort(function (a, b) { return a - b; }).forEach(function (n) {
        var L = history[n].state.lists;
        [['S', 'lSP'], ['S', 'lST'], ['A', 'lAP'], ['A', 'lAT']].forEach(function (k) {
          (L[k[1]] || []).forEach(function (pt) {
            codesOf(pt && pt.html).forEach(function (code) {
              var c = crit[code] || (crit[code] = { s: {}, a: {}, star: false, last: null });
              (k[0] === 'S' ? c.s : c.a)[n] = 1;
              if (k[0] === 'A' && pt.star) c.star = true;
              if (!c.last || n > c.last.tp || (n === c.last.tp && k[0] === 'A' && c.last.kind === 'S')) c.last = { tp: n, kind: k[0] };
            });
          });
        });
      });
    var size = function (o) { return Object.keys(o).length; };
    var codes = Object.keys(crit);
    /* strengths: in the most TPs first, then the newest (lesson criteria only: a plan is not "characterised by") */
    var strengths = codes.filter(function (c) { return crit[c].last.kind === 'S' && BANK[c].s; })
      .sort(function (x, y) { return size(crit[y].s) - size(crit[x].s) || crit[y].last.tp - crit[x].last.tp || ORDER.indexOf(x) - ORDER.indexOf(y); });
    /* action points (his rule of 20 Nov 2026): starred first, then repeated, then in the most TPs, then the newest */
    var actions = codes.filter(function (c) { return crit[c].last.kind === 'A'; })
      .sort(function (x, y) {
        var X = crit[x], Y = crit[y];
        return (Y.star - X.star) || ((size(Y.a) >= 2) - (size(X.a) >= 2)) || size(Y.a) - size(X.a) || Y.last.tp - X.last.tp || ORDER.indexOf(x) - ORDER.indexOf(y);
      });
    return { crit: crit, any: codes.length > 0, strengths: strengths, actions: actions, open5n: !!(crit['5n'] && crit['5n'].last.kind === 'A') };
  }

  /* rec: the tracker's flat record (HubTracker.recordFor). Four assignments, each PASS, RES, FAIL, FAILRES or ''. The
     sentence is said only when all four are decided and a Pass is still open (at most one failed, Handbook 11.6). */
  function written(rec) {
    var v = ['fol_r', 'lrt_r', 'srt_r', 'lfc_r'].map(function (k) { return (rec || {})[k] || ''; });
    var fail = v.filter(function (x) { return x === 'FAIL'; }).length, res = v.filter(function (x) { return x === 'RES'; }).length;
    var done = v.every(function (x) { return x === 'PASS' || x === 'RES' || x === 'FAIL'; });
    if (!done || fail > 1) return null;
    return { fail: fail, res: res };
  }
  /* kind 'rec' says what the record says; 'plain' leaves out "successfully" or the resubmission, never a failed one */
  function writtenLine(w, kind, P) {
    if (!w) return '';
    if (kind === 'plain' && !w.fail) return cap(P.pos) + ' written assignments met the required assessment criteria.';
    if (w.fail) return 'Three of ' + P.pos + ' four written assignments met the required assessment criteria' + (w.res ? ', ' + NUM[w.res] + ' of them on resubmission' : '') + '.';
    if (w.res) return cap(P.pos) + ' written assignments met the required assessment criteria, ' + (w.res === 4 ? 'all four' : NUM[w.res] + ' of them') + ' on resubmission.';
    return cap(P.pos) + ' written assignments successfully met the required assessment criteria.';
  }
  /* an action point by its code; "2e*" is 2e's second wording */
  var baseOf = function (k) { return String(k).replace('*', ''); };
  var actOf = function (k) { var b = BANK[baseOf(k)]; return String(k).indexOf('*') > 0 ? { a: b.a2, r: b.r2 } : { a: b.a, r: b.r }; };
  var okS = function (c) { return !!(BANK[c] && BANK[c].s); };
  var okA = function (c) { var b = BANK[baseOf(c)]; return !!b && (String(c).indexOf('*') < 0 || !!b.a2); };

  /* name: the trainee's name; rec: HubTracker.recordFor(tr), with finalGrade the grade chosen now; history:
     HubTracker.tpHistory(tr); picks: the choices (a draft's own values, saved beside the text, give the same text back).
     Returns the text and the same text as pieces: { t } fixed words, { br } a new paragraph, { k, t, i } a word that
     changes (k: c commitment, f feedback, g progress, adj adjective, s strength, w written assignments, a action point,
     rec recommendation; p pronoun and r result follow from other choices). */
  function draft(name, rec, history, picks) {
    picks = picks || {}; rec = rec || {};
    var t = tally(history), first = String(name || '').trim().split(/\s+/)[0] || '';
    var g = str(picks.g) || (rec.stage2 === 'ABOVE' && rec.stage3 === 'ABOVE' ? 'were consistently' : 'became increasingly');
    var v = {
      p: PRON[picks.p] ? picks.p : 'their',
      c: str(picks.c) || (g === 'were consistently' ? 'strong' : 'consistent'),
      f: str(picks.f) || (t.open5n ? 'responded' : 'responded positively'),
      g: g,
      adj: str(picks.adj) || 'learner-centred',
      s: Array.isArray(picks.s) ? picks.s.filter(okS) : t.strengths.slice(0, 3),
      a: Array.isArray(picks.a) ? picks.a.filter(okA) : t.actions.slice(0, 2),
      w: picks.w === 'plain' ? 'plain' : 'rec',
      rec: RECOMMEND[picks.rec] ? +picks.rec : (REC_FOR[rec.finalGrade] != null ? REC_FOR[rec.finalGrade] : 0)
    };
    var P = PRON[v.p], wr = written(rec), seg = [];
    var put = function (x) { seg.push({ t: x }); }, slot = function (k, x, i) { seg.push({ k: k, t: x, i: i }); };
    var para = function () { seg.push({ t: '\n\n', br: 1 }); };
    put(first + ' demonstrated a '); slot('c', v.c); put(' commitment to '); slot('p', P.pos);
    put(' professional development throughout the course and '); slot('f', v.f); put(' to feedback from both tutors and peers. ');
    slot('p', cap(P.pos)); put(' lessons '); slot('g', v.g); put(' '); slot('adj', v.adj);
    if (v.s.length) {
      put(', characterised by ');
      /* the strength with its own "and" goes last, as in the model ("... and an appropriate balance of teacher and student talking time") */
      var order = v.s.map(function (c, i) { return i; }).sort(function (x, y) { return / and /.test(BANK[v.s[x]].s) - / and /.test(BANK[v.s[y]].s) || x - y; });
      order.forEach(function (i, n) { if (n) put(n === order.length - 1 ? ' and ' : ', '); slot('s', BANK[v.s[i]].s, i); });
    }
    put('.');
    if (wr) { put(' '); slot('w', writtenLine(wr, v.w, P)); }
    if (v.a.length) {
      var a1 = actOf(v.a[0]), a2 = v.a[1] ? actOf(v.a[1]) : null;
      para(); put('To further develop '); slot('p', P.pos); put(' teaching practice, ' + first + ' would benefit from '); slot('a', a1.a, 0);
      if (a2) { put(' and '); slot('a', a2.a, 1); }
      /* what each would enable, the second one's first, as in the model; two the same are said once */
      put('. This would enable '); slot('p', P.obj); put(' to ');
      if (a2 && a2.r !== a1.r) { slot('r', a2.r, 1); put(' and '); }
      slot('r', a1.r, 0); put('.');
    }
    para(); put('We wish '); slot('p', P.obj); put(' every success in '); slot('p', P.pos); put(' teaching career and ');
    slot('rec', RECOMMEND[v.rec](P.obj)); put('.');
    return { text: seg.map(function (x) { return x.t; }).join(''), seg: seg, values: v, tally: t, written: wr, first: first,
      top: REC_FOR[rec.finalGrade] != null ? REC_FOR[rec.finalGrade] : 0 };
  }

  /* What a word that changes may become, each as { v, t } (and the criterion's code for a strength or action point).
     A strength or an action point can be any other of the trainee's own; one already in the comment is not offered twice. */
  function options(d, k, i) {
    var v = d.values, P = PRON[v.p], t = d.tally, out = [];
    if (CHOICES[k]) return CHOICES[k].map(function (x) { return { v: x, t: x }; });
    if (k === 'p') return Object.keys(PRON).map(function (x) { return { v: x, t: x }; });
    /* never above the final grade (the proposal Ramy said yes to: "From the final grade, and never above it"); one
       already chosen above it, before the grade went down, stays in the list so it can be moved down */
    /* every wording for every grade (Ramy, 9 Dec 2026: "this phrase should also have choices: would be happy to recommend
       her to future employers"); Lite still starts with the one that follows the final grade */
    if (k === 'rec') return RECOMMEND.map(function (f, n) { return { v: n, t: f(P.obj) }; });
    if (k === 'w') {
      if (!d.written || d.written.fail) return [];
      var rl = writtenLine(d.written, 'rec', P), pl = writtenLine(d.written, 'plain', P);
      return rl === pl ? [] : [{ v: 'rec', t: rl }, { v: 'plain', t: pl }];
    }
    if (k === 's') {
      var usedS = v.s.filter(function (c, n) { return n !== i; });
      if (v.s[i] && t.strengths.indexOf(v.s[i]) < 0) out.push({ v: v.s[i], t: BANK[v.s[i]].s, code: v.s[i] });
      t.strengths.forEach(function (c) { if (usedS.indexOf(c) < 0) out.push({ v: c, t: BANK[c].s, code: c }); });
      return out;
    }
    if (k === 'a') {
      var usedA = v.a.filter(function (c, n) { return n !== i; }).map(baseOf);
      var codes = t.actions.slice();
      if (v.a[i] && codes.indexOf(baseOf(v.a[i])) < 0) codes.unshift(baseOf(v.a[i]));
      codes.forEach(function (c) {
        if (usedA.indexOf(c) >= 0) return;
        out.push({ v: c, t: BANK[c].a, code: c });
        if (BANK[c].a2) out.push({ v: c + '*', t: BANK[c].a2, code: c });
      });
      return out;
    }
    return [];
  }
  /* the choices after one word is changed: the draft's own values, with that one replaced */
  function pick(d, k, i, val) {
    var v = JSON.parse(JSON.stringify(d.values));
    if (k === 's' || k === 'a') v[k][i] = val; else if (k === 'rec') v.rec = +val; else v[k] = val;
    return v;
  }

  /* a recommendation stronger than the final grade: only a comment used before the grade went down can have one */
  function above(d) { return !!d && d.values.rec > d.top; }

  var api = { BANK: BANK, CHOICES: CHOICES, PRON: PRON, RECOMMEND: RECOMMEND, GRADED: GRADED, above: above,
    pronounOf: pronounOf, codesOf: codesOf, tally: tally, written: written, draft: draft, options: options, pick: pick };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HubOverall = api;
})(this);
