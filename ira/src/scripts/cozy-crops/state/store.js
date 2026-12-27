import { SHOP_SEEDS, SEED_MAP } from '../data/seeds.js';
import { CHARACTER_MAP } from '../data/characters.js';
import { EGG_MAP, PETS } from '../data/eggs.js';
import { DECORATIONS, DECORATION_MAP } from '../data/decorations.js';
import { EXPANSIONS, getExpansion } from '../data/expansions.js';
import { createInitialWeather, WEATHER_SEQUENCE } from './weather.js';

export const SAVE_KEY = 'cozyCrops.save.v1';
export const SAVE_VERSION = 1;
export const SPARKLE_DEAL_MS = 180_000; // 3 minutes

let nextIdCounter = 100;
export function makeId(prefix = 'id') {
  nextIdCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${nextIdCounter}`;
}

export function pickRandomSparkleDeal() {
  const seedOptions = SHOP_SEEDS.map((s) => ({ targetType: 'seed', targetId: s.id }));
  const decorOptions = DECORATIONS.map((d) => ({ targetType: 'decor', targetId: d.id }));
  const all = [...seedOptions, ...decorOptions];
  const pick = all[Math.floor(Math.random() * all.length)];
  const dealKind = Math.random() < 0.5 ? '25-off' : '2-for-1';
  return {
    ...pick,
    dealKind,
    remainingMs: SPARKLE_DEAL_MS,
  };
}

export function createInitialState() {
  return {
    version: SAVE_VERSION,
    coins: 60,
    gardenLevel: 0,
    mode: 1,
    players: {
      p1: {
        characterId: 'ira',
        selectedSeedId: 'daisy',
        waterPercent: 100,
        x: 4.5,
        y: 3.5,
        facing: 1,
      },
      p2: {
        characterId: 'stella',
        selectedSeedId: 'carrot',
        waterPercent: 100,
        x: 5.5,
        y: 3.5,
        facing: -1,
      },
    },
    inventory: {
      seeds: {
        daisy: 4,
        carrot: 2,
        cauliflower: 1,
      },
      decorations: {},
      harvestBasket: [],
    },
    // Give 2 joyful starter plants so kids immediately see growth + watering board!
    plants: [
      {
        id: 'starter-daisy',
        seedId: 'daisy',
        x: 2,
        y: 3,
        growth: 1.0,
        sizeLevel: 1,
        mutations: [],
        needsWater: false,
        locked: false,
        wateredAt: Date.now(),
        lastWateredBy: null,
        lastWateredMs: 0,
        sparkleBoostUntil: 0,
        wobbleTimer: 0,
        wobbleDir: 1,
      },
      {
        id: 'starter-carrot',
        seedId: 'carrot',
        x: 7,
        y: 3,
        growth: 0.45,
        sizeLevel: 0,
        mutations: [],
        needsWater: true,
        locked: false,
        wateredAt: 0,
        lastWateredBy: null,
        lastWateredMs: 0,
        sparkleBoostUntil: 0,
        wobbleTimer: 0,
        wobbleDir: 1,
      },
    ],
    eggs: [],
    pets: [],
    decorations: [
      { id: 'starter-sign', type: 'signpost', x: 1, y: 1 },
    ],
    weather: createInitialWeather(),
    sparkleDeal: pickRandomSparkleDeal(),
    stickers: ['crop:daisy'],
    muted: false,
    savedAt: Date.now(),
  };
}

function clamp(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export function sanitizeState(raw) {
  const base = createInitialState();
  if (!raw || typeof raw !== 'object') return base;

  const gardenLevel = Math.floor(clamp(raw.gardenLevel, 0, EXPANSIONS.length - 1, 0));
  const exp = getExpansion(gardenLevel);

  const sanitizePlayer = (p, fallback) => {
    const src = p && typeof p === 'object' ? p : {};
    return {
      characterId: CHARACTER_MAP[src.characterId] ? src.characterId : fallback.characterId,
      selectedSeedId: SEED_MAP[src.selectedSeedId] ? src.selectedSeedId : fallback.selectedSeedId,
      waterPercent: Math.round(clamp(src.waterPercent, 0, 100, fallback.waterPercent)),
      x: clamp(src.x, 0.4, exp.cols - 0.4, fallback.x),
      y: clamp(src.y, 0.4, exp.rows - 0.4, fallback.y),
      facing: src.facing === -1 ? -1 : 1,
    };
  };

  const seeds = {};
  if (raw.inventory && raw.inventory.seeds && typeof raw.inventory.seeds === 'object') {
    for (const [k, v] of Object.entries(raw.inventory.seeds)) {
      if (SEED_MAP[k]) {
        const count = Math.floor(clamp(v, 0, 9999, 0));
        if (count > 0) seeds[k] = count;
      }
    }
  } else {
    Object.assign(seeds, base.inventory.seeds);
  }

  const ownedDecor = {};
  if (raw.inventory && raw.inventory.decorations && typeof raw.inventory.decorations === 'object') {
    for (const [k, v] of Object.entries(raw.inventory.decorations)) {
      if (DECORATION_MAP[k]) {
        const count = Math.floor(clamp(v, 0, 999, 0));
        if (count > 0) ownedDecor[k] = count;
      }
    }
  }

  const basket = Array.isArray(raw.inventory?.harvestBasket)
    ? raw.inventory.harvestBasket
        .filter((item) => item && SEED_MAP[item.seedId])
        .map((item) => ({
          id: typeof item.id === 'string' ? item.id : makeId('h'),
          seedId: item.seedId,
          sizeLevel: Math.floor(clamp(item.sizeLevel, 1, 4, 1)),
          mutations: Array.isArray(item.mutations)
            ? [...new Set(item.mutations.filter((m) => m === 'rainbow' || m === 'golden' || m === 'frosted'))]
            : [],
          locked: Boolean(item.locked),
        }))
    : [];

  const plants = Array.isArray(raw.plants)
    ? raw.plants
        .filter((pl) => pl && SEED_MAP[pl.seedId])
        .map((pl) => {
          const growth = clamp(pl.growth, 0, 4.0, 0);
          return {
            id: typeof pl.id === 'string' ? pl.id : makeId('p'),
            seedId: pl.seedId,
            x: Math.floor(clamp(pl.x, 0, exp.cols - 1, 0)),
            y: Math.floor(clamp(pl.y, 0, exp.rows - 1, 0)),
            growth,
            sizeLevel: Math.floor(clamp(pl.sizeLevel, 0, 4, Math.floor(growth))),
            mutations: Array.isArray(pl.mutations)
              ? [...new Set(pl.mutations.filter((m) => m === 'rainbow' || m === 'golden' || m === 'frosted'))]
              : [],
            needsWater: Boolean(pl.needsWater),
            locked: Boolean(pl.locked),
            wateredAt: Number.isFinite(pl.wateredAt) ? pl.wateredAt : 0,
            lastWateredBy: pl.lastWateredBy === 'p1' || pl.lastWateredBy === 'p2' ? pl.lastWateredBy : null,
            lastWateredMs: 0,
            sparkleBoostUntil: 0,
            wobbleTimer: 0,
            wobbleDir: 1,
          };
        })
    : [];

  const eggs = Array.isArray(raw.eggs)
    ? raw.eggs
        .filter((e) => e && EGG_MAP[e.eggType])
        .map((e) => ({
          id: typeof e.id === 'string' ? e.id : makeId('e'),
          eggType: e.eggType,
          hatchRemainingMs: clamp(e.hatchRemainingMs, 0, 60_000, 60_000),
        }))
    : [];

  const pets = Array.isArray(raw.pets)
    ? raw.pets
        .filter((pet) => pet && PETS[pet.species])
        .map((pet) => ({
          id: typeof pet.id === 'string' ? pet.id : makeId('pet'),
          species: pet.species,
          x: clamp(pet.x, 0.5, exp.cols - 0.5, exp.cols / 2),
          y: clamp(pet.y, 0.5, exp.rows - 0.5, exp.rows / 2),
          targetX: clamp(pet.x, 0.5, exp.cols - 0.5, exp.cols / 2),
          targetY: clamp(pet.y, 0.5, exp.rows - 0.5, exp.rows / 2),
          cooldownMs: clamp(pet.cooldownMs, 0, 30_000, 8_000),
          petCoinCooldownMs: clamp(pet.petCoinCooldownMs, 0, 60_000, 0),
          flipTimer: 0,
          happyTimer: 0,
          facing: 1,
        }))
    : [];

  const decorations = Array.isArray(raw.decorations)
    ? raw.decorations
        .filter((d) => d && DECORATION_MAP[d.type])
        .map((d) => ({
          id: typeof d.id === 'string' ? d.id : makeId('d'),
          type: d.type,
          x: Math.floor(clamp(d.x, 0, exp.cols - 1, 0)),
          y: Math.floor(clamp(d.y, 0, exp.rows - 1, 0)),
        }))
    : [];

  let weather = createInitialWeather();
  if (raw.weather && typeof raw.weather === 'object') {
    const idx = Math.floor(clamp(raw.weather.phaseIndex, 0, WEATHER_SEQUENCE.length - 1, 0));
    const entry = WEATHER_SEQUENCE[idx];
    weather = {
      phaseIndex: idx,
      phase: entry.phase,
      timerRemainingMs: clamp(raw.weather.timerRemainingMs, 1000, entry.durationMs, entry.durationMs),
    };
  }

  let sparkleDeal = pickRandomSparkleDeal();
  if (raw.sparkleDeal && typeof raw.sparkleDeal === 'object') {
    const validSeed = raw.sparkleDeal.targetType === 'seed' && SEED_MAP[raw.sparkleDeal.targetId] && !SEED_MAP[raw.sparkleDeal.targetId].hybridOnly;
    const validDecor = raw.sparkleDeal.targetType === 'decor' && DECORATION_MAP[raw.sparkleDeal.targetId];
    if (validSeed || validDecor) {
      sparkleDeal = {
        targetType: raw.sparkleDeal.targetType,
        targetId: raw.sparkleDeal.targetId,
        dealKind: raw.sparkleDeal.dealKind === '2-for-1' ? '2-for-1' : '25-off',
        remainingMs: clamp(raw.sparkleDeal.remainingMs, 1000, SPARKLE_DEAL_MS, SPARKLE_DEAL_MS),
      };
    }
  }

  return {
    version: SAVE_VERSION,
    coins: Math.floor(clamp(raw.coins, 0, 99_999_999, 60)),
    gardenLevel,
    mode: raw.mode === 2 ? 2 : 1,
    players: {
      p1: sanitizePlayer(raw.players?.p1, base.players.p1),
      p2: sanitizePlayer(raw.players?.p2, base.players.p2),
    },
    inventory: {
      seeds,
      decorations: ownedDecor,
      harvestBasket: basket,
    },
    plants,
    eggs,
    pets,
    decorations,
    weather,
    sparkleDeal,
    stickers: Array.isArray(raw.stickers)
      ? [...new Set(raw.stickers.filter((s) => typeof s === 'string'))]
      : [],
    muted: Boolean(raw.muted),
    savedAt: Number.isFinite(raw.savedAt) ? raw.savedAt : Date.now(),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    return sanitizeState(parsed);
  } catch {
    return createInitialState();
  }
}

export function saveState(state) {
  try {
    state.savedAt = Date.now();
    // Strip transient runtime-only fields before persisting cleanly
    const payload = {
      version: SAVE_VERSION,
      coins: state.coins,
      gardenLevel: state.gardenLevel,
      mode: state.mode,
      players: {
        p1: {
          characterId: state.players.p1.characterId,
          selectedSeedId: state.players.p1.selectedSeedId,
          waterPercent: Math.round(state.players.p1.waterPercent),
          x: Number(state.players.p1.x.toFixed(2)),
          y: Number(state.players.p1.y.toFixed(2)),
          facing: state.players.p1.facing,
        },
        p2: {
          characterId: state.players.p2.characterId,
          selectedSeedId: state.players.p2.selectedSeedId,
          waterPercent: Math.round(state.players.p2.waterPercent),
          x: Number(state.players.p2.x.toFixed(2)),
          y: Number(state.players.p2.y.toFixed(2)),
          facing: state.players.p2.facing,
        },
      },
      inventory: state.inventory,
      plants: state.plants.map((pl) => ({
        id: pl.id,
        seedId: pl.seedId,
        x: pl.x,
        y: pl.y,
        growth: Number(pl.growth.toFixed(3)),
        sizeLevel: pl.sizeLevel,
        mutations: pl.mutations,
        needsWater: pl.needsWater,
        locked: pl.locked,
        wateredAt: pl.wateredAt,
        lastWateredBy: pl.lastWateredBy,
      })),
      eggs: state.eggs.map((e) => ({
        id: e.id,
        eggType: e.eggType,
        hatchRemainingMs: Math.round(e.hatchRemainingMs),
      })),
      pets: state.pets.map((pet) => ({
        id: pet.id,
        species: pet.species,
        x: Number(pet.x.toFixed(2)),
        y: Number(pet.y.toFixed(2)),
        cooldownMs: Math.round(pet.cooldownMs),
        petCoinCooldownMs: Math.round(pet.petCoinCooldownMs || 0),
      })),
      decorations: state.decorations,
      weather: {
        phaseIndex: state.weather.phaseIndex,
        phase: state.weather.phase,
        timerRemainingMs: Math.round(state.weather.timerRemainingMs),
      },
      sparkleDeal: state.sparkleDeal,
      stickers: state.stickers,
      muted: state.muted,
      savedAt: state.savedAt,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / private browsing errors gracefully
  }
}

/** Encode current save into a portable base64 JSON string (zero backend!). */
export function exportSaveCode(state) {
  saveState(state);
  const json = localStorage.getItem(SAVE_KEY) || JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `COZY1:${btoa(binary)}`;
}

/** Validate & decode a pasted save code into a clean sanitized game state. */
export function importSaveCode(code) {
  const trimmed = String(code || '').trim();
  if (!trimmed) {
    return { ok: false, error: 'Paste a save code first!' };
  }
  try {
    const body = trimmed.startsWith('COZY1:') ? trimmed.slice(6) : trimmed;
    const binary = atob(body.replace(/\s+/g, ''));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object' || !('coins' in parsed) || !Array.isArray(parsed.plants)) {
      return { ok: false, error: "That code doesn't look like a Cozy Crops save." };
    }
    const nextState = sanitizeState(parsed);
    saveState(nextState);
    return { ok: true, state: nextState };
  } catch {
    return { ok: false, error: "Couldn't read that save code. Check that you copied all of it!" };
  }
}
