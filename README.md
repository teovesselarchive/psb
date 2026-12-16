# Pizza Supreme Being

Static HTML, CSS and vanilla JavaScript for the Sacramento shop. Open `index.html` or serve the root directory. All 16 pages and the legacy home redirect are checked in. There are no runtime dependencies, package installs or build steps for hosting. Relative links work at the domain root, under a GitHub project path and when opening the files locally.

## Loading indicator

When a visible photo, a requested pizza slide or a page navigation takes more than 800 ms, `loading.js` displays a nonblocking 3D token. Both faces use a small embedded copy of `assets/psb-sacramento-stamp.webp`. The edge is made of 48 CSS panels. The token stays still when reduced motion is enabled. Navigation never waits for an animation to finish.

## Pages

- `home/` redirects to the root homepage, which retains the eight-pie gallery, taped labels, full menu, location information, Accolades and Instagram photos.
- `menu/` has all eight menu categories, category links, a slice and whole pie switch, item details and a print layout. The complete menu remains readable with JavaScript off.
- `order/` has the ordering FAQ and 31 links to the Sacramento Square item screens. Menu dialogs for counter-only items point to the shop. Square currently lists the Sausage alla Vodka pie at $48, and the counter menu lists $45. Update these together in the homepage data and the ordering page template when the shop changes either price.
- `catering/` estimates pizza and salad quantities. The calculation rounds up to eight-slice pies with a five-pie minimum. Optional salads are estimated at six people and $78 a tray. The planner can split quantities between two flavors, add salad and specify pickup or delivery. Copying a plan copies text locally. Customers must submit a request on the existing catering site.
- `merch/` includes `/merch/plushie`, `/merch/jersey`, `/merch/hats` and four product detail pages under `merch/p/`. Stock, sizes, the cart and payment are handled by PSB’s existing store.
- `cart/` offers a saved list of items, quantities and size preferences on this device and links to the two separate stores. The list does not place an order or populate either provider cart. Pickup uses Square, and shipping uses the original PSB store. The links to each product go directly to its provider page.
- `visit/` has hours, directions, phone and shop FAQs.
- `careers/` lists positions and opens an email to the shop’s hiring address. Applicants attach their own résumé and references.
- `accessibility/` offers an accessibility statement, help by phone or email and a static text menu with print styles. The Accessibility link in every footer leads to inline display choices. `access.js` applies them across the site. The menu and contact details work without JavaScript. Settings stay in this browser. Test changes with keyboard navigation, zoom, reduced motion and a screen reader against WCAG 2.2 AA. Include external ordering and catering in manual reviews.

## River City Roll

Open the homepage at `#arcade`, tap Big Sliz by the featured pie, or use Play Now below Accolades. The route goes from Tower Bridge through Old Sacramento and the Capitol to PSB at 14th & O. Jump with a tap, Space or the up arrow. A second jump in the air reaches higher slices. Press P to pause or resume. Esc returns to the page.

A standard round lasts 48 seconds. You get three lives, 50 points per obstacle cleared and 100 points per slice. Every fifth consecutive slice is worth 250. Finishing adds 500 points per remaining life. High scores stay in the current browser. There are no prizes or redemptions.

The scene and physics run locally in `arcade.js` while the dialog is open. Optional sound includes a low jump cue. Changing tabs pauses a run. Reduced motion slows the course, holds the scenery still and omits decorative motion. The controls and scoreboard are HTML. The canvas game still relies on timing and sight.

## Update content

1. Edit `index.html` for shared navigation, footer, main menu data and menu photographs. The `menu-data` JSON block contains category names, notes, price labels and rows. Each pizza row holds the name, description, slice and pie prices, tape key and two photo IDs. The eighth field holds the Square product URL or null for counter items. The optional ninth field holds a menu badge with an `id` for links from Accolades and a `label` for the dish. Use a string such as `AQ` for a quoted price. Each group can include a fifth field with display options. Use `parent` to nest a subsection, `item` with a `{flavor}` placeholder for dish titles, `special` for a featured flavor, and `url` when every flavor uses the same Square selector. Keep each group together with its subsections. The `image-data` block maps those IDs to local assets.
2. Edit `scripts/build.mjs` for the other page templates, merchandise, photos and external destinations. Change the calculator rules in `pages.js` when changing catering portions or minimums. Check hours, prices and seasonal items wherever they appear.
3. Run `node scripts/build.mjs` from the repository root with a recent Node.js release. Commit the resulting HTML alongside your source changes. This rebuilds the homepage region between the full-menu comments and all interior pages, including the text menu, from the same data.
4. Edit the shared appearance and behavior in `style.css` and `shop.js`. The full menu and interior pages also use `pages.css` and `pages.js`.

## Launch checklist

- Check seasonal items, current pricing, opening hours, merch availability and catering rules with the shop.
- Online food orders go to [Square](https://curbyourpickup.square.site/). The catering form, merch product purchase links and merch cart currently use [PSB’s original website](https://www.pizzasupremebeing.com/). Keep those URLs reachable. Before moving the restaurant domain to this project, point these links at a separate working store and form host, or integrate their replacements, to avoid routing visitors back to the same page.
- All product photographs, food, shop and Instagram photos and branding are hosted in `assets/`. Use candid shop and product photos, including ones with people in the background. Avoid individual employee spotlights, portraits and staff names. The eight original pizza labels are scans of the shop’s handwritten tape. Preserve those scans. The `sign()` helper uses custom paths in `scripts/lettering.mjs`. The build renders these as `assets/ink-*.svg` and `pages.css` layers them over the tape texture. New prices fall back to text until new lettering is drawn. The brand tagline stays in SignPainter. The SVG filters at the top of the homepage and menu calibrate the eight tape scans in sRGB. The carousel preloads adjacent photos and labels, then commits each pair together.
- Change the absolute social preview URL from the GitHub Pages address to the final domain when launching. Test on the target domain and on a phone, including the handoff to ordering, catering and merchandise. No checkout credentials are used in this repository.

## Design and content sources

The shop’s Cooper Black lettering, Arial Black interface and outlined SignPainter graphics use baby blue `#74bcf6` and green `#cdee00`. The food photography and original tape and checker art come from the supplied archives. The Big Sliz sticker is based on the shop’s plush toy photos. The page builder reuses the homepage sticker on catering and merchandise pages.

- [PSB menu](https://www.pizzasupremebeing.com/menu) and [text menu](https://www.pizzasupremebeing.com/accessibility)
- [Catering](https://www.pizzasupremebeing.com/catering), [careers](https://www.pizzasupremebeing.com/careers) and [merchandise](https://www.pizzasupremebeing.com/merch)
- [PSB on Instagram](https://www.instagram.com/pizzasupremebeing/)
- [KQED profile](https://www.kqed.org/arts/13928196/pizza-supreme-being-sourdough-punk-rock-skateboard-merch-sacramento)
