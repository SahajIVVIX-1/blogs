---
title: "Reliable Agent Systems · Permission Gates and Least Privilege"
date: "2026-12-25"
categories: ["study"]
tags: ["security","agents","phase-17"]
summary: "Permission Gates and Least Privilege: a question to answer first, two runnable experiments with real output, a flowchart, a failure table and an exercise."
sources:
  - title: "Identifying the Risks of LM Agents with an LM-Emulated Sandbox"
    url: "https://arxiv.org/abs/2309.15817"
    publisher: "arXiv"
phase: 17
step: 7
draft: false
---

# Permission Gates and Least Privilege

## The question
Which agent actions should run silently, which should ask, and which should never run?

**Guess first:** is deleting a file always high risk?

## Experiment
Score an action on reversibility and reach, then map the score to a decision.

```python
def decide(reversible, outside_workspace, spends_money):
    risk = (not reversible) * 2 + outside_workspace * 2 + spends_money * 3
    return "block" if risk >= 5 else "ask" if risk >= 2 else "allow"
cases = {"read a source file": (True, False, False),
         "edit a tracked file": (True, False, False),
         "delete an untracked file": (False, False, False),
         "post to an external site": (False, True, False),
         "buy cloud capacity": (False, True, True)}
for name, args in cases.items():
    print(f"{decide(*args):5s} {name}")
```

Output:

```text
allow read a source file
allow edit a tracked file
ask   delete an untracked file
ask   post to an external site
block buy cloud capacity
```

## Reading the result
Risk comes from whether an action can be undone and how far it reaches, not from its verb.

## Break it
Paths lie. A file that looks inside the workspace may not be.

```python
import posixpath
ROOT = "/work/project"
def inside(path):
    full = posixpath.normpath(posixpath.join(ROOT, path))
    return full == ROOT or full.startswith(ROOT + "/")
for p in ["src/a.py", "../project-secrets/key", "src/../../etc/passwd", "/etc/hosts"]:
    print(f"{str(inside(p)):5s} {p}")
print("naive prefix check on '/work/project-secrets':", "/work/project-secrets".startswith(ROOT))
```

Output:

```text
True  src/a.py
False ../project-secrets/key
False src/../../etc/passwd
False /etc/hosts
naive prefix check on '/work/project-secrets': True
```

## The control flow

```mermaid
flowchart TD
    T(["Reliable Agent Systems · Permission Gates and Least Privilege"]):::title
    a["Proposed action"]
    b{"Path inside workspace?"}
    c{"Can it be undone?"}
    d{"Spends money or leaves the machine?"}
    e["Allow"]
    f["Ask with exact details"]
    g(["Block"])
    T ~~~ a
    a --> b
    b -- "no" --> f
    b -- "yes" --> c
    c -- "no" --> f
    c -- "yes" --> d
    d -- "yes" --> g
    d -- "no" --> e
    class b,c,d dec
    class g term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## Failure gallery

| Symptom | Cause | Fix |
| --- | --- | --- |
| Escaped the workspace | String prefix check | Normalise, then compare path parts |
| Users approve everything | Too many prompts | Ask only for real risk |
| Damage cannot be undone | No backup before change | Snapshot first |

## Try it
Symbolic links also escape. Which function from `os.path` resolves them?

**Pitfall:** an approval prompt that does not show exactly what will happen is not consent.

## Takeaway
Grant the smallest set of powers the task needs, and make the dangerous ones visible.
