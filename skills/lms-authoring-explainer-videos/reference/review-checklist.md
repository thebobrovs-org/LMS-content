# Explainer review checklist

Run it on the contact sheet and the rendered video before opening the PR. The gate
covers the items marked (gate); the rest need a person or an agent watching.

## Accuracy
- [ ] Every behaviour the video states is in the lesson or its sources, for the ADK (or library) version on the title slide.
- [ ] Error text on screen is the real, whole message, or visibly elided.
- [ ] No model id that will age (gate). Product and backend names are the official ones, with the legacy name once.
- [ ] Example values can't mislead when copied (an output cap too small for a thinking model, a placeholder key that looks real).

## Alignment with the lesson
- [ ] Same names, values and running example as the lesson; same order where possible.
- [ ] Runnable slide code is the lesson's code, line for line (gate); anything else is marked excerpt (gate).
- [ ] Imports and defined names a viewer needs to follow the code are on screen, or the block is an excerpt.
- [ ] Narration and slide say the same thing: every option on a slide is spoken, with when to pick it.
- [ ] Rules are stated as advice that stays true ("use lowercase-with-hyphens"), not as a default a setting can change ("underscores fail").
- [ ] Optional steps say so, with what they need (a key, a local server).
- [ ] The pointer to what comes next names it exactly (gate).

## Pedagogy
- [ ] Spoken cold open with the outcome in the first 5 seconds (template).
- [ ] Objectives stated, all of the lesson's (gate), and the recap ties back to them.
- [ ] Every cost or trade-off shown comes with how to manage it, in the scene or the recap.
- [ ] 3 to 5 concepts (gate), about 30 to 45 seconds each; no slide crams two ideas.
- [ ] One prediction pause before a reveal.
- [ ] A "what goes wrong" beat with the real error and the fix (gate: a pitfall scene).
- [ ] Practice: notebook part, simulation, quiz, only what the lesson has (gate).

## Production
- [ ] Text at least 24 px, contrast at least 4.5:1, nothing in the bottom 140 px (gate, measured by the build).
- [ ] No sparse slides (the build flags any under 60% of the frame after scaling); the slide's key line isn't wrapped into a narrow box.
- [ ] The line being spoken is highlighted on long code.
- [ ] Reveals follow the narration; no slide sits on a long silence.
- [ ] Loudness -16 LUFS, true peak at most -1.5 dBTP (gate).

## Accessibility
- [ ] Captions are the script word for word, cues of at most 90 characters (gate); the app shows them as the transcript.
- [ ] Poster present (gate). The mp4 carries the captions as a subtitle track and says the voice is synthetic in its metadata (gate); the lesson page shows the transcript and the same note (the app does).
- [ ] No flashing; animations are fades and slides.
