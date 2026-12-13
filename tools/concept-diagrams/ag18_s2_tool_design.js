// Ch 18 §2.2 — tool design is prompt design. The same ticket-lookup job written as a
// vague definition and as a clear one, row by row: name, description, schema, output.
// Footer: every definition is resent on every call, so the count matters too.
module.exports = {
  name: 'ag18_s2_tool_design',
  title: 'Tool design is prompt design',
  desc: "The same ticket-lookup tool defined two ways. Vague: the name do_thing, the description “Gets tickets.”, one free-text options string, and a 5,000-line output full of database keys. Clear: the name check_ticket_status; a description of what it does, when to use it and when not; a required ticket_id field with the pattern INC- plus five digits, and additionalProperties false; and a small output of status, team and last update with the readable id INC-48213. Footer: 4 tools cost about 800 tokens a call; 200 tools, about 40,000.",
  width: 860,
  height: 580,
  draw(k) {
    const T = k.TONES;
    k.title('Tool design is prompt design',
      'The model sees only the name, description and schema. Same job, two definitions.', { size: 22, subSize: 15 });

    const LX = 24, LW = 118, VX = 154, VW = 260, CX = 426, CW = 410;
    k.chip(VX + VW / 2, 92, 'Vague', { tone: 'red', size: 16, anchor: 'middle', h: 32 });
    k.chip(CX + CW / 2, 92, 'Clear', { tone: 'green', size: 16, anchor: 'middle', h: 32 });

    const rows = [
      { label: 'Name', h: 50, v: 'do_thing', c: 'check_ticket_status', vm: true, cm: true },
      { label: 'Description', h: 118, v: '“Gets tickets.”',
        c: '“Look up one IT ticket that the current\nemployee opened. Use it when they ask how\nan existing ticket is going. Not for new or\nother people’s tickets. Returns status…”' },
      { label: 'Schema', h: 70, v: 'options: string\n(free text, anything goes)',
        c: 'ticket_id: "^INC-[0-9]{5}$", required\nadditionalProperties: false', cm: true },
      { label: 'Output', h: 70, v: 'a 5,000-line dump with\ninternal database keys',
        c: 'status · team · last update\nreadable id: INC-48213' },
    ];
    let y = 136;
    rows.forEach(r => {
      k.box(LX, y, LW, r.h, { tone: 'gray', label: r.label, size: 16 });
      k.rect(VX, y, VW, r.h, { fill: T.red.fill, stroke: T.red.stroke, sw: 1.5, r: 10 });
      k.rect(CX, y, CW, r.h, { fill: T.green.fill, stroke: T.green.stroke, sw: 1.5, r: 10 });
      k.text(VX + 14, y + r.h / 2, r.v, { size: 15, mono: !!r.vm, color: T.red.text, lineHeight: 1.35 });
      k.text(CX + 14, y + r.h / 2, r.c, { size: 15, mono: !!r.cm, color: T.green.text, lineHeight: 1.35 });
      y += r.h + 10;
    });

    k.note(24, y + 8, 812, 70,
      'Every definition is sent on every call: 4 tools × ≈ 200 tokens = 800 tokens a call;\n' +
      '200 tools = 40,000 tokens, about USD 0.08 a call at USD 2 per million input tokens.',
      { tone: 'yellow', size: 15 });
  },
};
