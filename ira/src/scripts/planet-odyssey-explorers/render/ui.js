import { WORLDS, WEATHER_MODES, GRAVITY_MODES, SIZE_COMPARE_BODIES } from '../data/worlds.js';
import { ROOM_TYPES, ROOM_MAP } from '../data/rooms.js';
import {
  WEIRD_BAKERY_ITEMS,
  GEAR_UPGRADES,
  SOUVENIR_ITEMS,
  ICE_CREAM_CONES,
  ICE_CREAM_SCOOPS,
  ICE_CREAM_TOPPINGS,
} from '../data/shop.js';
import { STICKER_CHAPTERS, STICKERS, TOTAL_STICKERS } from '../data/stickers.js';
import { SUPERNOVA_STAGES, SUPERNOVA_ENDINGS } from '../data/supernova.js';
import { CHARACTERS } from '../data/characters.js';
import {
  makeId,
  unlockSticker,
  checkAutoBadges,
  saveState,
  exportSaveCode,
  importSaveCode,
  createInitialState,
} from '../state/store.js';
import { drawPlanetOrb, drawAlienIceCream, drawCharacter, drawClassicAlien } from './sprites.js';

function esc(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[m]));
}

export function renderCharacterPicker(container, state, onSelect) {
  container.innerHTML = '';
  for (const c of CHARACTERS) {
    const isP1 = state.players.p1.characterId === c.id;
    const isP2 = state.players.p2.characterId === c.id;
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `poe-char-chip${isP1 ? ' is-p1' : ''}${isP2 ? ' is-p2' : ''}`;
    chip.innerHTML = `
      <canvas width="78" height="82"></canvas>
      <div class="poe-char-name">${esc(c.name)}</div>
      <div class="poe-char-tag">${esc(c.tagline)}</div>
      ${isP1 ? '<span class="poe-char-badge">P1</span>' : ''}
      ${isP2 ? '<span class="poe-char-badge">P2</span>' : ''}
    `;
    const cv = chip.querySelector('canvas');
    drawCharacter(cv.getContext('2d'), c.id, 39, 76, 0.92, 1, 0, { helmet: false });
    chip.addEventListener('click', () => onSelect(c.id));
    container.appendChild(chip);
  }
}

export function createModalController(ctx) {
  const backdrop = document.getElementById('poe-modal-backdrop');
  const content = document.getElementById('poe-modal-content');
  let rafId = null;

  function stopAnim() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function close() {
    stopAnim();
    backdrop.hidden = true;
    content.innerHTML = '';
  }

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  function openShell(titleHtml) {
    stopAnim();
    backdrop.hidden = false;
    content.innerHTML = `
      <div class="poe-modal-head">
        <h2>${titleHtml}</h2>
        <button type="button" class="poe-close-btn" id="poe-modal-x" aria-label="Close">✕</button>
      </div>
      <div id="poe-modal-body"></div>
    `;
    content.querySelector('#poe-modal-x').addEventListener('click', close);
    return content.querySelector('#poe-modal-body');
  }

  function openGalaxyMap(initialTab = 'solar') {
    const body = openShell('🌌 Galaxy Map — Pick Anywhere to Warp!');
    let tab = initialTab;

    const draw = () => {
      const state = ctx.getState();
      const tabs = [
        { id: 'solar', label: '🪐 Solar System' },
        { id: 'star', label: '✨ Famous Stars' },
        { id: 'deep', label: '🕳️ Deep Space & Black Hole' },
        { id: 'alien', label: '🛸 Alien Base' },
        { id: 'custom', label: `➕ My Planets (${state.customPlanets.length})` },
      ];
      let list = [];
      if (tab === 'custom') {
        list = state.customPlanets;
      } else {
        list = WORLDS.filter((w) => w.category === tab);
      }

      body.innerHTML = `
        <div class="poe-tabs">
          ${tabs.map((tb) => `<button type="button" class="poe-tab ${tb.id === tab ? 'is-active' : ''}" data-tab="${tb.id}">${tb.label}</button>`).join('')}
        </div>
        <div class="poe-grid" id="poe-world-grid"></div>
      `;
      body.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => { tab = btn.dataset.tab; draw(); });
      });

      const grid = body.querySelector('#poe-world-grid');
      if (tab === 'custom') {
        const addCard = document.createElement('div');
        addCard.className = 'poe-card';
        addCard.style.background = '#ffeef8';
        addCard.innerHTML = `
          <span class="poe-card-badge custom">➕ BUILDER</span>
          <h3>Make Your Own Planet!</h3>
          <p>Choose colors, rings, weather & gravity — unlock <strong>First Created Planet!</strong></p>
          <div class="poe-card-foot">
            <button type="button" class="poe-btn poe-btn-pink" id="poe-go-builder">➕ Create Planet!</button>
          </div>
        `;
        addCard.querySelector('#poe-go-builder').addEventListener('click', () => openMakePlanet());
        grid.appendChild(addCard);
      }

      for (const w of list) {
        const visited = state.visitedWorlds.includes(w.id);
        const card = document.createElement('div');
        card.className = 'poe-card';
        const badgeClass = w.category === 'custom' ? 'custom' : w.category === 'alien' ? 'alien' : w.category === 'star' ? 'star' : w.category === 'deep' ? 'deep' : w.baseKind === 'skypod' ? 'gas' : 'rocky';
        const badgeText = w.category === 'custom' ? 'MY PLANET' : w.category === 'alien' ? 'ALIEN HOMEWORLD' : w.category === 'star' ? 'FAMOUS STAR' : w.category === 'deep' ? 'DEEP SPACE' : w.baseKind === 'skypod' ? 'SKY-POD' : 'ROVER WORLD';
        card.innerHTML = `
          <span class="poe-card-badge ${badgeClass}">${badgeText}${visited ? ' ✓' : ''}</span>
          <h3>${esc(w.icon)} ${esc(w.name)}</h3>
          <p>${esc(w.tagline)}</p>
          <div class="poe-card-foot">
            <button type="button" class="poe-btn ${state.currentWorldId === w.id ? 'poe-btn-green' : 'poe-btn-blue'}" data-warp="${esc(w.id)}">
              ${state.currentWorldId === w.id ? 'Visit Now' : '🚀 Warp!'}
            </button>
          </div>
        `;
        card.querySelector('[data-warp]').addEventListener('click', () => {
          close();
          ctx.warpToWorld(w.id);
        });
        grid.appendChild(card);
      }
    };
    draw();
  }

  function openMakePlanet() {
    const body = openShell('➕ Make Your Own Planet!');
    const colorChoices = ['#df6aa8', '#5ec9ff', '#72e06b', '#ffd159', '#9c78ff', '#ff7b54', '#7ee0c6', '#f2f5ff'];
    const skyChoices = ['#19143a', '#0c2342', '#3d1532', '#102e28', '#331c0d', '#1c1d2b'];
    const draft = {
      name: 'Cotton Star',
      planetColor: '#df6aa8',
      accentColor: '#ffd86b',
      skyTop: '#19143a',
      skyBottom: '#6c3880',
      groundColor: '#9c5c98',
      groundEdge: '#ffb3df',
      rings: true,
      ringColor: '#ffe9a8',
      weather: 'diamonds',
      gravity: 'floaty',
      baseKind: 'ground',
    };

    body.innerHTML = `
      <div class="poe-split">
        <div class="poe-preview-box">
          <canvas id="poe-planet-prev" width="260" height="220"></canvas>
          <div id="poe-planet-prev-name" style="font-weight:800;font-size:1.05rem;margin-top:4px;"></div>
          <div id="poe-planet-prev-meta" style="font-size:0.78rem;opacity:0.85;"></div>
        </div>
        <div>
          <div class="poe-field">
            <label for="poe-p-name">Planet Name</label>
            <input id="poe-p-name" class="poe-input" maxlength="24" value="${esc(draft.name)}" />
          </div>
          <div class="poe-field">
            <label>Planet Color</label>
            <div class="poe-swatch-row" id="poe-sw-planet"></div>
          </div>
          <div class="poe-field">
            <label>Sky Color</label>
            <div class="poe-swatch-row" id="poe-sw-sky"></div>
          </div>
          <div class="poe-field">
            <label>Rings & Base Type</label>
            <div class="poe-chip-row">
              <button type="button" class="poe-opt-btn is-active" id="poe-toggle-rings">🪐 Rings: ON</button>
              <button type="button" class="poe-opt-btn is-active" id="poe-toggle-kind">🚙 Ground Dome</button>
            </div>
          </div>
          <div class="poe-field">
            <label>Weather</label>
            <div class="poe-chip-row" id="poe-sw-weather"></div>
          </div>
          <div class="poe-field">
            <label>Gravity</label>
            <div class="poe-chip-row" id="poe-sw-gravity"></div>
          </div>
          <button type="button" class="poe-btn poe-btn-pink poe-btn-lg" id="poe-create-planet">🚀 Create & Land on My Planet!</button>
        </div>
      </div>
    `;

    const prevCanvas = body.querySelector('#poe-planet-prev');
    const prevCtx = prevCanvas.getContext('2d');
    const prevName = body.querySelector('#poe-planet-prev-name');
    const prevMeta = body.querySelector('#poe-planet-prev-meta');

    const syncMeta = () => {
      prevName.textContent = `🪐 ${draft.name || 'My Planet'}`;
      const wLbl = WEATHER_MODES.find((w) => w.id === draft.weather)?.label || '';
      const gLbl = GRAVITY_MODES.find((g) => g.id === draft.gravity)?.label || '';
      prevMeta.textContent = `${wLbl} · ${gLbl}`;
    };

    const nameInput = body.querySelector('#poe-p-name');
    nameInput.addEventListener('input', () => { draft.name = nameInput.value.trim() || 'My Planet'; syncMeta(); });

    const swPlanet = body.querySelector('#poe-sw-planet');
    colorChoices.forEach((col) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `poe-swatch${col === draft.planetColor ? ' is-active' : ''}`;
      b.style.background = col;
      b.addEventListener('click', () => {
        draft.planetColor = col;
        draft.groundColor = col;
        draft.groundEdge = '#ffffff';
        swPlanet.querySelectorAll('.poe-swatch').forEach((s) => s.classList.remove('is-active'));
        b.classList.add('is-active');
      });
      swPlanet.appendChild(b);
    });

    const swSky = body.querySelector('#poe-sw-sky');
    skyChoices.forEach((col) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `poe-swatch${col === draft.skyTop ? ' is-active' : ''}`;
      b.style.background = col;
      b.addEventListener('click', () => {
        draft.skyTop = col;
        draft.skyBottom = draft.planetColor;
        swSky.querySelectorAll('.poe-swatch').forEach((s) => s.classList.remove('is-active'));
        b.classList.add('is-active');
      });
      swSky.appendChild(b);
    });

    const ringBtn = body.querySelector('#poe-toggle-rings');
    ringBtn.addEventListener('click', () => {
      draft.rings = !draft.rings;
      ringBtn.textContent = draft.rings ? '🪐 Rings: ON' : '⭕ Rings: OFF';
      ringBtn.classList.toggle('is-active', draft.rings);
    });

    const kindBtn = body.querySelector('#poe-toggle-kind');
    kindBtn.addEventListener('click', () => {
      draft.baseKind = draft.baseKind === 'ground' ? 'skypod' : 'ground';
      kindBtn.textContent = draft.baseKind === 'ground' ? '🚙 Ground Dome' : '🎈 Cloud Sky-Pod';
    });

    const swWeather = body.querySelector('#poe-sw-weather');
    WEATHER_MODES.slice(0, 5).forEach((wm) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `poe-opt-btn${wm.id === draft.weather ? ' is-active' : ''}`;
      b.textContent = wm.label;
      b.addEventListener('click', () => {
        draft.weather = wm.id;
        swWeather.querySelectorAll('.poe-opt-btn').forEach((s) => s.classList.remove('is-active'));
        b.classList.add('is-active');
        syncMeta();
      });
      swWeather.appendChild(b);
    });

    const swGrav = body.querySelector('#poe-sw-gravity');
    GRAVITY_MODES.forEach((gm) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `poe-opt-btn${gm.id === draft.gravity ? ' is-active' : ''}`;
      b.textContent = gm.label;
      b.addEventListener('click', () => {
        draft.gravity = gm.id;
        swGrav.querySelectorAll('.poe-opt-btn').forEach((s) => s.classList.remove('is-active'));
        b.classList.add('is-active');
        syncMeta();
      });
      swGrav.appendChild(b);
    });

    body.querySelector('#poe-create-planet').addEventListener('click', () => {
      const state = ctx.getState();
      const newPlanet = {
        id: makeId('custom-planet'),
        name: draft.name || 'Ira World',
        icon: '🪐',
        category: 'custom',
        viewType: 'base',
        baseKind: draft.baseKind,
        planetColor: draft.planetColor,
        accentColor: '#ffe07a',
        skyTop: draft.skyTop,
        skyBottom: draft.planetColor,
        groundColor: draft.groundColor,
        groundEdge: '#fff5fb',
        rings: draft.rings,
        ringColor: '#ffe9a8',
        gravity: draft.gravity,
        weather: draft.weather,
        stickerId: 'planet:first-created',
        diameterKm: 9500,
        sunPower: 1.0,
        fact: `Custom planet invented by Ira & crew! Weather: ${draft.weather}, Gravity: ${draft.gravity}!`,
        tagline: 'Custom-made world!',
      };
      state.customPlanets.push(newPlanet);
      unlockSticker(state, 'planet:first-created', ctx.onSticker);
      checkAutoBadges(state, ctx.onSticker);
      saveState(state);
      close();
      ctx.warpToWorld(newPlanet.id);
      ctx.toast(`🎉 Created "${newPlanet.name}"!`, 'toast-sticker');
    });

    syncMeta();
    const renderPrev = (now) => {
      const t = now / 1000;
      const g = prevCtx.createLinearGradient(0, 0, 0, 220);
      g.addColorStop(0, draft.skyTop);
      g.addColorStop(1, draft.skyBottom);
      prevCtx.fillStyle = g;
      prevCtx.fillRect(0, 0, 260, 220);
      drawPlanetOrb(prevCtx, 130, 110, 56, draft, t);
      rafId = requestAnimationFrame(renderPrev);
    };
    rafId = requestAnimationFrame(renderPrev);
  }

  function openBuildModal(slotIndex) {
    const body = openShell(`🔨 Build a Space Dome or Gear (Slot ${slotIndex + 1})`);
    const state = ctx.getState();
    body.innerHTML = `<div class="poe-grid" id="poe-build-grid"></div>`;
    const grid = body.querySelector('#poe-build-grid');
    for (const r of ROOM_TYPES.filter((rt) => !rt.starter)) {
      const ok = state.coins >= r.cost.coins
        && state.resources.rock >= r.cost.rock
        && state.resources.ice >= r.cost.ice
        && state.resources.crystal >= r.cost.crystal;
      const card = document.createElement('div');
      card.className = 'poe-card';
      card.innerHTML = `
        <h3>${r.icon} ${esc(r.name)}</h3>
        <p>${esc(r.description)}</p>
        <p style="color:#2b5c8a;font-weight:700;">🔬 ${esc(r.science)}</p>
        <div class="poe-card-foot">
          <span class="poe-pill">🪙${r.cost.coins} 🪨${r.cost.rock} 🧊${r.cost.ice} ${r.cost.crystal ? `💎${r.cost.crystal}` : ''}</span>
          <button type="button" class="poe-btn ${ok ? 'poe-btn-green' : ''}" ${ok ? '' : 'disabled'}>Build!</button>
        </div>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (!ok) return;
        ctx.placeRoom(slotIndex, r.id);
        close();
      });
      grid.appendChild(card);
    }
  }

  function openAlienShop(stallId) {
    const state = ctx.getState();
    if (stallId === 'ice-cream') {
      openIceCreamMaker();
      return;
    }
    if (stallId === 'bakery') {
      const body = openShell('👁️ Eyeball Juice & Weird Bakery!');
      body.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;background:#e6fff0;padding:8px 12px;border:2px solid #2f2d38;border-radius:14px;">
          <canvas id="poe-baker-alien" width="60" height="72"></canvas>
          <div><strong>Alien Baker:</strong> "Welcome to TRAPPIST-1e! Try our wiggly Eyeball Juice, Organ Cake & Glowing Slime Snacks!"</div>
        </div>
        <div class="poe-grid" id="poe-shop-grid"></div>
      `;
      drawClassicAlien(body.querySelector('#poe-baker-alien').getContext('2d'), 30, 68, 0.78, 0, { waving: true });
      const grid = body.querySelector('#poe-shop-grid');
      for (const item of WEIRD_BAKERY_ITEMS) {
        const owned = state.bakeryBought.includes(item.id);
        const card = document.createElement('div');
        card.className = 'poe-card';
        card.style.background = owned ? '#fffbe6' : '#fffdf8';
        card.innerHTML = `
          <h3>${item.icon} ${esc(item.name)}${owned ? ' ✓' : ''}</h3>
          <p>${esc(item.desc)}</p>
          <p style="color:#2b5c8a;font-weight:700;">🔬 ${esc(item.fact)}</p>
          <div class="poe-card-foot">
            <button type="button" class="poe-btn ${state.coins >= item.cost ? 'poe-btn-green' : ''}" ${state.coins >= item.cost ? '' : 'disabled'}>
              ${owned ? `Buy Again (🪙${item.cost})` : `Try It! (🪙${item.cost})`}
            </button>
          </div>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (state.coins < item.cost) return;
          state.coins -= item.cost;
          if (!state.bakeryBought.includes(item.id)) state.bakeryBought.push(item.id);
          unlockSticker(state, item.stickerId, ctx.onSticker);
          saveState(state);
          ctx.playSound('collect');
          ctx.toast(`😋 Yuck-yum! Tried ${item.name}!`, 'toast-alien');
          openAlienShop('bakery');
        });
        grid.appendChild(card);
      }
      return;
    }

    if (stallId === 'gear') {
      const body = openShell('🔧 Rover & Space Gear Shop');
      body.innerHTML = `<div class="poe-grid" id="poe-gear-grid"></div>`;
      const grid = body.querySelector('#poe-gear-grid');
      for (const g of GEAR_UPGRADES) {
        const lv = state.upgrades[g.id] || 0;
        const cost = g.cost + lv * 20;
        const maxed = lv >= g.maxLevel;
        const card = document.createElement('div');
        card.className = 'poe-card';
        card.innerHTML = `
          <span class="poe-card-badge alien">Lv ${lv}/${g.maxLevel}</span>
          <h3>${g.icon} ${esc(g.name)}</h3>
          <p>${esc(g.desc)}</p>
          <div class="poe-card-foot">
            <button type="button" class="poe-btn poe-btn-orange" ${maxed || state.coins < cost ? 'disabled' : ''}>
              ${maxed ? 'MAXED! ⭐' : `Upgrade (🪙${cost})`}
            </button>
          </div>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (maxed || state.coins < cost) return;
          state.coins -= cost;
          state.upgrades[g.id] = lv + 1;
          saveState(state);
          ctx.playSound('build');
          ctx.toast(`🔧 Upgraded ${g.name} to Lv ${lv + 1}!`);
          openAlienShop('gear');
        });
        grid.appendChild(card);
      }
      return;
    }

    if (stallId === 'souvenir') {
      const body = openShell('🎁 Weird Alien Souvenir Shop');
      body.innerHTML = `<div class="poe-grid" id="poe-souv-grid"></div>`;
      const grid = body.querySelector('#poe-souv-grid');
      for (const s of SOUVENIR_ITEMS) {
        const owned = state.souvenirs.includes(s.id);
        const card = document.createElement('div');
        card.className = 'poe-card';
        card.innerHTML = `
          <h3>${s.icon} ${esc(s.name)}</h3>
          <p>${esc(s.desc)}</p>
          <div class="poe-card-foot">
            <button type="button" class="poe-btn ${owned ? 'poe-btn-green' : 'poe-btn-blue'}" ${owned || state.coins < s.cost ? 'disabled' : ''}>
              ${owned ? 'Collected! ✓' : `Buy (🪙${s.cost})`}
            </button>
          </div>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (owned || state.coins < s.cost) return;
          state.coins -= s.cost;
          state.souvenirs.push(s.id);
          saveState(state);
          ctx.playSound('sticker');
          ctx.toast(`🎁 Added ${s.name} to your collection!`);
          openAlienShop('souvenir');
        });
        grid.appendChild(card);
      }
    }
  }

  function openIceCreamMaker() {
    const body = openShell('🍦 Custom Alien Ice Cream Maker!');
    let coneId = 'crater-waffle';
    let scoops = ['moonberry', 'diamond'];
    let toppings = ['stars'];

    body.innerHTML = `
      <div class="poe-split">
        <div class="poe-preview-box">
          <canvas id="poe-ic-prev" width="260" height="205"></canvas>
          <div id="poe-ic-sugar" style="font-size:0.76rem;margin-top:4px;font-weight:800;"></div>
        </div>
        <div>
          <div class="poe-field" style="margin-bottom:6px;">
            <label>1. Pick Cone / Cup</label>
            <div class="poe-chip-row" id="poe-ic-cones"></div>
          </div>
          <div class="poe-field" style="margin-bottom:6px;">
            <label>2. Stack up to 3 Scoops</label>
            <div class="poe-chip-row" id="poe-ic-scoops"></div>
          </div>
          <div class="poe-field" style="margin-bottom:6px;">
            <label>3. Zero-G Floating Toppings</label>
            <div class="poe-chip-row" id="poe-ic-tops"></div>
          </div>
          <div class="poe-chip-row" style="margin-top:8px;">
            <button type="button" class="poe-btn poe-btn-green" id="poe-ic-alien">👽 Share with Alien!</button>
            <button type="button" class="poe-btn poe-btn-orange" id="poe-ic-robo">🤖 Give to Robo!</button>
          </div>
          <div id="poe-ic-result" class="poe-science-box" hidden></div>
        </div>
      </div>
    `;

    const cv = body.querySelector('#poe-ic-prev');
    const cctx = cv.getContext('2d');
    const sugarEl = body.querySelector('#poe-ic-sugar');
    const resEl = body.querySelector('#poe-ic-result');

    const hasSugar = () => {
      const cone = ICE_CREAM_CONES.find((c) => c.id === coneId);
      return Boolean(cone?.sugary)
        || scoops.some((sid) => ICE_CREAM_SCOOPS.find((s) => s.id === sid)?.sugary)
        || toppings.some((tid) => ICE_CREAM_TOPPINGS.find((t) => t.id === tid)?.sugary);
    };

    const refresh = () => {
      sugarEl.textContent = hasSugar()
        ? '🍬 Contains Cosmic Sugar (Robo might sneeze!)'
        : '🥬 100% Sugar-Free! Robo-Safe!';

      const cRow = body.querySelector('#poe-ic-cones');
      cRow.innerHTML = '';
      ICE_CREAM_CONES.forEach((cn) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `poe-opt-btn${cn.id === coneId ? ' is-active' : ''}`;
        b.textContent = cn.name;
        b.addEventListener('click', () => { coneId = cn.id; refresh(); });
        cRow.appendChild(b);
      });

      const sRow = body.querySelector('#poe-ic-scoops');
      sRow.innerHTML = '';
      ICE_CREAM_SCOOPS.forEach((sc) => {
        const active = scoops.includes(sc.id);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `poe-opt-btn${active ? ' is-active' : ''}`;
        b.textContent = sc.name;
        b.addEventListener('click', () => {
          if (active && scoops.length > 1) scoops = scoops.filter((x) => x !== sc.id);
          else if (!active && scoops.length < 3) scoops = [...scoops, sc.id];
          refresh();
        });
        sRow.appendChild(b);
      });

      const tRow = body.querySelector('#poe-ic-tops');
      tRow.innerHTML = '';
      ICE_CREAM_TOPPINGS.forEach((tp) => {
        const active = toppings.includes(tp.id);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `poe-opt-btn${active ? ' is-active' : ''}`;
        b.textContent = tp.name;
        b.addEventListener('click', () => {
          toppings = active ? toppings.filter((x) => x !== tp.id) : [...toppings, tp.id];
          refresh();
        });
        tRow.appendChild(b);
      });
    };

    const saveCreation = () => {
      const state = ctx.getState();
      state.customIceCreams.push({ coneId, scoops: [...scoops], toppings: [...toppings] });
      scoops.forEach((sid) => {
        const sc = ICE_CREAM_SCOOPS.find((s) => s.id === sid);
        if (sc?.stickerId) unlockSticker(state, sc.stickerId, ctx.onSticker);
      });
      saveState(state);
    };

    body.querySelector('#poe-ic-alien').addEventListener('click', () => {
      saveCreation();
      ctx.playSound('alien');
      resEl.hidden = false;
      resEl.textContent = '👽💚 Your green alien friend loves it! Saved to your Sticker Book gallery!';
      resEl.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
      ctx.toast('🍦 Shared Alien Ice Cream!', 'toast-alien');
    });

    body.querySelector('#poe-ic-robo').addEventListener('click', () => {
      saveCreation();
      const state = ctx.getState();
      resEl.hidden = false;
      if (hasSugar()) {
        unlockSticker(state, 'shop:robo-sparkle-sneeze', ctx.onSticker);
        saveState(state);
        ctx.playSound('sneeze');
        resEl.textContent = '🤖🤧 AH-CHOOO! Robo did a giant SPARKLE SNEEZE because he is allergic to sugar! Try the Space Lettuce Sorbet + Veggie Bowl next!';
        ctx.toast('🤧 Robo Sparkle Sneeze unlocked!', 'toast-sticker');
      } else {
        ctx.playSound('collect');
        resEl.textContent = '🤖💚 BEEP-BOOP YUM! 100% Sugar-Free — Robo is super happy!';
        ctx.toast('🤖 Robo loved the sugar-free cone!', 'toast-alien');
      }
      resEl.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
    });

    refresh();
    const anim = (now) => {
      cctx.fillStyle = '#1b1138';
      cctx.fillRect(0, 0, 260, 205);
      drawAlienIceCream(cctx, 130, 136, 1.05, coneId, scoops, toppings, now / 1000);
      rafId = requestAnimationFrame(anim);
    };
    rafId = requestAnimationFrame(anim);
  }

  function openSupernovaLab() {
    const body = openShell('💥 Supernova Life-Cycle Lab!');
    let stage = 0;
    let ending = null;

    const state = ctx.getState();
    const markSeen = () => {
      const s = SUPERNOVA_STAGES[stage];
      if (!state.supernovaStagesSeen.includes(stage)) state.supernovaStagesSeen.push(stage);
      unlockSticker(state, s.stickerId, ctx.onSticker);
      if (ending) {
        const endObj = SUPERNOVA_ENDINGS.find((e) => e.id === ending);
        if (!state.supernovaEndingsSeen.includes(ending)) state.supernovaEndingsSeen.push(ending);
        unlockSticker(state, endObj.stickerId, ctx.onSticker);
      }
      checkAutoBadges(state, ctx.onSticker);
      saveState(state);
    };

    body.innerHTML = `
      <div class="poe-preview-box" style="margin-bottom:10px;">
        <canvas id="poe-sn-canvas" width="760" height="250"></canvas>
      </div>
      <div class="poe-chip-row" style="justify-content:center;margin-bottom:10px;">
        ${SUPERNOVA_STAGES.map((st) => `<button type="button" class="poe-opt-btn" data-sn-stage="${st.step}">${st.emoji} Stage ${st.step + 1}</button>`).join('')}
        ${SUPERNOVA_ENDINGS.map((en) => `<button type="button" class="poe-opt-btn" data-sn-end="${en.id}">${en.emoji} ${esc(en.title.split(': ')[1])}</button>`).join('')}
      </div>
      <div id="poe-sn-info" class="poe-science-box"></div>
    `;

    const cv = body.querySelector('#poe-sn-canvas');
    const sctx = cv.getContext('2d');
    const info = body.querySelector('#poe-sn-info');

    const updateInfo = () => {
      markSeen();
      body.querySelectorAll('[data-sn-stage]').forEach((b) => b.classList.toggle('is-active', !ending && Number(b.dataset.snStage) === stage));
      body.querySelectorAll('[data-sn-end]').forEach((b) => b.classList.toggle('is-active', ending === b.dataset.snEnd));
      const cur = ending ? SUPERNOVA_ENDINGS.find((e) => e.id === ending) : SUPERNOVA_STAGES[stage];
      info.innerHTML = `<strong>${cur.emoji} ${esc(cur.title)}</strong><br/>${esc(cur.summary)}<br/><span style="color:#5c3d99;font-weight:800;">✨ Real science: ${esc(cur.fact)}</span>`;
    };

    body.querySelectorAll('[data-sn-stage]').forEach((b) => {
      b.addEventListener('click', () => {
        ending = null;
        stage = Number(b.dataset.snStage);
        if (stage === 2) ctx.playSound('boom');
        else ctx.playSound('click');
        updateInfo();
      });
    });

    body.querySelectorAll('[data-sn-end]').forEach((b) => {
      b.addEventListener('click', () => {
        ending = b.dataset.snEnd;
        ctx.playSound(ending === 'black-hole' ? 'ligo' : 'sticker');
        updateInfo();
      });
    });

    updateInfo();
    const anim = (now) => {
      const t = now / 1000;
      const w = 760;
      const h = 250;
      const cx = w / 2;
      const cy = h / 2;
      sctx.fillStyle = '#08071a';
      sctx.fillRect(0, 0, w, h);

      if (ending === 'nebula' || (!ending && stage === 0)) {
        const cols = ending ? ['#ff70c8', '#7be8ff', '#ffd159', '#9b78ff'] : ['#ff78c8', '#69d2ff', '#c99eff'];
        cols.forEach((col, i) => {
          const r = 68 + i * 26 + Math.sin(t * 2 + i) * 10;
          const grad = sctx.createRadialGradient(cx + Math.cos(t + i) * 18, cy + Math.sin(t + i) * 10, 8, cx, cy, r);
          grad.addColorStop(0, col);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          sctx.globalAlpha = 0.7;
          sctx.fillStyle = grad;
          sctx.beginPath();
          sctx.arc(cx, cy, r, 0, Math.PI * 2);
          sctx.fill();
        });
        sctx.globalAlpha = 1;
      } else if (ending === 'pulsar') {
        sctx.save();
        sctx.translate(cx, cy);
        sctx.rotate(t * 3.4);
        for (const dir of [-1, 1]) {
          const g = sctx.createLinearGradient(0, 0, dir * 240, 0);
          g.addColorStop(0, 'rgba(110,245,255,0.95)');
          g.addColorStop(1, 'rgba(110,245,255,0)');
          sctx.fillStyle = g;
          sctx.beginPath();
          sctx.moveTo(0, -6); sctx.lineTo(dir * 240, -28); sctx.lineTo(dir * 240, 28); sctx.lineTo(0, 6);
          sctx.closePath();
          sctx.fill();
        }
        sctx.fillStyle = '#e8fbff';
        sctx.beginPath(); sctx.arc(0, 0, 22, 0, Math.PI * 2); sctx.fill();
        sctx.restore();
      } else if (ending === 'black-hole') {
        for (let i = 0; i < 4; i += 1) {
          sctx.strokeStyle = `rgba(255,180,100,${0.25 + i * 0.14})`;
          sctx.lineWidth = 5;
          sctx.beginPath();
          sctx.ellipse(cx, cy, 110 + i * 16, 30 + i * 5, -0.18, 0, Math.PI * 2);
          sctx.stroke();
        }
        sctx.fillStyle = '#030308';
        sctx.beginPath(); sctx.arc(cx, cy, 52, 0, Math.PI * 2); sctx.fill();
      } else if (stage === 1) {
        const g = sctx.createRadialGradient(cx, cy, 12, cx, cy, 112 + Math.sin(t * 3) * 6);
        g.addColorStop(0, '#fff2b2');
        g.addColorStop(0.5, '#ff5d2e');
        g.addColorStop(1, 'rgba(255,80,30,0)');
        sctx.fillStyle = g;
        sctx.beginPath(); sctx.arc(cx, cy, 118, 0, Math.PI * 2); sctx.fill();
      } else if (stage === 2) {
        const blast = 40 + ((t * 140) % 210);
        const g = sctx.createRadialGradient(cx, cy, 10, cx, cy, blast);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.4, '#ffe169');
        g.addColorStop(0.75, '#ff6ec7');
        g.addColorStop(1, 'rgba(90,150,255,0)');
        sctx.fillStyle = g;
        sctx.beginPath(); sctx.arc(cx, cy, blast, 0, Math.PI * 2); sctx.fill();
      }
      rafId = requestAnimationFrame(anim);
    };
    rafId = requestAnimationFrame(anim);
  }

  function openSizeComparator() {
    const body = openShell('📏 Jaw-Dropping Size Comparator!');
    let leftId = 'earth';
    let rightId = 'betelgeuse';

    body.innerHTML = `
      <div class="poe-chip-row" style="align-items:center;">
        <select id="poe-sz-a" class="poe-select" style="width:auto;">
          ${SIZE_COMPARE_BODIES.map((b) => `<option value="${b.id}" ${b.id === leftId ? 'selected' : ''}>${b.icon} ${b.name}</option>`).join('')}
        </select>
        <strong>vs.</strong>
        <select id="poe-sz-b" class="poe-select" style="width:auto;">
          ${SIZE_COMPARE_BODIES.map((b) => `<option value="${b.id}" ${b.id === rightId ? 'selected' : ''}>${b.icon} ${b.name}</option>`).join('')}
        </select>
      </div>
      <div class="poe-comparator-stage">
        <canvas id="poe-sz-canvas" width="760" height="270"></canvas>
      </div>
      <div id="poe-sz-fact" class="poe-science-box"></div>
    `;

    const cv = body.querySelector('#poe-sz-canvas');
    const cctx = cv.getContext('2d');
    const fact = body.querySelector('#poe-sz-fact');

    const draw = () => {
      const a = SIZE_COMPARE_BODIES.find((b) => b.id === leftId);
      const b = SIZE_COMPARE_BODIES.find((x) => x.id === rightId);
      const maxKm = Math.max(a.km, b.km);
      const maxR = 104;
      const rA = Math.max(2.5, (a.km / maxKm) * maxR);
      const rB = Math.max(2.5, (b.km / maxKm) * maxR);
      const ratio = maxKm / Math.min(a.km, b.km);

      cctx.fillStyle = '#0f1126';
      cctx.fillRect(0, 0, 760, 270);
      drawPlanetOrb(cctx, 210, 128, rA, { planetColor: a.color, accentColor: a.accent, rings: a.rings, ringColor: '#f5e4b8' }, 0);
      drawPlanetOrb(cctx, 540, 128, rB, { planetColor: b.color, accentColor: b.accent, rings: b.rings, ringColor: '#f5e4b8' }, 0);

      cctx.fillStyle = '#ffffff';
      cctx.font = 'bold 14px "Comic Sans MS", sans-serif';
      cctx.textAlign = 'center';
      cctx.fillText(`${a.icon} ${a.name} (${a.km.toLocaleString()} km)`, 210, 250);
      cctx.fillText(`${b.icon} ${b.name} (${b.km.toLocaleString()} km)`, 540, 250);

      const big = a.km >= b.km ? a : b;
      const small = a.km >= b.km ? b : a;
      fact.innerHTML = `<strong>🤯 WHOA:</strong> <strong>${big.name}</strong> is roughly <strong>${ratio >= 100 ? Math.round(ratio).toLocaleString() : ratio.toFixed(1)}× wider</strong> than <strong>${small.name}</strong>!`;

      const state = ctx.getState();
      const pairKey = [a.id, b.id].sort().join(':');
      if (!state.sizeComparedPairs.includes(pairKey)) state.sizeComparedPairs.push(pairKey);
      if (pairKey === 'betelgeuse:earth') unlockSticker(state, 'badge:size-explorer', ctx.onSticker);
      saveState(state);
    };

    body.querySelector('#poe-sz-a').addEventListener('change', (e) => { leftId = e.target.value; draw(); });
    body.querySelector('#poe-sz-b').addEventListener('change', (e) => { rightId = e.target.value; draw(); });
    draw();
  }

  function openStickerBook() {
    const body = openShell('📖 MEGA Odyssey Sticker Book!');
    let activeChapter = 'planets';
    let selectedSticker = null;

    const draw = () => {
      const state = ctx.getState();
      const unlocked = state.stickers.length;
      const pct = Math.round((unlocked / TOTAL_STICKERS) * 100);
      const list = STICKERS.filter((s) => s.chapter === activeChapter);

      body.innerHTML = `
        <div class="poe-sticker-progress">
          <span>${unlocked} / ${TOTAL_STICKERS} Stickers (${pct}%)</span>
          <span class="poe-bar"><i style="width:${pct}%"></i></span>
        </div>
        <div class="poe-tabs">
          ${STICKER_CHAPTERS.map((ch) => {
            const cUnlocked = STICKERS.filter((s) => s.chapter === ch.id && state.stickers.includes(s.id)).length;
            return `<button type="button" class="poe-tab ${ch.id === activeChapter ? 'is-active' : ''}" data-ch="${ch.id}">${ch.label} (${cUnlocked}/${ch.count})</button>`;
          }).join('')}
        </div>
        <div id="poe-st-detail" class="poe-science-box" ${selectedSticker ? '' : 'hidden'}></div>
        <div class="poe-grid" id="poe-st-grid" style="margin-top:10px;"></div>
      `;

      body.querySelectorAll('[data-ch]').forEach((b) => {
        b.addEventListener('click', () => { activeChapter = b.dataset.ch; selectedSticker = null; draw(); });
      });

      const detail = body.querySelector('#poe-st-detail');
      if (selectedSticker) {
        const isUnlocked = state.stickers.includes(selectedSticker.id);
        detail.innerHTML = isUnlocked
          ? `<strong>${selectedSticker.icon} ${esc(selectedSticker.name)}</strong> — 🔬 ${esc(selectedSticker.fact)}`
          : `<strong>❓ Mystery Sticker!</strong> — Hint: ${esc(selectedSticker.hint)}`;
      }

      const grid = body.querySelector('#poe-st-grid');
      for (const st of list) {
        const isUnlocked = state.stickers.includes(st.id);
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `poe-card ${isUnlocked ? 'is-sticker-unlocked' : 'is-locked'}`;
        card.style.textAlign = 'left';
        card.style.cursor = 'pointer';
        card.innerHTML = `
          <div style="font-size:1.85rem;">${isUnlocked ? st.icon : '❓'}</div>
          <h3>${isUnlocked ? esc(st.name) : '???'}</h3>
          <p>${isUnlocked ? esc(st.fact) : esc(st.hint)}</p>
        `;
        card.addEventListener('click', () => {
          selectedSticker = st;
          ctx.playSound('click');
          draw();
        });
        grid.appendChild(card);
      }
    };
    draw();
  }

  function openSettings() {
    const state = ctx.getState();
    const code = exportSaveCode(state);
    const body = openShell('⚙️ Settings & Save Code');
    body.innerHTML = `
      <div class="poe-field">
        <label>Crew Mode</label>
        <div class="poe-chip-row">
          <button type="button" class="poe-opt-btn ${state.mode === 1 ? 'is-active' : ''}" id="poe-set-1p">1 Player</button>
          <button type="button" class="poe-opt-btn ${state.mode === 2 ? 'is-active' : ''}" id="poe-set-2p">2 Players!</button>
        </div>
      </div>
      <div class="poe-field">
        <label>Space Music</label>
        <div class="poe-chip-row">
          <button type="button" class="poe-opt-btn ${state.musicStyle !== 'cozy' ? 'is-active' : ''}" id="poe-mus-silly">🤪 Silly Giggly Space!</button>
          <button type="button" class="poe-opt-btn ${state.musicStyle === 'cozy' ? 'is-active' : ''}" id="poe-mus-cozy">🌙 Cozy Space Music</button>
        </div>
      </div>
      <div class="poe-field">
        <label>🔊 Character Soundboard (Tap to giggle!)</label>
        <div class="poe-chip-row">
          <button type="button" class="poe-opt-btn" data-snd="ira">✨ Ira</button>
          <button type="button" class="poe-opt-btn" data-snd="mia">💨 Mia</button>
          <button type="button" class="poe-opt-btn" data-snd="ziggy">🦘 Ziggy</button>
          <button type="button" class="poe-opt-btn" data-snd="stella">🐾 Stella</button>
          <button type="button" class="poe-opt-btn" data-snd="robo">🤖 Robo</button>
          <button type="button" class="poe-opt-btn" data-snd="alien">👽 Alien Giggle</button>
        </div>
      </div>
      <div class="poe-field">
        <label>Your Save Code (copy to move between devices!)</label>
        <textarea id="poe-save-out" class="poe-textarea" rows="3" readonly>${esc(code)}</textarea>
      </div>
      <div class="poe-field">
        <label>Load a Save Code</label>
        <textarea id="poe-save-in" class="poe-textarea" rows="2" placeholder="Paste ODYSSEY1:... code here"></textarea>
        <button type="button" class="poe-btn poe-btn-blue" id="poe-save-load" style="margin-top:6px;">Load Save Code</button>
      </div>
      <div style="margin-top:14px;border-top:2px dashed #ccc;padding-top:10px;">
        <button type="button" class="poe-btn poe-btn-red" id="poe-reset-all">Reset Fresh Game</button>
      </div>
    `;
    body.querySelector('#poe-set-1p').addEventListener('click', () => { ctx.setMode(1); close(); });
    body.querySelector('#poe-set-2p').addEventListener('click', () => { ctx.setMode(2); close(); });
    body.querySelector('#poe-mus-silly').addEventListener('click', () => { ctx.setMusicStyle('silly'); openSettings(); });
    body.querySelector('#poe-mus-cozy').addEventListener('click', () => { ctx.setMusicStyle('cozy'); openSettings(); });
    body.querySelectorAll('[data-snd]').forEach((btn) => {
      btn.addEventListener('click', () => ctx.playCharacterSound(btn.dataset.snd));
    });
    body.querySelector('#poe-save-load').addEventListener('click', () => {
      const res = importSaveCode(body.querySelector('#poe-save-in').value);
      if (!res.ok) {
        ctx.toast(res.error, 'toast-warn');
        return;
      }
      ctx.replaceState(res.state);
      ctx.toast('✅ Save loaded!');
      close();
    });
    body.querySelector('#poe-reset-all').addEventListener('click', () => {
      ctx.replaceState(createInitialState());
      ctx.toast('🚀 Fresh Mars Base ready!');
      close();
    });
  }

  function openDoorsModal() {
    const state = ctx.getState();
    const base = state.bases[state.currentWorldId] || { slots: [] };
    const body = openShell('🚪 Pick a Door to Go Inside!');
    const built = base.slots
      .map((roomId, slotIndex) => (slotIndex < 5 && roomId && ROOM_MAP[roomId] ? { roomId, slotIndex, room: ROOM_MAP[roomId] } : null))
      .filter(Boolean);
    if (!built.length) {
      body.innerHTML = '<p class="poe-modal-lead">Build a dome, satellite, or Stella &amp; Robo\'s Pod first to go inside!</p>';
      return;
    }
    body.innerHTML = `
      <p class="poe-modal-lead">Tap any door to walk right inside — no helmets needed! Sit, nap, play ball, aim the satellite &amp; more!</p>
      <div class="poe-grid-cards">
        ${built.map((b) => `
          <button type="button" class="poe-world-card" data-door-slot="${b.slotIndex}">
            <div class="poe-wc-icon">🚪 ${b.room.icon}</div>
            <div class="poe-wc-name">${esc(b.room.name)}</div>
            <div class="poe-wc-tag">${esc(b.room.description)}</div>
            <span class="poe-badge-done">Enter Door →</span>
          </button>
        `).join('')}
      </div>
    `;
    body.querySelectorAll('[data-door-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.enterRoom(Number(btn.dataset.doorSlot));
        close();
      });
    });
  }

  return {
    close,
    openGalaxyMap,
    openMakePlanet,
    openBuildModal,
    openDoorsModal,
    openAlienShop,
    openIceCreamMaker,
    openSupernovaLab,
    openSizeComparator,
    openStickerBook,
    openSettings,
  };
}
