// §2.1 — static vs continuous batching on the same 9 requests and 4 slots (Ch 17c).
// Output lengths in decode steps: R1 8, R2 12, R3 20, R4 4, R5 10, R6 6, R7 14, R8 8, R9 6 = 88 tokens.
// Static: batch 1 (R1–R4) runs max 20 steps, batch 2 (R5–R8) max 14, batch 3 (R9) 6 → 40 steps;
//   busy slot-steps 88 ÷ (40 × 4 = 160) = 55%.
// Continuous: a freed slot takes the next queued request on the very next step:
//   slot 1 R1 0–8, R6 8–14, R8 14–22 · slot 2 R2 0–12, R7 12–26 · slot 3 R3 0–20 · slot 4 R4 0–4, R5 4–14, R9 14–20
//   → 26 steps; 88 ÷ (26 × 4 = 104) = 85%; 40 ÷ 26 ≈ 1.5× fewer steps.
module.exports = {
  name: 'llm17c_s2_continuous_batching',
  title: 'Continuous batching: refill a slot the moment it frees',
  desc: 'Two timelines of the same nine requests (R1 to R9, 88 output tokens in all) on four batch slots; one unit on the axis is one decode step. Top, static batching: the first batch R1 to R4 holds all four slots until its longest request R3 ends at step 20, so the slots of R4, R1 and R2 sit idle after steps 4, 8 and 12; the second batch R5 to R8 runs from step 20 to 34; R9 runs alone from 34 to 40. Total 40 steps, with only 55% of slot-steps doing useful work. Bottom, continuous batching: each finished request hands its slot to the next queued request on the very next step (R5 takes R4\'s slot at step 4, R6 takes R1\'s at 8, R7 takes R2\'s at 12, R8 and R9 start at 14). Everything finishes at step 26, with 85% of slot-steps busy: about 1.5 times fewer steps. A note gives the scheduler loop run every step: evict finished sequences, admit queued requests if KV blocks are free, then run one decode step for all running sequences.',
  width: 860,
  height: 712,
  draw(k) {
    k.title('Continuous batching: refill a slot the moment it frees',
      'Same 9 requests (88 output tokens), 4 slots. One unit on the axis = one decode step.', { size: 22 });

    const X0 = 96, PX = 18, LANE = 32, GAP = 8;
    const toneOf = r => (r <= 4 ? 'blue' : r <= 8 ? 'violet' : 'teal');
    const bar = (slot, y0, r, s, e) => {
      const y = y0 + slot * (LANE + GAP), t = k.TONES[toneOf(r)];
      k.rect(X0 + s * PX + 1, y, (e - s) * PX - 2, LANE, { fill: t.fill, stroke: t.stroke, sw: 2, r: 6 });
      k.text(X0 + ((s + e) / 2) * PX, y + LANE / 2, 'R' + r, { size: 15, weight: 700, anchor: 'middle', color: t.text });
    };
    const idle = (slot, y0, s, e, label = 'idle') => {
      const y = y0 + slot * (LANE + GAP);
      k.rect(X0 + s * PX + 1, y, (e - s) * PX - 2, LANE, { fill: '#f9fafb', stroke: '#d1d5db', sw: 1.5, r: 6, dashed: true });
      if ((e - s) * PX > 44) k.text(X0 + ((s + e) / 2) * PX, y + LANE / 2, label, { size: 14, anchor: 'middle', color: '#9ca3af', italic: true });
    };
    const lanes = y0 => {
      for (let i = 0; i < 4; i++) k.text(X0 - 12, y0 + i * (LANE + GAP) + LANE / 2, 'slot ' + (i + 1), { size: 15, anchor: 'end', color: k.MUTED, weight: 600 });
      const ay = y0 + 4 * (LANE + GAP) + 2;
      k.line(X0, ay, X0 + 40 * PX, ay, { color: '#d1d5db', width: 1.5 });
      [0, 10, 20, 30, 40].forEach(s => {
        k.line(X0 + s * PX, ay, X0 + s * PX, ay + 6, { color: '#9ca3af', width: 1.5 });
        k.text(X0 + s * PX, ay + 18, String(s), { size: 14, anchor: 'middle', color: k.MUTED });
      });
    };

    // ── Static batching ──
    const YA = 168;
    k.text(32, 118, 'Static batching: each batch waits for its longest request', { size: 17, weight: 700, color: k.TONES.red.text });
    k.text(828, 118, '40 steps · 55% busy', { size: 17, weight: 750, anchor: 'end', color: k.TONES.red.text });
    [[0, 20, 'batch 1'], [20, 34, 'batch 2'], [34, 40, 'b3']].forEach(([s, e, l]) => {
      k.text(X0 + ((s + e) / 2) * PX, YA - 16, l, { size: 14, anchor: 'middle', color: k.MUTED, weight: 600 });
      if (s > 0) k.line(X0 + s * PX, YA - 24, X0 + s * PX, YA + 4 * (LANE + GAP) - GAP, { color: '#9ca3af', width: 1.5, dashed: true });
    });
    bar(0, YA, 1, 0, 8); idle(0, YA, 8, 20);
    bar(1, YA, 2, 0, 12); idle(1, YA, 12, 20);
    bar(2, YA, 3, 0, 20);
    bar(3, YA, 4, 0, 4); idle(3, YA, 4, 20);
    bar(0, YA, 5, 20, 30); idle(0, YA, 30, 34, '');
    bar(1, YA, 6, 20, 26); idle(1, YA, 26, 34);
    bar(2, YA, 7, 20, 34);
    bar(3, YA, 8, 20, 28); idle(3, YA, 28, 34);
    bar(0, YA, 9, 34, 40);
    idle(1, YA, 34, 40); idle(2, YA, 34, 40); idle(3, YA, 34, 40);
    lanes(YA);

    // ── Continuous batching ──
    const YB = 410;
    k.text(32, 378, 'Continuous batching: a queued request takes a freed slot on the next step', { size: 17, weight: 700, color: k.TONES.green.text });
    k.text(828, 378, '26 steps · 85% busy', { size: 17, weight: 750, anchor: 'end', color: k.TONES.green.text });
    bar(0, YB, 1, 0, 8); bar(0, YB, 6, 8, 14); bar(0, YB, 8, 14, 22);
    bar(1, YB, 2, 0, 12); bar(1, YB, 7, 12, 26);
    bar(2, YB, 3, 0, 20);
    bar(3, YB, 4, 0, 4); bar(3, YB, 5, 4, 14); bar(3, YB, 9, 14, 20);
    idle(0, YB, 22, 26, ''); idle(2, YB, 20, 26); idle(3, YB, 20, 26);
    const xEnd = X0 + 26 * PX;
    k.line(xEnd, YB - 10, xEnd, YB + 4 * (LANE + GAP) - GAP, { color: k.TONES.green.stroke, width: 2, dashed: true });
    k.text(xEnd + 12, YB + 1.5 * (LANE + GAP), 'all 9 done at step 26:\nthe slots are free for\nnew work, 14 steps sooner', { size: 15, color: k.TONES.green.text, weight: 600 });
    lanes(YB);

    k.legend(96, 618, [
      { tone: 'blue', label: 'first 4 requests' },
      { tone: 'violet', label: 'next 4' },
      { tone: 'teal', label: 'last one' },
      { tone: 'white', label: 'idle slot' },
    ], { size: 14 });
    k.note(32, 640, 796, 54, 'The scheduler loop, every decode step: (1) evict finished sequences and free their KV blocks →\n(2) admit queued requests while free KV blocks remain → (3) run one decode step for all of them.', { tone: 'yellow', size: 15 });
  },
};
