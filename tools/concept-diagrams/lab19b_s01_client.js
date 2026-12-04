// Ch 19b §1.3 — one model client for every call (Ch 34 L1, Whiteboard 3): callers depend only on the
// ModelClient interface; OpenAIClient adapts the openai SDK's Responses API to it; FakeModel scripts
// replies for tests; LoggedModel is a decorator that implements and wraps any ModelClient and writes
// one JSON line per call. Retries and the timeout live in the SDK, inside the adapter.
module.exports = {
  name: 'lab19b_s01_client',
  title: 'One model client: an interface, an adapter, a fake and a decorator',
  desc: 'Class diagram. On the left, the callers: assistant.ts and run-golden.ts (section 1.4), the agent loop (section 4) and the graders (section 7); their arrows all point at the ModelClient interface, the only thing they depend on. In the centre top, the interface ModelClient with create(req) returning a ModelResponse, and an optional stream(req). Below it, three classes, each with a dashed arrow labelled implements: LoggedModel, a decorator that also wraps any ModelClient (a diamond marks the composition) and appends one JSON line per call to logs/calls.jsonl with model, status, tokens, USD and seconds, failures included; OpenAIClient, the adapter, which maps core items to the Responses API and back, sends store false, an output cap and an effort, prices the call with costUsd, and calls openai SDK 7.65.0 responses.create, whose client has a 30-second timeout and 2 retries; FakeModel, scripted replies with no network and no key, which records every request for tests. The SDK box points to the OpenAI API. Footer, how they are composed: in production, new LoggedModel(new OpenAIClient(), { prompt: "system_v1" }); in tests, new LoggedModel around a FakeModel with scripted replies and an in-memory sink. Later decorators wrap the same interface: cache (section 9.1) and router (section 9.2).',
  width: 860,
  height: 620,
  draw(k) {
    k.title('One model client for every call',
      'Callers see one interface. Adapter, fake and decorators sit behind it.', { size: 22, subSize: 15 });

    // Callers
    const cx0 = 24, cw = 170, ch = 50;
    const callers = [['assistant.ts', '§1.4'], ['run-golden.ts', '§1.4'], ['agent loop', '§4'], ['graders', '§7']];
    const cy = [110, 172, 234, 296];
    callers.forEach(([label, sub], i) =>
      k.box(cx0, cy[i], cw, ch, { tone: 'gray', label, sub, size: 15, subSize: 13 }));

    // Interface
    const I = k.box(330, 104, 360, 92, { tone: 'violet', label: '«interface» ModelClient', sub: 'create(req) → ModelResponse\nstream?(req)', subMono: true, size: 17, subSize: 14, sw: 2.5 });
    cy.forEach(y => k.arrow(cx0 + cw + 2, y + ch / 2, I.x - 2, I.cy, { color: '#9ca3af', width: 1.8 }));

    // Implementations
    const ty = 262, th = 150, tw = 196;
    const L = k.box(250, ty, tw, th, { tone: 'orange', label: 'LoggedModel', sub: 'decorator: implements\nand wraps a ModelClient\none JSON line per call\n→ logs/calls.jsonl\nfailures included', size: 16, subSize: 13 });
    const A = k.box(462, ty, tw, th, { tone: 'blue', label: 'OpenAIClient', sub: 'adapter: Item[] ↔\nResponses API\nstore: false · cap · effort\ncostUsd per call', size: 16, subSize: 13 });
    const F = k.box(674, ty, 166, th, { tone: 'green', label: 'FakeModel', sub: 'test double:\nscripted replies\nno network, no key\nrecords requests', size: 16, subSize: 13 });
    [L, A, F].forEach(b => k.arrow(b.cx, b.y - 2, Math.min(Math.max(b.cx, I.x + 30), I.right - 30), I.bottom + 2,
      { dashed: true, color: k.TONES.violet.stroke, label: 'implements', labelSize: 13 }));

    // Composition: LoggedModel owns an inner ModelClient (diamond at the owner).
    const dx = L.x + 26, dy = L.y;
    k.raw(`<path d="M${dx},${dy} l7,-9 l7,9 l-7,9 z" fill="${k.TONES.orange.stroke}"/>`);
    k.arrow(dx + 7, dy - 10, I.x + 14, I.bottom + 2, { color: k.TONES.orange.stroke, width: 2, label: 'wraps', labelSize: 13, labelDx: -24 });

    // SDK and API under the adapter
    const S = k.box(462, 458, 180, 62, { tone: 'white', label: 'openai 7.65.0', sub: 'timeout 30 s · 2 retries', size: 15, subSize: 13 });
    k.arrow(S.cx, A.bottom + 2, S.cx, S.y - 2, { color: k.TONES.blue.stroke, label: 'responses.create', labelSize: 13 });
    const api = k.box(690, 458, 150, 62, { tone: 'gray', label: 'OpenAI API', sub: 'network, key, USD', size: 15, subSize: 13, dashed: true });
    k.arrow(S.right + 2, S.cy, api.x - 2, api.cy, { color: '#6b7280' });
    k.box(250, 458, tw, 62, { tone: 'yellow', label: 'later decorators', sub: 'cache §9.1 · router §9.2', size: 15, subSize: 13, dashed: true });

    // Composition footer
    k.note(24, 544, 816, 60,
      'In production:  new LoggedModel(new OpenAIClient(), { prompt: \'system_v1\' })\nIn tests:  new LoggedModel(new FakeModel([\'Restart the VPN client.\']), { sink })',
      { tone: 'gray', size: 14 });
  },
};
