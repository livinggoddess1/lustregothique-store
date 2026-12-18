# Lustregothique store template

A luxury-house storefront for Lustregothique. It is built in plain HTML, CSS and JavaScript, with no build step. To see it, open `index.html` in a browser.

The homepage is a rotating 3D showroom taken from the "Lustregothique Showroom Design" mockup: a ruined concrete house drawn live with three.js. Its four rooms are the four parts of the shop. Drag to turn it, hover a room to light it, and click a room, its label or "enter" to walk in. The house zooms into that room and opens the shop on it.

| Room | Hash | What it holds |
| --- | --- | --- |
| atelier | `#atelier` | Made by Lo: painted and altered pieces, one of one |
| available pieces | `#available` | Everything in the house |
| archive | `#archive` | Resale ready-to-wear (Chrome Hearts, Balenciaga) |
| vault | `#vault` | Jewelry and accessories |

The other pages are home (`#home`) and manifesto (`#manifesto`). Pages switch with a transition, and product pages open over them.

### Homepage, top to bottom

1. The showroom: a wordmark header with Shop, Archive and Manifesto, the house with labelled rooms and leader lines, a chrome blob and mirror puddle, dashed orbits, halftone patches, the handwritten "life is a game and living is the prize." and an "enter" button with arrows to turn between rooms
2. The room index: the same four rooms as plain links (this is also what shows if a browser has no WebGL)
3. "Discover the world of Lustregothique": a category carousel
4. "New in the house": the ten newest pieces
5. A full-width promo banner, the editorial collage, the house story block and the service strip
6. The newsletter and footer, shared by every page

### The shop, modelled on Hermès, Givenchy, Saint Laurent and SSENSE

- Breadcrumb, room title and one-line blurb, then room tabs with counts
- A toolbar that sticks under the header: "Filter & sort" with the number of active filters, the product count, and a view toggle (2 or 4 per row; 1 or 2 on phones)
- The filter and sort drawer: sort (Recommended, New in, Price low to high, Price high to low) and filters for Category, Designer, Gender, Color (swatches), Size and Price. Every value shows how many pieces you would see if you picked it; values with none are greyed out. "Clear all" and "View N results" sit at the bottom
- Applied filters appear as removable chips above the grid
- Cards: designer in small capitals, then "Name, Color", the price and a line for the condition. Badges (New in, One of one, Rare), a second photo on hover, photo dots and Quick add with a size picker. Cut-out photos sit on a light ground
- An editorial tile mixed into the grid, as Hermès does
- "12 products viewed out of 34" with a progress bar and "See more products"
- Product pages show designer, line (Made by Lo or Resale), reference code, colour, price, sizes, condition, details, care and delivery

Links that have no page yet are marked `data-soon` and show a short note when clicked.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page markup: header, showroom, home sections, shop, manifesto, drawers, product page |
| `styles.css` | All styling. Colours and fonts are the variables in `:root`; the showroom and shop styles are the last block |
| `data.js` | The rooms, the catalog, the menu, the tiles, trending searches and countries |
| `showroom.js` | The 3D house (three.js) |
| `app.js` | Rendering and every interaction |
| `vendor/three.min.js` | three.js r158 (MIT, see `vendor/THREE-LICENSE`) |
| `img/re/` | Archive and vault cut-outs from the current shop, two per piece |
| `img/p/`, `img/e/`, `img/t-*.jpg` | Made by Lo photos, editorial photos and category tiles |

## Brand look

White paper, black ink, one oxblood accent (`--blood-hi`). Syncopate for the wide wordmark, IBM Plex Mono for labels, prices and navigation, EB Garamond for names and body text, La Belle Aurore for the handwritten note. The script logo (`img/brand/logo.png`) is kept for the manifesto.

## Editing content

Everything is in `data.js`:

- **Products:** `CATALOG`. Each piece has a room, brand, name, color and colors (for the swatch filter), category, gender, price, sizes, images, `cut` (true for cut-out photos), an optional badge and `added` (the date, used by "New in").
- **Rooms:** `LG_ROOMS`: label on the house, title and blurb for the shop.
- **Menu and tiles:** `MENU` and `TILES`. Menu links that match a category or designer open the shop with that filter on.

Prices, sizes and descriptions are placeholders until the real ones are added. The photos are the brand's own.

## Working together

Claude and ChatGPT both work on this repository.

- Pull the latest `main` before you start, so you build on each other's work.
- For bigger changes, work on a branch, such as `claude/...` or `chatgpt/...`, and merge it into `main` once it works.
- Say what you changed in the commit message.
- Keep the code as plain, unbundled files. Use the existing `PIECE` comments, and add a new one for each new section.
- Respect `prefers-reduced-motion`: every animation has a reduced-motion fallback.
- Escape any data that goes into HTML strings with `esc()`.
