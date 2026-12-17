---
title: "Inference Systems & Efficient AI · Constrained Decoding With a State Machine"
date: "2026-12-05"
categories: ["study"]
tags: ["structured-output","decoding","phase-16"]
summary: "Constrained Decoding With a State Machine: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall."
sources:
  - title: "Efficient Guided Generation for Large Language Models"
    url: "https://arxiv.org/abs/2307.09702"
    publisher: "arXiv"
phase: 16
step: 11
draft: false
---

# Constrained Decoding With a State Machine

To guarantee valid output, mask every token the grammar does not allow in the current state.

- A regular expression compiles to a finite-state machine; JSON needs a context-free grammar.

## Runnable example

```python
import random
random.seed(3)
fsm = {"start": {"{": "key"}, "key": {'"id":': "num"}, "num": {d: "num2" for d in "123"},
       "num2": {**{d: "num2" for d in "0123"}, "}": "end"}}
state, out = "start", ""
while state != "end":
    tok = random.choice(list(fsm[state]))
    out += tok; state = fsm[state][tok]
print(out)
```

Output:

```text
{"id":2}
```

## How it fits together

```mermaid
flowchart TD
    T(["Inference Systems #amp; Efficient AI · Constrained Decoding With a State Machine"]):::title
    a["Current grammar state"]
    b["List allowed tokens"]
    c["Mask all other logits"]
    d["Sample an allowed token"]
    e["Advance the state"]
    f{"Accepting state reached?"}
    g(["Valid output"])
    T ~~~ a
    a --> b
    b --> c
    c --> d
    d --> e
    e --> f
    f -- "no" --> a
    f -- "yes" --> g
    class f dec
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## What goes wrong

**Pitfall:** valid syntax does not mean correct values; still validate meaning.
