// Ch 18b §3.1 — gate by consequence: the registry gives each tool a risk class and the class
// picks one of four lanes (AUTO, LOG, APPROVE, TWO_PERSON), shown with the IT-help agent's
// tools. Footer: the expected-loss rule with a review costing about 5 units.
const LANES = [
  { name: 'AUTO', tone: 'green', cls: 'read-only', does: 'runs at once', ex: 'search_articles\ncheck_ticket_status' },
  { name: 'LOG', tone: 'teal', cls: 'small, undoable write', does: 'runs and is logged', ex: 'create_ticket in\nthe asker’s name' },
  { name: 'APPROVE', tone: 'yellow', cls: 'high-risk, irreversible', does: 'waits for a person', ex: 'Asha’s reset → hd-ravi\nanother person’s\naccount → IT security\nan unknown tool' },
  { name: 'TWO_PERSON', tone: 'red', cls: 'critical', does: 'needs two people', ex: 'resets for more\nthan 20 accounts\nat once' },
];

module.exports = {
  name: 'ag18b_s3_lanes',
  title: 'Gate by consequence: four approval lanes',
  desc: "A proposed call is looked up in your own registry, and its risk class picks a lane. AUTO, read-only, runs at once. LOG, small undoable writes such as create_ticket, runs and is logged. APPROVE, high-risk or irreversible, waits for a person: Asha's reset goes to hd-ravi, another person's to IT security, and unknown tools wait too. TWO_PERSON: resets for more than 20 accounts at once. Note: gate when P(wrong) times impact exceeds a review cost of about 5; an external email scores 40. Daily caps stop splitting; confidence never removes a gate.",
  width: 860,
  height: 552,
  draw(k) {
    k.title('Gate by consequence: four lanes',
      'Your registry gives each tool a risk class, and the class picks the lane. Unknown tools wait.', { size: 22, subSize: 15 });

    const top = k.box(230, 96, 400, 58, { tone: 'blue', label: 'Proposed call → your registry', sub: 'not the tool’s own description or hint', size: 17, subSize: 15, subColor: k.INK });

    const W = 196, G = 10, X0 = 23, Y = 200, H = 206;
    LANES.forEach((l, i) => {
      const x = X0 + i * (W + G), t = k.TONES[l.tone];
      k.arrow(top.cx, top.bottom + 2, x + W / 2, Y - 2, { color: t.stroke, width: 2 });
      k.rect(x, Y, W, H, { fill: t.fill, stroke: t.stroke, sw: 2, r: 12 });
      k.text(x + W / 2, Y + 26, l.name, { size: 19, weight: 800, anchor: 'middle', color: t.text, mono: true });
      k.text(x + W / 2, Y + 54, l.cls, { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });
      k.text(x + W / 2, Y + 78, l.does, { size: 15, anchor: 'middle', weight: 700 });
      k.line(x + 14, Y + 98, x + W - 14, Y + 98, { color: t.stroke, width: 1.2, opacity: 0.6 });
      k.text(x + 14, Y + 112, l.ex, { size: 15, baseline: 'top' });
    });

    k.note(24, 428, 812, 104,
      'read a file 0.02 × 0 = 0  ·  external email 0.02 × 2,000 = 40  ·  delete rows 0.01 × 100,000 = 1,000\nDaily caps stop an agent splitting one big action into many small ones.\nSelf-rated confidence can add a gate, never remove one.',
      { title: 'Gate when P(wrong) × impact > the cost of a review (≈ 5)', size: 15 });
  },
};
