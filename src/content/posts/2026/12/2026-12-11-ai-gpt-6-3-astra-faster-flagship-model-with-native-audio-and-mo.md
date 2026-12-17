---
title: "GPT-6.3 Astra: faster flagship model with native audio and motion"
categories: ["ai"]
tags: ["openai", "frontier-models", "coding", "multimodal"]
summary: "OpenAI introduced GPT-6.3 Astra, reporting higher coding and professional-work scores, faster serving and direct perception of motion and sound."
sources: 
  - title: "Introducing GPT‑6.3 Astra"
    url: "https://openai.com/index/introducing-gpt-6-3-astra"
    publisher: "OpenAI"
    fetched_at: "2026-12-17T17:08:05.209Z"
highlights: ["Higher coding scores (vendor-reported)", "25% faster API serving", "Native motion and sound"]
draft: false
date: "2026-12-11"
---

## What happened

OpenAI introduced GPT-6.3 Astra as its new flagship model. All comparisons below are OpenAI's own reporting.

## The technical details

From the OpenAI post:

- Reported 89.6% on the Vals AI Code Migration benchmark, a new high
- On Terminal-Bench 4.1 OpenAI reports a higher score than Gemini 4 Neon and Claude Fable 5.2 at one tenth of Fable's cost per task
- Reviewers preferred its websites over GPT-6.2 Astra's in nearly four of five comparisons across 855 prompts
- API standard and fast modes are served 25% faster
- It can perceive motion and sound directly, not only through transcripts or still frames

## How it fits together

The flowchart below maps this announcement's main points and what depends on them.

```mermaid
flowchart TD
    T(["GPT-6.3 Astra: faster flagship model with native audio and motion"]):::title
    n1(["OpenAI: GPT-6.3 Astra: faster flagship model with native audio and motion"])
    n2["OpenAI introduced GPT-6.3 Astra, reporting higher coding and professional-work scores, faster serving and…"]
    n8{"Fits production use?"}
    n9["Cost per task and speed decide which model can run long agent loops."]
    n10(["Track the rollout and follow-up releases"])
    n11["Topics: openai · frontier-models · coding · multimodal"]
    subgraph G0["What it adds"]
        n3["Reported 89.6% on the Vals AI Code Migration benchmark, a new high"]
        n4["On Terminal-Bench 4.1 OpenAI reports a higher score than Gemini 4 Neon and Claude Fable 5.2 at one tenth of…"]
        n5["Reviewers preferred its websites over GPT-6.2 Astra's in nearly four of five comparisons across 855 prompts"]
        n6["API standard and fast modes are served 25% faster"]
        n7["It can perceive motion and sound directly, not only through transcripts or still frames"]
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

Cost per task and speed decide which model can run long agent loops. Vendor benchmarks should be checked against your own tasks.
