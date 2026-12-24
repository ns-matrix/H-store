# H-store — The Gift Studio

A Valentine gift storefront where visitors can build a hamper, inspect eight original 3D gifts, rotate or zoom the arrangement, choose box/ribbon combinations, personalise a note, and save or share their creation.

## Run locally

No installation, account or API key is needed.

```bash
python -m http.server 8000
```

Open http://localhost:8000 in your browser. The GitHub repository is a plain static website; you can also open `index.html` directly. For GitHub Pages, enable **Settings → Pages → Deploy from a branch → main / (root)**. GitHub Pages itself is not enabled automatically by this project.

## Features

- 8 independently inspectable 3D gift models with an interactive carousel, category filters, model navigation, drag, orbit, zoom and auto-rotate.
- 3 box sizes, 5 ribbons, dynamic rendering of the 1–8 selected gifts, quantity adjustments and capacity constraints.
- 3 editable starter arrangements, live INR pricing, a recipient and personal note.
- Review, save/reopen local hampers, download an order summary, or copy a share link. Share links deliberately exclude the recipient and personal message.
- Original photographic-style product imagery; the editable 3D models are stylised.
- Pure HTML/CSS/JS with no external runtime dependencies. Native WebGL on supporting devices, independent software z-buffer renderer on Canvas 2D otherwise, and a static image fallback if neither graphics context works.
- Keyboard-accessible controls, responsive layouts and reduced-motion handling.

## Project structure

- `index.html`: storefront and hamper builder.
- `styles.css`: responsive design system and component styling.
- `models.js`: geometry, camera, lighting, native WebGL renderer and CPU software renderer.
- `app.js`: gift catalogue, selection state, pricing, capacity validation, review and persistence.
- `assets/gifts.webp`: generated, original product imagery.
- `docs/RESEARCH.md`: research findings and design rationale.
- `tests/self-test.mjs`: dependency-free static and catalogue checks.

## Test

```bash
node tests/self-test.mjs
```

Manual desktop browser QA covered interactive 3D rendering on software graphics, rotate/drag, gift navigation, adding gifts, live totals, changing packaging/ribbon, category filtering, maximum capacity, note entry, review and saving. Hardware WebGL and actual mobile devices were not independently verified.

## Demo scope

Prices, gift descriptions, packaging and imagery are illustrative. No real inventory, checkout, payment, delivery, authentication or order fulfilment is connected. Saved hampers and notes use browser-local storage. This is an original prototype of the shopping experience, not a live commerce operation.


## Real-material studio upgrade
- Eight original, rotatable procedural 3D gift models use generated photographic fur, velvet, rose-petal, paper, oak, metal, ceramic and fabric material swatches. Both WebGL and the CPU renderer sample the material atlas. These are hand-modelled approximations, not scans of physical inventory.
- Adding an individual gift animates that item's placement into the layout. **Wrap gift** animates the box sides, cover, ribbon and bow; **Open gift** reverses the sequence. Reduced-motion preferences skip the longer motion.
- **Personalise a photo frame** accepts JPG, PNG and WebP up to 20 MB, crops to the frame aspect ratio and compresses a local JPEG. The result is a real 3D photo texture and appears in the review if the frame is included. It stays in the browser's local storage, never in the share URL, and can be removed or replaced. Saved hampers keep their own local copies.
- This is a concept store; there is no server-side photo upload, stock management or checkout.
