# A live HTML block

Load when an HTML block stays live in the editor and Play: the files it bundles, the Fallback, the hand-off and
placement. What the page itself can do is [`dock-slides-visual/html-block`](html-block.md).

### 3.11 Live HTML blocks

An HTML block runs a web page live in the editor, Play and the reading view. The server render,
thumbnails, the filmstrip, print, image and PDF exports, the .pptx and .key exports and PowerPoint
show its Fallback picture instead. Use one for live 3-D, a simulation, data that moves or a shader;
anything a person must edit, or read in PowerPoint, stays native. The frame takes no pointer or
keyboard input, so the page runs on its own clock.

**What goes in.** The page, as `InsertHtmlBlock`'s `html`, and each file it loads, sent first as an
`AddHtmlBlockAsset` (`dock_slides_verb_describe` gives its form) that the page names
`dock-media:<id>`. Write every file yourself: the page loads nothing from another host. A file can be
at most 10 MiB, and the page itself stays under 256 KiB, so data goes in a file beside it. The frame
has no network when it plays. The block keeps a 64×64 placeholder until `SetHtmlBlockSource` writes a
`png` (pass that call a fresh top-level `asOfSeq` or it is refused `stale_ordinal`).

**The page's rules.** What the page can load (no network: pictures and fonts as `data:` or bundled),
how Dock sizes it to the box and what its Fallback shows: [`dock-slides-visual/html-block`](html-block.md). Load it
before you write the page.

**The Fallback.** Dock's own render draws the page at rest, every finite animation run to its end;
Play opens a CSS or Web Animations entrance on its own first frame ([`dock-slides-visual/html-block`](html-block.md)).
When a script draws its first frame, as a simulation does, and you can render the page to a PNG, write
that picture as the block's `png`; otherwise name the slide in the handover. Shoot the frame the live page starts on, at the block's size in CSS px (4/3 px per point:
1280×720 for a full slide) and device scale 2, as a PNG under 3 MiB; PowerPoint, thumbnails, print and
exports then show that frame. A `#still` hash the page reads to hold its clock at 0 makes that frame
the same every time (the example below).

**The hand-off from Fallback to live.** Until the page says it has drawn, the editor shows the
Fallback and Play and the reading view show the page's first frame; then the live page fades in over
it in 250 ms. Once the
first real frame is on screen (the first `render` of the scene, a model or data file loaded and
drawn), post:

```js
parent.postMessage({ type: 'dock:html-block-ready' }, '*');
```

A page that never posts it is shown two animation frames after its `load` event, which is too early
for a page that loads or decodes anything after `load`; every page is shown after 10 s, posted or
not. Keep the page opaque: no fade-in. So the swap from the Fallback does not show:

- for a script-drawn entrance, render the Fallback at t = 0, start every animation clock when you
  post, and seed every random number, so the live page opens on the Fallback's picture;
- size points and strokes from the frame height (`innerHeight`), so they hold at every zoom and in
  Play.

**Cost.** **Today (#27102)** each bundled text file (scripts, JSON) stalls the editor 150–200 ms on
entering the slide. Bundle only the files the slide uses.

**Placement.** The editor, Play and the reading view run a block that is not flipped and whose box
no object drawn above it overlaps; a covered block shows only its Fallback. So give the block a box
of its own, clear of native objects, or `MoveHtmlBlock` it `front` with a transparent page and an
alpha PNG Fallback that holds only the static part (the Fallback sits under the live frame, so
anything moving painted into it shows twice). On top, it covers native text in PowerPoint and
exports as a picture. Name the live slides in the handover, and say they are pictures everywhere
else.

**Worked example**, one full-slide block that draws its stars on a canvas, with no library:

<!-- prettier-ignore -->
```html
<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;height:100vh;overflow:hidden;background:#05060c}
canvas{position:absolute;inset:0;width:100%;height:100%}
h1{position:absolute;left:6%;bottom:10%;margin:0;color:#fff;font:800 4.6vw/1.1 sans-serif}
</style></head><body><canvas></canvas><h1>兩萬顆星，一張投影片</h1><script>
let s = 7; // seeded: the Fallback and the live page draw the same stars
const rnd = () => { let t = (s += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
const stars = Array.from({ length: 20000 }, () => [rnd() * Math.PI * 2, 1 + 3 * Math.sqrt(rnd()), (rnd() - 0.5) * 0.3]);
const c = document.querySelector('canvas'), g = c.getContext('2d');
const fit = () => { c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio; };
fit(); addEventListener('resize', fit);
const still = location.hash === '#still'; // the Fallback: the clock stays at t = 0
let t0 = null, told = false;
const frame = ms => {
  const turn = t0 === null ? 0 : (ms - t0) / 8000, w = c.width, h = c.height;
  // Star size and the orbit follow the frame height, so they look the same at every zoom and on the projector.
  const dot = (1.5 * devicePixelRatio * innerHeight) / 720, scale = 0.6 * h;
  g.fillStyle = '#05060c'; g.fillRect(0, 0, w, h); g.fillStyle = '#9db4ff';
  for (const [a, d, y] of stars) {
    const x = Math.cos(a + turn) * d, z = Math.sin(a + turn) * d, depth = 7 - z; // seen from 7 units away
    g.fillRect(w / 2 + (x / depth) * scale, h / 2 + ((0.35 * z - y) / depth) * scale, dot, dot);
  }
  // First frame drawn: start the clock and tell Dock to swap the Fallback for the live page.
  if (!still && !told) { told = true; requestAnimationFrame(now => { t0 = now; parent.postMessage({ type: 'dock:html-block-ready' }, '*'); }); }
  requestAnimationFrame(frame);
};
requestAnimationFrame(frame);
</script></body></html>
```

Send it as `InsertHtmlBlock`'s `html` on `sl1` with the full-slide box. A picture of the page opened at `#still`, 1280×720 CSS px
at device scale 2, goes in as the block's `png`; without one the block shows its placeholder until an
editor with the deck open renders it. Check the Fallback with `dock_slides_render`.
