---
title: "Inference Systems & Efficient AI · Per-Channel Scales and Outliers"
date: "2026-12-07"
categories: ["study"]
tags: ["quantization","outliers","phase-16"]
summary: "Per-Channel Scales and Outliers: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "LLM.int8(): 8-bit Matrix Multiplication for Transformers at Scale"
    url: "https://arxiv.org/abs/2208.07339"
    publisher: "arXiv"
phase: 16
step: 13
draft: false
---

# Per-Channel Scales and Outliers

A single scale per tensor lets the widest channel decide the step size for all others.

- Per-channel scales adapt to each row.
- Very large activation channels can be kept in higher precision.

## Runnable example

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

Output:

```text
per-tensor: relative error on normal channels 0.2560
per-channel: relative error on normal channels 0.0073
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Per-Channel Scales and Outliers"]):::title
    a["Weight matrix"]
    b["Find the largest value per channel"]
    c{"One channel far larger?"}
    d["Per-channel scales"]
    e["Per-tensor scale is enough"]
    f["Quantize"]
    g(["Compare errors"])
    T ~~~ a
    a --> b
    b --> c
    c -- "yes" --> d
    d --> f
    c -- "no" --> e
    e --> f
    f --> g
    class c dec
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** per-channel activation scales need kernel support; weights are easier.
