---
title: "Inference Systems & Efficient AI · Sampling: Temperature, Top-p and Min-p"
date: "2026-12-04"
categories: ["study"]
tags: ["sampling","decoding","phase-16"]
summary: "Sampling: Temperature, Top-p and Min-p: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "The Curious Case of Neural Text Degeneration"
    url: "https://arxiv.org/abs/1904.09751"
    publisher: "arXiv"
phase: 16
step: 10
draft: false
---

# Sampling: Temperature, Top-p and Min-p

Sampling settings decide how much of the tail of the next-token distribution can be chosen.

- Temperature reshapes the whole distribution; top-p keeps the smallest set reaching mass p; min-p keeps tokens above a fraction of the top probability.

## Runnable example

```python
import numpy as np
logits = np.array([4.0, 3.2, 2.0, 0.5, -1.0, -2.0])
for T in (0.5, 1.0, 1.5):
    p = np.exp(logits / T); p /= p.sum()
    nucleus = int(np.searchsorted(np.cumsum(p), 0.9) + 1)
    minp = int((p >= 0.1 * p.max()).sum())
    print(f"T={T}: top={p[0]:.2f} top-p keeps {nucleus}, min-p keeps {minp}")
```

Output:

```text
T=0.5: top=0.82 top-p keeps 2, min-p keeps 2
T=1.0: top=0.62 top-p keeps 3, min-p keeps 3
T=1.5: top=0.50 top-p keeps 3, min-p keeps 3
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Sampling: Temperature, Top-p and Min-p"]):::title
    a["Logits"]
    b["Divide by temperature"]
    c["Softmax"]
    d{"Filter?"}
    e["Top-p keeps mass p"]
    f["Min-p keeps a fraction of the top"]
    g["Sample"]
    h(["Next token"])
    T ~~~ a
    a --> b
    b --> c
    c --> d
    d -- "nucleus" --> e
    e --> g
    d -- "relative" --> f
    f --> g
    g --> h
    class d dec
    class h term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** stacking many filters makes behaviour hard to reason about; change one setting at a time.
