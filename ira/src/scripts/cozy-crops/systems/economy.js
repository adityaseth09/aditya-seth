import { SEED_MAP, computeCropValue } from '../data/seeds.js';
import { EGG_MAP } from '../data/eggs.js';
import { DECORATION_MAP } from '../data/decorations.js';
import { EXPANSIONS } from '../data/expansions.js';
import { pickRandomSparkleDeal, makeId } from '../state/store.js';
import { stampSticker } from '../state/stickers.js';

export function tickSparkleDeal(state, dtMs, events) {
  if (!state.sparkleDeal) {
    state.sparkleDeal = pickRandomSparkleDeal();
    return;
  }
  state.sparkleDeal.remainingMs -= dtMs;
  if (state.sparkleDeal.remainingMs <= 0) {
    state.sparkleDeal = pickRandomSparkleDeal();
    events.playSound('dealChime');
    events.emitToast('⭐ New Sparkle Deal in the Shop!');
    events.saveSoon();
  }
}

export function getDealInfo(state, targetType, targetId, baseCost) {
  const deal = state.sparkleDeal;
  if (deal && deal.targetType === targetType && deal.targetId === targetId) {
    if (deal.dealKind === '25-off') {
      return {
        isDeal: true,
        dealKind: '25-off',
        label: '25% OFF',
        price: Math.max(1, Math.round(baseCost * 0.75)),
        qty: 1,
      };
    }
    return {
      isDeal: true,
      dealKind: '2-for-1',
      label: '2-FOR-1',
      price: baseCost,
      qty: 2,
    };
  }
  return { isDeal: false, dealKind: null, label: null, price: baseCost, qty: 1 };
}

export function buySeed(state, seedId, playerKey, events) {
  const seed = SEED_MAP[seedId];
  if (!seed || seed.hybridOnly) return false;
  const info = getDealInfo(state, 'seed', seedId, seed.seedCost);
  if (state.coins < info.price) {
    events.emitToast(`Need ${info.price - state.coins} more coins! 🪙`);
    events.playSound('error');
    return false;
  }
  state.coins -= info.price;
  state.inventory.seeds[seedId] = (state.inventory.seeds[seedId] || 0) + info.qty;
  if (state.players[playerKey]) {
    state.players[playerKey].selectedSeedId = seedId;
  }
  events.playSound('buy');
  events.emitToast(
    info.qty > 1 ? `⭐ Sparkle Deal! Got 2× ${seed.name}!` : `Bought ${seed.name} seed!`
  );
  events.saveSoon();
  return true;
}

export function buyEgg(state, eggId, events) {
  const egg = EGG_MAP[eggId];
  if (!egg) return false;
  if (state.coins < egg.cost) {
    events.emitToast(`Need ${egg.cost - state.coins} more coins! 🪙`);
    events.playSound('error');
    return false;
  }
  state.coins -= egg.cost;
  state.eggs.push({
    id: makeId('e'),
    eggType: eggId,
    hatchRemainingMs: egg.hatchMs,
  });
  events.playSound('buy');
  events.emitToast(`🥚 Bought ${egg.name}! Hatches in 1:00!`);
  events.saveSoon();
  return true;
}

export function buyDecoration(state, decorId, events) {
  const decor = DECORATION_MAP[decorId];
  if (!decor) return false;
  const info = getDealInfo(state, 'decor', decorId, decor.cost);
  if (state.coins < info.price) {
    events.emitToast(`Need ${info.price - state.coins} more coins! 🪙`);
    events.playSound('error');
    return false;
  }
  state.coins -= info.price;
  state.inventory.decorations[decorId] = (state.inventory.decorations[decorId] || 0) + info.qty;
  events.playSound('buy');
  events.emitToast(
    info.qty > 1
      ? `⭐ Sparkle Deal! Got 2× ${decor.name}! Place them in your garden!`
      : `Bought ${decor.name}! Tap any empty tile to place it!`
  );
  events.saveSoon();
  return true;
}

export function placeDecorationFromInventory(state, decorId, tx, ty, events) {
  const count = state.inventory.decorations[decorId] || 0;
  if (count <= 0) return false;
  if (state.plants.some((p) => p.x === tx && p.y === ty)) return false;
  if (state.decorations.some((d) => d.x === tx && d.y === ty)) return false;
  state.inventory.decorations[decorId] = count - 1;
  if (state.inventory.decorations[decorId] <= 0) {
    delete state.inventory.decorations[decorId];
  }
  state.decorations.push({ id: makeId('d'), type: decorId, x: tx, y: ty });
  const st = stampSticker(state, 'moment:first-decor');
  if (st) events.onSticker(st);
  events.emitParticles(tx + 0.5, ty + 0.5, '#ffe07a', 10);
  events.playSound('plant');
  events.saveSoon();
  return true;
}

export function buyExpansion(state, events) {
  const nextLevel = state.gardenLevel + 1;
  const next = EXPANSIONS[nextLevel];
  if (!next) {
    events.emitToast('Your garden is already MEGA size! 🌟');
    return false;
  }
  if (state.coins < next.cost) {
    events.emitToast(`Need ${next.cost - state.coins} more coins to expand!`);
    events.playSound('error');
    return false;
  }
  state.coins -= next.cost;
  state.gardenLevel = nextLevel;
  const st = stampSticker(state, 'moment:first-expand');
  if (st) events.onSticker(st);
  events.emitConfetti(next.cols / 2, next.rows / 2, 36);
  events.emitToast(`🎉 Expanded to ${next.name} (${next.cols}×${next.rows})!`);
  events.playSound('giantCombo');
  events.saveSoon();
  return true;
}

/**
 * Merchant Milo's funny, joyful speech-bubble reactions!
 */
export function getMerchantReaction(soldItems, earnedCoins) {
  if (!soldItems || !soldItems.length) return 'Do you want to sell?';
  const hasGiantFrostedPizza = soldItems.some(
    (i) => i.seedId === 'pizza' && i.sizeLevel === 4 && i.mutations.includes('frosted')
  );
  if (hasGiantFrostedPizza) {
    return 'A GIANT Frosted Pizza?! My oven is jealous!';
  }
  if (soldItems.some((i) => i.seedId === 'red-tulip')) {
    return "Whoa—one of Ira's famous Rare Red Tulips!!";
  }
  if (soldItems.some((i) => i.seedId === 'disco-donut')) {
    return 'Disco Donuts?! Time to dance!';
  }
  if (soldItems.some((i) => i.seedId === 'candy-pizza')) {
    return 'CANDY PIZZA?! Sweetest slice in history!';
  }
  if (soldItems.some((i) => i.seedId === 'solar-crown-tulip')) {
    return 'A Solar Crown Tulip! I feel like royalty!';
  }
  if (soldItems.some((i) => i.seedId === 'party-boba-shake')) {
    return 'Party Boba Shake! Throw the confetti!';
  }
  if (soldItems.some((i) => i.seedId === 'galaxy-slushie')) {
    return 'A Galaxy Slushie?! It literally has mini planets!';
  }
  if (soldItems.some((i) => i.seedId === 'cosmic-taco')) {
    return 'Whoa, crunchy star-cheese! Out of this world!';
  }
  if (soldItems.some((i) => i.sizeLevel === 4 && i.mutations.includes('golden'))) {
    return 'SO shiny and GIANT! My straw hat blew right off!';
  }
  if (soldItems.some((i) => i.sizeLevel === 4)) {
    return 'HOW did you grow that so HUGE?! Incredible!';
  }
  if (soldItems.some((i) => i.mutations.includes('rainbow'))) {
    return 'Sparkly Rainbow-Dewed goodies! Take my coins!';
  }
  return `Pleasure doing business! Here's ${earnedCoins} shiny coins!`;
}

export function sellBasketItem(state, itemId, events) {
  const basket = state.inventory.harvestBasket;
  const idx = basket.findIndex((i) => i.id === itemId);
  if (idx === -1) return { ok: false, reaction: '' };
  const item = basket[idx];
  if (item.locked) {
    events.playSound('error');
    return { ok: false, reaction: 'That one is ⭐ locked! Unstar it first to sell.' };
  }
  const value = computeCropValue(item.seedId, item.sizeLevel, item.mutations);
  basket.splice(idx, 1);
  state.coins += value;
  const reaction = getMerchantReaction([item], value);
  const isSpecial = !reaction.startsWith('Pleasure doing business!');
  events.playSound('coin');
  events.playSound('merchantChuckle', isSpecial);
  events.saveSoon();
  return { ok: true, earned: value, reaction };
}

export function sellAllUnlocked(state, events) {
  const basket = state.inventory.harvestBasket;
  const sellable = basket.filter((i) => !i.locked);
  if (!sellable.length) {
    return { ok: false, earned: 0, reaction: 'Nothing unlocked to sell right now!' };
  }
  let earned = 0;
  for (const item of sellable) {
    earned += computeCropValue(item.seedId, item.sizeLevel, item.mutations);
  }
  state.inventory.harvestBasket = basket.filter((i) => i.locked);
  state.coins += earned;
  const reaction = getMerchantReaction(sellable, earned);
  const isSpecial = !reaction.startsWith('Pleasure doing business!');
  events.playSound('coin');
  events.playSound('merchantChuckle', isSpecial);
  events.saveSoon();
  return { ok: true, earned, count: sellable.length, reaction };
}
