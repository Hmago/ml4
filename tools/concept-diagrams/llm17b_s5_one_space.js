// §5.1 — questions and documents must share one embedding model's space.
module.exports = {
  name: 'llm17b_s5_one_space',
  title: 'One embedding model for questions and documents',
  desc: "Two maps of the same three help articles. Left, questions and articles embedded with the same model: the question lands next to \"Fix VPN error 809\", the right article. Right, the question embedded with a newer model while the articles still use the old one: it lands near \"Reset your password\", the wrong article, and nothing raises an error.",
  width: 840,
  height: 470,
  draw(k) {
    k.title('One embedding model for questions and documents', 'Each model draws its own map. A question and its articles must be on the same one.', { size: 22 });
    const T = k.TONES;
    const panel = (x, title, tone, q, verdict, vTone) => {
      k.rect(x, 96, 380, 288, { fill: '#ffffff', stroke: T[tone].stroke, sw: 2, r: 14 });
      k.text(x + 190, 120, title, { size: 16, weight: 750, anchor: 'middle', color: T[tone].text });
      const docs = [
        { l: 'Fix VPN error 809', x: 60, y: 104 },
        { l: 'VPN on hotel Wi-Fi', x: 120, y: 172 },
        { l: 'Reset your password', x: 170, y: 238 },
      ];
      docs.forEach(d => {
        k.circle(x + d.x, 96 + d.y, 9, { fill: T.violet.stroke, stroke: T.violet.stroke });
        k.text(x + d.x + 16, 96 + d.y, d.l, { size: 15 });
      });
      const qx = x + q.x, qy = 96 + q.y;
      const nd = docs[q.near];
      k.line(qx, qy, x + nd.x, 96 + nd.y, { color: T.orange.stroke, width: 2, dashed: true });
      k.raw(`<path d="M${qx},${qy - 11} L${qx + 11},${qy} L${qx},${qy + 11} L${qx - 11},${qy} Z" fill="${T.orange.stroke}"/>`);
      k.text(qx + (q.lx ?? 0), qy + (q.ly ?? 26), 'question', { size: 15, weight: 700, color: T.orange.text, anchor: q.anchor || 'middle' });
      k.text(x + 190, 96 + 288 - 22, verdict, { size: 15, weight: 700, anchor: 'middle', color: T[vTone].text });
    };
    panel(32, 'Same model A for both', 'green', { x: 44, y: 150, ly: 0, lx: 18, anchor: 'start', near: 0 }, '✓ nearest article: the right one', 'green');
    panel(428, 'Question: model B · articles: model A', 'red', { x: 330, y: 200, ly: -24, lx: 0, near: 2 }, '✗ nearest article: wrong, and no error', 'red');
    k.note(32, 400, 776, 56, 'Store the model name and version with every vector.\nA new embedding model means re-embedding every chunk, or two indexes while you migrate.', { tone: 'yellow', size: 15 });
  },
};
