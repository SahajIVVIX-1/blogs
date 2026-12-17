---
title: "Inference Systems & Efficient AI · KV Cache Sizing From First Principles"
date: "2026-11-28"
categories: ["study"]
tags: ["kv-cache","memory","phase-16"]
summary: "KV Cache Sizing From First Principles: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "Efficient Memory Management for LLM Serving with PagedAttention"
    url: "https://arxiv.org/abs/2309.06180"
    publisher: "arXiv"
phase: 16
step: 2
draft: false
---

# KV Cache Sizing From First Principles

The KV cache stores keys and values of every previous token so they are not recomputed. Its size is `2 x layers x kv_heads x head_dim x tokens x bytes`.

- It grows linearly with both context length and batch size.
- Grouped-query attention shrinks it by the ratio of query heads to KV heads.

## Runnable example

```python
def kv_gib(layers, kv_heads, head_dim, tokens, batch=1, bytes_per=2):
    return 2 * layers * kv_heads * head_dim * tokens * batch * bytes_per / 2**30
for kv in (32, 8, 1):
    print(f"kv_heads={kv:2d}: {kv_gib(32, kv, 128, 8192, batch=16):.2f} GiB")
```

Output:

```text
kv_heads=32: 64.00 GiB
kv_heads= 8: 16.00 GiB
kv_heads= 1: 2.00 GiB
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · KV Cache Sizing From First Principles"]):::title
    a["Model shape: layers, KV heads, head size"]
    b["Multiply by 2 for keys and values"]
    c["Multiply by tokens and batch"]
    d{"Fits in free VRAM?"}
    e["Serve"]
    f["Fewer KV heads, lower precision, or smaller batch"]
    g(["Capacity plan"])
    T ~~~ a
    a --> b
    b --> c
    c --> d
    d -- "yes" --> e
    e --> g
    d -- "no" --> f
    f --> c
    class d dec
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** reserving the maximum context for every request wastes most of this memory, which is why paged allocators exist.
