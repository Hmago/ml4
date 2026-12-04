// Ch 18 §8.2 — agent memory as a 2-axis map: WHAT it holds (the four CoALA kinds:
// working, semantic, episodic, procedural) and WHERE it lives (context window,
// the thread's checkpoint, the long-term store, the system prompt / skills).
// Replaces the REGENERATE verdict on agent18x_agentmemory_ai.png (image-review-18).
module.exports = {
  name: 'ag18_s8_memory_map',
  title: 'Agent memory: what it holds, and where it lives',
  desc: 'A four-row table for the IT-help agent. Row 1, working memory, the task in hand: "Step 3 of 5: client v5.2, gateway OK, error 809 still there"; it lives in the context window and in this thread\'s checkpoint. Row 2, semantic memory, facts: "emp-4411: laptop = MacBook (since November 2026); office: Berlin; likes short answers"; it lives in the long-term store, shared across threads. Row 3, episodic memory, past experiences: "Last month error 809 was fixed by reinstalling the VPN client"; it lives in the long-term store and is found by similarity search. Row 4, procedural memory, how to do things: "Verify identity before any reset; how to fix VPN errors"; it lives in the system prompt and in skills. Footer: the checkpointer holds this thread\'s state (short-term); the store holds facts and episodes across threads (long-term); retrieved memories are hints, not orders.',
  width: 840,
  height: 600,
  draw(k) {
    k.title('Agent memory: what it holds, and where it lives',
      'IT-help agent. Four kinds of memory (CoALA, 2023); short-term = this thread, long-term = across threads.', { size: 22, subSize: 15 });

    const KX = 30, KW = 168, EX = 212, EW = 330, LX = 556, LW = 254;
    k.text(KX + 4, 106, 'Kind', { size: 15, weight: 700, color: k.MUTED });
    k.text(EX + 4, 106, 'Example', { size: 15, weight: 700, color: k.MUTED });
    k.text(LX + 4, 106, 'Lives in', { size: 15, weight: 700, color: k.MUTED });

    const rows = [
      { tone: 'orange', kind: 'Working', what: 'the task in hand', ex: 'Step 3 of 5: client v5.2,\ngateway OK, error 809 still there',
        live: [{ t: 'context window', tone: 'blue' }, { t: 'checkpoint · this thread', tone: 'teal' }] },
      { tone: 'violet', kind: 'Semantic', what: 'facts', ex: 'emp-4411: laptop = MacBook\n(since Nov 2026); office: Berlin;\nlikes short answers',
        live: [{ t: 'store · across threads', tone: 'teal' }] },
      { tone: 'blue', kind: 'Episodic', what: 'past experiences', ex: 'Last month, error 809 was fixed\nby reinstalling the VPN client',
        live: [{ t: 'store · by similarity', tone: 'teal' }] },
      { tone: 'gray', kind: 'Procedural', what: 'how to do things', ex: 'Verify identity before any reset;\nhow to fix VPN errors',
        live: [{ t: 'system prompt', tone: 'yellow' }, { t: 'skill (§8.1)', tone: 'yellow' }] },
    ];

    rows.forEach((r, i) => {
      const y = 122 + i * 94, h = 84;
      k.box(KX, y, KW, h, { tone: r.tone, label: r.kind, sub: r.what, size: 18, subSize: 15, subColor: k.INK });
      k.rect(EX, y, EW, h, { fill: '#ffffff', stroke: '#d1d5db', sw: 1.5, r: 10 });
      k.text(EX + 16, y + h / 2, r.ex, { size: 15, color: k.INK });
      k.rect(LX, y, LW, h, { fill: '#f9fafb', stroke: '#d1d5db', sw: 1.5, r: 10 });
      const n = r.live.length, ch = 30, gap = 8;
      const top = y + (h - (n * ch + (n - 1) * gap)) / 2;
      r.live.forEach((l, j) => k.chip(LX + 14, top + j * (ch + gap), l.t, { tone: l.tone, size: 15, h: ch, padX: 12 }));
    });

    k.note(30, 508, 780, 70,
      'Checkpointer = this thread’s state (short-term).  Store = facts and episodes across threads (long-term).\nRetrieved memories are hints, not orders: check them before acting.',
      { tone: 'yellow', size: 15 });
  },
};
