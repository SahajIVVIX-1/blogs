---
title: "Reliable Agent Systems · Spending a Context Budget"
date: "2026-12-22"
categories: ["study"]
tags: ["agents","context","phase-17"]
summary: "Spending a Context Budget: a question to answer first, two runnable experiments with real output, a flowchart, a failure table and an exercise."
sources:
  - title: "Lost in the Middle: How Language Models Use Long Contexts"
    url: "https://arxiv.org/abs/2307.03172"
    publisher: "arXiv"
phase: 17
step: 4
draft: false
---

# Spending a Context Budget

## The question
A long conversation no longer fits the window. What do you keep?

**Guess first:** is "keep the most recent messages" good enough?

## Experiment
Give each message a token cost and a usefulness score, then compare two selection rules.

```python
msgs = [("system rules", 300, 10), ("user goal", 200, 10), ("tool dump", 3000, 2),
        ("decision made", 150, 8), ("small talk", 400, 1), ("latest error", 600, 9),
        ("latest reply", 500, 6)]
BUDGET = 1800
def recent():
    used, kept = 0, []
    for m in reversed(msgs):
        if used + m[1] > BUDGET: break
        kept.append(m); used += m[1]
    return kept, used
def by_value():
    used, kept = 0, []
    for m in sorted(msgs, key=lambda m: m[2] / m[1], reverse=True):
        if used + m[1] <= BUDGET:
            kept.append(m); used += m[1]
    return kept, used
for name, f in (("most recent", recent), ("value per token", by_value)):
    kept, used = f()
    print(f"{name:16s} tokens={used:4d} value={sum(m[2] for m in kept):2d}", sorted(m[0] for m in kept))
```

Output:

```text
most recent      tokens=1650 value=24 ['decision made', 'latest error', 'latest reply', 'small talk']
value per token  tokens=1750 value=43 ['decision made', 'latest error', 'latest reply', 'system rules', 'user goal']
```

## Reading the result
Recency alone drops the goal and the rules. Value per token keeps them and discards the bulky dump.

## Break it
Position matters too: material in the middle of a long prompt tends to be used less well. Put the most important items at the edges.

```python
items = [("goal", 10), ("note a", 3), ("note b", 2), ("error", 9), ("note c", 4), ("rules", 8)]
front, back = [], []
for i, it in enumerate(sorted(items, key=lambda x: -x[1])):
    (front if i % 2 == 0 else back).append(it[0])
print(front + back[::-1])
```

Output:

```text
['goal', 'rules', 'note a', 'note b', 'note c', 'error']
```

## The control flow

```mermaid
flowchart TD
    T(["Reliable Agent Systems · Spending a Context Budget"]):::title
    a["All candidate messages"]
    b["Pin goal and rules"]
    c["Rank the rest by value per token"]
    d{"Fits the budget?"}
    e["Include it"]
    f["Summarise or drop"]
    g(["Order with key items at the edges"])
    T ~~~ a
    a --> b
    b --> c
    c --> d
    d -- "yes" --> e
    e --> g
    d -- "no" --> f
    f --> g
    class d dec
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## Failure gallery

| Symptom | Cause | Fix |
| --- | --- | --- |
| Agent forgets the task | Goal truncated away | Pin the goal and rules |
| Window full of logs | Raw tool output kept | Summarise or store and reference |
| Instruction ignored | Buried in the middle | Restate it near the end |

## Try it
Make "tool dump" worth 2 only as a 100-token summary. How does the selection change?

**Pitfall:** the usefulness scores here are invented. In a real system you have to measure what removing each kind of content does to task success.

## Takeaway
Context is a budget with a priority order, not a log.
