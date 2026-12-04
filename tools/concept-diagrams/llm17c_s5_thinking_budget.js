// §5.2 — the thinking budget sets the wait and the capacity. Illustrative replica:
// TTFT 0.3 s, TPOT 25 ms, sustains 3,000 output tokens/s inside its TPOT target.
// Every answer is 300 visible tokens; thinking = 0 / 200 / 2,000 / 8,000 tokens.
//   tokens decoded: 300 / 500 / 2,300 / 8,300
//   wait for first visible word = 0.3 + thinking × 0.025 = 0.3 / 5.3 / 50.3 / 200.3 s
//   answers per second = 3,000 ÷ tokens = 10 / 6 / 1.30 / 0.36
const TTFT = 0.3, TPOT = 0.025, RATE = 3000, ANSWER = 300;
const ROWS = [
  { label: 'Off', think: 0, tone: 'green' },
  { label: 'Low', think: 200, tone: 'green' },
  { label: 'Medium', think: 2000, tone: 'orange' },
  { label: 'High', think: 8000, tone: 'red' },
].map(r => {
  const tokens = r.think + ANSWER;
  return { ...r, tokens, wait: TTFT + r.think * TPOT, rps: RATE / tokens };
});
const fmtWait = s => (s >= 120 ? `${(s / 60).toFixed(1)} min` : `${s % 1 === 0 ? s : s.toFixed(1)} s`);
const fmtRps = v => (v >= 5 ? String(Math.round(v)) : v >= 1 ? v.toFixed(1) : v.toFixed(2));
const n = v => v.toLocaleString('en-US');

module.exports = {
  name: 'llm17c_s5_thinking_budget',
  title: 'The thinking budget sets the wait and the capacity',
  desc: 'Two bar charts for four thinking budgets on one illustrative replica (time to first token 0.3 s, 25 ms per output token, 3,000 output tokens per second in total; every answer has 300 visible tokens). Off: 0 thinking tokens, 300 decoded, first visible word after 0.3 s, 10 answers per second. Low: 200 thinking tokens, 500 decoded, 5.3 s, 6 answers per second. Medium: 2,000 thinking tokens, 2,300 decoded, 50.3 s, 1.3 answers per second. High: 8,000 thinking tokens, 8,300 decoded, 3.3 minutes, 0.36 answers per second. A note explains that thinking tokens are decoded like answer tokens, one step and one batch slot each, so answers per second = 3,000 ÷ tokens per answer; high effort decodes 27.7 times the tokens of no thinking, so it needs about 28 times the GPUs for the same traffic, before its larger KV cache shrinks the batch.',
  width: 860,
  height: 484,
  draw(k) {
    k.title('The thinking budget sets the wait and the capacity',
      'One replica: TTFT 0.3 s · 25 ms per token · 3,000 output tokens/s · 300-token visible answer', { size: 22, subSize: 15 });

    const TOP = 150, RH = 58, BH = 30;
    const LX = 210, LW = 250, RX = 590, RW = 170;
    k.text(24, 116, 'thinking budget', { size: 14, weight: 650, color: k.MUTED });
    k.text(LX, 116, 'wait for the first visible word', { size: 14, weight: 650, color: k.MUTED });
    k.text(RX, 116, 'answers per second', { size: 14, weight: 650, color: k.MUTED });
    const maxWait = Math.max(...ROWS.map(r => r.wait));
    const maxRps = Math.max(...ROWS.map(r => r.rps));

    ROWS.forEach((r, i) => {
      const y = TOP + i * RH;
      k.text(24, y + 6, r.label, { size: 17, weight: 750 });
      k.text(24, y + 27, `${n(r.think)} + ${n(ANSWER)} = ${n(r.tokens)} tokens`, { size: 14, color: k.MUTED });
      const t = k.TONES[r.tone];
      const lw = Math.max(3, (r.wait / maxWait) * LW);
      k.rect(LX, y, lw, BH, { fill: t.stroke, opacity: 0.85, r: 4 });
      k.text(LX + lw + 10, y + BH / 2, fmtWait(r.wait), { size: 16, weight: 700, color: t.text });
      const rw = Math.max(3, (r.rps / maxRps) * RW);
      k.rect(RX, y, rw, BH, { fill: k.TONES.teal.stroke, opacity: 0.85, r: 4 });
      k.text(RX + rw + 10, y + BH / 2, fmtRps(r.rps), { size: 16, weight: 700, color: k.TONES.teal.text });
    });

    const ratio = ROWS[3].tokens / ROWS[0].tokens;
    k.note(24, 384, 812, 84,
      'Thinking tokens are decoded like answer tokens: one step and one batch slot each, so answers/s = 3,000 ÷ tokens.\n' +
      `High effort decodes ${ratio.toFixed(1)}× the tokens of no thinking: about ${Math.round(ratio)}× the GPUs for the same traffic,\nbefore its bigger KV cache shrinks the batch.`,
      { tone: 'yellow', size: 15 });
  },
};
