---
title: "Inference Systems & Efficient AI · Mixed Precision and Why BF16 Is Common"
date: "2026-12-14"
categories: ["study"]
tags: ["precision","training","phase-16"]
summary: "Mixed Precision and Why BF16 Is Common: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "ZeRO: Memory Optimizations Toward Training Trillion Parameter Models"
    url: "https://arxiv.org/abs/1910.02054"
    publisher: "arXiv"
phase: 16
step: 23
draft: false
---

# Mixed Precision and Why BF16 Is Common

FP16 has more precision but a small exponent range; BF16 keeps the FP32 range with fewer mantissa bits.

## Runnable example

```python
import numpy as np
for x in (1e-8, 1.0001, 70000.0):
    with np.errstate(over="ignore"):
        print(f"{x}: float16 -> {np.float16(x)}")
```

Output:

```text
1e-08: float16 -> 0.0
1.0001: float16 -> 1.0
70000.0: float16 -> inf
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Mixed Precision and Why BF16 Is Common"]):::title
    a["Value to store"]
    b{"Format?"}
    c["FP16: more precision, small range"]
    d["BF16: FP32 range"]
    e{"Gradient underflows?"}
    f["Scale the loss"]
    g(["Stable training"])
    T ~~~ a
    a --> b
    b -- "fp16" --> c
    c --> e
    b -- "bf16" --> d
    d --> g
    e -- "yes" --> f
    f --> g
    e -- "no" --> g
    class b,e dec
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** tiny gradients become zero in FP16 without loss scaling.
