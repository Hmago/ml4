// Ch 18b §6.2 — alert in both directions: the IT-help agent's hand-off rate sits near 6% until
// a deploy, then drops to 0% (a gate or the hand-off tool is probably off). A dashed line shows
// the other alarm: a spike (the agent degraded).
module.exports = {
  name: 'ag18b_s6_two_way_alert',
  title: 'Alert in both directions',
  desc: "Line chart of the hand-off rate, how often a person rescues the agent, over 14 days. It stays near 6%, inside a normal band, until a deploy; then it drops to 0% and stays there: an alarm, because a gate or the hand-off tool is probably off, so check safety events and traces. A dashed line shows the other alarm, a spike, meaning the agent degraded. Note: a real improvement shows up gradually, with outcome checks still passing.",
  width: 860,
  height: 470,
  draw(k) {
    const T = k.TONES;
    k.title('Alert in both directions',
      'Hand-off rate: how often a person rescues the agent. Normal is about 6%.', { size: 22, subSize: 15 });

    const X0 = 84, X1 = 572, TOP = 112, BOT = 362, MAX = 16;
    const yOf = v => BOT - (v / MAX) * (BOT - TOP);
    const xOf = d => X0 + ((d - 1) * (X1 - X0)) / 13;

    k.rect(X0, yOf(8), X1 - X0, yOf(4) - yOf(8), { fill: T.green.fill, opacity: 0.9, r: 0 });
    k.text(X0 + 8, yOf(8) + 12, 'normal range', { size: 15, color: T.green.text, weight: 650 });
    [0, 4, 8, 12, 16].forEach(v => {
      k.line(X0, yOf(v), X1, yOf(v), { color: v ? '#e5e7eb' : '#9ca3af', width: v ? 1 : 1.5 });
      k.text(X0 - 10, yOf(v), v + '%', { size: 15, anchor: 'end', color: k.MUTED });
    });
    [1, 7, 14].forEach(d => k.text(xOf(d), BOT + 20, 'day ' + d, { size: 15, anchor: 'middle', color: k.MUTED }));

    const before = [6.2, 5.8, 6.5, 6.0, 5.6, 6.3, 6.1, 5.9, 6.0];
    for (let d = 1; d < before.length; d++) k.line(xOf(d), yOf(before[d - 1]), xOf(d + 1), yOf(before[d]), { color: T.blue.stroke, width: 3 });

    const dx = (xOf(9) + xOf(10)) / 2;
    k.line(dx, TOP - 4, dx, BOT, { color: k.MUTED, width: 2, dashed: true });
    k.text(dx, TOP - 14, 'deploy', { size: 15, anchor: 'middle', weight: 700, color: k.MUTED });

    k.line(xOf(9), yOf(6.0), xOf(10), yOf(0), { color: T.red.stroke, width: 3 });
    k.line(xOf(10), yOf(0), xOf(14), yOf(0), { color: T.red.stroke, width: 4 });
    const spike = [6.0, 9.5, 12, 13.5, 14.5, 15];
    for (let i = 1; i < spike.length; i++) k.line(xOf(8 + i), yOf(spike[i - 1]), xOf(9 + i), yOf(spike[i]), { color: T.orange.stroke, width: 2.5, dashed: true });
    k.text(xOf(12), yOf(0) - 14, '0%', { size: 15, weight: 750, anchor: 'middle', color: T.red.text });

    k.note(604, 104, 232, 120, 'a gate or the hand-off\ntool is probably off.\nCheck safety events\nand a sample of traces.', { tone: 'red', title: 'Drops to 0%: alarm', size: 15 });
    k.note(604, 240, 232, 102, 'the agent degraded.\nCheck tool errors and\nrecent changes.', { tone: 'orange', title: 'Spikes: alarm', size: 15 });

    k.note(24, 404, 812, 48, 'A real improvement shows up gradually, with outcome checks still passing. A sudden jump either way needs a look.', { tone: 'yellow', size: 15 });
  },
};
