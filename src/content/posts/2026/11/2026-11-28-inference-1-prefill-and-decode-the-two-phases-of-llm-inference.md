---
title: "Inference Systems & Efficient AI · Prefill and Decode: The Two Phases of LLM Inference"
date: "2026-11-28"
categories: ["study"]
tags: ["serving","latency","phase-16"]
summary: "Prefill and Decode: The Two Phases of LLM Inference: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "DistServe: Disaggregating Prefill and Decoding"
    url: "https://arxiv.org/abs/2401.09670"
    publisher: "arXiv"
phase: 16
step: 1
draft: false
---

# Prefill and Decode: The Two Phases of LLM Inference

Serving a request has two very different halves. **Prefill** processes the whole prompt in parallel and is limited by arithmetic. **Decode** emits one token at a time and is limited by how fast weights and the KV cache can be read from memory.

- Time to first token is mostly prefill; time per output token is decode.
- Batching helps decode far more than prefill, because one read of the weights then serves many sequences.

## Runnable example

```python
params, bytes_per = 8e9, 2                 # 8B model, BF16
flops_s, bw = 1000e12, 3.0e12              # peak compute, memory bandwidth
prompt = 2000
ttft = 2 * params * prompt / flops_s
tpot = params * bytes_per / bw
print(f"prefill {ttft*1000:.1f} ms, decode {tpot*1000:.2f} ms/token")
```

Output:

```text
prefill 32.0 ms, decode 5.33 ms/token
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Prefill and Decode: The Two Phases of LLM Inference"]):::title
    a["Request arrives"]
    b["Prefill the whole prompt"]
    c["First token"]
    d["Decode one token"]
    e{"Stop token?"}
    f(["Response done"])
    T ~~~ a
    a --> b
    b --> c
    c --> d
    d --> e
    e -- "no" --> d
    e -- "yes" --> f
    class e dec
    class f term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** these are lower bounds from peak hardware numbers; real kernels reach only part of them.
