// Q20 — the model is stateless, so the app resends the whole chat on every call and the
// request grows until it hits the context window; by call 20 old turns are summarised.
module.exports = {
  name: 'llm17_q20_context_window',
  title: 'The model forgets, so the app resends the chat',
  desc: 'Four requests drawn as bars against a dashed context-window limit. Call 1 sends the rules (system prompt) and your first message, plus room reserved for the answer: about 500 tokens. Call 2 sends the rules, your first message, the first reply and your second message: about 1,400 tokens. Call 3 adds another reply and message: about 2,600 tokens. By call 20 the request reaches the window limit, so the oldest turns are replaced by a short summary and only the most recent turns are sent word for word: about 12,000 tokens. The model keeps nothing between calls, and every token sent is paid for on every call.',
  width: 840,
  height: 470,
  draw(k) {
    k.title('The model forgets, so the app resends the chat',
      'Every call must fit in the context window: everything you send + room for the answer.', { size: 22 });

    const X0 = 170, LIMIT = 772, H = 46;
    const W = { rules: 64, you: 56, reply: 72, summary: 150, room: 66 };
    const seg = {
      rules: { tone: 'gray', label: 'rules' },
      you: { tone: 'blue', label: 'you' },
      reply: { tone: 'green', label: 'reply' },
      summary: { tone: 'yellow', label: 'summary of\nold turns' },
      room: { tone: 'white', label: 'answer\nroom', dashed: true },
    };
    const rows = [
      { call: 'Call 1', tok: '≈ 500 tokens', parts: ['rules', 'you', 'room'] },
      { call: 'Call 2', tok: '≈ 1,400 tokens', parts: ['rules', 'you', 'reply', 'you', 'room'] },
      { call: 'Call 3', tok: '≈ 2,600 tokens', parts: ['rules', 'you', 'reply', 'you', 'reply', 'you', 'room'] },
      { call: 'Call 20', tok: '≈ 12,000 tokens', parts: ['rules', 'summary', 'you', 'reply', 'you', 'reply', 'you', 'room'] },
    ];
    const ys = [112, 182, 252, 352];
    rows.forEach((r, i) => {
      const y = ys[i];
      k.text(32, y + 14, r.call, { size: 17, weight: 750 });
      k.text(32, y + 36, r.tok, { size: 15, color: k.MUTED });
      let x = X0;
      r.parts.forEach(p => {
        const s = seg[p], w = W[p];
        k.box(x, y, w - 4, H, { tone: s.tone, label: s.label, size: 15, weight: 600, r: 6, dashed: s.dashed });
        x += w;
      });
    });
    k.text(X0 + 200, 322, '⋮', { size: 26, color: k.MUTED, anchor: 'middle' });
    k.text(X0 + 330, 322, 'each call resends everything before it', { size: 15, color: k.MUTED, italic: true, anchor: 'middle' });

    k.line(LIMIT, 96, LIMIT, 410, { color: k.TONES.red.stroke, width: 2.4, dashed: true });
    k.text(LIMIT - 6, 92, 'window limit', { size: 15, weight: 700, color: k.TONES.red.text, anchor: 'end' });

    k.note(32, 416, 776, 44, 'The model keeps nothing between calls. You pay for every token you send, on every call.', { tone: 'yellow', size: 16 });
  },
};
