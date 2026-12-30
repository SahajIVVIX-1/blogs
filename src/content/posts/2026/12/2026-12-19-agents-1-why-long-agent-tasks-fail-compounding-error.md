---
title: "Reliable Agent Systems · Why Long Agent Tasks Fail: Compounding Error"
date: "2026-12-19"
categories: ["study"]
tags: ["agents","reliability","phase-17"]
summary: "Why Long Agent Tasks Fail: Compounding Error: a question to answer first, two runnable experiments with real output, a flowchart, a failure table and an exercise."
sources:
  - title: "ReAct: Synergizing Reasoning and Acting in Language Models"
    url: "https://arxiv.org/abs/2210.03629"
    publisher: "arXiv"
phase: 17
step: 1
draft: false
---

# Why Long Agent Tasks Fail: Compounding Error

## The question
An agent succeeds at each step 95% of the time. It needs 20 steps. How often does the whole task succeed?

**Guess first:** write down a number before reading on. Most people guess far too high.

## Experiment
If every step must succeed and failures are independent, probabilities multiply.

```python
for p in (0.99, 0.95, 0.90):
    row = "  ".join(f"{n:2d} steps: {p**n:6.1%}" for n in (5, 10, 20, 50))
    print(f"per-step {p:.0%} | {row}")
```

Output:

```text
per-step 99% |  5 steps:  95.1%  10 steps:  90.4%  20 steps:  81.8%  50 steps:  60.5%
per-step 95% |  5 steps:  77.4%  10 steps:  59.9%  20 steps:  35.8%  50 steps:   7.7%
per-step 90% |  5 steps:  59.0%  10 steps:  34.9%  20 steps:  12.2%  50 steps:   0.5%
```

## Reading the result
A step that looks reliable becomes unreliable when chained. Shortening the task helps as much as improving the model.

## Break it
Now let the agent check each step and retry once when the check fails. The check itself is imperfect: it catches only some failures.

```python
def step(p, catch):
    # succeed, or fail, get caught with probability `catch`, then retry once
    return p + (1 - p) * catch * p
for catch in (0.0, 0.5, 0.9, 1.0):
    s = step(0.95, catch)
    print(f"checker catches {catch:4.0%}: per-step {s:.4f}, 20 steps {s**20:.1%}")
```

Output:

```text
checker catches   0%: per-step 0.9500, 20 steps 35.8%
checker catches  50%: per-step 0.9738, 20 steps 58.7%
checker catches  90%: per-step 0.9928, 20 steps 86.5%
checker catches 100%: per-step 0.9975, 20 steps 95.1%
```

The retry is only as good as the checker. A retry without a check changes nothing, because the agent does not know it failed.

## The control flow

```mermaid
flowchart TD
    T(["Reliable Agent Systems · Why Long Agent Tasks Fail: Compounding Error"]):::title
    a["Task needs many steps"]
    b["Run one step"]
    c{"Check passes?"}
    d["Retry the step"]
    e{"Steps left?"}
    f(["Task succeeds"])
    T ~~~ a
    a --> b
    b --> c
    c -- "no" --> d
    d --> b
    c -- "yes" --> e
    e -- "yes" --> b
    e -- "no" --> f
    class c,e dec
    class f term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## Failure gallery

| Symptom | Cause | Fix |
| --- | --- | --- |
| Demo works, long task fails | Errors multiply | Fewer steps, or verify between steps |
| Retries do not help | No signal that a step failed | Add a test, schema or assertion |
| Same step fails repeatedly | Failures are not independent | Change the input or the method on retry |

## Try it
Allow two retries in `step`. How much does it add at a 50% catch rate?

**Pitfall:** the independence assumption is optimistic. Real failures cluster on hard inputs, so measure whole-task success directly.

## Takeaway
Reliability of a chain is a property of the chain. Design checks into it from the start.
