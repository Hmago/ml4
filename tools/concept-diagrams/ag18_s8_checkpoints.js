// Ch 18 §8.3 — persisting agent state: a checkpoint after every step, keyed by
// thread_id, in a durable checkpointer; pause at interrupt() overnight and resume
// with Command(resume=...); after a crash, invoke(None, config) retries only the
// unfinished step; a separate store holds long-term facts shared across threads.
// IT-help example: "Reset the password for the lobby kiosk account" needs IT
// security approval (Ch 17b §11.3: other people's or privileged accounts).
module.exports = {
  name: 'ag18_s8_checkpoints',
  title: 'Checkpoints: save after every step, resume by thread id',
  desc: 'IT-help thread chat-7f3a, request "Reset the password for the lobby kiosk account". Six steps left to right: 1 agent plans, 2 tool checks the ticket, 3 approval calls interrupt() and the run pauses, then a gap marked "waits overnight; server redeployed", 4 resume after IT security approves, 5 tool resets the kiosk password, 6 agent answers. Under each step a checkpoint c1 to c6 is written to one durable checkpointer (Postgres) under thread_id chat-7f3a. Red note: if the process crashes during step 5, invoke(None, config) reloads c4 and retries only step 5, so the reset tool must be safe to repeat. Yellow note: Command(resume="approve") answers interrupt(); the paused node re-runs from its first line, so side effects placed before interrupt() run twice. Bottom: a separate store, long-term and across threads, holds "emp-4411: laptop = MacBook since November 2026" and is read by threads chat-7f3a and chat-91bc.',
  width: 840,
  height: 610,
  draw(k) {
    k.title('Checkpoints: save after every step, resume by thread id',
      'IT-help thread chat-7f3a: “Reset the password for the lobby kiosk account.”', { size: 22 });

    const W = 106, H = 70, Y = 124;
    const xs = [32, 150, 268, 466, 584, 702];
    const steps = [
      { tone: 'orange', label: '① agent', sub: 'plans' },
      { tone: 'blue', label: '② tool', sub: 'checks ticket' },
      { tone: 'yellow', label: '③ approval', sub: 'interrupt()' },
      { tone: 'green', label: '④ resume', sub: 'approved' },
      { tone: 'blue', label: '⑤ tool', sub: 'resets kiosk' },
      { tone: 'orange', label: '⑥ agent', sub: 'answers' },
    ];
    steps.forEach((s, i) => {
      k.box(xs[i], Y, W, H, { tone: s.tone, label: s.label, sub: s.sub, size: 16, subSize: 15, subColor: k.INK });
      const cx = xs[i] + W / 2;
      k.arrow(cx, Y + H + 2, cx, 222, { color: k.TONES.teal.stroke, width: 1.8 });
      k.chip(cx, 224, 'c' + (i + 1), { tone: 'teal', size: 15, h: 28, w: 46, anchor: 'middle' });
      k.arrow(cx, 254, cx, 274, { color: k.TONES.teal.stroke, width: 1.8 });
    });

    // The overnight pause between ③ and ④.
    k.line(420, 116, 420, 202, { color: k.TONES.red.stroke, width: 2, dashed: true });
    k.text(420, 100, 'waits overnight; server redeployed', { size: 15, weight: 650, anchor: 'middle', color: k.TONES.red.text });

    k.box(30, 276, 780, 52, { tone: 'teal', label: 'Checkpointer (Postgres): every snapshot saved under thread_id = chat-7f3a', size: 16 });

    k.note(30, 348, 384, 100,
      'invoke(None, config) reloads c4 and\nretries only ⑤. So the reset tool\nmust be safe to repeat.',
      { tone: 'red', title: 'Crash during ⑤?', size: 15 });
    k.note(426, 348, 384, 100,
      'Command(resume="approve") continues.\nThe paused node re-runs from line 1:\nside effects before interrupt() run twice.',
      { tone: 'yellow', title: 'Answering interrupt()', size: 15 });

    // A separate long-term store shared across threads.
    k.chip(32, 482, 'thread chat-7f3a', { tone: 'gray', size: 15, h: 30, mono: true });
    k.chip(32, 532, 'thread chat-91bc', { tone: 'gray', size: 15, h: 30, mono: true });
    const st = k.box(330, 474, 480, 96, { tone: 'teal', label: 'Store: long-term, across threads', sub: 'emp-4411: laptop = MacBook (since Nov 2026)', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(214, 497, st.x - 2, 508, { color: k.TONES.teal.stroke, width: 1.8 });
    k.arrow(214, 547, st.x - 2, 536, { color: k.TONES.teal.stroke, width: 1.8 });
  },
};
