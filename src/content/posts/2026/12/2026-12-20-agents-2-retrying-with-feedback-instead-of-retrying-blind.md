---
title: "Reliable Agent Systems · Retrying With Feedback Instead of Retrying Blind"
date: "2026-12-20"
categories: ["study"]
tags: ["agents","retries","phase-17"]
summary: "Retrying With Feedback Instead of Retrying Blind: a question to answer first, two runnable experiments with real output, a flowchart, a failure table and an exercise."
sources:
  - title: "Reflexion: Language Agents with Verbal Reinforcement Learning"
    url: "https://arxiv.org/abs/2303.11366"
    publisher: "arXiv"
phase: 17
step: 2
draft: false
---

# Retrying With Feedback Instead of Retrying Blind

## The question
When an attempt fails, is it better to try again, or to try again knowing why it failed?

**Guess first:** how many blind attempts does it take to guess a number between 1 and 1000?

## Experiment
Compare random retries with retries that use the error message ("too high" or "too low").

```python
import random
def blind(t, rng):
    n = 1
    while rng.randint(1, 1000) != t:
        n += 1
    return n
def informed(t):
    lo, hi, n = 1, 1000, 1
    while (g := (lo + hi) // 2) != t:
        lo, hi = (g + 1, hi) if g < t else (lo, g - 1)
        n += 1
    return n
rng = random.Random(7)
targets = [rng.randint(1, 1000) for _ in range(500)]
print("blind    mean attempts:", round(sum(blind(t, rng) for t in targets) / 500))
print("informed mean attempts:", round(sum(map(informed, targets)) / 500, 1))
```

Output:

```text
blind    mean attempts: 1041
informed mean attempts: 8.9
```

## Reading the result
The information in the error message is what reduces the search. A retry loop that discards the error throws that information away.

## Break it
Feedback can be wrong. Make the hint lie some of the time and watch the method that trusts it.

```python
import random
def noisy(t, lie, rng):
    lo, hi = 1, 1000
    while lo <= hi:
        g = (lo + hi) // 2
        if g == t:
            return True
        higher = g < t
        if rng.random() < lie:
            higher = not higher
        lo, hi = (g + 1, hi) if higher else (lo, g - 1)
    return False
for lie in (0.0, 0.05, 0.2):
    rng = random.Random(1)
    ok = sum(noisy(rng.randint(1, 1000), lie, rng) for _ in range(4000)) / 4000
    print(f"feedback wrong {lie:4.0%}: found {ok:.1%}")
```

Output:

```text
feedback wrong   0%: found 100.0%
feedback wrong   5%: found 66.5%
feedback wrong  20%: found 17.5%
```

A small amount of bad feedback does large damage when earlier conclusions are never revisited.

## The control flow

```mermaid
flowchart TD
    T(["Reliable Agent Systems · Retrying With Feedback Instead of Retrying Blind"]):::title
    a["Make an attempt"]
    b{"Test passes?"}
    c["Capture the exact error"]
    d["Revise using that error"]
    e{"Feedback still consistent?"}
    f["Discard conclusions and restart"]
    g(["Return result"])
    T ~~~ a
    a --> b
    b -- "yes" --> g
    b -- "no" --> c
    c --> e
    e -- "yes" --> d
    d --> a
    e -- "no" --> f
    f --> a
    class b,e dec
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## Failure gallery

| Symptom | Cause | Fix |
| --- | --- | --- |
| Loop repeats the same answer | Error not passed back | Include the exact error in the next attempt |
| Agent drifts further away | Trusted a wrong critique | Verify with a test, not an opinion |
| Context fills with old errors | Every failure kept | Keep the latest error and a one-line summary |

## Try it
Add a restart to `noisy`: when `lo > hi`, reset the range once. How much is recovered?

**Pitfall:** a model critiquing its own work can be confidently wrong. Prefer signals from compilers, tests and schemas.

## Takeaway
Retry with evidence, and keep a way to discard evidence that proves false.
