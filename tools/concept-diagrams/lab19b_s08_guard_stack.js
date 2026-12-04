// Ch 19b §8.2 — the guard stack around any AgentLoop, as a chain of responsibility. Top to bottom:
// input guards (max_length, injection heuristics + a pluggable classifier, pii_mask), the model,
// the tool guard (the §3.2 policy, short arguments with no links, output capped and wrapped as
// data, scanned), the tool itself (user from the session, ownership check), the output guards
// (no_secrets + citations_exist, then link_allow_list + pii_mask), and the reply. Right column:
// what happens on a hit. A block returns stop "blocked" with a safe reply and logs the reason.
const ROWS = [
  { label: 'Input · max_length', sub: 'over 4,000 characters?', tone: 'blue',
    hit: { label: 'block', sub: 'stop: blocked + safe reply', tone: 'red' } },
  { label: 'Input · injection checks', sub: 'known phrasings, then a pluggable classifier', tone: 'blue',
    hit: { label: 'block', sub: 'a guard that errors blocks too', tone: 'red' } },
  { label: 'Input · pii_mask', sub: 'emails and phone numbers become placeholders', tone: 'blue',
    hit: { label: 'rewrite', sub: 'the chain goes on', tone: 'yellow' } },
  { label: 'Model', sub: 'proposes an answer or a tool call; never decides', tone: 'orange', hit: null },
  { label: 'Tool guard · guardTools', sub: '§3.2 policy; short args, no links; cap, wrap, scan', tone: 'red',
    hit: { label: 'error the model reads', sub: 'or the planted text is removed', tone: 'red' } },
  { label: 'Tool runs', sub: 'user from the session; checks ownership itself', tone: 'teal', hit: null },
  { label: 'Output · no_secrets, citations_exist', sub: 'keys, the canary; only ids it actually read', tone: 'blue',
    hit: { label: 'block', sub: 'stop: blocked + safe reply', tone: 'red' } },
  { label: 'Output · link_allow_list, pii_mask', sub: 'exact hosts only; mask personal data', tone: 'blue',
    hit: { label: 'rewrite', sub: 'reply and stored history', tone: 'yellow' } },
];

module.exports = {
  name: 'lab19b_s08_guard_stack',
  title: 'The guard stack around the IT-help agent',
  desc: 'The guards around any agent loop, top to bottom, with what happens on a hit in a right-hand column. The employee message first meets the input guards: max_length blocks anything over 4,000 characters; the injection checks run known phrasings and then a pluggable classifier, and block on a hit, and a guard that errors blocks too; pii_mask turns emails and phone numbers into placeholders and the chain goes on. The model only proposes an answer or a tool call. The tool guard keeps the section 3.2 allow, ask or deny policy, rejects long arguments and links with an error the model reads, caps the tool output, wraps it as data and scans it, removing planted instructions. The tool runs with the user taken from the session and checks ownership itself, and a loop arrow goes back to the model. Then the output guards: no_secrets and citations_exist block keys, the canary token and article ids the agent never read; link_allow_list and pii_mask rewrite the reply and the stored history. A block returns stop blocked with a safe reply and logs the reason. Then the reply is sent.',
  width: 860,
  height: 880,
  draw(k) {
    k.title('The guard stack around the IT-help agent',
      'A chain of responsibility: each guard allows, rewrites or blocks. A block stops the chain.', { size: 22 });

    const LX = 104, LW = 462, HX = 588, HW = 248;
    const RH = 56, GAP = 18, TOP = 176;

    k.text(LX, 106, 'Guard — what it checks', { size: 16, weight: 700, color: k.MUTED });
    k.text(HX + HW / 2, 106, 'On a hit', { size: 16, weight: 700, color: k.MUTED, anchor: 'middle' });

    const msgBox = k.box(LX, 122, LW, 38, { tone: 'blue', label: 'Employee message', size: 16, r: 19 });
    k.arrow(LX + LW / 2, msgBox.bottom, LX + LW / 2, TOP, { color: k.TONES.blue.stroke });

    const ys = [];
    ROWS.forEach((row, i) => {
      const y = TOP + i * (RH + GAP);
      ys.push(y);
      k.box(LX, y, LW, RH, { tone: row.tone, label: row.label, sub: row.sub, size: 17, subSize: 15, subColor: k.INK });
      if (row.hit) {
        k.box(HX, y, HW, RH, { tone: row.hit.tone, label: row.hit.label, sub: row.hit.sub, size: 16, subSize: 14, subColor: k.INK });
        k.arrow(LX + LW + 2, y + RH / 2, HX - 2, y + RH / 2, { color: k.TONES[row.hit.tone].stroke, width: 2, dashed: true });
      }
      if (i < ROWS.length - 1) k.arrow(LX + LW / 2, y + RH, LX + LW / 2, y + RH + GAP, { color: '#4b5563' });
    });

    const toolY = ys[5] + RH / 2, modelY = ys[3] + RH / 2;
    k.arrow(LX - 2, toolY, LX - 2, modelY, { color: k.TONES.orange.stroke, width: 2.4, bend: 90, label: 'loop', labelSize: 14 });

    const lastBottom = ys[ROWS.length - 1] + RH;
    const replyY = lastBottom + 22;
    k.arrow(LX + LW / 2, lastBottom, LX + LW / 2, replyY, { color: k.TONES.green.stroke });
    k.box(LX, replyY, HX + HW - LX, 42, { tone: 'green', label: 'Reply to the employee', size: 16, weight: 650 });

    k.text(430, replyY + 42 + 30, 'Identity and ownership live inside the tools, so they hold even when every classifier misses.', { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });
  },
};
