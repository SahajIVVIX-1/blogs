---
title: "Inference Systems & Efficient AI · Activation Checkpointing"
date: "2026-12-13"
categories: ["study"]
tags: ["training","memory","phase-16"]
summary: "Activation Checkpointing: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "Training Deep Nets with Sublinear Memory Cost"
    url: "https://arxiv.org/abs/1604.06174"
    publisher: "arXiv"
phase: 16
step: 21
draft: false
---

# Activation Checkpointing

Store only some activations in the forward pass and recompute the rest in the backward pass.

- Checkpointing every k layers costs about n/k + k units of memory, smallest near the square root of n.

## Runnable example

```python
n = 64
for k in (1, 4, 8, 16, 64):
    print(f"segment {k:2d}: memory units {n//k + k}")
```

Output:

```text
segment  1: memory units 65
segment  4: memory units 20
segment  8: memory units 16
segment 16: memory units 20
segment 64: memory units 65
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Activation Checkpointing"]):::title
    a["Forward pass"]
    b["Save every k-th activation"]
    c["Backward reaches a segment"]
    d["Recompute that segment"]
    e["Compute gradients and free memory"]
    f{"Segments left?"}
    g(["Memory traded for compute"])
    T ~~~ a
    a --> b
    b --> c
    c --> d
    d --> e
    e --> f
    f -- "yes" --> c
    f -- "no" --> g
    class f dec
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** extra forward work adds roughly a third to training compute.
