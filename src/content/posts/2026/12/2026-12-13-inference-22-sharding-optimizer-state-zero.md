---
title: "Inference Systems & Efficient AI · Sharding Optimizer State (ZeRO)"
date: "2026-12-13"
categories: ["study"]
tags: ["training","distributed","phase-16"]
summary: "Sharding Optimizer State (ZeRO): the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "ZeRO: Memory Optimizations Toward Training Trillion Parameter Models"
    url: "https://arxiv.org/abs/1910.02054"
    publisher: "arXiv"
phase: 16
step: 22
draft: false
---

# Sharding Optimizer State (ZeRO)

Plain data parallelism copies parameters, gradients and optimizer state on every GPU. ZeRO splits these copies across ranks.

## Runnable example

```python
P, N = 10e9, 8
params, grads, adam = 2*P, 2*P, 8*P     # BF16 weights and grads, FP32 Adam moments
stages = {"plain": params+grads+adam, "ZeRO-1": params+grads+adam/N,
          "ZeRO-2": params+grads/N+adam/N, "ZeRO-3": (params+grads+adam)/N}
for name, b in stages.items(): print(f"{name:7s} {b/1e9:6.1f} GB per GPU")
```

Output:

```text
plain    120.0 GB per GPU
ZeRO-1    50.0 GB per GPU
ZeRO-2    32.5 GB per GPU
ZeRO-3    15.0 GB per GPU
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Sharding Optimizer State (ZeRO)"]):::title
    a["Data-parallel training"]
    b{"ZeRO stage?"}
    c["1: shard optimizer state"]
    d["2: also shard gradients"]
    e["3: also shard parameters"]
    f["Gather when needed"]
    g(["Lower memory per GPU"])
    T ~~~ a
    a --> b
    b -- "one" --> c
    c --> f
    b -- "two" --> d
    d --> f
    b -- "three" --> e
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

**Pitfall:** less memory means more communication, especially in stage 3.
