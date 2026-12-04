// Ch 18b §1.3 — the guards around every tool call of the IT-help agent. Four checks in code
// run before a proposed call (registry and schema, permission, repeat detector, budget); each
// row shows what happens when that guard fires (soft = an error result the model reads,
// hard = code stops the action). Passing calls run with a timeout, the result is capped, and
// the loop returns to the model. Budget numbers match §1.3 and §4.2 (12 steps, 60,000 input tokens,
// USD 0.25 and 2 minutes per task, USD 200 a day, 10 s per tool call, 2,000 tokens per result).
const ROWS = [
  { label: '1 · Registry and schema', sub: 'does the tool exist? do the arguments fit?',
    out: { tone: 'yellow', label: 'Soft: send an error result', sub: '“Unknown tool. Use check_ticket_status\nor start_password_reset.”' } },
  { label: '2 · Permission check', sub: 'may this user do this to this target?',
    out: { tone: 'red', label: 'Deny, or ask a human', sub: 'another person’s account →\nIT security must approve' } },
  { label: '3 · Repeat detector', sub: 'same tool, same arguments again?',
    out: { tone: 'yellow', label: '2nd time: warn · 3rd time: stop', sub: '“Already returned ‘In progress’.\nChange the call or stop.”' } },
  { label: '4 · Budget check', sub: 'steps · tokens · USD · time left?',
    out: { tone: 'red', label: 'Hard: stop and hand off', sub: 'partial answer + ticket opened;\ntrace logged with the reason' } },
];

module.exports = {
  name: 'ag18b_s1_guards',
  title: 'Guards around every tool call of the IT-help agent',
  desc: 'The IT-help agent\'s loop with four guards in code that run before every tool call, and what happens when each fires. At the top, the model proposes a tool call, for example check_ticket_status("INC-48213"). Guard 1, registry and schema: does the tool exist and do the arguments fit? If not, a soft response: an error result such as "Unknown tool. Use check_ticket_status or start_password_reset." that the model reads and adjusts to. Guard 2, the permission check: may this user do this to this target? If not, deny, or ask a human: another person\'s account needs IT security to approve. Guard 3, the repeat detector: the same tool with the same arguments again? The second time the model is warned ("Already returned In progress. Change the call or stop."); the third time the run stops. Guard 4, the budget check: steps, tokens, money and time left? If a budget is used up, a hard stop: a partial answer, a ticket opened for a person, and the reason logged in the trace. If all four pass, the tool runs with a 10-second timeout, its result is capped at 2,000 tokens keeping IDs and key lines, and the result goes back to the model with its call id for the next step. The budgets, set from traces of good runs: at most 12 steps, 60,000 input tokens, USD 0.25 and 2 minutes per task, 10 seconds per tool call, and USD 200 a day for the whole agent. Legend: yellow is soft, the model reads the error and adjusts; red is hard, code stops the action.',
  width: 860,
  height: 750,
  draw(k) {
    k.title('Guards around every tool call',
      'IT-help agent · four checks in code run before each call; the model never skips them', { size: 22 });

    const LX = 72, LW = 380, RX = 496, RW = 332;
    const RH = 60, GAP = 20, TOP = 214;

    // The model's proposal.
    const model = k.box(LX, 96, LW, 62, { tone: 'orange', label: 'Model proposes a tool call',
      sub: 'check_ticket_status("INC-48213")', subMono: true, size: 17, subSize: 15, subColor: k.INK });

    // Column headers.
    k.text(LX, 190, 'Guards in code', { size: 16, weight: 700, color: k.MUTED });
    k.text(RX, 190, 'If it fires', { size: 16, weight: 700, color: k.MUTED });
    k.arrow(LX + LW / 2, model.bottom, LX + LW / 2, TOP, { color: k.TONES.orange.stroke });

    ROWS.forEach((row, i) => {
      const y = TOP + i * (RH + GAP);
      k.box(LX, y, LW, RH, { tone: 'blue', label: row.label, sub: row.sub, size: 17, subSize: 15, subColor: k.INK });
      k.box(RX, y, RW, RH, { tone: row.out.tone, label: row.out.label, sub: row.out.sub, size: 16, subSize: 14, subColor: k.INK });
      k.arrow(LX + LW, y + RH / 2, RX, y + RH / 2, { color: k.TONES[row.out.tone].stroke });
      if (i < ROWS.length - 1) k.arrow(LX + LW / 2, y + RH, LX + LW / 2, y + RH + GAP, { color: '#4b5563', width: 2 });
    });

    // Pass path: run the tool, cap the result, loop back to the model.
    const lastBottom = TOP + (ROWS.length - 1) * (RH + GAP) + RH;
    const run = k.box(LX, lastBottom + 40, LW, 52, { tone: 'green', label: 'Run the tool', sub: 'timeout 10 s per call · log the call', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(LX + LW / 2, lastBottom, LX + LW / 2, run.y, { color: k.TONES.green.stroke, label: 'all four pass', labelSize: 14 });
    const cap = k.box(LX, run.bottom + 26, LW, 52, { tone: 'teal', label: 'Cap the result', sub: '≤ 2,000 tokens · keep IDs and key lines', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(LX + LW / 2, run.bottom, LX + LW / 2, cap.y, { color: '#4b5563', width: 2 });

    // Loop back on the left edge.
    const LOOPX = 40;
    k.line(LX, cap.cy, LOOPX, cap.cy, { color: k.TONES.teal.stroke, width: 2.2 });
    k.line(LOOPX, cap.cy, LOOPX, model.cy, { color: k.TONES.teal.stroke, width: 2.2 });
    k.arrow(LOOPX, model.cy, LX, model.cy, { color: k.TONES.teal.stroke });
    const my = Math.round((cap.cy + model.cy) / 2);
    k.rect(LOOPX - 11, my - 100, 22, 200, { fill: '#ffffff', r: 4 });
    k.raw(`<text x="${LOOPX}" y="${my}" transform="rotate(-90 ${LOOPX} ${my})" font-family="${k.FONT}" font-size="14" font-weight="600" fill="${k.TONES.teal.text}" text-anchor="middle" dominant-baseline="central">result + call id → next step</text>`);

    // Budgets note.
    k.note(RX, run.y, RW, cap.bottom - run.y,
      '≤ 12 steps · ≤ 60,000 input tokens\n≤ USD 0.25 · ≤ 2 min per task\n≤ 10 s per tool call · USD 200 a day', { title: 'Budgets, set from traces of good runs', size: 15 });

    k.legend(LX, 726, [
      { tone: 'yellow', label: 'soft — the model reads the error and adjusts' },
      { tone: 'red', label: 'hard — code stops the action' },
    ], { size: 15 });
  },
};
