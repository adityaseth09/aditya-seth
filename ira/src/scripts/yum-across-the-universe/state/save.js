/**
 * Persistent save state for Yum Across the Universe!
 * Supports localStorage + portable YATU1: save codes.
 */
import { CHARACTER_MAP } from '../data/characters.js';
import { BASE_CUSTOM_SLOTS, MAX_CUSTOM_SLOTS } from '../data/shop.js';

export const SAVE_KEY = 'yatu.save.v1';
export const SAVE_VERSION = 1;

export function makeId(prefix = 'r') {
  return `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 9999).toString(36)}`;
}

export function createInitialState() {
  return {
    version: SAVE_VERSION,
    mode: 1, // 1 or 2 players
    players: {
      p1: { characterId: 'ira', x: 0.34, facing: 1 },
      p2: { characterId: 'myrah', x: 0.50, facing: -1 },
    },
    currentPlaceId: 'jp', // Start in Japan so Ira sees veg swaps right away!
    dietMode: 'all', // 'all' | 'no-meat' | 'no-veg'
    coins: 90,
    totalEarned: 90,
    dishesSold: 0,
    visitedPlaces: ['jp', 'moon', 'trappist-1e'],
    cookedDishIds: [],
    unlockedRecipeIds: [
      // Starter unlocked signature Earth, Moon & TRAPPIST-1e dishes
      'jp-ramen',
      'jp-sushi',
      'in-curry',
      'it-pizza',
      'mx-tacos',
      'fr-ratatouille',
      'ru-blini',
      'moon-mac',
      'alien-eyeball-goulash',
      'alien-booger-boba',
      'alien-slime-soup',
    ],
    customSlots: BASE_CUSTOM_SLOTS,
    customRecipes: [
      {
        id: 'custom-starter-1',
        name: 'Ira Rainbow Noodle Bowl',
        emoji: '🍜',
        base: 'noodles',
        protein: 'tofu',
        veggie: 'carrot',
        sauce: 'soy-sparkle',
        topping: 'star-cheese',
        color: '#df6aa8',
        hasMeat: false,
        hasVeg: true,
        hasSugar: false,
        price: 26,
      },
    ],
    ownedDecor: ['fairy-lights'],
    placedDecor: ['fairy-lights'],
    ownedOutfits: ['starter'],
    equippedOutfits: { p1: 'starter', p2: 'starter' },
    tasteTestsDone: 0,
    tasteTestHistory: [], // { placeId, dishName, quoteGood, quoteBad, ts }
    birthdaysCelebrated: 0,
    birthdayHistory: [], // { placeId, who, dessert, message, ts }
    roboSneezes: 0,
    stickers: ['crew-first', 'earth-jp', 'space-moon', 'space-trappist', 'kit-c1', 'sty-decor1'],
    dietSwapsUsed: [],
    openedStories: false,
    openedSayIt: false,
    switchedMusic: false,
    postcardsSaved: 0,
    muted: false,
    musicStyle: 'bubbly', // 'bubbly' | 'cozy' | 'sleepy' | 'space' | 'off'
    savedAt: Date.now(),
  };
}

export function sanitizeState(raw) {
  const base = createInitialState();
  if (!raw || typeof raw !== 'object') return base;
  const s = { ...base, ...raw };
  s.version = SAVE_VERSION;
  s.mode = raw.mode === 2 ? 2 : 1;
  s.players = {
    p1: {
      characterId: CHARACTER_MAP[raw.players?.p1?.characterId] ? raw.players.p1.characterId : 'ira',
      x: typeof raw.players?.p1?.x === 'number' ? Math.max(0.1, Math.min(0.9, raw.players.p1.x)) : 0.34,
      facing: raw.players?.p1?.facing === -1 ? -1 : 1,
    },
    p2: {
      characterId: CHARACTER_MAP[raw.players?.p2?.characterId] ? raw.players.p2.characterId : 'myrah',
      x: typeof raw.players?.p2?.x === 'number' ? Math.max(0.1, Math.min(0.9, raw.players.p2.x)) : 0.50,
      facing: raw.players?.p2?.facing === 1 ? 1 : -1,
    },
  };
  s.dietMode = ['all', 'no-meat', 'no-veg'].includes(raw.dietMode) ? raw.dietMode : 'all';
  s.coins = Number.isFinite(raw.coins) && raw.coins >= 0 ? Math.floor(raw.coins) : base.coins;
  s.totalEarned = Number.isFinite(raw.totalEarned) && raw.totalEarned >= 0 ? Math.floor(raw.totalEarned) : s.coins;
  s.dishesSold = Number.isFinite(raw.dishesSold) && raw.dishesSold >= 0 ? Math.floor(raw.dishesSold) : 0;
  s.customSlots = Number.isFinite(raw.customSlots)
    ? Math.max(BASE_CUSTOM_SLOTS, Math.min(MAX_CUSTOM_SLOTS, Math.floor(raw.customSlots)))
    : BASE_CUSTOM_SLOTS;
  s.visitedPlaces = Array.isArray(raw.visitedPlaces) ? [...new Set(raw.visitedPlaces)] : base.visitedPlaces;
  s.cookedDishIds = Array.isArray(raw.cookedDishIds) ? [...new Set(raw.cookedDishIds)] : [];
  s.unlockedRecipeIds = Array.isArray(raw.unlockedRecipeIds)
    ? [...new Set([...base.unlockedRecipeIds, ...raw.unlockedRecipeIds])]
    : base.unlockedRecipeIds;
  s.customRecipes = Array.isArray(raw.customRecipes) ? raw.customRecipes.slice(0, MAX_CUSTOM_SLOTS) : base.customRecipes;
  s.ownedDecor = Array.isArray(raw.ownedDecor) ? [...new Set(raw.ownedDecor)] : base.ownedDecor;
  s.placedDecor = Array.isArray(raw.placedDecor)
    ? raw.placedDecor.filter((id) => s.ownedDecor.includes(id))
    : s.ownedDecor;
  s.ownedOutfits = Array.isArray(raw.ownedOutfits)
    ? [...new Set(['starter', ...raw.ownedOutfits])]
    : ['starter'];
  s.equippedOutfits = {
    p1: s.ownedOutfits.includes(raw.equippedOutfits?.p1) ? raw.equippedOutfits.p1 : 'starter',
    p2: s.ownedOutfits.includes(raw.equippedOutfits?.p2) ? raw.equippedOutfits.p2 : 'starter',
  };
  s.tasteTestsDone = Number.isFinite(raw.tasteTestsDone) ? Math.max(0, Math.floor(raw.tasteTestsDone)) : 0;
  s.tasteTestHistory = Array.isArray(raw.tasteTestHistory) ? raw.tasteTestHistory.slice(0, 40) : [];
  s.birthdaysCelebrated = Number.isFinite(raw.birthdaysCelebrated) ? Math.max(0, Math.floor(raw.birthdaysCelebrated)) : 0;
  s.birthdayHistory = Array.isArray(raw.birthdayHistory) ? raw.birthdayHistory.slice(0, 40) : [];
  s.roboSneezes = Number.isFinite(raw.roboSneezes) ? Math.max(0, Math.floor(raw.roboSneezes)) : 0;
  s.stickers = Array.isArray(raw.stickers) ? [...new Set(raw.stickers)] : base.stickers;
  s.dietSwapsUsed = Array.isArray(raw.dietSwapsUsed) ? [...new Set(raw.dietSwapsUsed)] : [];
  s.openedStories = Boolean(raw.openedStories);
  s.openedSayIt = Boolean(raw.openedSayIt);
  s.switchedMusic = Boolean(raw.switchedMusic);
  s.postcardsSaved = Number.isFinite(raw.postcardsSaved) ? Math.max(0, Math.floor(raw.postcardsSaved)) : 0;
  s.muted = Boolean(raw.muted);
  s.musicStyle = ['bubbly', 'cozy', 'sleepy', 'space', 'off'].includes(raw.musicStyle) ? raw.musicStyle : 'bubbly';
  return s;
}

export function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createInitialState();
    return sanitizeState(JSON.parse(raw));
  } catch {
    return createInitialState();
  }
}

export function saveState(state) {
  try {
    state.savedAt = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors in private browsing
  }
}

export function exportSaveCode(state) {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
  return `YATU1:${btoa(bin)}`;
}

export function importSaveCode(code) {
  const trimmed = String(code || '').trim();
  if (!trimmed.startsWith('YATU1:')) throw new Error('Save code must start with YATU1:');
  const bin = atob(trimmed.slice(6));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  const json = new TextDecoder().decode(bytes);
  return sanitizeState(JSON.parse(json));
}
