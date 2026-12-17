---
title: "Inference Systems & Efficient AI · Magnitude Pruning and Sparsity"
date: "2026-12-09"
categories: ["study"]
tags: ["pruning","compression","phase-16"]
summary: "Magnitude Pruning and Sparsity: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "SparseGPT: Massive Language Models Can be Accurately Pruned in One-Shot"
    url: "https://arxiv.org/abs/2301.00774"
    publisher: "arXiv"
phase: 16
step: 16
draft: false
---

# Magnitude Pruning and Sparsity

Pruning zeroes the weights that matter least. Magnitude is the simplest score.

## Runnable example

```python
import numpy as np
rng = np.random.default_rng(4)
W = rng.laplace(size=(128, 128)); x = rng.standard_normal((128, 100)); ref = W @ x
for sparsity in (0.25, 0.5, 0.75):
    P = np.where(np.abs(W) >= np.quantile(np.abs(W), sparsity), W, 0)
    print(f"{sparsity:.0%} zeros: output error {np.linalg.norm(P@x-ref)/np.linalg.norm(ref):.3f}")
```

Output:

```text
25% zeros: output error 0.058
50% zeros: output error 0.185
75% zeros: output error 0.413
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Magnitude Pruning and Sparsity"]):::title
    a["Trained weights"]
    b["Score by magnitude"]
    c["Zero the smallest fraction"]
    d["Evaluate the output error"]
    e{"Quality kept?"}
    f["Raise sparsity or use a structured pattern"]
    g["Lower sparsity"]
    h(["Pruned model"])
    T ~~~ a
    a --> b
    b --> c
    c --> d
    d --> e
    e -- "yes" --> f
    f --> h
    e -- "no" --> g
    g --> c
    class e dec
    class h term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** unstructured zeros rarely speed up GPUs; structured patterns such as 2:4 do.
