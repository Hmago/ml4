// Ch 18 §1.3 — why long tasks fail. Left: task success = p^n for 95% and 99% per step
// at 5, 10 and 20 steps, against a 50% line. Right: the IT-help VPN task climbing from
// 74% to 86% (cut n) to 99% (check and retry once).
module.exports = {
  name: 'ag18_s1_long_tasks',
  title: 'Long tasks: every step must succeed',
  desc: "Left: task success is p to the power n. At 95% per step, 5, 10 and 20 steps succeed 77%, 60% and 36% of the time; at 99% per step, 95%, 90% and 82%. Right, three levers on the IT-help VPN task: a plain agent with 6 steps at 95% succeeds 74% of the time; moving lookups into fixed code leaves 3 steps and gives 86%; checking each step and retrying once gives 99%. Raising p with clear tools is the third lever. Footer: the 50% horizon is 13 steps at 95% and 68 at 99%.",
  width: 860,
  height: 520,
  draw(k) {
    const T = k.TONES;
    k.title('Long tasks: every step must succeed',
      'Task success ≈ pⁿ, so a few points per step become many points per task.', { size: 22, subSize: 15 });

    // ── Left: p^n grouped bars ──
    k.group(24, 100, 404, 336, { tone: 'gray', label: 'Task success = pⁿ', labelSize: 15 });
    const base = 366, top = 150, H = base - top;
    const yOf = v => base - (v / 100) * H;
    k.line(64, base, 410, base, { color: '#d1d5db', width: 1.5 });
    k.line(64, yOf(50), 410, yOf(50), { color: k.MUTED, width: 1.5, dashed: true });
    k.text(60, yOf(50), '50%', { size: 15, anchor: 'end', color: k.MUTED, weight: 650 });
    const groups = [
      { n: '5 steps', a: 77, b: 95 },
      { n: '10 steps', a: 60, b: 90 },
      { n: '20 steps', a: 36, b: 82 },
    ];
    const bw = 40;
    groups.forEach((g, i) => {
      const cx = 130 + i * 110;
      [[g.a, 'orange', cx - bw - 3], [g.b, 'green', cx + 3]].forEach(([v, tone, x]) => {
        k.rect(x, yOf(v), bw, base - yOf(v), { fill: T[tone].stroke, opacity: 0.85, r: 4 });
        k.text(x + bw / 2, yOf(v) - 12, v + '%', { size: 15, weight: 700, anchor: 'middle', color: T[tone].text });
      });
      k.text(cx, base + 18, g.n, { size: 15, anchor: 'middle' });
    });
    k.legend(70, 418, [{ tone: 'orange', label: '95% per step' }, { tone: 'green', label: '99% per step' }], { size: 15 });

    // ── Right: three levers on the IT-help agent ──
    k.group(448, 100, 388, 336, { tone: 'gray', label: 'Three levers, IT-help VPN task', labelSize: 15 });
    const rows = [
      { head: 'Plain agent', sub: '6 model steps × 95%', v: 74, tone: 'orange' },
      { head: 'Cut n', sub: 'lookups in fixed code: 3 × 95%', v: 86, tone: 'yellow' },
      { head: 'Recover', sub: 'check + retry once: 3 × 99.75%', v: 99, tone: 'green' },
    ];
    const bx = 468, bmax = 290;
    rows.forEach((r, i) => {
      const y = 132 + i * 86;
      k.text(bx, y, r.head, { size: 16, weight: 750, color: T[r.tone === 'yellow' ? 'yellow' : r.tone].text });
      k.text(bx + k.textWidth(r.head, 16, 750) + 10, y, r.sub, { size: 15, color: k.MUTED });
      k.rect(bx, y + 18, bmax, 26, { fill: '#f3f4f6', r: 4 });
      k.rect(bx, y + 18, (bmax * r.v) / 100, 26, { fill: T[r.tone].stroke, opacity: 0.85, r: 4 });
      k.text(bx + bmax + 10, y + 31, r.v + '%', { size: 16, weight: 750, color: T[r.tone].text });
    });
    k.text(bx, 402, 'Raise p: clear tools, useful errors (§2.2)', { size: 15, color: k.INK, weight: 600 });

    k.note(24, 454, 812, 46,
      '50% horizon, the longest task still done half the time: 13 steps at 95% per step, 68 steps at 99%.',
      { tone: 'yellow', size: 15 });
  },
};
