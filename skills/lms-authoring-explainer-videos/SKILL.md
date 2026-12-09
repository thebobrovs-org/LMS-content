---
name: lms-authoring-explainer-videos
description: Make or remake a lesson's narrated video explainer (the topic frontmatter `explainer`). Use for any explainer video work - scripting, slides, narration, rendering, captions - and before changing an existing one. Covers the required scene template, the slide rules, the build script, and the gate checks every video must pass.
---

# Authoring a lesson's video explainer

An explainer is a short narrated slide video at the top of a lesson: a synthetic
voice (Kokoro, voice `af_heart`) over animated slides, with captions that the app
also shows as the lesson's transcript. It previews the lesson. It never replaces
the lesson's steps, simulation or quiz, and it ends by sending the learner to them.

Everything about a video lives in its **source folder**, `explainers/<media name>/`,
and is rebuilt from there. `<media name>` is `<path prefix>-<topic slug>-explainer`
(for example `adk-function-tools-explainer`).

| File | What | Who writes it |
|---|---|---|
| `script.json` | The narration, one scene per slide, each with a role | You |
| `scenes.html` | The slides: one `<section class="scene" id="sN">` per scene | You |
| `build.json` | What the build measured: file hashes, duration, loudness, text sizes, contrast | `build.mjs`, never by hand |
| `media/<name>.mp4`, `.vtt`, `.jpg` | The video, its captions and its poster | `build.mjs`, never by hand |

The content gate (`pipeline/explainers.mjs`, run by `npm run gate`) refuses a
video whose files don't match its `build.json`, whose measurements miss the bar,
or that breaks a rule below. Fix the source and rebuild; never edit the outputs.

## The template (the gate checks it)

Scenes run in this order, with these roles in `script.json`:

| Role | How many | What it does |
|---|---|---|
| `open` | 1 | A **spoken** cold open in the first 5 seconds: the lesson title, then who it's for and what they'll be able to do. Never a silent title card. |
| `objectives` | 1 | The problem the lesson solves, then what the learner can do by the end. `"objectives": [...]` lists **every** objective id in the lesson's frontmatter. |
| `concept` | 3 to 5 concepts | One idea each, 30 to 45 seconds. `"concept": n` numbers them; a concept may take two scenes (same number). More than 5 concepts means the video is too dense: cut, or leave the detail to the lesson. |
| `pitfall` | at least 1 | **What goes wrong**: the first failure a learner hits, with the real error text on screen, and the fix. |
| `recap` | 1 | Three lines, tied to the objectives. A cost the video showed comes with how to manage it ("keep bodies short, split a skill that grows"), never stated alone. |
| `practice` | 1, last | Sends the learner to practise: `"practice": { "notebook": true, "sims": ["<sim id>"], "quiz": true }`, only what the lesson really has. Ends with a pointer to what comes next (below). |

Each scene is `{ "id": "s<index>", "role": ..., "beats": ["sentence", ...] }`. A
beat is one or two sentences, and the slide's reveals are timed to beats.

## Writing the narration

- **Write beats as the captions should read**: `ADK`, `lookup_ticket`, `.env`,
  `JSON`. The voice's pronunciation comes from `scripts/pronunciations.json` and
  automatic rules (`snake_case` reads as words, `CamelCase` splits, 2 to 5 capitals
  are spelled out). When a word sounds wrong, add it to `pronunciations.json` (for
  everyone) or to the script's own `"say": { "Display": "spoken" }`. Check
  `spoken.txt` in the build folder for what the voice actually read.
- Don't put symbols the voice can't read into beats (`{user_name}`, `->`): say "a
  name in curly braces" and show the symbol on the slide.
- Match the lesson. Same names, values and example (the running helpdesk), the
  same order where possible. Every claim in the video must be in the lesson or its
  sources; if the video needs a fact the lesson lacks, fix the lesson first.
- **Say what the slide shows.** When a slide offers two options ("a sub-agent or
  an `AgentTool`"), the narration names both and says when to pick which. A viewer
  who only listens, or only reads, must get the same answer.
- **State rules as the advice, not as a default that may change.** "Use
  lowercase-with-hyphens" stays true; "underscores fail" is only true until
  someone turns on a setting. Say what fails only when it fails in every
  configuration the lesson covers.
- Ask for one prediction before a reveal ("Which category do you expect?"), as the
  lessons do.
- About 145 words a minute; aim for 4 to 5 minutes.

## Slide rules (the gate checks the bold ones)

- Build from the classes in `scripts/template.html`: `.card`, `.chip`, `.code`,
  `.term`, `.q` (numbered rows: `<b>`, `.t`, `.d`), `.grid2/3/4`, `.row`, `.warn`,
  `.bad`, `.check`, `.cta`, `.next`, `.hl` (highlight the line being spoken), and the
  palette variables (`--teal` concept, `--gold` caution or optional, `--red` failure).
- **Every code or terminal block says `data-code="runnable"` or
  `data-code="excerpt"`.** Runnable code is copied from the lesson's code blocks
  line for line, so a learner can paste it; the gate checks each line. An excerpt
  is labelled on screen and may elide (`…`).
- **No model id that will age** (`claude-sonnet-4-6`, `gemini-2.5-flash`,
  `gpt-5`): show an environment variable or "a current model", and keep the id in
  the lesson, which can be updated. Aliases such as `gemini-flash-latest` are fine.
- **The pointer to what comes next names it exactly**: in the practice scene, an
  element with `data-next-topic="<next topic id>"` holding that topic's title, or,
  for a chapter's last lesson, `data-next-chapter="<path id>:<level>"` holding the
  next level's title from the path file.
- **Text is at least 24 px and at least 4.5:1 against its background; nothing
  overflows its box or the frame, and the bottom 140 px stay clear for captions.**
  The build measures all of it at the end of every beat.
- Scenes centre vertically, and the template **scales each slide up to fill the
  frame** (up to 1.4x, backing off while a code line or table would no longer fit
  its box). Author at 24 to 28 px; the build prints each slide's scale (`fit: s2
  ×1.3`) and flags **sparse slides** that fill under 60% of the frame even scaled
  up: add the visual the narration describes, or merge the scene.
- The line that carries the slide's point (a skill's trigger description, the
  error message) stays on one line: give its box the full width rather than
  wrapping it into a narrow column.
- Use official product names, plus the legacy name once where tutorials still use
  it, and the setting that selects it (`GOOGLE_GENAI_USE_ENTERPRISE=1`).

Reveals: `data-in`, `data-out`, `data-dim`, `data-pop`, `data-grow` take a time:
`s3` (the scene's start), `s3.b1` (its second beat), plus or minus seconds
(`s3.b1+2.5`). A dimmed element is skipped by the contrast check.

## Build

Once per machine: `pip install kokoro-onnx soundfile`, the two model files from
the kokoro-onnx GitHub releases (`kokoro-v1.0.onnx`, `voices-v1.0.bin`) in
`$KOKORO_DIR` (default `/tmp/kokoro`), ffmpeg, and `npx playwright install chromium`.

```bash
node skills/lms-authoring-explainer-videos/scripts/build.mjs <media name> preview
node skills/lms-authoring-explainer-videos/scripts/build.mjs <media name> full
```

`preview` narrates, runs the layout check and writes a contact sheet of every
scene's last frame (`sheet.png` in the build folder, `$TMPDIR/explainer-build/<name>`
or `$EXPLAINER_BUILD_DIR/<name>`). **Look at the sheet** before rendering: the
checks catch sizes and overflow, not a slide that says the wrong thing. `full`
renders, masters the audio to -16 LUFS with a -1.5 dBTP ceiling, writes the
captions from the script (cues of at most 90 characters), embeds them in the mp4
as an English subtitle track with the synthetic-voice disclosure in its metadata
(**the gate checks both**; `scripts/embed-captions.mjs <name>` re-embeds a
published video without re-rendering), takes the poster from
the end of the cold open, publishes to `media/`, writes `build.json` and prints
the frontmatter block:

```yaml
explainer:
  src: /media/<name>.mp4
  captions: /media/<name>.vtt
  poster: /media/<name>.jpg
  duration: "m:ss"
```

Put it in the lesson before `flashcards:`, then run `npm run gate`.

## Publishing on YouTube

The PO uploads the published files (the mp4, the `.srt` made from the `.vtt`, the
poster as the thumbnail; see the upload guide that came with the package). Then add
`youtubeId: <the 11-character id>` to the lesson's `explainer` block: the app plays
the YouTube video (privacy-enhanced, loaded only on play) and keeps the transcript
and the synthetic-voice note from the captions. Keep `src` and the rest: the gate
still checks the files, and they are the source for the next re-upload.

## When the lesson changes

The build records a hash of the lesson's code blocks. When the code changes, the
gate warns: check the slides against the new code and rebuild. A change to a
runnable slide line fails the gate outright.

## Review before the PR

Use `reference/review-checklist.md`: accuracy (every claim against the lesson and
its sources), alignment, pedagogy, production and accessibility. The PR shows the
contact sheet and lists what the video covers and leaves to the lesson. The PO
reviews it on staging before it goes further.
