@@@ Prefill and Decode: The Two Phases of LLM Inference | serving,latency | 2401.09670 | DistServe: Disaggregating Prefill and Decoding
Serving a request has two very different halves. **Prefill** processes the whole prompt in parallel and is limited by arithmetic. **Decode** emits one token at a time and is limited by how fast weights and the KV cache can be read from memory.

- Time to first token is mostly prefill; time per output token is decode.
- Batching helps decode far more than prefill, because one read of the weights then serves many sequences.

```python
params, bytes_per = 8e9, 2                 # 8B model, BF16
flops_s, bw = 1000e12, 3.0e12              # peak compute, memory bandwidth
prompt = 2000
ttft = 2 * params * prompt / flops_s
tpot = params * bytes_per / bw
print(f"prefill {ttft*1000:.1f} ms, decode {tpot*1000:.2f} ms/token")
```

**Pitfall:** these are lower bounds from peak hardware numbers; real kernels reach only part of them.

@@@ KV Cache Sizing From First Principles | kv-cache,memory | 2309.06180 | Efficient Memory Management for LLM Serving with PagedAttention
The KV cache stores keys and values of every previous token so they are not recomputed. Its size is `2 x layers x kv_heads x head_dim x tokens x bytes`.

- It grows linearly with both context length and batch size.
- Grouped-query attention shrinks it by the ratio of query heads to KV heads.

```python
def kv_gib(layers, kv_heads, head_dim, tokens, batch=1, bytes_per=2):
    return 2 * layers * kv_heads * head_dim * tokens * batch * bytes_per / 2**30
for kv in (32, 8, 1):
    print(f"kv_heads={kv:2d}: {kv_gib(32, kv, 128, 8192, batch=16):.2f} GiB")
```

**Pitfall:** reserving the maximum context for every request wastes most of this memory, which is why paged allocators exist.

@@@ Paged KV Allocation and Fragmentation | vllm,memory | 2309.06180 | Efficient Memory Management for LLM Serving with PagedAttention
Paged allocation gives each sequence fixed-size blocks on demand, like virtual memory. Waste is limited to the last partly filled block.

- A block table maps logical positions to physical blocks.
- Sequences with a shared prefix can point at the same blocks.

```python
import math, random
random.seed(0)
lengths = [random.randint(50, 1500) for _ in range(64)]
reserved = 64 * 4096
paged = sum(math.ceil(n / 16) * 16 for n in lengths)
used = sum(lengths)
print(f"static waste {1-used/reserved:.1%}, paged waste {1-used/paged:.2%}")
```

**Pitfall:** very small blocks cut waste further but add bookkeeping and scattered memory access.

@@@ Continuous Batching at Iteration Level | batching,scheduling | 2309.06180 | Efficient Memory Management for LLM Serving with PagedAttention
Static batching waits for the longest sequence before accepting new work. Continuous batching reschedules after every decode step, so a finished slot is refilled at once.

- Output lengths vary widely, so static batches spend many steps on empty slots.
- Admission is limited by free KV blocks, not only by slot count.

```python
import random
random.seed(1)
jobs = [random.choice([8, 16, 32, 256]) for _ in range(64)]
B = 8
static = sum(max(jobs[i:i+B]) for i in range(0, len(jobs), B))
slots, q, steps = [], jobs[:], 0
while q or slots:
    while q and len(slots) < B: slots.append(q.pop(0))
    slots = [s - 1 for s in slots if s > 1]
    steps += 1
print("static steps:", static, "| continuous steps:", steps)
```

**Pitfall:** admitting long prefills in the middle of decoding stalls everyone unless the prefill is chunked.

@@@ Chunked Prefill and Latency Targets | scheduling,latency | 2403.02310 | Taming Throughput-Latency Tradeoff with Sarathi-Serve
A long prompt processed in one go freezes all running decodes. Splitting it into chunks and mixing each chunk with decode tokens bounds the pause.

- Each step has a token budget shared by decodes and one prefill chunk.
- Smaller chunks give smoother streaming and slightly more total work.

```python
prompt, budget, decodes = 6000, 512, 40
chunk = budget - decodes
steps = -(-prompt // chunk)
print(f"chunk {chunk} tokens, {steps} steps, worst step {budget} tokens (unchunked {prompt + decodes})")
```

**Pitfall:** a budget that is too small raises time to first token for the new request.

@@@ Prefix Caching With a Token Trie | caching,serving | 2312.07104 | SGLang: Efficient Execution of Structured Language Model Programs
Many requests start with the same system prompt. A radix tree over token ids finds the longest cached prefix so only the suffix is prefilled.

- Put stable content first and variable content last.
- Evict least recently used branches when memory runs short.

```python
trie = {}
def insert_and_hit(tokens):
    node, hit, matching = trie, 0, True
    for t in tokens:
        if matching and t in node: hit += 1
        else: matching = False
        node = node.setdefault(t, {})
    return hit
system = list(range(900))
for i, user in enumerate([[1, 2, 3], [1, 2, 9], [7]]):
    req = system + user
    print(f"request {i}: reused {insert_and_hit(req)}/{len(req)} tokens")
```

**Pitfall:** a timestamp at the top of the system prompt changes the first tokens and removes all reuse.

@@@ Grouped-Query Attention | attention,memory | 2305.13245 | GQA: Training Generalized Multi-Query Transformer Models
GQA lets several query heads share one key and value head, between full multi-head attention and multi-query attention.

- KV memory and bandwidth fall by the group size.
- Implementation repeats the KV heads before the usual attention product.

```python
import numpy as np
rng = np.random.default_rng(0)
q = rng.standard_normal((8, 5, 16))
k = rng.standard_normal((2, 5, 16))
k_rep = np.repeat(k, q.shape[0] // k.shape[0], axis=0)
scores = q @ k_rep.transpose(0, 2, 1) / np.sqrt(16)
print("scores", scores.shape, "| stored KV heads", k.shape[0], "of", q.shape[0])
```

**Pitfall:** converting an existing multi-head checkpoint by averaging heads loses quality without further training.

@@@ Sliding-Window Attention and Rolling Buffers | attention,long-context | 2004.05150 | Longformer: The Long-Document Transformer
Restricting each token to the last W positions makes cost linear in length and lets the cache be a ring buffer.

- Stacked layers extend the effective reach to about layers times W.
- Position `i` is stored at `i mod W`.

```python
W, buf = 4, [None] * 4
for i, tok in enumerate("the cat sat on the mat".split()):
    buf[i % W] = tok
    print(i, [t for t in buf if t])
```

**Pitfall:** facts older than the reach are gone; hybrids keep some full-attention layers.

@@@ Speculative Decoding and Acceptance Rate | speculative-decoding,latency | 2211.17192 | Fast Inference from Transformers via Speculative Decoding
A cheap draft model proposes several tokens and the target model checks them in one pass. Rejection sampling keeps the output distribution exactly that of the target.

- With acceptance probability `a` and draft length `k`, expected tokens per target pass are `(1 - a^(k+1)) / (1 - a)`.

```python
for a in (0.5, 0.8, 0.95):
    print(f"a={a}: " + ", ".join(f"k={k}->{(1-a**(k+1))/(1-a):.2f}" for k in (2, 4, 8)))
```

**Pitfall:** the formula ignores draft cost, so a slow draft model can make decoding slower.

@@@ Sampling: Temperature, Top-p and Min-p | sampling,decoding | 1904.09751 | The Curious Case of Neural Text Degeneration
Sampling settings decide how much of the tail of the next-token distribution can be chosen.

- Temperature reshapes the whole distribution; top-p keeps the smallest set reaching mass p; min-p keeps tokens above a fraction of the top probability.

```python
import numpy as np
logits = np.array([4.0, 3.2, 2.0, 0.5, -1.0, -2.0])
for T in (0.5, 1.0, 1.5):
    p = np.exp(logits / T); p /= p.sum()
    nucleus = int(np.searchsorted(np.cumsum(p), 0.9) + 1)
    minp = int((p >= 0.1 * p.max()).sum())
    print(f"T={T}: top={p[0]:.2f} top-p keeps {nucleus}, min-p keeps {minp}")
```

**Pitfall:** stacking many filters makes behaviour hard to reason about; change one setting at a time.

@@@ Constrained Decoding With a State Machine | structured-output,decoding | 2307.09702 | Efficient Guided Generation for Large Language Models
To guarantee valid output, mask every token the grammar does not allow in the current state.

- A regular expression compiles to a finite-state machine; JSON needs a context-free grammar.

```python
import random
random.seed(3)
fsm = {"start": {"{": "key"}, "key": {'"id":': "num"}, "num": {d: "num2" for d in "123"},
       "num2": {**{d: "num2" for d in "0123"}, "}": "end"}}
state, out = "start", ""
while state != "end":
    tok = random.choice(list(fsm[state]))
    out += tok; state = fsm[state][tok]
print(out)
```

**Pitfall:** valid syntax does not mean correct values; still validate meaning.

@@@ Symmetric and Asymmetric Integer Quantization | quantization,compression | 2208.07339 | LLM.int8(): 8-bit Matrix Multiplication for Transformers at Scale
Quantization maps floats to small integers with a scale and sometimes a zero point.

- Symmetric uses one scale around zero; asymmetric also shifts, which suits skewed activations.

```python
import numpy as np
x = np.random.default_rng(0).gamma(2.0, 1.0, 10000)
s = np.abs(x).max() / 127
sym = np.round(x / s) * s
s2 = (x.max() - x.min()) / 255
asym = np.round((x - x.min()) / s2) * s2 + x.min()
print(f"symmetric MSE {np.mean((x-sym)**2):.2e}, asymmetric MSE {np.mean((x-asym)**2):.2e}")
```

**Pitfall:** one outlier sets the scale for everything; see the next lessons.

@@@ Per-Channel Scales and Outliers | quantization,outliers | 2208.07339 | LLM.int8(): 8-bit Matrix Multiplication for Transformers at Scale
A single scale per tensor lets the widest channel decide the step size for all others.

- Per-channel scales adapt to each row.
- Very large activation channels can be kept in higher precision.

```python
import numpy as np
W = np.random.default_rng(1).standard_normal((8, 256)); W[0] *= 40
def q(x, s): return np.round(x / s) * s
per_tensor = q(W, np.abs(W).max() / 127)
per_channel = q(W, np.abs(W).max(axis=1, keepdims=True) / 127)
for name, y in (("per-tensor", per_tensor), ("per-channel", per_channel)):
    err = np.linalg.norm((W - y)[1:]) / np.linalg.norm(W[1:])
    print(f"{name}: relative error on normal channels {err:.4f}")
```

**Pitfall:** per-channel activation scales need kernel support; weights are easier.

@@@ Four-Bit Weights and Block-Wise Scales | quantization,4-bit | 2210.17323 | GPTQ: Accurate Post-Training Quantization
With only 16 levels, scales are stored per small block of weights so the range stays tight.

- Smaller blocks lower error and add overhead bits.

```python
import numpy as np
W = np.random.default_rng(2).standard_t(4, size=(64, 1024))
for block in (1024, 128, 32):
    B = W.reshape(-1, block)
    s = np.abs(B).max(axis=1, keepdims=True) / 7
    err = np.linalg.norm(B - np.clip(np.round(B / s), -8, 7) * s) / np.linalg.norm(B)
    print(f"block {block:4d}: error {err:.3f}, bits/weight {4 + 16/block:.2f}")
```

**Pitfall:** GPTQ and AWQ go further by using calibration data; plain rounding is only the baseline.

@@@ Activation-Aware Weight Quantization | quantization,awq | 2306.00978 | AWQ: Activation-aware Weight Quantization
AWQ observes that a few input channels carry most of the signal. It scales those up before rounding and divides the activation by the same factor.

```python
import numpy as np
rng = np.random.default_rng(3)
W = rng.standard_normal((32, 64)); X = rng.standard_normal((500, 64)); X[:, :3] *= 12
def q4(M):
    s = np.abs(M).max(axis=1, keepdims=True) / 7
    return np.round(M / s) * s
ref = X @ W.T
for a in (0.0, 0.25, 0.5):
    c = np.abs(X).mean(axis=0) ** a
    err = np.linalg.norm(X / c @ q4(W * c).T - ref) / np.linalg.norm(ref)
    print(f"alpha={a}: output error {err:.4f}")
```

**Pitfall:** the best exponent differs per layer, so real implementations search for it.

@@@ Magnitude Pruning and Sparsity | pruning,compression | 2301.00774 | SparseGPT: Massive Language Models Can be Accurately Pruned in One-Shot
Pruning zeroes the weights that matter least. Magnitude is the simplest score.

```python
import numpy as np
rng = np.random.default_rng(4)
W = rng.laplace(size=(128, 128)); x = rng.standard_normal((128, 100)); ref = W @ x
for sparsity in (0.25, 0.5, 0.75):
    P = np.where(np.abs(W) >= np.quantile(np.abs(W), sparsity), W, 0)
    print(f"{sparsity:.0%} zeros: output error {np.linalg.norm(P@x-ref)/np.linalg.norm(ref):.3f}")
```

**Pitfall:** unstructured zeros rarely speed up GPUs; structured patterns such as 2:4 do.

@@@ Low-Rank Compression With the SVD | low-rank,compression | 2106.09685 | LoRA: Low-Rank Adaptation of Large Language Models
If a matrix is close to low rank, two thin matrices replace it with fewer parameters.

```python
import numpy as np
rng = np.random.default_rng(5)
A = rng.standard_normal((256, 16)) @ rng.standard_normal((16, 256)) + 0.1 * rng.standard_normal((256, 256))
U, S, Vt = np.linalg.svd(A)
for r in (4, 16, 64):
    err = np.linalg.norm(A - (U[:, :r] * S[:r]) @ Vt[:r]) / np.linalg.norm(A)
    print(f"rank {r:2d}: error {err:.3f}, params {2*256*r/256**2:.1%}")
```

**Pitfall:** trained weight matrices are often not low rank, although fine-tuning updates usually are.

@@@ Knowledge Distillation Losses | distillation,training | 1503.02531 | Distilling the Knowledge in a Neural Network
A small student learns from the teacher's softened probabilities, which carry more information than a single label.

- The soft loss is a KL divergence at temperature T, multiplied by T squared.

```python
import numpy as np
def sm(z, T): e = np.exp(z / T); return e / e.sum()
t, s = np.array([6.0, 3.0, 1.0]), np.array([4.0, 4.0, 0.0])
for T in (1, 2, 4):
    p, q = sm(t, T), sm(s, T)
    print(f"T={T}: teacher {np.round(p, 3)}, loss {T*T*np.sum(p*np.log(p/q)):.3f}")
```

**Pitfall:** the student inherits the teacher's mistakes; keep some real labels.

@@@ Mixture-of-Experts Routing Cost | moe,routing | 2101.03961 | Switch Transformers
An MoE layer holds many experts and runs only a few per token, separating total parameters from work per token.

- Uneven routing overloads some experts, so capacity limits and balance losses are used.

```python
import numpy as np
rng = np.random.default_rng(6)
logits = rng.standard_normal((4096, 16)); logits[:, 0] += 1.0
top2 = np.argsort(logits, axis=1)[:, -2:]
load = np.bincount(top2.ravel(), minlength=16)
print(f"active fraction {2/16:.1%}; max load {load.max()/load.mean():.2f}x the mean")
```

**Pitfall:** all experts must still sit in memory, so MoE saves compute, not capacity.

@@@ Disaggregating Prefill and Decode | serving,architecture | 2401.09670 | DistServe: Disaggregating Prefill and Decoding
Running the two phases on separate pools stops them from interfering. The price is moving the KV cache between machines.

```python
tokens = 8000
kv_bytes = 2 * 32 * 8 * 128 * tokens * 2
for name, gbps in (("100 Gb Ethernet", 100), ("400 Gb InfiniBand", 400)):
    print(f"{name}: {kv_bytes*8/(gbps*1e9)*1000:.1f} ms to move {kv_bytes/2**30:.2f} GiB")
```

**Pitfall:** with short outputs or slow links, transfer cost can outweigh the benefit.

@@@ Activation Checkpointing | training,memory | 1604.06174 | Training Deep Nets with Sublinear Memory Cost
Store only some activations in the forward pass and recompute the rest in the backward pass.

- Checkpointing every k layers costs about n/k + k units of memory, smallest near the square root of n.

```python
n = 64
for k in (1, 4, 8, 16, 64):
    print(f"segment {k:2d}: memory units {n//k + k}")
```

**Pitfall:** extra forward work adds roughly a third to training compute.

@@@ Sharding Optimizer State (ZeRO) | training,distributed | 1910.02054 | ZeRO: Memory Optimizations Toward Training Trillion Parameter Models
Plain data parallelism copies parameters, gradients and optimizer state on every GPU. ZeRO splits these copies across ranks.

```python
P, N = 10e9, 8
params, grads, adam = 2*P, 2*P, 8*P     # BF16 weights and grads, FP32 Adam moments
stages = {"plain": params+grads+adam, "ZeRO-1": params+grads+adam/N,
          "ZeRO-2": params+grads/N+adam/N, "ZeRO-3": (params+grads+adam)/N}
for name, b in stages.items(): print(f"{name:7s} {b/1e9:6.1f} GB per GPU")
```

**Pitfall:** less memory means more communication, especially in stage 3.

@@@ Mixed Precision and Why BF16 Is Common | precision,training | 1910.02054 | ZeRO: Memory Optimizations Toward Training Trillion Parameter Models
FP16 has more precision but a small exponent range; BF16 keeps the FP32 range with fewer mantissa bits.

```python
import numpy as np
for x in (1e-8, 1.0001, 70000.0):
    with np.errstate(over="ignore"):
        print(f"{x}: float16 -> {np.float16(x)}")
```

**Pitfall:** tiny gradients become zero in FP16 without loss scaling.

@@@ Attention Cost and Tiling | attention,hardware | 2205.14135 | FlashAttention: Fast and Memory-Efficient Exact Attention
Exact attention can be computed block by block without ever building the full n by n matrix in slow memory.

```python
import numpy as np
rng = np.random.default_rng(7)
q, k, v = (rng.standard_normal((200, 32)) for _ in range(3))
def softmax(x): e = np.exp(x - x.max(1, keepdims=True)); return e / e.sum(1, keepdims=True)
full = softmax(q @ k.T) @ v
m = np.full((200, 1), -np.inf); l = np.zeros((200, 1)); o = np.zeros((200, 32))
for i in range(0, 200, 64):
    s = q @ k[i:i+64].T
    m2 = np.maximum(m, s.max(1, keepdims=True)); p = np.exp(s - m2); c = np.exp(m - m2)
    l = l * c + p.sum(1, keepdims=True); o = o * c + p @ v[i:i+64]; m = m2
print("max difference:", f"{np.abs(o / l - full).max():.1e}")
```

**Pitfall:** the speed comes from memory locality on real hardware, which this NumPy version does not show.

@@@ Rotary Position Embeddings | positional-encoding,architecture | 2104.09864 | RoFormer: Enhanced Transformer with Rotary Position Embedding
RoPE rotates pairs of query and key values by an angle proportional to position, so their dot product depends on the distance between them.

```python
import numpy as np
def rot(v, pos, theta=0.1):
    c, s = np.cos(pos*theta), np.sin(pos*theta)
    return np.array([c*v[0]-s*v[1], s*v[0]+c*v[1]])
q, k = np.array([1.0, 2.0]), np.array([0.5, -1.0])
for m, n in ((3, 1), (10, 8), (100, 98)):
    print(f"positions {m},{n}: score {rot(q, m) @ rot(k, n):.6f}")
```

**Pitfall:** running far past the trained length still needs frequency scaling or fine-tuning.

@@@ Evicting Tokens From the KV Cache | kv-cache,long-context | 2306.14048 | H2O: Heavy-Hitter Oracle for Efficient Generative Inference
When the cache is full, keep the tokens that have received the most attention plus the most recent ones.

```python
import numpy as np
rng = np.random.default_rng(8)
heat = rng.pareto(1.5, 40)
heavy = set(np.argsort(heat)[-8:]); recent = set(range(32, 40))
keep = sorted(heavy | recent)
print(f"keep {len(keep)}/40 tokens covering {heat[keep].sum()/heat.sum():.1%} of attention mass")
```

**Pitfall:** a token that was unimportant so far can become important later.

@@@ Load Testing: Percentiles Over Averages | serving,observability | 2403.02310 | Taming Throughput-Latency Tradeoff with Sarathi-Serve
Users feel the slow tail. Report p50, p95 and p99 of time to first token and time per token at a stated request rate.

```python
import numpy as np
rng = np.random.default_rng(9)
lat = rng.lognormal(mean=np.log(200), sigma=0.6, size=10000)
print(f"mean {lat.mean():.0f} ms")
for p in (50, 95, 99): print(f"p{p} {np.percentile(lat, p):.0f} ms")
```

**Pitfall:** a closed-loop load generator slows down with the server and hides the tail.

@@@ Cost per Million Tokens | economics,serving | 2309.06180 | Efficient Memory Management for LLM Serving with PagedAttention
Self-hosting cost follows from hourly GPU price and achieved throughput.

```python
price = 2.50                 # assumed GPU price per hour, for illustration
for tps, util in ((500, 0.3), (2000, 0.3), (2000, 0.8)):
    cost = price / (tps * util * 3600) * 1e6
    print(f"{tps} tok/s at {util:.0%} use: ${cost:.3f} per 1M tokens")
```

**Pitfall:** idle hours often cost more than any kernel optimisation saves.
