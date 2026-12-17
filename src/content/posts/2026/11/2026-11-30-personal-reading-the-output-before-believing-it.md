---
title: "Reading the Output Before Believing It"
date: "2026-11-30"
draft: true
categories:
  - personal
tags:
  - craft
summary: "A claim about code is cheap until the code has run."
---

> A claim about code is cheap until the code has run.

### The idea

It is easy to write what a program should print. It takes one more step to run it and copy what it did print, and that step is where wrong assumptions show up.

```mermaid
flowchart TD
    A(["Situation"]) --> B["Notice the assumption"]
    B --> C{"Checked?"}
    C -- yes --> D["State it plainly"]
    C -- no --> E["Test it first"]
    E --> C
```

### One thing to try

Before stating a result, ask whether you observed it or expected it, and say which.
