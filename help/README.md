# Help guides (30 Nov 2026)

Help is the voice guide: a gold Help button, a spoken answer, one step at a time with the thing to press lit up.
`hub-help.js` is the engine and is the same on every page. Each page's knowledge lives here, in `help/<page>.js`
(the page's file name without `.html`, e.g. `help/10_tutor_assignment_marking.js`). `help/common.js` is true on every
page. Read `help/3_tutor_feedback.js` (functions) and `help/common.js` (plain data) as the two worked examples, and
`hub-help.js` from "A condition, written as data" to `screenNow` for exactly what the engine reads.

## Shape of a guide file

```js
HubHelpGuides.add('<page>', function(h){
  // h: q, qa, seen, firstSeen(sel), active(), val(sel), words(el), dialog(), phone(), wide(), holds(cond), textLen(sel), who, page
  var tutor = {
    about: 'the <one line: what this page is and who uses it>',      // goes to the model as "X is on <about>"
    guide: {                                                           // the walks Help can give, by id (a-z, 0-9, _)
      some_task: {
        for: 'What it does, with the other words people use for it (in brackets).',
        avail: { shown: '#thing' },                                    // optional: only offered when this holds (a condition or a function)
        steps: [                                                       // or a function returning steps, for a state that changes the walk
          { text: 'Press Open, at the top right.', aim: '#openBtn', done: { click: '#openBtn' } },
          { text: 'Write the comment.', aim: '#box', done: { typed: '#box', min: 10 }, settle: true },
          { text: 'Press Save.', aim: '#save', done: { any: [{ hidden: '#editor' }, { text: '#status', has: 'Saved' }] }, skip: { hidden: '#save' } }
        ],
        end: 'What is true once it is done, in one sentence.'          // or a function
      }
    },
    facts: ['Short true sentences Help may answer from.', function(){ return 'or a function, for a fact that depends on the page'; }],
    tips: [{ id: 'p-unique-id', text: 'A useful trick on this page, in one sentence.', after: 'some_task', when: { shown: '#x' } }],
    screen: { name: { count: '.row' }, other: { shown: '#banner' }, third: function(){ return 'a short word'; } },   // counts and yes/no only
    names: function(){ return [h.val('#traineeName')]; }               // optional: names on this page, taken out of what is said
  };
  return { tutor: tutor, trainee: {...}, assessor: {...}, volunteer: {...} };   // only the roles who can open the page
});
```

Conditions (`done`, `skip`, `avail`, `when`, `screen`): `{ focus: sel }` `{ click: sel }` (clicked since the step began)
`{ edited: sel }` (input or change since the step began) `{ typed: sel, min: n }` (n more characters than when the step
began) `{ shown: sel }` `{ hidden: sel }` `{ exists: sel }` `{ checked: sel }` `{ open: sel }` (a details element)
`{ value: sel, is: 'x' }` (or: changed from when the step began) `{ text: sel, has: 'words' }` `{ count: sel, min: n }`
`{ url: 'part' }` `{ phone: true }` `{ wide: true }` `{ all: [...] }` `{ any: [...] }` `{ not: cond }` or a function.

## Rules

1. Every label, place and behavior is checked against the page's own code. Never write a button that is not there.
2. A step is ONE action, said plainly: "Press Save, at the bottom." Where it is goes in the step.
3. Help never presses anything for anyone. A step that changes what someone else can read (return, release, send,
   delete) says what will happen, and the walk stops on the person's own press.
4. `done` must become true when the person does the step and not before. If it may already be true, give a `skip`.
5. A step that opens another page ends the walk there: put it last, and say in `end` that Help is on that page too.
   A step that reloads the page carries `reload: 'the written line shown after the reload'`.
6. Roles: write a block for each role that can open the page, in that role's words. A trainee's page: Help never
   writes, checks, rewords or judges their plan, analysis, self-evaluation or assignment, and never says whether it
   will pass (Cambridge: the work is their own). It explains where things are and how the page works.
7. Words: American spelling. Trainee and tutor. Never "practice" on its own (TP or teaching practice). No arrows.
   Plain sentences, one idea each. No names of real people.
8. Tips are written, never spoken: genuinely useful things people miss on this page (a shortcut, a second way to do
   something, where a thing is kept). Two to five per role. Not advice about teaching.
9. Facts: what people ask on this page. Saving, who sees what, when things unlock, what a status word means.
10. `screen`: counts and yes or no only. Never the words in a box, never a name.

## Questions

`tools/help-questions/<page>.json`: what people ask on the page, for the check that asks the real model.
`[{ "who": "tutor", "say": "how do I release the mark", "expect": "release" }, ...]`; `expect` is a walk id, or
`"answer"` (a fact answers it), or `"unknown"` (Help should say it does not know, e.g. another page's job). Fifteen to
thirty per role, said the way people speak, including the odd ones ("it says could not reach the course").

## Checking

`ONLY='tutor · 10_' node check-help.mjs` opens the page on the made-up course with the store cut off, loads Help,
and does every walk the way a person would. Every walk must end `finished`, `navigated` or `reloaded`; `stuck` means a
`done` never became true. `WIDTH=390` for a phone.
