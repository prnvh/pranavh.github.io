---
title: "the basilisk is the race, not the model"
summary: "the race around AI, and why i think the answer lies in the architecture we build around it."
author: "Pranav Harikumar"
date: 2026-04-12
permalink: basilisk.html
image: "/assets/basilisk.png"
image_alt: "a glowing green basilisk facing a small figure against a dark geometric background."
---

AI risk is often framed as a story about a future machine becoming hostile. but the more immediate danger may be less cinematic: systems that are deployed faster than society can understand, govern, or absorb them. the modern version of Roko's Basilisk is a race of incentives where companies, states, workers, and users all feel forced to accelerate.

to those unfamiliar with Roko's Basilisk, it is a thought experiment from 2010 which suggests that a future superintelligence might punish those who knew of its possible existence but did not contribute to its creation.<sup><a href="#ref-1" aria-label="Reference 1">1</a></sup> the fear of the basilisk becomes a reason to help build the very thing you are afraid of.

for an AI lab, the basilisk is the possibility that another lab gets there first. refusing to build does not stop what you are afraid of; it leaves someone else to build it, and you to live with the consequences. so you contribute to the very development that worries you, because being left behind feels worse. companies adopting AI and people trying to keep up face their own version of this. you can disagree with where the race is taking us and still feel that you cannot afford to step out of it.

that is what makes this difficult. everyone can be worried about where we are heading while still having a reason to keep going. slowing down alone means trusting that the people you are competing with will do the same.

and AI is still nowhere near exhausting its actual utility and depth. while model strength itself might eventually hit a plateau, the age of optimization and architecture has barely begun. we have spent the last few years focused on what the model can do. there is still an enormous amount of work to be done on how to make that capability useful, reliable, and cheap enough to put into the real world.

a model answering a question and the same model working inside a company are very different propositions. the latter needs access to information, memory across tasks, tools, and some way to check its work.<sup><a href="#ref-2" aria-label="Reference 2">2</a></sup> give it permission to act on those tools and its mistakes have consequences beyond a bad answer. these are questions of architecture as much as model intelligence.

look at Gemma 4: Google is releasing open models with smaller variants designed to run locally on devices.<sup><a href="#ref-4" aria-label="Reference 4">4</a></sup> the significance is not just that a model scores better. it is that useful AI can fit into places where it previously could not. Stanford's 2025 AI Index reports a more than 280-fold fall in the inference cost of GPT-3.5-level performance between November 2022 and October 2024.<sup><a href="#ref-3" aria-label="Reference 3">3</a></sup> cost and deployment are moving too.

even if AI were to magically stop becoming "better" today, the world of application of artificial intelligence would not close. there would still be workflows to improve, costs to reduce, and architecture to build. hallucinations and unreliable execution are real limitations. i do not think we should treat today's limitations as a permanent ceiling, or assume that model development slowing down would mean the rest of this slows down with it.

let me be direct: **i believe the answer is better policy and governance while letting intelligence exist.** a model being able to understand something does not mean it should have permission to act on it. we should be building better harnesses and governance layers around that distinction, rather than making the model worse at reasoning in the hope that this makes it safer. preserve the intelligence. be much more deliberate about who gets to use it, what authority they give it, and who is responsible when it causes harm.

but that requires us to be clear about what we are trying to control. AI is not confined to one CEO, one company, or even one country. when the fear gets reduced to a few identifiable people, it becomes easy to mistake those people for the whole problem.

reading Sam Altman's account of the attack on his home made that distinction difficult to ignore.<sup><a href="#ref-5" aria-label="Reference 5">5</a></sup> there are serious questions to ask of Altman and the companies building these systems. attacking someone's home answers none of them. whatever one thinks of him, the competition between labs, the funding, and the pressure to deploy would still exist without him. that is the part of this i want to keep the focus on.

reductions in funding or law-imposed restrictions can shape where development happens, who has access to frontier-scale compute, and how models are deployed. but they cannot simply erase the underlying incentive to build. there is already a world of researchers and developers working with models outside the biggest labs. running an existing model locally is not the same as training a frontier model, but it does mean that controlling a few companies is not the same as controlling the whole field.

this is where i disagree with a pause treated as the answer in itself. a pause aimed at frontier labs does not automatically pause global competition or the work being built on models that are already available. if one country restricts itself while another keeps building, development can move rather than stop. that is a coordination problem a serious pause proposal has to solve.

a pause can buy time. the question is what we do with that time. if we use it to build enforceable deployment rules, better evaluations, sandboxing, and control systems, it can leave us in a better position. the goal should be to make capable intelligence something we can safely use, with clear obligations on the people deploying it. if we reach the end of a pause with the same incentives and the same weak infrastructure, we have delayed the problem without doing much to fix it.

the real path to safety, in my opinion, is policy backed by architecture that can actually enforce it. a model can reason about a financial decision without having access to move the money. it can write code without being allowed to run it on a company's production systems. keeping those permissions separate lets us retain the capability while controlling its consequences. actions with serious consequences should require approval. work should be checked, and there should be a way to stop a system when it fails. NIST's AI Risk Management Framework is one existing effort to make governance, measurement, and management part of the development and use of these systems.<sup><a href="#ref-6" aria-label="Reference 6">6</a></sup>

none of this gives us an impenetrable sandbox or a guarantee that nothing goes wrong. it gives us specific limits we can test and improve. and those limits need to hold when a company is under pressure to ship, not just when it is convenient to talk about safety.

this is not nihilism or a "we're all doomed" manifesto. i do not believe so. i think there is a great deal we can build here, and that the architecture around AI is still at a very early stage. but it needs to be treated as part of development itself, with the funding and authority to matter.

the basilisk is the race itself. making one model less capable does not take away the incentive to build a more capable one somewhere else. i would rather see that effort go into intelligence we can use, under rules that do not become optional the second a competitor pulls ahead. let the model reason. make the people deploying it answer for what they let it do.

<section class="article-references" aria-labelledby="references-heading">
<h2 id="references-heading">references</h2>
<ol>
<li id="ref-1"><a href="https://www.lesswrong.com/w/rokos-basilisk">LessWrong — Roko's Basilisk</a>. background on the 2010 thought experiment and objections to its argument.</li>
<li id="ref-2"><a href="https://www.anthropic.com/research/building-effective-agents">Anthropic — building effective agents</a> (2024). architectural distinctions between workflows and agents, including retrieval, tools, and memory.</li>
<li id="ref-3"><a href="https://hai.stanford.edu/ai-index/2025-ai-index-report">Stanford HAI — the 2025 AI Index Report</a>. see takeaway 7 for the decline in inference costs at a fixed performance level.</li>
<li id="ref-4"><a href="https://blog.google/innovation-and-ai/technology/developers-tools/gemma-4/">Google — Gemma 4: byte for byte, the most capable open models</a> (April 2, 2026). Google's description of the model family and its smaller on-device variants.</li>
<li id="ref-5"><a href="https://blog.samaltman.com/2279512">Sam Altman — personal account following the attack on his home</a>. cited for his account of the incident, rather than as independent verification of motives or causes.</li>
<li id="ref-6"><a href="https://www.nist.gov/itl/ai-risk-management-framework">NIST — AI Risk Management Framework</a>. a framework for managing AI risks throughout design, development, use, and evaluation.</li>
</ol>
</section>

