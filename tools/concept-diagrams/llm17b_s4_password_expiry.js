// §4.3 — the password-expiry question: the model alone lacks three things; the app supplies them.
module.exports = {
  name: 'llm17b_s4_password_expiry',
  title: 'Hand the weak spots to code and tools',
  desc: "On 3 December 2026 a user asks how many days are left before a password that expires on 20 December. Today's date: the model guesses; the app puts it in the system prompt. The real expiry: the model trusts the user or invents one; a directory tool returns it. Days left: the model may miscount; code computes 17. The short, friendly reply is left to the model.",
  width: 840,
  height: 470,
  draw(k) {
    k.title('Hand the weak spots to code and tools', 'On 3 December 2026: “My password expires on 20 December — how many days do I have?”', { size: 22 });
    const T = k.TONES;
    const C = [32, 228, 516], W = [184, 258, 292];
    ['Piece', 'Model alone', 'What the app adds'].forEach((h, i) => k.text(C[i] + 8, 100, h, { size: 16, weight: 750, color: k.MUTED }));
    const rows = [
      ['Today’s date', 'guesses, maybe its\ncutoff year', '“Today is 3 December 2026”\nin the system prompt'],
      ['The real expiry', 'trusts the user,\nor invents one', 'a directory tool returns\n20 December 2026'],
      ['Days left', 'may miscount', 'code computes 17'],
      ['A short, friendly reply', 'good at it ✓', 'left to the model'],
    ];
    const Y0 = 120, H = 64, G = 10;
    rows.forEach((r, i) => {
      const y = Y0 + i * (H + G), last = i === 3;
      k.box(C[0], y, W[0], H, { tone: 'gray', label: r[0], size: 16 });
      k.box(C[1], y, W[1], H, { tone: last ? 'green' : 'red', label: r[1], size: 15, weight: 600 });
      k.box(C[2], y, W[2], H, { tone: last ? 'gray' : 'green', label: r[2], size: 15, weight: 600 });
      k.arrow(C[1] + W[1] + 1, y + H / 2, C[2] - 1, y + H / 2, { width: 1.8 });
    });
    k.note(32, 426, 776, 34, 'The app supplies the date, the facts and the arithmetic; the model only writes the reply.', { tone: 'yellow', size: 15 });
  },
};
