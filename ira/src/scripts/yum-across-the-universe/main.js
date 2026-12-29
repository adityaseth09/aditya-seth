/**
 * Main entrypoint & loop for Yum Across the Universe! (designed by Ira, age 8).
 */
import { CHARACTERS, CHARACTER_MAP } from './data/characters.js';
import { PLACE_MAP } from './data/places.js';
import { resolveDishForDiet } from './data/recipes.js';
import { DECOR_MAP, OUTFIT_MAP, getNextSlotCost } from './data/shop.js';
import { TOTAL_STICKERS, syncStickers } from './data/stickers.js';
import { createInitialState, loadState, saveState } from './state/save.js';
import { sound } from './audio.js';
import { WorldScene } from './render/scene.js';
import { drawCharacter } from './render/sprites.js';
import { openCookingMiniGame } from './render/minigame.js';
import {
  exportPostcard,
  openAtlasModal,
  openBirthdayModal,
  openCustomRecipeModal,
  openMenuModal,
  openPassportModal,
  openPronounceModal,
  openSettingsModal,
  openShopModal,
  openStickersModal,
  openStoriesModal,
  openTasteTestModal,
} from './render/modals.js';

const app = document.getElementById('yatu-app');
if (app) init();

function init() {
  let state = loadState();
  sound.setMuted(state.muted);
  sound.setMusicStyle(state.musicStyle);

  const canvas = document.getElementById('yatu-canvas');
  const scene = new WorldScene(canvas);
  const startOverlay = document.getElementById('yatu-start-overlay');
  const introSplash = document.getElementById('yatu-intro-splash');
  const charPicker = document.getElementById('yatu-char-picker');
  const backdrop = document.getElementById('yatu-modal-backdrop');
  const modalBox = document.getElementById('yatu-modal-content');
  const toastWrap = document.getElementById('yatu-toasts');

  const runtime = {
    walkPhases: { p1: 0, p2: 0 },
    dizzyTimers: { p1: 0, p2: 0 },
    alienMood: 'happy',
    alienMoodTimer: 0,
    customerLine: '',
    customerLineTimer: 0,
  };

  let modalOpen = false;
  const keys = new Set();
  const touchDirs = { p1: new Set(), p2: new Set() };

  function toast(msg, kind = 'info') {
    const el = document.createElement('div');
    el.className = `yatu-toast yatu-toast-${kind}`;
    el.textContent = msg;
    toastWrap.appendChild(el);
    while (toastWrap.children.length > 3) toastWrap.removeChild(toastWrap.firstChild);
    setTimeout(() => {
      el.classList.add('fade');
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  function closeModal() {
    modalOpen = false;
    backdrop.hidden = true;
    modalBox.innerHTML = '';
  }

  function checkNewStickers() {
    const earned = syncStickers(state);
    if (earned.length) {
      saveState(state);
      earned.slice(0, 2).forEach((st) => toast(`🌟 New Sticker: ${st.emoji} ${st.name}!`, 'purple'));
    }
  }

  function syncHud() {
    checkNewStickers();
    const place = PLACE_MAP[state.currentPlaceId] || PLACE_MAP.jp;
    document.getElementById('yatu-place-pill').textContent = `${place.flag} ${place.shortName || place.name}`;
    document.getElementById('yatu-coins').textContent = `🪙 ${state.coins}`;
    document.getElementById('yatu-passport-count').textContent = `${state.visitedPlaces.length}`;
    const stEl = document.getElementById('yatu-sticker-count');
    if (stEl) stEl.textContent = `${(state.stickers || []).length}/${TOTAL_STICKERS}`;

    document.querySelectorAll('[data-hud-diet]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.hudDiet === state.dietMode);
    });
    const musicBtn = document.getElementById('yatu-btn-music');
    if (musicBtn) {
      const mLabels = { bubbly: '🎵 Bubbly', cozy: '🎵 Cozy', sleepy: '🎵 Sleepy', space: '🎵 Space', off: '🎵 Off' };
      musicBtn.textContent = mLabels[state.musicStyle] || '🎵 Bubbly';
    }
    const muteBtn = document.getElementById('yatu-btn-mute');
    if (muteBtn) muteBtn.textContent = state.muted ? '🔇' : '🔊';
    const p2Pad = document.querySelector('.yatu-touch-p2');
    if (p2Pad) p2Pad.hidden = state.mode !== 2;
  }

  function setDietMode(mode) {
    state.dietMode = mode;
    if ((mode === 'no-meat' || mode === 'no-veg') && !state.dietSwapsUsed.includes(mode)) {
      state.dietSwapsUsed.push(mode);
    }
    saveState(state);
    sound.swap();
    syncHud();
    if (mode === 'no-meat') toast('🌱 No Meat ON — meat dishes swapped to veggie!', 'green');
    else if (mode === 'no-veg') toast('🍖 No Veg ON — veggie dishes swapped to meat!', 'red');
    else toast('🍽️ Showing both meat & veggie options!', 'info');
  }

  function triggerRoboSneezeIfNeeded(hasSugar, dishName) {
    if (!hasSugar) return;
    const active = state.mode === 2 ? ['p1', 'p2'] : ['p1'];
    active.forEach((key) => {
      if (state.players[key].characterId === 'robo') {
        runtime.dizzyTimers[key] = 3.2;
        state.roboSneezes += 1;
        sound.sneeze();
        scene.spawnParticles(state.players[key].x, 0.65, '#7cf2ff', 20, '✨');
        scene.spawnFloater(state.players[key].x, 0.56, 'ACHOO!! (sugar!) 🤧', '#ff8ec7');
        toast(`🤧 Robo sneezed neon sparkles from sugary ${dishName}!`, 'pink');
      }
    });
  }

  function travelTo(placeId) {
    const place = PLACE_MAP[placeId];
    if (!place) return;
    state.currentPlaceId = placeId;
    if (!state.visitedPlaces.includes(placeId)) {
      state.visitedPlaces.push(placeId);
      toast(`📘 New Passport stamp: ${place.flag} ${place.name}!`, 'purple');
    } else {
      toast(`🚀 Landed at ${place.flag} ${place.name}!`, 'info');
    }
    runtime.customerLine = place.customerType === 'nasa'
      ? place.nasaLines[0]
      : place.customerType === 'alien'
        ? place.alienLines[0]
        : '';
    runtime.customerLineTimer = 4.5;
    saveState(state);
    sound.launch();
    scene.spawnParticles(0.24, 0.65, '#ffe04d', 18, '✨');
    syncHud();
    closeModal();
  }

  function buySlot() {
    const cost = getNextSlotCost(state.customSlots);
    if (state.coins < cost) { toast(`Need ${cost} 🪙 for +1 custom slot!`, 'red'); return false; }
    state.coins -= cost;
    state.customSlots += 1;
    saveState(state);
    sound.buy();
    syncHud();
    toast(`✨ Unlocked Custom Recipe Slot #${state.customSlots}!`, 'green');
    return true;
  }

  function unlockDish(dish) {
    if (state.coins < dish.unlockCost) { toast(`Need ${dish.unlockCost} 🪙 to unlock!`, 'red'); return false; }
    state.coins -= dish.unlockCost;
    state.unlockedRecipeIds.push(dish.id);
    saveState(state);
    sound.buy();
    syncHud();
    toast(`🔓 Unlocked ${dish.vegName}!`, 'green');
    return true;
  }

  function cookDish(dish) {
    const place = PLACE_MAP[state.currentPlaceId] || PLACE_MAP.jp;
    const resolved = resolveDishForDiet(dish, state.dietMode);
    modalOpen = true;
    openCookingMiniGame(
      backdrop,
      modalBox,
      dish,
      resolved,
      place,
      () => {
        closeModal();
        const earned = dish.price || 24;
        state.coins += earned;
        state.totalEarned += earned;
        state.dishesSold += 1;
        if (!state.cookedDishIds.includes(dish.id)) state.cookedDishIds.push(dish.id);
        runtime.customerLine = `Yum! Loved ${resolved.name}!`;
        runtime.customerLineTimer = 4;
        runtime.alienMood = 'cheer';
        runtime.alienMoodTimer = 3.5;
        scene.spawnParticles(0.62, 0.66, '#ffe04d', 18, '🪙');
        scene.spawnFloater(0.62, 0.56, `+${earned} 🪙`, '#ffe04d');
        sound.coin();
        toast(`Sold ${resolved.name} for +${earned} 🪙!`, 'green');
        triggerRoboSneezeIfNeeded(dish.hasSugar, resolved.name);
        saveState(state);
        syncHud();
      },
      () => { closeModal(); }
    );
  }

  const modalHooks = {
    onClose: closeModal,
    onTravel: travelTo,
    onToast: (m) => toast(m, 'info'),
    onSetDiet: setDietMode,
    onCookDish: cookDish,
    onUnlockDish: unlockDish,
    onBuySlot: buySlot,
    onOpenCustom: () => openCustomRecipeModal(backdrop, modalBox, state, modalHooks),
    onOpenTasteTest: () => openTasteTestModal(backdrop, modalBox, state, modalHooks),
    onSaveRecipe: (rec) => {
      state.customRecipes.push(rec);
      saveState(state);
      sound.buy();
      toast(`⭐ Saved "${rec.name}" to your menu!`, 'green');
      openMenuModal(backdrop, modalBox, state, modalHooks);
    },
    onTasteTestDone: (placeId, dishName, good1, bad, bonus) => {
      state.coins += bonus;
      state.totalEarned += bonus;
      state.tasteTestsDone += 1;
      state.tasteTestHistory.unshift({ placeId, dishName, good1, bad, ts: Date.now() });
      runtime.alienMood = 'cheer';
      runtime.alienMoodTimer = 4;
      scene.spawnParticles(0.65, 0.6, '#73f2a0', 22, '🎉');
      scene.spawnFloater(0.62, 0.5, `+${bonus} 🪙`, '#ffe04d');
      saveState(state);
      syncHud();
    },
    onCelebrateBirthday: (placeId, who, dessert, message) => {
      state.birthdaysCelebrated += 1;
      state.coins += 25;
      state.totalEarned += 25;
      state.birthdayHistory.unshift({ placeId, who, dessert, message, ts: Date.now() });
      scene.spawnParticles(0.55, 0.5, '#ff8ec7', 28, '🎂');
      scene.spawnFloater(0.55, 0.45, 'HAPPY BIRTHDAY! 🎉', '#ffe04d');
      triggerRoboSneezeIfNeeded(true, dessert);
      saveState(state);
      syncHud();
    },
    onBuyOutfit: (id, target) => {
      const o = OUTFIT_MAP[id];
      if (!o || state.coins < o.cost) { toast(`Need ${o?.cost || 0} 🪙!`, 'red'); return false; }
      state.coins -= o.cost;
      state.ownedOutfits.push(id);
      state.equippedOutfits[target] = id;
      saveState(state);
      sound.buy();
      syncHud();
      toast(`👗 Bought & put on ${o.name}!`, 'pink');
      return true;
    },
    onWearOutfit: (id, target) => {
      state.equippedOutfits[target] = id;
      saveState(state);
      sound.click();
      toast(`✨ Equipped ${OUTFIT_MAP[id]?.name || id}!`, 'info');
    },
    onBuyDecor: (id) => {
      const d = DECOR_MAP[id];
      if (!d || state.coins < d.cost) { toast(`Need ${d?.cost || 0} 🪙!`, 'red'); return false; }
      state.coins -= d.cost;
      state.ownedDecor.push(id);
      state.placedDecor.push(id);
      saveState(state);
      sound.buy();
      syncHud();
      toast(`🎨 Added ${d.name} to your Rocket Food Truck!`, 'green');
      return true;
    },
    onToggleDecor: (id) => {
      if (state.placedDecor.includes(id)) state.placedDecor = state.placedDecor.filter((x) => x !== id);
      else state.placedDecor.push(id);
      saveState(state);
      sound.click();
    },
    onSetMusic: (m) => {
      state.musicStyle = m;
      state.muted = m === 'off';
      sound.setMuted(state.muted);
      sound.setMusicStyle(m);
      saveState(state);
      syncHud();
    },
    onImportState: (next) => {
      state = next;
      saveState(state);
      sound.setMuted(state.muted);
      sound.setMusicStyle(state.musicStyle);
      syncHud();
      closeModal();
      toast('📥 Save loaded!', 'green');
    },
    onReset: () => {
      state = createInitialState();
      saveState(state);
      syncHud();
      closeModal();
      toast('🔄 Fresh kitchen ready!', 'info');
    },
  };

  // ---- Start Overlay Character Picker (ALL 8 crew members drawn live with exact hairstyles!) ----
  let selectingSlot = 'p1';
  function renderPicker() {
    charPicker.innerHTML = '';
    CHARACTERS.forEach((c) => {
      const card = document.createElement('button');
      card.type = 'button';
      const isP1 = state.players.p1.characterId === c.id;
      const isP2 = state.players.p2.characterId === c.id;
      card.className = `yatu-char-card ${isP1 ? 'is-p1' : ''} ${isP2 ? 'is-p2' : ''}`;
      const av = document.createElement('canvas');
      av.width = 76;
      av.height = 84;
      drawCharacter(av.getContext('2d'), c.id, 38, 76, 0.94, 1, 0, { outfitId: 'starter' });
      const nm = document.createElement('strong');
      nm.textContent = c.name;
      const tag = document.createElement('small');
      tag.textContent = c.tagline;
      card.append(av, nm, tag);
      if (isP1 || isP2) {
        const b = document.createElement('span');
        b.className = 'yatu-slot-badge';
        b.textContent = isP1 && isP2 ? 'P1+P2' : isP1 ? 'P1' : 'P2';
        card.appendChild(b);
      }
      card.onclick = () => {
        sound.characterTap(c.id);
        state.players[selectingSlot].characterId = c.id;
        selectingSlot = selectingSlot === 'p1' ? 'p2' : 'p1';
        saveState(state);
        renderPicker();
      };
      charPicker.appendChild(card);
    });
  }
  renderPicker();

  // Animated "YUM!!" / "...ACROSS THE UNIVERSE!!" intro splash!
  let introDone = false;
  function dismissIntro() {
    if (introDone) return;
    introDone = true;
    sound.unlock();
    sound.alienCheer();
    if (introSplash) {
      introSplash.classList.add('fade-out');
      setTimeout(() => {
        introSplash.hidden = true;
        startOverlay.hidden = false;
      }, 360);
    } else {
      startOverlay.hidden = false;
    }
  }
  if (introSplash) {
    introSplash.addEventListener('click', dismissIntro);
    introSplash.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); dismissIntro(); }
    });
    setTimeout(dismissIntro, 3800);
  } else {
    startOverlay.hidden = false;
  }

  function startGame(mode) {
    sound.unlock();
    sound.click();
    state.mode = mode;
    saveState(state);
    startOverlay.hidden = true;
    syncHud();
    toast(`Welcome, Chef ${CHARACTER_MAP[state.players.p1.characterId].name}! Tap the Rocket Truck to cook!`, 'green');
  }

  document.getElementById('yatu-start-1p').onclick = () => startGame(1);
  document.getElementById('yatu-start-2p').onclick = () => startGame(2);
  document.getElementById('yatu-start-atlas').onclick = () => {
    startGame(state.mode);
    modalOpen = true;
    openAtlasModal(backdrop, modalBox, state, travelTo, closeModal);
  };

  // ---- HUD Wiring ----
  document.getElementById('yatu-btn-cook').onclick = () => { sound.unlock(); sound.click(); modalOpen = true; openMenuModal(backdrop, modalBox, state, modalHooks); };
  document.getElementById('yatu-btn-atlas').onclick = () => { sound.unlock(); sound.click(); modalOpen = true; openAtlasModal(backdrop, modalBox, state, travelTo, closeModal); };
  document.getElementById('yatu-btn-custom').onclick = () => { sound.unlock(); sound.click(); modalOpen = true; openCustomRecipeModal(backdrop, modalBox, state, modalHooks); };
  document.getElementById('yatu-btn-taste').onclick = () => { sound.unlock(); sound.click(); modalOpen = true; openTasteTestModal(backdrop, modalBox, state, modalHooks); };
  document.getElementById('yatu-btn-bday').onclick = () => { sound.unlock(); sound.birthday(); modalOpen = true; openBirthdayModal(backdrop, modalBox, state, modalHooks); };
  document.getElementById('yatu-btn-shop').onclick = () => { sound.unlock(); sound.click(); modalOpen = true; openShopModal(backdrop, modalBox, state, modalHooks, 'outfits'); };
  document.getElementById('yatu-btn-stories').onclick = () => { sound.unlock(); sound.click(); state.openedStories = true; modalOpen = true; syncHud(); openStoriesModal(backdrop, modalBox, state, modalHooks); };
  document.getElementById('yatu-btn-say').onclick = () => { sound.unlock(); sound.click(); state.openedSayIt = true; modalOpen = true; syncHud(); openPronounceModal(backdrop, modalBox, modalHooks); };
  document.getElementById('yatu-btn-stickers').onclick = () => { sound.unlock(); sound.click(); modalOpen = true; syncHud(); openStickersModal(backdrop, modalBox, state, closeModal); };
  document.getElementById('yatu-btn-passport').onclick = () => { sound.unlock(); sound.click(); modalOpen = true; openPassportModal(backdrop, modalBox, state, closeModal); };
  document.getElementById('yatu-btn-postcard').onclick = () => { sound.click(); exportPostcard(state); state.postcardsSaved = (state.postcardsSaved || 0) + 1; syncHud(); toast('📸 Saved your Yum Postcard PNG!', 'purple'); };
  document.getElementById('yatu-btn-settings').onclick = () => { sound.click(); modalOpen = true; openSettingsModal(backdrop, modalBox, state, modalHooks); };
  document.getElementById('yatu-btn-music').onclick = () => {
    sound.unlock();
    const order = ['bubbly', 'cozy', 'sleepy', 'space'];
    const idx = order.indexOf(state.musicStyle);
    const next = order[(idx + 1) % order.length];
    state.musicStyle = next;
    state.switchedMusic = true;
    state.muted = false;
    sound.setMuted(false);
    sound.setMusicStyle(next);
    saveState(state);
    syncHud();
    const names = { bubbly: '🫧 Bubbly Kitchen', cozy: '🌸 Cozy Café', sleepy: '😴 Sleepy Lullaby', space: '🚀 Silly Space Boop' };
    toast(`Now playing: ${names[next]}`, 'pink');
  };
  document.getElementById('yatu-btn-mute').onclick = () => {
    state.muted = !state.muted;
    sound.setMuted(state.muted);
    saveState(state);
    syncHud();
  };
  document.querySelectorAll('[data-hud-diet]').forEach((btn) => {
    btn.onclick = () => { sound.unlock(); setDietMode(btn.dataset.hudDiet); };
  });

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  // Canvas interactions (click truck -> cook, click characters -> silly sound!)
  canvas.addEventListener('pointerdown', (e) => {
    sound.unlock();
    const r = canvas.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    const hit = scene.hitTest(px, py);
    if (hit === 'truck') {
      sound.click();
      modalOpen = true;
      openMenuModal(backdrop, modalBox, state, modalHooks);
    } else if (hit && hit.startsWith('player-')) {
      const k = hit.replace('player-', '');
      sound.characterTap(state.players[k].characterId);
      scene.spawnParticles(state.players[k].x, 0.65, '#ff8ec7', 10, '💖');
    } else if (hit && hit.startsWith('cust-')) {
      const place = PLACE_MAP[state.currentPlaceId] || PLACE_MAP.jp;
      if (place.customerType === 'alien') sound.alienCheer();
      else sound.click();
      scene.spawnParticles(px / scene.width, py / scene.height, '#ffe04d', 8, '⭐');
    } else if (!modalOpen) {
      // Gentle walk-to-tap for P1!
      const targetX = Math.max(0.12, Math.min(0.88, px / scene.width));
      state.players.p1.facing = targetX >= state.players.p1.x ? 1 : -1;
      state.players.p1.x = targetX;
      runtime.walkPhases.p1 += 1.4;
      saveState(state);
    }
  });

  // Keyboard (P1 WASD, P2 Arrows)
  window.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA'].includes(e.target?.tagName)) return;
    keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));

  // Touch pads
  document.querySelectorAll('.yatu-dpad-btn').forEach((btn) => {
    const p = btn.closest('[data-touch-player]').dataset.touchPlayer;
    const dir = btn.dataset.dir;
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); touchDirs[p].add(dir); });
    btn.addEventListener('pointerup', () => touchDirs[p].delete(dir));
    btn.addEventListener('pointerleave', () => touchDirs[p].delete(dir));
  });
  document.querySelectorAll('.yatu-touch-action').forEach((btn) => {
    btn.onclick = () => { modalOpen = true; openMenuModal(backdrop, modalBox, state, modalHooks); };
  });

  // Expose helper for testing/inspection
  window.__yatu = {
    getState: () => state,
    travelTo,
    setDietMode,
    openModal: (name) => {
      modalOpen = true;
      if (name === 'atlas') openAtlasModal(backdrop, modalBox, state, travelTo, closeModal);
      if (name === 'menu') openMenuModal(backdrop, modalBox, state, modalHooks);
      if (name === 'custom') openCustomRecipeModal(backdrop, modalBox, state, modalHooks);
      if (name === 'taste') openTasteTestModal(backdrop, modalBox, state, modalHooks);
      if (name === 'birthday') openBirthdayModal(backdrop, modalBox, state, modalHooks);
      if (name === 'shop') openShopModal(backdrop, modalBox, state, modalHooks, 'outfits');
      if (name === 'stories') openStoriesModal(backdrop, modalBox, state, modalHooks);
      if (name === 'say') openPronounceModal(backdrop, modalBox, modalHooks);
      if (name === 'stickers') openStickersModal(backdrop, modalBox, state, closeModal);
      if (name === 'passport') openPassportModal(backdrop, modalBox, state, closeModal);
    },
  };

  window.addEventListener('resize', () => scene.resize());
  scene.resize();
  syncHud();

  let last = performance.now();
  let t = 0;
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;

    if (!modalOpen && startOverlay.hidden) {
      const p1Left = keys.has('KeyA') || touchDirs.p1.has('left');
      const p1Right = keys.has('KeyD') || touchDirs.p1.has('right');
      const p2Left = keys.has('ArrowLeft') || touchDirs.p2.has('left');
      const p2Right = keys.has('ArrowRight') || touchDirs.p2.has('right');
      const spd = 0.28;
      if (p1Left) { state.players.p1.x = Math.max(0.1, state.players.p1.x - spd * dt); state.players.p1.facing = -1; runtime.walkPhases.p1 += dt * 12; }
      if (p1Right) { state.players.p1.x = Math.min(0.9, state.players.p1.x + spd * dt); state.players.p1.facing = 1; runtime.walkPhases.p1 += dt * 12; }
      if (state.mode === 2) {
        if (p2Left) { state.players.p2.x = Math.max(0.1, state.players.p2.x - spd * dt); state.players.p2.facing = -1; runtime.walkPhases.p2 += dt * 12; }
        if (p2Right) { state.players.p2.x = Math.min(0.9, state.players.p2.x + spd * dt); state.players.p2.facing = 1; runtime.walkPhases.p2 += dt * 12; }
      }
    }
    ['p1', 'p2'].forEach((k) => {
      if (runtime.dizzyTimers[k] > 0) runtime.dizzyTimers[k] = Math.max(0, runtime.dizzyTimers[k] - dt);
    });
    if (runtime.alienMoodTimer > 0) {
      runtime.alienMoodTimer -= dt;
      if (runtime.alienMoodTimer <= 0) runtime.alienMood = 'happy';
    }
    if (runtime.customerLineTimer > 0) {
      runtime.customerLineTimer -= dt;
      if (runtime.customerLineTimer <= 0) runtime.customerLine = '';
    }

    scene.render(state, t, dt, runtime);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
