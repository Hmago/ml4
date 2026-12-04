// Ch 18 §2.1 — what an agent loop adds to plain tool calling, as one IT-help run:
// call 1 returns two parallel calls; one comes back as an error result the model
// can fix; call 2 fixes it; call 3 answers. A budget meter tracks steps and cost.
// Cost per call ≈ input × USD 2/M + output × USD 10/M:
//   call 1: 7,000 in + 60 out → 0.0146 · call 2: 7,700 in + 30 out → 0.0157 (cum 0.030)
//   call 3: 8,300 in + 300 out → 0.0196 (cum ≈ 0.050)
module.exports = {
  name: 'ag18_s2_loop_trace',
  title: 'What the loop adds: errors as results, parallel calls, budgets',
  desc: 'One run of the IT-help agent for "VPN error 809, and is my ticket 48213 still open?", in three model calls, with a budget of 12 steps and USD 0.25. Model call 1 returns two calls in parallel: c1 search_articles("VPN error 809") and c2 check_ticket_status("48213"). Your code sends back two results: c1, the help-desk article KB-0809 (switch to SSTP); c2, an error result: ticket_id must look like INC-12345, got "48213". Budget: 1 of 12 steps, about USD 0.015. Model call 2 fixes its own mistake: c3 check_ticket_status("INC-48213"); your code returns c3: in progress, Network team. Budget: 2 of 12 steps, about USD 0.030. Model call 3 answers: switch to SSTP, citing KB-0809; INC-48213 is in progress with the Network team. Budget: 3 of 12 steps, about USD 0.05. Three model calls = 2 tool rounds + 1. Footer: every call id gets exactly one result; fixable errors go back as results; stop on steps, cost or repeated calls, then hand off.',
  width: 860,
  height: 640,
  draw(k) {
    k.title('What the loop adds: errors as results, parallel calls, budgets',
      'IT-help: “VPN error 809 — and is my ticket 48213 still open?”  Budget: 12 steps, USD 0.25.', { size: 22, subSize: 15 });

    const MX = 70, MW = 336, CX = 440, CW = 300, BX = 756;
    k.text(MX, 104, 'The model returns', { size: 16, weight: 750, color: k.TONES.orange.text });
    k.text(CX, 104, 'Your code sends back', { size: 16, weight: 750, color: k.TONES.teal.text });
    k.text(BX, 104, 'Budget', { size: 16, weight: 750, color: k.TONES.red.text });

    const card = (x, y, w, h, tone, head, lines) => {
      const t = k.TONES[tone];
      k.rect(x, y, w, h, { fill: t.fill, stroke: t.stroke, sw: 2, r: 10 });
      if (head) k.text(x + 14, y + 20, head, { size: 15, weight: 700, color: t.text });
      lines.forEach((ln, i) => {
        const pad = ln.s.length - ln.s.trimStart().length;
        k.text(x + 14 + pad * 8.4, y + (head ? 48 : 22) + i * 22, ln.s.trimStart(),
          { size: ln.size || 14, mono: ln.mono !== false, weight: ln.bold ? 700 : 400, color: ln.color || k.INK });
      });
      return { x, y, w, h, right: x + w, bottom: y + h, cy: y + h / 2 };
    };
    const stepBadge = (y, n) => {
      k.circle(40, y, 16, { fill: k.TONES.gray.fill, stroke: k.TONES.gray.stroke, sw: 2 });
      k.text(40, y, String(n), { size: 16, weight: 750, anchor: 'middle' });
    };
    const meter = (y, steps, usd) => {
      k.text(BX, y - 12, `${steps} of 12 steps`, { size: 14, weight: 650 });
      k.rect(BX, y + 2, 84, 10, { fill: '#f3f4f6', stroke: '#d1d5db', sw: 1, r: 4 });
      k.rect(BX, y + 2, 84 * usd / 0.10, 10, { fill: k.TONES.red.stroke, opacity: 0.7, r: 4 });
      k.text(BX, y + 28, `≈ USD ${usd.toFixed(3).replace(/0$/, '')}`, { size: 14, color: k.MUTED });
    };

    // Model call 1
    stepBadge(170, 1);
    const m1 = card(MX, 122, MW, 112, 'orange', 'call 1 · two calls in parallel', [
      { s: 'c1 search_articles(' },
      { s: '     "VPN error 809")' },
    ]);
    k.text(MX + 14, 214, 'c2 check_ticket_status("48213")', { size: 14, mono: true });
    const r1a = card(CX, 122, CW, 44, 'teal', null, [{ s: 'c1 → KB-0809: switch to SSTP…' }]);
    const r1b = card(CX, 174, CW, 60, 'red', null, [
      { s: 'c2 → error: ticket_id must look', color: k.TONES.red.text },
      { s: '     like INC-12345; got "48213"', color: k.TONES.red.text },
    ]);
    k.arrow(m1.right + 2, 146, CX - 2, 144, { color: '#4b5563' });
    k.arrow(m1.right + 2, 210, CX - 2, 206, { color: '#4b5563' });
    meter(176, 1, 0.015);

    // Model call 2
    stepBadge(298, 2);
    const m2 = card(MX, 262, MW, 72, 'orange', 'call 2 · fixes its own mistake', [
      { s: 'c3 check_ticket_status("INC-48213")', size: 13.5 },
    ]);
    const r2 = card(CX, 276, CW, 44, 'teal', null, [{ s: 'c3 → In progress, Network team' }]);
    k.arrow(m2.right + 2, 298, CX - 2, 298, { color: '#4b5563' });
    meter(300, 2, 0.030);

    // Model call 3
    stepBadge(420, 3);
    const m3 = card(MX, 362, MW, 116, 'green', 'call 3 · the answer', [
      { s: '“Switch GlobalConnect to SSTP', mono: false, size: 15 },
      { s: '[KB-0809]. INC-48213 is in progress', mono: false, size: 15 },
      { s: 'with the Network team.”', mono: false, size: 15 },
    ]);
    card(CX, 398, CW, 44, 'gray', null, [{ s: 'done: 3 calls = 2 rounds + 1', mono: false, size: 15, bold: true }]);
    k.arrow(m3.right + 2, 420, CX - 2, 420, { color: '#4b5563' });
    meter(422, 3, 0.05);

    k.note(30, 510, 800, 108,
      '• Every call id gets exactly one result, even an error or a skipped call.\n' +
      '• Fixable errors go back as results, saying what is allowed; the model corrects its next call.\n' +
      '• Stop on steps, cost, time or a repeated failing call, then hand off with a summary.\n' +
      '• Cost: 23,000 input × USD 2/M + 390 output × USD 10/M ≈ USD 0.05, about 3× a one-call answer.',
      { tone: 'yellow', size: 15 });
  },
};
