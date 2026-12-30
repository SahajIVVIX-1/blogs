---
title: "Reliable Agent Systems · Checkpoints, Idempotency and Safe Resume"
date: "2026-12-31"
categories: ["study"]
tags: ["agents","engineering","phase-17"]
summary: "Checkpoints, Idempotency and Safe Resume: a question to answer first, two runnable experiments with real output, a flowchart, a failure table and an exercise."
sources:
  - title: "SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering"
    url: "https://arxiv.org/abs/2405.15793"
    publisher: "arXiv"
phase: 17
step: 13
draft: false
---

# Checkpoints, Idempotency and Safe Resume

## The question
A long run crashes after step 3 of 5. What happens when you start it again?

**Guess first:** could a customer be charged twice?

## Experiment
Record each finished step and skip it on resume.

```python
log, effects = set(), []
def run(crash_at=None):
    for step in ["reserve", "charge", "ship", "email", "close"]:
        if step in log:
            continue
        if step == crash_at:
            return f"crashed before {step}"
        effects.append(step)
        log.add(step)
    return "done"
print(run(crash_at="email"))
print(run())
print("effects:", effects)
```

Output:

```text
crashed before email
done
effects: ['reserve', 'charge', 'ship', 'email', 'close']
```

## Reading the result
Each effect happened once, because the second run skipped what the first had recorded.

## Break it
The dangerous crash is between doing the action and recording it. An idempotency key lets the receiver reject the duplicate.

```python
charges = {}
def charge(key, amount):
    if key in charges:
        return "duplicate ignored"
    charges[key] = amount
    return "charged"
print("first try :", charge("order-42", 30))
print("crash before writing the log, so retry")
print("second try:", charge("order-42", 30))
print("total charged:", sum(charges.values()))
```

Output:

```text
first try : charged
crash before writing the log, so retry
second try: duplicate ignored
total charged: 30
```

## The control flow

```mermaid
flowchart TD
    T(["Reliable Agent Systems · Checkpoints, Idempotency and Safe Resume"]):::title
    a["Load the checkpoint"]
    b["Take the next step"]
    c{"Already recorded?"}
    d["Run with an idempotency key"]
    e["Record it atomically"]
    f{"More steps?"}
    g(["Done"])
    T ~~~ a
    a --> b
    b --> c
    c -- "yes" --> f
    c -- "no" --> d
    d --> e
    e --> f
    f -- "yes" --> b
    f -- "no" --> g
    class c,f dec
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## Failure gallery

| Symptom | Cause | Fix |
| --- | --- | --- |
| Action repeated | Crash between effect and log | Idempotency key at the receiver |
| Resume uses stale data | Inputs changed since checkpoint | Re-check state before acting |
| Corrupt checkpoint | Partial write | Write to a temporary file, then rename |

## Try it
What should the key be if the same customer may order the same item twice on purpose?

**Pitfall:** a checkpoint records what you believe happened. The outside world is the source of truth.

## Takeaway
Design every step so that running it again is safe.
