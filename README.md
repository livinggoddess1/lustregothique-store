# Lustregothique store template

A luxury-house storefront for Lustregothique. It is built in plain HTML, CSS and JavaScript, with no build step. To see it, open `index.html` in a browser.

The storefront uses a quiet header with a centred Lustregothique wordmark, a two-level side menu, and a photography-led homepage. It has three pages that switch with a transition: home (`#home`), shop (`#shop`) and manifesto (`#manifesto`). Product pages open over them.

### Homepage, top to bottom

1. A full-bleed coastal campaign, linked to the featured pieces and the optional atelier walkthrough
2. "Discover the world of Lustregothique": a category carousel
3. "Products for the theme": a product carousel
4. A full-width promo banner
5. An editorial collage ("Styled by Lo")
6. A split story block that leads to the manifesto
7. A service strip
8. The newsletter and footer, shared by every page

Links that have no page yet are marked `data-soon` and show a short note when clicked.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page markup: utility bar, header, hero, category tiles, listing, product page, drawers |
| `styles.css` | All styling. Colours and fonts are the variables in `:root` at the top |
| `app.js` | Menu, campaign, category and catalog data, plus store interactions |
| `atelier.js` | Opt-in photographic walkthrough with pace, playback and scene controls |
| `img/` | Campaign photos (`coast-wide.webp`, `coast-portrait.webp`, and `hero*.jpg`) and category tiles (`t-*.jpg`) |
| `img/atelier/` | Location and apparel photography, credited in the walkthrough |
| `img/p/` | Product gallery photos |

## Template pieces

1. **Opening screen (built).** Quiet header, side menu, search, stable full-bleed campaign with alternate mobile artwork, optional slideshow, loupe and featured product access. The photographic atelier opens on request.
2. **Product listing (built).** Animated category filters, hover image swap, and a wishlist. A product page grows out of the tapped photo and slides between products, with a gallery, size picker, and add to bag that flies the photo to the bag icon. Bag and wishlist drawers. The bag and wishlist are saved in localStorage.
3. **Editorial collage (built).** Overlapping editorial photos that drift at different speeds as you scroll, wipe in when they appear and lift on hover, with handwritten captions.
4. **Manifesto (built).** The brand manifesto, word for word, on a paper sheet. Each line inks in as it passes the middle of the screen, the handwritten margin notes write themselves in, and "I became art through damage." types out.
5. Private appointment booking
6. Service promises strip
7. Newsletter
8. Footer

## Brand look

The look matches the live site at lustregothique.vercel.app: a white paper ground with a faint grain, the script logo (`img/brand/logo.png`) and EB Garamond for all text. Labels are in small tracked capitals, and numbers and prices use monospace, as in "01 / 08". Handwritten notes use Mrs Saint Delafield, and the typewriter line uses Special Elite. Black is the only strong colour, with one oxblood accent (`--blood-hi`) for hover fills.

## Editing content

- **Products:** `CATALOG` in `app.js`. Each product has an id, name, category, price, images, a short note, sizes and a description.
- **Hero slides:** `SLIDES` in `app.js`. Secondary slides have an image, title, link label and alt text, with optional focal position (`pos`) and destination (`product` or `target`). Update the first slide’s `<picture>` in `index.html` alongside its entry in `SLIDES`.
- **Menu:** `MENU` in `app.js`.
- **Editorial collage:** `COLLAGE` and `CAPS` in `app.js`. Each photo sets its position (`x`, `y`), width (`w`), drift speed (`s`) and hover tilt (`r`).
- **Manifesto:** `MANIFESTO` in `app.js`, one array of lines per stanza.
- **Category tiles:** `TILES` in `app.js`. The name must match a product `cat` for the tile to filter the listing.

Product names, prices, descriptions, delivery terms and headlines are placeholders. The campaign and product photos are the brand’s own. Walkthrough location photos have separate credits.

## Working together

Claude and ChatGPT both work on this repository.

- Pull the latest `main` before you start, so you build on each other's work.
- For bigger changes, work on a branch, such as `claude/...` or `chatgpt/...`, and merge it into `main` once it works.
- Say what you changed in the commit message.
- Keep the code as plain, unbundled files. Use the existing `PIECE` comments, and add a new one for each new section.
- Respect `prefers-reduced-motion`: every animation has a reduced-motion fallback.
- Escape any data that goes into HTML strings with `esc()`.
