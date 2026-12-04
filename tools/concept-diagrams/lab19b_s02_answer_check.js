// Ch 19b §2.3 — answerQuestion() in src/s02/answer.ts: retrieve → prompt → model with a strict
// schema → check in code (JSON, zod, cited ids among the sources, at least one citation unless
// abstaining) → valid: return; invalid the first time: append the reply plus the exact error and
// re-ask once; invalid again: SAFE_ABSTAIN with fellBack = true. No sources: abstain, no model call.
module.exports = {
  name: 'lab19b_s02_answer_check',
  title: 'Answer with citations you can check: validate, re-ask once, then abstain safely',
  desc: 'A flow of four steps on the left with exits on the right. Step 1, retrieve the top 5 sources; if there are none, exit to "Abstain, no model call". Step 2, build the prompt: the rules, then numbered sources such as "1. KB-0809", then the question last. Step 3, call the model with the strict cited_answer schema, which has answer, citations and abstain. Step 4, check the reply in code: is it JSON, does it pass the zod schema, is every cited id one of the sources, and does a non-abstaining answer cite at least one id. If it passes, exit to "Cited answer". If it fails the first time, a loop arrow goes back to step 3 labelled "re-ask once", and a note shows what is appended: the model\'s own reply plus the exact error, for example "cited ids that are not in the sources: KB-0101". If it fails a second time, exit to "Safe abstain" with fellBack set to true, which is counted. Footer: the schema makes the JSON well formed; only code can check that the citations are real.',
  width: 860,
  height: 600,
  draw(k) {
    k.title('Answer with citations you can check',
      'Validate every reply in code. Re-ask once with the exact error, then abstain safely.', { size: 22 });

    const LX = 104, W = 410, H = 78;
    const ys = [104, 212, 320, 428];
    const A = k.box(LX, ys[0], W, H, { tone: 'orange', label: '① Retrieve the top 5 sources', sub: 'one per article, through the injected Retriever', subSize: 15 });
    const B = k.box(LX, ys[1], W, H, { tone: 'orange', label: '② Build the prompt', sub: 'rules · [1] KB-0809 … [5] · question last', subSize: 15 });
    const C = k.box(LX, ys[2], W, H, { tone: 'orange', label: '③ Call the model', sub: 'schema: cited_answer (strict JSON Schema)', subSize: 15 });
    const D = k.box(LX, ys[3], W, H, { tone: 'gray', label: '④ Check it in code', sub: 'JSON? zod? every cited id a source?\nat least one citation unless abstaining', subSize: 14 });

    const down = (top, bottom, label) => k.arrow(LX + W / 2, top.bottom + 2, LX + W / 2, bottom.y - 2, { label, labelDx: 34 });
    down(A, B, 'sources');
    down(B, C);
    down(C, D);

    // Re-ask loop: from ④ back to ③ along the left margin.
    const gx = 50;
    k.line(LX - 2, D.cy, gx, D.cy, { color: k.TONES.yellow.stroke, width: 2.2 });
    k.line(gx, D.cy, gx, C.cy, { color: k.TONES.yellow.stroke, width: 2.2 });
    k.arrow(gx, C.cy, LX - 2, C.cy, { color: k.TONES.yellow.stroke });
    k.text(gx + 4, (C.cy + D.cy) / 2, 'fails\nonce:\nre-ask', { size: 14, weight: 650, color: k.TONES.yellow.text, anchor: 'start' });

    // Exits.
    const XX = 572, XW = 262;
    const x0 = k.box(XX, ys[0], XW, H, { tone: 'red', label: 'Abstain, no model call', sub: 'nothing to answer from', subSize: 14, size: 16 });
    const x1 = k.box(XX, ys[3], XW, H, { tone: 'green', label: 'Cited answer', sub: 'answer + checked ids', subSize: 14, size: 16 });
    const x2 = k.box(XX, 520, XW, 62, { tone: 'red', label: 'Safe abstain', sub: 'fellBack: true, and count it', subSize: 14, size: 16 });
    k.arrow(A.right + 2, A.cy, x0.x - 2, x0.cy, { label: 'none', color: k.TONES.red.stroke });
    k.arrow(D.right + 2, D.cy, x1.x - 2, x1.cy, { label: 'valid', color: k.TONES.green.stroke });
    k.arrow(LX + W / 2, D.bottom + 2, x2.x - 2, x2.cy, { label: 'fails twice', color: k.TONES.red.stroke, labelDx: -10 });

    k.note(XX, ys[1], XW, 186,
      'Before the re-ask, append:\n1. the model\'s own reply\n2. the exact error, e.g.\n"cited ids that are not in\nthe sources: KB-0101"\n\nIt fixes its own mistake.',
      { tone: 'yellow', size: 15 });

    k.text(30, 560, 'The schema makes the JSON well formed.\nOnly code can check the citations are real.', { size: 14, color: k.MUTED });
  },
};
