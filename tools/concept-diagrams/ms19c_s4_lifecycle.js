// Ch 19c §4.3 The pro-code lifecycle of a declarative agent, and the three validation layers:
// each proves something the one before it can't.
module.exports = {
  name: 'ms19c_s4_lifecycle',
  title: 'Pro-code lifecycle, and what each check proves',
  desc: "Five steps: scaffold, author, debug locally in Agents Playground, provision into a tenant, publish. Three checks below: an offline source check proves the files are well-formed; package validation proves the package will be accepted; a real-tenant test proves the API, auth and answers work.",
  width: 840,
  height: 450,
  draw(k) {
    const T = k.TONES;
    k.title('Pro-code lifecycle, and what each check proves', 'Work IQ Dev Tools or Agents Toolkit, from an empty folder to the org catalog.', { size: 22, subSize: 15 });

    const W = 144, G = 22, Y = 100, H = 92;
    const steps = [
      ['Scaffold', 'a new\nproject'],
      ['Author', 'manifests in\nsource control'],
      ['Debug locally', 'Agents\nPlayground'],
      ['Provision', 'sideload into\na tenant'],
      ['Publish', 'personal · org\ncatalog · store'],
    ];
    const boxes = steps.map(([l, s], i) => k.box(16 + i * (W + G), Y, W, H, { tone: 'blue', label: l, sub: s, size: 16, subSize: 15 }));
    boxes.slice(0, -1).forEach((b, i) => k.arrow(b.right + 2, Y + H / 2, boxes[i + 1].x - 2, Y + H / 2));

    const checks = [
      { n: '1', t: 'Source check, offline', c: 'wiqd agent validate --mode source', p: 'proves: the files are well-formed', tone: 'yellow' },
      { n: '2', t: 'Package validation', c: '', p: 'proves: the package will be accepted', tone: 'orange' },
      { n: '3', t: 'Real-tenant test', c: '', p: 'proves: API reachable, auth works, answers right', tone: 'green' },
    ];
    checks.forEach((ck, i) => {
      const y = 226 + i * 62, t = T[ck.tone];
      k.rect(16, y, 808, 52, { fill: t.fill, stroke: t.stroke, sw: 2, r: 10 });
      k.circle(42, y + 26, 13, { fill: t.stroke, stroke: t.stroke });
      k.text(42, y + 26, ck.n, { size: 15, weight: 800, anchor: 'middle', color: '#ffffff' });
      k.text(66, y + 26, ck.t, { size: 16, weight: 700, color: t.text });
      if (ck.c) k.text(256, y + 26, ck.c, { size: 15, mono: true, color: k.INK });
      k.text(808, y + 26, ck.p, { size: 15, anchor: 'end', color: k.INK });
    });
    k.text(420, 428, 'A green check proves only its own layer. Run all three before you publish.', { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });
  },
};
