// Ch 19b §9.3 — HLD of an internal LLM gateway for the 6,000-person company: apps call one
// OpenAI-style API; every request runs eight steps (auth → policy → quota → redact → cache →
// route + fallback → adapters → meter); state lives in side stores; providers below.
module.exports = {
  name: 'lab19b_s09_gateway',
  title: 'An internal LLM gateway: one API for every team, eight steps per request',
  desc: 'High-level design of an internal LLM gateway. At the top, four apps (the IT-help assistant, the PR-review agent, on-call triage and an HR policy bot) call one OpenAI-style API using model aliases such as fast and smart. Inside the gateway, which is stateless with at least two instances per region, every request runs eight steps from top to bottom. 1 Auth: a team key, stored hashed, or an SSO token resolves to a team. 2 Policy: which aliases the team may use, and which providers its data class allows. 3 Quota, built in section 9.3: requests per minute and a monthly USD budget, reserved before the call and settled after. 4 Redact, from section 8.2: secrets and personal data, by the team\'s data class. 5 Cache, from section 9.1: exact match scoped per team, semantic only when a team opts in. 6 Route and fallback, from section 9.2: alias to model, cheap first, a circuit breaker per provider, then the next provider. 7 Adapters and streaming: one request format to each provider\'s API. 8 Meter and log: a usage event with team, model, tokens, USD and latency. Side stores on the right: a config database with teams, hashed keys, aliases and limits (used by steps 1 and 2); shared counters in Redis for requests and spend (step 3); the cache store with TTLs (step 5); and usage and traces, which feed cost per team, added latency, 429s, hit rate and alerts (step 8). At the bottom, three providers: OpenAI with gpt-6-luna and gpt-6.2-sol; a second region or provider used for fallback under the same data rules; and a self-hosted model for confidential data only.',
  width: 860,
  height: 810,
  draw(k) {
    k.title('An internal LLM gateway: one API, eight steps per request',
      'Stateless instances; counters, config and usage live in shared stores.', { size: 22 });

    // Apps.
    const apps = ['IT-help assistant', 'PR-review agent', 'On-call triage', 'HR policy bot'];
    const AW = 182, AG = 22, AX = 32 + (796 - (4 * AW + 3 * AG)) / 2;
    const appBoxes = apps.map((a, i) => k.box(AX + i * (AW + AG), 92, AW, 42, { tone: 'blue', label: a, size: 16 }));
    const BUS = 156;
    appBoxes.forEach(b => k.line(b.cx, b.bottom, b.cx, BUS, { color: '#4b5563', width: 2.2 }));
    k.line(appBoxes[0].cx, BUS, appBoxes[3].cx, BUS, { color: '#4b5563', width: 2.2 });

    // Gateway pipeline.
    const GX = 32, GY = 196, GW = 568, STEP = 56, SH = 48;
    const steps = [
      ['① Auth', 'team key (hashed) or SSO token → team', 'gray'],
      ['② Policy', 'allowed aliases · data class → providers', 'gray'],
      ['③ Quota (§9.3)', 'requests a minute + USD a month: reserve, settle', 'yellow'],
      ['④ Redact (§8.2)', 'secrets and personal data, by data class', 'red'],
      ['⑤ Cache (§9.1)', 'exact, scoped per team; semantic on opt-in', 'teal'],
      ['⑥ Route + fallback (§9.2)', 'alias → model · cheap first · breaker · next provider', 'violet'],
      ['⑦ Adapters + stream', "one request format → each provider's API", 'blue'],
      ['⑧ Meter + log', 'usage event: team, model, tokens, USD, latency', 'green'],
    ];
    k.group(GX, GY, GW, steps.length * STEP + 30, { tone: 'gray', label: 'LLM gateway — every request, top to bottom', labelSize: 15 });
    k.arrow(GX + GW / 2, BUS, GX + GW / 2, GY - 12);
    k.text(GX + GW / 2 + 14, (BUS + GY - 12) / 2, 'one OpenAI-style API · aliases fast / smart', { size: 14, weight: 600, color: '#4b5563' });
    const boxes = steps.map(([label, sub, tone], i) =>
      k.box(GX + 16, GY + 22 + i * STEP, GW - 32, SH, { tone, label, sub, size: 16, subSize: 14, subColor: k.INK }));

    // Side stores.
    const SX = 628, SW = 200;
    const store = (i, label, sub, tone) => {
      const y = GY + 22 + i * STEP;
      return k.box(SX, y, SW, STEP + SH, { tone, label, sub, size: 16, subSize: 14, subColor: k.INK });
    };
    const s1 = store(0, 'Config DB', 'teams, hashed keys,\naliases, limits', 'white');
    const s2 = store(2, 'Counters (Redis)', 'requests and spend,\nshared by instances', 'yellow');
    const s3 = store(4, 'Cache store', 'answers with TTLs', 'teal');
    const s4 = store(6, 'Usage + traces', 'cost per team, added ms,\n429s, hit rate → alerts', 'green');
    const link = (b, s) => k.arrow(b.right + 2, b.cy, s.x - 2, b.cy, { color: '#6b7280', dashed: true, width: 1.8 });
    link(boxes[0], s1);
    link(boxes[2], s2);
    link(boxes[4], s3);
    link(boxes[7], s4);

    // Providers.
    const PY = 720, PW = 252, PG = 20, PX = 32 + (796 - (3 * PW + 2 * PG)) / 2;
    const prov = [
      ['OpenAI', 'gpt-6-luna · gpt-6.2-sol', 'orange'],
      ['Second region or provider', 'fallback, same data rules', 'orange'],
      ['Self-hosted model', 'confidential data only', 'orange'],
    ];
    prov.forEach(([label, sub, tone], i) => k.box(PX + i * (PW + PG), PY, PW, 60, { tone, label, sub, size: 16, subSize: 14 }));
    const gb = GY + steps.length * STEP + 30;
    k.arrow(GX + GW / 2, gb + 2, GX + GW / 2, PY - 2, { label: 'step ⑦ calls one provider', labelSize: 14 });
  },
};
