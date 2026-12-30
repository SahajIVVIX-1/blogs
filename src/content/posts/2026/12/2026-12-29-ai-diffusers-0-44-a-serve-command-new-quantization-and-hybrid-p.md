---
title: "Diffusers 0.44: a serve command, new quantization and hybrid parallelism"
categories: ["ai"]
tags: ["diffusion", "diffusers", "quantization", "release"]
summary: "Diffusers 0.44.0 adds Ideogram 4.6 dev, an experimental HTTP serving command, two quantization backends and combined parallelism."
sources: 
  - title: "Diffusers 0.44.0: Ideogram 4.6 dev, diffusers serve, quantization, and hybrid parallelism"
    url: "https://github.com/huggingface/diffusers/releases/tag/v0.44.0"
    publisher: "GitHub · huggingface/diffusers"
    fetched_at: "2026-12-29T14:59:43.579Z"
highlights: ["Built-in serving command", "EntroPack compression", "Hybrid parallelism"]
draft: false
date: "2026-12-29"
---

## What happened

Hugging Face released Diffusers 0.44.0.

## The technical details

From the release notes:

- Ideogram 4.6 dev generates and edits images in 12 steps by default
- diffusers serve exposes a pipeline over HTTP with progress streaming
- ComfyQuantizationConfig loads prequantized checkpoints that can mix INT8, FP8 and NVFP4 layers
- EntroPack compresses linear weights at load time to a target bit rate without calibration data
- Tensor parallelism and context parallelism can now be combined, sharding weights and splitting long sequences

## What to check before you adopt it

- The server listens on localhost and has no authentication, so do not expose it directly
- The serving API is still alpha
- Compare image quality at your chosen bit rate before using compressed weights

## How it fits together

The flowchart below maps this announcement's main points and what depends on them.

```mermaid
flowchart TD
    T(["Diffusers 0.44: a serve command, new quantization and hybrid parallelism"]):::title
    n1(["huggingface/diffusers: Diffusers 0.44: a serve command, new quantization and hybrid…"])
    n2["Diffusers 0.44.0 adds Ideogram 4.6 dev, an experimental HTTP serving command, two quantization backends and…"]
    n8{"Does upgrading need changes?"}
    n9["Serving and large-model support inside the library reduce the glue code needed to put an image model into use."]
    n10(["Upgrade with the checklist above"])
    n11["Topics: diffusion · diffusers · quantization · release"]
    subgraph G0["What changed"]
        n3["Ideogram 4.6 dev generates and edits images in 12 steps by default"]
        n4["diffusers serve exposes a pipeline over HTTP with progress streaming"]
        n5["ComfyQuantizationConfig loads prequantized checkpoints that can mix INT8, FP8 and NVFP4 layers"]
        n6["EntroPack compresses linear weights at load time to a target bit rate without calibration data"]
        n7["Tensor parallelism and context parallelism can now be combined, sharding weights and splitting long sequences"]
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

Serving and large-model support inside the library reduce the glue code needed to put an image model into use.
