# Claude Wrapped style guide

How a slide in `assets/template.html` is built, so new slides look like they were always there. Everything below is already in the template; this file only writes it down.

## The canvas

- One 9:16 stage. Every size is in `cqw` (percent of stage width) or `cqh` (height), never `px`, so the story scales from phone to desktop.
- Slide padding is `17cqw 8cqw 9cqw`. The top 17cqw belongs to the progress bars and the brand line.
- A film-grain overlay sits on top of every slide. Do not add drop shadows or gradients to compensate for it.

## Color

Ten flat themes, set with `theme:` on `add()`. Each has a background, a foreground, and one accent.

| Theme | Background | Text | Accent | Use for |
|---|---|---|---|---|
| cream | `#F3EEE3` | ink | burnt orange `#C2491F` | calm lists, charts |
| orange | `#E2653A` | `#FFF6EA` | ink | openers, big days |
| ink | `#161412` | cream | lime | reveals, money, terminal |
| violet | `#6C4BFF` | `#FFF8EE` | lime | games, receipts, ranks |
| pink | `#FF7AB8` | ink | ink | time, genres |
| lime | `#C8F43A` | ink | violet | calendars, shipping |
| sky | `#55C6F5` | ink | ink | words, prompting age |
| forest | `#0F3B2D` | mint `#A3F0C4` | sun | skills |
| sun | `#FFC53D` | ink | violet | the top model, breakdowns |
| night | `#1A1240` | cream | pink | teasers, the clock |

Rules:

- Never put two slides with the same theme next to each other. Optional slides can still bring two together, so a slide that may land next to its twin carries `alt:` (a second theme). The player swaps to it whenever the slide before has the same theme.
- Orange as text on cream is only about 2.9:1, so cream slides use the darker `#C2491F` for accent text. Orange on sky is worse, so sky's accent is ink.
- One highlight color per slide: the theme accent, used for the one number or word that matters.
- Tiles and bars use other palette colors at full strength, never tints you invent. Ink-on-color and color-on-ink are the two pairings.
- Muted text is the foreground at lower opacity (`.small`, `.foot`), not gray.
- On orange, labels and captions (`.kicker`, `.small`, `.foot`, `.trio small`, `.duo small`, and the top bar) are ink, because cream on orange is only about 3:1. That comes from `mute` in the palette, which sets `--mute` on the slide. Headlines stay cream.

## Type

Two families only: **Bricolage Grotesque** (display, narrowed with `wdth`) and **JetBrains Mono** (labels, numbers in tables, footnotes).

| Class | Size | Use |
|---|---|---|
| `.kicker` | 3.1cqw mono caps | the slide's section label. The first one on a slide is lifted into the top bar |
| `.h1` | 12cqw / 800 | the main statement |
| `.h2` | 8.6cqw / 800 | the setup line around a big number |
| `.big` | fitted / 800, narrow | the one number. The player sizes it to fill the column width; `data-fitmax` caps it (cqw, default 72) and `data-fitw` narrows the target. The inline `bigSize()` size is only the starting point |
| `.h3` | 6cqw / 700 | the payoff line at the bottom |
| `.body` | 4.5cqw / 500 | a sentence of explanation |
| `.small` | 3.1cqw mono | units and captions under numbers |
| `.foot` | 2.9cqw mono | footnotes for estimates |

No text goes below 2.7cqw (about 10px on a phone). Muted text stays at 0.7 opacity or more. `.big` tracks at -.035em: tighter and the commas in "1,210" touch the digits.

## Slide anatomy

Nearly every slide follows the same top-to-bottom beat:

1. `.kicker`: two to four words, sentence case ("The token count"). Write it first inside `.content`. The player removes it from the slide and shows it in the top bar in place of "Claude Wrapped", so the headline opens the slide. On the cover it stays, because there it is part of the sentence.
2. A statement (`.h1`) or a setup line (`.h2`) and a `.big` number.
3. A visual: tiles, bar rows, a chart, or a shape cluster.
4. `<div class="spacer"></div>` pushes the rest to the bottom.
5. A payoff line (`.h3` or `.body`), then a `.foot` if the number is an estimate.

Keep it to one idea per slide. If a slide needs two big numbers, it is two slides.

## Length and chapters

- The story is about 20 slides plus the cover and the card. Before adding one, merge it into the slide it belongs with: months live on the days slide, the token mix on the tokens slide, languages on genres, the receipts on the Prompter ID, the helper agents and connectors on the toolbox. The standalone `receipts` and `crew` slides only appear when the slide they'd merge into has no data.
- The progress bar shows six chapters, not one bar per slide: your year (first prompt to words), the model, how you worked (projects to genres), your rhythm (clock to prompting age), the numbers (tokens to then vs now), and you (personality to the outro). Each bar fills across its own slides. A new slide gets a chapter in `CHAP` inside the player; one left out joins the chapter of the slide before it.

## Composition archetypes

That beat is the default column, not the only layout. Pick one archetype per slide, and never put the same archetype on two slides in a row (the same rule as themes). A long run of column slides reads as a template.

| Archetype | What it looks like | Built with | Used on |
|---|---|---|---|
| Column | statement, visual, payoff, top-left | the anatomy above | most data slides |
| Type as image | one word, name or date fills the column width | `.big` with `data-fitmax` (and `data-fitmin` for names that can run long; they wrap instead of shrinking) | projects, biggest day, tokens, prompting age |
| Centred poster | everything on the centre line, vertically balanced | `.content.center`, `.duo` for a 2x2 of number + label | crew, teasers, top percent |
| Sandwich | setup line, the big number, the line that finishes the sentence | `.h2` / `.big` / `.h2` | hours, outro. Two slides at most: it's the easiest layout to reach for and the first to read as a template |
| Full-bleed data | the chart runs off the edges and becomes the floor or a colour field | `.bleed` (cancels the side padding), `.eras`, `.mix`, a tall `.stack` | model journey, tokens |
| Band | a tilted strip of repeating type scrolls across the slide | `marquee(text)` inside `.band` | skills |
| Type scale | a ranked list where each item's size tracks its value | `.tscale`, each name a `.big` with `data-fitmax` set from sqrt(value) | tools |
| Stacked rows | big numbers on rules, labels right-aligned | `.stats` + `.stat`, or `.trio` for three across | shipped, biggest day |
| Crowd | a grid of dots, one per person, with the few that match you lit up, yours ringed and tagged "you" | `.crowd` (`.dense` for 1,000) | top percent |

Cards (`.tiles`) are fine for the standalone receipts slide, where each tile carries a quip, but don't reach for them as the default container for numbers.

## Building blocks

- `.tiles` + `.tile`: a 2-column grid of colored cards (see the archetypes before using them). `b` holds the number, `span` the label, `em` an optional quip in mono.
- `.rank` + `.row`: numbered lists (projects, skills).
- `.rank` + `.barrow`: label, bar, value. Fill bars with `data-w="<percent>"`. They grow on enter.
- `data-count="<n>"`: any element counts up from 0 when the slide opens.
- `shapes([...])`: cut-paper decorations (`circle`, `ring`, `half`, `star`, `flower`, `squiggle`, `stripes`, `pill`, `grid`, and Claude's own marks: `caret`, `cursor` (it blinks), `diff` and `bracket`). Reach for Claude's marks first; most slides carry at least one. One to three per slide, placed at the edges, partly off-canvas. Keep them off text: `shapes()` pushes any shape below 9cqh so the top bar stays clear (`free: 1` opts out, for the cover only). Never logos or icons. They spin into place as the slide opens, then drift.
- `.slot`: a slot-machine line for teasers. The slide's `enter()` rolls names through it and lands on a question mark (see `model-tease`).
- `.decode`: four letter tiles that scramble and lock in one at a time (see `persona-tease`).

## Touch

- Anything tappable has a hit area of at least 44px on a 375px-wide phone. Focus shows as a two-tone ring (cream outline over an ink halo), so it reads on every slide colour and on white buttons. Small round buttons keep their visible size and grow the hit area with an invisible `::after` (see `.chrome button`). Neighbouring hit areas must not overlap.
- The first time someone starts the story, a hint along the bottom shows the three gestures (tap right, tap left, hold) for a few seconds, then never again.
- The quiz waits for a guess: taps, arrow keys and space don't skip it. Your pick gets the mark (a tick, or a cross and a shake); the other options dim. A wrong guess never reveals the right one, because the next slide does.

## Motion

- Slides change with a circular wipe: the next slide's colour floods in from the tap point (or the edge you're heading toward on keys), while the old slide sinks back underneath. Don't add per-slide transitions.
- Every element enters with a class and a delay: `class="a" style="--d:.2s"`.
  - `.a` rises in (the default), `.pop` springs in (tiles, reveals), `.slideL` slides in from the left (list rows), `.fade` fades.
  - On `.h1` and `.h2`, `.a` becomes a word-by-word reveal. Each word rises out of its own line, 55ms apart, starting at `--d`. Counters inside a headline stay whole.
  - On `.big`, `.a` or `.pop` becomes the slam: it lands out of a blur, oversized, then settles.
- Delays step from `.1s` (the first line) through about `2s` (payoff). Lists stagger by `.1` to `.2s` per item.
- The hold beat: about two seconds into a slide, once everything has landed, its hero numbers (`.slam`, `.trio b`, `.duo b`, `.stat b`, your dot in the crowd) pulse on every other beat of the song. With the music on, the first pulse is timed to the real beat. It freezes on pause and is off under reduced motion. Don't add other looping motion to make a slide feel alive.
- A slammed number that counts up (`data-count` on a `.big`) counts fast, and the impact lands when it reaches its final value.
- `cue: 'riser'` builds tension on a teaser slide. `cue: 'impact'` lands a big reveal. Use impact for at most one reveal in a row. The impact hit (sound, light burst and stage punch) fires when the slide's `.big` lands, about .3s after its `--d`, so keep the reveal number's delay short.
- `cue: 'sparkle'` resolves the music softly. It's only for the outro, the "That's a wrap" slide that closes the story before the share card.
- The song and the sound effects never share a voice. Effects (`riser`, `impact`, `sparkle`, `tap`) have their own sounds (a noise sweep, a sub drop with a chord stab, a high bell run, a tick), their own short reverb and their own output that skips the song's compressor. The song ducks under each one, and skips its own kick and crash in the moment an impact lands, so a reveal is one clean hit. Don't make an effect out of the song's drums.
- `energy: 0-4` sets how full the music is. Quiet openers and teasers sit at 1-2, the big reveals at 4.
- Reduced motion turns every animation into its end state, so never hide content behind a looping animation. Script-driven motion (count-ups, the typed first prompt, the slot, the decode) checks `REDUCED` and shows its end state too.
- Pause holds everything: the clock, the music, CSS animations on the slide (`animation-play-state`), and script timers that check `Player.paused`. The top bar swaps its label for a "Paused" pill.
- `dur` is how long the slide stays up, in ms. About 1 second per line of reading, between 7000 and 11000.

## Copy voice

- Second person, present tense where possible, short sentences. "You shipped." beats "Here are the things you shipped this year."
- Plain words. No jargon a non-developer wouldn't know ("cache reads" becomes "re-reading what it already knew").
- Celebrate, never scold. Low numbers get a kind line ("a solid start"), not a sad one.
- Use em dashes nowhere. Use a period or a comma.
- Round big numbers with `short()` (21.4B) and spell out small ones with `fmt()` (1,204).
- Anything estimated says so in a `.foot` line.

## Data rules

- A slide only appears when its data exists. Guard every `add()` with an `if`.
- Never show prompt text, project names or chat titles on the share card.

## The ending and the share card

- The story ends with two slides: the outro (orange, a centred poster with the year as the one big number), then the summary (ink) with the card. The orange outro also keeps the ink persona slide away from the ink summary.
- The card is drawn on a 1080x1920 canvas in four colours: orange, violet, ink and pink. The persona name is its hero. It's set condensed and as large as two lines allow inside the panel, with the four legend letters as chips underneath.
- Below the panel, top to bottom: one hero stat in the theme accent (time with Claude), three stats across between rules, then two favourites (top model or genre, and top skill, command or connector).
- Every value on the card is a count or a generic name. Long names end in an ellipsis and never wrap.
- Save is the one primary button, Share sits beside it as an outline, Replay is a text link. Until the card has rendered, Save and Share are disabled and read "Making your card…".
- A "How this was counted" link under the card opens a sheet that explains hours, value, top percent, prompting age and the personality in a sentence each, and repeats the privacy promise.
- Save and Share always say what happened in a toast above the buttons. If sharing fails, the card is saved instead and the toast says so. Cancelling the share sheet shows nothing.
- Add new fields to the `DEMO` object too, so `?demo=1` shows every slide.
