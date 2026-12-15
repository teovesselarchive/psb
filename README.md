# Pizza Supreme Being

Static HTML, CSS and vanilla JavaScript for the Sacramento shop. Open `index.html` or serve the root directory. All 11 pages are checked in. There are no runtime dependencies, package installs or build steps for hosting. Relative links work at the domain root, under a GitHub project path and when opening the files locally.

## Pages

- The homepage retains the eight-pie gallery, taped labels, quick menu, location information and Instagram photos.
- `menu/` has all 28 items, category links, a slice and whole pie switch, item details and a print layout. The complete menu remains readable with JavaScript off.
- `catering/` estimates pizza and salad quantities. The calculation rounds up to eight-slice pies with a five-pie minimum. Optional salads are estimated at six people and $78 a tray. Copying a plan copies text locally. Customers must submit a request on the existing catering site.
- `merch/` has a catalog and four product detail pages under `merch/p/`. Stock, sizes, the cart and payment are handled by PSB’s existing store.
- `visit/` has hours, directions, phone and shop FAQs.
- `careers/` lists positions and opens an email to the shop’s hiring address. Applicants attach their own résumé and references.
- `accessibility/` offers phone and email support plus a fully static text menu with print styles.

## Update content

1. Edit `index.html` for shared navigation, footer, main menu data and menu photographs. The `menu-data` JSON block contains category names, notes, price labels and rows. Each pizza row holds the name, description, slice and pie prices, tape key and two photo IDs. The `image-data` block maps those IDs to local assets.
2. Edit `scripts/build.mjs` for the other page templates, merchandise, photos and external destinations. Change the calculator rules in `pages.js` when changing catering portions or minimums. Check hours, prices and seasonal items wherever they appear.
3. Run `node scripts/build.mjs` from the repository root with a recent Node.js release. Commit the resulting HTML alongside your source changes. This refreshes all ten interior pages, including the text menu, from the same data.
4. Edit the shared appearance and behavior in `style.css` and `shop.js`. Interior pages also use `pages.css` and `pages.js`.

## Launch checklist

- Check seasonal items, current pricing, opening hours, merch availability and catering rules with the shop.
- Online food orders go to [Square](https://curbyourpickup.square.site/). The catering form, merch product purchase links and merch cart currently use [PSB’s original website](https://www.pizzasupremebeing.com/). Keep those URLs reachable. Before moving the restaurant domain to this project, point these links at a separate working store and form host, or integrate their replacements, to avoid routing visitors back to the same page.
- Product images load from PSB’s Squarespace CDN. Keep them available if moving providers. The food, shop and Instagram photos and brand artwork are local.
- Set absolute social preview image URLs for the final host. Test on the target domain and on a phone, including the handoff to ordering, catering and merchandise. No checkout credentials are used in this repository.

## Design and content sources

The shop’s Cooper Black lettering, Arial Black interface and outlined SignPainter graphics use baby blue `#74bcf6` and green `#cdee00`. The food photography and original tape and checker art come from the supplied archives. The laser cat is an original generated sticker.

- [PSB menu](https://www.pizzasupremebeing.com/menu) and [text menu](https://www.pizzasupremebeing.com/accessibility)
- [Catering](https://www.pizzasupremebeing.com/catering), [careers](https://www.pizzasupremebeing.com/careers) and [merchandise](https://www.pizzasupremebeing.com/merch)
- [PSB on Instagram](https://www.instagram.com/pizzasupremebeing/)
- [KQED profile](https://www.kqed.org/arts/13928196/pizza-supreme-being-sourdough-punk-rock-skateboard-merch-sacramento)
