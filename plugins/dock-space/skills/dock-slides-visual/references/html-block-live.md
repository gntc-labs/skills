# A live HTML block

Load when an HTML block stays live in the editor and Play: the bundling insert, the Fallback, the hand-off and
placement. What the page itself can do is `dock-slides-visual/html-block`.

### 3.11 Live HTML blocks

An HTML block runs a web page live in the editor, Play and the reading view. The server render,
thumbnails, the filmstrip, print, image and PDF exports, the .pptx and .key exports and PowerPoint
show its Fallback picture instead. Use one for live 3-D, a simulation, data that moves or a shader;
anything a person must edit, or read in PowerPoint, stays native. The frame takes no pointer or
keyboard input, so the page runs on its own clock.

**What goes in.** A directory holding `index.html`, inserted with
`dock slides html-block insert <deck-id> --slide <sl> --box 0,0,960,540 --html <dir> --render <frame>`,
where `<frame>` is a screenshot of the page saved as a PNG file.
The insert bundles into the deck every file the page loads: a relative path inside the directory,
and a `cdn.jsdelivr.net` or `unpkg.com` URL pinned to an exact version (`three@0.160.0`), import-map
entries and the modules they import included. It refuses any other host, an unpinned version, a bare
specifier the import map does not name, a file outside the directory, a file over 10 MiB, and more
than 50 MiB of files in all, each refusal naming the reference and the fix. The page itself stays
under 256 KiB, so data goes in a file beside it. The frame has no network when it plays. On the
local (stdio) MCP server, `dock_slides_edit_html_block` with `html_path` and `html: "-"` bundles the
same way and draws the Fallback in this machine's Chrome. Over remote MCP, send each file as
`AddHtmlBlockAsset` before the block that names it (`dock_slides_verb_describe` gives its form); the
block keeps a 64×64 placeholder until `SetHtmlBlockSource` writes a `png` (pass that call a fresh
top-level `asOfSeq` or it is refused `stale_ordinal`). `set-source --html <dir>` replaces a block's
page the same way.

**The page's rules.** What the page can load (no network: pictures and fonts as `data:` or bundled),
how Dock sizes it to the box and what its Fallback shows: `dock-slides-visual/html-block`. Load it
before you write the page.

**The Fallback.** Dock's own render draws the page at rest, every finite animation run to its end;
Play opens a CSS or Web Animations entrance on its own first frame (`dock-slides-visual/html-block`).
Photograph the page yourself and pass it as `--render` when a script draws its first frame, as a simulation does,
and for heavy animated WebGL, which the CLI's own browser gives up on, leaving the grey placeholder
(#27038). Shoot the frame the live page starts on, at the block's size in CSS px (4/3 px per point:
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
entering the slide. Bundle what the slide uses: `three.module.js` and the addons it imports, not a
whole package.

**Placement.** The editor, Play and the reading view run a block that is not flipped and whose box
no object drawn above it overlaps; a covered block shows only its Fallback. So give the block a box
of its own, clear of native objects, or `MoveHtmlBlock` it `front` with a transparent page and an
alpha PNG Fallback that holds only the static part (the Fallback sits under the live frame, so
anything moving painted into it shows twice). On top, it covers native text in PowerPoint and
exports as a picture. Name the live slides in the handover, and say they are pictures everywhere
else.

**Worked example**, one full-slide three.js block (`orbit/index.html`):

<!-- prettier-ignore -->
```html
<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;height:100vh;overflow:hidden;background:#05060c}
canvas{position:absolute;inset:0;width:100%;height:100%}
h1{position:absolute;left:6%;bottom:10%;margin:0;color:#fff;font:800 4.6vw/1.1 sans-serif}
</style>
<script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.160.0/build/three.module.js"}}</script>
</head><body><h1>兩萬顆星，一張投影片</h1><script type="module">
import * as THREE from 'three';
let s = 7; // seeded: the Fallback and the live page draw the same stars
const rnd = () => ((s = Math.imul(s ^ (s >>> 15), s | 1) + 0x6d2b79f5) >>> 0) / 2 ** 32;
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(innerWidth, innerHeight, false);
document.body.prepend(r.domElement);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 50);
cam.position.set(0, 2, 7); cam.lookAt(0, 0, 0);
const pos = new Float32Array(20000 * 3);
for (let i = 0; i < pos.length; i += 3) {
  const a = rnd() * Math.PI * 2, d = 1 + 3 * Math.sqrt(rnd());
  pos.set([Math.cos(a) * d, (rnd() - 0.5) * 0.3, Math.sin(a) * d], i);
}
const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3));
// Point size follows the frame height, so the stars look the same at every zoom and on the projector.
const m = new THREE.PointsMaterial({ color: 0x9db4ff, size: (1.5 * r.getPixelRatio() * innerHeight) / 720, sizeAttenuation: false });
const stars = new THREE.Points(g, m); scene.add(stars);
addEventListener('resize', () => { r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); m.size = (1.5 * r.getPixelRatio() * innerHeight) / 720; });
const still = location.hash === '#still'; // the Fallback: the clock stays at t = 0
let t0 = null, told = false;
r.setAnimationLoop(ms => {
  stars.rotation.y = t0 === null ? 0 : (ms - t0) / 8000;
  r.render(scene, cam);
  // First frame drawn: start the clock and tell Dock to swap the Fallback for the live page.
  if (!still && !told) { told = true; requestAnimationFrame(now => { t0 = now; parent.postMessage({ type: 'dock:html-block-ready' }, '*'); }); }
});
</script></body></html>
```

Shoot the Fallback with headless Chrome: a 1280×720 window at device scale factor 2, scrollbars
hidden, an 8000 ms virtual time budget, opening `orbit/index.html#still` by its absolute `file://`
address and saving the screenshot as `<frame>`. Name `<frame>` with the PNG extension: Chrome picks
the screenshot's format from it. Then insert the block as above, on `sl1` with the full-slide box,
`--html orbit` and `--render <frame>`.

Headless Chrome on a machine without a GPU draws WebGL with
`--use-angle=swiftshader --enable-unsafe-swiftshader`. The insert prints each bundled file
(`three.module.js`, 1243 KiB here) and that the Fallback carries your render; check the Fallback
with `dock_slides_render`.
