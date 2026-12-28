import { preloadAssetOverrides } from './data/assets.js';
import { ROOM_MAP, ROOM_INTERIORS, BASE_SLOTS } from './data/rooms.js';
import { TOTAL_STICKERS } from './data/stickers.js';
import { spaceAudio } from './audio.js';
import {
  loadState,
  saveState,
  getWorldById,
  ensureBaseForWorld,
  computeBaseStats,
  unlockSticker,
  checkAutoBadges,
} from './state/store.js';
import { renderGameCanvas, ALIEN_STALLS } from './render/canvas.js';
import { renderCharacterPicker, createModalController } from './render/ui.js';

let state = loadState();
spaceAudio.setMuted(state.muted);
spaceAudio.setMusicStyle(state.musicStyle || 'silly');
preloadAssetOverrides();

const canvas = document.getElementById('poe-canvas');
const ctx = canvas.getContext('2d');
const startOverlay = document.getElementById('poe-start-overlay');
const charPicker = document.getElementById('poe-char-picker');
const statusStrip = document.getElementById('poe-status-strip');
const hotbar = document.getElementById('poe-hotbar');
const toastsEl = document.getElementById('poe-toasts');
const bannerEl = document.getElementById('poe-banner');
const bannerText = document.getElementById('poe-banner-text');
const bannerBtn = document.getElementById('poe-banner-btn');

const keys = new Set();
const touchDirs = { p1: new Set(), p2: new Set() };

const runtime = {
  started: false,
  walkPhase: { p1: 0, p2: 0 },
  hitboxes: [],
  particles: [],
  placingRoomId: null,
  roomState: {
    sitting: { p1: null, p2: null },
    dishAngle: -0.35,
    ball: { x: 0.47, y: 0.77, vx: 0, vy: 0 },
    discoUntil: 0,
    mistUntil: 0,
    bubblesUntil: 0,
    radarUntil: 0,
    powerPulseUntil: 0,
    lastZzzAt: 0,
    lookingAtMap: null,
    mapOpenTimer: null,
  },
  rover: {
    x: 0.14,
    y: 0.56,
    facing: 1,
    energy: 100,
    maxEnergy: 100,
    collected: 0,
    items: [],
    hazards: [],
    hasAlien: true,
    alienX: 0.84,
    alienY: 0.56,
  },
};

function isTouchDevice() {
  return window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window;
}
if (isTouchDevice()) document.body.classList.add('has-touch');

function syncBodyMode() {
  document.body.classList.toggle('mode-2p', state.mode === 2);
}
syncBodyMode();

function toast(msg, cls = '') {
  while (toastsEl.children.length >= 3) {
    toastsEl.firstElementChild.remove();
  }
  const el = document.createElement('div');
  el.className = `poe-toast ${cls}`;
  el.textContent = msg;
  toastsEl.appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

function burst(x, y, text, color = '#ffe169') {
  runtime.particles.push({ x, y, vx: (Math.random() - 0.5) * 28, vy: -42, text, color, life: 1.0, maxLife: 1.0 });
}

function onStickerUnlock(sticker) {
  if (!sticker) return;
  spaceAudio.playSticker();
  toast(`📖 New Sticker! ${sticker.icon} ${sticker.name}`, 'toast-sticker');
  updateHud();
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(320, Math.round(rect.width * dpr));
  canvas.height = Math.max(240, Math.round(rect.height * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function updateHud() {
  const world = getWorldById(state, state.currentWorldId);
  document.getElementById('poe-world-pill').textContent = `${world.icon} ${world.name}`;
  document.getElementById('poe-coins').textContent = `🪙 ${state.coins}`;
  document.getElementById('poe-res-ice').textContent = `🧊 ${state.resources.ice}`;
  document.getElementById('poe-res-rock').textContent = `🪨 ${state.resources.rock}`;
  document.getElementById('poe-res-crystal').textContent = `💎 ${state.resources.crystal}`;
  document.getElementById('poe-res-lettuce').textContent = `🥬 ${state.resources.lettuce}`;
  document.getElementById('poe-sticker-count').textContent = `${state.stickers.length}/${TOTAL_STICKERS}`;
  document.getElementById('poe-btn-mute').textContent = state.muted ? '🔇' : '🔊';
  const musicBtn = document.getElementById('poe-btn-music');
  if (musicBtn) musicBtn.textContent = state.musicStyle === 'cozy' ? '🌙 Music' : '🤪 Music';

  const showMeters = state.viewMode === 'base';
  statusStrip.hidden = !showMeters;
  if (showMeters) {
    const stats = computeBaseStats(state, world.id);
    document.getElementById('poe-bar-air').style.width = `${stats.air}%`;
    document.getElementById('poe-bar-power').style.width = `${stats.power}%`;
    document.getElementById('poe-bar-water').style.width = `${stats.water}%`;
    document.getElementById('poe-weather-pill').textContent = world.baseKind === 'skypod' ? '🎈 Floating Sky-Pod' : `🌦️ ${world.weather}`;
  }

  renderHotbar(world);
}

function getNearestBuiltSlot(worldId, px) {
  const base = ensureBaseForWorld(state, worldId);
  let bestSlot = -1;
  let bestDist = 0.22;
  for (let i = 0; i < 5; i += 1) {
    if (!base.slots[i]) continue;
    const d = Math.abs(px - BASE_SLOTS[i].x);
    if (d < bestDist) {
      bestDist = d;
      bestSlot = i;
    }
  }
  if (bestSlot < 0) bestSlot = base.slots.findIndex((r, idx) => idx < 5 && Boolean(r));
  return bestSlot;
}

function clearMapLook() {
  if (runtime.roomState.mapOpenTimer) {
    clearTimeout(runtime.roomState.mapOpenTimer);
    runtime.roomState.mapOpenTimer = null;
  }
  runtime.roomState.lookingAtMap = null;
}

function enterRoom(slotIndex) {
  spaceAudio.unlock();
  const base = ensureBaseForWorld(state, state.currentWorldId);
  const roomId = base.slots[slotIndex];
  if (!roomId || !ROOM_INTERIORS[roomId]) return;
  clearMapLook();
  state.viewMode = 'room';
  state.currentRoomSlot = slotIndex;
  state.currentRoomId = roomId;
  runtime.roomState.sitting.p1 = null;
  runtime.roomState.sitting.p2 = null;
  state.players.p1.x = 0.20;
  state.players.p1.y = 0.76;
  state.players.p1.facing = 1;
  state.players.p1.targetX = null;
  state.players.p1.targetY = null;
  state.players.p2.x = 0.34;
  state.players.p2.y = 0.76;
  state.players.p2.facing = 1;
  state.players.p2.targetX = null;
  state.players.p2.targetY = null;
  spaceAudio.playBuild();
  bannerEl.hidden = true;
  saveState(state);
  updateHud();
  const rm = ROOM_MAP[roomId];
  toast(`🚪 Inside ${rm.icon} ${rm.name}! Tap stuff or use buttons below!`);
}

function exitRoom() {
  spaceAudio.unlock();
  clearMapLook();
  const slot = state.currentRoomSlot;
  state.viewMode = 'base';
  state.currentRoomSlot = null;
  state.currentRoomId = null;
  runtime.roomState.sitting.p1 = null;
  runtime.roomState.sitting.p2 = null;
  if (Number.isInteger(slot) && BASE_SLOTS[slot]) {
    state.players.p1.x = Math.max(0.10, Math.min(0.88, BASE_SLOTS[slot].x));
    state.players.p1.y = 0.79;
  }
  spaceAudio.playClick();
  saveState(state);
  updateHud();
}

function goToAdjacentRoom(delta = 1) {
  const base = ensureBaseForWorld(state, state.currentWorldId);
  const built = base.slots.map((rid, idx) => (idx < 5 && rid ? idx : -1)).filter((i) => i >= 0);
  if (built.length <= 1) return;
  const cur = built.indexOf(state.currentRoomSlot);
  const next = built[(cur + delta + built.length) % built.length];
  enterRoom(next);
}

function handleRoomProp(propId, pid = 'p1') {
  const roomId = state.currentRoomId;
  const spec = ROOM_INTERIORS[roomId];
  if (!spec) return;
  const prop = spec.props.find((p) => p.id === propId);
  if (!prop) return;
  const rect = canvas.getBoundingClientRect();
  const px = prop.x * (rect.width || 960);
  const py = prop.y * (rect.height || 540) - 96;
  const rs = runtime.roomState;
  clearMapLook();

  if (prop.kind === 'sit' || prop.kind === 'nap') {
    if (rs.sitting[pid]?.propId === prop.id) {
      rs.sitting[pid] = null;
      spaceAudio.playClick();
      burst(px, py, 'Stand up!', '#fff');
      toast('🚶 Up and ready to explore!');
    } else {
      rs.sitting[pid] = {
        x: prop.sitX ?? prop.x,
        y: prop.sitY ?? prop.y,
        propId: prop.id,
        label: prop.label,
        sleeping: prop.kind === 'nap',
      };
      state.players[pid].x = prop.sitX ?? prop.x;
      state.players[pid].y = prop.sitY ?? prop.y;
      state.players[pid].targetX = null;
      state.players[pid].targetY = null;
      spaceAudio.playCharacterTap(state.players[pid].characterId);
      burst(px, py, prop.kind === 'nap' ? '💤 Zzz…' : '✨ Cozy!', '#ffe885');
      toast(prop.kind === 'nap' ? `🛏️ Cozy space nap on ${prop.label}! Walk anytime to wake up!` : `🪑 Sitting cozy on ${prop.label}! Walk or tap again to stand up!`);
    }
    if (pid === 'p1') renderHotbar(getWorldById(state, state.currentWorldId));
    return;
  }

  if (prop.kind === 'cocoa') {
    spaceAudio.playCollect();
    burst(px, py, '☕ Yum! ❤️', '#ffb8d9');
    toast('☕ Sipping warm space cocoa with marshmallows!');
  } else if (prop.kind === 'map') {
    rs.sitting[pid] = null;
    state.players[pid].x = 0.61;
    state.players[pid].y = 0.72;
    state.players[pid].targetX = null;
    state.players[pid].targetY = null;
    rs.lookingAtMap = pid;
    spaceAudio.playSticker();
    burst(px, py, '🗺️ Look at that!', '#9be8ff');
    toast('🗺️ Looking at the holographic Galaxy Map…');
    if (pid === 'p1') renderHotbar(getWorldById(state, state.currentWorldId));
    rs.mapOpenTimer = setTimeout(() => {
      rs.mapOpenTimer = null;
      if (state.viewMode === 'room' && state.currentRoomId === 'hub-dome') {
        modals.openGalaxyMap('solar');
      }
    }, 950);
  } else if (prop.kind === 'ball') {
    rs.ball.vx = (Math.random() > 0.5 ? 1 : -1) * (0.28 + Math.random() * 0.14);
    rs.ball.vy = -0.58;
    spaceAudio.playCharacterTap('stella');
    burst(px, py, '🎾 BOING!', '#c8ff6b');
    toast('🐾 Stella chases the bouncy space ball!');
  } else if (prop.kind === 'snack') {
    spaceAudio.playCollect();
    burst(px, py, '🦴 Crunch! 0% Sugar!', '#ffd8a8');
    toast('🦴 Stella gets a biscuit & Robo gets shiny zero-sugar bolts — NO sneeze!');
  } else if (prop.kind === 'recharge') {
    rs.sitting[pid] = { x: prop.sitX ?? prop.x, y: prop.sitY ?? prop.y, propId: prop.id, label: prop.label, sleeping: false };
    state.coins += 2;
    spaceAudio.playCharacterTap('robo');
    burst(px, py, '⚡ 100% BEEP! +2🪙', '#7ef7ff');
    toast('🤖 Robo recharge bay hums happy! (+2🪙)');
    saveState(state);
    updateHud();
    if (pid === 'p1') renderHotbar(getWorldById(state, state.currentWorldId));
  } else if (prop.kind === 'dish') {
    rs.dishAngle += 0.65;
    rs.powerPulseUntil = performance.now() + 2200;
    state.coins += 3;
    spaceAudio.playAlienBeep();
    burst(px, py, '🛰️ *PING!* +3🪙', '#9be8ff');
    toast('🛰️ Aimed the Solar Satellite dish! Signal locked! (+3🪙)', 'toast-alien');
    saveState(state);
    updateHud();
  } else if (prop.kind === 'boost') {
    rs.powerPulseUntil = performance.now() + 2600;
    spaceAudio.playBuild();
    burst(px, py, '⚡ MAX SUN!', '#ffe866');
    toast('⚡ Solar Satellite supercharged your base power!');
  } else if (prop.kind === 'harvest') {
    const base = ensureBaseForWorld(state, state.currentWorldId);
    if (base.lettuceProgress >= 1) {
      harvestLettuce();
      burst(px, py, '🥬 +1 +12🪙', '#9ef797');
    } else {
      base.lettuceProgress = Math.min(1, base.lettuceProgress + 0.34);
      spaceAudio.playCollect();
      burst(px, py, '🌱 Growing!', '#9ef797');
      toast(base.lettuceProgress >= 1 ? '✨ Space Lettuce is READY to pick!' : '💧 Watered the Space Lettuce — growing faster!');
    }
  } else if (prop.kind === 'mist') {
    const base = ensureBaseForWorld(state, state.currentWorldId);
    base.lettuceProgress = Math.min(1, base.lettuceProgress + 0.28);
    rs.mistUntil = performance.now() + 2800;
    spaceAudio.playCollect();
    burst(px, py, '💧 Sparkle Mist!', '#a8f0ff');
    toast('💧 Mist shower! The pink-LED plants love it!');
  } else if (prop.kind === 'telescope') {
    spaceAudio.playSticker();
    modals.openSupernovaLab();
  } else if (prop.kind === 'radar') {
    rs.radarUntil = performance.now() + 2800;
    spaceAudio.playAlienBeep();
    burst(px, py, '📡 BEEP-BOOP!', '#7ef29d');
    toast(state.alienBefriended ? '👽 TRAPPIST-1e alien friends wave back!' : '🛸 Alien signal spotted! Go outside or track it!', 'toast-alien');
  } else if (prop.kind === 'switch') {
    rs.powerPulseUntil = performance.now() + 2000;
    state.coins += 2;
    spaceAudio.playBuild();
    burst(px, py, '⚡ ZAP! +2🪙', '#ffe866');
    toast('⚡ Super Switch flipped! Backup batteries humming! (+2🪙)');
    saveState(state);
    updateHud();
  } else if (prop.kind === 'disco') {
    rs.discoUntil = performance.now() + 4200;
    spaceAudio.playSticker();
    burst(px, py, '🪩 PARTY!', '#ff96dc');
    toast('🪩 Rainbow Battery Disco Party!');
  } else if (prop.kind === 'bubbles') {
    rs.bubblesUntil = performance.now() + 3400;
    state.coins += 2;
    spaceAudio.playCollect();
    burst(px, py, '🫧 Pop! +2🪙', '#b8f2ff');
    toast('🫧 Mega Bubble Fountain! (+2🪙)');
    saveState(state);
    updateHud();
  } else if (prop.kind === 'chime') {
    spaceAudio.playSticker();
    burst(px, py, '🎵 Ting-ling!', '#dff7ff');
    toast('🧊 *Ding-ting-ling!* Musical space icicles!');
  }
}

function renderHotbar(world) {
  if (!runtime.started) {
    hotbar.hidden = true;
    return;
  }
  hotbar.hidden = false;
  hotbar.innerHTML = '';
  const mk = (label, cls, fn) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `poe-hot-btn ${cls}`;
    b.textContent = label;
    b.addEventListener('click', fn);
    hotbar.appendChild(b);
  };

  if (state.viewMode === 'base') {
    const nearSlot = getNearestBuiltSlot(world.id, state.players.p1.x);
    if (nearSlot >= 0) {
      const base = ensureBaseForWorld(state, world.id);
      const rm = ROOM_MAP[base.slots[nearSlot]];
      mk(`🚪 Enter ${rm.shortName}`, 'hot-warp', () => enterRoom(nearSlot));
    }
    mk('🚪 All Doors', 'hot-blue', () => modals.openDoorsModal());
    mk(world.baseKind === 'skypod' ? '🎈 Fly Probe Run!' : '🚙 Rover Run!', 'hot-rover', () => startRoverRun());
    mk('🔨 Build', 'hot-primary', () => {
      const base = ensureBaseForWorld(state, world.id);
      const empty = base.slots.findIndex((s, idx) => idx < 5 && !s);
      if (empty >= 0) modals.openBuildModal(empty);
      else toast('All 5 slots built! Warp to a new world or + Make Your Own Planet!');
    });
    if (state.alienUfoSpotted) {
      mk('🛸 Alien Signal!', 'hot-alien', () => meetAlienAndWarp());
    }
    if (state.alienBefriended) {
      mk('👽 TRAPPIST-1e', 'hot-pink', () => warpToWorld('trappist-1e'));
    }
  } else if (state.viewMode === 'room') {
    mk('🚪 Exit', 'hot-primary', () => exitRoom());
    const spec = ROOM_INTERIORS[state.currentRoomId] || ROOM_INTERIORS['hub-dome'];
    for (const prop of spec.props) {
      const isSittingHere = runtime.roomState.sitting.p1?.propId === prop.id;
      mk(isSittingHere ? '🧍 Stand' : prop.btn, isSittingHere ? 'is-active' : 'hot-blue', () => handleRoomProp(prop.id, 'p1'));
    }
    const base = ensureBaseForWorld(state, world.id);
    const builtCount = base.slots.filter((r, idx) => idx < 5 && r).length;
    if (builtCount > 1) {
      mk('🚪 Next →', 'hot-warp', () => goToAdjacentRoom(1));
    }
  } else if (state.viewMode === 'rover') {
    mk('🏠 Beam Back to Base', 'hot-primary', () => finishRoverRun('Returned safely with all your loot!'));
  } else if (state.viewMode === 'alien-base') {
    mk('👁️ Bakery', 'hot-alien', () => modals.openAlienShop('bakery'));
    mk('🍦 Ice Cream', 'hot-pink', () => modals.openAlienShop('ice-cream'));
    mk('🔧 Gear', 'hot-rover', () => modals.openAlienShop('gear'));
    mk('🎁 Souvenirs', 'hot-blue', () => modals.openAlienShop('souvenir'));
    mk('🧊 Europa', 'hot-warp', () => warpToWorld('europa'));
    mk('🏠 Mars', 'hot-primary', () => warpToWorld('mars'));
  } else if (state.viewMode === 'observatory') {
    if (world.id === 'betelgeuse') {
      mk('💥 Open Supernova Life Cycle!', 'hot-rover', () => modals.openSupernovaLab());
    }
    if (world.id === 'black-hole-merger') {
      mk('🌊 Hear Gravitational Wave!', 'hot-warp', () => {
        spaceAudio.unlock();
        spaceAudio.playLigoWhoop();
        toast('🌊 *WHOOP!* Real LIGO merger wave sound!');
      });
    }
    if (world.id === 'wormhole') {
      mk('🌀 Jump to Andromeda!', 'hot-warp', () => warpToWorld('andromeda'));
      mk('🛸 Jump to TRAPPIST-1e!', 'hot-alien', () => warpToWorld('trappist-1e'));
    }
    mk('📏 Compare Sizes', 'hot-blue', () => modals.openSizeComparator());
    mk('🏠 Back to Base', 'hot-primary', () => warpToWorld('mars'));
  }
}

function warpToWorld(worldId) {
  spaceAudio.unlock();
  spaceAudio.playWarp();
  clearMapLook();
  const world = getWorldById(state, worldId);
  state.currentWorldId = world.id;
  if (world.viewType === 'alien-base') {
    state.viewMode = 'alien-base';
    state.currentRoomSlot = null;
    state.currentRoomId = null;
    state.alienBefriended = true;
    unlockSticker(state, 'alien:trappist-1e', onStickerUnlock);
    unlockSticker(state, 'alien:twin-sisters', onStickerUnlock);
    unlockSticker(state, 'alien:green-alien-friend', onStickerUnlock);
    unlockSticker(state, 'alien:best-friends-badge', onStickerUnlock);
  } else if (world.viewType === 'observatory') {
    state.viewMode = 'observatory';
    state.currentRoomSlot = null;
    state.currentRoomId = null;
    if (world.id === 'black-hole-merger') spaceAudio.playLigoWhoop();
    if (world.id === 'wormhole') unlockSticker(state, 'space:secret-wormhole', onStickerUnlock);
  } else {
    state.viewMode = 'base';
    state.currentRoomSlot = null;
    state.currentRoomId = null;
    runtime.roomState.sitting.p1 = null;
    runtime.roomState.sitting.p2 = null;
    ensureBaseForWorld(state, world.id);
    if (world.baseKind === 'skypod') {
      unlockSticker(state, 'base:sky-pod-station', onStickerUnlock);
      if (['jupiter', 'saturn', 'uranus', 'neptune'].includes(world.id) && !state.gasGiantsVisited.includes(world.id)) {
        state.gasGiantsVisited.push(world.id);
      }
    }
    if (world.weather === 'aurora') unlockSticker(state, 'space:neon-aurora', onStickerUnlock);
    if (world.weather && !state.weathersSeen.includes(world.weather)) state.weathersSeen.push(world.weather);
  }

  if (!state.visitedWorlds.includes(world.id)) state.visitedWorlds.push(world.id);
  if (world.stickerId) unlockSticker(state, world.stickerId, onStickerUnlock);
  checkAutoBadges(state, onStickerUnlock);
  saveState(state);
  updateHud();
  bannerEl.hidden = true;
  toast(`🚀 Arrived at ${world.icon} ${world.name}!`);
}

function placeRoom(slotIndex, roomId) {
  const world = getWorldById(state, state.currentWorldId);
  const room = ROOM_MAP[roomId];
  const base = ensureBaseForWorld(state, world.id);
  if (!room || base.slots[slotIndex]) return;
  if (state.coins < room.cost.coins || state.resources.rock < room.cost.rock || state.resources.ice < room.cost.ice || state.resources.crystal < room.cost.crystal) {
    toast('Need a few more resources — take a quick Rover run!', 'toast-warn');
    return;
  }
  state.coins -= room.cost.coins;
  state.resources.rock -= room.cost.rock;
  state.resources.ice -= room.cost.ice;
  state.resources.crystal -= room.cost.crystal;
  base.slots[slotIndex] = roomId;
  spaceAudio.playBuild();
  unlockSticker(state, room.stickerId, onStickerUnlock);
  checkAutoBadges(state, onStickerUnlock);
  saveState(state);
  updateHud();
  toast(`🏠 Built ${room.icon} ${room.name}!`);
}

function harvestLettuce() {
  const base = ensureBaseForWorld(state, state.currentWorldId);
  if (base.lettuceProgress < 1) {
    toast('🌱 Growing under pink LEDs — almost ready!');
    return;
  }
  base.lettuceProgress = 0;
  state.resources.lettuce += 1;
  state.coins += 12;
  state.lettuceHarvested += 1;
  spaceAudio.playLettuce();
  unlockSticker(state, 'base:first-space-lettuce', onStickerUnlock);
  checkAutoBadges(state, onStickerUnlock);
  saveState(state);
  updateHud();
  toast('🥬 Harvested fresh Space Lettuce! (+12🪙)', 'toast-alien');
}

function startRoverRun() {
  spaceAudio.unlock();
  spaceAudio.playWarp();
  const world = getWorldById(state, state.currentWorldId);
  state.viewMode = 'rover';
  const tankLv = state.upgrades['air-tank-xl'] || 0;
  const maxE = 100 + tankLv * 35;
  const rv = runtime.rover;
  rv.x = 0.14;
  rv.y = 0.56;
  rv.facing = 1;
  rv.energy = maxE;
  rv.maxEnergy = maxE;
  rv.collected = 0;
  rv.hasAlien = world.baseKind !== 'skypod';
  rv.items = [];
  const pool = [
    { kind: 'ice', icon: '🧊' },
    { kind: 'rock', icon: '🪨' },
    { kind: 'crystal', icon: '💎' },
    { kind: 'cell', icon: '🔋' },
    { kind: 'coin', icon: '🪙' },
  ];
  for (let i = 0; i < 14; i += 1) {
    const p = pool[i % pool.length];
    rv.items.push({
      id: i,
      kind: p.kind,
      icon: p.icon,
      x: 0.22 + Math.random() * 0.62,
      y: 0.28 + Math.random() * 0.54,
    });
  }
  rv.hazards = [
    { x: 0.45, y: 0.35, vx: 0, vy: 0.14, r: 17 },
    { x: 0.66, y: 0.68, vx: 0, vy: -0.16, r: 19 },
  ];
  unlockSticker(state, 'base:rover', onStickerUnlock);
  unlockSticker(state, 'alien:mystery-ship', onStickerUnlock);
  bannerEl.hidden = false;
  bannerText.textContent = world.baseKind === 'skypod'
    ? '🎈 Fly your Sky-Pod Probe! Collect resources before battery runs low!'
    : '🚙 Drive with WASD / Arrows or click! Grab loot & visit the waving Alien!';
  bannerBtn.textContent = 'Return';
  bannerBtn.onclick = () => finishRoverRun('Returned safely to base!');
  updateHud();
}

function finishRoverRun(msg) {
  state.viewMode = 'base';
  state.roverRuns += 1;
  bannerEl.hidden = true;
  spaceAudio.playBeamSafe();
  checkAutoBadges(state, onStickerUnlock);
  saveState(state);
  updateHud();
  toast(`✨ ${msg}`);
}

function meetAlienAndWarp() {
  spaceAudio.unlock();
  spaceAudio.playAlienBeep();
  unlockSticker(state, 'alien:mystery-ship', onStickerUnlock);
  unlockSticker(state, 'alien:alien-signal', onStickerUnlock);
  unlockSticker(state, 'alien:green-alien-friend', onStickerUnlock);
  if (state.resources.lettuce > 0) {
    state.resources.lettuce -= 1;
    unlockSticker(state, 'alien:space-lettuce-gift', onStickerUnlock);
    toast('🥬 Shared Space Lettuce! Green alien: "BEST FRIENDS!"', 'toast-alien');
  } else {
    toast('👽 Green alien waves hi! Flying you to TRAPPIST-1e!', 'toast-alien');
  }
  state.alienBefriended = true;
  state.alienFriendship = 3;
  unlockSticker(state, 'alien:best-friends-badge', onStickerUnlock);
  saveState(state);
  warpToWorld('trappist-1e');
}

const modals = createModalController({
  getState: () => state,
  onSticker: onStickerUnlock,
  warpToWorld,
  placeRoom,
  enterRoom,
  toast,
  playSound: (kind) => {
    if (kind === 'collect') spaceAudio.playCollect();
    else if (kind === 'build') spaceAudio.playBuild();
    else if (kind === 'sticker') spaceAudio.playSticker();
    else if (kind === 'alien') spaceAudio.playAlienBeep();
    else if (kind === 'sneeze') spaceAudio.playSneeze();
    else if (kind === 'boom') spaceAudio.playSupernovaBoom();
    else if (kind === 'ligo') spaceAudio.playLigoWhoop();
    else spaceAudio.playClick();
  },
  setMode: (m) => {
    state.mode = m;
    syncBodyMode();
    saveState(state);
    updateHud();
  },
  replaceState: (next) => {
    state = next;
    spaceAudio.setMuted(state.muted);
    spaceAudio.setMusicStyle(state.musicStyle || 'silly');
    syncBodyMode();
    saveState(state);
    updateHud();
  },
  setMusicStyle: (style) => {
    state.musicStyle = style === 'cozy' ? 'cozy' : 'silly';
    spaceAudio.unlock();
    spaceAudio.setMusicStyle(state.musicStyle);
    saveState(state);
    updateHud();
    toast(state.musicStyle === 'cozy' ? '🌙 Cozy space music!' : '🤪 Silly giggly space music!');
  },
  playCharacterSound: (charId) => {
    spaceAudio.unlock();
    spaceAudio.playCharacterTap(charId);
  },
});

// Start screen character picker
const refreshPicker = () => {
  renderCharacterPicker(charPicker, state, (charId) => {
    spaceAudio.unlock();
    spaceAudio.playCharacterTap(charId);
    if (state.players.p1.characterId !== charId) {
      if (state.players.p2.characterId === charId) state.players.p2.characterId = state.players.p1.characterId;
      state.players.p1.characterId = charId;
    }
    refreshPicker();
    saveState(state);
  });
};
refreshPicker();

function startGame(mode) {
  spaceAudio.unlock();
  spaceAudio.playBuild();
  state.mode = mode;
  runtime.started = true;
  startOverlay.hidden = true;
  syncBodyMode();
  saveState(state);
  updateHud();
  toast('🚀 Welcome to Planet Odyssey Explorers! Click a + slot, your Greenhouse, or the Rover!');
}

document.getElementById('poe-start-1p').addEventListener('click', () => startGame(1));
document.getElementById('poe-start-2p').addEventListener('click', () => startGame(2));
document.getElementById('poe-start-galaxy').addEventListener('click', () => {
  startGame(state.mode);
  modals.openGalaxyMap('solar');
});

// Top HUD buttons
document.getElementById('poe-btn-galaxy').addEventListener('click', () => { spaceAudio.unlock(); modals.openGalaxyMap('solar'); });
document.getElementById('poe-btn-make-planet').addEventListener('click', () => { spaceAudio.unlock(); modals.openMakePlanet(); });
document.getElementById('poe-btn-supernova').addEventListener('click', () => { spaceAudio.unlock(); modals.openSupernovaLab(); });
document.getElementById('poe-btn-compare').addEventListener('click', () => { spaceAudio.unlock(); modals.openSizeComparator(); });
document.getElementById('poe-btn-stickers').addEventListener('click', () => { spaceAudio.unlock(); modals.openStickerBook(); });
document.getElementById('poe-btn-settings').addEventListener('click', () => { spaceAudio.unlock(); modals.openSettings(); });
document.getElementById('poe-btn-music').addEventListener('click', () => {
  spaceAudio.unlock();
  state.musicStyle = state.musicStyle === 'cozy' ? 'silly' : 'cozy';
  spaceAudio.setMusicStyle(state.musicStyle);
  spaceAudio.playClick();
  saveState(state);
  updateHud();
  toast(state.musicStyle === 'cozy' ? '🌙 Cozy space music!' : '🤪 Silly giggly space music!');
});
document.getElementById('poe-btn-mute').addEventListener('click', () => {
  spaceAudio.unlock();
  state.muted = !state.muted;
  spaceAudio.setMuted(state.muted);
  saveState(state);
  updateHud();
});
document.getElementById('poe-btn-postcard').addEventListener('click', () => {
  spaceAudio.unlock();
  try {
    const out = document.createElement('canvas');
    out.width = canvas.width;
    out.height = canvas.height;
    const octx = out.getContext('2d');
    octx.drawImage(canvas, 0, 0);
    octx.strokeStyle = '#fffdf8';
    octx.lineWidth = 22;
    octx.strokeRect(0, 0, out.width, out.height);
    octx.fillStyle = '#fffdf8';
    octx.fillRect(0, out.height - 54, out.width, 54);
    octx.fillStyle = '#2b235c';
    octx.font = 'bold 26px "Comic Sans MS", sans-serif';
    octx.textAlign = 'center';
    const w = getWorldById(state, state.currentWorldId);
    octx.fillText(`Greetings from ${w.name}! — Planet Odyssey Explorers!`, out.width / 2, out.height - 18);
    const link = document.createElement('a');
    link.download = `planet-odyssey-${w.id}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
    toast('📸 Saved Space Postcard PNG!');
  } catch {
    toast('📸 Postcard ready!');
  }
});

// Keyboard & Touch input
window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key) && document.getElementById('poe-modal-backdrop').hidden) {
    e.preventDefault();
  }
  keys.add(e.key.toLowerCase());
  if ((e.key === ' ' || e.key.toLowerCase() === 'e') && runtime.started && document.getElementById('poe-modal-backdrop').hidden) {
    triggerNearAction('p1');
  }
  if ((e.key === 'Enter' || e.key === '.') && state.mode === 2 && runtime.started && document.getElementById('poe-modal-backdrop').hidden) {
    triggerNearAction('p2');
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

document.querySelectorAll('.poe-touch-pad').forEach((pad) => {
  const pid = pad.dataset.touchPlayer;
  pad.querySelectorAll('[data-dir]').forEach((btn) => {
    const dir = btn.dataset.dir;
    const on = (e) => { e.preventDefault(); touchDirs[pid].add(dir); };
    const off = () => touchDirs[pid].delete(dir);
    btn.addEventListener('pointerdown', on);
    btn.addEventListener('pointerup', off);
    btn.addEventListener('pointerleave', off);
    btn.addEventListener('pointercancel', off);
  });
  const act = pad.querySelector('[data-action]');
  if (act) act.addEventListener('pointerdown', (e) => { e.preventDefault(); triggerNearAction(pid); });
});

function triggerNearAction(pid) {
  const p = state.players[pid];
  if (state.viewMode === 'alien-base') {
    let best = null;
    let bestDist = 0.14;
    for (const st of ALIEN_STALLS) {
      const d = Math.abs(p.x - st.x);
      if (d < bestDist) { best = st; bestDist = d; }
    }
    if (best) modals.openAlienShop(best.id);
    else if (p.x > 0.86) warpToWorld('europa');
  } else if (state.viewMode === 'room') {
    if (p.x < 0.16) { exitRoom(); return; }
    if (p.x > 0.84) { goToAdjacentRoom(1); return; }
    const spec = ROOM_INTERIORS[state.currentRoomId];
    if (!spec) return;
    let best = null;
    let bestDist = 0.18;
    for (const pr of spec.props) {
      const d = Math.hypot(p.x - pr.x, p.y - pr.y);
      if (d < bestDist) { best = pr; bestDist = d; }
    }
    if (best) handleRoomProp(best.id, pid);
  } else if (state.viewMode === 'base') {
    const nearSlot = getNearestBuiltSlot(state.currentWorldId, p.x);
    if (nearSlot >= 0) enterRoom(nearSlot);
  }
}

canvas.addEventListener('pointerdown', (e) => {
  if (!runtime.started || !document.getElementById('poe-modal-backdrop').hidden) return;
  spaceAudio.unlock();
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;

  if (state.viewMode === 'rover') {
    // Clicking lets mobile/mouse kids steer the Rover toward where they tap!
    runtime.rover.tapTargetX = mx / rect.width;
    runtime.rover.tapTargetY = Math.max(0.22, Math.min(0.84, my / rect.height));
    return;
  }

  for (const hb of runtime.hitboxes) {
    const dist = Math.hypot(mx - hb.x, my - hb.y);
    if (dist <= hb.r) {
      if (hb.kind === 'char') {
        spaceAudio.playCharacterTap(hb.charId);
        const emojiMap = { ira: '✨😄', mia: '💨⚡', ziggy: '🦘BOING!', stella: '🐾ARF!', robo: '🤖BEEP!' };
        burst(hb.x, hb.y - 24, emojiMap[hb.charId] || '✨', '#fff0a6');
        return;
      }
      if (hb.kind === 'slot') { modals.openBuildModal(hb.slotIndex); return; }
      if (hb.kind === 'room') { enterRoom(hb.slotIndex); return; }
      if (hb.kind === 'room-exit') { exitRoom(); return; }
      if (hb.kind === 'room-next') { enterRoom(hb.nextSlot); return; }
      if (hb.kind === 'room-prop') { handleRoomProp(hb.propId, 'p1'); return; }
      if (hb.kind === 'rover') { startRoverRun(); return; }
      if (hb.kind === 'ufo') { meetAlienAndWarp(); return; }
      if (hb.kind === 'stall') { spaceAudio.playCharacterTap('alien'); modals.openAlienShop(hb.stallId); return; }
      if (hb.kind === 'europa-portal') {
        unlockSticker(state, 'alien:europa-ice-portal', onStickerUnlock);
        warpToWorld('europa');
        return;
      }
    }
  }
  // Gentle tap-to-walk on base, alien-base, and inside rooms!
  if (state.viewMode === 'room' && (runtime.roomState.sitting.p1 || runtime.roomState.lookingAtMap)) {
    runtime.roomState.sitting.p1 = null;
    clearMapLook();
    renderHotbar(getWorldById(state, state.currentWorldId));
  }
  state.players.p1.targetX = Math.max(0.08, Math.min(0.92, mx / rect.width));
  state.players.p1.targetY = Math.max(0.68, Math.min(0.88, my / rect.height));
});

// Main 60 FPS Flipbook Loop!
let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const t = now / 1000;
  const rect = canvas.getBoundingClientRect();
  const w = rect.width || 960;
  const h = rect.height || 540;

  // Lettuce grows automatically inside every LED Greenhouse!
  const curBase = ensureBaseForWorld(state, state.currentWorldId);
  if (curBase.slots.includes('led-greenhouse') && curBase.lettuceProgress < 1) {
    curBase.lettuceProgress = Math.min(1, curBase.lettuceProgress + dt * 0.08);
  }

  // Update player walking in base, alien-base, and cozy room interiors!
  let prevNearSlot = state.viewMode === 'base' ? getNearestBuiltSlot(state.currentWorldId, state.players.p1.x) : -1;
  if (state.viewMode === 'base' || state.viewMode === 'alien-base' || state.viewMode === 'room') {
    const movePlayer = (pid, left, right, up, down) => {
      const p = state.players[pid];
      let dx = 0;
      let dy = 0;
      if (left) dx -= 1;
      if (right) dx += 1;
      if (up) dy -= 1;
      if (down) dy += 1;
      if (dx === 0 && dy === 0 && p.targetX != null) {
        const tx = p.targetX - p.x;
        const ty = p.targetY - p.y;
        if (Math.hypot(tx, ty) > 0.015) { dx = Math.sign(tx); dy = Math.sign(ty) * 0.5; }
        else { p.targetX = null; p.targetY = null; }
      } else if (dx !== 0 || dy !== 0) {
        p.targetX = null;
        p.targetY = null;
      }
      if (dx !== 0 || dy !== 0) {
        if (state.viewMode === 'room' && (runtime.roomState.sitting[pid] || runtime.roomState.lookingAtMap === pid)) {
          runtime.roomState.sitting[pid] = null;
          if (runtime.roomState.lookingAtMap === pid) clearMapLook();
          if (pid === 'p1') renderHotbar(getWorldById(state, state.currentWorldId));
        }
        p.x = Math.max(0.08, Math.min(0.92, p.x + dx * dt * 0.24));
        p.y = Math.max(0.68, Math.min(0.83, p.y + dy * dt * 0.16));
        if (dx !== 0) p.facing = dx > 0 ? 1 : -1;
        runtime.walkPhase[pid] += dt * 9;
        spaceAudio.playCharacterStep(p.characterId, pid);
      }
    };
    movePlayer(
      'p1',
      keys.has('a') || touchDirs.p1.has('left') || (state.mode === 1 && keys.has('arrowleft')),
      keys.has('d') || touchDirs.p1.has('right') || (state.mode === 1 && keys.has('arrowright')),
      keys.has('w') || touchDirs.p1.has('up') || (state.mode === 1 && keys.has('arrowup')),
      keys.has('s') || touchDirs.p1.has('down') || (state.mode === 1 && keys.has('arrowdown'))
    );
    if (state.mode === 2) {
      movePlayer(
        'p2',
        keys.has('arrowleft') || touchDirs.p2.has('left'),
        keys.has('arrowright') || touchDirs.p2.has('right'),
        keys.has('arrowup') || touchDirs.p2.has('up'),
        keys.has('arrowdown') || touchDirs.p2.has('down')
      );
    }
    if (state.viewMode === 'base' && getNearestBuiltSlot(state.currentWorldId, state.players.p1.x) !== prevNearSlot) {
      renderHotbar(getWorldById(state, state.currentWorldId));
    }
  }

  // Bouncy ball physics inside Stella & Robo's Pod + cozy Zzz sparkles while napping!
  if (state.viewMode === 'room') {
    const rs = runtime.roomState;
    if (state.currentRoomId === 'pet-bay') {
      const b = rs.ball;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += 1.35 * dt;
      if (b.y >= 0.77) {
        b.y = 0.77;
        b.vy = Math.abs(b.vy) > 0.08 ? -b.vy * 0.62 : 0;
        b.vx *= 0.85;
      }
      if (b.x < 0.16 || b.x > 0.84) {
        b.x = Math.max(0.16, Math.min(0.84, b.x));
        b.vx *= -0.78;
      }
    }
    if ((rs.sitting.p1?.sleeping || rs.sitting.p2?.sleeping) && now - rs.lastZzzAt > 950) {
      rs.lastZzzAt = now;
      burst(w * 0.72, h * 0.67 - 48, 'Zzz…', '#fff5b5');
    }
  }

  // Update Rover Survival Run!
  if (state.viewMode === 'rover') {
    const rv = runtime.rover;
    const speed = 0.28 + (state.upgrades['rover-turbo'] || 0) * 0.08;
    let dx = 0;
    let dy = 0;
    if (keys.has('a') || keys.has('arrowleft') || touchDirs.p1.has('left')) dx -= 1;
    if (keys.has('d') || keys.has('arrowright') || touchDirs.p1.has('right')) dx += 1;
    if (keys.has('w') || keys.has('arrowup') || touchDirs.p1.has('up')) dy -= 1;
    if (keys.has('s') || keys.has('arrowdown') || touchDirs.p1.has('down')) dy += 1;
    if (dx === 0 && dy === 0 && rv.tapTargetX != null) {
      const tx = rv.tapTargetX - rv.x;
      const ty = rv.tapTargetY - rv.y;
      if (Math.hypot(tx, ty) > 0.02) { dx = tx / Math.hypot(tx, ty); dy = ty / Math.hypot(tx, ty); }
      else { rv.tapTargetX = null; rv.tapTargetY = null; }
    } else if (dx !== 0 || dy !== 0) {
      rv.tapTargetX = null;
      rv.tapTargetY = null;
    }
    rv.x = Math.max(0.06, Math.min(0.92, rv.x + dx * dt * speed));
    rv.y = Math.max(0.24, Math.min(0.86, rv.y + dy * dt * speed * 1.1));
    if (dx !== 0) rv.facing = dx > 0 ? 1 : -1;
    if (dx !== 0 || dy !== 0) {
      const worldNow = getWorldById(state, state.currentWorldId);
      spaceAudio.playCharacterStep(worldNow.baseKind === 'skypod' ? 'skypod' : 'rover', 'vehicle');
    }

    // Gentle battery/air drain (forgiving auto-beam home!)
    rv.energy -= dt * 3.8;
    if (rv.energy <= 0) {
      finishRoverRun('Low battery! Safe Beam-Back rescued you with all your loot!');
    }

    // Collect pickups (Magnet scoop pulls them in!)
    const pullR = 0.06 + (state.upgrades['magnet-scoop'] || 0) * 0.04;
    for (let i = rv.items.length - 1; i >= 0; i -= 1) {
      const it = rv.items[i];
      if (Math.hypot(it.x - rv.x, it.y - rv.y) < pullR) {
        if (it.kind === 'ice') state.resources.ice += 1;
        else if (it.kind === 'rock') state.resources.rock += 1;
        else if (it.kind === 'crystal') state.resources.crystal += 1;
        else if (it.kind === 'coin') state.coins += 10;
        else if (it.kind === 'cell') rv.energy = Math.min(rv.maxEnergy, rv.energy + 22);
        rv.collected += 1;
        spaceAudio.playCollect();
        burst(it.x * w, it.y * h, `${it.icon}+1`);
        rv.items.splice(i, 1);
        updateHud();
      }
    }

    // Gentle moving mini-meteors
    for (const m of rv.hazards) {
      m.y += m.vy * dt;
      if (m.y < 0.24 || m.y > 0.84) m.vy *= -1;
      if (Math.hypot(m.x - rv.x, m.y - rv.y) < 0.048) {
        rv.energy = Math.max(10, rv.energy - 5);
        m.y = m.y < 0.5 ? 0.8 : 0.26;
        burst(rv.x * w, rv.y * h - 18, 'Boop! -5%', '#ffb3b3');
      }
    }

    // Reached the waving green alien on the Rover run!
    if (rv.hasAlien && Math.hypot(rv.x - rv.alienX, rv.y - rv.alienY) < 0.09) {
      rv.hasAlien = false;
      state.roverRuns += 1;
      meetAlienAndWarp();
    }
  }

  // Update floating particles
  for (let i = runtime.particles.length - 1; i >= 0; i -= 1) {
    const p = runtime.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) runtime.particles.splice(i, 1);
  }

  renderGameCanvas(ctx, w, h, state, runtime, t);
  requestAnimationFrame(frame);
}

updateHud();
requestAnimationFrame(frame);
