// §5.2 — the two umbrella types of hallucination, on the IT-help assistant's
// VPN error 809 question. One retrieved article; two faulty answers:
// intrinsic (contradicts the source: "no restart needed") and extrinsic
// (adds a step no source mentions: "install VPN client 7.2").
module.exports = {
  name: 'llm17b_s5_intrinsic_extrinsic',
  title: 'Intrinsic vs extrinsic hallucination',
  desc: 'The IT-help assistant is asked "VPN error 809 after the update — how do I fix it?" and retrieves help-desk article KB-0809, which says: "Error 809: the firewall is blocking the VPN. Reset the network adapter, then restart the laptop." Left panel, intrinsic hallucination: the answer says "Reset the network adapter. No restart is needed — just reconnect the VPN." The second part contradicts the source, which says to restart. Catch it by comparing each claim with the source, a faithfulness check. Right panel, extrinsic hallucination: the answer says "Reset the network adapter, then restart the laptop. If that fails, install VPN client 7.2 from the portal." The last sentence appears in no source; true or not, it cannot be checked. Catch it by requiring a citation for every claim and flagging claims without one.',
  width: 840,
  height: 528,
  draw(k) {
    k.title('Two ways an answer goes beyond its source',
      'IT-help assistant · “VPN error 809 after the update — how do I fix it?”', { size: 22 });

    // Shared source.
    const S = k.TONES.blue;
    k.rect(30, 96, 780, 78, { fill: S.fill, stroke: S.stroke, sw: 2, r: 10 });
    k.text(48, 116, 'Retrieved article KB-0809 (the source)', { size: 15, weight: 700, color: S.text });
    k.text(48, 148, '“Error 809: the firewall is blocking the VPN. Reset the network adapter, then restart the laptop.”',
      { size: 16, color: k.INK });

    const panel = (x, head, lines, badFrom, why, check) => {
      const W = 380;
      k.arrow(x + W / 2, 176, x + W / 2, 210, { color: '#6b7280', width: 2 });
      k.chip(x + W / 2, 214, head, { tone: 'red', size: 16, anchor: 'middle' });
      // Answer box: good lines in ink, the hallucinated part in red.
      k.rect(x, 262, W, 140, { fill: '#ffffff', stroke: '#9ca3af', sw: 1.5, r: 10 });
      k.text(x + 16, 280, 'Answer', { size: 14, weight: 700, color: k.MUTED });
      lines.forEach((ln, i) => {
        const bad = i >= badFrom;
        k.text(x + 16, 306 + i * 24, ln, { size: 16, weight: bad ? 700 : 400, color: bad ? k.TONES.red.stroke : k.INK });
      });
      k.text(x + W / 2, 424, why, { size: 15, italic: true, anchor: 'middle', color: k.TONES.red.text });
      k.note(x, 446, W, 62, check, { tone: 'green', size: 15 });
    };

    panel(30, 'Intrinsic: contradicts the source',
      ['“Reset the network adapter.', 'No restart is needed —', 'just reconnect the VPN.”'], 1,
      'The source says the opposite: restart.',
      'Catch it: compare each claim with\nthe source (a faithfulness check).');

    panel(430, 'Extrinsic: adds what no source says',
      ['“Reset the network adapter,', 'then restart the laptop.', 'If that fails, install VPN', 'client 7.2 from the portal.”'], 2,
      'No source mentions it: true or not, it can’t be checked.',
      'Catch it: require a citation for\nevery claim; flag claims without one.');
  },
};
