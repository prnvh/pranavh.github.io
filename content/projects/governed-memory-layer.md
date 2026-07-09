---
title: "Governed Memory Layer"
summary: "Ledger-backed shared memory for agents, with a promotion pipeline that prevents uncertain private notes from directly corrupting canonical state."
order: 3
featured: true
links:
  - label: "technical writeup"
    url: "/governed-memory-layer.html"
  - label: "GitHub repo"
    url: "https://github.com/prnvh/governed_memory_layer"
---

Private notes promote through interpretation, resolution, validation, and projection before they can alter canonical shared state.

The important bit is the ambiguity boundary: unresolved lifecycle writes become pending memory events instead of guessed facts.

Proof: technical writeup, GitHub repo, and benchmark harness with trajectory families.
