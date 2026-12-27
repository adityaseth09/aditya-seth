import { CHARACTERS } from '../data/characters.js';
import { SHOP_SEEDS, SEED_MAP, MUTATIONS, SIZE_LABELS, computeCropValue, formatCropDisplayName } from '../data/seeds.js';
import { EGGS } from '../data/eggs.js';
import { DECORATIONS, DECORATION_MAP } from '../data/decorations.js';
import { EXPANSIONS, getExpansion } from '../data/expansions.js';
import { getWeatherEntry, formatCountdown } from '../state/weather.js';
import { ALL_STICKERS, getStickerProgress } from '../state/stickers.js';
import { exportSaveCode, importSaveCode, createInitialState, saveState } from '../state/store.js';
import { getDealInfo, buySeed, buyEgg, buyDecoration, buyExpansion, sellBasketItem, sellAllUnlocked } from '../systems/economy.js';
import { toggleBasketLock, togglePlantLock, harvestPlant, waterPlant, growAllPlants, GROW_ALL_COST } from '../systems/plants.js';
import { getIconDataURL, getMerchantMiloSVG } from './sprites.js';

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

export class GameUI {
  constructor(rootEl, getState, getRuntime, events, callbacks) {
    this.root = rootEl;
    this.getState = getState;
    this.getRuntime = getRuntime;
    this.events = events;
    this.callbacks = callbacks;

    this.activeModal = null; // null | 'shop' | 'milo' | 'stickers' | 'settings'
    this.shopTab = 'seeds';
    this.shopBuyer = 'p1';
    this.miloStep = 'ask'; // 'ask' | 'sell'
    this.miloSpeech = 'Do you want to sell?';
    this.settingsMsg = '';
    this.selectedPlantId = null;
    this.selectedDecorId = null;
    this.resetArmed = false;

    this._lastHudSig = '';
    this._bindElements();
    this._bindEvents();
  }

  _bindElements() {
    this.elStartOverlay = this.root.querySelector('#cc-start-overlay');
    this.elCharGrid = this.root.querySelector('#cc-char-picker');
    this.elHudCoins = this.root.querySelector('#cc-coins');
    this.elHudWeather = this.root.querySelector('#cc-weather');
    this.elHudWaterP1 = this.root.querySelector('#cc-water-p1');
    this.elHudWaterP2 = this.root.querySelector('#cc-water-p2');
    this.elHudStickers = this.root.querySelector('#cc-stickers-count');
    this.elHudEggs = this.root.querySelector('#cc-egg-pills');
    this.elReminder = this.root.querySelector('#cc-reminder-board');
    this.elHotbar = this.root.querySelector('#cc-hotbar');
    this.elPlacingBanner = this.root.querySelector('#cc-placing-banner');
    this.elMuteBtn = this.root.querySelector('#cc-btn-mute');
    this.elModalBackdrop = this.root.querySelector('#cc-modal-backdrop');
    this.elModalContent = this.root.querySelector('#cc-modal-content');
    this.elPlantPopup = this.root.querySelector('#cc-plant-popup');
    this.elToastStack = this.root.querySelector('#cc-toasts');
    this.elTouchControls = this.root.querySelector('#cc-touch-controls');
  }

  _bindEvents() {
    // Top HUD action buttons
    this.root.querySelector('#cc-btn-shop')?.addEventListener('click', () => this.openModal('shop'));
    this.root.querySelector('#cc-btn-sell')?.addEventListener('click', () => this.openModal('milo'));
    this.root.querySelector('#cc-btn-stickers')?.addEventListener('click', () => this.openModal('stickers'));
    this.root.querySelector('#cc-btn-settings')?.addEventListener('click', () => this.openModal('settings'));
    this.root.querySelector('#cc-btn-postcard')?.addEventListener('click', () => this.callbacks.onPostcard());
    this.root.querySelector('#cc-btn-mute')?.addEventListener('click', () => {
      const state = this.getState();
      state.muted = !state.muted;
      this.callbacks.onMuteChange(state.muted);
      this.syncHud(true);
    });
    this.root.querySelector('#cc-cancel-place')?.addEventListener('click', () => {
      this.getRuntime().placingDecorId = null;
      this.syncHud(true);
    });

    // Start overlay buttons
    this.root.querySelector('#cc-start-1p')?.addEventListener('click', () => {
      this.getState().mode = 1;
      this.callbacks.onStartGame(1);
    });
    this.root.querySelector('#cc-start-2p')?.addEventListener('click', () => {
      this.getState().mode = 2;
      this.callbacks.onStartGame(2);
    });
    this.root.querySelector('#cc-start-shop')?.addEventListener('click', () => {
      this.openModal('shop');
    });

    // Modal backdrop dismiss
    this.elModalBackdrop?.addEventListener('click', (e) => {
      if (e.target === this.elModalBackdrop) this.closeModal();
    });
    this.elModalContent?.addEventListener('click', (e) => this._handleModalClick(e));
    this.elHotbar?.addEventListener('click', (e) => this._handleHotbarClick(e));
    this.elPlantPopup?.addEventListener('click', (e) => this._handlePlantPopupClick(e));
  }

  renderStartScreen() {
    const state = this.getState();
    this.elStartOverlay.hidden = false;
    this.elCharGrid.innerHTML = `
      <div class="cc-char-row">
        <div class="cc-char-label">P1 Character:</div>
        <div class="cc-char-list">
          ${CHARACTERS.map((c) => `
            <button class="cc-char-chip ${state.players.p1.characterId === c.id ? 'is-active' : ''}" data-pick-player="p1" data-char-id="${c.id}">
              <img src="${getIconDataURL('char', c.id, 48)}" alt="${c.name}" width="38" height="38" />
              <span>${c.name}</span>
              ${c.isDogHuman ? '<small>dog-human</small>' : ''}
            </button>
          `).join('')}
        </div>
      </div>
      <div class="cc-char-row">
        <div class="cc-char-label">P2 Character (for 2-player):</div>
        <div class="cc-char-list">
          ${CHARACTERS.map((c) => `
            <button class="cc-char-chip ${state.players.p2.characterId === c.id ? 'is-active-p2' : ''}" data-pick-player="p2" data-char-id="${c.id}">
              <img src="${getIconDataURL('char', c.id, 48)}" alt="${c.name}" width="38" height="38" />
              <span>${c.name}</span>
              ${c.isDogHuman ? '<small>dog-human</small>' : ''}
            </button>
          `).join('')}
        </div>
      </div>
    `;
    this.elCharGrid.querySelectorAll('[data-pick-player]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-pick-player');
        const cid = btn.getAttribute('data-char-id');
        state.players[key].characterId = cid;
        this.events.playSound('playCharacterSound', cid);
        this.events.saveSoon();
        this.renderStartScreen();
      });
    });
  }

  hideStartScreen() {
    this.elStartOverlay.hidden = true;
    this.syncHud(true);
  }

  showToast(message) {
    const el = document.createElement('div');
    el.className = 'cc-toast';
    el.textContent = message;
    this.elToastStack.appendChild(el);
    setTimeout(() => {
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 300);
    }, 3200);
  }

  openModal(name) {
    this.activeModal = name;
    this.selectedPlantId = null;
    this.elPlantPopup.hidden = true;
    if (name === 'milo') {
      this.miloStep = 'ask';
      this.miloSpeech = 'Do you want to sell?';
      this.events.playSound('merchantChuckle', false);
    }
    if (name === 'settings') {
      this.settingsMsg = '';
      this.resetArmed = false;
    }
    this.events.playSound('click');
    this.elModalBackdrop.hidden = false;
    this.renderModal();
  }

  closeModal() {
    this.activeModal = null;
    this.elModalBackdrop.hidden = true;
    this.elModalContent.innerHTML = '';
    this.syncHud(true);
  }

  showPlantPopup(plant) {
    if (!plant) {
      this.selectedPlantId = null;
      this.elPlantPopup.hidden = true;
      return;
    }
    this.selectedPlantId = plant.id;
    this.selectedDecorId = null;
    const seed = SEED_MAP[plant.seedId];
    const mutIcons = plant.mutations.map((m) => MUTATIONS[m]?.icon || '').join(' ');
    const mutNames = plant.mutations.map((m) => MUTATIONS[m]?.label || m).join(', ');
    const val = plant.sizeLevel >= 1 ? computeCropValue(plant.seedId, plant.sizeLevel, plant.mutations) : 0;
    const sizeText = plant.sizeLevel === 0 ? 'Sprout' : `Lv ${plant.sizeLevel} ${SIZE_LABELS[plant.sizeLevel]}`;

    this.elPlantPopup.hidden = false;
    this.elPlantPopup.innerHTML = `
      <div class="cc-pp-head">
        <strong>${escapeHtml(seed?.name || plant.seedId)} ${mutIcons}</strong>
        <button class="cc-mini-x" data-pp="close">✕</button>
      </div>
      <div class="cc-pp-meta">${sizeText}${mutNames ? ` • ${mutNames}` : ''}</div>
      ${val > 0 ? `<div class="cc-pp-meta">Sell value: <strong>${val}🪙</strong></div>` : ''}
      <div class="cc-pp-actions">
        <button class="cc-btn cc-btn-yellow" data-pp="lock">${plant.locked ? '⭐ Locked' : '☆ Lock'}</button>
        ${plant.needsWater ? '<button class="cc-btn cc-btn-blue" data-pp="water">💧 Water</button>' : ''}
        ${plant.sizeLevel >= 1 ? `<button class="cc-btn cc-btn-green" data-pp="pick" ${plant.locked ? 'disabled' : ''}>🧺 Pick</button>` : ''}
      </div>
    `;
  }

  showDecorPopup(decor) {
    if (!decor) {
      this.selectedDecorId = null;
      if (!this.selectedPlantId) this.elPlantPopup.hidden = true;
      return;
    }
    this.selectedPlantId = null;
    this.selectedDecorId = decor.id;
    const meta = DECORATION_MAP[decor.type];
    this.elPlantPopup.hidden = false;
    this.elPlantPopup.innerHTML = `
      <div class="cc-pp-head">
        <strong>${escapeHtml(meta?.name || decor.type)}</strong>
        <button class="cc-mini-x" data-dp="close">✕</button>
      </div>
      <div class="cc-pp-meta">${meta?.isWaterRefill ? '💧 Water refill spot' : 'Garden decoration'}</div>
      <div class="cc-pp-actions">
        <button class="cc-btn cc-btn-orange" data-dp="bag">🎒 Put in Bag</button>
        <button class="cc-btn cc-btn-red" data-dp="remove">🗑️ Remove</button>
      </div>
    `;
  }

  _handlePlantPopupClick(e) {
    const dpBtn = e.target.closest('[data-dp]');
    if (dpBtn) {
      const action = dpBtn.getAttribute('data-dp');
      const state = this.getState();
      const idx = state.decorations.findIndex((d) => d.id === this.selectedDecorId);
      if (action === 'close' || idx === -1) {
        this.showDecorPopup(null);
        return;
      }
      const decor = state.decorations[idx];
      state.decorations.splice(idx, 1);
      if (action === 'bag') {
        state.inventory.decorations[decor.type] = (state.inventory.decorations[decor.type] || 0) + 1;
        this.events.emitToast(`🎒 Put ${DECORATION_MAP[decor.type]?.name || 'item'} back in your bag!`);
      } else {
        this.events.emitToast(`Removed ${DECORATION_MAP[decor.type]?.name || 'item'} — space is free!`);
      }
      this.events.playSound('pop');
      this.events.saveSoon();
      this.showDecorPopup(null);
      this.syncHud(true);
      return;
    }

    const btn = e.target.closest('[data-pp]');
    if (!btn) return;
    const action = btn.getAttribute('data-pp');
    const state = this.getState();
    const plant = state.plants.find((p) => p.id === this.selectedPlantId);
    if (action === 'close' || !plant) {
      this.showPlantPopup(null);
      return;
    }
    if (action === 'lock') {
      togglePlantLock(state, plant.id, this.events);
      this.showPlantPopup(plant);
    } else if (action === 'water') {
      waterPlant(state, 'p1', plant, performance.now(), this.events);
      this.getRuntime().players.p1.wateringTimer = 0.4;
      this.showPlantPopup(plant);
    } else if (action === 'pick') {
      if (harvestPlant(state, plant, this.events)) {
        this.showPlantPopup(null);
      }
    }
    this.syncHud(true);
  }

  syncHud(force = false) {
    const state = this.getState();
    const runtime = this.getRuntime();
    const entry = getWeatherEntry(state.weather.phaseIndex);
    const thirstyCount = state.plants.filter((p) => p.needsWater).length;
    const prog = getStickerProgress(state);
    const eggSig = state.eggs.map((e) => `${e.id}:${Math.ceil(e.hatchRemainingMs / 1000)}`).join(',');
    const sig = [
      state.coins,
      state.mode,
      state.weather.phaseIndex,
      Math.ceil(state.weather.timerRemainingMs / 1000),
      state.players.p1.waterPercent,
      state.players.p2.waterPercent,
      state.players.p1.selectedSeedId,
      state.players.p2.selectedSeedId,
      thirstyCount,
      prog.earned,
      state.muted,
      runtime.placingDecorId,
      eggSig,
      JSON.stringify(state.inventory.seeds),
      JSON.stringify(state.inventory.decorations),
      state.inventory.harvestBasket.length,
    ].join('|');

    if (!force && sig === this._lastHudSig) return;
    this._lastHudSig = sig;

    this.elHudCoins.textContent = `🪙 ${state.coins}`;
    this.elHudWeather.textContent = `${entry.icon} ${entry.label} ${formatCountdown(state.weather.timerRemainingMs)} → ${entry.nextLabel}`;
    this.elHudWaterP1.textContent = `${state.mode === 2 ? 'P1 ' : ''}🚿 ${Math.round(state.players.p1.waterPercent)}%`;
    this.elHudWaterP2.hidden = state.mode !== 2;
    this.elHudWaterP2.textContent = `P2 🚿 ${Math.round(state.players.p2.waterPercent)}%`;
    this.elHudStickers.textContent = `${prog.earned}/${prog.total}`;
    this.elMuteBtn.textContent = state.muted ? '🔇' : '🔊';

    // Hatching egg pills
    this.elHudEggs.innerHTML = state.eggs
      .map((e) => `<span class="cc-egg-pill">🥚 ${formatCountdown(e.hatchRemainingMs)}</span>`)
      .join('');

    // On-screen Watering Reminder Board!
    if (thirstyCount > 0 && state.weather.phase !== 'rain') {
      this.elReminder.hidden = false;
      this.elReminder.innerHTML = `💧 <strong>Your plants need watering!</strong> <span>(${thirstyCount} thirsty)</span>`;
    } else if (state.weather.phase === 'rain') {
      this.elReminder.hidden = false;
      this.elReminder.innerHTML = `🌧️ <strong>Rain is watering your garden!</strong>`;
    } else {
      this.elReminder.hidden = true;
    }

    // Placing decor banner
    if (runtime.placingDecorId) {
      const dm = DECORATION_MAP[runtime.placingDecorId];
      this.elPlacingBanner.hidden = false;
      this.elPlacingBanner.querySelector('#cc-placing-text').textContent =
        `Tap an empty garden tile to place ${dm?.name || 'decoration'}!`;
    } else {
      this.elPlacingBanner.hidden = true;
    }

    // Dual touch controls visibility in 2P wide mode
    this.elTouchControls.classList.toggle('is-two-player', state.mode === 2);

    this._renderHotbar();

    // Refresh Sparkle Deal countdown if shop is open
    if (this.activeModal === 'shop') {
      const dealEl = this.elModalContent.querySelector('#cc-deal-timer');
      if (dealEl && state.sparkleDeal) {
        dealEl.textContent = formatCountdown(state.sparkleDeal.remainingMs);
      }
    }
  }

  _renderHotbar() {
    const state = this.getState();
    const runtime = this.getRuntime();
    const seedEntries = Object.entries(state.inventory.seeds).filter(([, c]) => c > 0);
    const decorEntries = Object.entries(state.inventory.decorations).filter(([, c]) => c > 0);

    const buildSeedButtons = (playerKey) => {
      const selected = state.players[playerKey].selectedSeedId;
      return seedEntries.map(([sid, count]) => {
        const s = SEED_MAP[sid];
        if (!s) return '';
        const isActive = selected === sid && !runtime.placingDecorId;
        return `
          <button class="cc-slot ${isActive ? (playerKey === 'p2' ? 'is-p2' : 'is-active') : ''}"
                  data-hb-seed="${sid}" data-hb-player="${playerKey}" title="${escapeHtml(s.name)}">
            <img src="${getIconDataURL('crop', sid, 40)}" alt="${escapeHtml(s.name)}" width="28" height="28" />
            <span class="cc-slot-qty">${count}</span>
            ${state.mode === 2 ? `<span class="cc-slot-tag">${playerKey.toUpperCase()}</span>` : ''}
          </button>`;
      }).join('');
    };

    const decorHtml = decorEntries.map(([did, count]) => {
      const d = DECORATION_MAP[did];
      if (!d) return '';
      const active = runtime.placingDecorId === did;
      return `
        <button class="cc-slot cc-slot-decor ${active ? 'is-active' : ''}" data-hb-decor="${did}" title="Place ${escapeHtml(d.name)}">
          <img src="${getIconDataURL('decor', did, 40)}" alt="${escapeHtml(d.name)}" width="28" height="28" />
          <span class="cc-slot-qty">${count}</span>
        </button>`;
    }).join('');

    this.elHotbar.innerHTML = `
      <div class="cc-hb-group">
        <span class="cc-hb-label">${state.mode === 2 ? 'P1 Seeds' : 'Seeds'}</span>
        ${seedEntries.length ? buildSeedButtons('p1') : '<span class="cc-hb-empty">Visit Shop 🛒</span>'}
      </div>
      ${state.mode === 2 ? `
      <div class="cc-hb-group">
        <span class="cc-hb-label">P2 Seeds</span>
        ${seedEntries.length ? buildSeedButtons('p2') : '<span class="cc-hb-empty">—</span>'}
      </div>` : ''}
      ${decorEntries.length ? `
      <div class="cc-hb-group">
        <span class="cc-hb-label">Decor</span>
        ${decorHtml}
      </div>` : ''}
      <button class="cc-btn cc-grow-all-btn" data-hb-grow-all="1" title="Water all & grow every plant +1 size!">
        🌱 Grow All (${GROW_ALL_COST}🪙)
      </button>
    `;
  }

  _handleHotbarClick(e) {
    const state = this.getState();
    const runtime = this.getRuntime();
    if (e.target.closest('[data-hb-grow-all]')) {
      growAllPlants(state, this.events);
      this.syncHud(true);
      return;
    }
    const seedBtn = e.target.closest('[data-hb-seed]');
    if (seedBtn) {
      const sid = seedBtn.getAttribute('data-hb-seed');
      const pk = seedBtn.getAttribute('data-hb-player') || 'p1';
      state.players[pk].selectedSeedId = sid;
      runtime.placingDecorId = null;
      this.events.playSound('click');
      this.events.saveSoon();
      this.syncHud(true);
      return;
    }
    const decorBtn = e.target.closest('[data-hb-decor]');
    if (decorBtn) {
      const did = decorBtn.getAttribute('data-hb-decor');
      runtime.placingDecorId = runtime.placingDecorId === did ? null : did;
      this.events.playSound('click');
      this.syncHud(true);
    }
  }

  renderModal() {
    if (this.activeModal === 'shop') this._renderShopModal();
    else if (this.activeModal === 'milo') this._renderMiloModal();
    else if (this.activeModal === 'stickers') this._renderStickerModal();
    else if (this.activeModal === 'settings') this._renderSettingsModal();
  }

  _renderShopModal() {
    const state = this.getState();
    const deal = state.sparkleDeal;
    let dealSummary = '';
    if (deal) {
      const meta = deal.targetType === 'seed' ? SEED_MAP[deal.targetId] : DECORATION_MAP[deal.targetId];
      if (meta) {
        dealSummary = `
          <div class="cc-sparkle-banner">
            <span class="cc-spin-star">⭐</span>
            <strong>Sparkle Deal:</strong> ${escapeHtml(meta.name)} —
            <span class="cc-deal-badge">${deal.dealKind === '2-for-1' ? '2-FOR-1!' : '25% OFF!'}</span>
            <small>(new deal in <span id="cc-deal-timer">${formatCountdown(deal.remainingMs)}</span>)</small>
          </div>`;
      }
    }

    let bodyHtml = '';
    if (this.shopTab === 'seeds') {
      bodyHtml = `
        ${state.mode === 2 ? `
        <div class="cc-buyer-toggle">
          Buy for:
          <button class="cc-pill ${this.shopBuyer === 'p1' ? 'is-on' : ''}" data-shop-buyer="p1">P1</button>
          <button class="cc-pill ${this.shopBuyer === 'p2' ? 'is-on' : ''}" data-shop-buyer="p2">P2</button>
        </div>` : ''}
        <div class="cc-card-grid">
          ${SHOP_SEEDS.map((s) => {
            const dealInfo = getDealInfo(state, 'seed', s.id, s.seedCost);
            const owned = state.inventory.seeds[s.id] || 0;
            return `
              <div class="cc-item-card ${dealInfo.isDeal ? 'is-deal' : ''} ${s.signature ? 'is-signature' : ''}">
                ${dealInfo.isDeal ? `<span class="cc-corner-deal">⭐ ${dealInfo.label}</span>` : ''}
                ${s.signature ? `<span class="cc-corner-sig">Ira's Sticker!</span>` : ''}
                <img src="${getIconDataURL('crop', s.id, 60)}" alt="${escapeHtml(s.name)}" width="50" height="50" />
                <div class="cc-item-name">${escapeHtml(s.name)}</div>
                <div class="cc-item-tag">${s.rarity} • ${s.category === 'real' ? 'Real' : 'Silly!'}</div>
                <div class="cc-item-desc">${escapeHtml(s.description)}</div>
                <div class="cc-item-own">In bag: ${owned}</div>
                <button class="cc-btn cc-btn-green" data-buy-seed="${s.id}">
                  Buy ${dealInfo.qty > 1 ? '2× ' : ''}for ${dealInfo.price}🪙
                </button>
              </div>`;
          }).join('')}
        </div>`;
    } else if (this.shopTab === 'eggs') {
      bodyHtml = `
        <p class="cc-subnote">Every egg has a <strong>1-minute hatch timer</strong>! Hatched pets roam and help automatically — click any pet to cuddle it!</p>
        <div class="cc-card-grid">
          ${EGGS.map((e) => `
            <div class="cc-item-card">
              <div class="cc-egg-art" style="background:${e.color}; border-color:#3c3a36;">
                <span class="cc-egg-spot" style="background:${e.spotColor};"></span>
                <span class="cc-egg-spot sm" style="background:${e.spotColor};"></span>
              </div>
              <div class="cc-item-name">${escapeHtml(e.name)}</div>
              <div class="cc-item-tag">Hatches in 1:00</div>
              <div class="cc-item-desc">${escapeHtml(e.summary)}</div>
              <button class="cc-btn cc-btn-blue" data-buy-egg="${e.id}">Buy for ${e.cost}🪙</button>
            </div>`).join('')}
        </div>`;
    } else if (this.shopTab === 'decor') {
      bodyHtml = `
        <p class="cc-subnote">Place decorations anywhere! The <strong>Duck Pond</strong> and <strong>Mini Wishing Well</strong> also refill watering cans to 100%!</p>
        <div class="cc-card-grid">
          ${DECORATIONS.map((d) => {
            const dealInfo = getDealInfo(state, 'decor', d.id, d.cost);
            const owned = state.inventory.decorations[d.id] || 0;
            return `
              <div class="cc-item-card ${dealInfo.isDeal ? 'is-deal' : ''}">
                ${dealInfo.isDeal ? `<span class="cc-corner-deal">⭐ ${dealInfo.label}</span>` : ''}
                ${d.isWaterRefill ? `<span class="cc-corner-water">💧 Refill!</span>` : ''}
                <img src="${getIconDataURL('decor', d.id, 60)}" alt="${escapeHtml(d.name)}" width="50" height="50" />
                <div class="cc-item-name">${escapeHtml(d.name)}</div>
                <div class="cc-item-desc">${escapeHtml(d.description)}</div>
                <div class="cc-item-own">Owned: ${owned}</div>
                <button class="cc-btn cc-btn-orange" data-buy-decor="${d.id}">
                  Buy ${dealInfo.qty > 1 ? '2× ' : ''}for ${dealInfo.price}🪙
                </button>
              </div>`;
          }).join('')}
        </div>`;
    } else {
      const cur = getExpansion(state.gardenLevel);
      const next = EXPANSIONS[state.gardenLevel + 1];
      bodyHtml = `
        <div class="cc-expand-box">
          <h3>Current Garden: ${escapeHtml(cur.name)} (${cur.cols} × ${cur.rows})</h3>
          <p>You have one whole open garden — no buying individual planting beds!</p>
          ${next ? `
            <div class="cc-expand-next">
              <strong>Next size: ${escapeHtml(next.name)} (${next.cols} × ${next.rows})</strong>
              <button class="cc-btn cc-btn-green" data-buy-expand="1">Expand for ${next.cost}🪙</button>
            </div>
          ` : `<div class="cc-expand-max">🌟 You unlocked the MEGA Garden! Maximum space!</div>`}
        </div>`;
    }

    const nextExp = EXPANSIONS[state.gardenLevel + 1];
    const expandLabel = nextExp
      ? `🗺️ Expand Garden (${nextExp.cost}🪙)`
      : '🗺️ Expand Garden (MAX)';

    this.elModalContent.innerHTML = `
      <div class="cc-modal-head">
        <h2>🛒 Garden Shop <small class="cc-wallet">🪙 ${state.coins}</small></h2>
        <button class="cc-mini-x" data-modal-close="1">✕</button>
      </div>
      ${dealSummary}
      <div class="cc-tabs">
        <button class="cc-tab ${this.shopTab === 'seeds' ? 'is-on' : ''}" data-shop-tab="seeds">🌱 Seeds</button>
        <button class="cc-tab ${this.shopTab === 'eggs' ? 'is-on' : ''}" data-shop-tab="eggs">🥚 Pet Eggs</button>
        <button class="cc-tab ${this.shopTab === 'decor' ? 'is-on' : ''}" data-shop-tab="decor">🪑 Decor</button>
        <button class="cc-tab cc-tab-expand ${this.shopTab === 'expand' ? 'is-on' : ''}" data-shop-tab="expand">${expandLabel}</button>
      </div>
      <div class="cc-modal-scroll">${bodyHtml}</div>
    `;
  }

  _renderMiloModal() {
    const state = this.getState();
    const basket = state.inventory.harvestBasket;
    const unlockedCount = basket.filter((i) => !i.locked).length;

    const greetingHtml = `
      <div class="cc-milo-row">
        <div class="cc-milo-portrait">${getMerchantMiloSVG()}</div>
        <div class="cc-milo-bubble">
          <strong>Merchant Milo:</strong><br/>
          ${escapeHtml(this.miloSpeech)}
        </div>
      </div>
    `;

    let bodyHtml = '';
    if (this.miloStep === 'ask') {
      bodyHtml = `
        <div class="cc-milo-ask-btns">
          <button class="cc-btn cc-btn-green cc-btn-lg" data-milo="yes">Yes! Open my basket</button>
          <button class="cc-btn cc-btn-red cc-btn-lg" data-milo="no">Not yet</button>
        </div>
        <p class="cc-subnote">Items in your Harvest Basket: <strong>${basket.length}</strong> (tip: star-lock ⭐ prized Giant crops to keep them safe!)</p>
      `;
    } else {
      bodyHtml = `
        <div class="cc-milo-toolbar">
          <span>Basket: <strong>${basket.length}</strong> items</span>
          <button class="cc-btn cc-btn-orange" data-milo="sell-all" ${unlockedCount === 0 ? 'disabled' : ''}>
            Sell All Unlocked (${unlockedCount})
          </button>
        </div>
        ${basket.length === 0 ? `<p class="cc-subnote">Your basket is empty! Pick some grown crops (Lv 1–4) from your garden first! 🌼</p>` : `
        <div class="cc-card-grid">
          ${basket.map((item) => {
            const val = computeCropValue(item.seedId, item.sizeLevel, item.mutations);
            const title = formatCropDisplayName(item.seedId, item.sizeLevel, item.mutations);
            const badges = item.mutations.map((m) => `<span class="cc-mut-pill">${MUTATIONS[m]?.icon || ''} ${MUTATIONS[m]?.label || m}</span>`).join('');
            return `
              <div class="cc-item-card ${item.locked ? 'is-locked' : ''}">
                <img src="${getIconDataURL('crop', item.seedId, 56)}" alt="${escapeHtml(title)}" width="46" height="46" />
                <div class="cc-item-name">${escapeHtml(title)}</div>
                <div class="cc-mut-row">${badges || `<span class="cc-item-tag">${SIZE_LABELS[item.sizeLevel]}</span>`}</div>
                <div class="cc-basket-actions">
                  <button class="cc-btn cc-btn-yellow" data-milo-lock="${item.id}">${item.locked ? '⭐ Locked' : '☆ Star'}</button>
                  <button class="cc-btn cc-btn-green" data-milo-sell="${item.id}" ${item.locked ? 'disabled' : ''}>Sell ${val}🪙</button>
                </div>
              </div>`;
          }).join('')}
        </div>`}
      `;
    }

    this.elModalContent.innerHTML = `
      <div class="cc-modal-head">
        <h2>💰 Merchant Milo <small class="cc-wallet">🪙 ${state.coins}</small></h2>
        <button class="cc-mini-x" data-modal-close="1">✕</button>
      </div>
      ${greetingHtml}
      <div class="cc-modal-scroll">${bodyHtml}</div>
    `;
  }

  _renderStickerModal() {
    const state = this.getState();
    const earnedSet = new Set(state.stickers || []);
    const { earned, total } = getStickerProgress(state);

    const sections = [
      { key: 'crops', title: '🌱 Garden Crops (15)' },
      { key: 'hybrids', title: '❓ Secret Hybrids (3) — Place neighbors together!' },
      { key: 'pets', title: '🐾 Helper Pets (8)' },
      { key: 'traits', title: '✨ Special Stamps (14)' },
    ];

    const html = sections.map((sec) => {
      const items = ALL_STICKERS.filter((s) => s.group === sec.key);
      return `
        <h3 class="cc-st-heading">${sec.title}</h3>
        <div class="cc-sticker-grid">
          ${items.map((st) => {
            const got = earnedSet.has(st.id);
            let visual = '';
            if (st.group === 'crops' || st.group === 'hybrids') {
              visual = `<img src="${getIconDataURL(st.group === 'hybrids' ? 'hybrid' : 'crop', st.seedId, 52, !got)}" alt="" width="44" height="44" />`;
            } else if (st.group === 'pets') {
              visual = `<img src="${getIconDataURL('pet', st.species, 52, !got)}" alt="" width="44" height="44" />`;
            } else {
              visual = `<div class="cc-st-emoji ${got ? '' : 'is-dim'}">${st.icon}</div>`;
            }
            const label = st.secret && !got ? '???' : st.label;
            return `
              <div class="cc-sticker-cell ${got ? 'is-got' : 'is-missing'}">
                ${visual}
                <span>${escapeHtml(label)}</span>
              </div>`;
          }).join('')}
        </div>`;
    }).join('');

    this.elModalContent.innerHTML = `
      <div class="cc-modal-head">
        <h2>📖 Crayon Sticker Book <small class="cc-wallet">${earned} / ${total} Stickers</small></h2>
        <button class="cc-mini-x" data-modal-close="1">✕</button>
      </div>
      <p class="cc-subnote">No quests or timers — stickers stamp automatically as you play and discover surprises!</p>
      <div class="cc-modal-scroll cc-album-bg">${html}</div>
    `;
  }

  _renderSettingsModal() {
    const state = this.getState();
    const currentCode = exportSaveCode(state);
    this.elModalContent.innerHTML = `
      <div class="cc-modal-head">
        <h2>⚙️ Settings & Save Code</h2>
        <button class="cc-mini-x" data-modal-close="1">✕</button>
      </div>
      <div class="cc-modal-scroll">
        <div class="cc-settings-block">
          <h3>📱 Move or Back Up Your Garden</h3>
          <p class="cc-subnote">Your garden auto-saves right on this device. Copy this code to move it to a tablet or laptop!</p>
          <textarea id="cc-save-export" class="cc-code-box" readonly>${escapeHtml(currentCode)}</textarea>
          <button class="cc-btn cc-btn-blue" data-settings="copy">📋 Copy Save Code</button>
        </div>
        <div class="cc-settings-block">
          <h3>📥 Paste a Save Code</h3>
          <textarea id="cc-save-import" class="cc-code-box" placeholder="Paste COZY1:... code here"></textarea>
          <button class="cc-btn cc-btn-green" data-settings="import">Load Save Code</button>
        </div>
        ${this.settingsMsg ? `<div class="cc-settings-msg">${escapeHtml(this.settingsMsg)}</div>` : ''}
        <div class="cc-settings-block cc-settings-row">
          <button class="cc-btn cc-btn-orange" data-settings="characters">👥 Change Players / Characters</button>
          <button class="cc-btn cc-btn-red" data-settings="reset">
            ${this.resetArmed ? '⚠️ Click Again to Reset Garden' : '🗑️ Start Fresh Garden'}
          </button>
        </div>
      </div>
    `;
  }

  _handleModalClick(e) {
    const state = this.getState();
    const closeBtn = e.target.closest('[data-modal-close]');
    if (closeBtn) {
      this.closeModal();
      return;
    }

    // Shop tabs & actions
    const tabBtn = e.target.closest('[data-shop-tab]');
    if (tabBtn) {
      this.shopTab = tabBtn.getAttribute('data-shop-tab');
      this.events.playSound('click');
      this.renderModal();
      return;
    }
    const buyerBtn = e.target.closest('[data-shop-buyer]');
    if (buyerBtn) {
      this.shopBuyer = buyerBtn.getAttribute('data-shop-buyer');
      this.events.playSound('click');
      this.renderModal();
      return;
    }
    const buySeedBtn = e.target.closest('[data-buy-seed]');
    if (buySeedBtn) {
      buySeed(state, buySeedBtn.getAttribute('data-buy-seed'), this.shopBuyer, this.events);
      this.renderModal();
      this.syncHud(true);
      return;
    }
    const buyEggBtn = e.target.closest('[data-buy-egg]');
    if (buyEggBtn) {
      buyEgg(state, buyEggBtn.getAttribute('data-buy-egg'), this.events);
      this.renderModal();
      this.syncHud(true);
      return;
    }
    const buyDecorBtn = e.target.closest('[data-buy-decor]');
    if (buyDecorBtn) {
      const did = buyDecorBtn.getAttribute('data-buy-decor');
      if (buyDecoration(state, did, this.events)) {
        this.getRuntime().placingDecorId = did;
      }
      this.renderModal();
      this.syncHud(true);
      return;
    }
    if (e.target.closest('[data-buy-expand]')) {
      buyExpansion(state, this.events);
      this.renderModal();
      this.syncHud(true);
      return;
    }

    // Merchant Milo actions
    const miloBtn = e.target.closest('[data-milo]');
    if (miloBtn) {
      const act = miloBtn.getAttribute('data-milo');
      if (act === 'yes') {
        this.miloStep = 'sell';
        this.miloSpeech = 'Pick anything to sell — or star ⭐ your favorites to keep them!';
        this.events.playSound('click');
        this.renderModal();
      } else if (act === 'no') {
        this.events.playSound('click');
        this.closeModal();
      } else if (act === 'sell-all') {
        const res = sellAllUnlocked(state, this.events);
        this.miloSpeech = res.reaction;
        this.renderModal();
        this.syncHud(true);
      }
      return;
    }
    const miloLockBtn = e.target.closest('[data-milo-lock]');
    if (miloLockBtn) {
      toggleBasketLock(state, miloLockBtn.getAttribute('data-milo-lock'), this.events);
      this.renderModal();
      return;
    }
    const miloSellBtn = e.target.closest('[data-milo-sell]');
    if (miloSellBtn) {
      const res = sellBasketItem(state, miloSellBtn.getAttribute('data-milo-sell'), this.events);
      this.miloSpeech = res.reaction;
      this.renderModal();
      this.syncHud(true);
      return;
    }

    // Settings actions
    const setBtn = e.target.closest('[data-settings]');
    if (setBtn) {
      const act = setBtn.getAttribute('data-settings');
      if (act === 'copy') {
        const box = this.elModalContent.querySelector('#cc-save-export');
        box?.select();
        navigator.clipboard?.writeText(box?.value || '').catch(() => {});
        this.settingsMsg = '✅ Save code copied!';
        this.events.playSound('click');
        this.renderModal();
      } else if (act === 'import') {
        const box = this.elModalContent.querySelector('#cc-save-import');
        const res = importSaveCode(box?.value || '');
        if (res.ok) {
          this.callbacks.onReplaceState(res.state);
          this.settingsMsg = '🎉 Garden loaded!';
          this.events.playSound('hatch');
        } else {
          this.settingsMsg = `⚠️ ${res.error}`;
          this.events.playSound('error');
        }
        this.renderModal();
        this.syncHud(true);
      } else if (act === 'characters') {
        this.closeModal();
        this.callbacks.onShowStart();
      } else if (act === 'reset') {
        if (!this.resetArmed) {
          this.resetArmed = true;
          this.settingsMsg = 'Click again to confirm starting a fresh garden.';
          this.renderModal();
        } else {
          const fresh = createInitialState();
          saveState(fresh);
          this.callbacks.onReplaceState(fresh);
          this.closeModal();
          this.callbacks.onShowStart();
        }
      }
    }
  }
}
