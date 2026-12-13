// Ch 19c §4.1 Inside a declarative agent: the app package installs it, the agent manifest (v1.9)
// configures it, and one plugin manifest (v2.4) per action describes your API or MCP server.
module.exports = {
  name: 'ms19c_s4_manifests',
  title: 'Inside a declarative agent: three manifests',
  desc: "An app package points to the declarative agent manifest, schema v1.9: instructions up to 8,000 characters, scoped capabilities, up to 12 starters, up to 300 editorial answers. It points to up to 10 actions, each a v2.4 plugin manifest for an API or MCP plugin, to up to 8 skills, and to worker agents.",
  width: 840,
  height: 540,
  draw(k) {
    const T = k.TONES;
    k.title('Inside a declarative agent: three manifests', 'The package installs it · the agent manifest configures it · plugin manifests describe actions.', { size: 22, subSize: 15 });

    const pkg = k.box(230, 98, 380, 62, { tone: 'gray', label: 'App package (.zip)', sub: 'manifest.json + icons · installs the agent', size: 17, subSize: 15 });

    k.rect(30, 196, 780, 150, { fill: T.blue.fill, stroke: T.blue.stroke, sw: 2, r: 12 });
    k.text(420, 222, 'Declarative agent manifest · schema v1.9', { size: 18, weight: 700, anchor: 'middle', color: T.blue.text });
    const row = (y, items) => {
      const ws = items.map(s => k.textWidth(s, 15, 600) + 24);
      const total = ws.reduce((a, b) => a + b, 0) + 12 * (items.length - 1);
      let x = 420 - total / 2;
      items.forEach((s, i) => { k.chip(x, y, s, { tone: 'white', size: 15, h: 32, padX: 12 }); x += ws[i] + 12; });
    };
    row(246, ['instructions ≤ 8,000 chars', 'capabilities, each scoped', '≤ 12 starters']);
    row(292, ['behavior_overrides', '≤ 300 editorial answers', 'sensitivity label']);
    k.arrow(pkg.cx, pkg.bottom + 2, 420, 194, { width: 2.4 });

    const BY = 400, BH = 78;
    const api = k.box(30, BY, 182, BH, { tone: 'orange', label: 'Plugin manifest v2.4', sub: 'API plugin (OpenAPI)', size: 15, subSize: 15 });
    const mcp = k.box(228, BY, 182, BH, { tone: 'orange', label: 'Plugin manifest v2.4', sub: 'MCP plugin', size: 15, subSize: 15 });
    const sk = k.box(430, BY, 180, BH, { tone: 'teal', label: 'Skills', sub: '≤ 8 SKILL.md folders', size: 16, subSize: 15 });
    const wk = k.box(630, BY, 180, BH, { tone: 'violet', label: 'Worker agents', sub: 'other declarative\nagents', size: 16, subSize: 15 });
    k.text(220, 374, 'up to 10 actions', { size: 15, weight: 700, anchor: 'middle', color: T.orange.text });
    [api, mcp].forEach(b => k.arrow(b.cx, 348, b.cx, b.y - 2, { color: T.orange.stroke }));
    [sk, wk].forEach(b => k.arrow(b.cx, 348, b.cx, b.y - 2, { color: '#4b5563' }));

    k.text(420, 512, 'Runs on the Copilot harness, as the signed-in user · lives in source control, deploys through CI',
      { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });
  },
};
