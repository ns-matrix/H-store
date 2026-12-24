# H-store — Research and design brief

Research completed 24 December 2026. The goal was to translate the interaction pattern of a browsable virtual garment rack into an original gift and custom hamper shopping studio.

## Market references

| Site | Observed product or builder features | Product direction |
|---|---|---|
| [FNP — What's in My Heart Personalised Hamper](https://www.fnp.com/gift/personalised-perfect-love-hamper) | ₹1,399 at research time; teddy, chocolates, personalised mug, red boxes | Combine florals, keepsakes and edible gifts into romantic collections with Indian currency |
| [FNP — Personalised Sweet Hugs Hamper](https://www.fnp.com/gift/personalised-sweet-hugs-valentine-hamper?pos=19) | ₹1,099 at research time; teddy, chocolate assortment, wooden tray, photo frame | Include a keepsake photo gift and premium packaging |
| [I Plus T — Build a gift](https://www.iplust.in/shop/gifts/customize) | Packaging, wrap/ribbon, add-on selection, message, delivery; example boxes ₹149–699 and add-ons ₹299–599 | Create editable packaging and ribbons, live capacity and total, personalised card |
| [Chapter Gifting — Design your hamper](https://chaptergifting.in/build-a-hamper/) | Pick items, box, wrapping, message and review; curated starting hampers and box-size guidance | Add a start-from-preset flow, capacity checks and review |
| [Original interaction reference](https://www.instagram.com/reel/DhIP5PIoUAi/) | Interactive browsing and focusing a product instead of a conventional grid | Make the gift collection a horizontal carousel with a zoomable photo preview and combined hamper |

These are observed examples rather than a complete market survey; prices may change. H-store does not copy the referenced brands' designs or their assets. Catalogue prices are fictional demo values, not sourced supplier prices.

## Experience

1. Start with a clearly editable Valentine arrangement or clear the box.
2. Browse gifts using the horizontal rail, filters or previous/next product controls.
3. Inspect an isolated real product photograph or its original photograph; zoom into the details.
4. Add or remove each gift and choose packaging and ribbon. The scene and price update together.
5. Enter the recipient and a 180-character personal note, then review.
6. Save locally, download a summary or copy a shareable arrangement link. Private note content is excluded from shared links.

## Technical decisions

The current revision uses licensed photographic assets (see Photo credits), replacing the previous generated imagery and procedural meshes. The Canvas 2D preview positions manually masked product photos inside a photographed box, animates individual placement and packaging, and clips user-supplied photos into a photographed frame. It is an illustrative composition, not a 3D reconstruction or a supplier-specific packing layout. No external JavaScript dependency or remote asset service is needed.

Production work remaining: catalogue management, authentic product SKUs/photos/3D assets, stock validation, real checkout, delivery estimates, tax/shipping rules, backend persistence, privacy terms and mobile/hardware/browser testing.
