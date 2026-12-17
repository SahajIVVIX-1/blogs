---
title: "Mass Spec Skills: agent workflows for identifying molecules from spectra"
categories: ["ai"]
tags: ["agents", "science", "chemistry", "tools"]
summary: "Google released Mass Spec Skills for Antigravity, which pairs Gemini's chemical reasoning with established mass spectrometry tools and public databases."
sources: 
  - title: "From spectrum to structure: Identifying molecules with Mass Spec Skills for Google Antigravity"
    url: "https://deepmind.google/blog/interpreting-mass-spectra-with-google-antigravity/"
    publisher: "Google DeepMind"
    fetched_at: "2026-12-17T17:07:57.335Z"
highlights: ["Domain skills plus established tools", "Evidence is laid out for a chemist to check", "Built with analytical chemists"]
draft: false
date: "2026-11-24"
---

## What happened

Google published Mass Spec Skills for Antigravity, a set of domain skills that lets an agent interpret tandem mass spectra, lay out the chemical evidence and hand it to a chemist for review.

## The technical details

From the Google DeepMind post:

- Spectral library searches annotate only about 5% of measured spectra on average, and about 10% for human samples
- The skills follow the analytical chemist's workflow: check reference libraries, find the molecular formula, retrieve candidate structures, then test each candidate against fragment peaks
- The agent runs the tools and queries public chemical databases, then reasons over the combined results
- For molecules not in any database it narrows the formula and the substructures the fragments support

## How it fits together

The flowchart below maps this announcement's main points and what depends on them.

```mermaid
flowchart TD
    T(["Mass Spec Skills: agent workflows for identifying molecules from spectra"]):::title
    n1(["Google DeepMind: Mass Spec Skills: agent workflows for identifying molecules from…"])
    n2["Google released Mass Spec Skills for Antigravity, which pairs Gemini's chemical reasoning with established…"]
    n7{"Fits production use?"}
    n8["Manual analysis cannot keep up with studies that produce thousands of spectra."]
    n9(["Track the rollout and follow-up releases"])
    n10["Topics: agents · science · chemistry · tools"]
    subgraph G0["What it adds"]
        n3["Spectral library searches annotate only about 5% of measured spectra on average, and about 10% for human samples"]
        n4["The skills follow the analytical chemist's workflow: check reference libraries, find the molecular formula…"]
        n5["The agent runs the tools and queries public chemical databases, then reasons over the combined results"]
        n6["For molecules not in any database it narrows the formula and the substructures the fragments support"]
    end
    T ~~~ n1
    n1 --> n2
    n2 --> n3
    n3 --> n4
    n2 --> n5
    n5 --> n6
    n4 --> n7
    n6 --> n7
    n7 --> n8
    n8 --> n9
    n10 --> n2
    class n7 dec
    class n1,n9 term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## Why it matters

Manual analysis cannot keep up with studies that produce thousands of spectra. Packaging an expert workflow as agent skills, with evidence laid out for review, is a practical pattern for other lab sciences.
