---
title: "vLLM 0.35: Kimi K3.1 Pro serving and large decode speedups"
categories: ["ai"]
tags: ["vllm", "inference", "serving", "release"]
summary: "vLLM v0.35.0 brings 1,709 commits, new model support, Python 3.14 images and hardware-specific decode kernels."
sources: 
  - title: "v0.35.0"
    url: "https://github.com/vllm-project/vllm/releases/tag/v0.35.0"
    publisher: "GitHub · vllm-project/vllm"
    fetched_at: "2026-12-17T17:08:02.413Z"
highlights: ["Broad new model support", "Faster prefill and decode kernels", "New default runtime versions"]
draft: false
date: "2026-12-08"
---

## What happened

The vLLM project released v0.35.0, with 1,709 commits from 571 contributors.

## The technical details

From the release notes:

- Kimi K3.1 Pro is servable on NVIDIA Blackwell and AMD MI355X, alongside Tencent HY4 and Inkling 2 models
- Release Docker images move to Python 3.14, with CUDA 13.2.1 and ROCm 10.1
- GLM-5.3-Flash gains 27.0% end-to-end throughput on GB300 with the latency-specialized path on by default
- Per-tensor FP8 KV cache on AMD adds 12.5% capacity and up to 7.6% throughput
- One-sided all-to-all is on by default on Blackwell and Rubin, plus 10.5% on a disaggregated Qwen3.5 397B setup

## How it fits together

The flowchart below maps this announcement's main points and what depends on them.

```mermaid
flowchart TD
    T(["vLLM 0.35: Kimi K3.1 Pro serving and large decode speedups"]):::title
    n1(["vllm-project/vllm: vLLM 0.35: Kimi K3.1 Pro serving and large decode speedups"])
    n2["vLLM v0.35.0 brings 1,709 commits, new model support, Python 3.14 images and hardware-specific decode kernels."]
    n8{"Does upgrading need changes?"}
    n9["Several speedups are enabled by default, so upgrading can change latency and throughput."]
    n10(["Upgrade with the checklist above"])
    n11["Topics: vllm · inference · serving · release"]
    subgraph G0["What changed"]
        n3["Kimi K3.1 Pro is servable on NVIDIA Blackwell and AMD MI355X, alongside Tencent HY4 and Inkling 2 models"]
        n4["Release Docker images move to Python 3.14, with CUDA 13.2.1 and ROCm 10.1"]
        n5["GLM-5.3-Flash gains 27.0% end-to-end throughput on GB300 with the latency-specialized path on by default"]
        n6["Per-tensor FP8 KV cache on AMD adds 12.5% capacity and up to 7.6% throughput"]
        n7["One-sided all-to-all is on by default on Blackwell and Rubin, plus 10.5% on a disaggregated Qwen3.5 397B setup"]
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

Several speedups are enabled by default, so upgrading can change latency and throughput. Benchmark your own workload and note the new Python and CUDA base versions.
