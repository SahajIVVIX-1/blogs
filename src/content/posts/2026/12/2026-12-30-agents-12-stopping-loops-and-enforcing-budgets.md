---
title: "Reliable Agent Systems · Stopping Loops and Enforcing Budgets"
date: "2026-12-30"
categories: ["study"]
tags: ["agents","operations","phase-17"]
summary: "Stopping Loops and Enforcing Budgets: a question to answer first, two runnable experiments with real output, a flowchart, a failure table and an exercise."
sources:
  - title: "AgentBench: Evaluating LLMs as Agents"
    url: "https://arxiv.org/abs/2308.03688"
    publisher: "arXiv"
phase: 17
step: 12
draft: false
---

# Stopping Loops and Enforcing Budgets

## The question
How does an agent know it is going in circles?

**Guess first:** is a maximum step count enough?

## Experiment
Stop when the same action on the same state appears too often, or when a budget runs out.

```python
from collections import Counter
def run(trace, max_steps=10, max_repeat=2):
    seen = Counter()
    for i, key in enumerate(trace, 1):
        seen[key] += 1
        if seen[key] > max_repeat:
            return f"stop at step {i}: repeated {key}"
        if i >= max_steps:
            return f"stop at step {i}: step budget"
    return "finished"
print(run(["ls", "read a", "test", "edit a", "test"]))
print(run(["test", "edit a", "test", "edit a", "test", "edit a"]))
print(run([f"search {i}" for i in range(40)]))
```

Output:

```text
finished
stop at step 5: repeated test
stop at step 10: step budget
```

## Reading the result
Repetition detection catches tight loops early. The step budget catches wandering that never repeats exactly.

## Break it
Running the same test again is legitimate if the code changed. Include the state in the key.

```python
from collections import Counter
def stuck(pairs, max_repeat=2):
    seen = Counter()
    for i, key in enumerate(pairs, 1):
        seen[key] += 1
        if seen[key] > max_repeat:
            return f"loop at step {i}"
    return "progressing"
print(stuck([("test", "v1"), ("test", "v2"), ("test", "v3")]))
print(stuck([("test", "v1"), ("test", "v1"), ("test", "v1")]))
```

Output:

```text
progressing
loop at step 3
```

## The control flow

```mermaid
flowchart TD
    T(["Reliable Agent Systems · Stopping Loops and Enforcing Budgets"]):::title
    a["Agent picks an action"]
    b["Hash action with current state"]
    c{"Seen too often?"}
    d{"Budget exceeded?"}
    e["Execute and continue"]
    f(["Stop and report why"])
    T ~~~ a
    a --> b
    b --> c
    c -- "yes" --> f
    c -- "no" --> d
    d -- "yes" --> f
    d -- "no" --> e
    e --> a
    class c,d dec
    class f term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## Failure gallery

| Symptom | Cause | Fix |
| --- | --- | --- |
| Huge bill overnight | No cost limit | Cap tokens, money and time |
| Valid retries blocked | State ignored | Hash action plus state |
| Stops with nothing | No partial result | Report progress when stopping |

## Try it
Detect an A, B, A, B cycle before either action reaches the repeat limit.

**Pitfall:** a silent stop looks like success. Say why the run ended.

## Takeaway
Every autonomous loop needs a way to end that does not depend on the model deciding to.
