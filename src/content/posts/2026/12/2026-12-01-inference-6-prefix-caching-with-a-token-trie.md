---
title: "Inference Systems & Efficient AI · Prefix Caching With a Token Trie"
date: "2026-12-01"
categories: ["study"]
tags: ["caching","serving","phase-16"]
summary: "Prefix Caching With a Token Trie: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "SGLang: Efficient Execution of Structured Language Model Programs"
    url: "https://arxiv.org/abs/2312.07104"
    publisher: "arXiv"
phase: 16
step: 6
draft: false
---

# Prefix Caching With a Token Trie

Many requests start with the same system prompt. A radix tree over token ids finds the longest cached prefix so only the suffix is prefilled.

- Put stable content first and variable content last.
- Evict least recently used branches when memory runs short.

## Runnable example

```python
trie = {}
def insert_and_hit(tokens):
    node, hit, matching = trie, 0, True
    for t in tokens:
        if matching and t in node: hit += 1
        else: matching = False
        node = node.setdefault(t, {})
    return hit
system = list(range(900))
for i, user in enumerate([[1, 2, 3], [1, 2, 9], [7]]):
    req = system + user
    print(f"request {i}: reused {insert_and_hit(req)}/{len(req)} tokens")
```

Output:

```text
request 0: reused 0/903 tokens
request 1: reused 902/903 tokens
request 2: reused 900/901 tokens
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Prefix Caching With a Token Trie"]):::title
    a["Incoming token ids"]
    b["Walk the radix tree"]
    c{"Next token cached?"}
    d["Reuse KV block"]
    e["Prefill the remaining suffix"]
    f["Insert new nodes"]
    g(["Lower time to first token"])
    T ~~~ a
    a --> b
    b --> c
    c -- "yes" --> d
    d --> b
    c -- "no" --> e
    e --> f
    f --> g
    class c dec
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** a timestamp at the top of the system prompt changes the first tokens and removes all reuse.
