// Q5 — what a token is: one sentence split into tokens (a rare word becomes three),
// "strawberry" with its r's hidden inside tokens, and the rule of thumb. Splits are
// illustrative; real tokenizers differ in detail.
const CYCLE = ['blue', 'violet', 'orange', 'green', 'teal', 'yellow'];
module.exports = {
  name: 'llm17_q5_tokens',
  title: 'Text becomes tokens',
  desc: 'The sentence "The cat sat on the unbelievably soft mat." is split into 11 tokens: The, cat, sat, on, the, un, believ, ably, soft, mat and the full stop. Common words are one token each; the rare word "unbelievably" becomes three tokens, so 8 words make 11 tokens. Below, "strawberry" becomes three tokens, str, aw and berry, so its three r\'s are hidden inside tokens, which is why letter-counting questions are hard. Rule of thumb: one token is about 4 characters or three quarters of a word, and price, speed and the context limit are all counted in tokens.',
  width: 840,
  height: 440,
  draw(k) {
    k.title('Text becomes tokens', 'Common words are one token. Rare words split into pieces. (Splits are illustrative.)', { size: 22 });

    k.box(32, 104, 420, 44, { tone: 'white', label: 'The cat sat on the unbelievably soft mat.', size: 17, weight: 500 });
    k.text(472, 126, '8 words → 11 tokens', { size: 17, weight: 700, color: k.TONES.green.text });
    k.arrow(242, 152, 242, 186, { width: 2.2 });
    k.text(254, 169, 'tokenizer', { size: 15, weight: 600, color: k.MUTED });

    const list = ['The', 'cat', 'sat', 'on', 'the', 'un', 'believ', 'ably', 'soft', 'mat', '.'];
    const chips = k.tokens(32, 190, list.map((label, i) => ({ label, tone: CYCLE[i % CYCLE.length] })), { size: 18, h: 44, gap: 9 });
    k.brace(chips[5].x, chips[7].right, chips[7].bottom + 8, '1 rare word → 3 tokens', { size: 15 });
    k.text(32, 310, 'strawberry', { size: 18, weight: 700, mono: true });
    k.arrow(160, 310, 196, 310, { width: 2.2 });
    k.tokens(204, 288, [{ label: 'str', tone: 'blue' }, { label: 'aw', tone: 'violet' }, { label: 'berry', tone: 'orange' }], { size: 18, h: 44, gap: 9, mono: true });
    k.text(440, 310, 'its 3 r’s are hidden inside tokens,\nso “count the r’s” is hard', { size: 16, color: k.TONES.red.text });

    k.note(32, 362, 776, 62,
      'Rule of thumb: 1 token ≈ 4 characters ≈ ¾ of a word, so 1,000 words ≈ 1,300 tokens.\nPrice, speed and the context limit are all counted in tokens.',
      { tone: 'yellow', size: 16 });
  },
};
