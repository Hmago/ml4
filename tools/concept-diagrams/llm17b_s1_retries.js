// §1.4 — retries rescue brief errors, only a fallback rescues an outage.
// One unlucky request: try 1 fails, wait random(0, 0.5 s), try 2 fails, wait random(0, 1 s), try 3 fails,
// fallback provider succeeds. Five days of IT-help traffic: 10,000 questions, 8% transient errors,
// 5% during an outage: 1 try 87.22%; 3 tries 94.97% (1.184 calls); 3 tries + fallback 100.00% (1.236 calls).
module.exports = {
  name: 'llm17b_s1_retries',
  title: 'Retries fix blips; a fallback survives an outage',
  desc: "Top: one unlucky request. Try 1 fails with a 429 error, the app waits a random time up to 0.5 seconds, try 2 fails, it waits up to 1 second, try 3 fails, and a fallback provider answers. Bottom: 10,000 IT-help questions with 8% brief errors and 5% arriving during an outage. One try succeeds 87.22% of the time, three tries 94.97%, and three tries plus a fallback 100%.",
  width: 840,
  height: 500,
  draw(k) {
    k.title('Retries fix blips; a fallback survives an outage',
      'Timeout on every call · at most 3 tries per provider · then switch provider.', { size: 22 });
    const T = k.TONES;

    k.text(32, 104, 'One unlucky request', { size: 17, weight: 750 });
    const steps = [
      { l: 'Try 1', s: '429 error', tone: 'red' },
      { l: 'Wait', s: 'random,\n≤ 0.5 s', tone: 'gray' },
      { l: 'Try 2', s: 'fails', tone: 'red' },
      { l: 'Wait', s: 'random,\n≤ 1 s', tone: 'gray' },
      { l: 'Try 3', s: 'fails', tone: 'red' },
      { l: 'Fallback', s: 'other provider\nanswers ✓', tone: 'green' },
    ];
    const Y = 124, H = 78, GAP = 22;
    const widths = [104, 104, 104, 104, 104, 156];
    let x = 32;
    steps.forEach((s, i) => {
      k.box(x, Y, widths[i], H, { tone: s.tone, label: s.l, sub: s.s, size: 16, subSize: 15 });
      if (i < steps.length - 1) k.arrow(x + widths[i] + 2, Y + H / 2, x + widths[i] + GAP - 2, Y + H / 2, { width: 2 });
      x += widths[i] + GAP;
    });

    k.text(32, 248, 'Five days of IT-help: 10,000 questions, 8% brief errors, 5% during an outage', { size: 17, weight: 750 });
    const rows = [
      { l: 'One try', v: 87.22, c: '1.000 calls', tone: 'red' },
      { l: 'Three tries + backoff', v: 94.97, c: '1.184 calls', tone: 'orange' },
      { l: 'Three tries, then fallback', v: 100, c: '1.236 calls', tone: 'green' },
    ];
    const LX = 250, BX1 = 640, RY = 272, RH = 34, RG = 14;
    rows.forEach((r, i) => {
      const y = RY + i * (RH + RG);
      k.text(LX - 12, y + RH / 2, r.l, { size: 16, anchor: 'end', weight: 600 });
      const w = ((BX1 - LX) * r.v) / 100;
      k.rect(LX, y, w, RH, { fill: T[r.tone].stroke, opacity: 0.85, r: 5 });
      k.text(LX + w - 10, y + RH / 2, (r.v === 100 ? '100.00' : r.v.toFixed(2)) + '%', { size: 16, weight: 700, anchor: 'end', color: '#ffffff' });
      k.text(BX1 + 16, y + RH / 2, r.c + ' per question', { size: 15, color: k.MUTED });
    });

    k.note(32, 420, 776, 64,
      'Retry only 429s, 5xx errors and timeouts. Random waits (jitter) stop every client retrying at once.\nAn outage fails every try, so retries alone stall near 95%: only the fallback reaches 100%.',
      { tone: 'yellow', size: 15 });
  },
};
