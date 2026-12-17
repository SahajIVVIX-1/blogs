---
title: "Inference Systems & Efficient AI · Activation-Aware Weight Quantization"
date: "2026-12-08"
categories: ["study"]
tags: ["quantization","awq","phase-16"]
summary: "Activation-Aware Weight Quantization: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "AWQ: Activation-aware Weight Quantization"
    url: "https://arxiv.org/abs/2306.00978"
    publisher: "arXiv"
phase: 16
step: 15
draft: false
---

# Activation-Aware Weight Quantization

AWQ observes that a few input channels carry most of the signal. It scales those up before rounding and divides the activation by the same factor.

## Runnable example

```python
import numpy as np
rng = np.random.default_rng(3)
W = rng.standard_normal((32, 64)); X = rng.standard_normal((500, 64)); X[:, :3] *= 12
def q4(M):
    s = np.abs(M).max(axis=1, keepdims=True) / 7
    return np.round(M / s) * s
ref = X @ W.T
for a in (0.0, 0.25, 0.5):
    c = np.abs(X).mean(axis=0) ** a
    err = np.linalg.norm(X / c @ q4(W * c).T - ref) / np.linalg.norm(ref)
    print(f"alpha={a}: output error {err:.4f}")
```

Output:

```text
alpha=0.0: output error 0.1024
alpha=0.25: output error 0.0719
alpha=0.5: output error 0.0886
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Activation-Aware Weight Quantization"]):::title
    a["Calibration activations"]
    b["Mean magnitude per input channel"]
    c["Scale salient weight channels up"]
    d["Quantize the weights"]
    e["Divide activations by the same scale"]
    f{"Output error lowest?"}
    g(["Chosen exponent"])
    T ~~~ a
    a --> b
    b --> c
    c --> d
    d --> e
    e --> f
    f -- "no" --> c
    f -- "yes" --> g
    class f dec
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** the best exponent differs per layer, so real implementations search for it.
