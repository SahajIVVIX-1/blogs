---
title: "Reliable Agent Systems · Majority Voting and the Cost of Correlated Errors"
date: "2026-12-28"
categories: ["study"]
tags: ["reasoning","evaluation","phase-17"]
summary: "Majority Voting and the Cost of Correlated Errors: a question to answer first, two runnable experiments with real output, a flowchart, a failure table and an exercise."
sources:
  - title: "Self-Consistency Improves Chain of Thought Reasoning in Language Models"
    url: "https://arxiv.org/abs/2203.11171"
    publisher: "arXiv"
phase: 17
step: 10
draft: false
---

# Majority Voting and the Cost of Correlated Errors

## The question
Sample an answer many times and take the most common one. When does that help?

**Guess first:** with 60% accuracy per sample, how good is a vote of 25?

## Experiment
If samples are independent, the binomial distribution gives the answer.

```python
from math import comb
def vote(p, n):
    return sum(comb(n, k) * p**k * (1-p)**(n-k) for k in range(n//2 + 1, n + 1))
for p in (0.4, 0.6, 0.8):
    print(f"p={p}: " + "  ".join(f"n={n}: {vote(p, n):.1%}" for n in (1, 5, 25)))
```

Output:

```text
p=0.4: n=1: 40.0%  n=5: 31.7%  n=25: 15.4%
p=0.6: n=1: 60.0%  n=5: 68.3%  n=25: 84.6%
p=0.8: n=1: 80.0%  n=5: 94.2%  n=25: 100.0%
```

## Reading the result
Voting amplifies whatever side of 50% you are on. Below it, more samples make the result worse (for two possible answers).

## Break it
Samples from one model share blind spots. Let some questions be ones where every sample tends to fail together.

```python
import random
rng = random.Random(11)
def trial(n, hard_share):
    p = 0.15 if rng.random() < hard_share else 0.825
    return sum(rng.random() < p for _ in range(n)) > n / 2
for hard in (0.0, 0.333):
    for n in (1, 25):
        acc = sum(trial(n, hard) for _ in range(20000)) / 20000
        print(f"hard share {hard:.0%}, n={n:2d}: {acc:.1%}")
```

Output:

```text
hard share 0%, n= 1: 82.6%
hard share 0%, n=25: 100.0%
hard share 33%, n= 1: 59.9%
hard share 33%, n=25: 66.0%
```

With shared hard cases, accuracy stops near the share of easy questions no matter how many votes are added.

## The control flow

```mermaid
flowchart TD
    T(["Reliable Agent Systems · Majority Voting and the Cost of Correlated Errors"]):::title
    a["Question"]
    b["Sample several answers"]
    c["Extract each final answer"]
    d["Take the most common"]
    e{"Independent check available?"}
    f["Verify the winner"]
    g(["Return with agreement rate"])
    T ~~~ a
    a --> b
    b --> c
    c --> d
    d --> e
    e -- "yes" --> f
    f --> g
    e -- "no" --> g
    class e dec
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## Failure gallery

| Symptom | Cause | Fix |
| --- | --- | --- |
| Cost rises, accuracy does not | Correlated errors | Vary method, not only the seed |
| Confident and wrong | Agreement mistaken for truth | Verify independently |
| No majority | Free-form answers | Extract a canonical answer first |

## Try it
Find the smallest `n` at which the independent case at `p=0.6` passes 80%.

**Pitfall:** agreement measures consistency, not correctness.

## Takeaway
Votes help with noise and do little against a shared mistake.
