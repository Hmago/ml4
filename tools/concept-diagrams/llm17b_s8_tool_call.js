// Ch 17b §8.1 — the shape of one tool round in the IT-help assistant:
// the app sends a tool definition, the model returns a call {id, arguments}
// instead of text, the app checks and runs it, returns the result with the
// SAME id, and the model answers. One tool round = 2 model calls.
module.exports = {
  name: 'llm17b_s8_tool_call',
  title: 'Tool calling: one id ties each result to its call',
  desc: 'Two lanes, your app on the left and the model on the right, for the IT-help question "Is my ticket INC-48213 fixed yet?". Step 1, app: send the question plus a tool definition: name check_ticket_status, description "Look up a ticket\'s status", one required string parameter ticket_id, strict mode on. Step 2, model call 1: instead of text the model returns a tool call with id call_7, name check_ticket_status and arguments ticket_id INC-48213; the stop reason is "tool call". Step 3, app: your code checks that the arguments match the schema and that this user owns INC-48213, then runs the lookup. Step 4, app: send the result back with the same id call_7 and the output status "In progress", team "Network". Step 5, model call 2: the model answers in text, "INC-48213 is in progress with the Network team." The id lines are highlighted in both the call and the result. Footer: the model only proposes; your code decides whether a call runs, and every call id needs exactly one result or the next request fails. One tool round costs 2 model calls.',
  width: 840,
  height: 660,
  draw(k) {
    k.title('Tool calling: one id ties each result to its call',
      'IT-help: “Is my ticket INC-48213 fixed yet?” One tool round = 2 model calls.', { size: 22 });

    const LX = 30, RX = 440, W = 370;
    k.text(LX + W / 2, 104, 'Your app', { size: 17, weight: 750, anchor: 'middle', color: k.TONES.blue.text });
    k.text(RX + W / 2, 104, 'Model (via the API)', { size: 17, weight: 750, anchor: 'middle', color: k.TONES.orange.text });
    k.line(420, 92, 420, 566, { color: '#d1d5db', width: 1.5, dashed: true });

    // A card: bold label, then left-aligned lines; `hi` = index of the line to highlight (the id).
    const card = (x, y, h, tone, label, lines, o = {}) => {
      const t = k.TONES[tone];
      k.rect(x, y, W, h, { fill: t.fill, stroke: t.stroke, sw: 2, r: 10 });
      k.text(x + 16, y + 24, label, { size: 17, weight: 700, color: t.text });
      lines.forEach((ln, i) => {
        const ly = y + 54 + i * 22;
        // SVG collapses leading spaces, so indent by offsetting x (≈ 9 px per mono character at 15 px).
        const pad = ln.length - ln.trimStart().length;
        if (i === o.hi) k.rect(x + 10, ly - 12, 128, 24, { fill: k.TONES.yellow.fill, stroke: k.TONES.yellow.stroke, sw: 1.5, r: 5 });
        k.text(x + 16 + pad * 9, ly, ln.trimStart(), { size: 15, mono: o.mono, weight: i === o.hi ? 700 : 400, color: k.INK });
      });
      return { x, y, w: W, h, right: x + W, bottom: y + h, cx: x + W / 2 };
    };

    const a = card(LX, 118, 156, 'blue', '① Question + tool definition', [
      'user: Is INC-48213 fixed yet?',
      'tool: check_ticket_status',
      '  “Look up a ticket’s status”',
      '  ticket_id: string, required',
      '  strict: true',
    ], { mono: true });

    k.text(RX + W, 176, 'model call 1', { size: 15, weight: 650, anchor: 'end', color: k.TONES.orange.text, italic: true });
    const b = card(RX, 190, 156, 'orange', '② Tool call, not text', [
      'id: call_7',
      'name: check_ticket_status',
      'arguments:',
      '  {"ticket_id": "INC-48213"}',
      'stop reason: tool call',
    ], { mono: true, hi: 0 });

    const c = card(LX, 304, 118, 'gray', '③ Your code checks, then runs it', [
      'arguments match the schema?',
      'does this user own INC-48213?',
      'yes → run the ticket lookup',
    ]);

    const d = card(LX, 448, 112, 'teal', '④ Result, with the same id', [
      'id: call_7',
      'output: {"status": "In progress",',
      '         "team": "Network"}',
    ], { mono: true, hi: 0 });

    k.text(RX + W, 434, 'model call 2', { size: 15, weight: 650, anchor: 'end', color: k.TONES.green.text, italic: true });
    const e = card(RX, 448, 112, 'green', '⑤ Answer in text', [
      '“INC-48213 is in progress',
      'with the Network team.”',
    ]);

    k.arrow(a.right + 2, 238, b.x - 2, 238, { color: '#4b5563' });
    k.arrow(b.x - 2, 328, c.right + 2, 328, { color: '#4b5563' });
    k.arrow(c.cx, c.bottom + 2, d.cx, d.y - 2, { color: '#4b5563' });
    k.arrow(d.right + 2, 504, e.x - 2, 504, { color: '#4b5563' });

    k.note(30, 584, 780, 60,
      'The model only proposes; your code decides whether a call runs.\nAnswer every call id with exactly one result, or the next request fails.',
      { tone: 'yellow', size: 15 });
  },
};
