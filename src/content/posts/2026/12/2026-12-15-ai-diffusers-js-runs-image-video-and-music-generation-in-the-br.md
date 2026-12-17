---
title: "Diffusers.js runs image, video and music generation in the browser"
categories: ["ai"]
tags: ["diffusion", "webgpu", "on-device", "libraries"]
summary: "Hugging Face released Diffusers.js, which runs diffusion models locally with custom WebGPU kernels and no server."
sources: 
  - title: "Introducing Diffusers.js: local image, video and music generation in your browser"
    url: "https://huggingface.co/blog/diffusersjs"
    publisher: "Hugging Face"
    fetched_at: "2026-12-17T17:08:05.748Z"
highlights: ["No server or API key", "Same checkpoints as Python", "Preview release"]
draft: false
date: "2026-12-15"
---

## What happened

Hugging Face released a preview of Diffusers.js, a JavaScript library that runs diffusion models in the browser on the user's own GPU.

## The technical details

From the Hugging Face post:

- Eight model families, including Qwen-Image 2.1, FLUX.3 Klein, Wan 2.1 for video and ACE-Step 1.5 for music
- Keeps the Diffusers API: from_pretrained, LoRAs, schedulers, CPU offload and seeded generators that match PyTorch
- Loads safetensors, GGUF, MLX and bitsandbytes NF4 directly from the Hub with no conversion step
- Builds on 257 optimized WebGPU kernels
- Needs WebGPU, and the first run downloads several gigabytes of weights

## How it fits together

The flowchart below maps this announcement's main points and what depends on them.

```mermaid
flowchart TD
    T(["Diffusers.js runs image, video and music generation in the browser"]):::title
    n1(["Hugging Face: Diffusers.js runs image, video and music generation in the browser"])
    n2["Hugging Face released Diffusers.js, which runs diffusion models locally with custom WebGPU kernels and no…"]
    n8{"Fits production use?"}
    n9["Generation without a server removes API costs and keeps prompts on the device, within the limits of the user's GPU."]
    n10(["Track the rollout and follow-up releases"])
    n11["Topics: diffusion · webgpu · on-device · libraries"]
    subgraph G0["What it adds"]
        n3["Eight model families, including Qwen-Image 2.1, FLUX.3 Klein, Wan 2.1 for video and ACE-Step 1.5 for music"]
        n4["Keeps the Diffusers API: from_pretrained, LoRAs, schedulers, CPU offload and seeded generators that match…"]
        n5["Loads safetensors, GGUF, MLX and bitsandbytes NF4 directly from the Hub with no conversion step"]
        n6["Builds on 257 optimized WebGPU kernels"]
        n7["Needs WebGPU, and the first run downloads several gigabytes of weights"]
    end
    T ~~~ n1
    n1 --> n2
    n2 --> n3
    n3 --> n4
    n4 --> n5
    n2 --> n6
    n6 --> n7
    n5 --> n8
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

Generation without a server removes API costs and keeps prompts on the device, within the limits of the user's GPU.
