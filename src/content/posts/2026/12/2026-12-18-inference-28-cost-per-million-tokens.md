---
title: "Inference Systems & Efficient AI · Cost per Million Tokens"
date: "2026-12-18"
categories: ["study"]
tags: ["economics","serving","phase-16"]
summary: "Cost per Million Tokens: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "Efficient Memory Management for LLM Serving with PagedAttention"
    url: "https://arxiv.org/abs/2309.06180"
    publisher: "arXiv"
phase: 16
step: 28
draft: false
---

# Cost per Million Tokens

Self-hosting cost follows from hourly GPU price and achieved throughput.

## Runnable example

```python
price = 2.50                 # assumed GPU price per hour, for illustration
for tps, util in ((500, 0.3), (2000, 0.3), (2000, 0.8)):
    cost = price / (tps * util * 3600) * 1e6
    print(f"{tps} tok/s at {util:.0%} use: ${cost:.3f} per 1M tokens")
```

Output:

```text
500 tok/s at 30% use: $4.630 per 1M tokens
2000 tok/s at 30% use: $1.157 per 1M tokens
2000 tok/s at 80% use: $0.434 per 1M tokens
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Cost per Million Tokens"]):::title
    a["GPU price per hour"]
    b["Measured tokens per second"]
    c["Average utilisation"]
    d["Cost per million tokens"]
    e{"Cheaper than an API?"}
    f(["Self-host"])
    g(["Use the API"])
    T ~~~ a
    a --> d
    b --> d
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

**Pitfall:** idle hours often cost more than any kernel optimisation saves.
