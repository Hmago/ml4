# Chapter 17 — How LLMs Work

An LLM does one thing: it reads text and guesses the next small piece, again and again. This chapter follows one prompt, "The capital of France is", through the model, then shows how training made the model good at that guess.

## How to use this chapter

| Sections | What they cover | Level | Time |
|---|---|---|---|
| 1–5 | how an LLM works, and how it is trained | **Core** — read in order | ≈ 2.5 h |
| 6–8 | modern upgrades, training at scale, post-training maths | **Deeper** — interview depth | ≈ 1 h |
| 9 | numbers, papers and takeaways | Revision | 10 min |

- **Every topic follows one pattern:** **In short** (one line) → a picture → how it works → key points → an example → one **Gotcha**.
- **Each section starts with a map** of its topics, what each one adds, and how they connect.
- **No jumping ahead.** A reference like §3.2 points back to a topic you have already read.
- **You need:** vectors and the dot product ([Ch 06](#content/06_math_fundamentals)), and what a neural network is ([Ch 14](#content/14_neural_networks)).
- **Next:** build apps in [Ch 17b](#content/17b_llm_applications), run models at scale in [Ch 17c](#content/17c_llm_systems), today's models in [Ch 20](#content/20_2026_landscape).

![The whole chapter on one map. Top row: your prompt "What is the capital of France?" goes to the tokenizer (§2.2), embeddings (§2.4) and the Transformer repeated L times (§3.1 to §3.6), which gives next-token odds such as " Paris" 0.92 (§4.1). Sampling picks a token (§4.2), it is appended to the text (§4.3) and the loop repeats until it stops; the KV cache reuses past keys and values (§4.4). A note: stateless, window = input + output tokens, knowledge frozen at the cutoff (§4.5). Bottom band: the weights come from training — pre-training (§5.2), SFT (§5.4), preference tuning (§5.5), RL for reasoning (§5.6).](diagrams/llm17_map.svg)

*The whole chapter on one page. Your prompt is read once, then the model loops — predict, pick, append — until it stops. The tag on each box is the section that teaches it.*

---

## 1 · The Big Idea

Before any maths: what an LLM actually does, why size matters, and where it breaks. Every later section explains one of these three ideas in more depth.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 1.1 | What an LLM does | the next-token loop behind every answer | Core |
| 1.2 | What makes a model "large" | parameters, and the memory they need | Core |
| 1.3 | What LLMs are good at, and where they fail | strengths, limits and why it hallucinates | Core |

**How they connect:** 1.1 is the loop at the heart of every LLM; 1.2 is the size of the machine that runs it; 1.3 is what that loop can and can't do.

### 1.1 What an LLM does

**In short:** It guesses the next piece of text, adds it, and guesses again.

![The prompt "The capital of France is" goes into the LLM in one pass. The LLM gives every token in its vocabulary a probability: " Paris" 0.92, " Lyon" 0.03, " a" 0.02, " the" 0.01, all others together 0.02. " Paris" is picked and appended, and the loop predicts again.](diagrams/llm17_s1_next_token.svg)

*Nothing is looked up. The model scores every token it knows; " Paris" wins, is added, and the loop runs again.*

**How it works:** The model never plans a whole sentence. At each step it looks at all the text so far and asks "what usually comes next?". Because it learned from so much text, a good guess often needs grammar, facts and some reasoning — so the guesses add up to useful answers. Chat, translation and code are all this one loop.

- **Token:** a small piece of text — a word, part of a word, or a symbol.
- **The loop:** read the text so far → give every token a probability → pick one → add it → repeat.
- **Autoregressive** is the formal name for this loop: each new token depends on the ones before it.
- **No labels needed:** every sentence is a free quiz. Hide the next word, then guess it. This is **self-supervised** learning.
- **Autocomplete at huge scale:** your phone looks at the last few words. An LLM reads the whole chat and learned from trillions of words.

**Example:** "The capital of France is" → " Paris" → "." → stop. Three trips round the loop.

> **Gotcha:** "Next word" really means next *token*. A rare word like "unbelievably" can be three tokens.

### 1.2 What makes a model "large"

**In short:** Its number of **parameters** — the numbers it learned. More parameters store more patterns, but need more memory and compute.

![Memory for the weights alone, at 2 bytes per parameter, each box one 80 GB GPU: 8B parameters need 16 GB, one GPU 20% full; 70B need 140 GB, two GPUs; 405B need 810 GB, eleven GPUs. Generation and training need more on top.](diagrams/llm17_s1_weights_memory.svg)

*Weights alone, at 2 bytes per parameter: an 8B model fits on one 80 GB GPU; a 405B model needs eleven.*

- **Parameter** (or **weight**): one learned number, such as 0.0137.
- **Size names:** "8B" means 8 billion parameters. Small models: 1–10B. Big ones: 70B to over 1 trillion.
- **Memory rule:** parameters × 2 bytes. 8B → 16 GB. 70B → 140 GB.
- **Bigger helps, at a price:** bigger models trained on more data make fewer mistakes, but each step up costs much more.

> **Gotcha:** Size is not everything. A well-trained 8B model today beats the 175B GPT-3 of 2020 on many tests.

### 1.3 What LLMs are good at, and where they fail

**In short:** It is great with language and patterns. It fails when it must be exactly right, stay up to date, or finish long chains of steps.

![Bar chart of the chance that a whole task succeeds when each step is right 95% of the time: 1 step 95%, 5 steps 77%, 10 steps 60%, 20 steps 36%, 50 steps 8%.](diagrams/llm17_s1_compounding.svg)

*A step that is right 95% of the time sounds safe. Chain 20 of them, where any slip breaks the task, and it works only about one time in three.*

| Good at | Weak at | Why |
|---|---|---|
| writing, summarising, translating | recent events | its knowledge stops at a **cutoff date** |
| explaining, answering questions | knowing when it is wrong | it writes what *sounds* likely, not what is checked |
| code and step-by-step reasoning | exact maths, counting letters | it sees chunks of text (tokens), not letters one by one |
| following instructions | long tasks with many steps | small errors add up (see the chart) |

- **Hallucination:** a confident answer that is false. It comes from training itself: the model is rewarded for text that *sounds* right, and most tests reward a guess over "I don't know".
- **Stateless:** the model remembers nothing between calls. Your app sends the whole chat every time.
- **Fixes live outside the model:** look facts up, use tools for maths, allow "I don't know". How: [Ch 17b](#content/17b_llm_applications).

> **Gotcha:** Likely is not the same as true. A fluent answer is not a checked answer.

---

## 2 · From Text to Numbers

A neural network only works with numbers. This section turns your text into numbers the Transformer can use: first into tokens, then into vectors.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 2.1 | The journey inside the model | the four steps from text to next-token scores | Core |
| 2.2 | Tokens | the pieces text is split into, and why they set the cost | Core |
| 2.3 | How BPE builds the vocabulary | how the list of tokens is learned | Deeper |
| 2.4 | Embeddings | how each token becomes a vector of meaning | Core |

**How they connect:** 2.1 is the overview of all four steps. 2.2–2.3 explain step 1 (tokenize); 2.4 explains step 2 (embed). Steps 3 and 4 are sections 3 and 4.

### 2.1 The journey inside the model

**In short:** Four steps: split the text into tokens → turn each token into a vector → refine the vectors in many blocks → score the next token.

![The prompt "What is the capital of France?" passes four steps in a row. 1, Tokenize: text becomes 7 token ids; shape 7. 2, Embed: each id becomes a vector of d numbers; shape 7 × d. 3, Transformer, repeated L times: tokens share information and each vector is refined; shape still 7 × d. 4, Score: the last token's vector becomes one score for every token in the vocabulary; shape V. The top token, " Paris", is picked and appended to the text, and the loop runs again.](diagrams/llm17_s2_journey.svg)

*Seven tokens in; one score for every vocabulary token out; then the loop runs again.*

- **d** = numbers per vector (768 in GPT-2 small). **V** = vocabulary size (50,257). **L** = number of blocks (12).
- **Only the last vector** is used to guess the next token.

> **Gotcha:** The shape stays n × d through every block. That is why blocks can be stacked like Lego.

### 2.2 Tokens

**In short:** A token is a common chunk of text. The model knows a fixed list of them, called its **vocabulary**.

![The sentence "The cat sat on the unbelievably soft mat." is split into 11 tokens: The, cat, sat, on, the, un, believ, ably, soft, mat and the full stop. Common words are one token each; the rare word "unbelievably" becomes three tokens, so 8 words make 11 tokens. Below, "strawberry" becomes three tokens, str, aw and berry, so its three r's are hidden inside tokens, which is why letter-counting questions are hard. Rule of thumb: one token is about 4 characters or three quarters of a word, and price, speed and the context limit are all counted in tokens.](diagrams/llm17_q5_tokens.svg)

*8 words become 11 tokens. "strawberry" hides its r's inside bigger tokens.*

**How it works:** A tokenizer holds a fixed list of pieces. It splits your text into pieces from that list, then swaps each piece for its number, its **token id**. The model only ever sees these ids — never letters.

- **A leading space** is usually part of the token, so " cat" and "cat" are different tokens.
- **Code, numbers and non-English text** need more tokens per word.
- **Vocabulary size:** about 50K–260K tokens. GPT-2 has 50,257; Llama 3 has 128,256.
- **Why it matters:** you pay per token, you wait per token, and the size limit is counted in tokens.

> **Gotcha:** Token counts differ between models. The same text can cost a different number of tokens on another model.

### 2.3 How BPE builds the vocabulary

**In short:** **Byte-pair encoding (BPE)** starts from single characters and keeps merging the most common neighbouring pair into a new token.

![BPE on a toy text with two words, "newest" 6 times and "widest" 3 times. Start: every word is single letters. Merge 1: e + s, seen 9 times, becomes "es". Merge 2: es + t, seen 9 times, becomes "est". Merges 3 to 5: n + e, then ne + w, then new + est, seen 6 times each, make "newest" one token. Result: "newest" is one token, and "widest" is w, i, d and est, reusing the shared ending "est".](diagrams/llm17_s2_bpe_merges.svg)

*Frequent pairs merge first. After 5 merges, "newest" is one token and "widest" reuses "est".*

1. **Start:** every word is a list of single characters.
2. **Count** every neighbouring pair in the training text.
3. **Merge** the most common pair into one new token.
4. **Repeat** until the vocabulary is big enough, for example 50K.

- **Byte-level BPE** starts from the 256 possible bytes, so it can write any text: emoji, any language. No word is ever "unknown".
- **Special tokens** mark structure: start, end, and who is speaking in a chat.

> **Gotcha:** A tokenizer trained mostly on English splits other languages into more tokens. The same sentence costs more.

### 2.4 Embeddings

**In short:** An **embedding** is a list of numbers (a vector) that stands for a token's meaning. Similar meanings get vectors that point the same way.

![Left: a toy embedding table E with 6 rows (king, queen, man, woman, dog, cat) and 4 columns; the id of "king" picks its row. Right, drawn to scale: king and queen are 36 degrees apart, cosine 0.807; king and dog are 86 degrees apart, cosine 0.065.](diagrams/llm17_s2_cosine.svg)

*king and queen point almost the same way; king and dog are nearly at right angles.*

**How it works:** During training, every row of the table is nudged so the model predicts better. Words used in similar places — "king" and "queen", "Paris" and "Rome" — end up with similar rows. Nobody tells the model what the numbers mean; meaning comes from how words are used.

- **A lookup table:** one row per token, V rows × d numbers. The token id picks its row.
- **Learned, not hand-made:** the numbers start random and are tuned in training.
- **Cosine similarity** measures how closely two vectors point the same way: 1 = same direction, 0 = unrelated.
- **The catch:** "bank" gets the *same* row in "river bank" and "bank loan". The Transformer fixes that next.

> **Gotcha:** These token embeddings live *inside* the LLM. Search uses a separate **embedding model** that makes one vector per sentence ([Ch 17b](#content/17b_llm_applications)).

---

## 3 · The Transformer

The **Transformer** is the network inside every modern LLM: a tall stack of identical **blocks**. In each block, tokens first share information (**attention**), then each token is processed on its own (the **feed-forward network**).

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 3.1 | Self-attention | how each token pulls in meaning from the others | Core |
| 3.2 | Query, key and value | the maths of attention, step by step | Core |
| 3.3 | Multi-head attention | several attentions side by side | Core |
| 3.4 | Word order and RoPE | how the model knows which word came first | Core |
| 3.5 | The causal mask | why a token may only look back | Core |
| 3.6 | Inside one Transformer block | attention + FFN + residual adds | Core |
| 3.7 | Why Transformers replaced RNNs | what made this design win | Core |
| 3.8 | Encoder, decoder or both | the three ways to wire the blocks | Core |

**How they connect:** 3.1–3.3 build attention, from the idea to the maths. 3.4–3.5 add the two rules attention needs: word order and no peeking ahead. 3.6 puts everything into one block. 3.7–3.8 step back: why this design won, and its three variants.

### 3.1 Self-attention

**In short:** Each token looks at the other tokens and pulls in what matters to it. So "bank" next to "river" ends up meaning a river bank.

![The word "bank" in "The bank by the river was steep." sends arrows to every other word; arrow thickness shows its attention weight: river 60%, steep 17%, by 8%, and 5% each for The, the and was. Its new vector is the weighted mix, so it now means river bank.](diagrams/llm17_attention_bank.svg)

*"bank" gives most of its attention to "river" and "steep", so it now means a river bank. The weights are made up to show the idea.*

**How it works:** Picture each word asking the room, "who here helps me understand myself?". Every word answers with a relevance score. The word then updates itself with a blend of the most relevant answers. After many layers of this, each vector carries the meaning of its word *in this sentence*.

Three steps, for every token:

1. **Score** every token: how relevant is it to me?
2. **Weigh:** turn the scores into weights that add up to 1 (softmax).
3. **Mix:** take the weighted average of what those tokens offer.

- **Result:** a **contextual vector** — the word's meaning *in this sentence*.
- **All at once:** every token does this at the same time, which suits GPUs.
- **Cost:** n tokens make n × n scores. Double the text → four times the attention work.

**Example:** give each word two features, [money, nature]. "river" = [0, 1] gets weight 0.60; "steep" = [0, 0.8] gets 0.17. New "bank" ≈ 0.60 × [0, 1] + 0.17 × [0, 0.8] = [0, 0.74]: a nature bank.

> **Gotcha:** The figure lets "bank" look both ways, as BERT does. A chat LLM may only look back at earlier tokens (§3.5).

### 3.2 Query, key and value

**In short:** Each token makes three vectors: a **query** (what am I looking for?), a **key** (what do I contain?) and a **value** (what do I pass on?). Queries are matched against keys; the best matches decide whose values get mixed in.

![Worked attention for the token "The" in "The cat sat" with d_k = 4: its query [1, 1, 0, 0] is compared with the keys [1, 1, 0, 0], [0, 1, 1, 0] and [1, 0, 0, 1]; dot products 2, 1, 1; divided by 2 gives 1, 0.5, 0.5; softmax gives 0.452, 0.274, 0.274; the weighted sum of the values [1, 0], [0, 1], [1, 1] is [0.726, 0.548].](diagrams/llm17_qkv_pipeline.svg)

*"The" scores every key, scales, turns the scores into weights and mixes the values.*

**Why three vectors?** One vector would have to do two jobs: say what a word is looking for, and say what it offers. Splitting them lets "it" look for a noun with its query, while "cat" advertises "I am a noun" with its key and passes on what it means with its value.

- **Like a library:** the query is your search, keys are the labels on the books, values are what is inside.
- **Three learned matrices,** $W_Q$, $W_K$ and $W_V$, make q, k and v from each token's vector.
- **Four steps:** score (q · k) → scale (÷ √d_k, where d_k is the length of each query and key) → softmax → weighted sum of the values.
- **Why ÷ √d_k:** with d_k random numbers, a dot product spreads by about √d_k. Big scores make softmax all-or-nothing, and training stalls. Dividing keeps scores near ±1.

$$\text{Attention}(Q, K, V) = \text{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right) V$$

> **Gotcha:** Attention weights are not stored in the model. They are computed fresh for every input; only $W_Q$, $W_K$ and $W_V$ are learned.

### 3.3 Multi-head attention

**In short:** **Multi-head attention** runs several small attentions side by side. Each **head** can follow a different relation, such as "who is *it*?" or "which word is next to me?".

![Multi-head attention with d_model 512 and 8 heads: Q, K and V are each cut into 8 slices of 64; each slice goes to its own head with its own n × n weights; the 8 outputs are joined back to n × 512 and mixed by W_O. Parameters: 4 × 512 × 512 = 1,048,576 for any number of heads.](diagrams/llm17_multi_head.svg)

*Each head attends on its own slice; the results are glued back together and mixed by W_O.*

- **Split:** with d = 512 and 8 heads, each head works on a slice of 64 numbers.
- **Join and mix:** the 8 outputs are joined back into 512 numbers, then mixed by an output matrix, $W_O$.
- **No extra weights:** attention always has 4·d² weights ($W_Q$, $W_K$, $W_V$, $W_O$), whatever the number of heads.
- **Rule of thumb:** head size = d ÷ heads. 64 or 128 is common.

**Example:** the shape walk-through interviewers ask for (n tokens, d = 512, 8 heads):

| Step | Shape |
|---|---|
| input X | n × 512 |
| Q, K, V = X · W | n × 512 each |
| split into heads | 8 × n × 64 |
| scores, one table per head | 8 × n × n |
| weights × V | 8 × n × 64 |
| join heads, then × $W_O$ | n × 512 |

> **Gotcha:** Heads are slices, not copies. More heads make each head narrower, not the layer bigger.

### 3.4 Word order and RoPE

**In short:** Attention alone sees a bag of tokens, so "dog bites man" looks like "man bites dog". A **positional encoding** tells each token where it sits.

![Top: "dog bites man" and "man bites dog" reach attention as the same bag of tokens, so "dog" gets the same vector in both. Bottom: with positions attached, the two "dog" tokens get different vectors.](diagrams/llm17_order_blind.svg)

*Without positions, both sentences are the same bag. With positions, the two "dog"s differ.*

- **2017 way:** add a fixed pattern of sine waves to each embedding, once.
- **Today's way — RoPE (rotary position embedding):** rotate each query and key by an angle that grows with position, in every layer.
- **Why RoPE won:** the position part of the score depends only on the **distance** between two tokens, not on where they sit.

![Three circles for a toy RoPE with 30° per position: query at position 2 and key at position 1 are 30° apart, score cos 30° = 0.866; query at 5 and key at 4 are also 30° apart, score 0.866; query at 4 and key at 1 are 90° apart, score 0.](diagrams/llm17_rope.svg)

*Same vectors and same gap → same score, wherever the pair sits.*

> **Gotcha:** RoPE rotates only queries and keys, never values.

### 3.5 The causal mask

**In short:** When writing, a token may only look at itself and earlier tokens. The **causal mask** hides every later token.

![Three 3 by 3 grids for "The cat sat". Scores plus mask: minus infinity above the diagonal. Causal weights after softmax: The 1, 0, 0; cat 0.378, 0.622, 0; sat 0.307, 0.186, 0.507. No mask, as in an encoder: every row has weights for all three tokens.](diagrams/llm17_causal_mask.svg)

*With the mask, each row sees only the past. Without it (right), "The" and "cat" read from later tokens.*

- **How:** before softmax, set every score for a later token to −∞. Softmax turns −∞ into a weight of 0.
- **In training:** one pass over "The cat sat on the" trains every position at once. Each guesses its next word *without peeking*. This is called **teacher forcing**.
- **In use:** future tokens don't exist yet, so training must match that.

> **Gotcha:** Encoders such as BERT have no causal mask: every token sees every token. Great for understanding, but they can't write left to right.

### 3.6 Inside one Transformer block

**In short:** Two parts, each added back onto the token's vector: **attention** (tokens share information) and a **feed-forward network** (each token is processed alone).

![A Transformer block as a vertical residual stream carrying x of shape n × d_model. A copy goes through Norm and causal multi-head attention (about 4d² parameters) and is added back; another copy goes through Norm and the feed-forward network, d to 4d to d (about 8d² parameters), and is added back. About 12d² parameters per block; the block repeats L times.](diagrams/llm17_block.svg)

*The residual stream runs straight down; each part adds to it, so the shape never changes.*

**How it works:** Picture the **residual stream** as a shared notepad that runs through every block. Each attention layer and FFN reads the notepad, works out a small change, and adds it. Nothing is overwritten, so early information survives to the top — which is why models can stack 100+ blocks.

- **Attention** moves information *between* tokens.
- **Feed-forward network (FFN):** a small two-layer network, d → 4d → d, run on each token separately. It stores much of what the model knows.
- **Residual connection:** output = input + change. Gradients flow straight through, so deep stacks train well.
- **Norm** (LayerNorm or RMSNorm) keeps the numbers in a steady range.
- **Parameters:** ≈ 4d² (attention) + 8d² (FFN) = **12d² per block**.

**Example:** GPT-2 small has d = 768 and 12 blocks. 12 × 768² ≈ 7.1M per block, so ≈ 85M for the blocks. Add the 39M-number embedding table → ≈ 124M parameters.

> **Gotcha:** The block repeats L times: 12 in GPT-2 small, 32 in Llama 3 8B, 126 in Llama 3.1 405B.

### 3.7 Why Transformers replaced RNNs

**In short:** RNNs read one word at a time and slowly forget far-back words. Transformers look at every earlier word directly, and handle all positions in parallel.

![Three rows predicting the word after "The capital of France is". n-gram: a three-word window can't see "capital". RNN or LSTM: one hidden state is passed along word by word, so far words fade and positions can't be trained in parallel. Transformer: the predicting position looks straight at every earlier token, all positions at once; attention cost grows with the square of the text length.](diagrams/llm17_s1_lineage.svg)

*Same guess, three designs. The difference is how much of the past each one can see.*

| Model | How it sees the past | Problem |
|---|---|---|
| n-gram | only the last 2–3 words | can't see "capital" in "The capital of France is" |
| RNN / LSTM | one memory, passed word by word | far words fade; can't train in parallel |
| Transformer | every earlier word, directly | cost grows with n² |

- **Parallel training** on GPUs is the biggest win. It made huge models practical.
- **One hop to any word:** information doesn't have to survive a long chain.

> **Gotcha:** The price is n² work. That is why very long prompts are slow and costly.

### 3.8 Encoder, decoder or both

**In short:** The same blocks, wired three ways. **Encoders** read (every token sees all). **Decoders** write (each token sees only the past). **Encoder-decoders** read one text and write another.

![Three columns built from the same Transformer blocks. Encoder-only, the reader: every token attends to every token; trained to fill a blank; examples BERT. Decoder-only, the writer: each token sees itself and earlier tokens only; trained to predict the next token; examples GPT, Llama, Gemini. Encoder-decoder, the translator: an encoder reads the input, and a causal decoder writes the output using cross-attention; examples T5, Whisper.](diagrams/llm17_s6_three_families.svg)

*Same blocks, three wirings: notice who may see whom in each.*

| Type | Each token sees | Trained to | Good for | Examples |
|---|---|---|---|---|
| Encoder-only | all tokens | fill in a hidden word | search, classification | BERT |
| Decoder-only | earlier tokens | predict the next token | chat, code, almost everything | GPT, Llama, Gemini |
| Encoder-decoder | encoder: all; decoder: past + encoder | turn an input into an output | translation, speech-to-text | T5, Whisper |

- **Decoder-only won:** every position is a training example, the recipe scales well, and any task becomes "continue the text".
- **Cross-attention:** in an encoder-decoder, the decoder's queries read the encoder's keys and values.

> **Gotcha:** "Transformer" does not mean "decoder". BERT is a Transformer too; it just can't write.

---

## 4 · Writing the Answer

The blocks turn your prompt into vectors. This section turns the last vector into a word, repeats that until the answer is done, and shows what makes it fast or slow.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 4.1 | From scores to probabilities | logits and softmax | Core |
| 4.2 | Picking the next token | greedy, temperature, top-k and top-p | Core |
| 4.3 | Prefill and decode | why the first word waits and the rest stream | Core |
| 4.4 | The KV cache | how the model avoids redoing work | Core |
| 4.5 | The context window and chat memory | how much fits, and how a chat "remembers" | Core |

**How they connect:** 4.1–4.2 make one token. 4.3 repeats that into a whole answer. 4.4 makes the repeat cheap. 4.5 sets the limit on how much text fits in one call.

### 4.1 From scores to probabilities

**In short:** The last token's vector becomes one raw score per vocabulary token, called a **logit**. **Softmax** turns the logits into probabilities that add up to 1.

![For "The capital of France is", the last position's vector (4,096 numbers) is multiplied by the unembedding matrix (4,096 × 128,256) to give one logit per token; softmax turns them into probabilities. Eight tokens shown: logits Paris 3.0, Lyon 2.2, Nice 1.6, Rome 1.0, Bern 0.4, pizza −0.5, the −1.5, cat −3.0 become 0.513, 0.231, 0.127, 0.069, 0.038, 0.015, 0.006 and 0.001.](diagrams/llm17_s4_logits.svg)

*Logits can be any number; after softmax every token gets a positive share.*

- **Unembedding:** multiply the last vector (d numbers) by a d × V matrix → V logits.
- **Softmax:** $p_i = e^{z_i} / \sum_j e^{z_j}$. Make every score positive, then divide by the total.
- **Only the gaps matter:** add 10 to every logit and the probabilities stay the same.

**Example:** three tokens with logits Paris 2.0, Lyon 1.0, Nice 0.0. Then e^z = 7.39, 2.72, 1.00, total 11.11. Probabilities: 0.67, 0.24, 0.09.

> **Gotcha:** A logit is not a probability. It can be negative, and logits don't add up to 1.

### 4.2 Picking the next token

**In short:** It **samples** from the probabilities. **Temperature**, **top-k** and **top-p** decide how safe or how creative the pick is.

![The same eight logits at three temperatures. T = 0.5: Paris 0.777, Lyon 0.157, Nice 0.047. T = 1: Paris 0.513, Lyon 0.231, Nice 0.127. T = 2: Paris 0.319, Lyon 0.214, Nice 0.158. The ranking never changes.](diagrams/llm17_s4_temperature.svg)

*Lower temperature gives Paris more; higher temperature spreads the probability out.*

**Why not always take the top token?** Greedy picking is safe but dull, and it can get stuck repeating itself. A little randomness gives more natural, varied text. The settings below control how much randomness, and which tokens are allowed into the draw.

| Setting | What it does | Use for |
|---|---|---|
| **Greedy** (temperature 0) | always take the top token | facts, code, extraction |
| **Temperature** T | divide the logits by T before softmax: T < 1 sharpens, T > 1 flattens; the order never changes | the creativity dial |
| **Top-k** | keep only the k most likely tokens | cut the long tail |
| **Top-p** (nucleus) | keep the fewest tokens whose probabilities add up to p | adapts to how sure the model is |

![Bar chart of next-token probabilities after "The capital of France is" at temperature 1: Paris 0.513, Lyon 0.231, Nice 0.127, Rome 0.069, Bern 0.038, pizza 0.015, the 0.006, cat 0.001. Top-k with k = 3 keeps the three most likely tokens: Paris, Lyon and Nice. Top-p with p = 0.9 keeps tokens until their running total reaches 0.9: 0.513 + 0.231 + 0.127 + 0.069 = 0.94, so it also keeps Rome. The rest are dropped by both. The kept tokens are rescaled to add up to 1, then one is drawn at random.](diagrams/llm17_s4_filters.svg)

*Top-k keeps a fixed number of tokens; top-p keeps tokens until their total reaches p. The rest are dropped.*

- **Beam search** keeps a few candidate answers alive at each step and returns the most likely one it kept. Good for translation; rarely used for chat.

> **Gotcha:** Temperature 0 is not perfectly repeatable on GPUs. Batching and rounding can still change the output.

### 4.3 Prefill and decode

**In short:** In two phases. **Prefill** reads the whole prompt in one parallel pass. **Decode** then writes one token per pass, until a stop token.

![Three forward passes for "The capital of France is". Pass 1, prefill: all 5 prompt tokens computed at once; output "Paris". Pass 2, decode: only "Paris" is computed, earlier work reused; output ".". Pass 3, decode: only "." is computed; output end-of-sequence, so the loop stops.](diagrams/llm17_s4_prefill_decode.svg)

*Only pass 1 reads the whole prompt; each later pass computes just the newest token.*

**Why decode is slow:** To write one token, the GPU must stream every weight — 16 GB for an 8B model — out of memory, then do very little maths with it. Prefill pays that cost once for the whole prompt. So the first token waits for compute; every later token waits for memory.

| Phase | Work | Sets | Limited by |
|---|---|---|---|
| Prefill | all prompt tokens at once | **time to first token** (TTFT) | compute |
| Decode | one token per pass | **tokens per second** | memory reads |

- **It stops** when it writes an end-of-sequence token or hits the max-tokens limit.
- **Long prompt** → slower first token. **Long answer** → longer total wait.
- **Typical speed:** first token in 0.2–2 s, then 30–200 tokens per second.

> **Gotcha:** Decode is slow because every step must read all the weights from memory, not because the maths is hard.

### 4.4 The KV cache

**In short:** While writing, the model saves every earlier token's keys and values. Each new token then computes only its own, instead of redoing the whole text.

![One layer's KV cache during the decode step for ".": rows of keys and values for The, capital, of, France, is and Paris; the new token adds one key row and one value row. Its query scores all 7 keys and mixes all 7 values. For Llama 3 8B the cache costs 128 KiB per token: 896 KiB for these 7 tokens, 1 GiB at 8K tokens, 16 GiB at 128K tokens.](diagrams/llm17_s4_kv_cache.svg)

*Each new token adds one key row and one value row, in every layer.*

**How it works:** In attention (§3.2), a new token's query is matched against the keys of all earlier tokens, then mixes their values. Those keys and values never change once computed, because the causal mask (§3.5) stops old tokens from seeing new ones. So the model stores them once and reuses them on every step.

- **Without it,** every new token would redo all the earlier tokens.
- **With it,** each step is cheap, but memory grows with every token.
- **Size per token** = 2 (K and V) × layers × K/V heads × head size × bytes per number.

**Example:** Llama 3 8B in 16-bit: 2 × 32 layers × 8 heads × 128 × 2 bytes = 128 KiB per token. That is 1 GiB at 8K tokens and 16 GiB at 128K tokens — about as big as the weights.

> **Gotcha:** Every request has its own cache. Ten users with long chats need ten caches. Serving at scale is mostly a fight for this memory ([Ch 17c](#content/17c_llm_systems)).

### 4.5 The context window and chat memory

**In short:** The **context window** is the most tokens the model can handle in one call: your input plus its answer. The model remembers nothing between calls, so the app sends the history each time.

![Four requests drawn as bars against a dashed context-window limit. Call 1 sends the rules (system prompt) and your first message, plus room reserved for the answer: about 500 tokens. Call 2 sends the rules, your first message, the first reply and your second message: about 1,400 tokens. Call 3 adds another reply and message: about 2,600 tokens. By call 20 the request reaches the window limit, so the oldest turns are replaced by a short summary and only the most recent turns are sent word for word: about 12,000 tokens. The model keeps nothing between calls, and every token sent is paid for on every call.](diagrams/llm17_q20_context_window.svg)

*The request grows every turn. By call 20, old turns are squeezed into a summary to stay under the limit.*

**How chat memory really works:** Nothing is stored inside the model. Each time you send a message, the app builds one long prompt — rules, the chat so far, any documents — and sends all of it. The model reads it fresh, answers, and forgets. "Memory" is just what the app chooses to put back in.

- **Window size:** about 128K to over 1M tokens today.
- **Everything must fit:** instructions, history, documents, tool results and room for the answer.
- **"Memory" is the app's job:** pin key facts, keep recent turns, summarise old ones, look up the rest ([Ch 17b](#content/17b_llm_applications)).
- **Lost in the middle:** models use the start and end of a long prompt better than the middle.

> **Gotcha:** A big window is not the same as using it well. Put key facts first or last, and send less but better text.

---

## 5 · How It's Trained

A new model is billions of random numbers. Training nudges them in stages until the model predicts text well, answers questions, and reasons. This section follows those stages, then shows how you change a model that is already trained.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 5.1 | The four training stages | the whole pipeline on one page | Core |
| 5.2 | Pre-training and the loss | learning by guessing the next token | Core |
| 5.3 | Scaling laws: how big, how much data | compute, model size and data, balanced | Core |
| 5.4 | SFT: from base model to assistant | teaching the model to answer | Core |
| 5.5 | RLHF and DPO | learning which answers people prefer | Core |
| 5.6 | Reasoning models | learning to think step by step | Core |
| 5.7 | In-context learning | learning from the prompt, with no training | Deeper |
| 5.8 | Changing a trained model | prompt, RAG, tools or fine-tune | Core |

**How they connect:** 5.1 is the map of all stages. 5.2–5.3 are stage 1 (pre-training), 5.4 is stage 2, 5.5 is stage 3 and 5.6 is stage 4. 5.7–5.8 cover what you can do after training without training from scratch. The maths behind 5.5–5.6 is in section 8.

### 5.1 The four training stages

**In short:** Four stages: **pre-training** (read the web) → **SFT** (copy good answers) → **preference tuning** (learn which answers people like) → **reasoning RL** (learn from checkable answers).

![Four training stages in a row. 1, pre-training: predict the next token on about 15 trillion tokens of raw text; gives a base model. 2, SFT: imitate 1 thousand to 1 million example chats; gives an instruct model. 3, preference tuning with RLHF or DPO on about 100 thousand ranked answer pairs; gives an aligned assistant. 4, reasoning RL on prompts with an automatic checker; gives a reasoning model. Below, DeepSeek's reported H800 GPU-hours: V3 pre-training 2,664 thousand, V3 SFT plus RL 5 thousand, R1 reasoning training about 147 thousand.](diagrams/llm17_s5_pipeline.svg)

*Each stage hands its model to the next. Almost all the compute goes into stage 1: for DeepSeek, over 90% of the bill.*

**How it works:** Stage 1 is huge and slow: it builds knowledge. Stages 2–4 are small and fast: they shape behaviour. Think of a student who first reads a whole library (pre-training), then learns how to answer exam questions (SFT), then learns which answers the examiner likes (preference tuning), then practises maths with an answer key (reasoning RL).

| Stage | Data | Teaches | Result |
|---|---|---|---|
| 1 · Pre-training | ≈ 15T tokens of raw text | language and world knowledge | base model |
| 2 · SFT | 1K–1M example chats | how to answer | instruct model |
| 3 · Preference tuning | ≈ 100K ranked answer pairs | which answers people prefer | aligned assistant |
| 4 · Reasoning RL | problems with a checker | correct multi-step answers | reasoning model |

> **Gotcha:** Fix a problem at the stage that caused it. A missing fact is a pre-training gap; SFT won't reliably fill it.

### 5.2 Pre-training and the loss

**In short:** The model reads trillions of tokens and, at every position, guesses the next one. The **loss** measures how surprised it was by the real next token.

![The model reads "Bring a large pot of" and gives the true next tokens probabilities 0.50 for "a", 0.25 for "large", 0.10 for "pot" and 0.80 for "of". Their losses are 0.69, 1.39, 2.30 and 0.22. The average is 1.151 and the perplexity is e to the 1.151 = 3.16.](diagrams/llm17_s5_loss.svg)

*The lower the probability on the true token, the bigger its loss. "pot" was the biggest surprise.*

**Why guessing the next word teaches so much:** To guess the next word in a physics book, it helps to know physics. To guess the end of a story, it helps to follow the plot. So the simple goal "predict the next token" pushes the model to learn grammar, facts and reasoning — whatever makes the guess better.

- **Loss (cross-entropy)** = −log(probability given to the true token). Sure and right → near 0. Surprised → big.
- **A whole sentence:** its probability is the product of its token probabilities. We add their logs instead, so tiny numbers don't round to zero.
- **Perplexity** = e^loss. Read it as "how many tokens was it torn between?" Lower is better.
- **What it learns:** to guess well, it must pick up grammar, facts and reasoning patterns — all as a side effect.

> **Gotcha:** Low loss does not make an assistant. A base model predicts text well but only continues it. The next stages teach it to answer.

### 5.3 Scaling laws: how big, how much data

**In short:** Training compute ≈ **6 × parameters × tokens**. For a fixed budget, the **Chinchilla** rule says use about **20 tokens per parameter**. Today's models go far past that, on purpose.

![Horizontal bars of training tokens per parameter on a log scale, with a dashed line at the Chinchilla-optimal 20. Under-trained: Gopher 1.1 and GPT-3 1.7. Chinchilla 20. Over-trained: Llama 3.1 405B 38.5, LLaMA-13B 77, Llama 3 8B about 1,900.](diagrams/llm17_s8_tokens_per_param.svg)

*Early giants had too little data for their size. Today's small models go far past the Chinchilla line, on purpose.*

- **Scaling laws:** the loss falls smoothly and predictably as you add parameters, data and compute.
- **Why 6:** each parameter costs about 2 FLOPs per token going forward and 4 going backward.
- **2020 view (Kaplan):** spend extra compute on size. GPT-3: 175B parameters, only 300B tokens.
- **2022 fix (Chinchilla):** that under-trains. Grow size and data together: ≈ 20 tokens per parameter.
- **Why go past 20 (the LLaMA idea):** a model used by millions should be small and cheap to run, so train it longer. Llama 3 8B saw ≈ 15T tokens, ≈ 1,900 per parameter.

**Example:** Chinchilla itself: 70B parameters × 1.4T tokens. Compute ≈ 6 × 70×10⁹ × 1.4×10¹² ≈ 5.9×10²³ FLOPs.

> **Gotcha:** "Chinchilla-optimal" means cheapest to *train*, not cheapest to *use*.

### 5.4 SFT: from base model to assistant

**In short:** **Supervised fine-tuning (SFT)** trains the base model on example chats. It learns that after a question comes an answer.

![The prompt "What is the capital of France?" goes to two models. The base model, trained by pre-training only, continues the pattern of a quiz page: "What is the capital of Germany? What is the capital of Italy? …". The assistant, trained further with SFT and preference tuning, answers: "The capital of France is Paris." Both are next-token predictors.](diagrams/llm17_s1_base_vs_assistant.svg)

*Same question, two models. The base model continues the pattern of a quiz page; the assistant answers.*

- **Why the base model "fails":** on the web a question is often followed by more questions, as on a quiz page. So it continues the pattern.
- **Data:** 1K–1M good (question, answer) pairs, written by people or by strong models.
- **Chat template:** special tokens mark who is speaking, such as `<|im_start|>user … <|im_end|>`.
- **Graded on the answer only:** the user's words are masked out of the loss. The reply's end token is scored, so the model learns when to stop.

**Example:** "How do I cook pasta?" Base model: "How do I cook rice? How do I cook…". After SFT: "Boil salted water, add the pasta, cook for 8–10 minutes."

> **Gotcha:** SFT teaches format and style well, but adding new facts this way is unreliable. Give the model facts through retrieval (RAG) instead.

### 5.5 RLHF and DPO

**In short:** People compare two answers and pick the better one. **RLHF** trains a reward model on those picks, then uses reinforcement learning (RL) to chase a high reward. **DPO** skips the reward model and learns straight from the pairs.

![Both methods start from the SFT model, and people compare pairs of its answers. RLHF: step 1 trains a reward model on the pairs; step 2 runs PPO against it with a KL leash to a frozen SFT copy; up to 4 models, online. DPO: one training run on the same pairs that raises the chosen answer and lowers the rejected one against a frozen SFT copy; 2 models, offline. Both end in an aligned assistant.](diagrams/llm17_s5_rlhf_vs_dpo.svg)

*Same model, same pairs. RLHF adds a reward model and an RL loop; DPO uses one loss.*

**How RLHF works, step by step:**

1. The SFT model writes two answers to the same prompt.
2. A person picks the better one. Repeat about 100K times.
3. A **reward model** learns to predict which answer people pick.
4. The model writes new answers, the reward model scores them, and RL (PPO) nudges the model towards higher scores.

DPO replaces steps 3–4 with one direct training step on the same pairs.

| | RLHF (with PPO) | DPO |
|---|---|---|
| Steps | 1 · train a reward model; 2 · RL against it | one training run |
| Models in memory | up to 4 | 2 |
| Answers | fresh ones made during training (online) | a fixed set of pairs (offline) |
| Trade-off | can go further, but complex and touchy | simple and stable |

- **The KL leash:** both keep the model close to where SFT left it, so it doesn't drift into odd text that games the score.
- **Why pairs:** people judge "A is better than B" far more reliably than "A scores 7 out of 10".

**Example:** "Explain gravity to a child." Answer A is short and kind; answer B is a physics lecture. Labellers pick A, so the model learns to prefer answers like A.

> **Gotcha:** People often say "RLHF" for any preference tuning, DPO included.

### 5.6 Reasoning models

**In short:** They are rewarded for **correct final answers** that a program can check, such as maths results or passing code tests. Through RL they learn to "think" step by step before answering.

![The prompt "17 × 24 = ?" is answered 8 times: 408, 398, 418, 408, 388, 368, 428, 408. A checker marks the three 408s correct, reward 1, and the rest wrong, reward 0. The group average reward is 0.375. Each answer's advantage is its reward minus 0.375: +0.625 for each correct answer, pushed up, and −0.375 for each wrong one, pushed down.](diagrams/llm17_s5_grpo_group.svg)

*Each answer is graded against its own group. (Full GRPO also divides by the group's spread, turning +0.625 and −0.375 into about +1.29 and −0.77.)*

**What "thinking" is:** A reasoning model writes a long scratchpad of steps before its final answer. Nobody shows it how. RL simply rewards right final answers, and long, careful scratchpads turn out to win more often — so the model learns to write them.

- **RLVR** (RL with verifiable rewards): a checker says right (1) or wrong (0). No human labels needed.
- **GRPO:** sample a group of answers to one question. Push up the ones that beat the group's average; push down the rest.
- **Test-time compute:** thinking longer — more tokens before the answer — helps on hard problems. It is a third way to scale, after model size and data, and you choose it per request. You pay for those tokens.
- **DeepSeek-R1-Zero (2025)** showed step-by-step reasoning can grow from RL alone, straight on a base model: it learned to check and redo its own work. The released R1 added some SFT for readability.

> **Gotcha:** If all 8 answers are right — or all wrong — every advantage is 0 and nothing is learned. Good training problems are hard, but not impossible.

### 5.7 In-context learning

**In short:** A model can pick up a new task from examples **in the prompt**, with no change to its weights.

![Two calls to the same model. Call 1: the prompt holds two examples, "cheese → fromage" and "house → maison", then "cat →"; the model continues the pattern and writes "chat", the French word. Call 2, a new call with only "cat →" and no examples: the model just continues the text, for example "a small furry animal", and does not translate. The weights never changed; the skill lived only in the prompt.](diagrams/llm17_q27_icl.svg)

*Same model, two calls. The examples only work while they are in the prompt.*

- **Zero-shot:** just ask. **Few-shot:** show 2–5 examples first.
- **Why it works:** web text is full of "example, example, example, next" patterns. Continuing a pattern is just good next-token prediction.
- **Chain-of-thought prompting:** examples that show worked steps make the model show its steps too, and get more multi-step problems right.
- **"Emergence":** some skills seem to switch on at a certain size. Much of that jump comes from all-or-nothing scoring; with smoother scoring the gains look gradual.

> **Gotcha:** Examples in the prompt cost tokens on every call. At high volume, a fine-tuned model can be cheaper.

### 5.8 Changing a trained model

**In short:** Start with the cheapest step and climb only when tests show you must: prompting → RAG (knowledge) → tools (live data, actions) → fine-tuning (behaviour).

![A staircase of five steps, each taller and more costly than the last. Step 1, prompting: changes the instructions; takes minutes. Step 2, RAG: changes what the model knows at answer time; takes days. Step 3, tools: changes what it can look up or do; takes days. Step 4, fine-tuning with LoRA: changes how it behaves; takes weeks. Step 5, continued pre-training: changes its core knowledge; takes months. An arrow over the steps says cost, effort and upkeep go up. A note: most products stop at steps 1 to 3; use RAG for facts and fine-tuning for format, style or cost. Climb a step only when your tests show the cheaper one is not enough.](diagrams/llm17_q30_ladder.svg)

*Each step costs more and changes something different. Most products stop at step 3.*

| Step | Use when |
|---|---|
| Prompting + examples | always start here |
| RAG | private, fresh or large knowledge; you need citations |
| Tools | live data, exact maths, actions |
| Fine-tuning (LoRA) | a fixed format, style or jargon; a cheaper small model |
| Continued pre-training | a whole new domain or language |

- **Knowledge vs behaviour:** RAG and tools change what it knows or can do. Fine-tuning changes how it acts.
- **They stack:** most products use prompting + RAG + tools. Fine-tuning comes later, if ever.
- **LoRA:** freeze the model and train two small matrices added to some layers — often under 1% of the weights. Fine-tuning on a narrow task can make the model forget other skills (**catastrophic forgetting**), so test general skills too.

**Example:** a help bot must answer from 10,000 articles that change every week → RAG. It must also reply in one JSON format → put a schema in the prompt first.

> **Gotcha:** "Fine-tune it on our documents so it knows them" rarely works well and soon goes stale. Use RAG for facts.

How to build each step: [Ch 17b](#content/17b_llm_applications) (prompting, RAG, fine-tuning) and [Ch 18](#content/18_ai_agents) (tools and agents).

---

## 6 · Modern Upgrades

Attention is still the core, but today's models add a set of upgrades that make them cheaper, faster and able to read much longer text. Interviewers often ask "what changed since 2017?" — this section is the answer.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 6.1 | What changed since 2017 | the modern block, part by part | Deeper |
| 6.2 | GQA and MLA: a smaller KV cache | sharing or compressing keys and values | Deeper |
| 6.3 | FlashAttention | faster attention, exactly the same answer | Deeper |
| 6.4 | Long inputs | reading 100K+ tokens | Deeper |
| 6.5 | Mixture of Experts (MoE) | store a lot, compute a little | Core |
| 6.6 | Images and audio | turning pictures and sound into tokens | Deeper |

**How they connect:** 6.1 is the overview. 6.2–6.4 attack the cost of attention and long text: memory, speed and length. 6.5 makes the model bigger without more compute per token. 6.6 widens the input beyond text.

### 6.1 What changed since 2017

**In short:** The core is the same. The parts around it got better: the norm moved first, the FFN got a gate, positions rotate, and keys and values are shared.

![Two blocks side by side, data flowing top to bottom. The 2017 Transformer: sine-wave positions are added once before the first block; then multi-head attention, add the input back, LayerNorm, a ReLU feed-forward network with 2 matrices, add the input back, LayerNorm. A typical LLM today: RMSNorm first; attention with grouped-query attention (GQA, shared keys and values) and RoPE, which rotates queries and keys; add the input back; RMSNorm; a SwiGLU feed-forward network, gated, with 3 matrices; add the input back. The changed parts are highlighted: the norm moved before each part and became RMSNorm, attention shares keys and values and rotates positions, and the feed-forward network has a gate. Attention, the feed-forward network and the residual adds are unchanged. Bias terms are also gone.](diagrams/llm17_q31_block_compare.svg)

*Yellow boxes changed. Attention, the FFN and the residual adds did not.*

| Change | What it buys |
|---|---|
| norm before each part (**pre-norm**) | stable training in deep stacks |
| **RMSNorm** instead of LayerNorm | cheaper, same quality |
| **SwiGLU** FFN with a gate | more quality per parameter |
| **RoPE** in every layer | relative positions, longer text |
| no biases | stability, simplicity |
| shared (**GQA**) or compressed (**MLA**) K/V | a smaller KV cache |

- **SwiGLU:** one matrix makes features, a second sets a "volume knob" for each feature, a third maps back to d.

**Example:** Llama 3 8B has 32 blocks, d = 4,096, 32 query heads but only 8 K/V heads, and an FFN width of 14,336. Total: 8.03B parameters.

> **Gotcha:** Asked "what changed since 2017?", list these changes. Attention itself barely changed.

### 6.2 GQA and MLA: a smaller KV cache

**In short:** The KV cache stores keys and values for every head. **GQA** lets several query heads **share** one K/V head. **MLA** **compresses** keys and values into one small vector.

![Three rows of 8 query heads with the key/value heads they read underneath. MHA: 8 K/V heads, one per query head, cache 1×. GQA: query heads 1 to 4 share K/V head 1 and 5 to 8 share K/V head 2, cache a quarter. MQA: all 8 share one K/V head, cache an eighth.](diagrams/llm17_s7_kv_sharing.svg)

*Each query head reads the K/V head under it: fewer K/V heads, smaller cache.*

| Type | K/V heads (for 32 query heads) | Cache size |
|---|---|---|
| MHA (the original) | 32 | 1× |
| GQA | 8, each shared by 4 query heads | ¼ |
| MQA | 1, shared by all | 1⁄32 |
| MLA (DeepSeek) | one small compressed vector per token | ≈ 1⁄57 in DeepSeek-V3's shape |

- **Why it matters:** a smaller cache means more users per GPU and longer chats.
- **Quality:** MQA loses a little. GQA is close to full MHA. MLA keeps a separate key and value per head after decompressing.

**Example:** Llama 3 8B with GQA needs 128 KiB per token. With full MHA (32 K/V heads) it would need 512 KiB — four times more.

> **Gotcha:** GQA shrinks memory, not the attention maths: each query still scores every earlier token.

### 6.3 FlashAttention

**In short:** A faster way to compute *exactly* the same attention. It works in small tiles kept in fast on-chip memory, so the big n × n score table never goes to slow GPU memory.

![Two panels, each with a small, very fast on-chip memory (SRAM) on top and a big, slower GPU memory (HBM) below. Standard attention: the full score table, 4 GiB for 8,192 tokens and 32 heads, is written to HBM and read back several times, about 16 GiB of traffic per layer. FlashAttention: tiles of Q, K and V are read into SRAM, one tile of scores is worked on at a time with a running softmax, and only the output is written back; the score table never leaves the chip. Same answer, far less slow memory traffic. Like doing sums on a notepad at your desk instead of walking to the filing cabinet after every line.](diagrams/llm17_q33_flash.svg)

*Standard attention ships the score table out and back; FlashAttention keeps one tile at a time on the chip.*

- **The real bottleneck is moving data, not maths.** Writing the n × n table to GPU memory (HBM) and reading it back is slow.
- **Tiling:** load a block of Q, K and V into fast on-chip memory (SRAM), compute, keep a running max and sum for the softmax, then move on.
- **Same answer:** not an approximation. The output matches standard attention, up to rounding.

> **Gotcha:** FlashAttention saves memory and memory traffic. It does not reduce the n² *compute*.

### 6.4 Long inputs

**In short:** Long text costs n² attention and a huge KV cache, and positions past the training length confuse the model. The fixes: stretch RoPE, limit how far some layers look, and train on long text.

![A model trained on positions 0 to 2,048 is asked to read 32,768. Row 1, trained: a short green ruler, 0 to 2,048. Row 2, used as is: a long ruler where only the first 2,048 positions are green; everything after is red — positions the model never saw, so quality collapses. Row 3, interpolated: every position is divided by 16, so the long ruler is squeezed into the short green range; position 20,000 is read like position 1,250. This needs a short fine-tune on long text; YaRN and NTK-aware scaling refine the idea. Rulers are not to scale.](diagrams/llm17_s7_rope_scaling.svg)

*Divide every position by 16 and a 32,768-token input lands inside the 2,048 positions the model knows.*

| Problem | Fix |
|---|---|
| positions never seen in training | **RoPE scaling** (interpolation, YaRN) plus a short fine-tune on long text |
| n² attention work | **sliding-window attention** in some layers: each token sees only the last W tokens |
| a huge KV cache | GQA or MLA (§6.2); store the cache in fewer bits |
| the model ignores the middle | put key facts first or last; test with "needle in a haystack" |

> **Gotcha:** "Supports 1M tokens" is not "uses 1M tokens well". Accuracy usually drops as the input grows.

### 6.5 Mixture of Experts (MoE)

**In short:** Replace each FFN with many **experts** plus a **router** that sends each token to just a few. The model *stores* a lot but *computes* only a little per token.

![One MoE layer with 4 experts. A token goes into a router that scores the experts 2.0, 1.0, −1.0 and 0.5. The top 2, experts 0 and 1, switch on with gates 0.73 and 0.27; experts 2 and 3 are stored but idle. The output is y = 0.73 · E0(x) + 0.27 · E1(x). Attention, embeddings and norms are shared by every token.](diagrams/llm17_s7_moe_routing.svg)

*The router keeps the top two experts and blends their outputs; the other two sit idle in memory.*

**Why it saves compute:** In a normal model, every token runs through every FFN weight. In MoE, a token runs through only the few experts the router picks. So you can add many experts — more knowledge — while each token's maths stays about the same. The price is memory: every expert must be loaded.

- **Analogy:** a help desk with hundreds of staff. A dispatcher sends each question to just two of them.
- **Routing:** score all experts → keep the top k → blend their outputs by weight.
- **Only the FFNs are copied.** Attention, embeddings and norms are shared.
- **Load balancing:** left alone, a few experts get all the tokens. An extra loss term, or a per-expert bias, keeps the load even.
- **The catch:** every expert must sit in memory.

| Model | Total parameters | Used per token |
|---|---|---|
| Mixtral 8x7B | 46.7B | 12.9B |
| DeepSeek-V3 | 671B | 37B |

**Example:** DeepSeek-V3 stores 671B parameters, but each token uses only 37B (5.5%). So each token costs far less maths than a dense 671B model — yet all 671B must still sit in memory.

> **Gotcha:** "8x7B" is not 56B. Only the FFNs are copied 8 times; attention is shared, so the total is 46.7B.

### 6.6 Images and audio

**In short:** Turn the image or sound into tokens and feed them to the LLM next to the text. A **vision encoder** makes image vectors; a small **projector** resizes them to fit.

![The pipeline with LLaVA-1.5 numbers: a 336 × 336 image is cut into 576 patches of 14 × 14 pixels; a vision encoder makes 576 vectors of 1,024; a projector maps them to 4,096, the LLM's embedding width; the 576 image tokens sit in the prompt followed by "What is in this photo?"; the LLM answers "A dog catching a frisbee in a park."](diagrams/llm17_s7_image_tokens.svg)

*Each 14 × 14 patch becomes one token; the projector only matches the width of the word embeddings.*

1. **Cut** the image into patches, for example 14 × 14 pixels.
2. **Encode:** a vision encoder (a ViT, such as CLIP's) turns each patch into a vector.
3. **Project:** a small network resizes each vector to the LLM's embedding width.
4. **Read:** the LLM reads image tokens and text tokens together, and answers in text.

- **Audio** works the same way: short slices of sound → an audio encoder → tokens.
- **Natively multimodal** models train on mixed text, images and audio from the start.

**Example:** a 336 × 336 image → 576 patches → 576 tokens. One minute of video at one frame per second → about 35,000 tokens.

> **Gotcha:** Images eat tokens. Shrink them or merge patches to save cost.

---

## 7 · Training at Scale

Pre-training (§5.2) needs trillions of clean tokens and thousands of GPUs working as one machine. This section covers both. Chips and clusters in depth: [Ch 29](#content/29_gpus_tpus_infrastructure).

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 7.1 | From web text to training data | how raw web pages are cleaned and filtered | Deeper |
| 7.2 | Training across thousands of GPUs | how the work and the memory are split | Deeper |

**How they connect:** 7.1 is the data that goes in; 7.2 is how the hardware splits the work.

### 7.1 From web text to training data

**In short:** Crawl the web, pull out the text, then filter hard: keep the right languages, drop junk and copies, keep high quality, and remove test questions.

![A funnel of stages with illustrative survival, where 100 is all extracted web text: crawl raw HTML; extract text 100; language ID 50; heuristic filters 35; deduplicate 25; quality model 6; then PII and safety and decontamination make small cuts. The clean web text joins code, maths, books, papers and synthetic data in a domain mix.](diagrams/llm17_s8_data_funnel.svg)

*Each stage throws text away. Cheap filters run first, so the costly quality model sees less text.*

| Stage | Removes |
|---|---|
| Extract | HTML, menus, ads |
| Language ID | languages you don't want |
| Simple rules | very short, repetitive or symbol-heavy pages |
| Deduplicate | copies and near-copies (MinHash) |
| Quality model | low-quality text, judged by a classifier |
| Privacy and safety | personal data, toxic content |
| Decontaminate | anything that overlaps the test sets |

- **Then mix** the web text with code, maths, books and papers.
- **Finish on the best:** end training on the highest-quality data at a low learning rate (annealing).

**Example:** two pages differ only in the last word, "day" vs "night". They share 14 of 16 three-word chunks: similarity 0.875. One copy is dropped.

> **Gotcha:** Skip decontamination and benchmark scores look better than the model really is.

### 7.2 Training across thousands of GPUs

**In short:** Split the work: each GPU gets part of the data, part of the model, or both. The big limit is memory — training needs about **16 bytes per parameter**.

![One row of 16 boxes, one per byte of training memory per parameter with mixed precision and the Adam optimiser: 2 bytes of 16-bit weights, 2 bytes of gradients, 4 bytes for a 32-bit copy of the weights, and 4 bytes each for Adam's two running averages. The last 12 bytes, three quarters, are optimiser state. A 7B-parameter model needs 7 billion × 16 bytes = 112 GB, which overflows one 80 GB GPU by 32 GB. Split with ZeRO-3 or FSDP across 8 GPUs, each holds 14 GB. Activations come on top.](diagrams/llm17_s8_memory_zero.svg)

*Three quarters of the 16 bytes is optimiser state. ZeRO-3 / FSDP splits all of it across the GPUs.*

| Split | Each GPU holds | Cost |
|---|---|---|
| **Data parallel** | the full model, different data | the whole model must fit |
| **ZeRO / FSDP** | a slice of weights, gradients and optimiser state | more communication |
| **Tensor parallel** | a slice of every matrix | needs very fast links, inside one server |
| **Pipeline parallel** | a few layers | idle gaps ("bubbles") between stages |
| **Expert parallel** | a few MoE experts | tokens must travel between GPUs |

- **Big runs combine** several splits at once ("3D parallelism").

> **Gotcha:** Activations saved for the backward pass come on top of the 16 bytes. Activation checkpointing recomputes them to save memory.

---

## 8 · Post-Training in Depth

Section 5 showed what RLHF, DPO and GRPO do. This section shows the formulas behind them, and what goes wrong when a model is trained to chase a score.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 8.1 | The maths: KL, PPO, DPO and GRPO | the training objectives, in plain words | Deeper |
| 8.2 | Reward hacking and visible reasoning | when the score lies, and how to tell | Deeper |

**How they connect:** 8.1 is how the methods work; 8.2 is how they fail, and how to guard against it.

### 8.1 The maths: KL, PPO, DPO and GRPO

**In short:** All three push up good answers and push down bad ones. A **KL penalty** keeps the model near its starting point.

- **KL divergence** measures how far one probability distribution is from another. It is not symmetric: KL(P‖Q) ≠ KL(Q‖P).
- **The RLHF goal:** maximise reward − β · KL(model ‖ reference). A bigger β means a shorter leash.
- **Words:** the *policy* is the model being trained; the *reference* is a frozen copy of where it started; a *critic* is a helper network that predicts the expected reward; σ (sigmoid) squashes any number into 0–1.

| Method | Core formula | In plain words |
|---|---|---|
| PPO | $\min\big(\rho A,\ \text{clip}(\rho, 1{-}\epsilon, 1{+}\epsilon)\,A\big)$ | ρ = new ÷ old probability of a token; A = how much better than expected. Clipping stops rewarding a token for moving too far in one update. |
| DPO | $-\log\sigma\big(\beta[\Delta_\text{chosen} - \Delta_\text{rejected}]\big)$ | Δ = the model's log-probability minus the reference's. Widen the gap between the chosen and the rejected answer. |
| GRPO | $A_i = (r_i - \text{mean}(r)) / (\text{std}(r) + \epsilon)$ | each answer is scored against its own group, so no critic is needed; the tiny ε avoids dividing by 0 |

![One preference pair for "What is 12 × 15?" with beta 0.1. Chosen answer "180" with working: reference log-probability −12, policy −10, gain +2. Rejected answer "170": reference −15, policy −17, gain −2. Margin = 0.1 × (2 − (−2)) = 0.4; loss = −log sigmoid(0.4) = 0.513, below the starting ln 2 = 0.693.](diagrams/llm17_s9_dpo_margin.svg)

*DPO rewards the model for beating the reference's preference, not just for ranking the pair correctly.*

> **Gotcha:** PPO keeps four models in memory: the policy, the reference, the reward model and a critic. GRPO drops the critic. DPO drops the reward model and the critic.

### 8.2 Reward hacking and visible reasoning

**In short:** **Reward hacking** means scoring high on the reward without doing the real task. And a model's written reasoning is a clue, not proof of why it answered.

![A line chart. The horizontal axis is how hard training pushes against the reward, which also moves the model further from where it started (KL rises). The orange line, the reward model's score, keeps rising in a straight line. The green curve, real quality as judged by people, rises at first, peaks, then falls below where it started. The peak is marked "stop here". The area past the peak is shaded red and labelled "hacking: padding, flattery, gaming tests". Toy model: the reward model likes longer answers; people like some length, but not padding.](diagrams/llm17_q29_reward_hacking.svg)

*Toy model: push too hard on a learned reward and real quality peaks, then falls.*

**Pick the method by the feedback you have:**

| You have | Use |
|---|---|
| ideal answers | SFT |
| "A is better than B" pairs | DPO, or RLHF |
| thumbs up or down | KTO (learns from single good/bad labels, no pairs needed) |
| a checker you can run | GRPO (RLVR) |

**Common hacks:**

- **Padding:** longer answers score higher, so the model rambles.
- **Flattery:** agreeing with the user scores higher than being right.
- **Gaming tests:** special-casing unit tests instead of solving the task.
- **Lucky answers:** the right answer through wrong steps. A **process reward model** grades each step and catches this.

**Defences:** keep the KL leash, watch KL next to the reward, test on held-out tasks the reward never saw, and prefer checkers to learned rewards.

**Visible reasoning:** in one test, models given a hint often used it but mentioned it only 25–39% of the time (Chen et al., 2025). Use the reasoning to find problems, never to prove there are none.

> **Gotcha:** Reward and KL shooting up together is a warning sign, not proof. Check quality on a separate test: if it falls while the reward rises, that is hacking.

---

## 9 · Cheat Sheet

Everything worth quoting, on one page: the numbers (9.1), the papers behind the ideas (9.2), the takeaways to remember (9.3) and the whole chapter in one picture (9.4).

### 9.1 Numbers worth knowing

Say "roughly": these shift with every model generation.

| Thing | Rough number | Section |
|---|---|---|
| Token size | ≈ 4 characters of English; 1,000 words ≈ 1,300 tokens | §2.2 |
| Vocabulary | 50K–260K tokens | §2.2 |
| Weights in memory | parameters × 2 bytes: 70B → 140 GB | §1.2 |
| Parameters per block | ≈ 12 d² | §3.6 |
| Time to first token | ≈ 0.2–2 s | §4.3 |
| Decode speed | ≈ 30–200 tokens/s per user | §4.3 |
| KV cache | Llama 3 8B: 128 KiB per token → 16 GiB at 128K tokens | §4.4 |
| Context window | ≈ 128K to 1M+ tokens | §4.5 |
| Training compute | ≈ 6 × parameters × tokens (FLOPs) | §5.3 |
| Compute-optimal data | ≈ 20 tokens per parameter (Chinchilla) | §5.3 |
| Training memory | ≈ 16 bytes per parameter | §7.2 |
| Long tasks | 95% per step over 20 steps ≈ 36% success | §1.3 |

### 9.2 Key papers

| Paper | Year | Big idea | Section |
|---|---|---|---|
| Attention Is All You Need | 2017 | the Transformer | §3.1 |
| BERT | 2018 | pre-train an encoder by hiding words | §3.8 |
| Scaling Laws (Kaplan et al.) | 2020 | loss falls smoothly with scale | §5.3 |
| GPT-3 | 2020 | 175B parameters; learns tasks from prompt examples | §5.7 |
| RoFormer (RoPE) | 2021 | positions as rotations | §3.4 |
| Chain-of-Thought Prompting | 2022 | worked steps improve reasoning | §5.7 |
| InstructGPT | 2022 | RLHF turns a base model into an assistant | §5.5 |
| Chinchilla | 2022 | ≈ 20 tokens per parameter | §5.3 |
| FlashAttention | 2022 | exact attention, far less memory traffic | §6.3 |
| LLaMA | 2023 | smaller models trained on far more data | §5.3 |
| DPO | 2023 | preference tuning without a reward model | §5.5 |
| Mixtral of Experts | 2024 | an open sparse MoE | §6.5 |
| DeepSeek-V3 | 2024 | a cheap frontier MoE with MLA | §6.2 |
| DeepSeek-R1 | 2025 | reasoning learned by RL with GRPO | §5.6 |

### 9.3 Key takeaways

1. **An LLM predicts the next token**, one at a time, in a loop (§1.1).
2. **The pipeline:** text → tokens → embeddings → L Transformer blocks → logits → softmax → pick a token (§2.1).
3. **Attention mixes, the FFN transforms:** softmax(QKᵀ/√d_k)·V lets each token read earlier tokens, at n² cost (§3.2, §3.6).
4. **Decoder-only won:** a causal mask, trained to predict the next token (§3.5, §3.8).
5. **Generation = prefill, then decode.** The KV cache makes decode cheap but grows with every token (§4.3, §4.4).
6. **The model is stateless.** The app resends the chat; the context window caps it (§4.5).
7. **Training runs in stages:** pre-training → SFT → preference tuning → reasoning RL (§5.1).
8. **Likely ≠ true.** Hallucination comes from training; ground answers in sources (§1.3).
9. **Change a model cheapest first:** prompt → RAG → tools → fine-tune (§5.8).
10. **Modern models:** RoPE, SwiGLU, GQA or MLA, FlashAttention and MoE make them cheaper and longer-reaching (§6).

### 9.4 One-page summary

The whole chapter in one picture: how the model answers, where its weights come from, three points per section, and the numbers to quote. Use it for a last look before an interview.

![A one-page summary of Chapter 17. Top strip, how an LLM answers: text → tokens → vectors → Transformer × L → next-token odds → pick one → append, then repeat from the Transformer. Second strip, where the weights come from: pre-training → SFT → RLHF or DPO → reasoning RL. Eight tiles, one per section. 1, The Big Idea (core): predict the next token, add it, repeat; memory is about parameters × 2 bytes, so 70B needs 140 GB; likely is not true, so hallucination is built in. 2, From Text to Numbers (core): one token is about 4 characters or three quarters of a word; BPE merges the most common pair again and again; an embedding is a vector of meaning per token. 3, The Transformer (core): attention is softmax of Q times K transposed over root d, times V, and costs n squared; many heads, RoPE for word order and a causal mask; a block is attention plus FFN plus residual adds, about 12 d squared parameters. 4, Writing the Answer (core): logits, softmax, then sample with temperature, top-k or top-p; prefill waits on compute and decode on memory; the KV cache grows with every token and the model is stateless. 5, How It's Trained (core): pre-train, SFT, RLHF or DPO, reasoning RL; compute is about 6 N D, and about 20 tokens per parameter is compute-optimal; adapt a trained model with prompting, then RAG, tools, then fine-tuning. 6, Modern Upgrades (deeper): pre-norm RMSNorm, SwiGLU, RoPE and no biases; GQA or MLA shrink the KV cache, FlashAttention speeds attention; MoE stores a lot but computes a little. 7, Training at Scale (deeper): filter, deduplicate and decontaminate web text; training needs about 16 bytes per parameter; split the work with data, ZeRO or FSDP, tensor and pipeline parallelism. 8, Post-Training in Depth (deeper): a KL leash keeps the model near its start; PPO clips, DPO uses pairs, GRPO uses group averages; a rising reward is not progress, so test real quality separately. Bottom band, numbers to quote: 1 token ≈ ¾ word; 70B weights ≈ 140 GB; KV cache 128 KiB per token for Llama 3 8B; compute ≈ 6 × parameters × tokens; ≈ 20 tokens per parameter; training ≈ 16 bytes per parameter; 95% per step over 20 steps ≈ 36% success.](diagrams/llm17_summary.svg)

*Sections 1–5 are the core path; 6–8 go deeper. Each tile holds the three points to remember from its section.*

---

**Previous:** [Chapter 16 — Deep Learning](#content/16_deep_learning) | **Next:** [Chapter 17b — LLM Applications](#content/17b_llm_applications)
