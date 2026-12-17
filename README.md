# Pizza Supreme Being

Static HTML, CSS and vanilla JavaScript for the Sacramento shop. Open `index.html` or serve the root directory. The 16 public pages, legacy redirects and a custom error page are checked in. There are no runtime dependencies, package installs or build steps for hosting. Relative links work at the domain root, under a GitHub project path and in local file previews with JavaScript enabled.

## Loading indicator

When a visible photo, a requested pizza slide or a page navigation takes more than 800 ms, `loading.js` uses the transparent alternate Sacramento logo as a 3D mask. The artwork spins around its vertical axis without a solid backing or an extra asset request. Reduced motion keeps the indicator still and skips the arcade animation. Navigation never waits for an animation.

## Pages

- `home/` redirects to the root homepage, which retains the eight-pie gallery, taped labels, full menu, location information, Accolades and Instagram photos.
- `menu/` has all eight menu categories, category links, a slice and whole pie switch, item details and a print layout. The complete menu remains readable with JavaScript off.
- `order/` and `cart/` redirect old bookmarks to the [Sacramento Square menu](https://curbyourpickup.square.site/s/order?location=2TSFGRBJPWWXM). All online order links go there directly. In-store-only items retain shop information.
- `catering/` explains serving sizes and the five-pie minimum. Customers make selections once, on Square.
- `merch/` includes category and detail pages for hats, a jersey and plushies. Square handles options, availability and checkout.
- `visit/` has hours, directions, phone and shop FAQs.
- `careers/` lists positions and opens an email to the shop’s hiring address. Applicants attach their own résumé and references.
- `accessibility/` offers an accessibility statement, help by phone or email and a static text menu with print styles. The Accessibility link in every footer leads to inline display choices. `access.js` applies them across the site. The menu and contact details work without JavaScript. Settings stay in this browser. Test changes with keyboard navigation, zoom, reduced motion and a screen reader against WCAG 2.2 AA. Include external ordering and catering in manual reviews.

## River City Roll

Open the homepage at `#arcade`, tap Big Sliz by the featured pie, or use Play Now below Accolades. The route goes from Tower Bridge through Old Sacramento and the Capitol to PSB at 14th & O. Jump with a tap, Space or the up arrow. A second jump in the air reaches higher slices. Press P to pause or resume. Esc returns to the page.

A standard round lasts 48 seconds. You get three lives, 50 points per obstacle cleared and 100 points per slice. Every fifth consecutive slice is worth 250. Finishing adds 500 points per remaining life. High scores stay in the current browser. There are no prizes or redemptions.

The scene and physics run locally in `arcade.js` while the dialog is open. Optional sound includes a low jump cue. Changing tabs pauses a run. The game includes a motion notice and a Reduce motion checkbox linked to the site setting. Reduced motion slows the course, holds the scenery still and omits decorative motion. The controls and scoreboard are HTML. The canvas game still relies on timing and sight.

## Update content

1. Edit `index.html` for shared navigation, footer, main menu data and menu photographs. The `menu-data` JSON block contains category names, notes, price labels and rows. Each pizza row holds the name, description, slice and pie prices, tape key and two photo IDs. The eighth field is true for online items and omitted or null for counter items. The optional ninth field holds a menu badge with an `id` for links from Accolades and a `label` for the dish. Use a string such as `AQ` for a quoted price. Each group can include a fifth field with display options. Use `parent` to nest a subsection, `item` with a `{flavor}` placeholder for dish titles, `special` for a featured flavor, and `online: true` for a whole subsection available on Square. Keep each group together with its subsections. The `image-data` block maps those IDs to local assets.
2. Edit `scripts/build.mjs` for the other page templates, merchandise, photos and external destinations. The `square` constant is the shared ordering destination. Each new whole pie photo needs a matching `-540.webp` version for smaller screens. Check hours, prices and seasonal items wherever they appear.
3. Run `node scripts/build.mjs` and `node scripts/check.mjs` from the repository root with a recent Node.js release. Commit the resulting HTML alongside your source changes. This rebuilds the homepage region between the full-menu comments and all interior pages, including the text menu, from the same data.
4. Edit the shared appearance and behavior in `style.css` and `shop.js`. The full menu and interior pages also use `pages.css` and `pages.js`.

## Launch checklist

- Check seasonal items, current pricing, opening hours, merch availability and catering rules with the shop.
- Check Square pickup times and the options for large orders directly with the shop. Do not add item IDs, category fragments, a local cart or a second order form.
- All product photographs, food, shop and Instagram photos and branding are hosted in `assets/`. Use candid shop and product photos, including ones with people in the background. Avoid individual employee spotlights, portraits and staff names. The eight original pizza labels are scans of the shop’s handwritten tape. Preserve those scans. The `sign()` helper uses custom paths in `scripts/lettering.mjs`. The build renders these as `assets/ink-*.svg` and `pages.css` layers them over the tape texture. New prices fall back to text until new lettering is drawn. The brand tagline stays in SignPainter. The SVG filters at the top of the homepage and menu calibrate the eight tape scans in sRGB. The carousel preloads adjacent photos and labels, then commits each pair together.
- Review privacy and terms when hosting, data collection, ordering or game behavior changes. Both pages are generated from scripts/build.mjs.
- The default public root is `https://teovesselarchive.github.io/psb/`. For a domain cutover, run `PSB_SITE_URL=https://www.pizzasupremebeing.com/ node scripts/build.mjs` with the confirmed destination and keep that setting for future builds. Use `node scripts/check.mjs` to verify the generated site. Publish the generated files together so canonicals, sharing images, structured data, error page and the page/image sitemap all use the same origin.
- Serve `robots.txt` at the new host root. A project under a GitHub Pages subdirectory has no control over the host’s root robots file. Verify the domain in Google Search Console, submit `/sitemap.xml` and inspect the homepage, menu, catering and visit URLs. Confirm old links and redirect aliases at the production host. Test on a phone.

## Design and content sources

The shop’s Cooper Black lettering, Arial Black interface and outlined SignPainter graphics use baby blue `#74bcf6` and green `#cdee00`. The food photography and original tape and checker art come from the supplied archives. The Big Sliz sticker is based on the shop’s plush toy photos. The page builder reuses the homepage sticker on catering and merchandise pages.

- [PSB menu](https://www.pizzasupremebeing.com/menu) and [text menu](https://www.pizzasupremebeing.com/accessibility)
- [Catering](https://www.pizzasupremebeing.com/catering), [careers](https://www.pizzasupremebeing.com/careers) and [merchandise](https://www.pizzasupremebeing.com/merch)
- [PSB on Instagram](https://www.instagram.com/pizzasupremebeing/)
- [KQED profile](https://www.kqed.org/arts/13928196/pizza-supreme-being-sourdough-punk-rock-skateboard-merch-sacramento)
