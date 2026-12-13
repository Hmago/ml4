// §3.3 — tokens per call as an IT-help chat grows. Each exchange adds ≈ 500 tokens to 2,000 fixed
// ones. Full history: 2,500 / 7,000 / 22,000 / 52,000 at turns 1 / 10 / 40 / 100. Budgeted: flat at 7,000.
module.exports = {
  name: 'llm17b_s3_budget',
  title: 'A fixed budget keeps long chats flat',
  desc: "Input tokens per call as an IT-help chat grows by about 500 tokens a turn. Full history: 2,500 at turn 1, 7,000 at turn 10, 22,000 at turn 40 and 52,000 at turn 100. With a 7,000-token budget of pinned facts, recent turns and a summary, it stays at 7,000 from turn 10 on.",
  width: 840,
  height: 440,
  draw(k) {
    k.title('A fixed budget keeps long chats flat', 'Input tokens per call as one IT-help chat grows. Each exchange adds about 500 tokens.', { size: 22 });
    const T = k.TONES;
    const data = [
      { t: 'Turn 1', full: 2500, bud: 2500 },
      { t: 'Turn 10', full: 7000, bud: 7000 },
      { t: 'Turn 40', full: 22000, bud: 7000 },
      { t: 'Turn 100', full: 52000, bud: 7000 },
    ];
    const X0 = 90, BASE = 352, HMAX = 230, MAX = 52000, GW = 170, BW = 62;
    k.line(X0 - 10, BASE, 790, BASE, { color: '#d1d5db', width: 1.5 });
    data.forEach((d, i) => {
      const gx = X0 + i * GW;
      const fh = (d.full / MAX) * HMAX, bh = (d.bud / MAX) * HMAX;
      k.rect(gx, BASE - fh, BW, fh, { fill: T.red.stroke, opacity: 0.75, r: 4 });
      k.text(gx + BW / 2, BASE - fh - 14, d.full.toLocaleString('en-US'), { size: 15, weight: 700, anchor: 'middle', color: T.red.text });
      k.rect(gx + BW + 8, BASE - bh, BW, bh, { fill: T.teal.stroke, opacity: 0.85, r: 4 });
      k.text(gx + BW + 8 + BW / 2, BASE - bh - 14, d.bud.toLocaleString('en-US'), { size: 15, weight: 700, anchor: 'middle', color: T.teal.text });
      k.text(gx + BW + 4, BASE + 20, d.t, { size: 16, weight: 650, anchor: 'middle' });
    });
    k.legend(90, 108, [{ tone: 'red', label: 'full history' }, { tone: 'teal', label: '7,000-token budget' }], { size: 15 });
    k.note(32, 388, 776, 40, 'Full history: turn 100 costs ≈ 20× turn 1. Budget: pin facts, keep recent turns, summarise older ones.', { tone: 'yellow', size: 15 });
  },
};
