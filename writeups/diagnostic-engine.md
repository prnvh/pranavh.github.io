---
title: "Diagnostic Engine"
summary: "A bounded knee symptom reasoning system."
date: 2026-02-10
permalink: diagnostic-engine.html
links:
  - label: "live demo"
    url: "https://diagnostic-engine-ten.vercel.app"
  - label: "GitHub repo"
    url: "https://github.com/prnvh/diagnostic-engine"
---

The engine converts a knee complaint into controlled evidence, asks one focused follow-up question at a time, and stops with a shortlist, fallback, or safety escalation.

I built it to test how far a narrow medical reasoning loop can go when the important parts are registry-defined instead of hidden inside one large prompt.

1. 53 symptom signals and 28 follow-up prompts.
2. Registry-defined symptoms, question mappings, disease definitions, contradiction logic, and safety exits.
3. Persistent sessions and append-only reasoning ledger.
