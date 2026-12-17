---
title: "Inference Systems & Efficient AI · Symmetric and Asymmetric Integer Quantization"
date: "2026-12-06"
categories: ["study"]
tags: ["quantization","compression","phase-16"]
summary: "Symmetric and Asymmetric Integer Quantization: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "LLM.int8(): 8-bit Matrix Multiplication for Transformers at Scale"
    url: "https://arxiv.org/abs/2208.07339"
    publisher: "arXiv"
phase: 16
step: 12
draft: false
---

# Symmetric and Asymmetric Integer Quantization

Quantization maps floats to small integers with a scale and sometimes a zero point.

- Symmetric uses one scale around zero; asymmetric also shifts, which suits skewed activations.

## Runnable example

```python
import numpy as np
x = np.random.default_rng(0).gamma(2.0, 1.0, 10000)
s = np.abs(x).max() / 127
sym = np.round(x / s) * s
s2 = (x.max() - x.min()) / 255
asym = np.round((x - x.min()) / s2) * s2 + x.min()
print(f"symmetric MSE {np.mean((x-sym)**2):.2e}, asymmetric MSE {np.mean((x-asym)**2):.2e}")
```

Output:

```text
symmetric MSE 8.91e-04, asymmetric MSE 2.15e-04
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Symmetric and Asymmetric Integer Quantization"]):::title
    a["Float tensor"]
    b{"Skewed range?"}
    c["Symmetric: one scale"]
    d["Asymmetric: scale and zero point"]
    e["Round to integers"]
    f["Dequantize"]
    g(["Measure the error"])
    T ~~~ a
    a --> b
    b -- "no" --> c
    c --> e
    b -- "yes" --> d
    d --> e
    e --> f
    f --> g
    class b dec
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** one outlier sets the scale for everything; see the next lessons.
