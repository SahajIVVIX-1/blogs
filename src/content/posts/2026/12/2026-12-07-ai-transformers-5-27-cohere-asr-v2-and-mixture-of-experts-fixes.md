---
title: "Transformers 5.27: Cohere ASR v2 and mixture-of-experts fixes"
categories: ["ai"]
tags: ["transformers", "speech", "release", "libraries"]
summary: "Transformers v5.27.0 adds Cohere ASR v2, changes expert dispatch defaults and restores a CPU and XPU kernel for MXFP4 GPT-OSS."
sources: 
  - title: "Release v5.27.0"
    url: "https://github.com/huggingface/transformers/releases/tag/v5.27.0"
    publisher: "GitHub · huggingface/transformers"
    fetched_at: "2026-12-17T17:08:01.492Z"
highlights: ["New speech recognition model", "Two masking and MoE breaking changes", "Kernel fixes for CPU and XPU"]
draft: false
date: "2026-12-07"
---

## What happened

Hugging Face released Transformers v5.27.0.

## The technical details

From the release notes:

- Adds Cohere ASR v2, a Conformer encoder-decoder in 2.15B and 0.45B sizes that transcribes 14 languages with word timestamps
- Breaking: the automatic experts implementation now picks batched or grouped matrix multiplication on every forward
- Breaking: raises an error when Flash Attention would silently drop a mask overlay
- Restores the MegaBlocks MoE kernel for MXFP4 GPT-OSS on CPU and XPU
- Shards the Qwen3-VL, Emu3, LFM2 and LFM3 decoders under tensor parallelism

## How it fits together

The flowchart below maps this announcement's main points and what depends on them.

```mermaid
flowchart TD
    T(["Transformers 5.27: Cohere ASR v2 and mixture-of-experts fixes"]):::title
    n1(["huggingface/transformers: Transformers 5.27: Cohere ASR v2 and mixture-of-experts fixes"])
    n2["Transformers v5.27.0 adds Cohere ASR v2, changes expert dispatch defaults and restores a CPU and XPU kernel…"]
    n8{"Does upgrading need changes?"}
    n9["The new error for dropped mask overlays turns a silent correctness problem into a visible one, so check custom…"]
    n10(["Upgrade with the checklist above"])
    n11["Topics: transformers · speech · release · libraries"]
    subgraph G0["What changed"]
        n3["Adds Cohere ASR v2, a Conformer encoder-decoder in 2.15B and 0.45B sizes that transcribes 14 languages with…"]
        n4["Restores the MegaBlocks MoE kernel for MXFP4 GPT-OSS on CPU and XPU"]
        n5["Shards the Qwen3-VL, Emu3, LFM2 and LFM3 decoders under tensor parallelism"]
    end
    subgraph G1["Upgrade notes"]
        n6["Breaking: the automatic experts implementation now picks batched or grouped matrix multiplication…"]
        n7["Breaking: raises an error when Flash Attention would silently drop a mask overlay"]
    end
    T ~~~ n1
    n1 --> n2
    n2 --> n3
    n2 --> n4
    n2 --> n5
    n3 --> n8
    n4 --> n8
    n5 --> n8
    n8 -- "yes" --> n6
    n8 -- "yes" --> n7
    n6 --> n9
    n7 --> n9
    n8 -- "no" --> n9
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

The new error for dropped mask overlays turns a silent correctness problem into a visible one, so check custom attention masks when upgrading.
