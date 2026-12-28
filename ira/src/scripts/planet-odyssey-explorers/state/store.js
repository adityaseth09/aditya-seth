import { CHARACTER_MAP } from '../data/characters.js';
import { WORLD_MAP, WEATHER_MODES, GRAVITY_MODES } from '../data/worlds.js';
import { ROOM_MAP } from '../data/rooms.js';
import { STICKER_MAP } from '../data/stickers.js';

export const SAVE_KEY = 'planetOdyssey.save.v1';
export const SAVE_VERSION = 1;

let seq = 100;
export function makeId(prefix = 'id') {
  seq += 1;
  return `${prefix}-${Date.now().toString(36)}-${seq}`;
}

export function createStarterBaseSlots(worldId) {
  if (worldId === 'mars') {
    return ['led-greenhouse', 'solar-panel', 'hub-dome', null, null, null];
  }
  return [null, null, 'hub-dome', null, null, null];
}

export function createInitialState() {
  return {
    version: SAVE_VERSION,
    mode: 1,
    currentWorldId: 'mars',
    viewMode: 'base', // 'base' | 'rover' | 'alien-base' | 'observatory' | 'room'
    currentRoomSlot: null,
    currentRoomId: null,
    coins: 80,
    resources: {
      ice: 4,
      rock: 6,
      crystal: 2,
      lettuce: 1,
    },
    players: {
      p1: { characterId: 'ira', x: 0.44, y: 0.80, facing: 1 },
      p2: { characterId: 'stella', x: 0.56, y: 0.80, facing: -1 },
    },
    bases: {
      mars: {
        slots: createStarterBaseSlots('mars'),
        lettuceProgress: 1.0, // First harvest ready right away so Ira can share with aliens!
      },
    },
    customPlanets: [],
    customIceCreams: [],
    visitedWorlds: ['mars'],
    weathersSeen: ['dust'],
    gasGiantsVisited: [],
    roverRuns: 0,
    lettuceHarvested: 0,
    alienFriendship: 0, // 0..3 -> 3 = Best Friends! (also instant at 1 lettuce share!)
    alienBefriended: false,
    alienUfoSpotted: true, // Friendly first sighting on Mars ridge right away!
    upgrades: {
      'rover-turbo': 0,
      'air-tank-xl': 0,
      'magnet-scoop': 0,
      'storm-shield-pro': 0,
    },
    souvenirs: [],
    bakeryBought: [],
    supernovaStagesSeen: [],
    supernovaEndingsSeen: [],
    sizeComparedPairs: [],
    stickers: ['planet:mars', 'base:hub-dome'],
    muted: false,
    musicStyle: 'silly',
    savedAt: Date.now(),
  };
}

export function getWorldById(state, id) {
  if (WORLD_MAP[id]) return WORLD_MAP[id];
  const custom = (state.customPlanets || []).find((p) => p.id === id);
  return custom || WORLD_MAP.mars;
}

export function ensureBaseForWorld(state, worldId) {
  if (!state.bases[worldId]) {
    state.bases[worldId] = {
      slots: createStarterBaseSlots(worldId),
      lettuceProgress: 0.5,
    };
  }
  return state.bases[worldId];
}

export function computeBaseStats(state, worldId) {
  const world = getWorldById(state, worldId);
  const base = ensureBaseForWorld(state, worldId);
  let air = 38;
  let power = 35;
  let water = 38;
  let greenhouseCount = 0;
  let hasTelescope = false;
  for (const roomId of base.slots) {
    const room = roomId ? ROOM_MAP[roomId] : null;
    if (!room) continue;
    air += room.effect.air;
    power += room.effect.power * (room.id === 'solar-panel' ? (world.sunPower || 1) : 1);
    water += room.effect.water;
    if (room.id === 'led-greenhouse') greenhouseCount += 1;
    if (room.id === 'telescope-deck') hasTelescope = true;
  }
  // Resources & shield upgrades give cozy bonus stability
  const shieldLv = state.upgrades?.['storm-shield-pro'] || 0;
  const weatherPenalty = (world.weather === 'dust' || world.weather === 'eclipse')
    ? Math.max(0, 12 - shieldLv * 6)
    : 0;
  power = Math.max(18, Math.min(100, Math.round(power - weatherPenalty)));
  air = Math.max(20, Math.min(100, Math.round(air)));
  water = Math.max(20, Math.min(100, Math.round(water + Math.min(20, state.resources.ice * 2))));
  return { air, power, water, greenhouseCount, hasTelescope };
}

export function unlockSticker(state, stickerId, onUnlock) {
  if (!stickerId || !STICKER_MAP[stickerId]) return false;
  if (state.stickers.includes(stickerId)) return false;
  state.stickers.push(stickerId);
  if (onUnlock) onUnlock(STICKER_MAP[stickerId]);
  if (state.stickers.length >= 30 && !state.stickers.includes('badge:master-odyssey-explorer')) {
    state.stickers.push('badge:master-odyssey-explorer');
    if (onUnlock) onUnlock(STICKER_MAP['badge:master-odyssey-explorer']);
  }
  return true;
}

export function checkAutoBadges(state, onUnlock) {
  const tryUnlock = (id) => unlockSticker(state, id, onUnlock);
  if (state.visitedWorlds.includes('europa') && state.visitedWorlds.includes('enceladus')) {
    tryUnlock('badge:ocean-scientist');
  }
  if (state.lettuceHarvested >= 3) tryUnlock('badge:first-space-farmer');
  if (state.gasGiantsVisited.length >= 2) tryUnlock('badge:gas-giant-pilot');
  if (state.visitedWorlds.includes('black-hole') && state.visitedWorlds.includes('black-hole-merger')) {
    tryUnlock('badge:gravity-stretcher');
  }
  if (state.weathersSeen.length >= 3) tryUnlock('badge:weather-watcher');
  if (state.visitedWorlds.length >= 6) tryUnlock('badge:warp-speed-pioneer');
  if (state.roverRuns >= 3) tryUnlock('badge:meteor-dodger');
  if (state.supernovaStagesSeen.length >= 3 && state.supernovaEndingsSeen.length >= 1) {
    tryUnlock('badge:stardust-kid');
  }
  if (state.customPlanets.length >= 1) tryUnlock('planet:first-created');
  if (state.customPlanets.length >= 3) tryUnlock('planet:master-world-maker');
  if (state.stickers.length >= 30) tryUnlock('badge:master-odyssey-explorer');
}

function clamp(v, lo, hi, fb) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : fb;
}

export function sanitizeState(raw) {
  const base = createInitialState();
  if (!raw || typeof raw !== 'object') return base;

  const validWeathers = new Set(WEATHER_MODES.map((w) => w.id));
  const validGravities = new Set(GRAVITY_MODES.map((g) => g.id));

  const customPlanets = Array.isArray(raw.customPlanets)
    ? raw.customPlanets
        .filter((p) => p && typeof p.id === 'string' && typeof p.name === 'string')
        .map((p) => ({
          id: p.id,
          name: p.name.slice(0, 26),
          icon: p.icon || '🪐',
          category: 'custom',
          viewType: 'base',
          baseKind: p.baseKind === 'skypod' ? 'skypod' : 'ground',
          planetColor: typeof p.planetColor === 'string' ? p.planetColor : '#df6aa8',
          accentColor: typeof p.accentColor === 'string' ? p.accentColor : '#ffd86b',
          skyTop: typeof p.skyTop === 'string' ? p.skyTop : '#19143a',
          skyBottom: typeof p.skyBottom === 'string' ? p.skyBottom : '#6c3880',
          groundColor: typeof p.groundColor === 'string' ? p.groundColor : '#94578e',
          groundEdge: typeof p.groundEdge === 'string' ? p.groundEdge : '#f7b2db',
          rings: Boolean(p.rings),
          ringColor: typeof p.ringColor === 'string' ? p.ringColor : '#ffe9a8',
          gravity: validGravities.has(p.gravity) ? p.gravity : 'floaty',
          weather: validWeathers.has(p.weather) ? p.weather : 'diamonds',
          stickerId: 'planet:first-created',
          diameterKm: 9500,
          sunPower: 1.0,
          fact: 'A brand-new planet designed by Ira & friends inside Planet Odyssey Explorers!',
          tagline: 'Custom-made world!',
        }))
    : [];

  const bases = {};
  if (raw.bases && typeof raw.bases === 'object') {
    for (const [wid, b] of Object.entries(raw.bases)) {
      if (b && Array.isArray(b.slots)) {
        const slots = Array.from({ length: 6 }, (_, i) => {
          const rid = b.slots[i];
          return rid && ROOM_MAP[rid] ? rid : null;
        });
        bases[wid] = {
          slots,
          lettuceProgress: clamp(b.lettuceProgress, 0, 1, 0.5),
        };
      }
    }
  }
  if (!bases.mars) bases.mars = base.bases.mars;

  const p1 = raw.players?.p1 || {};
  const p2 = raw.players?.p2 || {};
  const rawRoomSlot = Number.isInteger(raw.currentRoomSlot) && raw.currentRoomSlot >= 0 && raw.currentRoomSlot < 5
    ? raw.currentRoomSlot
    : null;
  const rawRoomId = raw.currentRoomId && ROOM_MAP[raw.currentRoomId] ? raw.currentRoomId : null;
  const validViewMode = ['base', 'rover', 'alien-base', 'observatory', 'room'].includes(raw.viewMode)
    ? (raw.viewMode === 'room' && !rawRoomId ? 'base' : raw.viewMode)
    : 'base';
  const next = {
    version: SAVE_VERSION,
    mode: raw.mode === 2 ? 2 : 1,
    currentWorldId: typeof raw.currentWorldId === 'string' ? raw.currentWorldId : 'mars',
    viewMode: validViewMode,
    currentRoomSlot: validViewMode === 'room' ? rawRoomSlot : null,
    currentRoomId: validViewMode === 'room' ? rawRoomId : null,
    coins: Math.floor(clamp(raw.coins, 0, 99_999_999, 80)),
    resources: {
      ice: Math.floor(clamp(raw.resources?.ice, 0, 9999, 4)),
      rock: Math.floor(clamp(raw.resources?.rock, 0, 9999, 6)),
      crystal: Math.floor(clamp(raw.resources?.crystal, 0, 9999, 2)),
      lettuce: Math.floor(clamp(raw.resources?.lettuce, 0, 999, 1)),
    },
    players: {
      p1: {
        characterId: CHARACTER_MAP[p1.characterId] ? p1.characterId : 'ira',
        x: clamp(p1.x, 0.08, 0.92, 0.44),
        y: clamp(p1.y, 0.60, 0.92, 0.80),
        facing: p1.facing === -1 ? -1 : 1,
      },
      p2: {
        characterId: CHARACTER_MAP[p2.characterId] ? p2.characterId : 'stella',
        x: clamp(p2.x, 0.08, 0.92, 0.56),
        y: clamp(p2.y, 0.60, 0.92, 0.80),
        facing: p2.facing === -1 ? -1 : 1,
      },
    },
    bases,
    customPlanets,
    customIceCreams: Array.isArray(raw.customIceCreams) ? raw.customIceCreams.slice(-16) : [],
    visitedWorlds: Array.isArray(raw.visitedWorlds) ? [...new Set(raw.visitedWorlds)] : ['mars'],
    weathersSeen: Array.isArray(raw.weathersSeen) ? [...new Set(raw.weathersSeen)] : ['dust'],
    gasGiantsVisited: Array.isArray(raw.gasGiantsVisited) ? [...new Set(raw.gasGiantsVisited)] : [],
    roverRuns: Math.floor(clamp(raw.roverRuns, 0, 9999, 0)),
    lettuceHarvested: Math.floor(clamp(raw.lettuceHarvested, 0, 9999, 0)),
    alienFriendship: Math.floor(clamp(raw.alienFriendship, 0, 3, 0)),
    alienBefriended: Boolean(raw.alienBefriended),
    alienUfoSpotted: raw.alienUfoSpotted !== false,
    upgrades: {
      'rover-turbo': Math.floor(clamp(raw.upgrades?.['rover-turbo'], 0, 3, 0)),
      'air-tank-xl': Math.floor(clamp(raw.upgrades?.['air-tank-xl'], 0, 3, 0)),
      'magnet-scoop': Math.floor(clamp(raw.upgrades?.['magnet-scoop'], 0, 2, 0)),
      'storm-shield-pro': Math.floor(clamp(raw.upgrades?.['storm-shield-pro'], 0, 2, 0)),
    },
    souvenirs: Array.isArray(raw.souvenirs) ? [...new Set(raw.souvenirs)] : [],
    bakeryBought: Array.isArray(raw.bakeryBought) ? [...new Set(raw.bakeryBought)] : [],
    supernovaStagesSeen: Array.isArray(raw.supernovaStagesSeen) ? [...new Set(raw.supernovaStagesSeen)] : [],
    supernovaEndingsSeen: Array.isArray(raw.supernovaEndingsSeen) ? [...new Set(raw.supernovaEndingsSeen)] : [],
    sizeComparedPairs: Array.isArray(raw.sizeComparedPairs) ? [...new Set(raw.sizeComparedPairs)] : [],
    stickers: Array.isArray(raw.stickers)
      ? [...new Set(raw.stickers.filter((s) => typeof s === 'string' && STICKER_MAP[s]))]
      : ['planet:mars', 'base:hub-dome'],
    muted: Boolean(raw.muted),
    musicStyle: raw.musicStyle === 'cozy' ? 'cozy' : 'silly',
    savedAt: Number.isFinite(raw.savedAt) ? raw.savedAt : Date.now(),
  };
  return next;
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
    // Ignore storage quota / private mode
  }
}

export function exportSaveCode(state) {
  saveState(state);
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return `ODYSSEY1:${btoa(binary)}`;
}

export function importSaveCode(code) {
  const trimmed = String(code || '').trim();
  if (!trimmed) return { ok: false, error: 'Paste a save code first!' };
  try {
    const body = trimmed.startsWith('ODYSSEY1:') ? trimmed.slice(9) : trimmed;
    const binary = atob(body.replace(/\s+/g, ''));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.stickers)) {
      return { ok: false, error: "That code doesn't look like a Planet Odyssey Explorers save." };
    }
    const next = sanitizeState(parsed);
    saveState(next);
    return { ok: true, state: next };
  } catch {
    return { ok: false, error: "Couldn't read that save code — make sure you copied all of it!" };
  }
}
