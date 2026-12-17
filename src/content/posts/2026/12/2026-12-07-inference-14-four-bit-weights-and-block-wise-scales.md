---
title: "Inference Systems & Efficient AI · Four-Bit Weights and Block-Wise Scales"
date: "2026-12-07"
categories: ["study"]
tags: ["quantization","4-bit","phase-16"]
summary: "Four-Bit Weights and Block-Wise Scales: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "GPTQ: Accurate Post-Training Quantization"
    url: "https://arxiv.org/abs/2210.17323"
    publisher: "arXiv"
phase: 16
step: 14
draft: false
---

# Four-Bit Weights and Block-Wise Scales

With only 16 levels, scales are stored per small block of weights so the range stays tight.

- Smaller blocks lower error and add overhead bits.

## Runnable example

```python
import numpy as np
W = np.random.default_rng(2).standard_t(4, size=(64, 1024))
for block in (1024, 128, 32):
    B = W.reshape(-1, block)
    s = np.abs(B).max(axis=1, keepdims=True) / 7
    err = np.linalg.norm(B - np.clip(np.round(B / s), -8, 7) * s) / np.linalg.norm(B)
    print(f"block {block:4d}: error {err:.3f}, bits/weight {4 + 16/block:.2f}")
```

Output:

```text
block 1024: error 0.325, bits/weight 4.02
block  128: error 0.194, bits/weight 4.12
block   32: error 0.132, bits/weight 4.50
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Four-Bit Weights and Block-Wise Scales"]):::title
    a["Weights"]
    b["Split into blocks"]
    c["One scale per block"]
    d["Round to 16 levels"]
    e{"Error acceptable?"}
    f["Use smaller blocks or calibration"]
    g(["4-bit model"])
    T ~~~ a
    a --> b
    b --> c
    c --> d
    d --> e
    e -- "no" --> f
    f --> b
    e -- "yes" --> g
    class e dec
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** GPTQ and AWQ go further by using calibration data; plain rounding is only the baseline.
