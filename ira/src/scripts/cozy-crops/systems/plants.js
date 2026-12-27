import { SEED_MAP, computeCropValue, formatCropDisplayName } from '../data/seeds.js';
import { HYBRID_RECIPES } from '../data/hybrids.js';
import { DECORATION_MAP } from '../data/decorations.js';
import { getExpansion } from '../data/expansions.js';
import { makeId } from '../state/store.js';
import { stampSticker } from '../state/stickers.js';

export const WATER_PER_PLANT = 3; // 100 -> 97 -> 94...
export const WATER_PER_SPLASH = 1; // 1% water for goofy co-op splash fight!
export const GROW_ALL_COST = 100; // Ira's "Grow All" button!

export function growAllPlants(state, events) {
  const growable = state.plants.filter((p) => p.sizeLevel < 4 || p.needsWater);
  if (!growable.length) {
    events.emitToast(state.plants.length ? 'All your plants are already GIANT! 🌟' : 'Plant some seeds first! 🌱');
    events.playSound('error');
    return false;
  }
  if (state.coins < GROW_ALL_COST) {
    events.emitToast(`Need ${GROW_ALL_COST - state.coins} more coins for Grow All! 🪙`);
    events.playSound('error');
    return false;
  }
  state.coins -= GROW_ALL_COST;
  let grewCount = 0;
  for (const pl of state.plants) {
    if (pl.needsWater) {
      pl.needsWater = false;
      pl.wateredAt = Date.now();
    }
    if (pl.sizeLevel < 4) {
      advanceGrowth(state, pl, 1.0, events);
      pl.wobbleTimer = 0.65;
      pl.wobbleDir = Math.random() < 0.5 ? 1 : -1;
      events.emitParticles(pl.x + 0.5, pl.y + 0.4, '#8ce88c', 8);
      grewCount += 1;
    }
  }
  const exp = getExpansion(state.gardenLevel);
  events.emitConfetti(exp.cols / 2, exp.rows / 2, 30);
  events.emitToast(`🌱 Grow All! Watered & grew ${grewCount || growable.length} plant(s) +1 size!`);
  events.playSound('hybridDiscover');
  events.saveSoon();
  return true;
}

export function getMainWellPos(state) {
  const exp = getExpansion(state.gardenLevel);
  return { x: exp.cols / 2, y: -0.58, radius: 1.35 };
}

export function isTileOccupied(state, tx, ty) {
  if (state.plants.some((p) => p.x === tx && p.y === ty)) return true;
  if (state.decorations.some((d) => d.x === tx && d.y === ty)) return true;
  return false;
}

export function getPlantAt(state, tx, ty) {
  return state.plants.find((p) => p.x === tx && p.y === ty) || null;
}

export function getDecorationAt(state, tx, ty) {
  return state.decorations.find((d) => d.x === tx && d.y === ty) || null;
}

/**
 * Checks main Garden Well plus any placed Duck Pond or Mini Wishing Well decorations.
 */
export function findNearbyRefill(state, px, py) {
  const main = getMainWellPos(state);
  if (Math.hypot(px - main.x, py - main.y) <= main.radius) {
    return { x: main.x, y: main.y, name: 'Garden Well' };
  }
  for (const d of state.decorations) {
    const meta = DECORATION_MAP[d.type];
    if (!meta || !meta.isWaterRefill) continue;
    const dx = d.x + 0.5;
    const dy = d.y + 0.5;
    if (Math.hypot(px - dx, py - dy) <= 1.25) {
      return { x: dx, y: dy, name: meta.name };
    }
  }
  return null;
}

export function awardMutation(state, plant, mutationId, events) {
  if (plant.mutations.includes(mutationId)) return false;
  plant.mutations.push(mutationId);
  const seed = SEED_MAP[plant.seedId];
  events.emitFloat(plant.x + 0.5, plant.y + 0.1,
    mutationId === 'rainbow' ? '🌈 Rainbow-Dewed!' :
    mutationId === 'golden' ? '✨ GOLDEN!' : '❄️ Frosted!',
    mutationId === 'golden' ? '#e89c00' : mutationId === 'frosted' ? '#3699c9' : '#d64eb8'
  );
  events.emitParticles(plant.x + 0.5, plant.y + 0.4,
    mutationId === 'golden' ? '#ffd43b' : mutationId === 'frosted' ? '#a6e9ff' : '#ff85d0', 12
  );

  // Stamp mutation stickers
  const traitId = mutationId === 'rainbow' ? 'trait:rainbow-dewed'
    : mutationId === 'golden' ? 'trait:golden' : 'trait:frosted';
  const s1 = stampSticker(state, traitId);
  if (s1) events.onSticker(s1);

  if (plant.mutations.length >= 2) {
    const s2 = stampSticker(state, 'trait:double-mutation');
    if (s2) events.onSticker(s2);
  }
  if (plant.mutations.length >= 3) {
    const s3 = stampSticker(state, 'trait:triple-mutation');
    if (s3) events.onSticker(s3);
  }
  checkGiantCombo(state, plant, events);
  if (seed) {
    events.playSound('dealChime');
  }
  return true;
}

function checkGiantCombo(state, plant, events) {
  if (plant.sizeLevel >= 4 && plant.mutations.length >= 2) {
    const s = stampSticker(state, 'trait:mega-giant-combo');
    if (s) events.onSticker(s);
    events.emitConfetti(plant.x + 0.5, plant.y + 0.2, 34);
    events.emitFloat(
      plant.x + 0.5,
      plant.y - 0.35,
      `🎉 ${formatCropDisplayName(plant.seedId, plant.sizeLevel, plant.mutations)}!`,
      '#e04a4a',
      true
    );
    events.playSound('giantCombo');
  }
}

export function onPlantSizeIncreased(state, plant, events) {
  const seed = SEED_MAP[plant.seedId];
  if (!seed) return;

  if (plant.sizeLevel >= 1) {
    const stickerId = seed.hybridOnly ? `hybrid:${seed.id}` : `crop:${seed.id}`;
    const s = stampSticker(state, stickerId);
    if (s) events.onSticker(s);
  }
  if (plant.sizeLevel === 4) {
    const s = stampSticker(state, 'trait:first-giant');
    if (s) events.onSticker(s);
    plant.wobbleTimer = 0.9;
    plant.wobbleDir = 1;
    events.emitConfetti(plant.x + 0.5, plant.y + 0.2, 22);
    events.emitFloat(plant.x + 0.5, plant.y - 0.2, `GIANT ${seed.name}!`, '#d96b00', true);
    events.playSound('giantCombo');
    checkGiantCombo(state, plant, events);
  } else if (plant.sizeLevel >= 1) {
    events.emitParticles(plant.x + 0.5, plant.y + 0.4, '#8ce88c', 8);
  }
}

export function plantSeed(state, playerKey, tx, ty, events) {
  const exp = getExpansion(state.gardenLevel);
  if (tx < 0 || ty < 0 || tx >= exp.cols || ty >= exp.rows) return false;
  if (isTileOccupied(state, tx, ty)) return false;

  const player = state.players[playerKey];
  const seedId = player.selectedSeedId;
  const count = state.inventory.seeds[seedId] || 0;
  if (!seedId || count <= 0 || !SEED_MAP[seedId]) {
    events.emitToast('Buy more seeds in the Shop! 🛒');
    events.playSound('error');
    return false;
  }

  state.inventory.seeds[seedId] = count - 1;
  if (state.inventory.seeds[seedId] <= 0) {
    delete state.inventory.seeds[seedId];
    // Auto-select next available seed for convenience
    const nextSeed = Object.keys(state.inventory.seeds)[0];
    if (nextSeed) player.selectedSeedId = nextSeed;
  }

  const isRain = state.weather.phase === 'rain';
  state.plants.push({
    id: makeId('p'),
    seedId,
    x: tx,
    y: ty,
    growth: 0.08,
    sizeLevel: 0,
    mutations: [],
    needsWater: !isRain,
    locked: false,
    wateredAt: isRain ? Date.now() : 0,
    lastWateredBy: null,
    lastWateredMs: 0,
    sparkleBoostUntil: 0,
    wobbleTimer: 0.4,
    wobbleDir: 1,
  });
  events.emitParticles(tx + 0.5, ty + 0.6, '#8d6440', 8);
  events.playSound('plant');
  events.saveSoon();
  return true;
}

export function waterPlant(state, playerKey, plant, nowMs, events) {
  const player = state.players[playerKey];
  if (player.waterPercent <= 0) {
    events.emitFloat(player.x, player.y - 0.5, 'Empty! Visit the Well! 💧', '#3c7fd6');
    events.playSound('error');
    return false;
  }

  player.waterPercent = Math.max(0, player.waterPercent - WATER_PER_PLANT);
  plant.needsWater = false;
  plant.wateredAt = Date.now();
  plant.wobbleTimer = 0.35;
  events.emitParticles(plant.x + 0.5, plant.y + 0.45, '#59b6ff', 10);
  events.playSound('water');

  // Check 2P Team Watering Boost (within 2 seconds!)
  const isTeamBoost =
    state.mode === 2 &&
    plant.lastWateredBy &&
    plant.lastWateredBy !== playerKey &&
    nowMs - (plant.lastWateredMs || 0) <= 2000;

  plant.lastWateredBy = playerKey;
  plant.lastWateredMs = nowMs;

  if (isTeamBoost) {
    advanceGrowth(state, plant, 0.5, events);
    events.emitHearts(plant.x + 0.5, plant.y + 0.1, 8, true);
    events.emitFloat(plant.x + 0.5, plant.y - 0.25, '💖 TEAM BOOST!', '#e84da0', true);
    events.playSound('teamHeart');
    const st = stampSticker(state, 'moment:coop-splash');
    if (st) events.onSticker(st);
  } else {
    advanceGrowth(state, plant, 0.22, events);
  }

  events.saveSoon();
  return true;
}

export function advanceGrowth(state, plant, delta, events) {
  if (plant.sizeLevel >= 4 && plant.growth >= 4) return;
  const prevLevel = plant.sizeLevel;
  plant.growth = Math.min(4, plant.growth + delta);
  const nextLevel = Math.floor(plant.growth);
  if (nextLevel > prevLevel) {
    plant.sizeLevel = nextLevel;
    onPlantSizeIncreased(state, plant, events);
  }
}

export function harvestPlant(state, plant, events) {
  if (plant.sizeLevel < 1) return false;
  if (plant.locked) {
    events.emitFloat(plant.x + 0.5, plant.y + 0.1, '⭐ Locked! Unstar to pick.', '#d98a00');
    events.playSound('error');
    return false;
  }
  const idx = state.plants.indexOf(plant);
  if (idx === -1) return false;
  state.plants.splice(idx, 1);
  state.inventory.harvestBasket.push({
    id: makeId('h'),
    seedId: plant.seedId,
    sizeLevel: plant.sizeLevel,
    mutations: [...plant.mutations],
    locked: false,
  });
  const label = formatCropDisplayName(plant.seedId, plant.sizeLevel, plant.mutations);
  events.emitFloat(plant.x + 0.5, plant.y + 0.2, `POP! +1 ${label}`, '#429642');
  events.emitParticles(plant.x + 0.5, plant.y + 0.4, '#ffe066', 14);
  events.playSound('pop');
  events.saveSoon();
  return true;
}

export function togglePlantLock(state, plantId, events) {
  const pl = state.plants.find((p) => p.id === plantId);
  if (!pl) return false;
  pl.locked = !pl.locked;
  events.emitFloat(pl.x + 0.5, pl.y + 0.05, pl.locked ? '⭐ Locked!' : 'Unlocked', '#d48a00');
  events.playSound('click');
  events.saveSoon();
  return pl.locked;
}

export function toggleBasketLock(state, itemId, events) {
  const item = state.inventory.harvestBasket.find((i) => i.id === itemId);
  if (!item) return false;
  item.locked = !item.locked;
  events.playSound('click');
  events.saveSoon();
  return item.locked;
}

export function getBestShowcasePlant(state) {
  let best = null;
  const consider = (seedId, sizeLevel, mutations) => {
    if (sizeLevel < 1) return;
    const value = computeCropValue(seedId, sizeLevel, mutations);
    if (!best || value > best.value) {
      best = {
        seedId,
        sizeLevel,
        mutations: [...mutations],
        value,
        label: formatCropDisplayName(seedId, sizeLevel, mutations),
      };
    }
  };
  for (const p of state.plants) consider(p.seedId, p.sizeLevel, p.mutations);
  for (const h of state.inventory.harvestBasket) consider(h.seedId, h.sizeLevel, h.mutations);
  return best;
}

let hybridCheckAccum = 0;

export function tickPlants(state, dtMs, nowMs, events) {
  const phase = state.weather.phase;
  const dtSec = dtMs / 1000;

  // During Rain: auto-refill both players' cans smoothly to 100%!
  if (phase === 'rain') {
    state.players.p1.waterPercent = 100;
    state.players.p2.waterPercent = 100;
  }

  // Capybara aura positions
  const capybaras = state.pets.filter((pet) => pet.species === 'capybara');

  for (const plant of state.plants) {
    if (plant.wobbleTimer > 0) {
      plant.wobbleTimer = Math.max(0, plant.wobbleTimer - dtSec);
    }

    // Gentle wobble when any player walks close to a Lv 4 Giant (or Lv 3+)
    if (plant.sizeLevel >= 3) {
      const activePlayers = state.mode === 2 ? [state.players.p1, state.players.p2] : [state.players.p1];
      for (const pl of activePlayers) {
        if (Math.hypot(pl.x - (plant.x + 0.5), pl.y - (plant.y + 0.5)) < 0.95 && plant.wobbleTimer < 0.15) {
          plant.wobbleTimer = 0.45;
          plant.wobbleDir = pl.x < plant.x + 0.5 ? 1 : -1;
        }
      }
    }

    if (phase === 'rain' && plant.needsWater) {
      plant.needsWater = false;
      plant.wateredAt = Date.now();
    }

    // Weather mutation chance rolls gently even on full-grown plants during special weather!
    if (phase === 'rain' && !plant.mutations.includes('rainbow') && Math.random() < dtSec * 0.018) {
      awardMutation(state, plant, 'rainbow', events);
      events.saveSoon();
    } else if (phase === 'sun' && !plant.mutations.includes('golden') && Math.random() < dtSec * 0.015) {
      awardMutation(state, plant, 'golden', events);
      events.saveSoon();
    } else if (phase === 'winter' && !plant.mutations.includes('frosted') && Math.random() < dtSec * 0.018) {
      awardMutation(state, plant, 'frosted', events);
      events.saveSoon();
    }

    if (plant.sizeLevel >= 4 || plant.needsWater) continue;

    const seed = SEED_MAP[plant.seedId];
    if (!seed) continue;

    let speedMult = 1.0;
    if (phase === 'sun') speedMult *= 1.35;
    if (plant.sparkleBoostUntil && nowMs < plant.sparkleBoostUntil) speedMult *= 2.0;

    // Capybara cozy chill aura boosts Giant Lv 4 growth!
    const nearCapy = capybaras.some(
      (c) => Math.hypot(c.x - (plant.x + 0.5), c.y - (plant.y + 0.5)) <= 2.7
    );
    if (nearCapy && plant.sizeLevel >= 2) speedMult *= 1.55;

    const prevLevel = plant.sizeLevel;
    const growthDelta = (dtSec / seed.growSecPerStage) * speedMult;
    advanceGrowth(state, plant, growthDelta, events);

    // Every time a plant hits a new growth level outside Rain, ask for water on the reminder board!
    if (plant.sizeLevel > prevLevel && plant.sizeLevel < 4 && phase !== 'rain') {
      plant.needsWater = true;
    }
  }

  // Secret Neighbor Cross-Breeding check every 8 seconds
  hybridCheckAccum += dtMs;
  if (hybridCheckAccum >= 8_000) {
    hybridCheckAccum = 0;
    tryHybridCrossBreed(state, events);
  }
}

function tryHybridCrossBreed(state, events) {
  const exp = getExpansion(state.gardenLevel);
  const grown = state.plants.filter((p) => p.sizeLevel >= 1);
  if (grown.length < 2) return;

  for (const recipe of HYBRID_RECIPES) {
    const [aId, bId] = recipe.parents;
    const listA = grown.filter((p) => p.seedId === aId);
    const listB = grown.filter((p) => p.seedId === bId);
    if (!listA.length || !listB.length) continue;

    for (const pa of listA) {
      const neighborB = listB.find(
        (pb) => Math.abs(pa.x - pb.x) <= 1 && Math.abs(pa.y - pb.y) <= 1 && !(pa.x === pb.x && pa.y === pb.y)
      );
      if (!neighborB) continue;
      if (Math.random() > recipe.chancePerCheck) continue;

      // Find an empty tile adjacent to pa or neighborB
      const candidates = [];
      for (const anchor of [pa, neighborB]) {
        for (let dx = -1; dx <= 1; dx += 1) {
          for (let dy = -1; dy <= 1; dy += 1) {
            const nx = anchor.x + dx;
            const ny = anchor.y + dy;
            if (nx >= 0 && ny >= 0 && nx < exp.cols && ny < exp.rows && !isTileOccupied(state, nx, ny)) {
              candidates.push({ x: nx, y: ny });
            }
          }
        }
      }
      if (!candidates.length) continue;

      const spot = candidates[Math.floor(Math.random() * candidates.length)];
      state.plants.push({
        id: makeId('p'),
        seedId: recipe.resultId,
        x: spot.x,
        y: spot.y,
        growth: 1.0,
        sizeLevel: 1,
        mutations: [],
        needsWater: false,
        locked: false,
        wateredAt: Date.now(),
        lastWateredBy: null,
        lastWateredMs: 0,
        sparkleBoostUntil: 0,
        wobbleTimer: 0.9,
        wobbleDir: 1,
      });

      const hybridSeed = SEED_MAP[recipe.resultId];
      const st = stampSticker(state, `hybrid:${recipe.resultId}`);
      if (st) events.onSticker(st);
      events.emitConfetti(spot.x + 0.5, spot.y + 0.25, 28);
      events.emitFloat(
        spot.x + 0.5,
        spot.y - 0.25,
        `🌟 SECRET HYBRID: ${hybridSeed.name}!`,
        '#c445c4',
        true
      );
      events.emitToast(`🌟 You discovered a SECRET HYBRID: ${hybridSeed.name}!`);
      events.playSound('hybridDiscover');
      events.saveSoon();
      return; // At most one surprise spawn per tick
    }
  }
}
