// Ch 19c §1.1 Who owns which layer of the Microsoft 365 agent platform:
// surfaces, the four layers Microsoft runs, the four things you add, and governance around all.
module.exports = {
  name: 'ms19c_s1_layers',
  title: 'Microsoft 365 agent platform: who owns which layer',
  desc: "Surfaces feed the layers Microsoft runs: the Copilot harness, the models, Work IQ, and safety and compliance. On the right, what you add: agents, actions, knowledge and skills, workflows. A governance band runs under everything: Entra Agent ID, Agent 365, Purview, Defender and admin approval.",
  width: 840,
  height: 520,
  draw(k) {
    k.title('Microsoft 365 agent platform: who owns which layer',
      'Blue: Microsoft runs it.  Orange: you add it.  Violet: governance around all.', { size: 22, subSize: 15 });

    const surf = k.box(20, 150, 150, 196, { tone: 'gray', label: 'Surfaces', sub: 'Copilot Chat\nTeams · Outlook\nWord · Excel\nPowerPoint', size: 18, subSize: 15 });

    k.group(196, 104, 380, 300, { tone: 'blue', label: 'MICROSOFT RUNS THIS', labelSize: 14 });
    const H = 116;
    const harness = k.box(210, 124, 160, H, { tone: 'blue', label: 'Copilot harness', sub: 'plan → act → check\npicks tools by\ndescription', size: 17, subSize: 15 });
    const models = k.box(398, 124, 164, H, { tone: 'violet', label: 'Models', sub: 'picked and routed\nby Microsoft', size: 17, subSize: 15 });
    const wiq = k.box(210, 268, 160, H, { tone: 'teal', label: 'Work IQ', sub: 'mail · files · chats\nas the signed-in\nuser', size: 17, subSize: 15 });
    k.box(398, 268, 164, H, { tone: 'red', label: 'Safety + compliance', sub: 'responsible-AI\nchecks · consent\nDLP · audit', size: 15, subSize: 15 });
    k.arrow(surf.right + 2, 182, harness.x - 2, 182, { width: 2.4 });
    k.arrow(harness.right + 2, 182, models.x - 2, 182);
    k.arrow(harness.cx, harness.bottom + 2, wiq.cx, wiq.y - 2);
    k.group(600, 104, 220, 300, { tone: 'orange', label: 'YOU ADD THIS', labelSize: 14 });
    const adds = [
      ['Agents', 'declarative · Studio · own'],
      ['Actions', 'API plugins · MCP'],
      ['Knowledge + skills', 'sites · connectors'],
      ['Workflows', 'triggers · approvals'],
    ];
    adds.forEach(([l, s], i) => k.box(614, 124 + i * 68, 192, 58, { tone: 'orange', label: l, sub: s, size: 16, subSize: 15 }));
    k.arrow(598, 254, 578, 254, { color: k.TONES.orange.stroke, width: 2.4 });

    k.box(20, 424, 800, 46, { tone: 'violet', label: 'Governance around everything: Entra Agent ID · Agent 365 · Purview · Defender · admin approval', size: 15, weight: 650 });
    k.text(420, 494, 'Start high (declarative agent), and drop to a lower layer only for a need you can name.', { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });
  },
};
