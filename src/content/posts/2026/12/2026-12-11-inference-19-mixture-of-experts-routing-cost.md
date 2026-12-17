---
title: "Inference Systems & Efficient AI · Mixture-of-Experts Routing Cost"
date: "2026-12-11"
categories: ["study"]
tags: ["moe","routing","phase-16"]
summary: "Mixture-of-Experts Routing Cost: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "Switch Transformers"
    url: "https://arxiv.org/abs/2101.03961"
    publisher: "arXiv"
phase: 16
step: 19
draft: false
---

# Mixture-of-Experts Routing Cost

An MoE layer holds many experts and runs only a few per token, separating total parameters from work per token.

- Uneven routing overloads some experts, so capacity limits and balance losses are used.

## Runnable example

```python
import numpy as np
rng = np.random.default_rng(6)
logits = rng.standard_normal((4096, 16)); logits[:, 0] += 1.0
top2 = np.argsort(logits, axis=1)[:, -2:]
load = np.bincount(top2.ravel(), minlength=16)
print(f"active fraction {2/16:.1%}; max load {load.max()/load.mean():.2f}x the mean")
```

Output:

```text
active fraction 12.5%; max load 3.34x the mean
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Mixture-of-Experts Routing Cost"]):::title
    a["Token"]
    b["Router scores the experts"]
    c["Pick the top k"]
    d{"Expert at capacity?"}
    e["Reroute or drop"]
    f["Run the expert"]
    g(["Weighted sum"])
    T ~~~ a
    a --> b
    b --> c
    c --> d
    d -- "yes" --> e
    e --> g
    d -- "no" --> f
    f --> g
    class d dec
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** all experts must still sit in memory, so MoE saves compute, not capacity.
