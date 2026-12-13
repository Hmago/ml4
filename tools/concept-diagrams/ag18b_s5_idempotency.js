// Ch 18b §5.2 — why retries need an idempotency key: one payment of 40 with the key
// task-81:step-7:charge over three attempts. Attempt 2 charges but its reply is lost; without a
// key, attempt 3 charges again; with the key, the server replays the first receipt, rcpt-1.
module.exports = {
  name: 'ag18b_s5_idempotency',
  title: 'A lost reply makes a blind retry dangerous',
  desc: "One payment of 40 with the key task-81:step-7:charge, sent with every attempt. Attempt 1 times out before charging. Attempt 2 charges 40, but the reply is lost, so the agent sees a failure although money moved. Attempt 3 retries. Without a key, attempt 3 charges 40 again and the customer pays twice. With the key, attempt 2's result is saved as rcpt-1, and attempt 3 gets rcpt-1 replayed and charges nothing. Note: build the key once from the task and step, outside the retry loop; a fresh random key per attempt protects nothing.",
  width: 860,
  height: 506,
  draw(k) {
    const T = k.TONES;
    k.title('A lost reply makes a blind retry dangerous',
      'One payment of 40. Key task-81:step-7:charge, built once and sent with every attempt.', { size: 22, subSize: 15 });

    const C = [164, 396, 628], W = 212;
    const heads = [
      ['Attempt 1', 'times out before\ncharging'],
      ['Attempt 2', 'charges 40, but\nthe reply is lost'],
      ['Attempt 3', 'the agent retries\nthe same call'],
    ];
    heads.forEach(([l, s], i) => {
      k.box(C[i], 100, W, 78, { tone: 'blue', label: l, sub: s, size: 17, subSize: 15, subColor: k.INK });
      if (i < 2) k.arrow(C[i] + W, 139, C[i + 1], 139, { color: '#4b5563' });
    });

    const rows = [
      { y: 194, h: 40, label: 'The agent sees', tone: 'white', cells: ['a timeout', 'a failure; money moved', 'a result'] },
      { y: 250, h: 66, label: 'Without a key', tone: 'red', cells: ['nothing charged', 'charged 40', 'charged 40 again:\npaid twice ✗'] },
      { y: 332, h: 66, label: 'With the key', tone: 'green', cells: ['nothing charged', 'charged 40, saved\nunder the key: rcpt-1', 'replays rcpt-1,\ncharges nothing ✓'] },
    ];
    rows.forEach(r => {
      k.text(24, r.y + r.h / 2, r.label, { size: 16, weight: 750, color: r.tone === 'white' ? k.MUTED : T[r.tone].text });
      r.cells.forEach((c, i) => {
        const strong = i === 2 && r.tone !== 'white';
        k.box(C[i], r.y, W, r.h, { tone: r.tone, label: c, size: 15, weight: strong ? 750 : 500, color: k.INK, sw: strong ? 2.5 : 1.5 });
      });
    });

    k.note(24, 418, 812, 66, 'Build the key once from the task and step, outside the retry loop, and save it with the checkpoint.\nA fresh random key per attempt protects nothing: every retry looks new.', { tone: 'yellow', size: 15 });
  },
};
