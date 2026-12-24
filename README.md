# H-store — The Gift Studio

A Valentine gift storefront where visitors can build a custom hamper by selecting **real photographic product previews**, choosing packaging and ribbons, adding a private picture to a photographed wooden frame, and writing a personal note.

## Run locally

No installation, account, API key or runtime dependency is needed.

```bash
python -m http.server 8000
```

Open http://localhost:8000. This repository is a plain static site. For GitHub Pages, configure **Settings → Pages → Deploy from a branch → main / (root)**. GitHub Pages is not enabled automatically.

## Features

- Browse nine real-photograph gift products, filter by category, and inspect each isolated photograph or its source photograph. Pan and zoom in either view. Switch between front, right, back and left photographs with a flip animation, swipe or arrow keys. The vintage Valentine postcard includes real front and back scans of the same card. Other views show an honest “photo not available” message until a matching angle photograph is supplied.
- Compose your hamper in a photograph of a real box; gift placement and opening/closing wrapping transitions are animated. The preview includes three box sizes, five ribbons, quantity adjustment, capacity limits and live INR pricing.
- Personalise a frame using JPG, PNG or WebP (up to 20 MB). The picture is cropped into the actual photographed frame, previewed on-device and included in the local review.
- Start from three editable presets, add a recipient and note, save/reopen hampers, download a summary, or copy a share link that excludes personal photos, recipient names and messages.
- Responsive static HTML/CSS/JS, Canvas 2D photographic composition, static photo fallback, keyboard controls and reduced-motion support.

## Product angle photographs

In Preview gift, use Front, Right, Back or Left, or press Flip. The Product photos dialog accepts matching local JPG, PNG and WebP views of the same physical product; they are resized, stored separately on the current device, and not transmitted or included in hamper share links. Add official supplier angles to assets/photos/ and register their filenames in product-angles.js. This deployable manifest supports front, right, back, left and original photo names. Before production, replace sample photographs with verified supplier assets. The local photos change only the angle viewer, not the store catalogue or hamper composition.

## Photography and attribution

The catalogue uses licensed stock photographs, **not AI-created product graphics or stylised meshes**. Backgrounds were removed by manual image masking, and packaging is color-graded. The preview is an illustrative 2D composition, not a calibrated 3D model, scan or packing plan. Photographs are not verified H-store supplier inventory. Replace these assets with approved supplier photography before launching a real store.

See [Photo credits](credits.html) for the original source links, photographer names, and Pexels and CC BY-SA 2.0 licences. The two teddy assets (teddy.webp and teddy-original.webp) are CC BY-SA 2.0 derivative/resized photography attributed to Jonik. No affiliation with any photographer or stock platform is implied.

## Project structure

- `index.html`: storefront and hamper builder.
- `styles.css`: responsive design system.
- `product-angles.js`: catalogue photo filenames by product and angle.
- `models.js`: photo previews, canvas composition, packaging color grading and animation.
- `app.js`: gift catalogue, selection state, price/capacity validation, photo crop, review and persistence.
- `assets/photos/`: original and manually isolated photo assets.
- `credits.html`: image credits and licences.
- `docs/RESEARCH.md`: research and product direction.
- `tests/self-test.mjs`: dependency-free checks.

## Test

```bash
node tests/self-test.mjs
```

## Demo scope

Products, prices and packaging are illustrative. No real inventory, payment, delivery, authentication or order fulfilment is connected. Images uploaded for a custom frame stay in the browser's own local storage; they are not sent to a server or included in shared links. The preview is 2D, not an actual packing simulation.

## Product Lab — real photo-to-3D reconstruction

Open `dist/scan.html` from the Gift Studio's **Scan a product** link. Capture the same opaque product against a contrasting, plain backdrop. Four cardinal photos are required; four diagonal photos and a top photo improve the estimate. Use the mask preview and background-tolerance control to check segmentation. The browser carves a visual hull and builds an indexed triangulated surface, with projected and blended photo textures. WebGL2 provides view-dependent texture projection and a software z-buffer is available as a fallback. This is intentionally non-generative: unseen surfaces and concavities cannot be recovered accurately from silhouettes; precise photogrammetry or depth scanning is a separate capability.

Save your name, category, price, and reconstructed model locally (IndexedDB + catalogue metadata in localStorage), preview and orbit the model in the main Gift Studio, add its captured front image to the existing animated photo-based hamper arrangement, or export a textured GLB. Scan metadata and geometry are not shared across devices or by hamper links. Twelve local products can be managed via Product Lab. No backend or API key required.

The demonstration capture set is nine orthographic views rendered from Google Scanned Objects' physical teddy bear scan, not AI-generated product images: [Lovable Huggable Cuddly Boutique Teddy Bear Beige](https://huggingface.co/datasets/hugging-3d/gso-objects/tree/main/objects/Lovable_Huggable_Cuddly_Boutique_Teddy_Bear_Beige), Copyright 2020 Google LLC, CC BY 4.0. Resized and WebP encoded. Reconstruction uses the nine images, not the source model. See `dist/credits.html`.

Tests: `node tests/self-test.mjs` and `node tests/scan-test.mjs`.
