import { preloadAssetOverrides } from './data/assets.js';
import { getExpansion } from './data/expansions.js';
import { loadState, saveState } from './state/store.js';
import { tickWeather } from './state/weather.js';
import { stampSticker } from './state/stickers.js';
import {
  findNearbyRefill,
  getPlantAt,
  getDecorationAt,
  plantSeed,
  waterPlant,
  harvestPlant,
  tickPlants,
  WATER_PER_SPLASH,
} from './systems/plants.js';
import { tickEggs, tickPets, petAnimal } from './systems/pets.js';
import { tickSparkleDeal, placeDecorationFromInventory } from './systems/economy.js';
import { GardenRenderer } from './render/canvas.js';
import { GameUI } from './render/ui.js';
import { downloadGardenPostcard } from './render/postcard.js';
import { audio } from './audio.js';

preloadAssetOverrides();

let state = loadState();
audio.setMuted(state.muted);
audio.setWeatherMood(state.weather.phase);

// Unlock sound & start soothing background music on the very first tap/click/key!
const unlockOnce = () => {
  audio.unlock();
  window.removeEventListener('pointerdown', unlockOnce);
  window.removeEventListener('keydown', unlockOnce);
};
window.addEventListener('pointerdown', unlockOnce, { passive: true });
window.addEventListener('keydown', unlockOnce, { passive: true });

const runtime = {
  started: false,
  placingDecorId: null,
  particles: [],
  floats: [],
  players: {
    p1: { moving: false, wateringTimer: 0, splashedTimer: 0 },
    p2: { moving: false, wateringTimer: 0, splashedTimer: 0 },
  },
  keys: new Set(),
  touchDirs: {
    p1: new Set(),
    p2: new Set(),
  },
};

let saveDirty = false;
let saveAccumMs = 0;

function flushSave() {
  saveDirty = false;
  saveAccumMs = 0;
  saveState(state);
}

const canvas = document.getElementById('cc-canvas');
const root = document.getElementById('cc-app');
const renderer = new GardenRenderer(canvas);

const events = {
  playSound: (name, ...args) => {
    if (typeof audio[name] === 'function') audio[name](...args);
  },
  emitToast: (msg) => ui.showToast(msg),
  emitFloat: (x, y, text, color = '#3c3a36', big = false) => {
    runtime.floats.push({ x, y, text, color, big, life: big ? 2.1 : 1.45, maxLife: big ? 2.1 : 1.45 });
  },
  emitParticles: (x, y, color, count = 8) => {
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const spd = 0.6 + Math.random() * 1.9;
      runtime.particles.push({
        kind: 'dot',
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 0.8,
        gravity: 3.2,
        size: 2.5 + Math.random() * 2.5,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
      });
    }
  },
  emitHearts: (x, y, count = 6, rainbow = false) => {
    const rainbowColors = ['#ff3b5c', '#ff8c24', '#ffe033', '#3cd070', '#3da9ff', '#b45cff'];
    for (let i = 0; i < count; i += 1) {
      const life = 1.65 + (i % 3) * 0.18;
      // Fan rainbow hearts cleanly in a wide arc so EVERY single color pops!
      const t = count > 1 ? i / (count - 1) - 0.5 : 0;
      const arcAngle = t * 1.65;
      runtime.particles.push({
        kind: 'heart',
        rainbow,
        color: rainbow ? rainbowColors[i % rainbowColors.length] : '#ff4d6d',
        x: x + t * (rainbow ? 1.15 : 0.75),
        y: y - 0.25 - (1 - Math.abs(t * 2)) * 0.22,
        vx: Math.sin(arcAngle) * (rainbow ? 0.55 : 0.4),
        vy: -0.95 - (1 - Math.abs(t)) * 0.35,
        gravity: 0,
        size: rainbow ? 24 : 20,
        scale: 1,
        life,
        maxLife: life,
      });
    }
  },
  emitConfetti: (x, y, count = 24) => {
    const palette = ['#ff6b81', '#ffe066', '#69db7c', '#74c0fc', '#b197fc', '#ffa94d'];
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.0 + Math.random() * 3.0;
      runtime.particles.push({
        kind: 'confetti',
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 2.0,
        gravity: 4.0,
        size: 6 + Math.random() * 4,
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 9,
        color: palette[i % palette.length],
        life: 1.1 + Math.random() * 0.6,
        maxLife: 1.7,
      });
    }
  },
  onSticker: (sticker) => {
    ui.showToast(`📖 New Sticker: ${sticker.label}!`);
    saveDirty = true;
  },
  saveSoon: () => {
    saveDirty = true;
  },
};

const ui = new GameUI(
  root,
  () => state,
  () => runtime,
  events,
  {
    onStartGame: (mode) => {
      audio.unlock();
      audio.click();
      state.mode = mode;
      const exp = getExpansion(state.gardenLevel);
      state.players.p1.x = Math.min(exp.cols - 0.8, Math.max(0.8, state.players.p1.x));
      state.players.p1.y = Math.min(exp.rows - 0.8, Math.max(0.8, state.players.p1.y));
      if (mode === 2) {
        state.players.p2.x = Math.min(exp.cols - 0.8, state.players.p1.x + 1);
        state.players.p2.y = state.players.p1.y;
      }
      runtime.started = true;
      ui.hideStartScreen();
      saveState(state);
    },
    onShowStart: () => {
      runtime.started = false;
      ui.renderStartScreen();
    },
    onMuteChange: (muted) => {
      audio.setMuted(muted);
      if (!muted) audio.unlock();
      saveState(state);
    },
    onPostcard: () => {
      downloadGardenPostcard(canvas, state, events);
      ui.syncHud(true);
    },
    onReplaceState: (nextState) => {
      state = nextState;
      audio.setMuted(state.muted);
      audio.setWeatherMood(state.weather.phase);
      runtime.placingDecorId = null;
      ui.syncHud(true);
    },
  }
);

function refillPlayerCan(playerKey, sourceName) {
  const p = state.players[playerKey];
  if (p.waterPercent >= 100) return false;
  p.waterPercent = 100;
  events.emitParticles(p.x, p.y - 0.1, '#5bb8f5', 12);
  events.emitFloat(p.x, p.y - 0.5, `Refilled 100%! (${sourceName})`, '#2c78c9');
  events.playSound('refill');
  const st = stampSticker(state, 'moment:well-refill');
  if (st) events.onSticker(st);
  events.saveSoon();
  ui.syncHud(true);
  return true;
}

function triggerPlayerAction(playerKey) {
  if (!runtime.started || ui.activeModal) return;
  audio.unlock();
  const p = state.players[playerKey];
  const pr = runtime.players[playerKey];
  const exp = getExpansion(state.gardenLevel);
  const tx = Math.max(0, Math.min(exp.cols - 1, Math.floor(p.x)));
  const ty = Math.max(0, Math.min(exp.rows - 1, Math.floor(p.y)));

  // 1. Place selected decoration if active
  if (playerKey === 'p1' && runtime.placingDecorId) {
    if (placeDecorationFromInventory(state, runtime.placingDecorId, tx, ty, events)) {
      if (!state.inventory.decorations[runtime.placingDecorId]) {
        runtime.placingDecorId = null;
      }
      ui.syncHud(true);
    }
    return;
  }

  // 2. Refill at Well / Duck Pond / Mini Wishing Well
  const refill = findNearbyRefill(state, p.x, p.y);
  if (refill && p.waterPercent < 100) {
    refillPlayerCan(playerKey, refill.name);
    return;
  }

  // 3. Co-op Splash Fight if close to the other player!
  if (state.mode === 2) {
    const otherKey = playerKey === 'p1' ? 'p2' : 'p1';
    const other = state.players[otherKey];
    if (Math.hypot(p.x - other.x, p.y - other.y) < 0.85 && p.waterPercent >= WATER_PER_SPLASH) {
      p.waterPercent -= WATER_PER_SPLASH;
      pr.wateringTimer = 0.35;
      runtime.players[otherKey].splashedTimer = 0.85;
      events.emitParticles(other.x, other.y - 0.1, '#5bb8f5', 10);
      events.emitFloat(other.x, other.y - 0.55, 'SPLASH! 🤭', '#3489d9');
      events.playSound('splashGiggle');
      const st = stampSticker(state, 'moment:coop-splash');
      if (st) events.onSticker(st);
      events.saveSoon();
      ui.syncHud(true);
      return;
    }
  }

  // 4. Pet any nearby hatched animal!
  const nearbyPet = state.pets.find((pet) => Math.hypot(pet.x - p.x, pet.y - p.y) < 0.9);
  if (nearbyPet) {
    petAnimal(state, nearbyPet, events);
    ui.syncHud(true);
    return;
  }

  // 5. Interact with plant under/near player
  const plant = getPlantAt(state, tx, ty) || state.plants.find(
    (pl) => Math.hypot(pl.x + 0.5 - p.x, pl.y + 0.5 - p.y) < 0.82
  );
  if (plant) {
    if (plant.needsWater) {
      pr.wateringTimer = 0.4;
      waterPlant(state, playerKey, plant, performance.now(), events);
    } else if (plant.sizeLevel >= 1 && !plant.locked) {
      harvestPlant(state, plant, events);
    } else if (plant.locked) {
      events.emitFloat(plant.x + 0.5, plant.y, '⭐ Star-locked!', '#d48a00');
    } else {
      events.emitFloat(plant.x + 0.5, plant.y, 'Growing cozy! 🌱', '#4b9e4b');
    }
    ui.syncHud(true);
    return;
  }

  // 6. Plant selected seed on empty tile
  plantSeed(state, playerKey, tx, ty, events);
  ui.syncHud(true);
}

// Mouse / Pointer click directly on the canvas
canvas.addEventListener('mousemove', (e) => {
  renderer.hoverTile = renderer.screenToTile(e.clientX, e.clientY, state);
});
canvas.addEventListener('mouseleave', () => {
  renderer.hoverTile = null;
});
canvas.addEventListener('click', (e) => {
  if (!runtime.started || ui.activeModal) return;
  audio.unlock();
  const rect = canvas.getBoundingClientRect();
  const wx = (e.clientX - rect.left - renderer.originX) / renderer.tileSize;
  const wy = (e.clientY - rect.top - renderer.originY) / renderer.tileSize;

  // Check if clicking a playable character in the garden -> play their unique sound + hearts!
  const activeKeys = state.mode === 2 ? ['p1', 'p2'] : ['p1'];
  for (const pk of activeKeys) {
    const pl = state.players[pk];
    if (Math.hypot(pl.x - wx, pl.y - wy) < 0.8) {
      const cozyTogether = state.mode === 2 &&
        Math.hypot(state.players.p1.x - state.players.p2.x, state.players.p1.y - state.players.p2.y) < 1.85;
      audio.playCharacterSound(pl.characterId);
      events.emitHearts(pl.x, pl.y - 0.4, cozyTogether ? 6 : 5, cozyTogether);
      if (cozyTogether) {
        events.emitFloat((state.players.p1.x + state.players.p2.x) / 2, Math.min(state.players.p1.y, state.players.p2.y) - 0.75, '🌈 Besties! 💖', '#d64eb8', true);
      }
      return;
    }
  }

  // Check if clicking a hatched pet
  const clickedPet = state.pets.find((pet) => Math.hypot(pet.x - wx, pet.y - wy) < 0.65);
  if (clickedPet) {
    petAnimal(state, clickedPet, events);
    ui.syncHud(true);
    return;
  }

  // Check if clicking main Well / Pond / Mini Well (only consume click for refill if a can needs water!)
  const anyLowWater = state.players.p1.waterPercent < 100 || (state.mode === 2 && state.players.p2.waterPercent < 100);
  const refill = findNearbyRefill(state, wx, wy);
  if (refill && anyLowWater) {
    refillPlayerCan('p1', refill.name);
    if (state.mode === 2) refillPlayerCan('p2', refill.name);
    return;
  }

  const tile = renderer.screenToTile(e.clientX, e.clientY, state);
  if (!tile) {
    ui.showPlantPopup(null);
    ui.showDecorPopup(null);
    return;
  }

  if (runtime.placingDecorId) {
    if (placeDecorationFromInventory(state, runtime.placingDecorId, tile.tx, tile.ty, events)) {
      if (!state.inventory.decorations[runtime.placingDecorId]) {
        runtime.placingDecorId = null;
      }
      ui.syncHud(true);
    }
    return;
  }

  const plant = getPlantAt(state, tile.tx, tile.ty);
  if (plant) {
    ui.showPlantPopup(plant);
    return;
  }

  // Click any placed decoration (including the "Ira's Garden!" sign!) to put back in bag or remove!
  const decor = getDecorationAt(state, tile.tx, tile.ty);
  if (decor) {
    ui.showDecorPopup(decor);
    return;
  }

  ui.showPlantPopup(null);
  ui.showDecorPopup(null);
  // Clicking an empty tile plants P1's selected seed cleanly!
  plantSeed(state, 'p1', tile.tx, tile.ty, events);
  ui.syncHud(true);
});

// Keyboard handling
window.addEventListener('keydown', (e) => {
  const tag = e.target?.tagName;
  if (tag === 'TEXTAREA' || tag === 'INPUT') return;

  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
    if (runtime.started && !ui.activeModal) e.preventDefault();
  }
  if (e.key === 'Escape' && ui.activeModal) {
    ui.closeModal();
    return;
  }
  if (e.repeat) return;
  runtime.keys.add(k);

  if (k === ' ' || k === 'e') {
    triggerPlayerAction('p1');
  } else if (k === 'enter' || k === '.') {
    if (state.mode === 2) triggerPlayerAction('p2');
    else triggerPlayerAction('p1');
  }
});

window.addEventListener('keyup', (e) => {
  runtime.keys.delete(e.key.toLowerCase());
});

// Touch controls wiring
document.querySelectorAll('[data-touch-player]').forEach((pad) => {
  const pk = pad.getAttribute('data-touch-player');
  pad.querySelectorAll('[data-dir]').forEach((btn) => {
    const dir = btn.getAttribute('data-dir');
    const start = (ev) => {
      ev.preventDefault();
      audio.unlock();
      runtime.touchDirs[pk].add(dir);
    };
    const end = (ev) => {
      ev.preventDefault();
      runtime.touchDirs[pk].delete(dir);
    };
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointerleave', end);
    btn.addEventListener('pointercancel', end);
  });
});

document.querySelectorAll('[data-action]').forEach((btn) => {
  const pk = btn.getAttribute('data-action');
  btn.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    triggerPlayerAction(pk);
  });
});

// Save safely on tab hide / close
document.addEventListener('visibilitychange', () => {
  if (document.hidden) flushSave();
});
window.addEventListener('beforeunload', () => flushSave());

function movePlayer(playerKey, dtSec) {
  const p = state.players[playerKey];
  const pr = runtime.players[playerKey];
  let dx = 0;
  let dy = 0;
  const k = runtime.keys;
  const td = runtime.touchDirs[playerKey];

  const isP1 = playerKey === 'p1';
  if (isP1) {
    if (k.has('a') || td.has('left') || (state.mode === 1 && k.has('arrowleft'))) dx -= 1;
    if (k.has('d') || td.has('right') || (state.mode === 1 && k.has('arrowright'))) dx += 1;
    if (k.has('w') || td.has('up') || (state.mode === 1 && k.has('arrowup'))) dy -= 1;
    if (k.has('s') || td.has('down') || (state.mode === 1 && k.has('arrowdown'))) dy += 1;
  } else {
    if (k.has('arrowleft') || td.has('left')) dx -= 1;
    if (k.has('arrowright') || td.has('right')) dx += 1;
    if (k.has('arrowup') || td.has('up')) dy -= 1;
    if (k.has('arrowdown') || td.has('down')) dy += 1;
  }

  pr.moving = dx !== 0 || dy !== 0;
  if (pr.moving) {
    const len = Math.hypot(dx, dy);
    const speed = 3.8;
    const exp = getExpansion(state.gardenLevel);
    p.x = Math.max(0.35, Math.min(exp.cols - 0.35, p.x + (dx / len) * speed * dtSec));
    p.y = Math.max(0.35, Math.min(exp.rows - 0.35, p.y + (dy / len) * speed * dtSec));
    if (dx !== 0) p.facing = dx > 0 ? 1 : -1;
  }

  if (pr.wateringTimer > 0) pr.wateringTimer = Math.max(0, pr.wateringTimer - dtSec);
  if (pr.splashedTimer > 0) pr.splashedTimer = Math.max(0, pr.splashedTimer - dtSec);
}

// Initial render
ui.renderStartScreen();
ui.syncHud(true);

let lastTime = performance.now();
function loop(nowMs) {
  const dtMs = Math.min(64, Math.max(0, nowMs - lastTime));
  lastTime = nowMs;
  const dtSec = dtMs / 1000;

  if (runtime.started && !ui.activeModal) {
    movePlayer('p1', dtSec);
    if (state.mode === 2) movePlayer('p2', dtSec);

    const wChange = tickWeather(state, dtMs);
    if (wChange.changed) {
      audio.setWeatherMood(wChange.phase);
      if (wChange.phase === 'rain') events.emitToast('🌧️ It started raining! Crops & cans are filling up!');
      else if (wChange.phase === 'sun') events.emitToast('☀️ Bright Sun! Faster growth & Golden chance!');
      else if (wChange.phase === 'winter') events.emitToast('❄️ Snowflakes! Watch for Frosted crops!');
      else events.emitToast('🌤️ Weather is back to cozy Normal!');
      saveDirty = true;
    }

    tickPlants(state, dtMs, nowMs, events);
    tickEggs(state, dtMs, events);
    tickPets(state, dtMs, nowMs, events);
    tickSparkleDeal(state, dtMs, events);

    saveAccumMs += dtMs;
    if (saveAccumMs >= 5000 || (saveDirty && saveAccumMs >= 600)) {
      flushSave();
    }
  }

  renderer.render(state, runtime, nowMs / 1000, dtSec);
  ui.syncHud(false);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
