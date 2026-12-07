# C.1 Capstone: ship the helpdesk agent

**Topic id:** `adk/capstone-helpdesk-agent` · **Level:** 400 · **Difficulty:** advanced · **Est:** 300 min (about 180 offline build, then a required cloud release in a project with billing; changed 2026-12-07 after the FDE-readiness review)
**Chapter:** Capstone · **Status:** published (2026-12-07)

## Why / What / How
- **Why:** Each chapter added one capability in a guided notebook. The capstone checks the learner can combine them without the guide rails and defend the choices.
- **What:** A brief for a new helpdesk feature (laptop replacement requests) that needs every chapter: a workflow with a triage agent, MCP and authenticated tools, state and memory, a human approval, an evalset that passes in CI, deployment with traces, and security controls.
- **How:** The learner builds from the chapter 8 notebook state, then writes a one-page design note mapping each choice to its lesson. The lesson gives the brief, a rubric and a reference solution behind a reveal.

## Learning objectives
- `ship-end-to-end`: Build, evaluate and deploy an ADK agent that meets a written brief.
- `defend-choices`: Justify each design choice (workflow vs agent, scopes, controls, criteria) in a design note.

## Must-learn
1. The order that works: map the process, build the deterministic spine, add agents where judgement is needed, test, evaluate, then deploy.
2. Every choice has a lesson behind it; the design note proves the learner knows which.

## Key terms (glossary)
- none new.

## Builds on / sets up
- **Builds on:** all chapters.
- **Sets up:** Architect `agentic-ai/capstone-agent-design-review` for learners heading to the exam.

## Visualization plan
- **Simulation?** No.
- **Figures:** reference architecture of the finished helpdesk (SVG), shown after the reveal.
- **Steps:** brief → build checklist (one `<Step>` per requirement: the requirement, the lesson, the new APIs and the check in view; the decision and a code sketch behind a per-step Hint) → design note template → reveal.
- **Lab:** notebook `adk-08-capstone.ipynb` (named like the chapter notebooks) with checks per requirement and a reference solution.

## Assessment
- **Quiz:** scenario items on choices made in the brief (one per chapter).
- **Rubric:** in the lesson, for self-assessment: each requirement met, evalset passing, trace shown, design note.

## Sources / notes
- All chapter sources. **Open question:** whether the LMS can show a self-check rubric beyond quiz items, or it stays prose. Resolved for now: the rubric is a prose table, the reference solution and design note sit behind `<details>`, and the notebook's per-requirement checks are the self-check.

## Drift from the plan (2026-12-07)
- The brief is written as eight numbered requirements (R1 to R8), each with one or more chapters behind it, instead of one requirement per chapter; the build checklist has one `<Step>` per requirement plus "map the process" (folded into the order section) and the design note.
- Authenticated tools: the device inventory API with an API key (chapter 3.4), read from Secret Manager in production. The OAuth calendar booking is a stretch goal, because its consent flow needs a test OAuth provider and would double the notebook without testing a new integration point.
- Quiz: seven frontmatter items plus one inline, scenario items on the reference's choices rather than strictly one per chapter.
- Two knowledge records added from what building the reference showed: `claim/adk-workflow-tool-nodes-and-eval`, `claim/adk-preload-memory-query`.
