// §1.1 — anatomy of one LLM API call, using the IT-help assistant's baseline numbers:
// 500 system + 6,500 messages = 7,000 input tokens, a 300-token answer, no cache hit, no reasoning tokens.
// Cost at the illustrative mid-tier price (USD 2 / 10 per million): 0.014 + 0.003 = USD 0.017 per call;
// 2,000 calls a day = USD 34.
module.exports = {
  name: 'llm17b_s1_api_call',
  title: 'One LLM API call: a request in, an answer and a bill out',
  desc: 'Anatomy of one API call by the IT-help assistant for the question "VPN error 809 after the update — how do I fix it?". Left, the request the app sends: model (a mid-tier model, pinned version); instructions (the system prompt, 500 tokens); messages (history, help articles and the question, 6,500 tokens); tools (check ticket status, start password reset); max output tokens 1,000 (a hard cap on the reply); effort low (how long a reasoning model thinks). Middle, the model reads all 7,000 input tokens at once (prefill), then writes 300 tokens one at a time (decode). Right, the response: output (the fix steps plus a link to the help article, 300 tokens); usage, which is the bill: input 7,000, cached 0, output 300, reasoning 0; and the stop reason, here "finished"; other stop reasons are hit the cap, tool call and refused. Bottom note: this call costs 7,000 × USD 2 per million + 300 × USD 10 per million = USD 0.017, or USD 34 a day at 2,000 questions; the API is stateless, so the next turn sends the whole history again or points to a conversation the provider stores.',
  width: 860,
  height: 628,
  draw(k) {
    k.title('One LLM API call: a request in, an answer and a bill out',
      'IT-help assistant: “VPN error 809 after the update — how do I fix it?”', { size: 22 });

    const T = k.TONES;
    const field = (x, y, w, h, label, right, desc, tone) => {
      k.rect(x, y, w, h, { fill: '#ffffff', stroke: T[tone].stroke, sw: 1.5, r: 8 });
      k.text(x + 14, y + 18, label, { size: 16, weight: 700, color: T[tone].text });
      if (right) k.text(x + w - 14, y + 18, right, { size: 15, weight: 700, anchor: 'end', color: T[tone].text });
      if (desc) k.text(x + 14, y + 39, desc, { size: 15, color: k.MUTED });
    };

    // Request panel
    const LX = 24, LW = 310, PY = 112, PH = 412;
    k.rect(LX, PY, LW, PH, { fill: T.blue.fill, stroke: T.blue.stroke, sw: 2, r: 14 });
    k.text(LX + LW / 2, PY + 24, 'Request — you send', { size: 18, weight: 750, anchor: 'middle', color: T.blue.text });
    const req = [
      ['model', '', 'a mid-tier model, pinned version'],
      ['instructions', '500 tokens', 'the system prompt'],
      ['messages', '6,500 tokens', 'history, articles, question'],
      ['tools', '', 'check ticket · reset password'],
      ['max output tokens', '1,000', 'a hard cap on the reply'],
      ['effort', 'low', 'how long a reasoning model thinks'],
    ];
    req.forEach(([l, r, d], i) => field(LX + 14, PY + 46 + i * 60, LW - 28, 52, l, r, d, 'blue'));

    // Model
    const MX = 376, MW = 110, MY = PY + PH / 2 - 110, MH = 220;
    k.rect(MX, MY, MW, MH, { fill: T.orange.fill, stroke: T.orange.stroke, sw: 2, r: 12 });
    k.text(MX + MW / 2, MY + 26, 'Model', { size: 18, weight: 750, anchor: 'middle', color: T.orange.text });
    k.text(MX + MW / 2, MY + 64, 'prefill', { size: 15, weight: 700, anchor: 'middle', color: T.orange.text });
    k.text(MX + MW / 2, MY + 86, 'reads 7,000', { size: 15, anchor: 'middle' });
    k.text(MX + MW / 2, MY + 106, 'at once', { size: 15, anchor: 'middle' });
    k.text(MX + MW / 2, MY + 144, 'decode', { size: 15, weight: 700, anchor: 'middle', color: T.orange.text });
    k.text(MX + MW / 2, MY + 166, 'writes 300,', { size: 15, anchor: 'middle' });
    k.text(MX + MW / 2, MY + 186, 'one by one', { size: 15, anchor: 'middle' });

    k.arrow(LX + LW + 2, MY + MH / 2, MX - 2, MY + MH / 2, { width: 2.6 });

    // Response panel
    const RX = 528, RW = 308;
    k.arrow(MX + MW + 2, MY + MH / 2, RX - 2, MY + MH / 2, { width: 2.6 });
    k.rect(RX, PY, RW, PH, { fill: T.green.fill, stroke: T.green.stroke, sw: 2, r: 14 });
    k.text(RX + RW / 2, PY + 24, 'Response — you get back', { size: 18, weight: 750, anchor: 'middle', color: T.green.text });
    const IX = RX + 14, IW = RW - 28;
    field(IX, PY + 46, IW, 52, 'output', '300 tokens', 'fix steps + link to the article', 'green');

    // usage = the bill
    const UY = PY + 110, UH = 156;
    k.rect(IX, UY, IW, UH, { fill: '#ffffff', stroke: T.green.stroke, sw: 1.5, r: 8 });
    k.text(IX + 14, UY + 18, 'usage', { size: 16, weight: 700, color: T.green.text });
    k.text(IX + IW - 14, UY + 18, 'this is the bill', { size: 15, weight: 700, anchor: 'end', color: T.green.text });
    const cw = (IW - 38) / 2;
    [['input 7,000', 'blue'], ['cached 0', 'teal'], ['output 300', 'green'], ['reasoning 0', 'orange']].forEach(([s, tone], i) => {
      const cx = IX + 14 + (i % 2) * (cw + 10), cy = UY + 40 + Math.floor(i / 2) * 56;
      k.box(cx, cy, cw, 46, { tone, label: s, size: 16, weight: 650, r: 8 });
    });

    // stop reason
    const SY = UY + UH + 12, SH = 120;
    k.rect(IX, SY, IW, SH, { fill: '#ffffff', stroke: T.green.stroke, sw: 1.5, r: 8 });
    k.text(IX + 14, SY + 18, 'stop reason', { size: 16, weight: 700, color: T.green.text });
    k.chip(IX + IW - 14 - 92, SY + 4, 'finished', { tone: 'green', size: 15, w: 92, h: 30 });
    k.text(IX + 14, SY + 56, 'others: hit the cap,', { size: 15, color: k.MUTED });
    k.text(IX + 14, SY + 79, 'tool call, refused.', { size: 15, color: k.MUTED });
    k.text(IX + 14, SY + 102, 'Check it on every call.', { size: 15, weight: 650, color: k.TONES.green.text });

    k.note(24, PY + PH + 16, 812, 68,
      'This call: 7,000 × USD 2 per million + 300 × USD 10 per million = USD 0.017  ·  2,000 a day = USD 34\nStateless: the next turn sends the whole history again (or points to a conversation the provider stores).',
      { tone: 'yellow', size: 16 });
  },
};
