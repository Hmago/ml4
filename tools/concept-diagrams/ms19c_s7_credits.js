// Ch 19c §7.3 What one grounded generative answer costs in Copilot Credits on the standard harness:
// included for a licensed employee acting as themselves; 10 + 2 = 12 for an unlicensed user; +5 per action.
module.exports = {
  name: 'ms19c_s7_credits',
  title: 'What one grounded answer costs (standard harness)',
  desc: "Stacked bars in Copilot Credits. A licensed employee acting as themselves: included. An unlicensed user: grounding 10 plus generative answer 2, total 12; with one action, 17. Scheduled or event runs always pay. 10,000 answers at 17 credits is about 170,000 credits.",
  width: 840,
  height: 440,
  draw(k) {
    const T = k.TONES;
    k.title('What one grounded answer costs (standard harness)', 'In Copilot Credits. Classic authored answer: 1.', { size: 22, subSize: 15 });
    k.legend(32, 92, [
      { tone: 'teal', label: 'tenant graph grounding · 10' },
      { tone: 'violet', label: 'generative answer · 2' },
      { tone: 'orange', label: 'agent action · 5' },
    ], { size: 15 });

    const LX = 300, U = 26, BH = 40;
    const rows = [
      { l: 'Licensed employee,\nas themselves', segs: [], total: 'included · 0' },
      { l: 'Unlicensed user', segs: [['teal', 10], ['violet', 2]], total: '12' },
      { l: 'Unlicensed user\n+ one action', segs: [['teal', 10], ['violet', 2], ['orange', 5]], total: '17' },
    ];
    rows.forEach((r, i) => {
      const y = 128 + i * 70;
      k.text(LX - 16, y + BH / 2, r.l, { size: 15, anchor: 'end', weight: 600 });
      let x = LX;
      r.segs.forEach(([tone, v]) => {
        k.rect(x, y, v * U, BH, { fill: T[tone].stroke, opacity: 0.85, r: 4 });
        k.text(x + (v * U) / 2, y + BH / 2, String(v), { size: 15, weight: 700, anchor: 'middle', color: '#ffffff' });
        x += v * U;
      });
      if (!r.segs.length) k.chip(LX, y + 4, r.total, { tone: 'green', size: 15, h: 32 });
      else k.text(x + 12, y + BH / 2, '= ' + r.total, { size: 17, weight: 750 });
    });

    const y4 = 338;
    k.text(LX - 16, y4 + 16, 'Scheduled or event run', { size: 15, anchor: 'end', weight: 600 });
    k.chip(LX, y4, 'pays at standard rates, even if everyone is licensed', { tone: 'red', size: 15, h: 32 });

    k.note(16, 386, 808, 40, '10,000 answers a month at 17 credits each \u2248 170,000 credits.', { tone: 'yellow', size: 15 });
  },
};
