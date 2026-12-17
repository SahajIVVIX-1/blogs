---
title: "Inference Systems & Efficient AI · Knowledge Distillation Losses"
date: "2026-12-10"
categories: ["study"]
tags: ["distillation","training","phase-16"]
summary: "Knowledge Distillation Losses: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "Distilling the Knowledge in a Neural Network"
    url: "https://arxiv.org/abs/1503.02531"
    publisher: "arXiv"
phase: 16
step: 18
draft: false
---

# Knowledge Distillation Losses

A small student learns from the teacher's softened probabilities, which carry more information than a single label.

- The soft loss is a KL divergence at temperature T, multiplied by T squared.

## Runnable example

```python
import numpy as np
def sm(z, T): e = np.exp(z / T); return e / e.sum()
t, s = np.array([6.0, 3.0, 1.0]), np.array([4.0, 4.0, 0.0])
for T in (1, 2, 4):
    p, q = sm(t, T), sm(s, T)
    print(f"T={T}: teacher {np.round(p, 3)}, loss {T*T*np.sum(p*np.log(p/q)):.3f}")
```

Output:

```text
T=1: teacher [0.946 0.047 0.006], loss 0.500
T=2: teacher [0.766 0.171 0.063], loss 0.818
T=4: teacher [0.569 0.269 0.163], loss 0.883
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Knowledge Distillation Losses"]):::title
    a["Input batch"]
    b["Teacher logits"]
    c["Student logits"]
    d["Soften both with temperature T"]
    e["KL divergence times T squared"]
    f["Add label cross-entropy"]
    g(["Update the student"])
    T ~~~ a
    a --> b
    b --> d
    a --> c
    c --> d
    d --> e
    e --> f
    f --> g
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** the student inherits the teacher's mistakes; keep some real labels.
