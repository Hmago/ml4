// Ch 19c §9.1 Who orchestrates what: four layers (entry, turn, agents, process), one owner each,
// with governance (Agent 365, Entra, Purview, Defender) beside all of them but never picking a step.
module.exports = {
  name: 'ms19c_s9_layers',
  title: 'Who orchestrates what? Four layers, one owner each',
  desc: "Four layers, one owner each. Entry decides which agent gets the request. Turn picks the knowledge, tools and agents. Agents split the work between child, connected and worker agents. Process runs fixed steps and approvals. Beside them, governance decides who may run what, never what runs next.",
  width: 840,
  height: 480,
  draw(k) {
    const T = k.TONES;
    k.title('Who orchestrates what? Four layers, one owner each', null, { size: 22 });

    const layers = [
      { n: '1 Entry', o: 'the user (@ or the picker), Copilot or Cowork, a trigger', d: 'which agent gets the request', tone: 'blue' },
      { n: '2 Turn', o: 'Copilot harness, generative orchestration, your code', d: 'which knowledge, tools and agents, in what order', tone: 'orange' },
      { n: '3 Agents', o: 'child, connected and worker agents, A2A', d: 'how work is split, who reports to whom', tone: 'violet' },
      { n: '4 Process', o: 'workflows, agent flows, Agent Framework', d: 'fixed steps, approvals, long waits', tone: 'green' },
    ];
    const X = 16, W = 594, H = 68, G = 22, Y0 = 92;
    layers.forEach((l, i) => {
      const y = Y0 + i * (H + G), t = T[l.tone];
      k.rect(X, y, W, H, { fill: t.fill, stroke: t.stroke, sw: 2, r: 10 });
      k.text(X + 16, y + 22, l.n, { size: 17, weight: 750, color: t.text });
      k.text(X + 120, y + 22, l.o, { size: 15, color: k.INK });
      k.text(X + 120, y + 48, 'decides: ' + l.d, { size: 15, color: k.MUTED, italic: true });
      if (i < layers.length - 1) k.arrow(X + 50, y + H + 2, X + 50, y + H + G - 2);
    });

    const gy = Y0, gh = 4 * H + 3 * G;
    k.rect(640, gy, 184, gh, { fill: T.gray.fill, stroke: T.gray.stroke, sw: 2, r: 10, dashed: true });
    k.text(732, gy + 36, 'Governance', { size: 17, weight: 750, anchor: 'middle' });
    k.text(732, gy + 100, 'Agent 365\nEntra Agent ID\nPurview\nDefender', { size: 15, anchor: 'middle' });
    k.text(732, gy + 206, 'who may\nrun what', { size: 15, anchor: 'middle', weight: 650, color: T.green.text });
    k.text(732, gy + 278, 'never what\nruns next', { size: 15, anchor: 'middle', weight: 650, color: T.red.text });
    for (let i = 0; i < 4; i++) k.line(612, Y0 + i * (H + G) + H / 2, 638, Y0 + i * (H + G) + H / 2, { color: k.MUTED, dashed: true });

    k.text(420, 458, 'Each layer has exactly one owner. The outermost one owns the conversation.', { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });
  },
};
