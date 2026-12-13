// Ch 20 §3.1 — how far open weights trail the closed frontier, as of December 2026.
// Epoch AI, "Open models lag state-of-the-art closed models by 4 months" (29 May 2026): about 4 months
//   on average over January–May 2026; may be understated (open models do worse on private tests).
// Terminal-Bench 4.1 (tbench.ai, 3 Dec 2026): best single model 65.8% vs Kimi K3.1 Pro 59.7% → 6 points.
// Artificial Analysis Intelligence Index (3 Dec 2026): Claude Fable 5.2 65 vs Kimi K3.1 Pro 47 → 18 points.
module.exports = {
  name: 'ls20_s3_gap',
  title: 'How far behind the closed frontier are open weights?',
  desc: 'How far the best open model trails the best closed one, December 2026: about 4 months on average (Epoch AI, January to May 2026); 6 points on Terminal-Bench 4.1, 59.7% for Kimi K3.1 Pro against 65.8%; and 18 points on the Artificial Analysis index, 47 against 65.',
  width: 840,
  height: 400,
  draw(k) {
    k.title('How far behind are open weights?', 'Best open model against best closed model, December 2026', { size: 22, subSize: 15 });

    // Panel 1: time
    k.group(24, 100, 300, 276, { tone: 'teal', label: 'In time', labelSize: 15 });
    k.text(174, 160, '≈ 4 months', { size: 34, weight: 800, anchor: 'middle', color: k.TONES.teal.text });
    k.text(174, 196, 'on average, January–May 2026', { size: 15, anchor: 'middle', color: k.MUTED });
    const ax = 52, bx = 296, ly = 252;
    k.line(ax, ly, bx, ly, { color: '#9ca3af', width: 2 });
    k.circle(ax + 10, ly, 8, { fill: k.TONES.blue.stroke, stroke: k.TONES.blue.stroke });
    k.circle(bx - 50, ly, 8, { fill: k.TONES.green.stroke, stroke: k.TONES.green.stroke });
    k.text(ax + 10, ly + 26, 'closed', { size: 15, anchor: 'middle', weight: 650, color: k.TONES.blue.text });
    k.text(bx - 50, ly + 26, 'open', { size: 15, anchor: 'middle', weight: 650, color: k.TONES.green.text });
    k.text(174, 336, 'Epoch AI: may be understated —\nopen models do worse on private tests', { size: 15, anchor: 'middle', color: k.INK });

    // Panel 2: leaderboards
    k.group(344, 100, 472, 276, { tone: 'gray', label: "On today's leaderboards", labelSize: 15 });
    const BX = 510, BW = 220, MAX = 70;
    const groups = [
      { y: 128, head: 'Terminal-Bench 4.1 (%)', closed: 65.8, open: 59.7, cl: 'best single', gap: '6 points' },
      { y: 248, head: 'Artificial Analysis index', closed: 65, open: 47, cl: 'Claude Fable 5.2', gap: '18 points' },
    ];
    groups.forEach(g => {
      k.text(364, g.y + 10, g.head, { size: 16, weight: 700 });
      [[g.cl, g.closed, 'blue', 0], ['Kimi K3.1 Pro', g.open, 'green', 34]].forEach(([lab, v, tone, dy]) => {
        const y = g.y + 28 + dy, w = (v / MAX) * BW;
        k.text(BX - 10, y + 13, lab, { size: 15, anchor: 'end', weight: 600 });
        k.rect(BX, y, w, 26, { fill: k.TONES[tone].stroke, opacity: 0.85, r: 4 });
        k.text(BX + w + 8, y + 13, String(v), { size: 15, weight: 700, color: k.TONES[tone].text });
      });
      k.chip(BX + BW + 2, g.y - 4, '− ' + g.gap, { tone: 'red', size: 15, h: 28, padX: 8 });
    });
  },
};
