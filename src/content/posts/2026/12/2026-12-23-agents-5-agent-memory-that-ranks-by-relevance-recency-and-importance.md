---
title: "Reliable Agent Systems · Agent Memory That Ranks by Relevance, Recency and Importance"
date: "2026-12-23"
categories: ["study"]
tags: ["agents","memory","phase-17"]
summary: "Agent Memory That Ranks by Relevance, Recency and Importance: a question to answer first, two runnable experiments with real output, a flowchart, a failure table and an exercise."
sources:
  - title: "Generative Agents: Interactive Simulacra of Human Behavior"
    url: "https://arxiv.org/abs/2304.03442"
    publisher: "arXiv"
phase: 17
step: 5
draft: false
---

# Agent Memory That Ranks by Relevance, Recency and Importance

## The question
An agent has hundreds of stored notes. Which three should it read now?

**Guess first:** should the newest note always win?

## Experiment
Score each memory on three signals and add them.

```python
memories = [("user prefers metric units", 90, 8, {"units", "metric"}),
            ("lunch was mentioned", 1, 1, {"lunch"}),
            ("deploy failed on port clash", 3, 7, {"deploy", "port"}),
            ("deploy uses gh-pages", 40, 6, {"deploy", "pages"})]
def rank(query, half_life=14):
    out = []
    for text, age, importance, words in memories:
        rel = len(query & words) / len(query)
        rec = 0.5 ** (age / half_life)
        out.append((rel + rec + importance / 10, rel, rec, text))
    return sorted(out, reverse=True)
for score, rel, rec, text in rank({"deploy", "port"}):
    print(f"{score:.2f}  rel={rel:.2f} rec={rec:.2f}  {text}")
```

Output:

```text
2.56  rel=1.00 rec=0.86  deploy failed on port clash
1.24  rel=0.50 rec=0.14  deploy uses gh-pages
1.05  rel=0.00 rec=0.95  lunch was mentioned
0.81  rel=0.00 rec=0.01  user prefers metric units
```

## Reading the result
The relevant and recent failure comes first. Look at third place, though: yesterday's trivia outranks an old, important preference, although neither matches the query. Adding signals is not enough on its own, so require a minimum relevance before recency counts.

## Break it
Memory can go stale. A newer note that contradicts an older one must replace it, not sit beside it.

```python
store = {}
def remember(key, value, day):
    old = store.get(key)
    if old is None or day >= old[1]:
        store[key] = (value, day)
        return f"set {key}={value}" + (f" (was {old[0]})" if old else "")
    return f"ignored older note for {key}"
for args in [("deploy.target", "ftp", 1), ("deploy.target", "gh-pages", 30), ("deploy.target", "ftp", 2)]:
    print(remember(*args))
```

Output:

```text
set deploy.target=ftp
set deploy.target=gh-pages (was ftp)
ignored older note for deploy.target
```

## The control flow

```mermaid
flowchart TD
    T(["Reliable Agent Systems · Agent Memory That Ranks by Relevance, Recency and Importance"]):::title
    a["New query"]
    b["Score relevance"]
    c["Add recency and importance"]
    d{"Newer fact on the same key?"}
    e["Replace the old note"]
    f["Keep as stored"]
    g(["Read the top notes"])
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
| Acts on an outdated fact | Old and new both stored | Key facts and supersede |
| Important rule fades out | Recency dominates | Keep an importance term |
| Irrelevant recall | No relevance threshold | Require a minimum relevance |

## Try it
Set `half_life` to 2 and to 200. Which order changes?

**Pitfall:** word overlap misses synonyms. Real systems use embeddings, which bring their own false matches.

## Takeaway
Good memory is as much about forgetting and replacing as about storing.
