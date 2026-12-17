---
title: "Inference Systems & Efficient AI · Load Testing: Percentiles Over Averages"
date: "2026-12-17"
categories: ["study"]
tags: ["serving","observability","phase-16"]
summary: "Load Testing: Percentiles Over Averages: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "Taming Throughput-Latency Tradeoff with Sarathi-Serve"
    url: "https://arxiv.org/abs/2403.02310"
    publisher: "arXiv"
phase: 16
step: 27
draft: false
---

# Load Testing: Percentiles Over Averages

Users feel the slow tail. Report p50, p95 and p99 of time to first token and time per token at a stated request rate.

## Runnable example

```python
import numpy as np
rng = np.random.default_rng(9)
lat = rng.lognormal(mean=np.log(200), sigma=0.6, size=10000)
print(f"mean {lat.mean():.0f} ms")
for p in (50, 95, 99): print(f"p{p} {np.percentile(lat, p):.0f} ms")
```

Output:

```text
mean 241 ms
p50 201 ms
p95 544 ms
p99 799 ms
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Load Testing: Percentiles Over Averages"]):::title
    a["Choose a request rate"]
    b["Send requests open-loop"]
    c["Record first-token and per-token times"]
    d["Compute p50, p95, p99"]
    e{"Meets the target?"}
    f["Raise the rate"]
    g["Tune batching or add capacity"]
    h(["Capacity number"])
    T ~~~ a
    a --> b
    b --> c
    c --> d
    d --> e
    e -- "yes" --> f
    f --> b
    e -- "no" --> g
    g --> h
    class e dec
    class h term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** a closed-loop load generator slows down with the server and hides the tail.
