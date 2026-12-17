---
title: "AlphaFold Kinome predicts which kinases switch which proteins"
categories: ["ai"]
tags: ["alphafold", "biology", "structure-prediction", "science"]
summary: "A model built on AlphaFold 3 predicts kinase-target interactions, with more than 150 million predictions released across six species."
sources: 
  - title: "AlphaFold Kinome: Mapping the internal wiring of the cell"
    url: "https://deepmind.google/blog/alphafold-kinome-mapping-the-internal-wiring-of-the-cell/"
    publisher: "Google DeepMind"
    fetched_at: "2026-12-17T17:08:04.696Z"
highlights: ["Built on AlphaFold 3", "150 million plus predictions", "Confidence score per interaction"]
draft: false
date: "2026-12-10"
---

## What happened

Google DeepMind introduced AlphaFold Kinome, which predicts how kinases add phosphate tags to target proteins to drive cellular signaling.

## The technical details

From the Google DeepMind post:

- Built on AlphaFold 3, modelling the kinase, the full-length target protein and chemical cofactors together in 3D
- For more than 95% of known phosphate sites across species, the responsible kinase is unknown
- More than 150 million predictions for humans and five model organisms are released in the AlphaFold Database with EMBL-EBI
- Each predicted interaction carries a confidence score
- Evaluated on unseen human sites against all 372 active human serine and threonine kinases

## How it fits together

The flowchart below maps this announcement's main points and what depends on them.

```mermaid
flowchart TD
    T(["AlphaFold Kinome predicts which kinases switch which proteins"]):::title
    n1(["Google DeepMind: AlphaFold Kinome predicts which kinases switch which proteins"])
    n2["A model built on AlphaFold 3 predicts kinase-target interactions, with more than 150 million predictions…"]
    n8{"Ready beyond the demo?"}
    n9["Moving from single structures to interaction networks can guide which signaling links to test in disease research."]
    n10(["Track the rollout and follow-up releases"])
    n11["Topics: alphafold · biology · structure-prediction · science"]
    subgraph G0["What it adds"]
        n3["Built on AlphaFold 3, modelling the kinase, the full-length target protein and chemical cofactors together in 3D"]
        n4["For more than 95% of known phosphate sites across species, the responsible kinase is unknown"]
        n5["More than 150 million predictions for humans and five model organisms are released in the AlphaFold Database…"]
        n6["Each predicted interaction carries a confidence score"]
        n7["Evaluated on unseen human sites against all 372 active human serine and threonine kinases"]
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

Moving from single structures to interaction networks can guide which signaling links to test in disease research. The predictions are hypotheses for wet-lab confirmation.
