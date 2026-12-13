// Ch 19c §2.1 One Copilot request: plan → retrieve or act → evaluate, looping until it can answer,
// with identity, safety and compliance guards on every pass, and the calls the harness makes outward.
module.exports = {
  name: 'ms19c_s2_request_loop',
  title: 'One Copilot request: a managed loop with guards on every pass',
  desc: "A user's prompt enters the Copilot harness, where plan, retrieve or act, and evaluate loop until there is enough evidence; then the answer goes out with citations. Identity, safety and compliance guards run on every pass. The harness calls the model, Work IQ, and your actions after consent, with a token from the token store.",
  width: 860,
  height: 540,
  draw(k) {
    const T = k.TONES;
    k.title('One Copilot request: a managed loop with guards on every pass', null, { size: 22 });

    const user = k.box(16, 112, 104, 84, { tone: 'gray', label: 'User', sub: 'prompt +\ncontext', size: 17, subSize: 15 });
    k.group(136, 84, 600, 290, { tone: 'blue', label: 'COPILOT HARNESS · loops until it can answer', labelSize: 14 });
    const W = 168, Y = 112, H = 84;
    const plan = k.box(152, Y, W, H, { tone: 'orange', label: '1 · Plan', sub: 'what does the\nuser want?', size: 17, subSize: 15 });
    const act = k.box(358, Y, W, H, { tone: 'green', label: '2 · Retrieve or act', sub: 'data as the user,\nor call an action', size: 16, subSize: 15 });
    const evl = k.box(564, Y, W, H, { tone: 'violet', label: '3 · Evaluate', sub: 'enough\nevidence?', size: 17, subSize: 15 });
    const ans = k.box(756, 112, 92, 84, { tone: 'green', label: 'Answer', sub: 'with\ncitations', size: 17, subSize: 15 });
    k.arrow(user.right + 2, 154, plan.x - 2, 154, { width: 2.4 });
    k.arrow(plan.right + 2, 154, act.x - 2, 154);
    k.arrow(act.right + 2, 154, evl.x - 2, 154);
    k.arrow(evl.right + 2, 154, ans.x - 2, 154, { color: T.green.stroke, width: 2.4 });
    k.arrow(evl.cx, evl.bottom + 2, plan.cx, plan.bottom + 2, { color: T.blue.stroke, dashed: true, bend: 46,
      label: 'not yet → plan again', labelSize: 15, labelColor: T.blue.text });

    const gy = 276, gw = 176;
    k.box(152, gy, gw, 74, { tone: 'red', label: 'Identity', sub: 'permission-trimmed', size: 16, subSize: 15 });
    k.box(354, gy, gw, 74, { tone: 'red', label: 'Safety', sub: 'input + output checks', size: 16, subSize: 15 });
    k.box(556, gy, gw, 74, { tone: 'red', label: 'Compliance', sub: 'DLP · audit', size: 16, subSize: 15 });

    const by = 430, bw = 190;
    const model = k.box(16, by, bw, 78, { tone: 'violet', label: 'Model', sub: 'plans · judges · drafts', size: 16, subSize: 15 });
    const wiq = k.box(226, by, bw, 78, { tone: 'teal', label: 'Work IQ', sub: 'data as the user', size: 16, subSize: 15 });
    const acts = k.box(436, by, bw, 78, { tone: 'orange', label: 'Your actions', sub: 'API or MCP plugin', size: 16, subSize: 15 });
    const tok = k.box(652, by, 192, 78, { tone: 'gray', label: 'Token store', sub: 'OAuth · Entra SSO', size: 16, subSize: 15 });
    [model, wiq].forEach(b => k.arrow(b.cx, 376, b.cx, b.y - 2, { color: '#4b5563', dashed: true }));
    k.arrow(acts.cx, 376, acts.cx, acts.y - 2, { color: T.orange.stroke, dashed: true, label: 'consent on first use', labelSize: 14, labelColor: T.orange.text });
    k.arrow(tok.x - 2, by + 39, acts.right + 2, by + 39, { color: '#4b5563' });
  },
};
