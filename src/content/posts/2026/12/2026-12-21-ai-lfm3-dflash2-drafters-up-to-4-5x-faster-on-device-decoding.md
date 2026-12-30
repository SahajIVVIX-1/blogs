---
title: "LFM3-DFlash2 drafters: up to 4.5x faster on-device decoding"
categories: ["ai"]
tags: ["speculative-decoding", "on-device", "open-models", "performance"]
summary: "Liquid AI's draft models use tree-structured speculative decoding to speed up LFM3 on laptops and phones without changing its output distribution."
sources: 
  - title: "Up to 4.5x faster LFM3 on laptops and phones with DFlash2 drafters"
    url: "https://huggingface.co/blog/LiquidAI/lfm3-dflash2"
    publisher: "Hugging Face"
    fetched_at: "2026-12-29T14:59:40.963Z"
highlights: ["Tree-shaped drafts", "Same output distribution", "Tested on laptop and phone"]
draft: false
date: "2026-12-21"
---

## What happened

The LFM3-DFlash2 drafter family was released for LFM3-1.7B and LFM3-VL-2B, tuned for the 4-bit versions used on edge devices.

## The technical details

From the Hugging Face post:

- Each drafter has 338.8M parameters and drafts the next 15 tokens in one pass
- Candidates are arranged as a tree that branches when the drafter is unsure, and the target verifies it in one forward pass
- With sampling, a modified rejection scheme keeps the output distribution identical to the target model
- On an Apple M5 Max, LFM3-1.7B reaches 1,353 tokens per second, 3.4x the rate without a drafter
- On a Samsung Galaxy S26 Ultra it reaches 178 tokens per second, 4.5x faster
- Checkpoints were chosen by acceptance rate against the 4-bit target, not by validation loss

## What to check before you adopt it

- Measure acceptance rate on your own prompts, since it drives the speedup
- Budget memory for the extra 338.8M parameters
- Tune tree size to your chip's memory-to-compute ratio

## How it fits together

The flowchart below maps this announcement's main points and what depends on them.

```mermaid
flowchart TD
    T(["LFM3-DFlash2 drafters: up to 4.5x faster on-device decoding"]):::title
    n1(["Hugging Face: LFM3-DFlash2 drafters: up to 4.5x faster on-device decoding"])
    n2["Liquid AI's draft models use tree-structured speculative decoding to speed up LFM3 on laptops and phones…"]
    n9{"Available to me today?"}
    n10["Speed gains with unchanged output are the most useful kind of optimisation on a device with fixed memory bandwidth."]
    n11(["Track the rollout and follow-up releases"])
    n12["Topics: speculative-decoding · on-device · open-models · performance"]
    subgraph G0["What it adds"]
        n3["Each drafter has 338.8M parameters and drafts the next 15 tokens in one pass"]
        n4["Candidates are arranged as a tree that branches when the drafter is unsure, and the target verifies it in one…"]
        n5["With sampling, a modified rejection scheme keeps the output distribution identical to the target model"]
        n6["On an Apple M5 Max, LFM3-1.7B reaches 1,353 tokens per second, 3.4x the rate without a drafter"]
        n7["On a Samsung Galaxy S26 Ultra it reaches 178 tokens per second, 4.5x faster"]
        n8["Checkpoints were chosen by acceptance rate against the 4-bit target, not by validation loss"]
    end
    T ~~~ n1
    n1 --> n2
    n2 --> n3
    n2 --> n4
    n2 --> n5
    n2 --> n6
    n2 --> n7
    n2 --> n8
    n3 --> n9
    n4 --> n9
    n5 --> n9
    n6 --> n9
    n7 --> n9
    n8 --> n9
    n9 --> n10
    n10 --> n11
    n12 --> n2
    class n9 dec
    class n1,n11 term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## Why it matters

Speed gains with unchanged output are the most useful kind of optimisation on a device with fixed memory bandwidth.
