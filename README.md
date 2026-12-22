# Why Do Humans Dream?

**A one-page science communication website — "Why do humans dream?"**

Made by **Atharva Phadnis**.

---

## What is this?

A simple-English explanation of why the brain makes movies every night while you sleep:
the 90-minute sleep cycle and REM sleep (discovered in 1953), the true story of Mary Shelley's
1816 dream that became *Frankenstein*, the three main scientific theories — the **memory janitor**
(the brain replays and files the day), the **flight simulator** (threat rehearsal, Revonsuo 2000)
and the **story machine** (activation-synthesis, Hobson & McCarley 1977) — plus an interactive
night-shift lab that lets you run a whole night of sleep cycles, a clickable mind map and a 5-question quiz.

## How to run it

No installs, no build tools, nothing. Just:

1. Unzip the file.
2. Double-click **`index.html`** — it opens in any browser.

Everything works fully offline. The only exception is the embedded YouTube video in section 7,
which naturally needs internet.

## What's inside

```
why-do-humans-dream/
│
├── index.html      → the whole page: text, sections, structure (1 file, as required)
├── style.css       → all styling: light theme, layout, animations, responsive rules
│
├── js/             → exactly three javascript files, as required
│   ├── main.js     → mobile menu, scroll-reveal animations, floating stars, back-to-top
│   ├── mindmap.js  → builds the interactive mind map (click branches to fold/unfold)
│   └── lab.js      → the night-shift lab (run a night of sleep cycles) + the quiz
│
├── img/            → every asset, hand-made or real:
│   ├── brain.svg          → the sleepy-brain mascot (nav, favicon, cards)
│   ├── moon.svg           → the "you dream every night" card
│   ├── eye.svg            → an eye doing REM (eyeball darts under the lid)
│   ├── vanish.svg         → a dream cloud dissolving — why we forget
│   ├── frankenstein.svg   → the June 1816 waking dream
│   ├── dream-factory.svg  → yesterday's memories in, tonight's dream out
│   ├── night-graph.svg    → a hand-drawn hypnogram of one full night
│   │
│   ├── photo-sleep.jpg    → REAL photo: woman asleep (Pexels)
│   ├── photo-brain.jpg    → REAL photo: polysomnography chart (Am. Thoracic Society)
│   ├── photo-freud.jpg    → REAL photo: Sigmund Freud portrait (Psychology Today)
│   ├── photo-cat.jpg      → REAL photo: sleeping cat (Woman's World)
│   └── photo-journal.jpg  → REAL photo: writing in a notebook (Quartz)
│
└── README.md       → this file
```

**No AI-generated images and no audio are used anywhere.** The drawings are hand-written
animated SVGs; the photos are real photographs downloaded from the web and credited above.

Pure HTML + CSS + JavaScript. No frameworks, no libraries, no build step — everything is
written by hand so it can be read and understood line by line.

## Page sections

| # | Section | What it explains |
|---|---------|------------------|
| 1 | The big question | You dream every night, forget ~95%, and REM is the dream state |
| 2 | What is sleep? | The 90-min cycle N1→N2→N3→REM and the 1953 REM discovery |
| 3 | The dream that wrote a novel | Mary Shelley, June 1816, and the waking dream behind Frankenstein |
| 4 | Who writes the story? | Three suspects: memory janitor, flight simulator, story machine (+ Freud cameo) |
| 5 | One small rhythm | REM grows every cycle; run a whole night in the interactive night lab |
| 6 | Mind map | The whole idea as a clickable map |
| 7 | Video | "The Strange Science of Why We Dream" (Be Smart, YouTube) |
| 8 | Quiz | 5 questions to check you understood |

## Credits and sources

- **Author of the website:** Atharva Phadnis
- **REM discovery:** E. Aserinsky & N. Kleitman, *Science* **118**, 273–274 (1953)
- **Activation-synthesis:** J. A. Hobson & R. W. McCarley, *Am. J. Psychiatry* **134**, 1335–1348 (1977)
- **Threat simulation:** A. Revonsuo, *Behavioral and Brain Sciences* **23** (2000)
- **Rats replaying mazes:** K. Louie & M. A. Wilson, *Neuron* **29**, 145–156 (2001)
- **The Frankenstein story:** Mary Shelley's 1831 introduction to *Frankenstein*
- **Freud's starting point:** S. Freud, *The Interpretation of Dreams* (1900)
- **Video:** ["The Strange Science of Why We Dream"](https://www.youtube.com/watch?v=XK4yjmApcHo) — Be Smart (YouTube)

*Design note: the light, clean look (soft grey background, white cards, quiet borders) is inspired by pocketbase.io.*
