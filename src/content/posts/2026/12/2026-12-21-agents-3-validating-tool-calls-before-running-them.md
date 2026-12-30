---
title: "Reliable Agent Systems · Validating Tool Calls Before Running Them"
date: "2026-12-21"
categories: ["study"]
tags: ["agents","tools","phase-17"]
summary: "Validating Tool Calls Before Running Them: a question to answer first, two runnable experiments with real output, a flowchart, a failure table and an exercise."
sources:
  - title: "Toolformer: Language Models Can Teach Themselves to Use Tools"
    url: "https://arxiv.org/abs/2302.04761"
    publisher: "arXiv"
phase: 17
step: 3
draft: false
---

# Validating Tool Calls Before Running Them

## The question
A model returns a tool call as text. What has to be true before you execute it?

**Guess first:** list three ways a syntactically valid call can still be wrong.

## Experiment
Check the JSON, the tool name, the required fields, the types and the range.

```python
import json
TOOLS = {"refund": {"order_id": str, "amount": float}}
def check(raw):
    try:
        call = json.loads(raw)
    except json.JSONDecodeError:
        return "reject: not JSON"
    spec = TOOLS.get(call.get("tool"))
    if spec is None:
        return "reject: unknown tool"
    args = call.get("args", {})
    if set(args) != set(spec):
        return f"reject: fields {sorted(args)} != {sorted(spec)}"
    for k, t in spec.items():
        if type(args[k]) is not t:
            return f"reject: {k} must be {t.__name__}"
    if not 0 < args["amount"] <= 100:
        return "reject: amount outside 0-100"
    return "accept"
for raw in ['{"tool":"refund","args":{"order_id":"A1","amount":20.0}}',
            '{"tool":"refund","args":{"order_id":"A1","amount":"20"}}',
            '{"tool":"delete_all","args":{}}',
            '{"tool":"refund","args":{"order_id":"A1","amount":5000.0}}',
            '{"tool":"refund","args":{"order_id":"A1"']:
    print(f"{check(raw):52s} {raw[:44]}")
```

Output:

```text
accept                                               {"tool":"refund","args":{"order_id":"A1","am
reject: amount must be float                         {"tool":"refund","args":{"order_id":"A1","am
reject: unknown tool                                 {"tool":"delete_all","args":{}}
reject: amount outside 0-100                         {"tool":"refund","args":{"order_id":"A1","am
reject: not JSON                                     {"tool":"refund","args":{"order_id":"A1"
```

## Reading the result
Each rejection names the reason, so it can be sent back to the model as feedback.

## Break it
Every field can be valid while the call is still wrong: the order may belong to someone else.

```python
ORDERS = {"A1": {"owner": "ana", "paid": 30.0}, "B7": {"owner": "bo", "paid": 80.0}}
def authorise(user, order_id, amount):
    o = ORDERS.get(order_id)
    if o is None or o["owner"] != user:
        return "deny: not your order"
    if amount > o["paid"]:
        return "deny: more than was paid"
    return "allow"
for req in [("ana", "A1", 20.0), ("ana", "B7", 20.0), ("ana", "A1", 90.0)]:
    print(req, "->", authorise(*req))
```

Output:

```text
('ana', 'A1', 20.0) -> allow
('ana', 'B7', 20.0) -> deny: not your order
('ana', 'A1', 90.0) -> deny: more than was paid
```

Shape checks and permission checks are separate layers, and the second must use trusted data, not the model's claims.

## The control flow

```mermaid
flowchart TD
    T(["Reliable Agent Systems · Validating Tool Calls Before Running Them"]):::title
    a["Model emits tool call text"]
    b{"Valid JSON and known tool?"}
    c{"Fields and types correct?"}
    d{"Session user may do this?"}
    e["Execute"]
    f(["Return the reason to the model"])
    T ~~~ a
    a --> b
    b -- "no" --> f
    b -- "yes" --> c
    c -- "no" --> f
    c -- "yes" --> d
    d -- "no" --> f
    d -- "yes" --> e
    class b,c,d dec
    class f term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## Failure gallery

| Symptom | Cause | Fix |
| --- | --- | --- |
| Crash deep inside the tool | Types not checked | Validate at the boundary |
| Acted on another user's data | No ownership check | Authorise with the session identity |
| Model repeats the bad call | Rejection was silent | Return the reason |

## Try it
Add a daily refund total per user to `authorise`.

**Pitfall:** never take the user's identity from the model's arguments. It comes from the authenticated session.

## Takeaway
Treat model output as untrusted input from the network.
