# Lustregothique store template

A luxury-house storefront for Lustregothique. It is built in plain HTML, CSS and JavaScript, with no build step. To see it, open `index.html` in a browser.

The structure follows what Hermès, Givenchy and the Patek Philippe boutique in Atlanta have in common. It is built piece by piece, and each piece is marked with a `PIECE n` comment in `index.html` and `app.js`.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page markup: utility bar, header, hero, category tiles, listing, product page, drawers |
| `styles.css` | All styling. Colours and fonts are the variables in `:root` at the top |
| `app.js` | Data (menu, slides, tiles, catalog), rendering, and every interaction |
| `img/` | Hero slides (`hero*.jpg`, with blurred `*-bg.jpg` backdrops) and category tiles (`t-*.jpg`) |
| `img/p/` | Product gallery photos |

## Template pieces

1. **Opening screen (built).** Utility bar with ship-to picker and appointment link, header, mega-menu and mobile drawer, search, and a photo slideshow hero with wipe transitions, slow zoom, cursor parallax, a detail loupe and sea mist. Below it, a category carousel.
2. **Product listing (built).** Animated category filters, hover image swap, and a wishlist. A product page grows out of the tapped photo and slides between products, with a gallery, size picker, and add to bag that flies the photo to the bag icon. Bag and wishlist drawers. The bag and wishlist are saved in localStorage.
3. Editorial and video
4. Craft story
5. Private appointment booking
6. Service promises strip
7. Newsletter
8. Footer

## Editing content

- **Products:** `CATALOG` in `app.js`. Each product has an id, name, category, price, images, a short note, sizes and a description.
- **Hero slides:** `SLIDES` in `app.js`. Each slide has an image, a backdrop, a kicker, a title, a subline, a button label and alt text. Use the optional `pos` to set where the photo is centred.
- **Menu:** `MENU` in `app.js`.
- **Category tiles:** `TILES` in `app.js`. The name must match a product `cat` for the tile to filter the listing.

Product names, prices, descriptions, delivery terms and headlines are placeholders. The photos are the brand's own.

## Working together

Claude and ChatGPT both work on this repository.

- Work on a branch, such as `claude/...` or `chatgpt/...`, and merge through pull requests.
- Keep the code as plain, unbundled files. Use the existing `PIECE` comments, and add a new one for each new section.
- Respect `prefers-reduced-motion`: every animation has a reduced-motion fallback.
- Escape any data that goes into HTML strings with `esc()`.
