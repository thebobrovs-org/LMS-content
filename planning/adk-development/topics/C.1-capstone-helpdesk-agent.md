# C.1 Capstone: ship the helpdesk agent

**Topic id:** `adk/capstone-helpdesk-agent` · **Level:** 400 · **Difficulty:** advanced · **Est:** 120 min (mostly build)
**Chapter:** Capstone · **Status:** plan-approved

## Why / What / How
- **Why:** Each chapter added one capability in a guided notebook. The capstone checks the learner can combine them without the guide rails and defend the choices.
- **What:** A brief for a new helpdesk feature (laptop replacement requests) that needs every chapter: a workflow with a triage agent, MCP and authenticated tools, state and memory, a human approval, an evalset that passes in CI, deployment with traces, and security controls.
- **How:** The learner builds from the chapter 7 notebook state, then writes a one-page design note mapping each choice to its lesson. The lesson gives the brief, a rubric and a reference solution behind a reveal.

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
- **Steps:** brief → build checklist (one `<Step>` per requirement) → design note template → reveal.
- **Lab:** notebook `adk-capstone.ipynb` with checks per requirement and a reference solution.

## Assessment
- **Quiz:** scenario items on choices made in the brief (one per chapter).
- **Rubric:** in the lesson, for self-assessment: each requirement met, evalset passing, trace shown, design note.

## Sources / notes
- All chapter sources. **Open question:** whether the LMS can show a self-check rubric beyond quiz items, or it stays prose.
