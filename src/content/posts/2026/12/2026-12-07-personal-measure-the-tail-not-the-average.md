---
title: "Measure the Tail, Not the Average"
date: "2026-12-07"
draft: true
categories:
  - personal
tags:
  - systems
summary: "The people who suffer a system live in its slowest requests."
---

> The people who suffer a system live in its slowest requests.

### The idea

An average can improve while the worst cases get worse. Percentiles keep the unlucky visible and make trade-offs honest.

```mermaid
flowchart TD
    A(["Situation"]) --> B["Notice the assumption"]
    B --> C{"Checked?"}
    C -- yes --> D["State it plainly"]
    C -- no --> E["Test it first"]
    E --> C
```

### One thing to try

Pick one percentile you care about and put it where you will see it every day.
