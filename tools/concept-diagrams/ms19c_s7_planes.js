// Ch 19c §7.2 Governing the agent fleet: Entra Agent ID (identity), Agent 365 (control plane),
// Purview and Defender (protection), and who does what in an agent's lifecycle.
module.exports = {
  name: 'ms19c_s7_planes',
  title: 'Governing the fleet: identity, control, protection',
  desc: "Three columns: identity, Entra Agent ID; control plane, Agent 365, with inventory, owners, policies, usage and risk; protection, Purview and Defender. Below, who does what: developers, IT and security. A banner: governance decides who may run what, never what runs next.",
  width: 840,
  height: 470,
  draw(k) {
    const T = k.TONES;
    k.title('Governing the fleet: identity, control, protection', 'Agent 365 is the control plane; Entra and Purview plug into it.', { size: 22, subSize: 15 });

    const cols = [
      { h: 'Identity', n: 'Entra Agent ID', s: 'who the agent is\nhow it signs in\nwhat it can access\nConditional Access', tone: 'blue' },
      { h: 'Control plane', n: 'Agent 365', s: 'inventory of agents\nfrom many platforms\nowners · policies\nusage and risk', tone: 'violet' },
      { h: 'Protection', n: 'Purview + Defender', s: 'DLP · labels\naudit\nthreat protection', tone: 'teal' },
    ];
    cols.forEach((c, i) => {
      const x = 16 + i * 274, t = T[c.tone];
      k.text(x + 130, 100, c.h.toUpperCase(), { size: 14, weight: 700, anchor: 'middle', color: t.text });
      k.box(x, 116, 260, 160, { tone: c.tone, label: c.n, sub: c.s, size: 18, subSize: 15 });
    });

    k.text(16, 312, 'Who does what', { size: 16, weight: 700, color: k.MUTED });
    const roles = [
      { l: 'Developers', s: 'build with guardrails\nand evals' },
      { l: 'IT', s: 'sharing, tool and MCP policies;\napprove org-wide publishing' },
      { l: 'Security', s: 'Purview, Entra and\nDefender policies' },
    ];
    roles.forEach((r, i) => k.box(16 + i * 274, 328, 260, 72, { tone: 'white', label: r.l, sub: r.s, size: 16, subSize: 15 }));

    k.box(16, 418, 808, 40, { tone: 'yellow', label: 'Governance decides who may run what \u2014 never what runs next.', size: 16 });
  },
};
