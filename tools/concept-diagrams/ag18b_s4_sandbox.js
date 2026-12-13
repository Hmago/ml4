// Ch 18b §4.1 — containment: the model proposes; the tool layer (your code) holds the
// credentials and runs vetted tools; generated code, shell and browsers run in a sandbox with
// no secrets; all outbound traffic goes through a default-deny proxy that matches the parsed
// host exactly. Four outbound requests: two allowed, two leaks that a substring check misses.
module.exports = {
  name: 'ag18b_s4_sandbox',
  title: 'Contain it: what a fooled agent can reach',
  desc: "The model only proposes. The tool layer, your code, holds the credentials. Generated code, shell and browsers run in a sandbox, a microVM or gVisor, with no secrets. All traffic leaves through an egress proxy that denies by default and matches the exact parsed host plus HTTPS. api.github.com and pypi.org pass; pypi.org@attacker.io, whose host is attacker.io, and api.github.com.attacker.io are blocked. A container running as root, with the Docker socket mounted or reused across tasks is not a sandbox.",
  width: 860,
  height: 566,
  draw(k) {
    const T = k.TONES;
    k.title('Contain it: what a fooled agent can reach',
      'The model only proposes. Generated code runs with no secrets, behind a closed network.', { size: 22, subSize: 15 });

    const Y = 104, H = 150;
    const m = k.box(24, Y, 150, H, { tone: 'orange', label: 'Model', sub: 'proposes calls\nand code', size: 18, subSize: 15, subColor: k.INK });
    const tl = k.box(208, Y, 192, H, { tone: 'blue', label: 'Tool layer', sub: 'your code: holds the\ncredentials and runs\nvetted tools', size: 18, subSize: 15, subColor: k.INK });
    const sb = k.box(434, Y, 200, H, { tone: 'violet', label: 'Sandbox', sub: 'microVM or gVisor:\ngenerated code, shell,\nbrowser · no secrets ·\nonly the files it needs', size: 18, subSize: 15, subColor: k.INK, sw: 3 });
    const px = k.box(668, Y, 168, H, { tone: 'gray', label: 'Egress proxy', sub: 'denies by default\nexact parsed host\n+ HTTPS · logs all', size: 18, subSize: 15, subColor: k.INK });
    k.arrow(m.right + 2, m.cy, tl.x - 2, tl.cy, { color: T.orange.stroke });
    k.arrow(tl.right + 2, tl.cy, sb.x - 2, sb.cy, { color: T.blue.stroke });
    k.arrow(sb.right + 2, sb.cy, px.x - 2, px.cy, { color: T.violet.stroke });

    const api = k.box(208, 300, 192, 72, { tone: 'green', label: 'Help-desk APIs', sub: 'scoped token (§4.2)', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(tl.cx, tl.bottom + 2, api.cx, api.y - 2, { color: T.green.stroke });

    k.group(434, 300, 402, 176, { tone: 'gray', label: 'Outbound requests', labelSize: 15 });
    k.arrow(px.cx, px.bottom + 2, px.cx, 298, { color: '#4b5563' });
    const reqs = [
      { s: '✓ api.github.com', tone: 'green', why: '' },
      { s: '✓ pypi.org', tone: 'green', why: '' },
      { s: '✗ pypi.org@attacker.io', tone: 'red', why: 'host: attacker.io' },
      { s: '✗ api.github.com.attacker.io', tone: 'red', why: 'other domain' },
    ];
    reqs.forEach((r, i) => {
      const y = 322 + i * 37;
      const g = k.chip(446, y, r.s, { tone: r.tone, size: 15, mono: true, h: 30, r: 8, w: r.s.length * 9.1 + 22 });
      if (r.why) k.text(g.right + 10, y + 15, r.why, { size: 15, color: T.red.text, weight: 600 });
    });

    k.note(24, 402, 376, 74, 'Not a sandbox: a container running as\nroot, with the Docker socket mounted,\nor reused across tasks.', { tone: 'red', size: 15 });
    k.note(24, 496, 812, 48, 'A substring check on the allowed names lets all four through. Parse the URL; compare the host exactly.', { tone: 'yellow', size: 15 });
  },
};
