// Ch 18b §2.2 — pass@k (any of k tries right) climbs towards 100% while pass^k (all k tries
// right) falls, for one IT-help question answered right on 90% of tries. Note: two agents with
// the same pass^1 of 0.80 differ almost fivefold at k = 8.
const DATA = [
  { k: 1, at: 90, hat: 90, atL: '90%', hatL: '90%' },
  { k: 2, at: 99, hat: 81, atL: '99%', hatL: '81%' },
  { k: 4, at: 99.99, hat: 65.6, atL: '99.99%', hatL: '65.6%' },
  { k: 8, at: 100, hat: 43.0, atL: '≈ 100%', hatL: '43.0%' },
];

module.exports = {
  name: 'ag18b_s2_pass_k',
  title: 'pass@k climbs while pass^k falls',
  desc: "Grouped bars for one question answered right on 90% of tries, asked by k employees in turn. pass@k, at least one try right, measures capability: 90%, 99%, 99.99% and about 100% at k = 1, 2, 4 and 8. pass^k, every try right, measures reliability: 90%, 81%, 65.6% and 43.0%. Side note: agent A, right 80% of the time on every task, has pass^8 of about 0.17; agent B, which always solves 80 of 100 tasks and never the rest, has 0.80. Same pass^1; ship B and route its 20 weak tasks to a person.",
  width: 860,
  height: 500,
  draw(k) {
    const T = k.TONES;
    k.title('pass@k climbs while pass^k falls',
      'One question answered right on 90% of tries, asked by k employees in turn.', { size: 22, subSize: 15 });

    const AX = 76, TOP = 124, BOT = 384, H = BOT - TOP;
    [0, 25, 50, 75, 100].forEach(v => {
      const y = BOT - (v / 100) * H;
      k.line(AX, y, 556, y, { color: v ? '#e5e7eb' : '#9ca3af', width: v ? 1 : 1.5 });
      k.text(AX - 10, y, v + '%', { size: 15, anchor: 'end', color: k.MUTED });
    });

    const BW = 42;
    DATA.forEach((d, i) => {
      const cx = 160 + i * 120;
      const hA = (d.at / 100) * H, hH = (d.hat / 100) * H;
      k.rect(cx - BW - 3, BOT - hA, BW, hA, { fill: T.blue.stroke, opacity: 0.85, r: 4 });
      k.rect(cx + 3, BOT - hH, BW, hH, { fill: T.red.stroke, opacity: 0.85, r: 4 });
      k.text(cx - BW / 2 - 3, BOT - hA - 13, d.atL, { size: 15, weight: 700, anchor: 'middle', color: T.blue.text });
      k.text(cx + BW / 2 + 3, BOT - hH - 13, d.hatL, { size: 15, weight: 700, anchor: 'middle', color: T.red.text });
      k.text(cx, BOT + 22, 'k = ' + d.k, { size: 16, weight: 650, anchor: 'middle' });
    });

    k.legend(AX, 444, [
      { tone: 'blue', label: 'pass@k: at least one try right (capability)' },
      { tone: 'red', label: 'pass^k: every try right (reliability)' },
    ], { size: 15 });

    k.note(590, 112, 246, 274,
      'Agent A: right 80% of\nthe time on every task\n→ pass^8 ≈ 0.17\n\nAgent B: always solves\n80 of 100 tasks, never\nthe other 20 → pass^8 = 0.80\n\nShip B; route its 20\nweak tasks to a person.',
      { title: 'Same pass^1 of 0.80', size: 15 });
  },
};
