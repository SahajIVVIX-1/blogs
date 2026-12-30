---
title: "PyTorch 2.16 removes TorchScript and captures whole programs"
categories: ["ai"]
tags: ["pytorch", "release", "compiler", "distributed"]
summary: "PyTorch 2.16.0 removes the deprecated TorchScript frontend, widens torch.compile capture and adds encrypted distributed traffic."
sources: 
  - title: "PyTorch 2.16.0 Release"
    url: "https://github.com/pytorch/pytorch/releases/tag/v2.16.0"
    publisher: "GitHub · pytorch/pytorch"
    fetched_at: "2026-12-29T14:59:39.052Z"
highlights: ["TorchScript frontend removed", "Whole-program precompile", "Encrypted distributed traffic"]
draft: false
date: "2026-12-17"
---

## What happened

PyTorch released version 2.16.0. The largest practical change is that the deprecated TorchScript frontend APIs now raise errors.

## The technical details

From the release notes:

- torch.jit.script, trace, load, save and freeze are removed, and torch.load of TorchScript archives raises an error
- torch.compiler.precompile captures whole programs across graph breaks and multiple calls, so serving can run without compiling
- An opt-in C++ FakeTensor speeds that step about 22x per operator and cuts compile time by up to 30%
- Public functional collectives arrive with autograd support and per-collective NCCL configuration
- TCPStore rendezvous can use TLS, and NCCL TCP sockets can be encrypted
- More attention, LSTM, FFT and normalization work runs on native Metal kernels on Apple silicon

## What to check before you adopt it

- Search your code for torch.jit and for .pt files saved with torch.jit.save
- Plan the replacement for each use: torch.compile, torch.export or ExecuTorch
- Note that ordinary tensor and state_dict checkpoints still load

## How it fits together

The flowchart below maps this announcement's main points and what depends on them.

```mermaid
flowchart TD
    T(["PyTorch 2.16 removes TorchScript and captures whole programs"]):::title
    n1(["pytorch/pytorch: PyTorch 2.16 removes TorchScript and captures whole programs"])
    n2["PyTorch 2.16.0 removes the deprecated TorchScript frontend, widens torch.compile capture and adds encrypted…"]
    n8["torch.jit.script, trace, load, save and freeze are removed, and torch.load of TorchScript archives…"]
    n9{"Does upgrading need changes?"}
    n10["Teams that still ship TorchScript archives cannot upgrade without migrating."]
    n11(["Upgrade with the checklist above"])
    n12["Topics: pytorch · release · compiler · distributed"]
    subgraph G0["What changed"]
        n3["torch.compiler.precompile captures whole programs across graph breaks and multiple calls, so serving can run…"]
        n4["An opt-in C++ FakeTensor speeds that step about 22x per operator and cuts compile time by up to 30%"]
        n5["Public functional collectives arrive with autograd support and per-collective NCCL configuration"]
        n6["TCPStore rendezvous can use TLS, and NCCL TCP sockets can be encrypted"]
        n7["More attention, LSTM, FFT and normalization work runs on native Metal kernels on Apple silicon"]
    end
    T ~~~ n1
    n1 --> n2
    n2 --> n3
    n2 --> n4
    n2 --> n5
    n2 --> n6
    n2 --> n7
    n3 --> n9
    n4 --> n9
    n5 --> n9
    n6 --> n9
    n7 --> n9
    n9 -- "yes" --> n8
    n8 --> n10
    n9 -- "no" --> n10
    n10 --> n11
    n12 --> n2
    class n9 dec
    class n1,n11 term
    classDef title fill:transparent,stroke:transparent,font-weight:700;
    classDef term stroke-width:2px;
    classDef store stroke-dasharray:4 3;
    classDef dec stroke-width:2px;
```

## Why it matters

Teams that still ship TorchScript archives cannot upgrade without migrating. Everyone else gets faster compile paths and safer multi-node traffic.
