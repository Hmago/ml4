// Ch 19c §6.1 An agentic workflow: an access request with deterministic, AI and human steps.
// The path is fixed; only two steps reason, and the sensitive branch waits for a person.
module.exports = {
  name: 'ms19c_s6_step_types',
  title: 'An agentic workflow: a fixed path, AI only where needed',
  desc: "An access-request workflow: a form trigger, an AI step that classifies the request, and a rule asking if the system is sensitive. If yes, the manager approves. Then access is granted through a connector, an agent step drafts the reply, and the employee is notified in Teams.",
  width: 850,
  height: 420,
  draw(k) {
    const T = k.TONES;
    k.title('An agentic workflow: a fixed path, AI only where needed', null, { size: 22 });
    k.legend(32, 82, [
      { tone: 'green', label: 'deterministic' },
      { tone: 'violet', label: 'AI or agent' },
      { tone: 'red', label: 'human' },
      { tone: 'yellow', label: 'rule' },
    ], { size: 15 });

    const W = 180, H = 84, X = [20, 230, 440, 650], Y1 = 120, Y2 = 280;
    const trig = k.box(X[0], Y1, W, H, { tone: 'green', label: 'Trigger', sub: 'access request\nform submitted', size: 17, subSize: 15 });
    const cls = k.box(X[1], Y1, W, H, { tone: 'violet', label: 'AI step', sub: 'classify the\nrequest', size: 17, subSize: 15 });
    const sens = k.box(X[2], Y1, W, H, { tone: 'yellow', label: 'Sensitive', sub: 'system?', size: 17, subSize: 17, subColor: T.yellow.text });
    const appr = k.box(X[3], Y1, W, H, { tone: 'red', label: 'Human step', sub: 'manager\napproves', size: 17, subSize: 15 });
    const grant = k.box(X[2], Y2, W, H, { tone: 'green', label: 'Grant access', sub: 'via the\nconnector', size: 17, subSize: 15 });
    const draft = k.box(X[1], Y2, W, H, { tone: 'violet', label: 'Agent step', sub: 'draft the reply,\nupdate the ticket', size: 17, subSize: 15 });
    const notify = k.box(X[0], Y2, W, H, { tone: 'green', label: 'Notify', sub: 'message the\nemployee in Teams', size: 17, subSize: 15 });

    k.arrow(trig.right + 2, Y1 + H / 2, cls.x - 2, Y1 + H / 2);
    k.arrow(cls.right + 2, Y1 + H / 2, sens.x - 2, Y1 + H / 2);
    k.arrow(sens.right + 2, Y1 + H / 2, appr.x - 2, Y1 + H / 2, { label: 'yes', labelSize: 15, labelDy: -18 });
    k.arrow(sens.cx, sens.bottom + 2, grant.cx, grant.y - 2, { label: 'no', labelSize: 15 });
    k.arrow(appr.cx, appr.bottom + 2, grant.right + 2, grant.y + 24, { label: 'approved', labelSize: 15, labelDx: 18 });
    k.arrow(grant.x - 2, Y2 + H / 2, draft.right + 2, Y2 + H / 2);
    k.arrow(draft.x - 2, Y2 + H / 2, notify.right + 2, Y2 + H / 2);

    k.text(425, 398, 'Same path every run. Two steps reason; the sensitive branch waits for a person.', { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });
  },
};
