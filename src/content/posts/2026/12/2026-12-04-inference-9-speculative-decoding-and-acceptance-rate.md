---
title: "Inference Systems & Efficient AI · Speculative Decoding and Acceptance Rate"
date: "2026-12-04"
categories: ["study"]
tags: ["speculative-decoding","latency","phase-16"]
summary: "Speculative Decoding and Acceptance Rate: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "Fast Inference from Transformers via Speculative Decoding"
    url: "https://arxiv.org/abs/2211.17192"
    publisher: "arXiv"
phase: 16
step: 9
draft: false
---

# Speculative Decoding and Acceptance Rate

A cheap draft model proposes several tokens and the target model checks them in one pass. Rejection sampling keeps the output distribution exactly that of the target.

- With acceptance probability `a` and draft length `k`, expected tokens per target pass are `(1 - a^(k+1)) / (1 - a)`.

## Runnable example

```python
for a in (0.5, 0.8, 0.95):
    print(f"a={a}: " + ", ".join(f"k={k}->{(1-a**(k+1))/(1-a):.2f}" for k in (2, 4, 8)))
```

Output:

```text
a=0.5: k=2->1.75, k=4->1.94, k=8->2.00
a=0.8: k=2->2.44, k=4->3.36, k=8->4.33
a=0.95: k=2->2.85, k=4->4.52, k=8->7.40
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Speculative Decoding and Acceptance Rate"]):::title
    a["Draft model proposes k tokens"]
    b["Target scores them in one pass"]
    c{"Token accepted?"}
    d["Keep and check the next"]
    e["Resample at the first rejection"]
    f(["Target-distributed output"])
    T ~~~ a
    a --> b
    b --> c
    c -- "yes" --> d
    d --> c
    c -- "no" --> e
    e --> f
    d --> f
    class c dec
    class f term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** the formula ignores draft cost, so a slow draft model can make decoding slower.
