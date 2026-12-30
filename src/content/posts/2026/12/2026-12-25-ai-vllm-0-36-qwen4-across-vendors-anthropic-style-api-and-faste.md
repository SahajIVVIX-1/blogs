---
title: "vLLM 0.36: Qwen4 across vendors, Anthropic-style API and faster sampling"
categories: ["ai"]
tags: ["vllm", "inference", "serving", "release"]
summary: "vLLM v0.36.0 has 1,055 commits, adds Qwen4 MoE on NVIDIA, AMD and Intel, and speeds several decode paths."
sources: 
  - title: "v0.36.0"
    url: "https://github.com/vllm-project/vllm/releases/tag/v0.36.0"
    publisher: "GitHub · vllm-project/vllm"
    fetched_at: "2026-12-29T14:59:42.838Z"
highlights: ["Qwen4 support", "Faster sampling", "New API surface"]
draft: false
date: "2026-12-25"
---

## What happened

The vLLM project released v0.36.0, with 1,055 commits from 427 contributors.

## The technical details

From the release notes:

- Qwen4 MoE is supported on NVIDIA, AMD ROCm and Intel XPU
- Exact top-k and top-p sampling is about 3x faster with a Triton sampler
- Humming WNA16 linear kernels give 1.1x to 3.4x end-to-end throughput by replacing per-forward dequantization
- An NVFP4 KV cache can be paired with FP8 for sliding-window layers
- The Rust frontend serves Anthropic-style /v1/messages and adds beam search
- The ROCm image moves to PyTorch 2.14 with ROCm 10.1

## What to check before you adopt it

- Benchmark your quantized model before and after, since gains vary widely
- Verify sampling behaviour in regression tests after the sampler change
- Check client compatibility if you rely on the Anthropic-style endpoint

## How it fits together

The flowchart below maps this announcement's main points and what depends on them.

```mermaid
flowchart TD
    T(["vLLM 0.36: Qwen4 across vendors, Anthropic-style API and faster sampling"]):::title
    n1(["vllm-project/vllm: vLLM 0.36: Qwen4 across vendors, Anthropic-style API and faster…"])
    n2["vLLM v0.36.0 has 1,055 commits, adds Qwen4 MoE on NVIDIA, AMD and Intel, and speeds several decode paths."]
    n9{"Does upgrading need changes?"}
    n10["Faster sampling and quantized kernels lower cost per token, and the new API shape makes it easier to point…"]
    n11(["Upgrade with the checklist above"])
    n12["Topics: vllm · inference · serving · release"]
    subgraph G0["What changed"]
        n3["Qwen4 MoE is supported on NVIDIA, AMD ROCm and Intel XPU"]
        n4["Exact top-k and top-p sampling is about 3x faster with a Triton sampler"]
        n5["Humming WNA16 linear kernels give 1.1x to 3.4x end-to-end throughput by replacing per-forward dequantization"]
        n6["An NVFP4 KV cache can be paired with FP8 for sliding-window layers"]
        n7["The Rust frontend serves Anthropic-style /v1/messages and adds beam search"]
        n8["The ROCm image moves to PyTorch 2.14 with ROCm 10.1"]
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
    n9 -- "no" --> n10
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

Faster sampling and quantized kernels lower cost per token, and the new API shape makes it easier to point existing clients at self-hosted models.
