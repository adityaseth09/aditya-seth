import { SHOP_SEEDS, HYBRID_SEEDS } from '../data/seeds.js';
import { PET_LIST } from '../data/eggs.js';

/**
 * Exact 40-stamp Crayon Sticker Book (zero quests, pure joyful collection!):
 *   15 regular crops + 3 secret hybrids + 8 helper pets + 14 trait/moment stamps = 40.
 */
export const SPECIAL_STICKERS = [
  { id: 'trait:first-giant', label: 'Giant Crop!', icon: '🏆', group: 'traits' },
  { id: 'trait:rainbow-dewed', label: 'Rainbow-Dewed', icon: '🌈', group: 'traits' },
  { id: 'trait:golden', label: 'Golden Glow', icon: '✨', group: 'traits' },
  { id: 'trait:frosted', label: 'Frosted Chill', icon: '❄️', group: 'traits' },
  { id: 'trait:double-mutation', label: 'Double Trait!', icon: '💫', group: 'traits' },
  { id: 'trait:triple-mutation', label: 'Triple Trait!', icon: '🌟', group: 'traits' },
  { id: 'trait:mega-giant-combo', label: 'Giant Combo!', icon: '🎉', group: 'traits' },
  { id: 'moment:first-egg', label: 'Egg Hatched!', icon: '🐣', group: 'traits' },
  { id: 'moment:pet-love', label: 'Pet Cuddle', icon: '💖', group: 'traits' },
  { id: 'moment:well-refill', label: 'Well Splash', icon: '💧', group: 'traits' },
  { id: 'moment:first-expand', label: 'Bigger Garden', icon: '🗺️', group: 'traits' },
  { id: 'moment:first-decor', label: 'Decorator!', icon: '🪑', group: 'traits' },
  { id: 'moment:coop-splash', label: 'Co-op Giggle', icon: '🤭', group: 'traits' },
  { id: 'moment:postcard', label: 'Postcard Pro', icon: '📸', group: 'traits' },
];

export const ALL_STICKERS = [
  ...SHOP_SEEDS.map((s) => ({
    id: `crop:${s.id}`,
    seedId: s.id,
    label: s.name,
    rarity: s.rarity,
    group: 'crops',
    secret: false,
  })),
  ...HYBRID_SEEDS.map((s) => ({
    id: `hybrid:${s.id}`,
    seedId: s.id,
    label: s.name,
    rarity: 'Secret',
    group: 'hybrids',
    secret: true,
  })),
  ...PET_LIST.map((p) => ({
    id: `pet:${p.id}`,
    species: p.id,
    label: p.name,
    group: 'pets',
    secret: false,
  })),
  ...SPECIAL_STICKERS,
];

export const TOTAL_STICKERS = ALL_STICKERS.length; // 40

/**
 * Stamps a sticker if not already earned. Returns the sticker object if newly stamped.
 */
export function stampSticker(state, stickerId) {
  if (!state.stickers) state.stickers = [];
  if (state.stickers.includes(stickerId)) return null;
  const meta = ALL_STICKERS.find((s) => s.id === stickerId);
  if (!meta) return null;
  state.stickers.push(stickerId);
  return meta;
}

export function getStickerProgress(state) {
  const valid = new Set(ALL_STICKERS.map((s) => s.id));
  const earned = (state.stickers || []).filter((id) => valid.has(id)).length;
  return { earned, total: TOTAL_STICKERS };
}
