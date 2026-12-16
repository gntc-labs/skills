# Make a deck from a website

Load when the request points to a website, a URL that is not a Dock link ("做一份這個官網的 sales kit").

**Read the site before you plan.** `web__scrape_url` on the URL the person gave. Its answer has the
page's text, `images[]` (`kinds`: og, logo, img, background, or imported: a script names it, not drawn,
its `alt` the file's name; `width`, `height`, `alt` when measured), `style` (`colors` most used
first, `variables`, `fonts.heading`, `fonts.body`, `heroImage`) and the same-site `links[]`. Then read the same-site pages the deck needs, all at once
(one script with `Promise.all`: one read can take 40 s): the pages whose link names a
section the deck covers (products, services, cases, pricing, about), about one page per two or three
slides. Read for the length the person picked (約 8–12 張); there is no fixed page cap. A page that fails is named in your reply, not its error, and never written from memory; when the
URL given fails and no page of it read, write no plan or deck: follow its error.

**The look comes from the site.** Write the plan's `art` from the scrape, never from a generic style:
`accent` is the first colour in `style.colors` that is not a neutral (near-black, near-white or grey), since a site's body text can come first; the neutrals go to
text and backgrounds. `palette` and the `backgrounds` take the next colours and the site's own light ground; `faces.display` and `faces.body` are `style.fonts` (a web font the
deck cannot carry becomes the nearest installed face, named as such); `motif` is one sentence on the
hero picture's shape language (rounded cards, line icons, 3-D blobs, a photo grid). Beside the plan,
say where it came from: "依官網：主色 #005AEE、輔色 #042A7C、字體 PingFang TC".

**What the deck stays true to** (picture shapes, colours, the site's items): `dock-slides/site-craft`.

**The outline carries no pictures.** No picture rows or names in the outline: pictures are
chosen when the deck is built. Each slide ends with its page (`來源：<url>`), where the
build finds its pictures.

**Content.** The site's words are the content for names, taglines, products and numbers: keep them as
written, shortened only by cutting. Each number's page goes in its slide's notes. A claim the site
does not make stays off the slide.

**Pictures, at build time.** A `[Dock pictures]` block that picks other pictures decides. Without one,
or under site first, the site's pictures come first:

- take each slide's picture from its own page in `[Dock site pictures]`; without that block, `web__scrape_url` them all at once in one script;
- for each slide, the site pictures about it: the hero on the cover; on a slide listing features,
  placements or projects, the page's pictures of those items (`img` or `imported` pictures whose
  alt names one); on a case slide, the logo (alt `logo of …`) of every client it names; an
  illustration on a plan slide; the logo on the cover and the close. Prefer `kinds` img, imported or og at 600 px
  or more (a logo may be smaller); leave out background pictures, icons, badges and crops of text;
- an `images[]` url is usable as returned, hashed build paths (under `/_next/static/media/`)
  and image CDNs on other hosts included: store it with `dock_asset_upload` and that url, then
  `DrawImage` with `image: "dock-asset://<asset.id>"` and site-craft's `fit`. A picture is unusable
  only once its upload failed;
- do not judge a site picture's licence: the person gave the site;
- each picture gets its own line in that slide's notes (`SetNotes`): its url and its page.

`dock_image_search` only for a slide whose own page has no fitting picture; `dock_image_generate` only
for abstract art that shows no fact, person, brand or product. A site with no usable pictures: search,
and say so ("官網沒有可用的圖片，改用網路圖片").

**The logo comes only from the site.** When the site's logo cannot be stored, the deck goes without a
logo and the hand-over says so ("官網標誌無法匯入，簡報未放標誌"). A `dock_image_search` match on the brand name stays off the deck: it shows something else.

**Hand-over.** Name the pages you read, how many slides carry a site picture, and each page or picture
you could not use, in plain words.
