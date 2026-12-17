---
title: "Inference Systems & Efficient AI · Chunked Prefill and Latency Targets"
date: "2026-12-01"
categories: ["study"]
tags: ["scheduling","latency","phase-16"]
summary: "Chunked Prefill and Latency Targets: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "Taming Throughput-Latency Tradeoff with Sarathi-Serve"
    url: "https://arxiv.org/abs/2403.02310"
    publisher: "arXiv"
phase: 16
step: 5
draft: false
---

# Chunked Prefill and Latency Targets

A long prompt processed in one go freezes all running decodes. Splitting it into chunks and mixing each chunk with decode tokens bounds the pause.

- Each step has a token budget shared by decodes and one prefill chunk.
- Smaller chunks give smoother streaming and slightly more total work.

## Runnable example

```python
prompt, budget, decodes = 6000, 512, 40
chunk = budget - decodes
steps = -(-prompt // chunk)
print(f"chunk {chunk} tokens, {steps} steps, worst step {budget} tokens (unchunked {prompt + decodes})")
```

Output:

```text
chunk 472 tokens, 13 steps, worst step 512 tokens (unchunked 6040)
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Chunked Prefill and Latency Targets"]):::title
    a["Long prompt arrives"]
    b["Split into chunks"]
    c["Fill the step budget: decodes plus one chunk"]
    d["Run the step"]
    e{"Prompt finished?"}
    f(["New request starts decoding"])
    T ~~~ a
    a --> b
    b --> c
    c --> d
    d --> e
    e -- "no" --> c
    e -- "yes" --> f
    class e dec
    class f term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** a budget that is too small raises time to first token for the new request.
