---
title: "PlanCompiler"
summary: "Turning LLM plans into validated, executable code."
category: "AI systems"
order: 2
featured: true
links:
  - label: "technical writeup"
    url: "/compiler.html"
  - label: "GitHub repo"
    url: "https://github.com/prnvh/plancompiler"
---

Free-form plans become brittle when they turn into executable code too early. PlanCompiler keeps the model inside a typed node registry, validates the resulting graph before execution, then assembles code deterministically from pre-verified templates.

The project explores how much reliability comes from constraining the model's output before code runs. The repository includes a node registry, static checks, code generation, and benchmark tasks. A longer technical writeup is linked below.
