/**
 * Custom art & sticker override registry.
 *
 * Drop Ira's real scanned/photographed drawings into `public/cozy-crops/`
 * (or set `window.__COZY_CROPS_ASSET_BASE__ = '/cozy-crops/'` in Astro).
 * Every entry automatically renders with a white die-cut sticker outline
 * and soft drop shadow. Missing images fall back seamlessly to crisp
 * hand-drawn canvas vector art.
 */
export const ASSET_BASE =
  (typeof window !== 'undefined' && window.__COZY_CROPS_ASSET_BASE__) ||
  '/cozy-crops/';

export const ASSET_OVERRIDES = {
  // Ira's handmade red tulip sticker (active right away; falls back cleanly until dropped in)
  'crop:red-tulip': 'ira-red-tulip.png',

  // Add more real scanned drawings anytime — examples:
  // 'char:stella': 'stella-drawing.png',
  // 'char:ira': 'ira-drawing.png',
  // 'crop:pizza': 'pizza-sticker.png',
  // 'crop:cotton-candy': 'cotton-candy-sticker.png',
  // 'pet:dog': 'pet-dog-sticker.png',
  // 'decor:signpost': 'signpost-drawing.png',
};

const loadedImages = new Map();
const failedKeys = new Set();

export function preloadAssetOverrides() {
  for (const [key, filename] of Object.entries(ASSET_OVERRIDES)) {
    if (!filename || loadedImages.has(key) || failedKeys.has(key)) continue;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      loadedImages.set(key, img);
    };
    img.onerror = () => {
      failedKeys.add(key);
    };
    img.src = filename.startsWith('http') || filename.startsWith('/') || filename.startsWith('data:')
      ? filename
      : `${ASSET_BASE}${filename}`;
  }
}

/** Returns the loaded HTMLImageElement for an override key, or null to trigger fallback art. */
export function getOverrideImage(key) {
  return loadedImages.get(key) || null;
}
