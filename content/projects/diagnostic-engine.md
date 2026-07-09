---
title: "Diagnostic Engine"
summary: "Bounded knee symptom reasoning with registry-defined evidence, deterministic scoring, explicit fallback, and safety exits outside ranking."
order: 5
featured: true
links:
  - label: "technical writeup"
    url: "/diagnostic-engine.html"
  - label: "live demo"
    url: "https://diagnostic-engine-ten.vercel.app"
  - label: "GitHub repo"
    url: "https://github.com/prnvh/diagnostic-engine"
---

A narrow diagnostic assistant should use controlled evidence and hard safety exits, not broad medical improvisation.

Free text maps into controlled symptom evidence before ranking. The system then asks one focused question at a time and stops with a shortlist, fallback, or escalation.

Proof: technical writeup, GitHub repo, live demo, 53 symptom signals, and 28 prompts.
