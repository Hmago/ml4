// §11.3 — layered guardrails around the IT-help assistant. Five layers in the request
// path (input checks → model → output checks → tool permission check → human approval),
// each marked blocking / fail-closed, plus an async band (non-blocking, fail-open).
// Worked example: "Reset the CEO's password" passes 1–3, is blocked by code at 4 and
// escalated to IT security at 5.
const ROWS = [
  { label: '1 · Input checks', sub: 'injection · PII · IT topics only', tone: 'blue',
    mode: ['blocking', 'fail-closed for tools'], ex: { label: '✓ pass', sub: 'an ordinary IT request', tone: 'green' } },
  { label: '2 · Model', sub: 'proposes an answer or a tool call', tone: 'orange',
    mode: ['proposes only', 'never decides'], ex: { label: 'proposes a tool call', sub: 'reset for the CEO’s account', tone: 'orange' } },
  { label: '3 · Output checks', sub: 'schema · secrets and PII · canary token', tone: 'blue',
    mode: ['blocking', 'fail-closed'], ex: { label: '✓ pass', sub: 'valid call, no secrets', tone: 'green' } },
  { label: '4 · Tool permission (code)', sub: 'this user, this action, this target?', tone: 'red',
    mode: ['blocking', 'deny by default'], ex: { label: '✗ blocked by code', sub: 'not your account; CEO privileged', tone: 'red' } },
  { label: '5 · Human approval', sub: 'IT security confirms risky actions', tone: 'yellow',
    mode: ['blocking (waits)', 'no reply = no action'], ex: { label: '→ escalated', sub: 'ticket opened for IT security', tone: 'yellow' } },
];

module.exports = {
  name: 'llm17b_s11_guardrails',
  title: 'Layered guardrails around the IT-help assistant',
  desc: 'Five guardrail layers in the request path of the IT-help assistant, top to bottom, with the mode of each and what happens to the request "Reset the CEO\'s password". 1, input checks (injection, PII, IT topics only): blocking, and fail-closed for tools (if a check is down, tools are switched off); the request passes as an ordinary IT request. 2, the model: it only proposes an answer or a tool call and never decides; here it proposes a password reset for the CEO\'s account. 3, output checks (schema, secrets and PII, the canary token): blocking and fail-closed; the call is valid and contains no secrets, so it passes. 4, the tool permission check, ordinary code that asks whether this user may take this action on this target: blocking, deny by default; it blocks the reset because the requester is not the account owner and the CEO\'s account is privileged. 5, human approval by IT security for risky actions: blocking while it waits, and no reply means no action; the request is escalated and a ticket is opened. The assistant replies: "I can\'t reset another person\'s password. I\'ve opened a ticket for IT security." Below, a band of asynchronous checks runs after the reply: tracing every call, an LLM judge that checks groundedness on a sample of chats, and alerts on spikes in blocks. They add no latency and fail open, logging and alerting instead of blocking.',
  width: 860,
  height: 740,
  draw(k) {
    k.title('Layered guardrails around the IT-help assistant',
      'The model proposes; checks and code decide. Worked example: “Reset the CEO’s password.”', { size: 22 });

    const LX = 32, LW = 340, MX = 386, MW = 184, EX = 584, EW = 250;
    const RH = 58, GAP = 20, TOP = 186;

    // Column headers.
    k.text(LX, 106, 'Layer — what it checks', { size: 16, weight: 700, color: k.MUTED });
    k.text(MX + MW / 2, 106, 'Mode', { size: 16, weight: 700, color: k.MUTED, anchor: 'middle' });
    k.text(EX + EW / 2, 106, '“Reset the CEO’s password”', { size: 16, weight: 700, color: k.MUTED, anchor: 'middle' });

    // The employee's request.
    const req = k.box(LX, 124, LW, 40, { tone: 'blue', label: 'Employee: “Reset the CEO’s password.”', size: 16, r: 20 });
    k.arrow(LX + LW / 2, req.bottom, LX + LW / 2, TOP, { color: k.TONES.blue.stroke });

    ROWS.forEach((row, i) => {
      const y = TOP + i * (RH + GAP);
      k.box(LX, y, LW, RH, { tone: row.tone, label: row.label, sub: row.sub, size: 17, subSize: 15, subColor: k.INK });

      // Mode: two lines; the second is the failure rule.
      const strong = row.mode[0] !== 'proposes only';
      k.rect(MX, y, MW, RH, { fill: '#f9fafb', stroke: '#e5e7eb', sw: 1.2, r: 10 });
      k.text(MX + MW / 2, y + RH / 2 - 10, row.mode[0], { size: 15, weight: 650, anchor: 'middle', color: strong ? k.INK : k.MUTED });
      k.text(MX + MW / 2, y + RH / 2 + 11, row.mode[1], { size: 15, weight: 650, anchor: 'middle', color: strong ? k.TONES.red.text : k.MUTED });

      // Worked example result for this layer.
      k.box(EX, y, EW, RH, { tone: row.ex.tone, label: row.ex.label, sub: row.ex.sub, size: 16, subSize: 15, subColor: k.INK });

      if (i < ROWS.length - 1) k.arrow(LX + LW / 2, y + RH, LX + LW / 2, y + RH + GAP, { color: '#4b5563' });
    });

    // The reply.
    const lastBottom = TOP + (ROWS.length - 1) * (RH + GAP) + RH;
    const replyY = lastBottom + 22;
    k.arrow(LX + LW / 2, lastBottom, LX + LW / 2, replyY, { color: k.TONES.green.stroke });
    k.box(LX, replyY, EX + EW - LX, 44, { tone: 'green', size: 16, weight: 600,
      label: 'Reply: “I can’t reset another person’s password. I’ve opened a ticket for IT security.”' });

    // Async band.
    const AY = replyY + 44 + 34;
    k.group(LX - 8, AY, EX + EW - LX + 16, 74, { tone: 'gray', label: 'Async checks — after the reply · add no latency · fail-open (log + alert)', labelSize: 15 });
    const chips = ['trace every call', 'groundedness judge on a sample', 'alert on spikes in blocks'];
    let cx = LX + 10;
    chips.forEach(c => {
      const g = k.chip(cx, AY + 20, c, { tone: 'gray', size: 15, h: 36, r: 18 });
      cx += g.w + 16;
    });
  },
};
