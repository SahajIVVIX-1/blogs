---
title: "Qwen4-35B-A3B: hybrid sparse attention with a 1M-token context"
categories: ["ai"]
tags: ["open-models", "moe", "architecture", "long-context"]
summary: "Qwen 4 is out as a natively multimodal mixture-of-experts model that mixes Gated DeltaNet with Qwen Sparse Attention."
sources: 
  - title: "Welcome Qwen 4: Cutting-edge intelligence on-device"
    url: "https://huggingface.co/blog/qwen4"
    publisher: "Hugging Face"
    fetched_at: "2026-12-17T17:08:01.486Z"
highlights: ["1M-token context", "3.8B active parameters per token", "Apache 2.0"]
draft: false
date: "2026-12-04"
---

## What happened

The Alibaba Qwen team released Qwen4-35B-A3B on Hugging Face with day-0 support across the main inference stacks.

## The technical details

From the Hugging Face post:

- About 35B main parameters with 3.8B active per token, plus about 20.5B per-layer n-gram embedding parameters
- The decoder repeats a four-layer pattern: three Gated DeltaNet layers and one Qwen Sparse Attention layer
- The sparse layer picks up to 512 token groups, so it reads at most about 2,048 earlier tokens
- Four residual streams are mixed by learned gates before each attention or expert block
- Text, image and video input, 1M context, Apache 2.0, with BF16, FP8, OMLX and GGUF checkpoints

## How it fits together

The flowchart below maps this announcement's main points and what depends on them.

```mermaid
flowchart TD
    T(["Qwen4-35B-A3B: hybrid sparse attention with a 1M-token context"]):::title
    n1(["Hugging Face: Qwen4-35B-A3B: hybrid sparse attention with a 1M-token context"])
    n2["Qwen 4 is out as a natively multimodal mixture-of-experts model that mixes Gated DeltaNet with Qwen Sparse…"]
    n8{"Ready beyond the demo?"}
    n9["Fixed-size recurrent memory plus selective lookback keeps long context affordable, which is what local and…"]
    n10(["Track the rollout and follow-up releases"])
    n11["Topics: open-models · moe · architecture · long-context"]
    subgraph G0["What it adds"]
        n3["About 35B main parameters with 3.8B active per token, plus about 20.5B per-layer n-gram embedding parameters"]
        n4["The decoder repeats a four-layer pattern: three Gated DeltaNet layers and one Qwen Sparse Attention layer"]
        n5["The sparse layer picks up to 512 token groups, so it reads at most about 2,048 earlier tokens"]
        n6["Four residual streams are mixed by learned gates before each attention or expert block"]
        n7["Text, image and video input, 1M context, Apache 2.0, with BF16, FP8, OMLX and GGUF checkpoints"]
    end
    T ~~~ n1
    n1 --> n2
    n2 --> n3
    n2 --> n4
    n2 --> n5
    n2 --> n6
    n2 --> n7
    n3 --> n8
    n4 --> n8
    n5 --> n8
    n6 --> n8
    n7 --> n8
    n8 --> n9
    n9 --> n10
    n11 --> n2
    class n8 dec
    class n1,n10 term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## Why it matters

Fixed-size recurrent memory plus selective lookback keeps long context affordable, which is what local and on-device use needs.
