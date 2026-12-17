---
title: "Inference Systems & Efficient AI · Evicting Tokens From the KV Cache"
date: "2026-12-16"
categories: ["study"]
tags: ["kv-cache","long-context","phase-16"]
summary: "Evicting Tokens From the KV Cache: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "H2O: Heavy-Hitter Oracle for Efficient Generative Inference"
    url: "https://arxiv.org/abs/2306.14048"
    publisher: "arXiv"
phase: 16
step: 26
draft: false
---

# Evicting Tokens From the KV Cache

When the cache is full, keep the tokens that have received the most attention plus the most recent ones.

## Runnable example

```python
import numpy as np
rng = np.random.default_rng(8)
heat = rng.pareto(1.5, 40)
heavy = set(np.argsort(heat)[-8:]); recent = set(range(32, 40))
keep = sorted(heavy | recent)
print(f"keep {len(keep)}/40 tokens covering {heat[keep].sum()/heat.sum():.1%} of attention mass")
```

Output:

```text
keep 14/40 tokens covering 75.7% of attention mass
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Evicting Tokens From the KV Cache"]):::title
    a["New token needs cache space"]
    b{"Cache full?"}
    c["Append"]
    d["Rank old tokens by attention received"]
    e["Keep heavy hitters and recent ones"]
    f["Evict the rest"]
    g(["Bounded memory"])
    T ~~~ a
    a --> b
    b -- "no" --> c
    c --> g
    b -- "yes" --> d
    d --> e
    e --> f
    f --> c
    class b dec
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** a token that was unimportant so far can become important later.
