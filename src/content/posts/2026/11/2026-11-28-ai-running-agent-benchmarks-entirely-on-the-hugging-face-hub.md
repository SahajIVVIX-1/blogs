---
title: "Running agent benchmarks entirely on the Hugging Face Hub"
categories: ["ai"]
tags: ["agents", "evaluation", "infrastructure", "benchmarks"]
summary: "Six open models were evaluated on the PLE benchmark with sandboxing, inference and traces all on Hugging Face infrastructure."
sources: 
  - title: "Evaluating agents entirely on the Hub"
    url: "https://huggingface.co/blog/agent-evals-on-the-hub"
    publisher: "Hugging Face"
    fetched_at: "2026-12-17T17:07:58.185Z"
highlights: ["Six open models on PLE", "Harness changes the score", "Sandboxes add little to the cost"]
draft: false
date: "2026-11-28"
---

## What happened

Hugging Face described how to run long, container-based agent benchmarks on the Hub without a local workstation, using Google's Physical-Engineering's Last Exam (PLE).

## The technical details

From the Hugging Face post:

- Tasks live in a gated dataset, models are served through Inference Providers, and Harbor runs each task in an HF Jobs sandbox
- PLE has 29 tasks with 3 trials each, and a full run costs between about $7 and $220
- The harness matters: GLM-5.3-Flash scores 0.273 with terminus-2 and 0.152 with Codex, though the two ran under different conditions
- Hy4 scored highest of the six models, at 0.349 with terminus-2
- Each finished trial is pushed to a private dataset as a session trace

## How it fits together

The flowchart below maps this announcement's main points and what depends on them.

```mermaid
flowchart TD
    T(["Running agent benchmarks entirely on the Hugging Face Hub"]):::title
    n1(["Hugging Face: Running agent benchmarks entirely on the Hugging Face Hub"])
    n2["Six open models were evaluated on the PLE benchmark with sandboxing, inference and traces all on Hugging Face…"]
    n8{"Ready beyond the demo?"}
    n9["Agent scores depend on the harness, turn caps and modalities as much as the model, so a reproducible hosted setup…"]
    n10(["Track the rollout and follow-up releases"])
    n11["Topics: agents · evaluation · infrastructure · benchmarks"]
    subgraph G0["What it adds"]
        n3["Tasks live in a gated dataset, models are served through Inference Providers, and Harbor runs each task in an…"]
        n4["PLE has 29 tasks with 3 trials each, and a full run costs between about $7 and $220"]
        n5["The harness matters: GLM-5.3-Flash scores 0.273 with terminus-2 and 0.152 with Codex, though the two ran under…"]
        n6["Hy4 scored highest of the six models, at 0.349 with terminus-2"]
        n7["Each finished trial is pushed to a private dataset as a session trace"]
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

Agent scores depend on the harness, turn caps and modalities as much as the model, so a reproducible hosted setup with traces makes comparisons easier to audit.
