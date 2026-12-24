/* Catalogue photo manifest. Values are filenames without .webp, relative to
   assets/photos/. Add matching right/back/left captures of the SAME product
   here when supplier photos are available. Never substitute a mirrored front. */
window.HSTORE_PRODUCT_PHOTOS = [
  { front:'teddy', original:'teddy-original' },
  { front:'roses', original:'roses-original' },
  { front:'chocolates', original:'chocolates-original' },
  { front:'perfume', original:'perfume-original' },
  { front:'candle', original:'candle-original' },
  { front:'mug', original:'mug-original' },
  { front:'frame', original:'frame-original' },
  { front:'letter', original:'letter-original' },
  { front:'postcard', original:'postcard-original', back:'postcard-back' }
];
