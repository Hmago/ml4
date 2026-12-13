// Ch 19c §10.3 A branded-deck agent in PowerPoint: ground, outline, a human approval gate, build with
// slide tools, a bounded render-and-check loop, then save with sources.
module.exports = {
  name: 'ms19c_s10_ppt_flow',
  title: 'A branded deck from a brief',
  desc: "Six steps: brief, ground as the user, outline with sources, then the user approves or sends it back. Then build with slide tools, render and check with at most 3 fix rounds, and save with sources in the notes.",
  width: 850,
  height: 470,
  draw(k) {
    const T = k.TONES;
    k.title('A branded deck from a brief', 'Cheap decisions first; a person approves the storyline before any slide is built.', { size: 22, subSize: 15 });

    const W = 177, H = 96, X = [16, 229, 442, 655], Y1 = 120, Y2 = 280;
    const b1 = k.box(X[0], Y1, W, H, { tone: 'blue', label: '1 · Brief', sub: 'brand kit + skill\n+ attached files', size: 16, subSize: 15 });
    const b2 = k.box(X[1], Y1, W, H, { tone: 'teal', label: '2 · Ground', sub: 'files + Work IQ,\nas the user', size: 16, subSize: 15 });
    const b3 = k.box(X[2], Y1, W, H, { tone: 'violet', label: '3 · Outline', sub: 'titles, messages,\nlayouts, sources', size: 16, subSize: 15 });
    const gate = k.box(X[3], Y1, W, H, { tone: 'red', label: 'User approves', sub: 'the outline\n(the human gate)', size: 16, subSize: 15 });
    const b4 = k.box(X[3], Y2, W, H, { tone: 'orange', label: '4 · Build', sub: 'slide tools fill\nbrand layouts', size: 16, subSize: 15 });
    const b5 = k.box(X[2], Y2, W, H, { tone: 'yellow', label: '5 · Render + check', sub: 'overflow · overlap\nbrand · alt text', size: 16, subSize: 15 });
    const b6 = k.box(X[1], Y2, W, H, { tone: 'green', label: '6 · Save', sub: 'undoable edits,\nsources in notes', size: 16, subSize: 15 });

    k.arrow(b1.right + 2, Y1 + 48, b2.x - 2, Y1 + 48);
    k.arrow(b2.right + 2, Y1 + 48, b3.x - 2, Y1 + 48);
    k.arrow(b3.right + 2, Y1 + 48, gate.x - 2, Y1 + 48);
    k.arrow(gate.cx, Y1 - 2, b3.cx, Y1 - 2, { color: T.red.stroke, bend: -44, label: 'edit and resend', labelSize: 14, labelColor: T.red.text });
    k.arrow(gate.cx, gate.bottom + 2, b4.cx, b4.y - 2, { label: 'approved', labelSize: 14 });
    k.arrow(b4.x - 2, Y2 + 48, b5.right + 2, Y2 + 48);
    k.arrow(b5.cx, Y2 + H + 2, b4.cx, Y2 + H + 2, { color: T.red.stroke, bend: -44, label: 'issues: fix, at most 3 rounds', labelSize: 14, labelColor: T.red.text });
    k.arrow(b5.x - 2, Y2 + 48, b6.right + 2, Y2 + 48, { color: T.green.stroke, width: 2.4 });

    k.text(425, 448, 'The model plans and writes; tools make every edit; the deck takes the strictest label of its sources.', { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });
  },
};
