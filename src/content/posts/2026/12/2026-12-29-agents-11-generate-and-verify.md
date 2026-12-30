---
title: "Reliable Agent Systems · Generate and Verify"
date: "2026-12-29"
categories: ["study"]
tags: ["reasoning","verification","phase-17"]
summary: "Generate and Verify: a question to answer first, two runnable experiments with real output, a flowchart, a failure table and an exercise."
sources:
  - title: "Training Verifiers to Solve Math Word Problems"
    url: "https://arxiv.org/abs/2110.14168"
    publisher: "arXiv"
phase: 17
step: 11
draft: false
---

# Generate and Verify

## The question
Checking an answer is often easier than producing it. How can a system use that?

**Guess first:** is checking a factorisation cheaper than finding one?

## Experiment
Count the work to find a factor and to check it.

```python
def find(n):
    steps, d = 0, 2
    while d * d <= n:
        steps += 1
        if n % d == 0:
            return d, steps
        d += 1
    return n, steps
for n in (10403, 1022117, 100160063):
    d, steps = find(n)
    print(f"n={n:>9d}: found {d} x {n//d} after {steps} trials; check needs 1 multiplication")
```

Output:

```text
n=    10403: found 101 x 103 after 100 trials; check needs 1 multiplication
n=  1022117: found 1009 x 1013 after 1008 trials; check needs 1 multiplication
n=100160063: found 10007 x 10009 after 10006 trials; check needs 1 multiplication
```

## Reading the result
This gap is why a cheap generator plus a reliable checker can beat a stronger generator used alone.

## Break it
A weak checker passes wrong answers. Here a generator proposes sorted lists, and two checkers judge them.

```python
import random
rng = random.Random(2)
def generate(xs):
    out = sorted(xs)
    r = rng.random()
    if r < 0.3 and len(out) > 1: out = out[:-1]
    elif r < 0.6: out = out[::-1]
    return out
weak = lambda xs, ys: all(a <= b for a, b in zip(ys, ys[1:]))
strong = lambda xs, ys: ys == sorted(xs)
for name, check in (("weak", weak), ("strong", strong)):
    accepted = correct = 0
    for _ in range(5000):
        xs = rng.sample(range(100), 5)
        ys = generate(xs)
        if check(xs, ys):
            accepted += 1
            correct += ys == sorted(xs)
    print(f"{name:6s} checker: accepted {accepted}, of which correct {correct/accepted:.1%}")
```

Output:

```text
weak   checker: accepted 3470, of which correct 56.8%
strong checker: accepted 2030, of which correct 100.0%
```

The weak checker tests that the output is ordered but not that nothing went missing.

## The control flow

```mermaid
flowchart TD
    T(["Reliable Agent Systems · Generate and Verify"]):::title
    a["Problem"]
    b["Generator proposes a candidate"]
    c{"Checker accepts?"}
    d["Feed the failure back"]
    e{"Budget left?"}
    f["Report no verified answer"]
    g(["Return verified answer"])
    T ~~~ a
    a --> b
    b --> c
    c -- "yes" --> g
    c -- "no" --> d
    d --> e
    e -- "yes" --> b
    e -- "no" --> f
    class c,e dec
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## Failure gallery

| Symptom | Cause | Fix |
| --- | --- | --- |
| Tests pass, result wrong | Checker incomplete | Test properties, including preservation |
| Agent games the check | Check visible and narrow | Keep hidden tests |
| Nothing accepted | Generator too weak | Feed back failures or decompose |

## Try it
Write a weak checker that tests only length. What does it let through?

**Pitfall:** the system is exactly as trustworthy as its checker.

## Takeaway
Invest in the checker first. It is what turns sampling into a result.
