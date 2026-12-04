// Ch 18 §9.1 — what fills an agent's context window on every step (replaces the REGENERATE image
// agent18_contextstack_ai.png: adds the tool-definitions band and the cache/growth split).
// Budget maths (house model, old 18.9): room for history = window − system − tools − docs − reserved output
// = 128,000 − 2,000 − 10,000 − 6,000 − 8,000 = 102,000. Fixed budgets 2,000 + 10,000 + 6,000 = 18,000.
// Compaction trigger at 80% of the history room = 0.8 × 102,000 = 81,600 tokens.
module.exports = {
  name: 'ag18_s9_context_stack',
  title: 'What fills an agent’s context on every step',
  desc: 'A 128,000-token context window for the IT-help agent, drawn as eight stacked bands, not to scale. From the top: system prompt (2,000 tokens), tool definitions (grown from 4 to 50 tools, at about 200 tokens each, 10,000), retrieved docs such as the VPN error 809 article (6,000), memory such as the laptop model and "prefers short answers", tool results such as a VPN log excerpt, earlier turns, the newest message, and a dashed band reserved for the output (8,000), which holds the next tool call or answer, thinking included. A bracket on the left marks the first four bands as set at the start of the run, so they form a stable prefix the prompt cache can reuse; a second bracket marks tool results, turns and the newest message as growing on every step, by about 1,500 tokens. Brackets on the right group the fixed budgets (18,000) and the history share, memory to newest message, with 102,000 tokens left. Below: room for history = 128,000 − 2,000 − 10,000 − 6,000 − 8,000 = 102,000 tokens; accuracy falls as the window fills (context rot), so compact at about 80% of the history budget, about 81,600 tokens.',
  width: 860,
  height: 650,
  draw(k) {
    k.title('What fills an agent’s context on every step',
      'The IT-help agent on a 128,000-token window. Bands not drawn to scale.', { size: 22 });

    const X = 200, W = 420, H = 50, G = 6, Y0 = 100;
    const bands = [
      { name: 'System prompt', ex: '“You are the IT-help agent…”', tok: '2,000', tone: 'blue' },
      { name: 'Tool definitions', ex: 'grown from 4 to 50 tools × ≈ 200 tokens', tok: '10,000', tone: 'blue' },
      { name: 'Retrieved docs', ex: 'KB-0809: VPN error 809 after an update', tok: '6,000', tone: 'violet' },
      { name: 'Memory', ex: 'laptop: ThinkPad X1 · prefers short answers', tok: '', tone: 'teal' },
      { name: 'Tool results', ex: 'get_vpn_logs → “IKE auth failed …”', tok: '', tone: 'orange' },
      { name: 'Earlier turns', ex: 'User: “Still failing after the restart.”', tok: '', tone: 'gray' },
      { name: 'Newest message', ex: 'User: “I’m on the home Wi-Fi now.”', tok: '', tone: 'blue' },
      { name: 'Reserved for output', ex: 'the next tool call or answer, thinking included', tok: '8,000', tone: 'green', dashed: true },
    ];
    const top = i => Y0 + i * (H + G);
    bands.forEach((b, i) => {
      const t = k.TONES[b.tone];
      const y = top(i);
      k.rect(X, y, W, H, { fill: b.dashed ? '#ffffff' : t.fill, stroke: t.stroke, sw: 2, r: 8, dashed: b.dashed });
      k.text(X + 14, y + 16, b.name, { size: 16, weight: 700, color: t.text });
      k.text(X + 14, y + 35, b.ex, { size: 15, color: k.INK, mono: false });
      if (b.tok) k.text(X + W - 14, y + 16, b.tok, { size: 16, weight: 700, anchor: 'end', color: t.text });
    });

    // Vertical bracket helper: a line with end ticks, plus a label on one side.
    const vbracket = (x, y1, y2, side, label, color, textColor) => {
      const d = side === 'left' ? 10 : -10;
      k.line(x, y1, x, y2, { color, width: 2.2 });
      k.line(x, y1, x + d, y1, { color, width: 2.2 });
      k.line(x, y2, x + d, y2, { color, width: 2.2 });
      const tx = side === 'left' ? x - 10 : x + 10;
      k.text(tx, (y1 + y2) / 2, label, { size: 15, weight: 600, anchor: side === 'left' ? 'end' : 'start', color: textColor, lineHeight: 1.3 });
    };

    // Left: what is stable (cacheable) vs what grows each step.
    vbracket(186, top(0) + 2, top(3) + H - 2, 'left', 'set at the start\nof the run:\na stable prefix\nthe cache reuses', k.TONES.teal.stroke, k.TONES.teal.text);
    vbracket(186, top(4) + 2, top(6) + H - 2, 'left', 'grows every\nstep: a call and\nits result, about\n1,500 tokens', k.TONES.orange.stroke, k.TONES.orange.text);

    // Right: the budget split.
    vbracket(636, top(0) + 2, top(2) + H - 2, 'right', 'fixed budgets:\n18,000 tokens', k.TONES.blue.stroke, k.TONES.blue.text);
    vbracket(636, top(3) + 2, top(6) + H - 2, 'right', 'history share:\n102,000 left', k.TONES.gray.stroke, k.INK);
    vbracket(636, top(7) + 2, top(7) + H - 2, 'right', 'kept free', k.TONES.green.stroke, k.TONES.green.text);

    const YF = top(8) + 18;
    k.text(430, YF, 'Room for history = 128,000 − 2,000 − 10,000 − 6,000 − 8,000 = 102,000 tokens',
      { size: 17, weight: 700, anchor: 'middle' });
    k.note(60, YF + 22, 740, 50,
      'Context rot: accuracy falls as the window fills. Compact at about 80% of the history budget (≈ 81,600).',
      { tone: 'yellow', size: 15 });
  },
};
