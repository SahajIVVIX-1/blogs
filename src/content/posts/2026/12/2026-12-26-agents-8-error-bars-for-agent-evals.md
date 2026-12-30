---
title: "Reliable Agent Systems · Error Bars for Agent Evals"
date: "2026-12-26"
categories: ["study"]
tags: ["evaluation","statistics","phase-17"]
summary: "Error Bars for Agent Evals: a question to answer first, two runnable experiments with real output, a flowchart, a failure table and an exercise."
sources:
  - title: "Adding Error Bars to Evals: A Statistical Approach to Language Model Evaluations"
    url: "https://arxiv.org/abs/2411.00640"
    publisher: "arXiv"
phase: 17
step: 8
draft: false
---

# Error Bars for Agent Evals

## The question
Model A solves 41 of 50 tasks and model B solves 37. Is A better?

**Guess first:** yes, no, or cannot tell?

## Experiment
Compute a 95% Wilson interval for each score.

```python
def wilson(k, n, z=1.96):
    p = k / n
    d = 1 + z*z/n
    c = (p + z*z/(2*n)) / d
    h = z * ((p*(1-p)/n + z*z/(4*n*n)) ** 0.5) / d
    return c - h, c + h
for name, k, n in (("A", 41, 50), ("B", 37, 50), ("A x10", 410, 500), ("B x10", 370, 500)):
    lo, hi = wilson(k, n)
    print(f"{name:6s} {k/n:.0%}  interval {lo:.1%} to {hi:.1%}")
```

Output:

```text
A      82%  interval 69.2% to 90.2%
B      74%  interval 60.4% to 84.1%
A x10  82%  interval 78.4% to 85.1%
B x10  74%  interval 70.0% to 77.7%
```

## Reading the result
With 50 tasks the intervals overlap widely. With 500 at the same rates they separate.

## Break it
Both models ran the same tasks, so compare them task by task. Only disagreements carry information.

```python
from math import comb
def sign_test(a_only, b_only):
    n, k = a_only + b_only, min(a_only, b_only)
    return min(1.0, 2 * sum(comb(n, i) for i in range(k + 1)) / 2**n)
for a_only, b_only in ((4, 0), (10, 6), (20, 4)):
    print(f"A only {a_only:2d}, B only {b_only:2d}: p = {sign_test(a_only, b_only):.4f}")
```

Output:

```text
A only  4, B only  0: p = 0.1250
A only 10, B only  6: p = 0.4545
A only 20, B only  4: p = 0.0015
```

Compare the first two rows: the same four-task gap is weaker evidence when the models disagree more often. A large, one-sided disagreement, as in the third row, is strong evidence.

## The control flow

```mermaid
flowchart TD
    T(["Reliable Agent Systems · Error Bars for Agent Evals"]):::title
    a["Run both models on the same tasks"]
    b["Count where they disagree"]
    c["Compute intervals and a sign test"]
    d{"Difference beyond noise?"}
    e["Add more tasks"]
    f(["Report with the interval"])
    T ~~~ a
    a --> b
    b --> c
    c --> d
    d -- "no" --> e
    e --> a
    d -- "yes" --> f
    class d dec
    class f term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## Failure gallery

| Symptom | Cause | Fix |
| --- | --- | --- |
| Ranking flips between runs | Too few tasks | Report intervals, add tasks |
| Gain vanishes in production | Tuned on the test set | Keep a held-out set |
| One category hides a regression | Only the average reported | Break down by category |

## Try it
How many tasks are needed for the interval to be about plus or minus 3 points at 80%?

**Pitfall:** related tasks are not independent samples, and the interval will look narrower than it should.

## Takeaway
A score without an interval is an anecdote with a decimal point.
