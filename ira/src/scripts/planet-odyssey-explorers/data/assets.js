/**
 * Optional custom drawing & sticker override registry.
 * Drawing on paper is 100% optional — crisp hand-drawn canvas art is built right in!
 * To add real scanned drawings later, drop PNGs in `public/planet-odyssey-explorers/`
 * (or set `window.__POE_ASSET_BASE__ = '/planet-odyssey-explorers/'` in Astro).
 */
export const ASSET_BASE =
  (typeof window !== 'undefined' && window.__POE_ASSET_BASE__) ||
  '/planet-odyssey-explorers/';

export const ASSET_OVERRIDES = {
  // Examples:
  // 'alien:classic': 'ira-green-alien.png',
  // 'rover': 'ira-rover.png',
  // 'shop:eyeball-juice': 'eyeball-juice.png',
};

const loadedImages = new Map();
const failedKeys = new Set();

export function preloadAssetOverrides() {
  for (const [key, filename] of Object.entries(ASSET_OVERRIDES)) {
    if (!filename || loadedImages.has(key) || failedKeys.has(key)) continue;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => loadedImages.set(key, img);
    img.onerror = () => failedKeys.add(key);
    img.src = filename.startsWith('http') || filename.startsWith('/') || filename.startsWith('data:')
      ? filename
      : `${ASSET_BASE}${filename}`;
  }
}

export function getOverrideImage(key) {
  return loadedImages.get(key) || null;
}
