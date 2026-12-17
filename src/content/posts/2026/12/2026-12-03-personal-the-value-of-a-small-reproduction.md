---
title: "The Value of a Small Reproduction"
date: "2026-12-03"
draft: true
categories:
  - personal
tags:
  - debugging
summary: "A bug you can shrink to ten lines is mostly understood."
---

> A bug you can shrink to ten lines is mostly understood.

### The idea

Large systems hide causes behind coincidences. Each piece you remove from a failing case either keeps the failure or explains it, so the work of shrinking is itself the investigation.

```mermaid
flowchart TD
    A(["Situation"]) --> B["Notice the assumption"]
    B --> C{"Checked?"}
    C -- yes --> D["State it plainly"]
    C -- no --> E["Test it first"]
    E --> C
```

### One thing to try

When stuck for an hour, stop reading code and start deleting it from a copy.
