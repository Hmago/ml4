// Ch 18 §9.2 — the four moves (write, select, compress, isolate) applied to the IT-help agent at step 40.
// Before: system + docs 8,000 + tools 10,000 + steps 1–30 45,000 + steps 31–40 15,000 + raw log 20,000 = 98,000.
// After: 8,000 + tools 1,500 (tool search) + summary 3,000 + NOTES.md 500 + steps 31–40 15,000 + log summary 1,500
// = 29,500 → −69.9% ≈ −70%. At USD 2 per million input tokens: 98,000 → USD 0.196; 29,500 → USD 0.059 per step.
module.exports = {
  name: 'ag18_s9_four_moves',
  title: 'Four moves keep an agent’s context lean',
  desc: 'The IT-help agent at step 40 of a VPN-outage investigation. In the middle, its context window after four moves, as stacked strips: system prompt and retrieved docs (8,000 tokens), 3 to 5 tools loaded on demand (1,500), a summary of steps 1 to 30 (3,000), a NOTES.md file with the plan and decisions (500), steps 31 to 40 kept word for word (15,000), and a log summary (1,500), with free room below. Four boxes point at the strips they change. Select, top left: load only what this step needs; tool search loads 3 to 5 of the 50 tools instead of all 10,000 tokens of definitions. Write, bottom left: keep the plan, findings and decisions in NOTES.md, outside the window, and re-read it every step. Compress, top right: steps 1 to 30 (45,000 tokens) become a 3,000-token summary, and old tool results are cleared. Isolate, bottom right: a sub-agent reads the 20,000-token raw log in its own window and returns a 1,500-token summary. Bottom: input per step falls from 98,000 to 29,500 tokens (−70%), about USD 0.20 to 0.06 a step at an illustrative USD 2 per million input tokens.',
  width: 860,
  height: 584,
  draw(k) {
    k.title('Four moves keep an agent’s context lean',
      'The IT-help agent at step 40 of a VPN-outage investigation.', { size: 22 });

    // The context window after the moves.
    const WX = 305, WW = 250, WY = 104, WH = 372;
    k.rect(WX, WY, WW, WH, { fill: '#ffffff', stroke: k.TONES.gray.stroke, sw: 2.5, r: 12 });
    k.text(WX + WW / 2, WY + 20, 'Context window', { size: 17, weight: 700, anchor: 'middle' });
    const SX = WX + 12, SW = WW - 24;
    const strip = (y, h, tone, label, o = {}) => {
      const t = k.TONES[tone];
      k.rect(SX, y, SW, h, { fill: o.white ? '#ffffff' : t.fill, stroke: t.stroke, sw: 1.8, r: 6, dashed: o.dashed });
      k.text(SX + SW / 2, y + h / 2, label, { size: 15, weight: 600, anchor: 'middle', color: t.text, lineHeight: 1.25 });
      return y + h / 2;
    };
    const ySys = strip(WY + 40, 34, 'blue', 'system + docs: 8,000');
    const yTools = strip(WY + 78, 32, 'blue', '3–5 tools loaded: 1,500');
    const ySum = strip(WY + 114, 34, 'orange', 'summary, steps 1–30: 3,000');
    const yNotes = strip(WY + 152, 30, 'teal', 'NOTES.md: 500');
    strip(WY + 186, 62, 'gray', 'steps 31–40, word\nfor word: 15,000');
    const yLog = strip(WY + 252, 32, 'green', 'log summary: 1,500');
    strip(WY + 288, 70, 'gray', 'free room\nfor later steps', { dashed: true, white: true });
    void ySys;

    // The four moves.
    const BW = 250, BH = 132;
    const move = (x, y, tone, label, sub) => k.box(x, y, BW, BH, { tone, label, sub, size: 19, subSize: 15, subColor: k.INK });
    move(20, 104, 'blue', 'Select', 'load only what this step\nneeds: tool search loads\n3–5 of the 50 tools');
    move(20, 300, 'teal', 'Write', 'keep the plan, findings\nand decisions in NOTES.md;\nre-read it every step');
    move(590, 104, 'orange', 'Compress', 'steps 1–30 (45,000) become\na 3,000-token summary;\nclear old tool results');
    move(590, 300, 'green', 'Isolate', 'a sub-agent reads the raw\n20,000-token log in its own\nwindow, returns 1,500');

    k.arrow(20 + BW, 104 + BH / 2, SX, yTools, { color: k.TONES.blue.stroke, width: 2.4 });
    k.arrow(SX, yNotes, 20 + BW, 300 + BH / 2, { color: k.TONES.teal.stroke, width: 2.4 });
    k.arrow(590, 104 + BH / 2, SX + SW, ySum, { color: k.TONES.orange.stroke, width: 2.4 });
    k.arrow(590, 300 + BH / 2, SX + SW, yLog, { color: k.TONES.green.stroke, width: 2.4 });

    k.note(40, 498, 780, 64,
      'Input per step: 98,000 tokens before → 29,500 after (−70%).\nAt an illustrative USD 2 per million input tokens: about USD 0.20 → 0.06 a step.',
      { tone: 'yellow', size: 16 });
  },
};
