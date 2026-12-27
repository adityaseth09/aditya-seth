import { EGG_MAP, PETS, DOG_POWERS } from '../data/eggs.js';
import { SEED_MAP, SHOP_SEEDS, computeCropValue } from '../data/seeds.js';
import { getExpansion } from '../data/expansions.js';
import { makeId } from '../state/store.js';
import { stampSticker } from '../state/stickers.js';
import { advanceGrowth, awardMutation } from './plants.js';

export function tickEggs(state, dtMs, events) {
  const exp = getExpansion(state.gardenLevel);
  for (let i = state.eggs.length - 1; i >= 0; i -= 1) {
    const egg = state.eggs[i];
    egg.hatchRemainingMs -= dtMs;
    if (egg.hatchRemainingMs <= 0) {
      const meta = EGG_MAP[egg.eggType];
      state.eggs.splice(i, 1);
      if (!meta) continue;
      const species = meta.pool[Math.floor(Math.random() * meta.pool.length)];
      const spawnX = Math.max(1, Math.min(exp.cols - 1, exp.cols / 2 + (Math.random() - 0.5) * 3));
      const spawnY = Math.max(1, Math.min(exp.rows - 1, exp.rows / 2 + (Math.random() - 0.5) * 2));
      state.pets.push({
        id: makeId('pet'),
        species,
        x: spawnX,
        y: spawnY,
        targetX: spawnX,
        targetY: spawnY,
        cooldownMs: 5_000,
        petCoinCooldownMs: 0,
        flipTimer: 0.75,
        happyTimer: 2.0,
        facing: 1,
      });

      const petMeta = PETS[species];
      const s1 = stampSticker(state, 'moment:first-egg');
      if (s1) events.onSticker(s1);
      const s2 = stampSticker(state, `pet:${species}`);
      if (s2) events.onSticker(s2);

      events.emitConfetti(spawnX, spawnY - 0.2, 26);
      events.emitFloat(spawnX, spawnY - 0.5, `🐣 ${petMeta.name} hatched!`, '#e04a98', true);
      events.emitToast(`🐣 Your ${meta.name} hatched into a ${petMeta.name}!`);
      events.playSound('hatch');
      events.saveSoon();
    }
  }
}

export function petAnimal(state, pet, events) {
  pet.flipTimer = 0.6;
  pet.happyTimer = 2.0;
  events.emitHearts(pet.x, pet.y - 0.35, 6, false);
  events.playSound('playPetSound', pet.species);

  const st = stampSticker(state, 'moment:pet-love');
  if (st) events.onSticker(st);

  if (!pet.petCoinCooldownMs || pet.petCoinCooldownMs <= 0) {
    const bonus = 5 + Math.floor(Math.random() * 8);
    state.coins += bonus;
    pet.petCoinCooldownMs = 18_000;
    events.emitFloat(pet.x, pet.y - 0.6, `💖 +${bonus}🪙`, '#d98a00');
    events.playSound('coin');
    events.saveSoon();
  } else {
    events.emitFloat(pet.x, pet.y - 0.55, 'Happy pet! 💖', '#e04a98');
  }
}

export function tickPets(state, dtMs, nowMs, events) {
  const exp = getExpansion(state.gardenLevel);
  const dtSec = dtMs / 1000;

  for (const pet of state.pets) {
    if (pet.flipTimer > 0) pet.flipTimer = Math.max(0, pet.flipTimer - dtSec);
    if (pet.happyTimer > 0) pet.happyTimer = Math.max(0, pet.happyTimer - dtSec);
    if (pet.petCoinCooldownMs > 0) pet.petCoinCooldownMs = Math.max(0, pet.petCoinCooldownMs - dtMs);

    // Gentle wandering
    const dx = (pet.targetX ?? pet.x) - pet.x;
    const dy = (pet.targetY ?? pet.y) - pet.y;
    const dist = Math.hypot(dx, dy);
    const speed = pet.species === 'bird' || pet.species === 'bee' || pet.species === 'butterfly' ? 1.55 : 0.9;
    if (dist > 0.15) {
      pet.x += (dx / dist) * speed * dtSec;
      pet.y += (dy / dist) * speed * dtSec;
      if (Math.abs(dx) > 0.05) pet.facing = dx > 0 ? 1 : -1;
    } else if (Math.random() < dtSec * 0.45) {
      pet.targetX = 0.7 + Math.random() * (exp.cols - 1.4);
      pet.targetY = 0.7 + Math.random() * (exp.rows - 1.4);
    }

    pet.cooldownMs -= dtMs;
    if (pet.cooldownMs <= 0) {
      const meta = PETS[pet.species];
      const baseInterval = meta ? meta.actionIntervalMs : 12_000;
      pet.cooldownMs = baseInterval * (0.85 + Math.random() * 0.35);
      runPetAbility(state, pet, nowMs, events);
    }
  }
}

function runPetAbility(state, pet, nowMs, events) {
  const exp = getExpansion(state.gardenLevel);
  const grown = state.plants.filter((p) => p.sizeLevel >= 1);
  const growing = state.plants.filter((p) => p.sizeLevel < 4);
  const thirsty = state.plants.filter((p) => p.needsWater);
  const flowers = state.plants.filter((p) => p.sizeLevel >= 1 && SEED_MAP[p.seedId]?.isFlower);

  if (pet.species === 'rabbit') {
    // SAFE nibble: drops 1.5x bonus coins WITHOUT ever destroying or shrinking the plant!
    if (!grown.length) return;
    const target = grown[Math.floor(Math.random() * grown.length)];
    pet.targetX = target.x + 0.5;
    pet.targetY = target.y + 0.65;
    target.wobbleTimer = 0.5;
    const cropVal = computeCropValue(target.seedId, target.sizeLevel, target.mutations);
    const bonus = Math.max(8, Math.round(cropVal * 0.5 + 6)); // Generous ongoing bonus; never shrinks!
    const nibbleBurst = Math.max(bonus, Math.round(Math.min(180, cropVal * 0.45) * 1.5));
    state.coins += nibbleBurst;
    events.emitFloat(target.x + 0.5, target.y - 0.1, `🐰 1.5× nibble! +${nibbleBurst}🪙`, '#d97a00');
    events.emitParticles(target.x + 0.5, target.y + 0.4, '#ffd43b', 9);
    events.playSound('coin');
    events.saveSoon();
    return;
  }

  if (pet.species === 'bee') {
    const source = flowers.length ? flowers : grown;
    if (!source.length) return;
    const target = source[Math.floor(Math.random() * source.length)];
    pet.targetX = target.x + 0.5;
    pet.targetY = target.y + 0.3;
    const baseNectar = Math.max(6, Math.round(computeCropValue(target.seedId, target.sizeLevel, target.mutations) * 0.25));
    const hasButterflyBoost = target.nectarBoostUntil && nowMs < target.nectarBoostUntil;
    const coins = hasButterflyBoost ? baseNectar * 2 : baseNectar;
    state.coins += coins;
    events.emitFloat(
      target.x + 0.5,
      target.y - 0.1,
      hasButterflyBoost ? `🐝✨ 2× Nectar +${coins}🪙` : `🐝 Nectar +${coins}🪙`,
      '#cf8c00'
    );
    events.emitParticles(target.x + 0.5, target.y + 0.35, '#ffe04d', 8);
    events.playSound('coin');
    events.saveSoon();
    return;
  }

  if (pet.species === 'bird') {
    if (!growing.length) return;
    const target = growing[Math.floor(Math.random() * growing.length)];
    pet.targetX = target.x + 0.5;
    pet.targetY = target.y + 0.1;
    target.sparkleBoostUntil = nowMs + 10_000;
    advanceGrowth(state, target, 0.35, events);
    events.emitFloat(target.x + 0.5, target.y - 0.15, '🐦 Growth Dust! ✨', '#3489d9');
    events.emitParticles(target.x + 0.5, target.y + 0.35, '#8ee5ff', 10);
    events.saveSoon();
    return;
  }

  if (pet.species === 'dog') {
    // Autonomous Pet Dog (strictly NOT playable Stella!) — 5 random superpowers!
    const power = DOG_POWERS[Math.floor(Math.random() * DOG_POWERS.length)];
    pet.flipTimer = 0.65;
    if (power.id === 'treasure-dig') {
      const coins = 25 + Math.floor(Math.random() * 45);
      state.coins += coins;
      events.emitFloat(pet.x, pet.y - 0.45, `🐶 Treasure Dig! +${coins}🪙`, '#d98a00', true);
      events.emitParticles(pet.x, pet.y + 0.1, '#ffd43b', 14);
      events.playSound('coin');
    } else if (power.id === 'mega-woof' && growing.length) {
      const target = growing[Math.floor(Math.random() * growing.length)];
      pet.targetX = target.x + 0.5;
      pet.targetY = target.y + 0.6;
      advanceGrowth(state, target, 1.0, events);
      events.emitFloat(target.x + 0.5, target.y - 0.25, '🐶 Mega Woof! +1 Size!', '#cf5c2b', true);
      events.playSound('pop');
    } else if (power.id === 'zoomies-splash' && thirsty.length) {
      const picked = thirsty.slice(0, 3);
      for (const pl of picked) {
        pl.needsWater = false;
        pl.wateredAt = Date.now();
        events.emitParticles(pl.x + 0.5, pl.y + 0.4, '#59b6ff', 8);
      }
      events.emitFloat(pet.x, pet.y - 0.45, `🐶 Zoomies Splash! (${picked.length})`, '#2e88d6', true);
      events.playSound('water');
    } else if (power.id === 'mystery-seed') {
      const seed = SHOP_SEEDS[Math.floor(Math.random() * SHOP_SEEDS.length)];
      state.inventory.seeds[seed.id] = (state.inventory.seeds[seed.id] || 0) + 1;
      events.emitFloat(pet.x, pet.y - 0.45, `🐶 Free ${seed.name} Seed!`, '#459e4c', true);
      events.playSound('buy');
    } else if (power.id === 'lucky-roll' && state.plants.length) {
      const nonGolden = state.plants.filter((p) => !p.mutations.includes('golden'));
      const target = (nonGolden.length ? nonGolden : state.plants)[
        Math.floor(Math.random() * (nonGolden.length ? nonGolden.length : state.plants.length))
      ];
      pet.targetX = target.x + 0.5;
      pet.targetY = target.y + 0.6;
      if (!target.mutations.includes('golden')) {
        awardMutation(state, target, 'golden', events);
        events.emitFloat(pet.x, pet.y - 0.45, '🐶 Lucky Roll! Golden!', '#e09600', true);
      } else {
        state.coins += 30;
        events.emitFloat(pet.x, pet.y - 0.45, '🐶 Lucky Roll! +30🪙', '#e09600');
      }
    } else {
      // Friendly fallback if garden has no matching plants yet
      const coins = 20 + Math.floor(Math.random() * 20);
      state.coins += coins;
      events.emitFloat(pet.x, pet.y - 0.45, `🐶 Treasure Dig! +${coins}🪙`, '#d98a00');
      events.playSound('coin');
    }
    events.saveSoon();
    return;
  }

  if (pet.species === 'axolotl') {
    const pool = thirsty.length ? thirsty : state.plants;
    if (!pool.length) return;
    const target = pool[Math.floor(Math.random() * pool.length)];
    pet.targetX = target.x + 0.5;
    pet.targetY = target.y + 0.55;
    target.needsWater = false;
    target.wateredAt = Date.now();
    events.emitParticles(target.x + 0.5, target.y + 0.4, '#ff9ec4', 10);
    if (!target.mutations.includes('rainbow') && Math.random() < 0.35) {
      awardMutation(state, target, 'rainbow', events);
    } else {
      events.emitFloat(target.x + 0.5, target.y - 0.1, 'Axolotl Bubbles! 🫧', '#e05c9a');
    }
    events.playSound('water');
    events.saveSoon();
    return;
  }

  if (pet.species === 'frog') {
    if (!thirsty.length) return;
    const picked = thirsty.slice(0, 2);
    for (const pl of picked) {
      pl.needsWater = false;
      pl.wateredAt = Date.now();
      events.emitParticles(pl.x + 0.5, pl.y + 0.4, '#59b6ff', 8);
    }
    pet.targetX = Math.max(0.6, Math.min(exp.cols - 0.6, picked[0].x + 0.5));
    pet.targetY = Math.max(0.6, Math.min(exp.rows - 0.6, picked[0].y + 0.5));
    events.emitFloat(picked[0].x + 0.5, picked[0].y - 0.15, `🐸 Splash! (${picked.length})`, '#3fa34d');
    events.playSound('water');
    events.saveSoon();
    return;
  }

  if (pet.species === 'butterfly') {
    if (!flowers.length) return;
    const target = flowers[Math.floor(Math.random() * flowers.length)];
    pet.targetX = target.x + 0.5;
    pet.targetY = target.y + 0.25;
    target.nectarBoostUntil = nowMs + 35_000;
    events.emitFloat(target.x + 0.5, target.y - 0.15, '🦋 2× Nectar Sparkle!', '#9d4edd');
    events.emitParticles(target.x + 0.5, target.y + 0.35, '#e0aaff', 10);
    events.saveSoon();
    return;
  }

  if (pet.species === 'capybara') {
    // Passive chill aura already boosts Giant Lv 4 growth in tickPlants; add cozy visual puff!
    const near = state.plants.find(
      (p) => Math.hypot(p.x + 0.5 - pet.x, p.y + 0.5 - pet.y) <= 2.7 && p.sizeLevel >= 2 && p.sizeLevel < 4
    );
    if (near) {
      events.emitFloat(pet.x, pet.y - 0.45, '😌 Cozy Chill Aura', '#8c5a32');
    }
  }
}
