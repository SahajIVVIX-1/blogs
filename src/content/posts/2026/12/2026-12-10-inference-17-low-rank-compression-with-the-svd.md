---
title: "Inference Systems & Efficient AI · Low-Rank Compression With the SVD"
date: "2026-12-10"
categories: ["study"]
tags: ["low-rank","compression","phase-16"]
summary: "Low-Rank Compression With the SVD: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "LoRA: Low-Rank Adaptation of Large Language Models"
    url: "https://arxiv.org/abs/2106.09685"
    publisher: "arXiv"
phase: 16
step: 17
draft: false
---

# Low-Rank Compression With the SVD

If a matrix is close to low rank, two thin matrices replace it with fewer parameters.

## Runnable example

```python
import numpy as np
rng = np.random.default_rng(5)
A = rng.standard_normal((256, 16)) @ rng.standard_normal((16, 256)) + 0.1 * rng.standard_normal((256, 256))
U, S, Vt = np.linalg.svd(A)
for r in (4, 16, 64):
    err = np.linalg.norm(A - (U[:, :r] * S[:r]) @ Vt[:r]) / np.linalg.norm(A)
    print(f"rank {r:2d}: error {err:.3f}, params {2*256*r/256**2:.1%}")
```

Output:

```text
rank  4: error 0.783, params 3.1%
rank 16: error 0.023, params 12.5%
rank 64: error 0.016, params 50.0%
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Low-Rank Compression With the SVD"]):::title
    a["Matrix A"]
    b["Singular value decomposition"]
    c["Keep the top r values"]
    d{"Error below the target?"}
    e["Store two thin factors"]
    f["Increase r"]
    g(["Compressed layer"])
    T ~~~ a
    a --> b
    b --> c
    c --> d
    d -- "yes" --> e
    e --> g
    d -- "no" --> f
    f --> c
    class d dec
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** trained weight matrices are often not low rank, although fine-tuning updates usually are.
