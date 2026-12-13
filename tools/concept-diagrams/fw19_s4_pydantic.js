// Ch 19 §4.3 — Pydantic AI validate-and-retry on the IT-help ticket check: the reply is checked against
// TicketAnswer; "in progress" fails the Literal and the error goes back for a retry; the retry passes.
// The schema checks the form, not the facts; each failure costs one more call: 1 ÷ (1 − f).
module.exports = {
  name: 'fw19_s4_pydantic',
  title: 'Pydantic AI: check the shape, send errors back, retry',
  desc: "The TicketAnswer schema allows a status of open, in_progress, resolved or not_found, and an eta that may be None. The model's first reply, “in progress”, fails the check, and the error goes back. The retry passes: status in_progress, eta None. Notes: an invented eta such as “tomorrow” would pass too, since the schema checks form, not facts; each failure costs one more call, 1 ÷ (1 − f) per item.",
  width: 860,
  height: 470,
  draw(k) {
    k.title('Pydantic AI: check the shape, send errors back, retry',
      'IT-help: \u201cWhere is my ticket INC-48213?\u201d The ticket system has no ETA.', { size: 22 });

    const schema = k.box(280, 96, 300, 92, { tone: 'teal', label: 'TicketAnswer', sub: 'status: open | in_progress |\nresolved | not_found\neta: str | None', size: 17, subSize: 15, mono: true, subMono: true, subColor: k.INK });

    const model = k.box(24, 226, 210, 80, { tone: 'orange', label: 'Model reply', sub: 'try 1: "in progress"\ntry 2: "in_progress"', size: 17, subSize: 15, subMono: true, subColor: k.INK });
    const check = k.box(330, 226, 200, 80, { tone: 'yellow', label: 'Check the shape', sub: 'against TicketAnswer', size: 17, subSize: 15, subColor: k.INK });
    const good = k.box(626, 226, 210, 80, { tone: 'green', label: 'Your code gets', sub: "status='in_progress'\neta=None", size: 17, subSize: 15, subMono: true, subColor: k.INK });

    k.arrow(schema.cx, schema.bottom + 2, check.cx, check.y - 2, { dashed: true, color: k.TONES.teal.stroke, width: 2 });
    k.arrow(model.right + 2, model.cy - 14, check.x - 2, check.cy - 14, { width: 2.2 });
    k.arrow(check.right + 2, check.cy, good.x - 2, good.cy, { width: 2.2, color: k.TONES.green.stroke, label: '✓ try 2', labelSize: 15, labelColor: k.TONES.green.text });
    k.arrow(check.x + 40, check.bottom + 2, model.cx + 20, model.bottom + 2, { width: 2.2, color: k.TONES.red.stroke, bend: 40,
      label: '✗ try 1: error sent back', labelSize: 15, labelColor: k.TONES.red.text, labelDy: 6 });

    k.note(24, 372, 400, 76, 'Passes too: eta="tomorrow", if the model\ninvents it. The schema checks the form,\nnot the facts.', { tone: 'red', size: 15 });
    k.note(440, 372, 396, 76, 'Each failure is one more model call:\n1 ÷ (1 − f) calls per item on average.\nAt f = 20%: 1 ÷ 0.8 = 1.25.', { tone: 'yellow', size: 15 });
  },
};
