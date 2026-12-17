---
title: "Inference Systems & Efficient AI · Rotary Position Embeddings"
date: "2026-12-16"
categories: ["study"]
tags: ["positional-encoding","architecture","phase-16"]
summary: "Rotary Position Embeddings: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "RoFormer: Enhanced Transformer with Rotary Position Embedding"
    url: "https://arxiv.org/abs/2104.09864"
    publisher: "arXiv"
phase: 16
step: 25
draft: false
---

# Rotary Position Embeddings

RoPE rotates pairs of query and key values by an angle proportional to position, so their dot product depends on the distance between them.

## Runnable example

```python
import numpy as np
def rot(v, pos, theta=0.1):
    c, s = np.cos(pos*theta), np.sin(pos*theta)
    return np.array([c*v[0]-s*v[1], s*v[0]+c*v[1]])
q, k = np.array([1.0, 2.0]), np.array([0.5, -1.0])
for m, n in ((3, 1), (10, 8), (100, 98)):
    print(f"positions {m},{n}: score {rot(q, m) @ rot(k, n):.6f}")
```

Output:

```text
positions 3,1: score -1.867439
positions 10,8: score -1.867439
positions 100,98: score -1.867439
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Rotary Position Embeddings"]):::title
    a["Query and key pairs"]
    b["Rotate query by position m"]
    c["Rotate key by position n"]
    d["Dot product"]
    e["Depends on m minus n"]
    f(["Relative position without added vectors"])
    T ~~~ a
    a --> b
    b --> d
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

**Pitfall:** running far past the trained length still needs frequency scaling or fine-tuning.
