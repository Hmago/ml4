// §5.4 — triage order for a latency incident: queueing → long prompts → decode → a recent change.
module.exports = {
  name: 'llm17c_s5_triage',
  title: 'P99 latency is up: check in this order',
  desc: 'Four checks in order for a latency incident. 1, queueing: look at queue length and KV-cache use; fix with admission control and per-tenant limits. 2, long prompts: look for long prefills; fix with chunked prefill and a smaller step budget. 3, decode: look at batch size and P99 TPOT; cap the batch at the SLO and add a copy. 4, a recent change to the model, engine, flags or chat template: evals, a canary and a rollback.',
  width: 840,
  height: 388,
  draw(k) {
    const T = k.TONES;
    k.title('P99 latency is up: check in this order',
      'Most serving incidents are one of these four. Move right only when a check comes back clean.', { size: 22, subSize: 15 });

    const cards = [
      { n: 1, t: 'Queueing', tone: 'orange', look: 'queue length\nKV-cache use', fix: 'admission control\nper-tenant limits' },
      { n: 2, t: 'Long prompts', tone: 'red', look: 'long prefills\narriving', fix: 'chunked prefill\nsmaller step budget' },
      { n: 3, t: 'Decode', tone: 'teal', look: 'batch size\nP99 TPOT', fix: 'cap the batch at\nthe SLO, add a copy' },
      { n: 4, t: 'A change', tone: 'violet', look: 'model, engine,\nflags, template', fix: 'evals, canary,\nroll back' },
    ];
    const W = 180, G = 24, Y = 100, H = 210;
    cards.forEach((c, i) => {
      const x = 24 + i * (W + G), t = T[c.tone];
      k.rect(x, Y, W, H, { fill: t.fill, stroke: t.stroke, sw: 2, r: 12 });
      k.circle(x + 24, Y + 26, 14, { fill: t.stroke, stroke: t.stroke });
      k.text(x + 24, Y + 26, String(c.n), { size: 16, weight: 800, anchor: 'middle', color: '#ffffff' });
      k.text(x + 46, Y + 26, c.t, { size: 17, weight: 750, color: t.text });
      k.text(x + 16, Y + 60, 'look at', { size: 15, weight: 700, color: k.MUTED });
      k.text(x + 16, Y + 80, c.look, { size: 15, baseline: 'top' });
      k.text(x + 16, Y + 140, 'fix', { size: 15, weight: 700, color: k.MUTED });
      k.text(x + 16, Y + 160, c.fix, { size: 15, baseline: 'top', weight: 600 });
      if (i < 3) k.arrow(x + W + 2, Y + H / 2, x + W + G - 2, Y + H / 2, { width: 2.4 });
    });
    k.note(24, 326, 792, 46, 'Diagnose from the P99, not the mean. Treat every serving change as a model change: evals, canary, rollout.', { tone: 'yellow', size: 15 });
  },
};
