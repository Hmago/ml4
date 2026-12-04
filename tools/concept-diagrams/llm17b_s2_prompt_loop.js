// Ch 17b §2.4 — treat a prompt change like a code change: test → change → re-run →
// compare per slice → ship (canary) or roll back. IT-help example: v7 scores 53/60 on a
// 60-case golden set (VPN 12 · password 15 · other 33); v8 adds "ask which VPN client"
// and also scores 53/60, but VPN goes 8 → 11 and password 15 → 12, so it is rolled back.
module.exports = {
  name: 'llm17b_s2_prompt_loop',
  title: 'Change a prompt like code: test, change, re-run, compare, then ship or roll back',
  desc: 'A loop of four boxes in a row, then two outcomes. 1, Test: run the golden set on the live prompt v7, baseline 53 of 60 pass. 2, Change: make one edit to get v8, asking which VPN client the user has. 3, Re-run: the same 60 cases on the same model version; v8 also passes 53 of 60. 4, Compare per slice: VPN cases gain 3, password cases lose 3. If any slice drops, roll back: keep v7 live, fix the edit and try again (an arrow returns to Change). If no slice drops, ship: a canary on 5% of traffic, then 100%, while watching live metrics; an arrow labelled next change returns to Test. Bottom left, the golden set: 60 real questions tagged by slice (VPN 12, password 15, other 33), plus every production failure. Footer: log the prompt version, its hash and the model version with every call, so "what changed?" is one query.',
  width: 850,
  height: 486,
  draw(k) {
    k.title('Change a prompt like code', 'Same golden set, one edit at a time, compare every slice. IT-help example: v7 → v8.', { size: 22 });

    const Y = 134, H = 96, W = 180, X = [24, 226, 428, 630];
    const steps = [
      { tone: 'blue', label: '1 · Test', sub: 'golden set on v7:\nbaseline 53/60' },
      { tone: 'orange', label: '2 · Change', sub: 'one edit → v8:\nask the VPN client' },
      { tone: 'orange', label: '3 · Re-run', sub: 'same 60 cases,\nsame model: 53/60' },
      { tone: 'violet', label: '4 · Compare', sub: 'per slice: VPN +3,\npassword −3' },
    ];
    steps.forEach((s, i) => {
      k.box(X[i], Y, W, H, { tone: s.tone, label: s.label, sub: s.sub, size: 18, subSize: 16, subColor: k.INK });
      if (i < steps.length - 1) k.arrow(X[i] + W + 2, Y + H / 2, X[i + 1] - 2, Y + H / 2, { width: 2.4 });
    });

    // Outcomes under Re-run (roll back) and Compare (ship).
    const OY = 300, OH = 88;
    const back = k.box(X[2], OY, W, OH, { tone: 'red', label: 'Roll back', sub: 'keep v7 live;\nfix the edit, retry', size: 18, subSize: 16, subColor: k.INK });
    const ship = k.box(X[3], OY, W, OH, { tone: 'green', label: 'Ship', sub: 'canary 5% → 100%,\nwatch live metrics', size: 18, subSize: 16, subColor: k.INK });
    k.arrow(X[3] + 30, Y + H + 2, X[2] + W - 30, OY - 2, { color: k.TONES.red.stroke, width: 2.4, label: 'a slice drops', labelSize: 15, labelDx: -6 });
    k.arrow(X[3] + W / 2 + 24, Y + H + 2, X[3] + W / 2 + 24, OY - 2, { color: k.TONES.green.stroke, width: 2.4, label: 'no slice drops', labelSize: 15 });

    // Roll back → back to Change.
    k.arrow(back.x - 2, OY + OH / 2, X[1] + W - 34, Y + H + 2, { color: k.TONES.red.stroke, width: 2.2 });

    // Ship → next change: a rectangular return path over the top row back to Test.
    const RX = 832, RY = 112, c = '#4b5563';
    k.line(ship.right + 2, OY + OH / 2, RX, OY + OH / 2, { color: c, width: 2.2 });
    k.line(RX, OY + OH / 2, RX, RY, { color: c, width: 2.2 });
    k.line(RX, RY, X[0] + W / 2, RY, { color: c, width: 2.2 });
    k.arrow(X[0] + W / 2, RY, X[0] + W / 2, Y - 2, { color: c, width: 2.2 });
    k.rect((X[0] + RX) / 2 - 52, RY - 11, 104, 22, { fill: '#ffffff', r: 4 });
    k.text((X[0] + RX) / 2, RY, 'next change', { size: 15, weight: 650, anchor: 'middle', color: c });

    // Golden set (storage) and the logging rule.
    k.box(X[0], OY, 352, OH, { tone: 'teal', label: 'Golden set (60 real questions)', sub: 'by slice: VPN 12 · password 15 · other 33\n+ every production failure', size: 17, subSize: 16, subColor: k.INK });
    k.note(X[0], 414, 786, 50,
      'Log with every call: prompt version + hash + model version → “what changed?” is one query.',
      { tone: 'yellow', size: 16 });
  },
};
