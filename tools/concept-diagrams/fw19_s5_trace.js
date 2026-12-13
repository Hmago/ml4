// Ch 19 §5.2 — one traced IT-help run as a span waterfall: a parent invoke_agent span and five child
// spans (three chat calls, two tool calls), with what each records, the run total and a live judge score.
// Numbers from the chapter's worked example (7,000 / 8,000 / 9,000 input tokens; 24,000 ≈ USD 0.05).
module.exports = {
  name: 'fw19_s5_trace',
  title: 'Reading a trace: one question, six spans',
  desc: "A span waterfall for Asha's VPN question. The parent span, invoke_agent it_help, covers the run. Five child spans follow: chat calls reading 7,000, 8,000 and 9,000 input tokens, between search_articles, which returns KB-0809 first, and get_service_status, which reports the EU-2 gateway degraded. Below: 24,000 input tokens, about USD 0.05, and a judge in the 25% live sample marks the answer grounded.",
  width: 860,
  height: 540,
  draw(k) {
    k.title('Reading a trace: one question, six spans',
      'Asha: \u201cVPN error 809 since this morning\u2019s update. How do I fix it?\u201d', { size: 22 });

    const NX = 24, BX = 344, BW = 186, AX = 548;
    k.text(NX, 104, 'Span', { size: 15, weight: 700, color: k.MUTED });
    k.text(BX, 104, 'time →', { size: 15, weight: 700, color: k.MUTED });
    k.text(AX, 104, 'What it records', { size: 15, weight: 700, color: k.MUTED });

    const rows = [
      { n: 'invoke_agent it_help', a: 'thread emp-1042-chat-7', tone: 'blue', s: 0, e: 1, parent: true },
      { n: 'chat gpt-6.2-sol', a: '7,000 input tokens', tone: 'orange', s: 0.02, e: 0.24 },
      { n: 'execute_tool search_articles', a: '5 chunks, KB-0809 first', tone: 'teal', s: 0.24, e: 0.36 },
      { n: 'chat gpt-6.2-sol', a: '8,000 input tokens', tone: 'orange', s: 0.36, e: 0.58 },
      { n: 'execute_tool get_service_status', a: 'EU-2 gateway degraded since 08:10', tone: 'teal', s: 0.58, e: 0.68 },
      { n: 'chat gpt-6.2-sol', a: '9,000 input tokens → the answer', tone: 'orange', s: 0.68, e: 0.98 },
    ];
    rows.forEach((r, i) => {
      const y = 122 + i * 44, t = k.TONES[r.tone];
      if (i % 2 === 0) k.rect(16, y, 828, 40, { fill: '#f9fafb', r: 6 });
      k.text(NX + (r.parent ? 0 : 18), y + 20, (r.parent ? '' : '└ ') + r.n, { size: 15, mono: true, weight: r.parent ? 700 : 400, color: k.INK });
      k.rect(BX + r.s * BW, y + 9, Math.max((r.e - r.s) * BW, 6), 22, { fill: t.stroke, opacity: 0.85, r: 4 });
      k.text(AX, y + 20, r.a, { size: 15, color: k.INK, weight: r.parent ? 600 : 400 });
    });

    const by = 122 + rows.length * 44 + 18;
    k.box(24, by, 400, 54, { tone: 'blue', label: 'Run total: 3 model calls', sub: '24,000 input tokens ≈ USD 0.05', size: 16, subSize: 15, subColor: k.INK });
    k.box(440, by, 396, 54, { tone: 'green', label: 'Live sample (25%): judged', sub: 'a yes/no judge marks it grounded', size: 16, subSize: 15, subColor: k.INK });
    k.note(24, by + 70, 812, 44, 'A trace shows where an answer went wrong. Only evals show how often.', { tone: 'yellow', size: 15 });
  },
};
