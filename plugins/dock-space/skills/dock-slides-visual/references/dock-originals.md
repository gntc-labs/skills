# Dock Originals

Load when the deck is presented in Dock and a signature moment (an act break, a reveal or the close) takes one of
Dock's own transitions. Everyday transitions and the grammar are in [`dock-slides-visual/motion`](motion.md).

### 3.7 Transitions: Dock Originals

The **Dock Originals** group in the Transitions gallery holds Dock's own transitions.
Most move the slide's objects one by one instead of the page. They
are high-end and loud, so they are signature moves (section 0), never the everyday grammar: at
most one per act, on an act break, a reveal or the close, and never on two slides in a row. Each
plays in Play, and the HTML and video exports play them as well (the video export turns `cascade`
and `flow` into a crossfade of the two papers). A .pptx carries a fallback that PowerPoint plays
instead (last column), so choose one when the deck is presented in Dock or exported to HTML or
video; when the deck is handed off as a .pptx, choose a native kind. The knobs are the kind, its
option, `SetTransitionDuration`, and for `cascade` and `colorWipe` one number each, written with
`SetTransitionParam {slide, kind, param, value}` (below the table). The length shapes the feel most
(`chop` reads as a blade at 900 ms and a flicker at 500, `dolly` at 2400 ms is a slow push). Each row
was recorded in Play on staging (2026-10-21):

| Kind          | What moves                                                                                                   | Suits                                                      | Option (`SetTransitionOption`)                        | Length                            | PowerPoint plays |
| ------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- | ----------------------------------------------------- | --------------------------------- | ---------------- |
| `cascade`     | objects fade out together in shape-tree order, the paper changes, the new ones fade in one at a time         | a quiet, ordered change; text slides                       | — (`stagger`, below)                                  | 700 ms + 80 ms an arriving object | fade             |
| `flow`        | objects slide off along the direction and the new ones slide in behind them, staggered; the paper stays      | slides with the same structure; a sequence                 | `l` `u` `r` `d`                                       | 750 ms                            | fade             |
| `colorWipe`   | bands in the two slides' paper colours and two tints sweep across, then the new slide wipes in               | a change of section between slides of different paper      | `l` `u` `r` `d`, corners `lu` `ru` `ld` `rd`; `bands` | ~0.8 s                            | wipe             |
| `chop`        | the new slide swings in about a corner like a blade                                                          | a hard, fast break                                         | `cw`/`ccw` then the corner, e.g. `cw-tl`              | 500 ms                            | wheel, one spoke |
| `table`       | the page lies back like a tabletop; objects slide off along it and the new ones slide on                     | a table or a list that is replaced                         | `l` `r`                                               | 1500 ms                           | fade             |
| `domino`      | the page leans in; objects tip over flat in a wave and the new ones stand up                                 | a row of cards or columns                                  | `lr` `rl`                                             | 1800 ms                           | fade             |
| `pairFlip`    | each object Morph would pair flips edge-on into its partner's place; the rest shrink and fade                | two slides that share objects                              | `y` `x`                                               | 1600 ms                           | fade             |
| `ring`        | the page curls onto a turning cylinder and the new page unrolls from its back                                | a turn to the other side of an argument                    | `l` `r`                                               | 1800 ms                           | fade             |
| `teardown`    | the page tilts back and peels into layers that fly off top first; the new layers stack up from the bottom    | showing what a slide is built from                         | `tight` `normal` `wide`                               | 1600 ms                           | fade             |
| `orbitLayers` | the layers stand apart and the camera walks half round them to the new page at the back                      | a reveal, a before/after                                   | `tight` `normal` `wide`                               | 2000 ms                           | fade             |
| `dolly`       | the camera pushes through the layers, which sweep past; the new page walks in from the depth                 | going deeper into a topic                                  | —                                                     | 1600 ms                           | fade             |
| `rack`        | the focus pulls from the front layer to the back as each fades; the new layers come into focus back to front | a shift of attention                                       | —                                                     | 1600 ms                           | fade             |
| `morphChart`  | a chart's bars and values tween from slide A's numbers to slide B's                                          | the same chart with new data                               | —                                                     | ~1.5 s                            | morph            |
| `magicMove`   | Keynote's Magic Move: paired objects travel to their new place on one curve; the rest fade (or not)          | a Keynote deck, or a slide that rearranges its own objects | `<curve>-fade` `<curve>-nofade`, e.g. `easeIn-fade`   | 2000 ms                           | morph            |

The two numbers, recorded in Play on staging (2026-10-21) on a slide of 13 objects:

- `cascade` `stagger` (1..5000 ms, default 80) is the wait between one arriving object and the next.
  The leaving objects go together in the first 400 ms and the paper changes over the next 300 ms,
  whatever the object count; once it has, the new slide's objects arrive one per stagger. The run is
  `700 ms + objects arriving × stagger`: at 40 a quick ripple, at 200 a slow roll call in which each
  object is read. Set `SetTransitionDuration` to at least that run, because a shorter duration
  shrinks every slot evenly to fit and the stagger stops mattering. This schedule dates from
  Dcard/Dock#34553, after the 2026-10-21 recording, so its row's length is the schedule's.
- `colorWipe` `bands` (1..4, default 4) is how many bands sweep across; the length stays ~0.8 s
  whatever the count. 1 is one clean sheet of the new paper, like a door; 2 is a two-tone stripe;
  3 and 4 lead with the new paper and trail pale tints of the old, the most layered. Fewer bands
  read quieter.

Both are refused on a slide carrying another kind, so set the kind first; re-applying the same kind
and `SetTransitionOption` keep the number.

What the content needs for each one to read as itself:

- `colorWipe` draws its bands in the two slides' paper colours. Between two slides of the same paper
  it is a flash of that colour; give the two slides different backgrounds (3.5).
- `pairFlip` pairs objects by Morph's rules (3.6): a `!!` name, then matching content. It is at its
  best on the same objects in a new order (four cards reversed flip into each other's places);
  slides with nothing in common get a soft crossfade.
- `teardown`, `orbitLayers`, `dolly` and `rack` are tuned for a stack of objects. On a slide of four
  or five, teardown's middle is ~0.5 s of bare paper on black, at `tight` 900 ms as well; keep these
  for slides with many objects.
- `morphChart` tweens a chart that keeps its size and place on both slides and only changes data.
- `magicMove` pairs objects by Keynote's rules and plays them on one curve (`easeInOut`, `easeIn`, `easeOut`,
  `linear`); with a `<curve>-nofade` option the unpaired objects vanish on the first frame and appear on the last instead of
  fading. A Keynote export keeps both.
- `table`, `domino`, `teardown` and `orbitLayers` turn the page in 3D, so black shows around it
  while they run.

What a signature moment can carry, from the kinetic Palantir deck replayed with Originals at its
act breaks (staging, 2026-10-21):

- `flow` `l` opening an act lifted it: the giant words of the new act ride in from the right, in
  the deck's own direction for progress.
- `rack` opening the next act, after a slide pushed into one giant letter, moved the focus from that
  letter back to the raw sources behind it: quiet and right. `dolly` in the same place repeated the
  push the slide before had just made, and was too much.
- `orbitLayers` on the closing slide, whose own build is the signature, turned the page for two
  seconds and held that build back by ~0.8 s; the two competed. A slide whose build is its moment
  enters by fade, and the Original goes on a slide with no build.
