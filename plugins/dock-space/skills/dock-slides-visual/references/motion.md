# Motion: Morph, transitions, entrances and builds

Load when the deck has any motion: a Morph pair, a slide transition, an entrance or a build, a chart that
builds; and again when you accept it. The motion score stays in section 0 of `dock-slides-visual`; this page
holds its rules, the verbs and what staging read back.

### The motion score (section 0)

- **A motion score**, its parts:
  - _Grammar_: one transition plus Morph, and one entrance verb: the style pack's (section 4), or
    floatIn about 500 ms with smoothEnd (3.8). The everyday transition stays quiet: fade, cut or
    Morph. Wipe from left draws a line, rule or strip; on text it shows the glyphs cut in half
    mid-way, so keep it there for a deliberate reveal. A direction means the same thing on every slide (left to right is progress).
    Durations and staggers are tokens the whole deck reuses: entrance 500 ms, stagger 60–100 ms,
    Morph 800–1000 ms, or the pack's own.
  - _Signature move_: the style pack's signature move is the one place the grammar bends (a
    different verb, a longer Morph, a slide that builds by itself), and it plays only at a
    signature moment. In a deck presented in Dock, a Dock Original (3.7) is a signature move: spend
    one on an act break, a reveal or the close.
  - _Budget_: one signature moment per act, about three in a deck; builds on a third of the slides
    or fewer; every other slide changes by cut, fade or Morph alone.
  - _Cue_: each build names the speaker line that reveals it and plays on that click; a slide's
    motion starts by itself only at a signature moment. Write each cue into the speaker notes.
  - _Continuity_: a motif persists through Morph `!!` pairs (3.6), so the same object travels from
    slide to slide where a new one would otherwise enter.
  - _Stillness_: a live material layer (3.11) belongs to a cover or section slide with no build of
    its own; behind a build, its Fallback is enough.

### 3.6 Morph

1. On the destination slide: `SetSlideTransition {type:"morph"}`, then `SetTransitionDuration {durMs:700..1000}`,
   then `SetMorphOption {option:"byObject"}`, in that order.
2. `SetShapeName {name:"!!card"}` on one object on each slide, same type (shape↔shape, picture↔picture),
   unique per slide, exact case. In Dock Play, two groups with the same `!!` name pair as units.
3. Check with `dock_slides_verify {checks:[{kind:"morph", slides:[1,2], name:"!!card"}]}`: it holds
   only if they pair AND slide B plays Morph.
4. Morph a line or band only between slides where it keeps its orientation. Morph interpolates
   width and height together, so a rule that turns from horizontal to vertical passes through a
   fat block halfway.
5. Without a `!!` name, Play also pairs objects by itself: text boxes with the same words, and
   same-kind shapes. To keep one object out of the Morph (that rule, a word that should leave),
   give it a `!!` name the other slide does not carry. A `!!` object pairs only with the same `!!`
   name, so it fades out and its counterpart fades in; the filmstrip shows the change.
6. Keep a `!!` pair's words the same on both slides; then the text resizes with the box. When the
   words change, Morph cross-fades the old and new text, each at its own size, while the box
   tweens: large words spill out of a shrinking box over the next slide's objects (a Collage cover
   title morphing into the agenda's strip). Put such words in a text box of their own, with a
   different `!!` name on each slide so they fade, and Morph only the shape behind them.
7. Between slides of different backgrounds, byObject cross-fades the paper; byWord and byChar keep
   the leaving slide's paper until the last frame, then jump. **Today (#31227):** the filmstrip's
   fidelity line `the slide background jumps on the last frame` appears under byObject too, where
   its cells show the cross-fade; judge byObject by the cells.
8. Morph's pacing is `SetTransitionOption {kind:"morph", option}`: `default` (PowerPoint's own clock),
   `easeInOut`, `easeIn`, `easeOut` or `linear`. Dock plays the curve; PowerPoint plays its own Morph.

### 3.7 Transitions

`SetSlideTransition {type}` first, then `SetTransitionDuration {durMs}` and
`SetTransitionOption {kind, option}`.
Watch what you set on `dock_slides_render {slides:[…], motion:{}}` (CLI:
`dock slides render <deck> --slides 2,3 --args '{"motion":{}}'`): the transition and builds come back as
timed frames (section 6).
The option names where content MOVES: push `"l"` is From Right. Native kinds played as built in
the 2026-10 style decks: fade (`smooth`, `thruBlk`), cut, push, split `horzOut`, morph, peelOff,
randomBar, shred, flash, checker, blinds, dissolve, wipe. In Dock pageCurlSingle plays like push
and pageCurlDouble draws thin bands, so pick them for a deck handed off as a .pptx, where
PowerPoint curls the page.

Dock's own transitions, the Dock Originals, are on `dock-slides-visual/dock-originals`.

### 3.8 Entrances and builds

- `AddAnimation {slide, shape, preset, trigger, durMs?, delayMs?}` appends to the slide's sequence;
  `shape` is the numeric id. A new `wipe` comes from the bottom, as in PowerPoint; on a line or bar
  wider than tall, follow it with `SetAnimationDirection 8` (below). The default build is the
  motion score's (section 0): `floatIn`, `durMs:500`, then smoothEnd (below), which reads back in
  the effect's `options` as `decel: "60000"`, a string.
- `trigger:"onClick"` puts the effect on the presenter's click: use it for every build the motion
  score cues to a line. A slide's first effect with `afterPrev` or `withPrev` starts with the slide,
  no click; keep that for a signature moment. Build a row of separate objects as one leader plus
  `withPrev` members, staggered 60–100 ms with `delayMs`.
- A **backed block** (a card, panel or strip and the title, body, icon or number on it) is one
  group, named by its role and its own heading in the deck's language (`Card: EntryDesk` in an
  English deck, `卡片：EntryDesk` in a Chinese one), never a number or a counter:
  `group([rim, face, text], "卡片：EntryDesk")` in the script that draws it, or, for shapes
  already on the slide, every block of the slide in one `dock_slides_arrange`:
  `{slide, actions:[{do:"group", shapes:[4,5,6], name:"卡片：EntryDesk"}, {do:"group", shapes:[7,8,9], name:"卡片：Holon"}]}`.
  It enters as ONE effect: read the group's `{#n}` from `dock_slides_get`, then one `AddAnimation`
  on that id. Morph never pairs an object inside a group with one outside it. To move one child,
  ungroup first: arrange refuses an object inside a group.
  `GroupShapes` and `MoveShape` are not `dock_slides_apply` verbs:
  `dock_slides_arrange` groups, ungroups (`{do:"ungroup", group}`), restacks
  (`{do:"order", shape, where:"front"|"back"|"forward"|"backward"}`) and moves a group whole
  (`{do:"move", shape, x, y}`). Group actions come last in their call and an ungroup goes alone.
- `durMs` is the whole effect's length on every preset but `appear`, `disappear`, `randomEffects`
  and `randomEffectsOut`, which play in 1 ms. For those: add without `durMs`, read the `ref` from
  `dock_slides_get {animations:true}`, then `SetAnimationDuration {slide, effect:"an26", durMs}`.
  On a preset with several behaviours (`pulse`, `teeter`, `bounce`), the read-back `durMs` is the
  main behaviour's, shorter than the effect.
- A motion path is `AddAnimation {slide, shape, preset:"_", trigger, path:"M 0 0 L 0.25 0 E"}`: with
  `path` the preset is not read, and the coordinates are fractions of the slide from the shape's
  centre. Add it bare, then time it the same way: `SetAnimationDuration` / `SetAnimationDelay` on
  its `ref`.
- Set a wipe's direction: `SetAnimationDirection {effect, direction}` with 8 = from left,
  2 = from right, 1 = from top, 4 = from bottom; read back the filter (`wipe(left)`). A new wipe
  reads subtype 4 (from bottom) whatever its shape, so on a line wider than tall add
  `SetAnimationDirection 8` (a tall one: 1) or lint warns `anim-direction-mismatch`. Effects play in
  the order you add them: add a timeline's axis before its points, or fix it with `MoveAnimation
{effect:"an<axis>", to:"an<first point>:before"}` (lint: `anim-order-axis-after-points`).
  `growAndTurn` ends a tilted object at its own angle.
- Easing: `SetAnimationOption {option:"smoothEnd", value:"60000"}` on floatIn moves a multi-shape
  card as one. Set direction, then duration, then smoothEnd.
- An Effect Options verb that answers `animation_unreadable` wrote nothing. Send that op again on
  its own a few seconds later, with no other write to the deck in between; a resumable re-send under
  the same key counts, a fresh key re-commits the earlier ops and starts the wait over.
- A typewriter: `fade` with `SetAnimationOption {option:"animateText", value:"letter:10000"}` plays
  letter by letter, or `wipe` from left at 250–450 ms. **Today (#24908):** `appear` By Letter draws
  the whole line at once.
- `SetAnimationTrigger` regroups the click sequence (a leader turned `withPrev` makes the next
  effect a click). Change one effect per call and re-read the refs.
- Redo a slide's motion: `ClearAnimations {slide}`, then add again.

### Effect refs in a script

In a script, an `effect` field takes the index of an `AddAnimation` too and names the effect it added, so a wipe and its direction are one script:
`{"method":"SetAnimationDirection","slide":"sl3","effect":"@1","direction":8}`. Its ref comes back
in `minted`. A re-send under the same key replays the `AddAnimation` without reading its ref back, so
pass the last answer's `minted` unchanged as the re-send's `minted` (a run the 30 s cap stopped goes on
that way). It is refused once anything else has written the deck since; then, and without that answer,
send the ops still unwritten as a new script under a fresh key with the ref in place
of its `"@<index>"`, as a stopped run's `fix` says; another edit landing on that slide meanwhile stops
the run there too. Outside a script, and in an anchor (`"an5:before"`), an effect is its `ref` from
`dock_slides_get {animations:true}` after the `AddAnimation` commits.

### Verify motion

5. `dock_slides_export {format:"pptx"}` and check each slide part for `<p:transition>`, `<p:timing>`,
   `p159:morph` and the `!!` names.
6. Motion is accepted from the filmstrip: `dock_slides_render {slides:[…], motion:{}}` answers one
   sheet per slide, its transition and builds as frames, each cell labelled with its time from the
   slide's entry, its click and the effects running, and the answer states the slide's transition
   (kind, Morph option, direction, duration) and build list. Check each slide against the motion
   score: the transition's direction and option, every build on the click the score gives it, no
   object visible before its own entrance, a wipe opening from the side it should, a By Letter build
   arriving letter by letter, no fat block mid-Morph (3.6). Small text a Morph moves word by word
   reads better zoomed: `motion:{region:[x,y,w,h]}` in slide fractions. An event the sheet had no
   room for is listed under `omitted` with the `from_ms`/`to_ms` that samples it; ask for it
   with `motion:{from_ms, to_ms}` (its `event` is a label, not an argument).
   The sheet is the video export's rendering under the stated timing, so it does not cover what the
   export does not play: name in the handover every slide with a `fidelity` line or a
   `drawnWithout` cell, and those are the slides a person watches in Play.
   Where motion mode answers `motion_unavailable`, motion is accepted by readback: step 1's
   `animations` read matches the motion score item by item, step 4 holds for every Morph pair, and
   the handover names the slides a person should watch in Play. With a shell and Chrome, record
   Play instead: open the deck's Play view in headless Chrome launched with
   `--window-size=1280,720`, record through CDP `Page.startScreencast` (about 35–40 fps), advance
   through every click with a 1–2 s dwell, and allow 0.3–0.5 s from key to first motion; Play goes
   fullscreen and resets the viewport, so Playwright's `recordVideo` captures only the top-left
   800×600. Play runs HTML blocks live, while the filmstrip shows their Fallback (section 5).
