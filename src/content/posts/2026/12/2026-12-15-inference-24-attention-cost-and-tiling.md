---
title: "Inference Systems & Efficient AI · Attention Cost and Tiling"
date: "2026-12-15"
categories: ["study"]
tags: ["attention","hardware","phase-16"]
summary: "Attention Cost and Tiling: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "FlashAttention: Fast and Memory-Efficient Exact Attention"
    url: "https://arxiv.org/abs/2205.14135"
    publisher: "arXiv"
phase: 16
step: 24
draft: false
---

# Attention Cost and Tiling

Exact attention can be computed block by block without ever building the full n by n matrix in slow memory.

## Runnable example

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

Output:

```text
max difference: 3.6e-15
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Attention Cost and Tiling"]):::title
    a["Queries, keys, values"]
    b["Load one key block"]
    c["Update the running maximum and sum"]
    d["Rescale the partial output"]
    e{"More blocks?"}
    f(["Same result as full attention"])
    T ~~~ a
    a --> b
    b --> c
    c --> d
    d --> e
    e -- "yes" --> b
    e -- "no" --> f
    class e dec
    class f term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** the speed comes from memory locality on real hardware, which this NumPy version does not show.
