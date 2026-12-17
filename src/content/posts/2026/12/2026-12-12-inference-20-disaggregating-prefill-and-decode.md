---
title: "Inference Systems & Efficient AI · Disaggregating Prefill and Decode"
date: "2026-12-12"
categories: ["study"]
tags: ["serving","architecture","phase-16"]
summary: "Disaggregating Prefill and Decode: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "DistServe: Disaggregating Prefill and Decoding"
    url: "https://arxiv.org/abs/2401.09670"
    publisher: "arXiv"
phase: 16
step: 20
draft: false
---

# Disaggregating Prefill and Decode

Running the two phases on separate pools stops them from interfering. The price is moving the KV cache between machines.

## Runnable example

```python
tokens = 8000
kv_bytes = 2 * 32 * 8 * 128 * tokens * 2
for name, gbps in (("100 Gb Ethernet", 100), ("400 Gb InfiniBand", 400)):
    print(f"{name}: {kv_bytes*8/(gbps*1e9)*1000:.1f} ms to move {kv_bytes/2**30:.2f} GiB")
```

Output:

```text
100 Gb Ethernet: 83.9 ms to move 0.98 GiB
400 Gb InfiniBand: 21.0 ms to move 0.98 GiB
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Disaggregating Prefill and Decode"]):::title
    a["Request"]
    b["Prefill pool"]
    c["Transfer the KV cache"]
    d["Decode pool"]
    e{"Transfer cost small?"}
    f(["Isolated latency targets"])
    g(["Keep the phases together"])
    T ~~~ a
    a --> b
    b --> c
    c --> d
    d --> e
    e -- "yes" --> f
    e -- "no" --> g
    class e dec
    class f,g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** with short outputs or slow links, transfer cost can outweigh the benefit.
