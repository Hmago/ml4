// Ch 19 §3.4 — Microsoft Agent Framework approval mode as a round trip between two lanes: your app and
// the framework. A tool with approval_mode="always_require" makes run() return a user-input request
// instead of an answer; the app's approval response must match the pending request on the same session.
module.exports = {
  name: 'fw19_s3_maf_approval',
  title: 'Microsoft Agent Framework: an approval is a round trip',
  desc: "Two lanes, your app and Agent Framework. The app runs the agent on Asha's session. The model calls start_password_reset, and approval_mode always_require makes the framework hold it and return a request, not an answer. The app asks hd-ravi and sends his approval on the same session. The framework matches it to the pending request, the reset runs and the answer returns. Note: a forged or replayed yes matches nothing, so it is ignored.",
  width: 860,
  height: 484,
  draw(k) {
    k.title('Microsoft Agent Framework: an approval is a round trip',
      'The run returns a request, not an answer. Your reply must match it.', { size: 22 });

    k.group(14, 100, 832, 112, { tone: 'blue', label: 'Your app', labelSize: 15 });
    k.group(14, 268, 832, 112, { tone: 'orange', label: 'Agent Framework', labelSize: 15 });

    const W = 184, AY = 120, FY = 288, H = 76;
    const col = i => 30 + i * 204;
    const s1 = k.box(col(0), AY, W, H, { tone: 'blue', label: '① Run the agent', sub: 'on Asha\u2019s session', size: 16, subSize: 15, subColor: k.INK });
    const s2 = k.box(col(1), FY, W, H, { tone: 'orange', label: '② Hold the call', sub: 'approval_mode=\n"always_require"', size: 16, subSize: 15, subMono: true, subColor: k.INK });
    const s3 = k.box(col(2), AY, W, H, { tone: 'yellow', label: '③ Ask hd-ravi', sub: 'approval card:\nApprove or Reject', size: 16, subSize: 15, subColor: k.INK });
    const s4 = k.box(col(3), FY, W, H, { tone: 'green', label: '④ Match, then run', sub: 'pending request? yes\n→ reset emp-1042', size: 16, subSize: 15, subColor: k.INK });
    const s5 = k.box(col(3), AY, W, H, { tone: 'green', label: '⑤ Answer', sub: 'the final reply', size: 16, subSize: 15, subColor: k.INK });

    k.arrow(s1.cx, s1.bottom + 2, s2.cx - 30, s2.y - 2, { width: 2.2, label: 'run()', labelSize: 15 });
    k.arrow(s2.cx + 30, s2.y - 2, s3.cx - 20, s3.bottom + 2, { width: 2.2, label: 'a request, not an answer', labelSize: 15, labelColor: k.TONES.orange.text });
    k.arrow(s3.cx + 20, s3.bottom + 2, s4.cx - 30, s4.y - 2, { width: 2.2, label: 'approval, same session', labelSize: 15, labelColor: k.TONES.green.text, color: k.TONES.green.stroke });
    k.arrow(s4.cx + 40, s4.y - 2, s5.cx + 40, s5.bottom + 2, { width: 2.2, label: 'answer', labelSize: 15 });

    k.note(14, 400, 832, 60, 'A forged or replayed \u201cyes\u201d matches no pending request in this session, so it is ignored.\nCheck every response until nothing is pending.', { tone: 'red', size: 15 });
  },
};
