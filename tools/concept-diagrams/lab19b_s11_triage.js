// Ch 19b §11.1 — HLD of the bug-triage automation: an event starts it, an idempotency
// gate drops repeats, code gathers context, ONE model step classifies, code validates,
// and only three safe outputs can happen. Failures retry with backoff, then go to a DLQ.
// Worked example: issue #731 "VPN drops every 10 minutes since client 3.2".
module.exports = {
  name: 'lab19b_s11_triage',
  title: 'Bug triage automation: code gathers, one model step classifies, code decides',
  desc: 'High-level design of an automation that triages every new bug, with issue #731 "VPN drops every 10 minutes since client 3.2" as the worked example. Top row, left to right: 1, trigger: an issue-opened webhook, a nightly sweep for missed or failed issues, or a /triage command. 2, idempotency gate, in code: the key is 731:triage-v1; if the run store has seen it, stop, so a re-delivered event does nothing. 3, gather context, in code: the issue text fenced as data, recent logs, the 5 most similar issues, and the allowed labels and owners. Middle row, right to left: 4, one model step: classify and suggest an owner as strict JSON, on gpt-6-luna with about 4,500 input tokens. 5, validate, in code: the label must be allowed, the owner known, a duplicate must come from the similar list, and confidence must be at least 0.7, otherwise the issue gets needs-triage. 6, safe outputs only: add labels, add a comment, link a duplicate, nothing else. Bottom row: 7, the run store marks the key done (the claim is atomic and has a 15-minute lease); people handle the needs-triage queue and anything risky such as closing a bug or emailing a customer; and if any step keeps failing, the run retries after 2 and 10 seconds, then parks the event in a dead-letter queue and alerts the owner. A footer lists the limits (60 runs an hour, a daily spending cap, a kill switch) and what to measure (labels humans change, time to first response, cost per bug).',
  width: 860,
  height: 660,
  draw(k) {
    k.title('Bug triage automation: code gathers, one model step classifies, code decides',
      'Worked example: issue #731 “VPN drops every 10 minutes since client 3.2”', { size: 21 });
    k.legend(32, 98, [
      { tone: 'orange', label: 'model step' },
      { tone: 'gray', label: 'code step' },
      { tone: 'green', label: 'the only writes' },
      { tone: 'yellow', label: 'people' },
      { tone: 'teal', label: 'state' },
      { tone: 'red', label: 'failure path' },
    ], { size: 15 });

    const W = 250, G = 30, X = [32, 32 + W + G, 32 + 2 * (W + G)];
    const Y1 = 128, H1 = 112, Y2 = 290, H2 = 128, Y3 = 470, H3 = 100;
    const o = { size: 17, subSize: 15, subColor: k.INK };

    // Row 1, left to right.
    k.box(X[0], Y1, W, H1, { tone: 'blue', label: '① Trigger', sub: 'issue opened (webhook)\nnightly sweep\n/triage command', ...o });
    k.box(X[1], Y1, W, H1, { tone: 'gray', label: '② Idempotency gate', sub: 'key = 731:triage-v1\nseen before? stop', ...o });
    k.box(X[2], Y1, W, H1, { tone: 'gray', label: '③ Gather context (code)', sub: 'issue text, fenced as data\nlogs · 5 similar issues\nallowed labels + owners', ...o });
    k.arrow(X[0] + W, Y1 + H1 / 2, X[1], Y1 + H1 / 2);
    k.arrow(X[1] + W, Y1 + H1 / 2, X[2], Y1 + H1 / 2);

    // Row 2, right to left.
    k.box(X[2], Y2, W, H2, { tone: 'orange', label: '④ One model step', sub: 'classify + suggest owner\nstrict JSON schema\ngpt-6-luna · ≈4,500 tokens in', ...o });
    k.box(X[1], Y2, W, H2, { tone: 'gray', label: '⑤ Validate (code)', sub: 'allowed label? known owner?\nduplicate from the list?\nconfidence ≥ 0.7?', ...o });
    k.box(X[0], Y2, W, H2, { tone: 'green', label: '⑥ Safe outputs only', sub: 'add labels · add comment\nlink a duplicate\nnothing else', ...o });
    k.arrow(X[2] + W / 2, Y1 + H1, X[2] + W / 2, Y2);
    k.arrow(X[2], Y2 + H2 / 2, X[1] + W, Y2 + H2 / 2);
    k.arrow(X[1], Y2 + H2 / 2, X[0] + W, Y2 + H2 / 2);

    // Row 3: state, people, failures.
    k.box(X[0], Y3, W, H3, { tone: 'teal', label: '⑦ Run store', sub: '731:triage-v1 → done\natomic claim · 15-min lease', ...o });
    k.box(X[1], Y3, W, H3, { tone: 'yellow', label: 'People', sub: 'the needs-triage queue\nclose a bug · email a customer', ...o });
    k.box(X[2], Y3, W, H3, { tone: 'red', label: 'Retry → DLQ + alert', sub: 'wait 2 s, then 10 s\nthen park it and page the owner', ...o });
    k.arrow(X[0] + W / 2, Y2 + H2, X[0] + W / 2, Y3, { color: k.TONES.teal.stroke, label: 'mark done' });
    k.arrow(X[1] + W / 2, Y2 + H2, X[1] + W / 2, Y3, { color: k.TONES.yellow.stroke, label: 'invalid or unsure → needs-triage' });
    k.arrow(X[2] + W / 2, Y2 + H2, X[2] + W / 2, Y3, { color: k.TONES.red.stroke, dashed: true, label: 'any step throws' });

    k.note(32, 592, 810, 52,
      'Limits: 60 runs an hour · a daily USD cap · a kill-switch flag checked before every run.\nMeasure: % of labels humans change · time to first response · cost per bug.',
      { tone: 'gray', size: 15 });
  },
};
