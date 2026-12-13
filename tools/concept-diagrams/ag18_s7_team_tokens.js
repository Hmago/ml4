// Ch 18 §7.1 — one agent or a team: input tokens and wall-clock time for the same toy
// research job. Prompt B = 2,000 tokens, each tool result r = 1,500, 3 s per call, input
// at USD 2 per million. One agent, 12 calls: 12×2,000 + 1,500×66 = 123,000 (36 s).
// Lead + 4 workers × 3 calls: 4 × 10,500 + 2,000 plan + 8,000 merge = 52,000 (3+9+3 = 15 s).
// Lead + 4 workers × 12 calls: 4 × 123,000 + 10,000 = 502,000 (3+36+3 = 42 s).
module.exports = {
  name: 'ag18_s7_team_tokens',
  title: 'One agent or a team: input tokens and time',
  desc: "A bar chart of input tokens for one toy research job: a 2,000-token prompt, 1,500 tokens per tool result, 3 seconds per call. One agent making 12 calls reads 123,000 tokens in 36 seconds, because each call re-reads the history. A lead with 4 workers making 3 calls each, the same work, reads 52,000 in 15 seconds. A lead with 4 workers making 12 calls each reads 502,000 in 42 seconds. Footer: Anthropic measured about 4 times a chat’s tokens for one agent, and 15 times for a multi-agent system.",
  width: 860,
  height: 484,
  draw(k) {
    const T = k.TONES;
    k.title('One agent or a team: input tokens and time',
      'Toy research job: prompt B = 2,000 tokens, each tool result r = 1,500, 3 s per call.', { size: 22, subSize: 15 });

    k.box(24, 96, 812, 46, { tone: 'blue', label: 'One agent, n calls: n × B + r × n(n − 1)/2 tokens, so input grows with n²', size: 16, weight: 650 });

    const rows = [
      { head: 'One agent, 12 calls', sub: 'every call re-reads the history', v: 123000, tone: 'orange', note: '36 s · 1.00×' },
      { head: 'Lead + 4 workers × 3 calls', sub: 'the same 12 tool calls', v: 52000, tone: 'green', note: '15 s · 0.42×' },
      { head: 'Lead + 4 workers × 12 calls', sub: '4× the searching', v: 502000, tone: 'red', note: '42 s · 4.08×' },
    ];
    const LX = 24, BX = 300, BMAX = 400, max = 502000;
    rows.forEach((r, i) => {
      const y = 172 + i * 76;
      k.text(LX, y + 8, r.head, { size: 16, weight: 700 });
      k.text(LX, y + 32, r.sub, { size: 15, color: k.MUTED });
      const w = Math.max(4, (BMAX * r.v) / max);
      k.rect(BX, y + 4, w, 34, { fill: T[r.tone].stroke, opacity: 0.85, r: 4 });
      k.text(BX + w + 10, y + 12, r.v.toLocaleString('en-US') + ' tokens', { size: 15, weight: 700, color: T[r.tone].text });
      k.text(BX + w + 10, y + 32, r.note, { size: 15, color: k.MUTED });
    });

    k.note(24, 404, 812, 60,
      'Anthropic: one agent uses ≈ 4× a chat’s tokens; a multi-agent system ≈ 15×.\nThe same work split up is cheaper, but real teams do more work.',
      { tone: 'yellow', size: 15 });
  },
};
