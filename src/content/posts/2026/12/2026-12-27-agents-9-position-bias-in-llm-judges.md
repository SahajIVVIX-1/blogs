---
title: "Reliable Agent Systems · Position Bias in LLM Judges"
date: "2026-12-27"
categories: ["study"]
tags: ["evaluation","llm-judge","phase-17"]
summary: "Position Bias in LLM Judges: a question to answer first, two runnable experiments with real output, a flowchart, a failure table and an exercise."
sources:
  - title: "Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena"
    url: "https://arxiv.org/abs/2306.05685"
    publisher: "arXiv"
phase: 17
step: 9
draft: false
---

# Position Bias in LLM Judges

## The question
A model judges two answers and picks the first one more often. How much does that distort results?

**Guess first:** can averaging over many comparisons remove the bias?

## Experiment
Simulate a judge with a small preference for whatever is shown first. Both answers are equally good.

```python
import random
def judge(q1, q2, bias, rng):
    return 0 if q1 - q2 + bias + rng.gauss(0, 1) > 0 else 1
rng = random.Random(3)
for bias in (0.0, 0.3, 0.8):
    wins = sum(judge(0, 0, bias, rng) == 0 for _ in range(20000)) / 20000
    print(f"bias {bias:.1f}: model in first position wins {wins:.1%}")
```

Output:

```text
bias 0.0: model in first position wins 49.8%
bias 0.3: model in first position wins 62.0%
bias 0.8: model in first position wins 78.4%
```

## Reading the result
If one model is always placed first, it gains from position alone, and more samples only make the wrong number more precise.

## Break it
Judge each pair twice with the order swapped, and count a win only when both agree.

```python
import random
def judge(q1, q2, bias, rng):
    return 0 if q1 - q2 + bias + rng.gauss(0, 1) > 0 else 1
rng = random.Random(5)
a = b = tie = 0
for _ in range(20000):
    first = judge(0.5, 0.0, 0.8, rng) == 0      # A shown first
    second = judge(0.0, 0.5, 0.8, rng) == 1     # A shown second
    if first and second: a += 1
    elif not first and not second: b += 1
    else: tie += 1
print(f"A wins {a/20000:.1%}, B wins {b/20000:.1%}, tie {tie/20000:.1%}")
```

Output:

```text
A wins 35.2%, B wins 5.8%, tie 59.0%
```

The better answer still wins more, and disagreements are recorded as ties instead of being decided by position.

## The control flow

```mermaid
flowchart TD
    T(["Reliable Agent Systems · Position Bias in LLM Judges"]):::title
    a["Two answers to compare"]
    b["Judge with A first"]
    c["Judge with B first"]
    d{"Same winner both ways?"}
    e["Count the win"]
    f["Record a tie"]
    g(["Audit a sample by hand"])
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
| First model always ahead | Position bias | Swap and compare |
| Longer answers win | Length bias | Control for length in the rubric |
| Judge agrees with itself only | No human reference | Audit a sample by hand |

## Try it
Set the two qualities equal in the swap experiment. What should A and B rates look like?

**Pitfall:** swapping removes position bias only. A judge can still favour a style or its own model family.

## Takeaway
Treat a judge as an instrument that needs calibration.
