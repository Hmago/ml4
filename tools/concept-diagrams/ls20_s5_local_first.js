// Ch 20 §5.3 — local-first: the on-device model answers what it can; only the hard tail goes to the
// cloud. Apple (device, then Private Cloud Compute) and Android (Gemini Nano, then cloud Gemini) both
// work this way. Sizes as in the old Ch 20 §5.2: about 2–4B active parameters, 4-bit, on the NPU.
module.exports = {
  name: 'ls20_s5_local_first',
  title: 'Local-first: answer on the device, send the hard tail to the cloud',
  desc: 'A request goes first to an on-device model of about 2 to 4 billion parameters at 4 bits, on the NPU. If it is confident, it answers on the device: private, offline and free per call. If not, a cloud model answers, for cents and a network trip. Apple and Android both work this way.',
  width: 840,
  height: 420,
  draw(k) {
    k.title('Local-first: most requests never leave the device', 'Only the hard tail pays for a cloud model', { size: 22, subSize: 15 });

    const Y = 110, H = 84;
    const req = k.box(24, Y, 120, H, { tone: 'blue', label: 'Request', size: 17 });
    const dev = k.box(176, Y, 208, H, { tone: 'teal', label: 'On-device model', sub: '2–4B, 4-bit, on the NPU', size: 17, subSize: 15, subColor: k.INK });
    const q = k.box(418, Y + 12, 130, H - 24, { tone: 'yellow', label: 'Confident?', size: 17 });
    const ans = k.box(596, Y, 220, H, { tone: 'green', label: 'Answer on device', sub: 'private · offline\nfree per call', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(req.right + 2, Y + H / 2, dev.x - 2, Y + H / 2, { width: 2.2 });
    k.arrow(dev.right + 2, Y + H / 2, q.x - 2, Y + H / 2, { width: 2.2 });
    k.arrow(q.right + 2, Y + H / 2, ans.x - 2, Y + H / 2, { width: 2.2, label: 'yes', labelSize: 15 });

    const Y2 = 250;
    const cloud = k.box(380, Y2, 206, H, { tone: 'violet', label: 'Cloud model', sub: 'frontier reasoning\nlong context', size: 17, subSize: 15, subColor: k.INK });
    const ans2 = k.box(616, Y2, 200, H, { tone: 'gray', label: 'Answer', sub: 'cents per call\nneeds the network', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(483, q.bottom + 2, 483, cloud.y - 2, { width: 2.2, label: 'no', labelSize: 15 });
    k.arrow(cloud.right + 2, Y2 + H / 2, ans2.x - 2, Y2 + H / 2, { width: 2.2 });

    k.note(24, 250, 330, 84, 'Apple: device → Private Cloud\nCompute. Android: Gemini Nano\n→ cloud Gemini.', { tone: 'yellow', size: 15 });
    k.text(24, 378, 'Edge wins: private data, real-time features, offline use, billions of calls.', { size: 15, color: k.MUTED });
  },
};
