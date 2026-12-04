// §4.1 — the output cap counts hidden thinking and the visible answer together.
// IT-help answer needs 300 tokens. Cap 1,000 + high effort: 900 thinking leaves 100 → cut off, billed 1,000.
// Cap 1,500 + high effort: 900 + 300 = 1,200 billed. Cap 1,000 + low effort: 150 + 300 = 450 billed.
// At USD 10 per million output tokens: 0.010 / 0.012 / 0.0045 per call.
module.exports = {
  name: 'llm17b_s4_output_cap',
  title: 'The output cap counts thinking and the answer',
  desc: 'Three bars on one scale from 0 to 1,500 output tokens, for an IT-help answer that needs 300 tokens on a reasoning model. Row 1, cap 1,000 at high effort: 900 hidden thinking tokens leave only 100 for the answer, so the answer is cut off with 200 tokens missing; the stop reason is max tokens, not an error, and 1,000 output tokens are billed. Row 2, cap 1,500 at high effort: 900 thinking plus the full 300-token answer, 300 tokens unused and not billed; 1,200 tokens billed. Row 3, cap 1,000 at low effort: 150 thinking plus the 300-token answer, 550 unused; 450 tokens billed. At USD 10 per million output tokens that is USD 0.010, 0.012 and 0.0045 per call.',
  width: 860,
  height: 540,
  draw(k) {
    k.title('The output cap counts thinking and the answer',
      'A reasoning model answers an IT-help question that needs 300 tokens. One scale, 0–1,500 tokens.', { size: 22 });
    k.legend(40, 104, [
      { tone: 'orange', label: 'hidden thinking (billed as output)' },
      { tone: 'green', label: 'visible answer' },
      { tone: 'red', label: 'cut off' },
    ], { size: 15 });

    const X0 = 180, PX = 640 / 1500, H = 46;
    const xs = n => X0 + n * PX;
    // Axis and faint grid.
    [0, 250, 500, 750, 1000, 1250, 1500].forEach(n => {
      k.text(xs(n), 142, n.toLocaleString('en-US'), { size: 15, anchor: 'middle', color: k.MUTED });
      k.line(xs(n), 154, xs(n), 452, { color: '#e5e7eb', width: 1.2 });
    });

    const block = (x, y, n, tone, label, o = {}) => {
      const w = n * PX, t = k.TONES[tone];
      k.rect(x, y, w - 2, H, { fill: o.ghost ? '#ffffff' : t.fill, stroke: t.stroke, sw: 2, r: 5, dashed: !!o.ghost });
      if (label) k.text(x + (w - 2) / 2, y + H / 2, label, { size: 15, weight: 650, anchor: 'middle', color: t.text });
      return x + w;
    };
    const cap = (n, y) => k.line(xs(n), y - 10, xs(n), y + H + 10, { color: k.TONES.red.stroke, width: 3.5 });

    const rows = [
      { y: 166, label: 'Cap 1,000\nhigh effort', think: 900, answer: 100, ghost: 200, capAt: 1000,
        status: 'Cut off after 100 of 300 tokens: stop reason “max tokens”, not an error. Billed 1,000.', tone: 'red' },
      { y: 266, label: 'Cap 1,500\nhigh effort', think: 900, answer: 300, unused: 300, capAt: 1500,
        status: 'Complete. Billed 1,200 output tokens; the unused 300 cost nothing.', tone: 'green' },
      { y: 366, label: 'Cap 1,000\nlow effort', think: 150, answer: 300, unused: 550, capAt: 1000,
        status: 'Complete. Billed 450 output tokens: less thinking, same answer.', tone: 'green' },
    ];
    rows.forEach(r => {
      k.text(30, r.y + H / 2, r.label, { size: 16, weight: 700, lineHeight: 1.25 });
      let x = X0;
      x = block(x, r.y, r.think, 'orange', r.think > 300 ? 'thinking ' + r.think : String(r.think));
      x = block(x, r.y, r.answer, 'green', String(r.answer));
      if (r.ghost) block(x, r.y, r.ghost, 'red', 'needs ' + r.ghost, { ghost: true });
      if (r.unused) block(x, r.y, r.unused, 'gray', 'unused ' + r.unused, { ghost: true });
      cap(r.capAt, r.y);
      k.text(X0, r.y + H + 20, r.status, { size: 15, weight: 600, color: k.TONES[r.tone].text });
    });

    k.note(30, 466, 800, 54, 'Billed output = thinking + answer, at the output price (USD 10 per million):\nUSD 0.010, 0.012 and 0.0045 per call. Ask for brevity in the prompt; set the effort on purpose.', { tone: 'yellow', size: 15 });
  },
};
