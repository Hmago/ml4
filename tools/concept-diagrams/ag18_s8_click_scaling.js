// Ch 18 §8.1 — computer use: scale every click. The host shrinks a 1440 × 900 screen to a
// 1280 × 800 screenshot; the model answers click(640, 631) in screenshot pixels. Scaled back,
// that is (720, 710) on "Submit"; unscaled, (640, 631) lands on "Delete account" just above.
// Right panel: the real screen region x 520–860, y 560–770, drawn at 1.4× so the buttons are
// readable. Delete account: x 560–700, y 600–660. Submit: x 620–820, y 680–740.
module.exports = {
  name: 'ag18_s8_click_scaling',
  title: 'Computer use: scale every click to the real screen',
  desc: "Left: the host shrinks the real 1440 × 900 screen to a 1280 × 800 screenshot, and the model answers click(640, 631). Scaling each axis gives 640 × 1440 ÷ 1280 = 720 and 631 × 900 ÷ 800 ≈ 710. Right, a zoomed part of the real screen, with a Delete account button just above Submit. The scaled click, (720, 710), hits Submit; the unscaled click hits Delete account. Footer: (500, 789) on a 0 to 1000 grid converts to the same point; an accessibility tree needs no scaling.",
  width: 860,
  height: 540,
  draw(k) {
    const T = k.TONES;
    k.title('Computer use: scale every click to the real screen',
      'The model clicks in the screenshot it saw, which is smaller than the real screen.', { size: 22, subSize: 15 });

    // Left column: sizes and the maths
    const shot = k.box(24, 104, 300, 82, { tone: 'orange', label: 'Screenshot: 1280 × 800', sub: 'the model says click(640, 631)', size: 17, subSize: 15, subColor: k.INK });
    const real = k.box(24, 280, 300, 82, { tone: 'blue', label: 'Real screen: 1440 × 900', sub: 'the host clicks (720, 710)', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(56, shot.bottom + 2, 56, real.y - 2, { width: 2.4 });
    k.text(76, 214, 'x: 640 × 1440 ÷ 1280 = 720', { size: 15, weight: 600 });
    k.text(76, 240, 'y: 631 × 900 ÷ 800 ≈ 710', { size: 15, weight: 600 });

    // Right: zoomed region of the real screen (x 520–860, y 560–770) at 1.4×
    const OX = 356, OY = 104, S = 1.4, X0 = 520, Y0 = 560;
    const px = x => OX + (x - X0) * S, py = y => OY + (y - Y0) * S;
    k.rect(OX, OY, 340 * S, 210 * S, { fill: '#f9fafb', stroke: T.gray.stroke, sw: 1.5, r: 8 });
    k.text(OX + 12, OY + 18, 'Real screen, zoomed: legacy HR portal', { size: 15, color: k.MUTED, weight: 600 });
    k.box(px(560), py(600), 140 * S, 60 * S, { tone: 'red' });
    k.text(px(630), py(600) + 20, 'Delete account', { size: 16, weight: 650, anchor: 'middle', color: T.red.text });
    k.box(px(620), py(680), 200 * S, 60 * S, { tone: 'green' });
    k.text(px(720), py(740) - 18, 'Submit', { size: 17, weight: 650, anchor: 'middle', color: T.green.text });

    // Unscaled click: red ✕ on Delete account
    const ux = px(640), uy = py(631);
    k.circle(ux, uy, 11, { fill: '#ffffff', stroke: T.red.stroke, sw: 3 });
    k.line(ux - 6, uy - 6, ux + 6, uy + 6, { color: T.red.stroke, width: 3 });
    k.line(ux - 6, uy + 6, ux + 6, uy - 6, { color: T.red.stroke, width: 3 });
    // Scaled click: green target on Submit
    const sx = px(720), sy = py(710);
    k.circle(sx, sy, 11, { fill: '#ffffff', stroke: T.green.stroke, sw: 3 });
    k.circle(sx, sy, 4, { fill: T.green.stroke, stroke: T.green.stroke, sw: 1 });

    k.text(px(700) + 14, py(628), 'unscaled (640, 631):\nhits Delete account', { size: 15, weight: 650, color: T.red.text });
    k.text(px(720) - 160, py(760) - 6, 'scaled (720, 710): hits Submit', { size: 15, weight: 650, color: T.green.text });

    k.note(24, 418, 812, 98,
      'Rule: x_screen = x_model × W_screen ÷ W_image, and the same for y.\n' +
      'On a 0–1000 grid the model would answer (500, 789): the same (720, 710) after converting.\n' +
      'With an accessibility tree, the host clicks the named element itself: nothing to scale.',
      { tone: 'yellow', size: 15 });
  },
};
