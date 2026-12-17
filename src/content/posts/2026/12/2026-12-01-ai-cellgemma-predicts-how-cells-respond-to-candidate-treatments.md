---
title: "CellGemma predicts how cells respond to candidate treatments"
categories: ["ai"]
tags: ["biology", "foundation-models", "drug-discovery", "gemma"]
summary: "Google DeepMind introduced CellGemma, an open model built on Gemma 4 E4B that predicts cell responses to drugs, cytokines and genetic perturbations."
sources: 
  - title: "CellGemma: Predicting cell responses to help accelerate cancer research"
    url: "https://deepmind.google/blog/cellgemma-predicting-cell-responses-to-help-accelerate-cancer-research/"
    publisher: "Google DeepMind"
    fetched_at: "2026-12-17T17:08:01.068Z"
highlights: ["Open model on a single GPU", "Four classes of intervention", "Tested in the lab with partners"]
draft: false
date: "2026-12-01"
---

## What happened

Google DeepMind introduced CellGemma, an open foundation model that predicts how a specific cell reacts to a treatment compared with the average response.

## The technical details

From the Google DeepMind post:

- Built on the Gemma 4 E4B architecture and runs on a single modern workstation GPU
- Trained on more than 564 million cell states
- Covers small-molecule drugs, cytokines, CRISPR perturbations and patient tumor treatments
- At one sixth the size of last year's 27B model, it captures nearly 50% more true biological signal than a simple statistical average
- Lab work with academic partners identified candidate drugs that sensitize resistant tumor cells to CAR T therapy

## How it fits together

The flowchart below maps this announcement's main points and what depends on them.

```mermaid
flowchart TD
    T(["CellGemma predicts how cells respond to candidate treatments"]):::title
    n1(["Google DeepMind: CellGemma predicts how cells respond to candidate treatments"])
    n2["Google DeepMind introduced CellGemma, an open model built on Gemma 4 E4B that predicts cell responses to…"]
    n8{"Available to me today?"}
    n9["Virtual screens can narrow thousands of drug and gene options before bench work."]
    n10(["Track the rollout and follow-up releases"])
    n11["Topics: biology · foundation-models · drug-discovery · gemma"]
    subgraph G0["What it adds"]
        n3["Built on the Gemma 4 E4B architecture and runs on a single modern workstation GPU"]
        n4["Trained on more than 564 million cell states"]
        n5["Covers small-molecule drugs, cytokines, CRISPR perturbations and patient tumor treatments"]
        n6["At one sixth the size of last year's 27B model, it captures nearly 50% more true biological signal than a…"]
        n7["Lab work with academic partners identified candidate drugs that sensitize resistant tumor cells to CAR T therapy"]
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

Virtual screens can narrow thousands of drug and gene options before bench work. Predictions still need laboratory validation.
