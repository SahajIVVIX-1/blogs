---
title: "Inference Systems & Efficient AI · Paged KV Allocation and Fragmentation"
date: "2026-11-29"
categories: ["study"]
tags: ["vllm","memory","phase-16"]
summary: "Paged KV Allocation and Fragmentation: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "Efficient Memory Management for LLM Serving with PagedAttention"
    url: "https://arxiv.org/abs/2309.06180"
    publisher: "arXiv"
phase: 16
step: 3
draft: false
---

# Paged KV Allocation and Fragmentation

Paged allocation gives each sequence fixed-size blocks on demand, like virtual memory. Waste is limited to the last partly filled block.

- A block table maps logical positions to physical blocks.
- Sequences with a shared prefix can point at the same blocks.

## Runnable example

```python
import math, random
random.seed(0)
lengths = [random.randint(50, 1500) for _ in range(64)]
reserved = 64 * 4096
paged = sum(math.ceil(n / 16) * 16 for n in lengths)
used = sum(lengths)
print(f"static waste {1-used/reserved:.1%}, paged waste {1-used/paged:.2%}")
```

Output:

```text
static waste 80.5%, paged waste 1.02%
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Paged KV Allocation and Fragmentation"]):::title
    a["Sequence grows by one token"]
    b{"Current block full?"}
    c["Take a free block"]
    d["Write into the block"]
    e["Update the block table"]
    f{"Sequence finished?"}
    g(["Blocks returned to the pool"])
    T ~~~ a
    a --> b
    b -- "yes" --> c
    c --> d
    b -- "no" --> d
    d --> e
    e --> f
    f -- "no" --> a
    f -- "yes" --> g
    class b,f dec
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** very small blocks cut waste further but add bookkeeping and scattered memory access.
