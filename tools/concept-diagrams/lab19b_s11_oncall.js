// Ch 19b §11.2 — HLD of the on-call triage agent: alerts are grouped, plain code posts a
// first note, a bounded agent loop investigates with read-only tools, the note lists the
// top-3 hypotheses, a proposed write is held behind an approval card, and resume runs it
// once. Worked example: alert alrt-88, vpn-gateway auth failures after deploy 3.2.0.
module.exports = {
  name: 'lab19b_s11_oncall',
  title: 'On-call triage agent: it reads freely and writes only after a person approves',
  desc: 'High-level design of an on-call triage agent, with alert alrt-88 (vpn-gateway auth failures after deploy 3.2.0) as the worked example. Top row, left to right: 1, alert and group: an alert for the same service within 10 minutes joins the open run instead of starting another. 2, collect_context in plain code: recent deploys, the error-rate summary and matching runbooks; it posts a first note at once, even if the model is down. 3, a bounded agent loop with read-only tools only (query_logs, get_metrics, recent_deploys, search_runbooks), capped at 20 steps, 5 minutes and USD 2, with loop detection. Middle row, right to left: 4, the note: the top 3 hypotheses, each with a confidence and evidence, posted to the incident channel. 5, propose: the agent asks for draft_rollback_pr to version 3.1.4; the policy holds the write and the run is saved as a checkpoint. 6, an approval card for the on-call engineer: the exact action, the evidence, the blast radius, how to undo it, and an expiry of 30 minutes. Bottom row, left to right: 7, resume: the same run id; approve clicked twice still runs once; reject sends the reason back to the agent. 8, execute: one write with the idempotency key run plus call id and a short-lived, scoped token. 9, post the result and the next checks in the channel. A footer strip shows the run store: the run record is the checkpoint (history, held calls, spend), plus an audit log of every tool call and approval, and traces. There is no shell tool and no tool that changes production directly.',
  width: 860,
  height: 700,
  draw(k) {
    k.title('On-call triage agent: it reads freely, writes only after a person approves',
      'Worked example: alert alrt-88, vpn-gateway auth failures after deploy 3.2.0', { size: 21 });
    k.legend(32, 98, [
      { tone: 'orange', label: 'model step' },
      { tone: 'gray', label: 'code step' },
      { tone: 'yellow', label: 'a person decides' },
      { tone: 'green', label: 'the only writes' },
      { tone: 'teal', label: 'state' },
    ], { size: 15 });

    const X = [24, 275, 526], W = [225, 225, 310];
    const Y1 = 128, H1 = 156, Y2 = 330, H2 = 116, Y3 = 492, H3 = 100;
    const o = { size: 17, subSize: 15, subColor: k.INK };

    // Row 1, left to right.
    k.box(X[0], Y1, W[0], H1, { tone: 'blue', label: '① Alert + group', sub: 'same service within\n10 min joins the\nopen run', ...o });
    k.box(X[1], Y1, W[1], H1, { tone: 'gray', label: '② collect_context', sub: 'plain code, no model\ndeploys · error rate\nrunbooks → first note', ...o });
    k.box(X[2], Y1, W[2], H1, { tone: 'orange' });
    k.text(X[2] + W[2] / 2, Y1 + 22, '③ Agent loop, read-only tools', { size: 17, weight: 650, anchor: 'middle', color: k.TONES.orange.text });
    const chipW = 140, cx = X[2] + (W[2] - 2 * chipW - 10) / 2;
    [['query_logs', 'get_metrics'], ['recent_deploys', 'search_runbooks']].forEach((row, r) =>
      row.forEach((name, c) => k.chip(cx + c * (chipW + 10), Y1 + 44 + r * 40, name, { tone: 'white', size: 14, w: chipW, h: 32, r: 6, mono: true })));
    k.text(X[2] + W[2] / 2, Y1 + 134, '≤ 20 steps · ≤ 5 min · ≤ USD 2 · loop check', { size: 14, anchor: 'middle', color: k.INK });
    k.arrow(X[0] + W[0], Y1 + H1 / 2, X[1], Y1 + H1 / 2);
    k.arrow(X[1] + W[1], Y1 + H1 / 2, X[2], Y1 + H1 / 2);

    // Row 2, right to left.
    k.box(X[2], Y2, W[2], H2, { tone: 'orange', label: '④ Note: top 3 hypotheses', sub: 'cause · confidence · evidence links\nposted to the incident channel', ...o });
    k.box(X[1], Y2, W[1], H2, { tone: 'gray', label: '⑤ Propose (held)', sub: 'draft_rollback_pr → 3.1.4\npolicy holds the write\ncheckpoint saved', ...o });
    k.box(X[0], Y2, W[0], H2, { tone: 'yellow', label: '⑥ Approval card', sub: 'exact action + evidence\nblast radius · undo\nexpires in 30 min', ...o });
    k.arrow(X[2] + W[2] / 2, Y1 + H1, X[2] + W[2] / 2, Y2);
    k.arrow(X[2], Y2 + H2 / 2, X[1] + W[1], Y2 + H2 / 2);
    k.arrow(X[1], Y2 + H2 / 2, X[0] + W[0], Y2 + H2 / 2);

    // Row 3, left to right.
    k.box(X[0], Y3, W[0], H3, { tone: 'gray', label: '⑦ Resume', sub: 'same run id · runs once\nreject → reason to agent', ...o });
    k.box(X[1], Y3, W[1], H3, { tone: 'green', label: '⑧ Execute one write', sub: 'key = run id + call id\nscoped, short-lived token', ...o });
    k.box(X[2], Y3, W[2], H3, { tone: 'blue', label: '⑨ Post the result', sub: 'draft PR link + what to watch\nin the incident channel', ...o });
    k.arrow(X[0] + W[0] / 2, Y2 + H2, X[0] + W[0] / 2, Y3, { color: k.TONES.green.stroke, label: 'Approve' });
    k.arrow(X[0] + W[0], Y3 + H3 / 2, X[1], Y3 + H3 / 2);
    k.arrow(X[1] + W[1], Y3 + H3 / 2, X[2], Y3 + H3 / 2);

    k.box(24, 626, 812, 56, { tone: 'teal', label: 'Run store: the run record is the checkpoint (history, held calls, spend)',
      sub: 'audit log of every tool call and approval · traces · no shell tool, no direct production change', size: 16, subSize: 14, subColor: k.INK });
  },
};
