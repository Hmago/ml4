// Ch 19 §5.1 — multi-agent frameworks differ in who decides the next step.
// Four cards on a spectrum: your code (a graph) → a fixed role pipeline → a manager model → the agents (group chat).
// Framework names as of 4 Dec 2026: LangGraph, Microsoft Agent Framework (MAF) and Google ADK 2 workflows;
// CrewAI sequential / hierarchical and Flows; supervisor + SDK handoffs; AG2 (AutoGen fork), AutoGen archived 20 Nov 2026.
module.exports = {
  name: 'fw19_s5_who_decides',
  title: 'Who decides the next step? Four kinds of multi-agent framework',
  desc: 'Four cards on a spectrum, left to right. 1. Your code decides: a graph you draw, shown as step 1, step 2 and a check that loops back to step 2; examples LangGraph, CrewAI Flows, and Microsoft Agent Framework and Google ADK 2 workflows. 2. A fixed role pipeline: Researcher, then Writer, then Reviewer, in an order you set; example a CrewAI sequential crew. 3. A manager model decides: a manager LLM delegates to VPN, Laptop and Access agents; examples a CrewAI hierarchical crew, a supervisor agent and SDK handoffs. 4. The agents decide: four agents in a group chat, each one able to talk to every other; examples AG2, the community fork of AutoGen, and the AutoGen GroupChat, now archived. An arrow underneath runs from predictable, testable and cheaper on the left to more autonomy, more LLM calls and harder debugging on the right. Note: start with one agent; move right only when evals show the simpler design fails.',
  width: 840,
  height: 580,
  draw(k) {
    k.title('Who decides the next step?',
      'Multi-agent frameworks sit on a spectrum, from your code to the agents themselves.', { size: 24 });

    const W = 186, GAP = 16, X0 = 24, TOP = 100, H = 340;
    const cards = [
      { tone: 'green', head: 'Your code', sub: 'a graph you draw', ex: 'LangGraph\nCrewAI Flows\nMAF, ADK 2 workflows' },
      { tone: 'blue', head: 'A fixed pipeline', sub: 'roles in your order', ex: 'CrewAI sequential\ncrew' },
      { tone: 'orange', head: 'A manager model', sub: 'an LLM delegates', ex: 'CrewAI hierarchical\nsupervisor agent\nSDK handoffs' },
      { tone: 'red', head: 'The agents', sub: 'a group chat', ex: 'AG2 (AutoGen fork)\nAutoGen GroupChat\n(archived)' },
    ];

    cards.forEach((c, i) => {
      const x = X0 + i * (W + GAP);
      const t = k.TONES[c.tone];
      k.rect(x, TOP, W, H, { fill: '#ffffff', stroke: t.stroke, sw: 2, r: 12 });
      k.rect(x, TOP, W, 62, { fill: t.fill, stroke: t.stroke, sw: 2, r: 12 });
      k.text(x + W / 2, TOP + 22, `${i + 1} · ${c.head}`, { size: 17, weight: 750, anchor: 'middle', color: t.text });
      k.text(x + W / 2, TOP + 45, c.sub, { size: 15, anchor: 'middle', color: k.MUTED });
      k.line(x + 14, TOP + 262, x + W - 14, TOP + 262, { color: '#e5e7eb', width: 1.5 });
      k.text(x + 14, TOP + 276, c.ex, { size: 15, weight: 600, baseline: 'top', color: k.INK });
    });

    // Mini diagrams, drawn in the band TOP+78 … TOP+250
    const bw = 124, bh = 34;
    const yA = TOP + 82, yB = TOP + 144, yC = TOP + 206;

    // 1 · graph with a loop
    {
      const x = X0, cx = x + W / 2 - 12;
      const t = 'green';
      k.box(cx - bw / 2, yA, bw, bh, { tone: t, label: 'step 1', size: 15 });
      k.arrow(cx, yA + bh, cx, yB - 1, { width: 2 });
      k.box(cx - bw / 2, yB, bw, bh, { tone: t, label: 'step 2', size: 15 });
      k.arrow(cx, yB + bh, cx, yC - 1, { width: 2 });
      k.box(cx - bw / 2, yC, bw, bh, { tone: t, label: 'check', size: 15 });
      k.arrow(cx + bw / 2 + 2, yC + bh / 2, cx + bw / 2 + 2, yB + bh / 2, { width: 2, bend: -30, color: k.TONES.green.stroke });
    }

    // 2 · fixed role pipeline
    {
      const x = X0 + (W + GAP), cx = x + W / 2;
      const t = 'blue';
      k.box(cx - bw / 2, yA, bw, bh, { tone: t, label: 'Researcher', size: 15 });
      k.arrow(cx, yA + bh, cx, yB - 1, { width: 2 });
      k.box(cx - bw / 2, yB, bw, bh, { tone: t, label: 'Writer', size: 15 });
      k.arrow(cx, yB + bh, cx, yC - 1, { width: 2 });
      k.box(cx - bw / 2, yC, bw, bh, { tone: t, label: 'Reviewer', size: 15 });
    }

    // 3 · manager delegates
    {
      const x = X0 + 2 * (W + GAP), cx = x + W / 2;
      k.box(cx - 70, yA, 140, bh, { tone: 'orange', label: 'Manager LLM', size: 15 });
      const ww = 54, gap = 7, wy = yC - 8;
      const names = ['VPN', 'Laptop', 'Access'];
      const x0 = cx - (3 * ww + 2 * gap) / 2;
      names.forEach((n, j) => {
        const wx = x0 + j * (ww + gap);
        k.box(wx, wy, ww, bh + 8, { tone: 'yellow', label: n, size: 15, weight: 600 });
        k.arrow(cx + (j - 1) * 22, yA + bh, wx + ww / 2, wy - 1, { width: 1.8 });
      });
    }

    // 4 · group chat: everyone talks to everyone
    {
      const x = X0 + 3 * (W + GAP), cx = x + W / 2, cy = (yA + yC + bh) / 2;
      const d = 46, r = 20;
      const pts = [[cx - d, cy - d], [cx + d, cy - d], [cx + d, cy + d], [cx - d, cy + d]];
      for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) {
        k.line(pts[a][0], pts[a][1], pts[b][0], pts[b][1], { color: k.TONES.red.stroke, width: 1.6, opacity: 0.6 });
      }
      pts.forEach((p, j) => {
        k.circle(p[0], p[1], r, { fill: k.TONES.red.fill, stroke: k.TONES.red.stroke, sw: 2 });
        k.text(p[0], p[1], 'ABCD'[j], { size: 16, weight: 700, anchor: 'middle', color: k.TONES.red.text });
      });
    }

    // Spectrum arrow
    const SY = TOP + H + 30;
    k.arrow(420, SY, 40, SY, { width: 2.6, color: k.TONES.green.stroke });
    k.arrow(420, SY, 800, SY, { width: 2.6, color: k.TONES.red.stroke });
    k.text(40, SY + 24, 'predictable · testable · cheaper', { size: 15, weight: 650, color: k.TONES.green.text });
    k.text(800, SY + 24, 'more autonomy · more calls · harder to debug', { size: 15, weight: 650, anchor: 'end', color: k.TONES.red.text });

    k.note(24, SY + 46, 792, 40,
      'Start with one agent. Move right only when evals show the simpler design fails.',
      { tone: 'yellow', size: 16 });
  },
};
