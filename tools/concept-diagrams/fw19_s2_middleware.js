// Ch 19 §2.1 — LangChain 1.x create_agent: the model ⇄ tools loop and the six middleware hooks,
// with the IT-help assistant's middleware list on the right. Hook usage per built-in checked
// against the langchain_v1 middleware source (December 2026): PII before+after_model,
// Summarization before_model, ModelCallLimit before+after_model, HITL after_model,
// ModelFallback wrap_model_call, ToolRetry wrap_tool_call.
const MW = [
  { name: 'PIIMiddleware("email")', hook: 'before/after_model', does: 'emails → [REDACTED_EMAIL]' },
  { name: 'SummarizationMiddleware', hook: 'before_model', does: 'history over 6,000 tokens → a summary' },
  { name: 'ModelCallLimitMiddleware', hook: 'before/after_model', does: 'stops the run after 8 model calls' },
  { name: 'HumanInTheLoopMiddleware', hook: 'after_model', does: 'pauses before start_password_reset' },
  { name: 'ModelFallbackMiddleware', hook: 'wrap_model_call', does: 'provider error → a backup model' },
  { name: 'ToolRetryMiddleware', hook: 'wrap_tool_call', does: 'ticket API timeout → retry, backoff' },
];

module.exports = {
  name: 'fw19_s2_middleware',
  title: 'create_agent: one loop, six hooks for middleware',
  desc: "Left, the create_agent loop: before_agent runs once per run; before_model before each model call; the model sits inside wrap_model_call; after_model runs after each reply. Tool calls run inside wrap_tool_call and loop back; otherwise after_agent runs and the answer returns. Right, the IT-help middleware list, first outermost, each with its hook: PII redaction, summarisation over 6,000 tokens, a limit of 8 model calls, approval before start_password_reset, a fallback model and tool retries. Note: before hooks run in list order, after hooks in reverse, wrap hooks nest.",
  width: 860,
  height: 742,
  draw(k) {
    k.title('create_agent: one loop, six hooks for middleware',
      'IT-help agent. Middleware runs before, after or around each model and tool call.', { size: 22 });

    const FX = 62, FW = 330;
    const hook = (y, label, note) => {
      k.box(FX, y, FW, 34, { tone: 'yellow', label: note ? null : label, size: 15, mono: true, r: 17 });
      if (note) {
        k.text(FX + 18, y + 17, label, { size: 15, weight: 700, mono: true, color: k.TONES.yellow.text });
        k.text(FX + FW - 16, y + 17, note, { size: 15, italic: true, anchor: 'end', color: k.TONES.yellow.text });
      }
      return { y, bottom: y + 34 };
    };
    const down = (y1, y2, o = {}) => k.arrow(FX + FW / 2, y1, FX + FW / 2, y2, { color: '#4b5563', ...o });

    const user = k.box(FX, 98, FW, 40, { tone: 'blue', label: 'User: “I’m locked out — reset my password.”', size: 15, r: 20 });
    const ba = hook(160, 'before_agent', 'once per run');
    down(user.bottom, ba.y);
    const bm = hook(214, 'before_model', 'every model call');
    down(ba.bottom, bm.y);

    k.group(FX, 270, FW, 78, { tone: 'yellow', label: 'wrap_model_call', labelSize: 15 });
    const model = k.box(FX + 16, 288, FW - 32, 46, { tone: 'orange', label: 'Model', sub: 'an answer, or tool calls?', size: 17, subSize: 15 });
    down(bm.bottom, 270);

    const am = hook(368, 'after_model', 'every response');
    down(348, am.y);

    const dec = k.box(FX, 422, FW, 40, { tone: 'gray', label: 'Tool calls in the reply?', size: 16 });
    down(am.bottom, dec.y);

    // yes → tools (wrapped), loop back to before_model.
    const TW = 244;
    k.group(FX, 494, TW, 100, { tone: 'yellow', label: 'wrap_tool_call', labelSize: 15 });
    k.box(FX + 10, 512, TW - 20, 72, { tone: 'teal', label: 'Tools run', sub: 'check_ticket_status\nstart_password_reset', size: 16, subSize: 15, subMono: true, subColor: k.INK });
    k.arrow(FX + TW - 44, dec.bottom, FX + TW - 44, 494, { color: '#4b5563', label: 'yes', labelSize: 15, labelDx: 24 });
    k.arrow(FX, 540, FX, bm.y + 17, { color: k.TONES.teal.stroke, bend: 46, label: 'loop', labelSize: 15 });

    // no → after_agent → answer.
    const NX = FX + FW - 40;
    const aa = 616;
    k.arrow(NX, dec.bottom, NX, aa, { color: '#4b5563', label: 'no', labelSize: 15 });
    hook(aa, 'after_agent', 'once per run');
    k.box(FX, 672, FW, 46, { tone: 'green', label: 'Answer', sub: 'or result["structured_response"]', size: 16, subSize: 15 });
    down(aa + 34, 672);

    // Right: the middleware list.
    const RX = 430, RW = 404;
    k.text(RX, 108, 'IT-help middleware list (first = outermost)', { size: 16, weight: 700, color: k.MUTED });
    MW.forEach((m, i) => {
      const y = 124 + i * 82;
      k.rect(RX, y, RW, 76, { fill: '#ffffff', stroke: '#d1d5db', sw: 1.5, r: 10 });
      k.text(RX + 12, y + 17, m.name, { size: 15, weight: 700, mono: true, color: k.INK });
      const tw = m.hook.length * 9.2 + 18;
      k.chip(RX + 10, y + 29, m.hook, { tone: 'yellow', size: 15, h: 22, r: 11, mono: true, w: tw });
      k.text(RX + 12 + tw + 8, y + 40, 'hook', { size: 15, color: k.MUTED, italic: true });
      k.text(RX + 12, y + 63, m.does, { size: 15, color: k.INK });
    });
    k.note(RX, 622, RW, 78,
      'before_* hooks run in list order;\nafter_* hooks run in reverse;\nwrap_* hooks nest: the first wraps the rest.',
      { tone: 'gray', size: 15 });
  },
};
