// Ch 18b §4.2 — least privilege for the IT-help agent: the model proposes a password
// reset, the tool layer (ordinary code) checks the permission, gets a per-task token from
// a token broker (scope reset:self for the asker only, expires in 5 minutes) and calls the
// identity API. The model never sees a token. Below, the per-task budgets that stop a
// looping or hijacked agent (the §1.3 production numbers on gpt-6.2-sol): 12 steps, 60k input tokens,
// 2 minutes, USD 0.25, then escalate.
module.exports = {
  name: 'ag18b_s4_credential_flow',
  title: 'Least privilege: the model asks, your code holds the key',
  desc: 'How the IT-help agent resets a password without ever holding a credential. Left, the model proposes a call, start_password_reset for employee emp-1042, and never sees a token. Middle, the tool layer, which is ordinary code, checks that the asker is emp-1042, asks a token broker for a token, calls the API and returns only the result to the model. The token broker, below it, mints a token scoped to reset:self for emp-1042 only, which expires in 5 minutes. Right, the identity API checks the token, sends the reset link and logs the call as it-help-agent on behalf of emp-1042. Notes: if the model is hijacked there is no key to leak, and the broker refuses a token for anyone but the asker; the audit log shows the agent, not a person. Bottom band: budgets per task, because a looping agent and a hijacked one look the same: at most 12 steps, 60,000 input tokens, 2 minutes and USD 0.25; on breach the run is checkpointed and escalated to a person; plus a daily cap of USD 200 per agent and a kill switch.',
  width: 860,
  height: 580,
  draw(k) {
    k.title('Least privilege: the model asks, your code holds the key',
      'IT-help agent, one password reset: a token minted per task, scoped to one action, gone in 5 minutes.', { size: 22, subSize: 16 });

    const C1 = 32, W1 = 220, C2 = 325, W2 = 240, C3 = 638, W3 = 190;
    const TOP = 112, H = 140;
    const O = k.TONES.orange, B = k.TONES.blue, G = k.TONES.green, T = k.TONES.teal;

    // 1 · Model
    k.rect(C1, TOP, W1, H, { fill: O.fill, stroke: O.stroke, sw: 2, r: 10 });
    k.text(C1 + W1 / 2, TOP + 24, 'Model', { size: 18, weight: 700, anchor: 'middle', color: O.text });
    k.text(C1 + W1 / 2, TOP + 52, 'proposes a call', { size: 15, anchor: 'middle' });
    k.text(C1 + W1 / 2, TOP + 76, 'start_password_reset', { size: 15, anchor: 'middle', mono: true });
    k.text(C1 + W1 / 2, TOP + 98, 'for emp-1042', { size: 15, anchor: 'middle', mono: true });
    k.text(C1 + W1 / 2, TOP + 124, 'never sees a token', { size: 15, weight: 650, anchor: 'middle', color: k.TONES.red.text });

    // 2 · Tool layer (your code)
    k.rect(C2, TOP, W2, H, { fill: B.fill, stroke: B.stroke, sw: 2, r: 10 });
    k.text(C2 + W2 / 2, TOP + 24, 'Tool layer (your code)', { size: 18, weight: 700, anchor: 'middle', color: B.text });
    ['1 asker is emp-1042? ✓', '2 gets a token', '3 calls the API', '4 returns the result only'].forEach((s, i) =>
      k.text(C2 + 22, TOP + 54 + i * 22, s, { size: 15 }));

    // 3 · Identity API
    k.rect(C3, TOP, W3, H, { fill: G.fill, stroke: G.stroke, sw: 2, r: 10 });
    k.text(C3 + W3 / 2, TOP + 24, 'Identity API', { size: 18, weight: 700, anchor: 'middle', color: G.text });
    ['checks the token', 'sends the reset link', 'to emp-1042'].forEach((s, i) =>
      k.text(C3 + W3 / 2, TOP + 58 + i * 24, s, { size: 15, anchor: 'middle' }));

    // Arrows between the row of boxes: call → , ← result, token →
    k.arrow(C1 + W1, TOP + 46, C2, TOP + 46, { color: O.stroke, label: 'call', labelSize: 14 });
    k.arrow(C2, TOP + 104, C1 + W1, TOP + 104, { color: G.stroke, dashed: true, label: 'result', labelSize: 14 });
    k.arrow(C2 + W2, TOP + 70, C3, TOP + 70, { color: T.stroke, label: 'token', labelSize: 14 });

    // Token broker under the tool layer.
    const BY = 330, BH = 100;
    k.rect(C2, BY, W2, BH, { fill: T.fill, stroke: T.stroke, sw: 2, r: 10 });
    k.text(C2 + W2 / 2, BY + 24, 'Token broker', { size: 18, weight: 700, anchor: 'middle', color: T.text });
    k.text(C2 + W2 / 2, BY + 52, 'scope: reset:self, emp-1042', { size: 15, anchor: 'middle' });
    k.text(C2 + W2 / 2, BY + 76, 'expires in 5 minutes', { size: 15, weight: 650, anchor: 'middle', color: T.text });
    k.arrow(C2 + W2 / 2 - 50, TOP + H, C2 + W2 / 2 - 50, BY, { color: B.stroke, label: 'ask', labelSize: 14 });
    k.arrow(C2 + W2 / 2 + 50, BY, C2 + W2 / 2 + 50, TOP + H, { color: T.stroke, label: 'token', labelSize: 14 });

    // Notes left and right of the broker.
    k.note(C1, 290, W1, 118, 'no key to leak, and the\nbroker refuses a token\nfor anyone but the asker', { tone: 'yellow', title: 'If the model is hijacked', size: 15 });
    k.note(C3, 290, W3, 118, 'every call logged as\nit-help-agent on\nbehalf of emp-1042', { tone: 'gray', title: 'Audit log', size: 15 });

    // Budgets band.
    const GY = 462;
    k.group(24, GY, 812, 100, { tone: 'red', label: 'Budgets per task: a looping agent and a hijacked one look the same', labelSize: 15 });
    let cx = 42;
    ['≤ 12 steps', '≤ 60k input tokens', '≤ 2 min', '≤ USD 0.25'].forEach(s => {
      const g = k.chip(cx, GY + 22, s, { tone: 'yellow', size: 15, h: 36, r: 18 });
      cx += g.w + 12;
    });
    const ex = cx + 34;
    k.arrow(cx + 2, GY + 40, ex, GY + 40, { color: k.TONES.red.stroke });
    k.box(ex, GY + 12, 820 - ex, 56, { tone: 'red', label: 'on breach', sub: 'checkpoint, escalate to a person', size: 15, subSize: 15, subColor: k.INK });
    k.text(42, GY + 80, 'plus a daily cap per agent (USD 200) and a kill switch', { size: 15, color: k.MUTED });
  },
};
