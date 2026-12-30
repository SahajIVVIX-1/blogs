---
title: "GPT-Live-1.2 adds full-duplex video to voice conversations"
categories: ["ai"]
tags: ["openai", "voice", "multimodal", "realtime"]
summary: "OpenAI's GPT-Live-1.2 listens, speaks and watches live video at once, and is available in ChatGPT and the API."
sources: 
  - title: "Introducing GPT-Live-1.2 with full-duplex video"
    url: "https://openai.com/index/introducing-gpt-live-1-2"
    publisher: "OpenAI"
    fetched_at: "2026-12-29T14:59:40.589Z"
highlights: ["Listen, speak and see at once", "Available in the API", "Vendor-reported benchmarks"]
draft: false
date: "2026-12-18"
---

## What happened

OpenAI introduced GPT-Live-1.2, a voice model that extends its full-duplex audio design to live video. Performance comparisons are OpenAI's own.

## The technical details

From the OpenAI post:

- The model processes speech and camera or screen frames continuously and decides when to speak
- It can hand harder reasoning to a frontier model
- It is the default voice model for paid ChatGPT plans, with a smaller Quip variant for Free and Go users
- Developers can use it in the API, including video
- OpenAI reports it scored highest or tied on 4 of 5 video benchmarks, and highest on 4 of 5 voice benchmarks
- ChatGPT now offers 41 voices across 11 languages

## What to check before you adopt it

- Test turn-taking and speaker tracking in your own noisy conditions
- Decide what users are told about camera and screen capture
- Measure delegation latency when a question needs deeper reasoning

## How it fits together

The flowchart below maps this announcement's main points and what depends on them.

```mermaid
flowchart TD
    T(["GPT-Live-1.2 adds full-duplex video to voice conversations"]):::title
    n1(["OpenAI: GPT-Live-1.2 adds full-duplex video to voice conversations"])
    n2["OpenAI's GPT-Live-1.2 listens, speaks and watches live video at once, and is available in ChatGPT and the API."]
    n8[/"It is the default voice model for paid ChatGPT plans, with a smaller Quip variant for Free and Go…"/]
    n9{"Ready beyond the demo?"}
    n10["Continuous video input turns a voice assistant into something that can follow a physical task, such as assembling…"]
    n11(["Track the rollout and follow-up releases"])
    n12["Topics: openai · voice · multimodal · realtime"]
    subgraph G0["What it adds"]
        n3["The model processes speech and camera or screen frames continuously and decides when to speak"]
        n4["It can hand harder reasoning to a frontier model"]
        n5["Developers can use it in the API, including video"]
        n6["OpenAI reports it scored highest or tied on 4 of 5 video benchmarks, and highest on 4 of 5 voice benchmarks"]
        n7["ChatGPT now offers 41 voices across 11 languages"]
    end
    T ~~~ n1
    n1 --> n2
    n2 --> n3
    n3 --> n4
    n4 --> n5
    n2 --> n6
    n6 --> n7
    n5 --> n9
    n7 --> n9
    n9 -- "yes" --> n8
    n8 --> n10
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

Continuous video input turns a voice assistant into something that can follow a physical task, such as assembling furniture or filling in a form.
