# What an HTML block's page can do

Load before you write or change the HTML inside a block: `InsertHtmlBlock`, `SetHtmlBlockSource`
or `dock_slides_edit_html_block`. [`dock-slides-visual/html-block-live`](html-block-live.md)
covers bundling, the Fallback photo and placement; this page covers what the page
itself can do, and how Dock sizes it and shows it.

## The frame has no network

The page runs in a frame sandboxed to `allow-scripts` (no `allow-same-origin`), so cookies and
`localStorage` throw. Its Content-Security-Policy is `CONTENT_CSP` in
`apps/officeknife-viewer/src/editor/html-block-frame.ts`:

| What                             | Loads from       |
| -------------------------------- | ---------------- |
| scripts, styles                  | inline, `blob:`  |
| pictures, fonts, audio, video    | `data:`, `blob:` |
| `fetch`, XHR, WebSocket, workers | `blob:` only     |
| frames, forms, `<base>`          | nothing          |

A web page's habits fail with no error on the slide: an `https://` logo draws nothing, a Google Fonts
`<link>` leaves the fallback font, and a `fetch` rejects. The violation goes only to the frame's own
console. A page sent as base64 `html`, the only way through Dock's remote MCP, gets the commit and a
placeholder Fallback, with no console. So:

- put a picture in the page as a `data:` URL, or as a bundled file: an `AddHtmlBlockAsset`
  the page names `dock-media:<id>` ([`dock-slides-visual/html-block-live`](html-block-live.md)), served to it as `blob:`;
- write the data into the page or a bundled JSON file; nothing is fetched when the slide plays;
- embed a font as `data:` or bundle its file: a family named with neither draws only where the
  viewer's machine has it.

`dock_slides_lint` warns `html-block-external` with every URL a block asks for and cannot load, as
far as the source spells it: an attribute, a stylesheet `url()` or `@import`, or a literal handed to
`fetch`, `import` or a socket. A URL a script builds at run time is not reported, and it still fails
under the policy. The page's HTML can be at most 256 KiB. Each bundled file can be at most 10 MiB.

## The page lays out at the box's size in CSS px

A box is written in points; the page lays out in a viewport of that box at 4/3 CSS px per point.
A 960×540 pt box is a 1280×720 px viewport, and a 700×330 pt box is 933×440 px. The box can be dragged
to another size later, so lay the page out in `%`, `vw` / `vh`, flex and grid, and size strokes and
points from `innerHeight` ([`dock-slides-visual/html-block-live`](html-block-live.md)). Read `innerWidth` / `innerHeight` when you draw, or attach the
`resize` listener (or a `ResizeObserver`) before any `await`: a canvas sized once at start keeps that
size if the viewport changes while WebGL or WebGPU sets up.

After `load` Dock lays the page out once more in a viewport an eighth of the box or smaller, to tell a
fixed page from a fluid one:

- **Fluid**: the content moves (`100vw` / `100vh`, `%` widths, text that wraps, a `max-width` column,
  centring). The page stays as written, at the box's size.
- **Fixed**: nothing moves. A page written at a fixed pixel size, one picture of a fixed size, or one
  word that cannot break all count. Dock scales the whole page by one factor until it fits the box and
  pins it to the top-left, so any spare room is at the right or the bottom.

A page whose content already fills the box exactly is left alone. Two `<meta>` tags in `<head>` take the
decision out of the measurement:

```html
<!-- the design size: Dock scales this size into the box -->
<meta name="viewport" content="width=1280, height=720" />
<!-- or no scaling: the page lays out at the box's size -->
<meta name="dock-html-block-fit" content="off" />
```

Only a number counts as a width: a viewport tag with no `height` takes the box's proportions, and
`width=device-width` declares nothing, so the page is measured as above. **Today (#48714)** the measurement reads
the page with its transforms at `load`: a body that rotates or scales in on load measures too large and
is drawn smaller, pinned top-left (75 % in the report). Until that ships, give such a page a viewport
tag with its design size, or the `off` tag.

## What every still picture shows

The server render, thumbnails, the filmstrip, print, exports and PowerPoint show the block's Fallback
picture, never the page. Dock's own render of it, from the editor after an edit, draws the page **at rest**: every finite CSS
animation and transition is run to its end first. So:

- the picture shows each entrance finished, which is right for a page that builds in;
- an animation that has ended no longer applies: the picture shows its last keyframe only with
  `animation-fill-mode: forwards` (or `both`), and otherwise the element's own style. An entrance
  from `opacity: 0` on an element whose style is `opacity: 0` draws nothing without `forwards`, and
  an exit that ends hidden draws nothing either: make the frame left after every animation visible;
- a loop that never ends is drawn at its start or at the end of one cycle, depending on which
  render took it: start and end each cycle on the same frame, one worth printing;
- what a script draws (a canvas, `requestAnimationFrame`) is photographed wherever it has reached.

To show another frame, write it as the block's `png` if you can render the page to a PNG ([`dock-slides-visual/html-block-live`](html-block-live.md)).

## The hand-off from the Fallback to the live page

Until the live page is ready, something else stands in its box:

- **The editor** draws the Fallback.
- **Play and the reading view** draw the page's **first frame**: Play loads the page in the background,
  holds every finite CSS animation, transition and Web Animation at its start, and photographs it. The
  slide's transition, cut kinds (comb, checker) included, and the block's own entrance carry that
  picture. These draw the Fallback instead, the author's own `png` included:
  - a page with none of those animations;
  - a page that draws with script at all (`requestAnimationFrame`, `setInterval`, a timer that sets
    another, more than two timers) or holds a `<canvas>`, video, audio or embedded frame, whose
    frames Play cannot hold;
  - a picture not taken yet;
  - a slide that a Morph or another object-by-object transition (Cascade, Flow, Keynote's object
    effects) enters or leaves.

The live page fades in over it in 250 ms once it is ready: when it posts `dock:html-block-ready`, if its
source names that message, and otherwise two animation frames after `load`; then also after its first
paint (or 1.5 s later for a page with nothing to paint, such as WebGL only). Every page is shown after
10 s. So:

- **Keep Dock's render (the finished frame)** for a page that builds in with CSS or the Web Animations
  API: Play opens it on its first frame, and PowerPoint, thumbnails, print and exports show it built.
- **Write the first frame as the block's `png`**, if you can render the page to a PNG, when a script draws the entrance (a canvas or
  `requestAnimationFrame` simulation at t = 0), the way the example in [`dock-slides-visual/html-block-live`](html-block-live.md) does. Play keeps that
  picture for such a page. The cost: PowerPoint, thumbnails, print and every export then show that
  first frame, not the finished one.

The page cannot know when the slide's transition ends: Dock sends it the zoom, the view and, for a
Switch state, `dock:html-block-step`, and nothing when a native transition finishes. Time motion from
your own ready post.

## States the presenter steps through

A page that declares `<meta name="dock:scene-states" content="intro:開場, chart:圖表">` (or none, to
count steps `"0"`, `"1"`, …) is told each state as the presenter clicks a Switch state effect:

```js
addEventListener('message', e => {
  if (e.data?.type !== 'dock:html-block-step') return;
  show(e.data.state, e.data.animate); // animate is false on entering the slide and on a step back
});
```

The page owns how the change looks and how long it takes. Fields, limits and how a Morph carries a
state to the next slide: `docs/specs/html-block-switch-state.md` in Dcard/Dock.

## Before you send the page

- [ ] Every `src`, `href` and `url()` is relative (bundled), `data:` or `dock-media:<id>`; no `https://`.
- [ ] Every font the page names is embedded as `data:` or bundled.
- [ ] Layout is in `%`, `vw` / `vh`, flex or grid; or the page carries a viewport tag with its design size.
- [ ] The frame left after every animation ends is visible (`forwards`, or a visible base style).
- [ ] An entrance a script draws: its first frame written as the block's `png`, or the slide named in the handover. A CSS or Web Animations entrance needs nothing.
- [ ] A page that loads or decodes after `load` posts `dock:html-block-ready` after its first real frame.

## Draft in HTML, then convert (3.10)

- **Draft in HTML, then convert** needs tools this plugin does not use: build the slide from native
  objects. A block already in a deck turns into native objects with the editor's 「轉成原生物件」.
