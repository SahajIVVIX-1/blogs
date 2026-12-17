---
title: "SmolSwarm: training small agents to collaborate by self-distillation"
categories: ["ai"]
tags: ["multi-agent", "distillation", "open-models", "reasoning"]
summary: "Fine-tuning Qwen3.5-9B on its own successful team traces lets four agents match sixteen base agents with far fewer tokens."
sources: 
  - title: "SmolSwarm: learning to collaborate through self-distillation"
    url: "https://huggingface.co/blog/smolswarm"
    publisher: "Hugging Face"
    fetched_at: "2026-12-17T17:08:06.817Z"
highlights: ["Open model, data and code", "Train small, scale up", "Tested on math tasks"]
draft: false
date: "2026-12-17"
---

## What happened

Hugging Face published SmolSwarm, an open recipe for training agents that collaborate through a shared message board.

## The technical details

From the Hugging Face post:

- Qwen3.5-9B is fine-tuned on examples of its own successful collaborations
- Four trained agents reach accuracy comparable to sixteen base agents while using substantially fewer tokens
- Trained on teams of four, the benefit persists at sixteen agents, with an 11.2 point gap on the hardest AoPS problems
- Four collaborating agents beat one agent on the same token budget, with more than 2.4x lower derived latency
- Fine-tuning on solo solutions improves solo accuracy but lowers team performance

## How it fits together

The flowchart below maps this announcement's main points and what depends on them.

```mermaid
flowchart TD
    T(["SmolSwarm: training small agents to collaborate by self-distillation"]):::title
    n1(["Hugging Face: SmolSwarm: training small agents to collaborate by self-distillation"])
    n2["Fine-tuning Qwen3.5-9B on its own successful team traces lets four agents match sixteen base agents with far…"]
    n8{"Available to me today?"}
    n9["Teamwork appears to be a trainable skill separate from problem solving, which matters for the token cost of agent…"]
    n10(["Track the rollout and follow-up releases"])
    n11["Topics: multi-agent · distillation · open-models · reasoning"]
    subgraph G0["What it adds"]
        n3["Qwen3.5-9B is fine-tuned on examples of its own successful collaborations"]
        n4["Four trained agents reach accuracy comparable to sixteen base agents while using substantially fewer tokens"]
        n5["Trained on teams of four, the benefit persists at sixteen agents, with an 11.2 point gap on the hardest AoPS…"]
        n6["Four collaborating agents beat one agent on the same token budget, with more than 2.4x lower derived latency"]
        n7["Fine-tuning on solo solutions improves solo accuracy but lowers team performance"]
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

Teamwork appears to be a trainable skill separate from problem solving, which matters for the token cost of agent swarms. The evaluation covers math benchmarks only.
