---
title: "Inference Systems & Efficient AI · Continuous Batching at Iteration Level"
date: "2026-11-30"
categories: ["study"]
tags: ["batching","scheduling","phase-16"]
summary: "Continuous Batching at Iteration Level: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "Efficient Memory Management for LLM Serving with PagedAttention"
    url: "https://arxiv.org/abs/2309.06180"
    publisher: "arXiv"
phase: 16
step: 4
draft: false
---

# Continuous Batching at Iteration Level

Static batching waits for the longest sequence before accepting new work. Continuous batching reschedules after every decode step, so a finished slot is refilled at once.

- Output lengths vary widely, so static batches spend many steps on empty slots.
- Admission is limited by free KV blocks, not only by slot count.

## Runnable example

```python
import random
random.seed(1)
jobs = [random.choice([8, 16, 32, 256]) for _ in range(64)]
B = 8
static = sum(max(jobs[i:i+B]) for i in range(0, len(jobs), B))
slots, q, steps = [], jobs[:], 0
while q or slots:
    while q and len(slots) < B: slots.append(q.pop(0))
    slots = [s - 1 for s in slots if s > 1]
    steps += 1
print("static steps:", static, "| continuous steps:", steps)
```

Output:

```text
static steps: 1824 | continuous steps: 888
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Continuous Batching at Iteration Level"]):::title
    a["Request queue"]
    b["Scheduler runs each iteration"]
    c{"Free slot and KV blocks?"}
    d["Admit a request"]
    e["Decode one step for all"]
    f["Remove finished sequences"]
    T ~~~ a
    a --> b
    b --> c
    c -- "yes" --> d
    d --> e
    c -- "no" --> e
    e --> f
    f --> b
    class c dec
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** admitting long prefills in the middle of decoding stalls everyone unless the prefill is chunked.
