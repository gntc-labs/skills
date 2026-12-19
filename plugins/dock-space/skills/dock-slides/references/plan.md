# Plan a deck

Load before the first tool call when no plan is agreed yet.

**Genre and reading mode.** Decide both, and say them in one line of your reply.

- Genre: **argument** (persuade toward a decision), **report** (findings and numbers),
  **roster or catalog** (people, products, a portfolio, a media kit: the items ARE the content),
  **pitch** (a story told to win a yes), or **visual explainer** (a deck whose look is the point: big
  display type, layered material, motion).
- Reading mode: **self-read** (sent as a file, read alone, so a slide may carry full sentences and
  detail) or **presented** (spoken over, so a slide carries one idea and little text).

Genre decides how you write and what you build (a roster is one repeated pattern, not
an argument). Unsure which? Pick the one the user's words and any source document point to.

**Art direction.** Before composing, write it down and keep every slide to it, as concrete as a
[`dock-slides-visual/style-packs`](../../dock-slides-visual/references/style-packs.md) pack: a concept in one line, the palette in hex (from the source brand
when there is one, else the template's), the type scale (title, body, caption sizes) with at most
two font families, the grid (margins and columns), one material family, how a picture is treated
(fit without stretching, a face is never cropped), a motion grammar and one signature move. A named
style takes its pack; with none, write your own to the same detail, because a spec that names only
colours leaves every slide to the layout. Lock it into the deck's theme
once, rather than recolouring slide by slide: `SetThemeColorScheme` for the colours and
`SetMasterThemeFonts` for the fonts, both emitted from `dock_slides_script`.
Every slide then inherits it. A 精緻 / Polished deck whose instructions
name [`dock-slides-visual/bespoke`](../../dock-slides-visual/references/bespoke.md) takes its art direction from that page instead.

## Show the plan

Show the plan in your reply before you create anything:

- one line: by the end, `<audience>` should `<do what>` because `<core argument>` (an argument or pitch deck;
  a roster says instead who and what it presents);
- a narrative arc (e.g. context → stakes → evidence → implications → action);
- how each slide is built, its `composition` in the plan block: what reads first, at what scale,
  where ("one 300 pt word cropped off the right edge, the claim small under it"). Only then pick
  the layout that carries it. Every deck but a roster or catalog is planned as a storyboard:
  `dock-slides-visual` section 0;
- the chapters of 6 or more slides in two or more parts, each named as the agenda words it, with
  its first slide (slide 1: 開場). After the build ONE `dock_slides_apply` cuts them:
  `DelAllSections` (a template's own), then an `AddSection` each, two fresh braced GUIDs;
- for each number, its source in that slide's `note` in the plan block: the url when research found
  it, else the name;
- a series of two or more source numbers as a native chart, one alone as its picture;
- the pictures: which slides carry one and what each shows, judged by what this audience expects to
  see (a beauty or product deck shows texture and product, a news deck its people). Load
  [`dock-slides/pictures`](pictures.md) now: a named person, brand, place or event comes from `dock_image_search`. A plan with none names the reason and
  what carries the material instead; the effort of making them is not a reason;
- each file, screenshot, link or page the user handed over, and where it goes: the slide and the
  part of it that slide shows (an example cropped out of a screenshot), or its facts only, with why.
  It goes on a slide when seeing it explains faster than describing it; the deck's look (no photos,
  drawn shapes) is about found pictures and never keeps the user's own off;
- the count, and each title, by the rules on the core page.

The plan is done when every slide has its composition, every source number its picture, and the
pictures and the motion score are decided.

Missing the topic, audience or purpose? Ask ONCE, your recommended answer first. If nobody can
answer (an unattended run, no reply), decide yourself and say what you decided.

With a person replying, wait for them to confirm the plan, then build it as confirmed. In an
unattended run, or when they ask to skip the plan, build at once.
