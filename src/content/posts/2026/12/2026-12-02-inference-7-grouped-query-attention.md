---
title: "Inference Systems & Efficient AI · Grouped-Query Attention"
date: "2026-12-02"
categories: ["study"]
tags: ["attention","memory","phase-16"]
summary: "Grouped-Query Attention: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "GQA: Training Generalized Multi-Query Transformer Models"
    url: "https://arxiv.org/abs/2305.13245"
    publisher: "arXiv"
phase: 16
step: 7
draft: false
---

# Grouped-Query Attention

GQA lets several query heads share one key and value head, between full multi-head attention and multi-query attention.

- KV memory and bandwidth fall by the group size.
- Implementation repeats the KV heads before the usual attention product.

## Runnable example

```python
import numpy as np
rng = np.random.default_rng(0)
q = rng.standard_normal((8, 5, 16))
k = rng.standard_normal((2, 5, 16))
k_rep = np.repeat(k, q.shape[0] // k.shape[0], axis=0)
scores = q @ k_rep.transpose(0, 2, 1) / np.sqrt(16)
print("scores", scores.shape, "| stored KV heads", k.shape[0], "of", q.shape[0])
```

Output:

```text
scores (8, 5, 5) | stored KV heads 2 of 8
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Grouped-Query Attention"]):::title
    a["Input hidden states"]
    b["Project H query heads"]
    c["Project G key and value heads"]
    d["Repeat each KV head H over G times"]
    e["Attention per query head"]
    f(["Concatenate and project"])
    T ~~~ a
    a --> b
    b --> e
    a --> c
    c --> d
    d --> e
    e --> f
    class f term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** converting an existing multi-head checkpoint by averaging heads loses quality without further training.
