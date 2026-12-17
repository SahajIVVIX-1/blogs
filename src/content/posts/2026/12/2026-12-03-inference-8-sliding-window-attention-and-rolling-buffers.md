---
title: "Inference Systems & Efficient AI · Sliding-Window Attention and Rolling Buffers"
date: "2026-12-03"
categories: ["study"]
tags: ["attention","long-context","phase-16"]
summary: "Sliding-Window Attention and Rolling Buffers: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "Longformer: The Long-Document Transformer"
    url: "https://arxiv.org/abs/2004.05150"
    publisher: "arXiv"
phase: 16
step: 8
draft: false
---

# Sliding-Window Attention and Rolling Buffers

Restricting each token to the last W positions makes cost linear in length and lets the cache be a ring buffer.

- Stacked layers extend the effective reach to about layers times W.
- Position `i` is stored at `i mod W`.

## Runnable example

```python
W, buf = 4, [None] * 4
for i, tok in enumerate("the cat sat on the mat".split()):
    buf[i % W] = tok
    print(i, [t for t in buf if t])
```

Output:

```text
0 ['the']
1 ['the', 'cat']
2 ['the', 'cat', 'sat']
3 ['the', 'cat', 'sat', 'on']
4 ['the', 'cat', 'sat', 'on']
5 ['the', 'mat', 'sat', 'on']
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Sliding-Window Attention and Rolling Buffers"]):::title
    a["Token at position i"]
    b["Write to buffer slot i mod W"]
    c{"Buffer already full?"}
    d["Overwrite the oldest entry"]
    e["Fill an empty slot"]
    f(["Attend within the window"])
    T ~~~ a
    a --> b
    b --> c
    c -- "yes" --> d
    d --> f
    c -- "no" --> e
    e --> f
    class c dec
    class f term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** facts older than the reach are gone; hybrids keep some full-attention layers.
