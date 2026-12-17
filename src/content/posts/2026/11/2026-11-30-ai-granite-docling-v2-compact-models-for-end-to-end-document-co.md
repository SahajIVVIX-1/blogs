---
title: "Granite Docling V2: compact models for end-to-end document conversion"
categories: ["ai"]
tags: ["vision-language", "documents", "open-models", "ocr"]
summary: "IBM released Apache 2.0 document conversion models at 2B and 500M parameters that turn a page into a structured document in one step."
sources: 
  - title: "Granite Docling V2: Compact Vision-Language Models for End-to-End Document Conversion"
    url: "https://huggingface.co/blog/ibm-granite/granite-docling-v2-compact-vision-language-models"
    publisher: "Hugging Face"
    fetched_at: "2026-12-17T17:07:58.563Z"
highlights: ["2B and 500M sizes", "Single-step structured output", "Apache 2.0"]
draft: false
date: "2026-11-30"
---

## What happened

The Docling team at IBM released Granite Docling V2, two compact open models that convert a page into a complete structured document with elements, positions and reading order.

## The technical details

From the Hugging Face post:

- The 2B model is the most accurate across ten document conversion benchmarks
- The 500M model reaches close accuracy at 18.49 pages per second on one H100
- The 500M model looks more closely only at pages that need it, such as dense pages and small print
- Both output DocLang, an open format that converts to Markdown, HTML or JSON
- Both run with Transformers, vLLM, MLX-VLM and Docling under Apache 2.0

## How it fits together

The flowchart below maps this announcement's main points and what depends on them.

```mermaid
flowchart TD
    T(["Granite Docling V2: compact models for end-to-end document conversion"]):::title
    n1(["Hugging Face: Granite Docling V2: compact models for end-to-end document conversion"])
    n2["IBM released Apache 2.0 document conversion models at 2B and 500M parameters that turn a page into a…"]
    n8{"Ready beyond the demo?"}
    n9["RAG and agent pipelines often lose tables and reading order at ingestion."]
    n10(["Track the rollout and follow-up releases"])
    n11["Topics: vision-language · documents · open-models · ocr"]
    subgraph G0["What it adds"]
        n3["The 2B model is the most accurate across ten document conversion benchmarks"]
        n4["The 500M model reaches close accuracy at 18.49 pages per second on one H100"]
        n5["The 500M model looks more closely only at pages that need it, such as dense pages and small print"]
        n6["Both output DocLang, an open format that converts to Markdown, HTML or JSON"]
        n7["Both run with Transformers, vLLM, MLX-VLM and Docling under Apache 2.0"]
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

RAG and agent pipelines often lose tables and reading order at ingestion. A small model that keeps structure in one pass is cheaper to run over large document collections.
