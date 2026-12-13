// Ch 18b §1.2 — the lethal trifecta (Willison) and Meta's Rule of Two: a session holding
// untrusted input, private data and a way out (or the power to change state) lets injected text
// steal data or act. Fix: remove one leg. IT-help agent and an email agent as examples.
module.exports = {
  name: 'ag18b_s1_trifecta',
  title: 'The lethal trifecta: never all three legs in one session',
  desc: "Three legs: A, untrusted input such as ticket comments and tool results; B, private data such as tickets and the reset system; C, a way out such as links in the chat, URL fetches or changing state. All three in one session let injected text steal data or act; the Rule of Two allows at most two. Two fixes remove the way out. The IT-help agent takes the reset target from the login, sends the link to her phone, and has hd-ravi approve every reset. An email agent only writes drafts, and a person presses Send. Note: two legs is lower risk, not safe.",
  width: 860,
  height: 590,
  draw(k) {
    const T = k.TONES;
    k.title('The lethal trifecta: never all three in one session',
      'Rule of Two: a session may hold at most two legs. With all three, remove one or a person approves.', { size: 22, subSize: 15 });

    const LY = 100, LH = 96, LW = 252;
    const legs = [
      { x: 24, tone: 'red', label: 'A · Untrusted input', sub: 'ticket comments, web\npages, tool results' },
      { x: 304, tone: 'violet', label: 'B · Private data', sub: 'tickets, employee records,\nthe reset system' },
      { x: 584, tone: 'orange', label: 'C · A way out', sub: 'links in the chat, URL\nfetches, changing state' },
    ];
    const geo = legs.map(l => k.box(l.x, LY, LW, LH, { tone: l.tone, label: l.label, sub: l.sub, size: 18, subSize: 15, subColor: k.INK }));

    const mid = k.box(200, 256, 460, 70, { tone: 'red', label: 'All three in one session', sub: 'injected text can steal data, or act', size: 18, subSize: 15, subColor: k.INK, sw: 3 });
    [300, 430, 560].forEach((tx, i) => k.arrow(geo[i].cx, LY + LH + 2, tx, mid.y - 2, { color: T[legs[i].tone].stroke }));

    const FY = 382, FH = 124, FW = 400;
    const f1 = k.box(24, FY, FW, FH, { tone: 'green', label: 'IT-help agent: close the way out',
      sub: 'the reset target comes from the login\nthe link goes to her phone, not the chat\nhd-ravi approves every reset (§3.1)', size: 17, subSize: 15, subColor: k.INK });
    const f2 = k.box(436, FY, FW, FH, { tone: 'green', label: 'Email agent: drafts only',
      sub: 'it reads mail, sees the inbox and can\nsend: all three. Now it writes drafts,\nand a person presses Send.', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(340, mid.bottom + 2, f1.cx + 40, f1.y - 2, { color: T.green.stroke });
    k.arrow(520, mid.bottom + 2, f2.cx - 40, f2.y - 2, { color: T.green.stroke });
    k.text(430, 356, 'remove a leg', { size: 15, weight: 700, anchor: 'middle', color: T.green.text });

    k.note(24, 524, 812, 48, 'Two legs is lower risk, not safe: untrusted input plus the power to act can do harm without private data.', { tone: 'yellow', size: 15 });
  },
};
