/**
 * All interactive modals for Yum Across the Universe!
 * - World & Space Atlas (ALL 197 Earth countries + 6 space stops!)
 * - Order Menu (Traditional + TRAPPIST-1e Alien Menu + Custom + No Meat/No Veg live swaps!)
 * - Custom Recipe Builder (with Slot upgrades & Robo sugar warning!)
 * - TRAPPIST-1e Alien Taste-Test Show (2 cheering crowds + 1 silly spit-out crowd!)
 * - Birthday Specials (Free Earth Cake OR Free Alien Dessert + Custom "Happy Birthday!" Card!)
 * - Shop (Unlock Recipes, Custom Slots, Truck Decor, Chef Outfits & New Clothes!)
 * - Passport Sticker Book, Dish Postcard PNG Exporter, Settings & YATU1: Save Code!
 */
import { ALL_PLACES, CONTINENTS, EARTH_COUNTRIES, PLACE_MAP, SPACE_STOPS, TOTAL_EARTH_COUNTRIES } from '../data/places.js';
import {
  BAD_ALIEN_QUOTES,
  CUSTOM_PANTRY,
  GOOD_ALIEN_QUOTES,
  SIGNATURE_RECIPES,
  getDishesForPlace,
  resolveDishForDiet,
} from '../data/recipes.js';
import { BASE_CUSTOM_SLOTS, MAX_CUSTOM_SLOTS, OUTFITS, TRUCK_DECOR, getNextSlotCost } from '../data/shop.js';
import { FOOD_STORIES, PRONUNCIATION_MAP, TOTAL_STORIES } from '../data/stories.js';
import { STICKER_CHAPTERS, STICKERS, TOTAL_STICKERS } from '../data/stickers.js';
import { exportSaveCode, importSaveCode, makeId } from '../state/save.js';
import { sound } from '../audio.js';
import { drawAlien, drawCharacter, drawRocketTruck } from './sprites.js';

function esc(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/** Cute original cartoon chef rat wearing a tiny white chef hat (for France's Ratatouille!). */
function tinyChefRatSvg() {
  return `<svg class="yatu-chef-rat" viewBox="0 0 80 76" width="52" height="50" role="img" aria-label="Cute tiny chef rat wearing a white chef hat">
    <g stroke="#2f2d38" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
      <!-- Ears -->
      <circle cx="24" cy="30" r="10" fill="#9ea6b5"/>
      <circle cx="24" cy="30" r="5.5" fill="#f7b2c4" stroke="none"/>
      <circle cx="56" cy="30" r="10" fill="#9ea6b5"/>
      <circle cx="56" cy="30" r="5.5" fill="#f7b2c4" stroke="none"/>
      <!-- Little fluffy chef hat -->
      <rect x="29" y="18" width="22" height="10" rx="3" fill="#fffdf8"/>
      <circle cx="32" cy="14" r="7" fill="#fffdf8"/>
      <circle cx="40" cy="11" r="8.5" fill="#fffdf8"/>
      <circle cx="48" cy="14" r="7" fill="#fffdf8"/>
      <!-- Head -->
      <ellipse cx="40" cy="46" rx="19" ry="17" fill="#b4bcc9"/>
      <!-- Sparkly eyes -->
      <circle cx="33" cy="43" r="2.8" fill="#2f2d38" stroke="none"/>
      <circle cx="47" cy="43" r="2.8" fill="#2f2d38" stroke="none"/>
      <circle cx="32" cy="42" r="1" fill="#fff" stroke="none"/>
      <circle cx="46" cy="42" r="1" fill="#fff" stroke="none"/>
      <!-- Pink nose & smile -->
      <ellipse cx="40" cy="50" rx="4" ry="2.8" fill="#f284a4"/>
      <path d="M35 55 Q40 59 45 55" fill="none" stroke-width="2"/>
      <!-- Cute whiskers -->
      <path d="M24 48 L12 45 M24 52 L13 54 M56 48 L68 45 M56 52 L67 54" stroke-width="1.8"/>
      <!-- Tiny paws & spoon -->
      <path d="M62 66 L72 44" stroke="#c78c52" stroke-width="3.2"/>
      <ellipse cx="73" cy="42" rx="4.5" ry="6" fill="#e6b078" stroke="#2f2d38" stroke-width="1.8"/>
    </g>
  </svg>`;
}

function dietButtonsHtml(dietMode) {
  return `
    <div class="yatu-diet-bar" role="group" aria-label="Dietary swap buttons">
      <button type="button" class="yatu-diet-pill ${dietMode === 'all' ? 'active-all' : ''}" data-diet="all">🍽️ Both</button>
      <button type="button" class="yatu-diet-pill ${dietMode === 'no-meat' ? 'active-veg' : ''}" data-diet="no-meat">🌱 No Meat</button>
      <button type="button" class="yatu-diet-pill ${dietMode === 'no-veg' ? 'active-meat' : ''}" data-diet="no-veg">🍖 No Veg</button>
    </div>
  `;
}

/** 1. WORLD & SPACE MAP (ALL 197 Earth Countries + 6 Space Stops!) */
export function openAtlasModal(backdrop, box, state, onTravel, onClose) {
  let tab = 'earth';
  let continent = 'All';
  let query = '';

  function render() {
    const q = query.trim().toLowerCase();
    const earthList = EARTH_COUNTRIES.filter((c) => {
      if (continent !== 'All' && c.continent !== continent) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.meatDish.toLowerCase().includes(q) || c.vegDish.toLowerCase().includes(q);
    });

    box.innerHTML = `
      <div class="yatu-modal-head">
        <div>
          <h3 class="yatu-modal-title">🌍 Fly Your Rocket Food Truck!</h3>
          <p class="yatu-mini-note">${TOTAL_EARTH_COUNTRIES} countries on Earth + ${SPACE_STOPS.length} space stops — choose anywhere!</p>
        </div>
        <button type="button" class="yatu-close-btn" id="yatu-x">✕</button>
      </div>
      <div class="yatu-tabs">
        <button type="button" class="yatu-tab ${tab === 'earth' ? 'active' : ''}" data-tab="earth">🌍 Earth (${TOTAL_EARTH_COUNTRIES})</button>
        <button type="button" class="yatu-tab ${tab === 'space' ? 'active' : ''}" data-tab="space">🚀 Space &amp; Planets (${SPACE_STOPS.length})</button>
      </div>
      ${tab === 'earth' ? `
        <div class="yatu-atlas-controls">
          <input id="yatu-atlas-search" class="yatu-input" type="search" placeholder="Search country or dish (e.g. Japan, India, Pizza)..." value="${esc(query)}" />
          <div class="yatu-chip-row">
            ${CONTINENTS.map((c) => `<button type="button" class="yatu-chip ${continent === c ? 'active' : ''}" data-cont="${c}">${c}</button>`).join('')}
          </div>
        </div>
        <div class="yatu-place-grid">
          ${earthList.map((p) => `
            <button type="button" class="yatu-place-card ${state.currentPlaceId === p.id ? 'current' : ''}" data-place="${p.id}">
              <span class="yatu-place-flag">${p.flag}</span>
              <span class="yatu-place-name">${esc(p.name)}</span>
              <span class="yatu-place-dish">${state.dietMode === 'no-meat' ? '🌱 ' + esc(p.vegDish) : state.dietMode === 'no-veg' ? '🍖 ' + esc(p.meatDish) : esc(p.vegDish)}</span>
              ${state.visitedPlaces.includes(p.id) ? '<span class="yatu-stamp">✓</span>' : ''}
            </button>
          `).join('') || '<p class="yatu-empty">No countries matched — try another search!</p>'}
        </div>
      ` : `
        <div class="yatu-space-grid">
          ${SPACE_STOPS.map((p) => `
            <button type="button" class="yatu-space-card ${state.currentPlaceId === p.id ? 'current' : ''}" data-place="${p.id}" style="background:linear-gradient(135deg,${p.palette.skyTop},${p.palette.skyBot})">
              <span class="yatu-space-emoji">${p.flag}</span>
              <strong>${esc(p.name)}</strong>
              <small>${p.customerType === 'nasa' ? '👨‍🚀 NASA Astronauts!' : '👽 Green-Head Aliens!'}</small>
              <small class="yatu-space-dish">${state.dietMode === 'no-meat' ? '🌱 ' + esc(p.vegDish) : esc(p.meatDish)}</small>
            </button>
          `).join('')}
        </div>
      `}
    `;

    backdrop.hidden = false;
    box.querySelector('#yatu-x').onclick = onClose;
    box.querySelectorAll('[data-tab]').forEach((b) => {
      b.onclick = () => { sound.click(); tab = b.dataset.tab; render(); };
    });
    const searchEl = box.querySelector('#yatu-atlas-search');
    if (searchEl) {
      searchEl.oninput = (e) => {
        query = e.target.value;
        const caret = e.target.selectionStart ?? query.length;
        render();
        const next = box.querySelector('#yatu-atlas-search');
        if (next) { next.focus(); next.setSelectionRange(caret, caret); }
      };
    }
    box.querySelectorAll('[data-cont]').forEach((b) => {
      b.onclick = () => { sound.click(); continent = b.dataset.cont; render(); };
    });
    box.querySelectorAll('[data-place]').forEach((b) => {
      b.onclick = () => onTravel(b.dataset.place);
    });
  }
  render();
}

/** 2. ORDER MENU (with live No Meat / No Veg swaps!) */
export function openMenuModal(backdrop, box, state, hooks) {
  function render() {
    const place = PLACE_MAP[state.currentPlaceId] || PLACE_MAP.jp;
    const dishes = getDishesForPlace(place.id, state.customRecipes);
    box.innerHTML = `
      <div class="yatu-modal-head">
        <div>
          <h3 class="yatu-modal-title">${place.flag} ${esc(place.name)} Menu</h3>
          <p class="yatu-mini-note">${esc(place.fact)}</p>
        </div>
        <button type="button" class="yatu-close-btn" id="yatu-x">✕</button>
      </div>
      <div class="yatu-menu-top">
        ${dietButtonsHtml(state.dietMode)}
        <button type="button" class="yatu-btn yatu-btn-pink" id="yatu-open-custom">✨ + Make Custom Recipe</button>
      </div>
      ${FOOD_STORIES.filter((s) => s.placeId === place.id).slice(0, 1).map((s) => `
        <div class="yatu-story-inline">
          <strong>📖 ${esc(s.dish)} Story (${esc(s.year)}):</strong> ${esc(s.story)}
          <div class="yatu-mini-note">🗺️ Geography: ${esc(s.geoClue)}</div>
        </div>
      `).join('')}
      <div class="yatu-dish-grid">
        ${dishes.map((dish) => {
          const resolved = resolveDishForDiet(dish, state.dietMode);
          const locked = !dish.isCustom && dish.unlockCost > 0 && !state.unlockedRecipeIds.includes(dish.id);
          return `
            <div class="yatu-dish-card ${locked ? 'locked' : ''}" style="border-color:${dish.color}">
              <div class="yatu-dish-top">
                <span class="yatu-dish-emoji">${dish.hasTinyChefMouse ? tinyChefRatSvg() : dish.emoji}</span>
                <span class="yatu-badge">${resolved.badge}${resolved.swapped ? ' Swap!' : ''}</span>
              </div>
              <h4>${esc(resolved.name)}${dish.hasTinyChefMouse ? ' 🐭' : ''}</h4>
              <p>${esc(resolved.desc)}</p>
              ${dish.hasSugar ? '<span class="yatu-sugar-tag">🍬 Sugar (Robo sneezes!)</span>' : ''}
              <div class="yatu-dish-actions">
                <button type="button" class="yatu-btn yatu-btn-blue yatu-say-mini" data-say="${esc(resolved.name)}" title="Hear how to say this food!">🔊 Say It</button>
                ${locked
                  ? `<button type="button" class="yatu-btn yatu-btn-orange" data-unlock="${dish.id}">🔓 Buy ${dish.unlockCost} 🪙</button>`
                  : `<button type="button" class="yatu-btn yatu-btn-green" data-cook="${dish.id}">🍳 Cook (+${dish.price} 🪙)</button>`
                }
              </div>
            </div>
          `;
        }).join('')}
      </div>
      ${place.id === 'trappist-1e' ? `
        <div class="yatu-banner-callout">
          <span>👽 Want to show the TRAPPIST-1e aliens traditional Earth food?</span>
          <button type="button" class="yatu-btn yatu-btn-purple" id="yatu-go-taste">🎭 Start Taste Test!</button>
        </div>
      ` : ''}
    `;
    backdrop.hidden = false;
    box.querySelector('#yatu-x').onclick = hooks.onClose;
    box.querySelectorAll('[data-diet]').forEach((b) => {
      b.onclick = () => { hooks.onSetDiet(b.dataset.diet); render(); };
    });
    box.querySelector('#yatu-open-custom').onclick = () => hooks.onOpenCustom();
    box.querySelector('#yatu-go-taste')?.addEventListener('click', () => hooks.onOpenTasteTest());
    box.querySelectorAll('[data-cook]').forEach((b) => {
      b.onclick = () => {
        const d = dishes.find((x) => x.id === b.dataset.cook);
        if (d) hooks.onCookDish(d);
      };
    });
    box.querySelectorAll('[data-unlock]').forEach((b) => {
      b.onclick = () => {
        const d = dishes.find((x) => x.id === b.dataset.unlock);
        if (d && hooks.onUnlockDish(d)) render();
      };
    });
    box.querySelectorAll('[data-say]').forEach((b) => {
      b.onclick = () => {
        if (!sound.speak(b.dataset.say, false)) hooks.onToast('Your browser does not support voice speech — try reading the Say-It spelling!');
      };
    });
  }
  render();
}

/** 3. CUSTOM RECIPE BUILDER (slot limits + buy more slots + Robo sugar alert!) */
export function openCustomRecipeModal(backdrop, box, state, hooks) {
  let name = '';
  let base = CUSTOM_PANTRY.bases[0].id;
  let protein = state.dietMode === 'no-veg' ? 'chicken' : 'tofu';
  let veggie = state.dietMode === 'no-veg' ? 'none' : 'carrot';
  let sauce = 'tomato';
  let topping = 'star-cheese';

  function render() {
    const slotsLeft = state.customSlots - state.customRecipes.length;
    const nextCost = getNextSlotCost(state.customSlots);
    const bObj = CUSTOM_PANTRY.bases.find((x) => x.id === base);
    const pObj = CUSTOM_PANTRY.proteins.find((x) => x.id === protein);
    const vObj = CUSTOM_PANTRY.veggies.find((x) => x.id === veggie);
    const sObj = CUSTOM_PANTRY.sauces.find((x) => x.id === sauce);
    const tObj = CUSTOM_PANTRY.toppings.find((x) => x.id === topping);
    const hasSugar = Boolean(bObj.sugar || sObj.sugar || tObj.sugar);
    const hasMeat = Boolean(pObj.hasMeat);
    const previewName = name.trim() || `${bObj.label} Special`;

    box.innerHTML = `
      <div class="yatu-modal-head">
        <div>
          <h3 class="yatu-modal-title">✨ Invent Your Own Recipe!</h3>
          <p class="yatu-mini-note">Slots used: <strong>${state.customRecipes.length} / ${state.customSlots}</strong> (max ${MAX_CUSTOM_SLOTS})</p>
        </div>
        <button type="button" class="yatu-close-btn" id="yatu-x">✕</button>
      </div>
      <div class="yatu-custom-preview" style="background:${sObj.color}22;border-color:${sObj.color}">
        <span class="yatu-prev-emoji">${bObj.emoji}${pObj.emoji}${tObj.emoji}</span>
        <div>
          <strong>${esc(previewName)}</strong>
          <div class="yatu-mini-note">${hasMeat ? '🍖 Meat' : '🌱 Veggie'} · ${hasSugar ? '🍬 Sweet (Robo sneezes!)' : '🧂 Savory'} · Sells for <strong>30 🪙</strong></div>
        </div>
      </div>
      <label class="yatu-field">
        <span>Name your dish:</span>
        <input id="yatu-rec-name" class="yatu-input" maxlength="32" placeholder="e.g. Ira's Sparkle Tacos" value="${esc(name)}" />
      </label>
      <div class="yatu-pantry-row"><strong>Base:</strong> ${CUSTOM_PANTRY.bases.map((o) => `<button type="button" class="yatu-chip ${base === o.id ? 'active' : ''}" data-pick="base:${o.id}">${o.emoji} ${o.label}</button>`).join('')}</div>
      <div class="yatu-pantry-row"><strong>Protein / Alien:</strong> ${CUSTOM_PANTRY.proteins.map((o) => `<button type="button" class="yatu-chip ${protein === o.id ? 'active' : ''}" data-pick="protein:${o.id}">${o.emoji} ${o.label}</button>`).join('')}</div>
      <div class="yatu-pantry-row"><strong>Veggies:</strong> ${CUSTOM_PANTRY.veggies.map((o) => `<button type="button" class="yatu-chip ${veggie === o.id ? 'active' : ''}" data-pick="veggie:${o.id}">${o.emoji} ${o.label}</button>`).join('')}</div>
      <div class="yatu-pantry-row"><strong>Sauce:</strong> ${CUSTOM_PANTRY.sauces.map((o) => `<button type="button" class="yatu-chip ${sauce === o.id ? 'active' : ''}" data-pick="sauce:${o.id}">${o.emoji} ${o.label}</button>`).join('')}</div>
      <div class="yatu-pantry-row"><strong>Topping:</strong> ${CUSTOM_PANTRY.toppings.map((o) => `<button type="button" class="yatu-chip ${topping === o.id ? 'active' : ''}" data-pick="topping:${o.id}">${o.emoji} ${o.label}</button>`).join('')}</div>
      <div class="yatu-modal-foot">
        ${state.customSlots < MAX_CUSTOM_SLOTS
          ? `<button type="button" class="yatu-btn yatu-btn-purple" id="yatu-buy-slot">➕ Buy +1 Slot (${nextCost} 🪙)</button>`
          : `<span class="yatu-mini-note">All ${MAX_CUSTOM_SLOTS} slots unlocked!</span>`
        }
        <button type="button" class="yatu-btn yatu-btn-green yatu-btn-lg" id="yatu-save-rec" ${slotsLeft <= 0 ? 'disabled' : ''}>
          ${slotsLeft > 0 ? '💾 Save Recipe!' : 'Buy a Slot First!'}
        </button>
      </div>
    `;
    backdrop.hidden = false;
    box.querySelector('#yatu-x').onclick = hooks.onClose;
    box.querySelector('#yatu-rec-name').oninput = (e) => { name = e.target.value; };
    box.querySelectorAll('[data-pick]').forEach((btn) => {
      btn.onclick = () => {
        sound.click();
        const [k, v] = btn.dataset.pick.split(':');
        if (k === 'base') base = v;
        if (k === 'protein') protein = v;
        if (k === 'veggie') veggie = v;
        if (k === 'sauce') sauce = v;
        if (k === 'topping') topping = v;
        render();
      };
    });
    box.querySelector('#yatu-buy-slot')?.addEventListener('click', () => {
      if (hooks.onBuySlot()) render();
    });
    box.querySelector('#yatu-save-rec').onclick = () => {
      if (slotsLeft <= 0) return;
      hooks.onSaveRecipe({
        id: makeId('custom'),
        name: previewName,
        emoji: bObj.emoji,
        base, protein, veggie, sauce, topping,
        color: sObj.color,
        hasMeat,
        hasVeg: Boolean(vObj.hasVeg),
        hasSugar,
        price: 30,
      });
    };
  }
  render();
}

/**
 * 4. TRAPPIST-1e ALIEN TASTE-TEST SHOW!
 * Ira's exact rule: ALWAYS 2 happy crowds ("Oh, this is so good!") + 1 funny crowd ("Eh, this is so bad!" + spit-out!)
 * so nobody ever feels bad about their country's food!
 */
export function openTasteTestModal(backdrop, box, state, hooks) {
  const earthPicks = [
    PLACE_MAP.jp, PLACE_MAP.in, PLACE_MAP.it, PLACE_MAP.mx, PLACE_MAP.fr,
    PLACE_MAP.kr, PLACE_MAP.th, PLACE_MAP.ng, PLACE_MAP.eg, PLACE_MAP.br,
    PLACE_MAP.us, PLACE_MAP.gr,
  ].filter(Boolean);
  let chosenId = earthPicks.some((p) => p.id === state.currentPlaceId) ? state.currentPlaceId : 'jp';
  let result = null;
  let rafId = null;

  function stopAnim() { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }

  function render() {
    stopAnim();
    const pick = PLACE_MAP[chosenId] || PLACE_MAP.jp;
    const dishLabel = state.dietMode === 'no-veg' ? pick.meatDish : pick.vegDish;
    box.innerHTML = `
      <div class="yatu-modal-head">
        <div>
          <h3 class="yatu-modal-title">🎭 TRAPPIST-1e Alien Taste-Test Show!</h3>
          <p class="yatu-mini-note">Show Earth’s traditional food to 3 alien crowds — 2 crowds cheer &amp; 1 silly crowd spits it out!</p>
        </div>
        <button type="button" class="yatu-close-btn" id="yatu-x">✕</button>
      </div>
      <div class="yatu-chip-row">
        ${earthPicks.map((p) => `<button type="button" class="yatu-chip ${chosenId === p.id ? 'active' : ''}" data-pick="${p.id}">${p.flag} ${esc(p.name)}</button>`).join('')}
      </div>
      <canvas id="yatu-stage" class="yatu-stage-canvas" width="560" height="210"></canvas>
      ${result ? `
        <div class="yatu-crowd-results">
          <div class="yatu-crowd good">🎉 <strong>Crowd 1:</strong> “${esc(result.good1)}”</div>
          <div class="yatu-crowd good">💖 <strong>Crowd 2:</strong> “${esc(result.good2)}”</div>
          <div class="yatu-crowd bad">🤪 <strong>Silly Crowd 3:</strong> “${esc(result.bad)}”</div>
        </div>
        <p class="yatu-reward-line">Everyone cheered your tradition &amp; laughed together! <strong>+${result.bonus} 🪙</strong></p>
      ` : `<p class="yatu-hint">Presenting: <strong>${pick.flag} ${esc(dishLabel)}</strong> — ready to taste-test?</p>`}
      <div class="yatu-modal-foot">
        <span class="yatu-mini-note">Shows hosted: <strong>${state.tasteTestsDone}</strong></span>
        <button type="button" class="yatu-btn yatu-btn-green yatu-btn-lg" id="yatu-run-show">
          ${result ? '🎭 Show Another Dish!' : '👽 Feed the Alien Crowds!'}
        </button>
      </div>
    `;
    backdrop.hidden = false;
    box.querySelector('#yatu-x').onclick = () => { stopAnim(); hooks.onClose(); };
    box.querySelectorAll('[data-pick]').forEach((b) => {
      b.onclick = () => { sound.click(); chosenId = b.dataset.pick; result = null; render(); };
    });
    box.querySelector('#yatu-run-show').onclick = () => {
      const good1 = GOOD_ALIEN_QUOTES[Math.floor(Math.random() * GOOD_ALIEN_QUOTES.length)];
      let good2 = GOOD_ALIEN_QUOTES[Math.floor(Math.random() * GOOD_ALIEN_QUOTES.length)];
      if (good2 === good1) good2 = GOOD_ALIEN_QUOTES[(GOOD_ALIEN_QUOTES.indexOf(good1) + 1) % GOOD_ALIEN_QUOTES.length];
      const bad = BAD_ALIEN_QUOTES[Math.floor(Math.random() * BAD_ALIEN_QUOTES.length)];
      const bonus = 45;
      result = { good1, good2, bad, bonus };
      sound.alienCheer();
      setTimeout(() => sound.alienSpit(), 480);
      hooks.onTasteTestDone(pick.id, dishLabel, good1, bad, bonus);
      render();
    };

    const canvas = box.querySelector('#yatu-stage');
    const ctx = canvas.getContext('2d');
    let t = 0;
    function draw() {
      t += 0.05;
      const grad = ctx.createLinearGradient(0, 0, 0, 210);
      grad.addColorStop(0, '#1e1645');
      grad.addColorStop(1, '#5c2c5c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 560, 210);
      // Stage floor
      ctx.fillStyle = '#3b7367';
      ctx.fillRect(0, 152, 560, 58);

      // 2 happy cheering crowds + 1 silly spit-out crowd!
      drawAlien(ctx, 100, 162, 1.05, t, result ? 'cheer' : 'happy');
      drawAlien(ctx, 156, 170, 0.92, t + 1, result ? 'cheer' : 'happy');
      drawAlien(ctx, 260, 162, 1.08, t + 0.5, result ? 'cheer' : 'happy');
      drawAlien(ctx, 316, 170, 0.92, t + 1.5, result ? 'cheer' : 'happy');
      drawAlien(ctx, 448, 164, 1.08, t + 0.2, result ? 'spit' : 'happy');

      ctx.fillStyle = '#fffdf8';
      ctx.font = 'bold 13px "Chalkboard SE", "Comic Sans MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(result ? 'SO GOOD!! ❤️' : 'Crowd 1', 128, 34);
      ctx.fillText(result ? 'YUMM!! ⭐' : 'Crowd 2', 288, 34);
      ctx.fillText(result ? 'EH! PTOOEY!' : 'Crowd 3', 448, 34);
      rafId = requestAnimationFrame(draw);
    }
    rafId = requestAnimationFrame(draw);
  }
  render();
}

/**
 * 5. BIRTHDAY SPECIALS (Ira's idea!)
 * - Earth/NASA Birthday -> FREE Birthday Cake!
 * - Alien Birthday -> FREE Alien Dessert!
 * - ALWAYS customize & give a "Happy Birthday!" Card!
 */
export function openBirthdayModal(backdrop, box, state, hooks) {
  const place = PLACE_MAP[state.currentPlaceId] || PLACE_MAP.jp;
  const isAlien = place.customerType === 'alien';
  const earthDesserts = [
    { id: 'rainbow-cake', name: 'Free Rainbow Birthday Cake', emoji: '🎂' },
    { id: 'choco-cake', name: 'Free Triple-Choco Star Cake', emoji: '🍰' },
    { id: 'berry-cake', name: 'Free Strawberry Cloud Cake', emoji: '🍓' },
  ];
  const alienDesserts = [
    { id: 'eyeball-cake', name: 'Free Eyeball Sprinkle Cake', emoji: '👁️' },
    { id: 'slime-cupcake', name: 'Free Glowing Slime Cupcake', emoji: '🧁' },
    { id: 'boba-sundae', name: 'Free Booger Boba Sundae', emoji: '🧋' },
    { id: 'stardust-pie', name: 'Free Stardust Jelly Pie', emoji: '🥧' },
  ];
  const desserts = isAlien ? alienDesserts : earthDesserts;
  const themes = [
    { id: 'pink', label: 'Sakura Pink', bg: '#ffe0f0', border: '#df6aa8' },
    { id: 'space', label: 'Galaxy Stars', bg: '#e3e0ff', border: '#7d58b8' },
    { id: 'slime', label: 'Alien Slime', bg: '#dfffe9', border: '#3fbf75' },
    { id: 'gold', label: 'Golden Confetti', bg: '#fff5cc', border: '#eb9d2e' },
  ];
  const stickers = ['🎂', '🎈', '💖', '⭐', '👽', '🚀', '🥳', '✨'];

  let chosenWho = isAlien ? 'Zorp the Birthday Alien' : place.customerType === 'nasa' ? 'Astro-Buddy (NASA)' : `${place.name} Birthday Guest`;
  let chosenDessert = desserts[0].id;
  let theme = isAlien ? 'slime' : 'pink';
  let sticker = isAlien ? '👽' : '🎂';
  let message = isAlien ? 'Happy Birthday! Enjoy your alien dessert!' : 'Happy Birthday! Have a yummy free cake!';
  let celebrated = false;

  function render() {
    const th = themes.find((x) => x.id === theme) || themes[0];
    const des = desserts.find((x) => x.id === chosenDessert) || desserts[0];
    box.innerHTML = `
      <div class="yatu-modal-head">
        <div>
          <h3 class="yatu-modal-title">🎂 Birthday Special! (${isAlien ? 'Alien Dessert!' : 'Free Cake!'})</h3>
          <p class="yatu-mini-note">${isAlien ? 'It’s an alien’s birthday on TRAPPIST-1e — pick a FREE alien dessert AND a custom Happy Birthday card!' : 'It’s someone’s birthday! Give them a FREE birthday cake AND a custom Happy Birthday card!'}</p>
        </div>
        <button type="button" class="yatu-close-btn" id="yatu-x">✕</button>
      </div>
      <div class="yatu-bday-card-preview" style="background:${th.bg};border-color:${th.border}">
        <div class="yatu-bday-sticker">${sticker} 🎉 ${des.emoji}</div>
        <h4>HAPPY BIRTHDAY, ${esc(chosenWho)}!</h4>
        <p>${esc(message)}</p>
        <span class="yatu-badge">🎁 FREE — $0! (${esc(des.name)})</span>
      </div>
      <div class="yatu-pantry-row"><strong>${isAlien ? 'Pick Free Alien Dessert:' : 'Pick Free Cake:'}</strong> ${desserts.map((d) => `<button type="button" class="yatu-chip ${chosenDessert === d.id ? 'active' : ''}" data-des="${d.id}">${d.emoji} ${esc(d.name)}</button>`).join('')}</div>
      <div class="yatu-pantry-row"><strong>Card Theme:</strong> ${themes.map((t) => `<button type="button" class="yatu-chip ${theme === t.id ? 'active' : ''}" data-theme="${t.id}">${t.label}</button>`).join('')}</div>
      <div class="yatu-pantry-row"><strong>Sticker:</strong> ${stickers.map((s) => `<button type="button" class="yatu-chip ${sticker === s ? 'active' : ''}" data-stk="${s}">${s}</button>`).join('')}</div>
      <label class="yatu-field">
        <span>Who is celebrating?</span>
        <input id="yatu-bday-who" class="yatu-input" maxlength="32" value="${esc(chosenWho)}" />
      </label>
      <label class="yatu-field">
        <span>Your card message:</span>
        <input id="yatu-bday-msg" class="yatu-input" maxlength="70" value="${esc(message)}" />
      </label>
      ${celebrated ? `<p class="yatu-reward-line">🎉 Card + Free ${esc(des.name)} delivered! Thank-you tip jar: <strong>+25 🪙</strong></p>` : ''}
      <div class="yatu-modal-foot">
        <span class="yatu-mini-note">Birthdays celebrated: <strong>${state.birthdaysCelebrated}</strong> (Robo sneezes on sweet cake! 🤧)</span>
        <button type="button" class="yatu-btn yatu-btn-pink yatu-btn-lg" id="yatu-give-bday">🎁 Give Card + Free ${isAlien ? 'Dessert!' : 'Cake!'}</button>
      </div>
    `;
    backdrop.hidden = false;
    box.querySelector('#yatu-x').onclick = hooks.onClose;
    box.querySelectorAll('[data-des]').forEach((b) => { b.onclick = () => { sound.click(); chosenDessert = b.dataset.des; render(); }; });
    box.querySelectorAll('[data-theme]').forEach((b) => { b.onclick = () => { sound.click(); theme = b.dataset.theme; render(); }; });
    box.querySelectorAll('[data-stk]').forEach((b) => { b.onclick = () => { sound.click(); sticker = b.dataset.stk; render(); }; });
    box.querySelector('#yatu-bday-who').oninput = (e) => { chosenWho = e.target.value; };
    box.querySelector('#yatu-bday-msg').oninput = (e) => { message = e.target.value; };
    box.querySelector('#yatu-give-bday').onclick = () => {
      sound.birthday();
      celebrated = true;
      hooks.onCelebrateBirthday(place.id, chosenWho, des.name, message);
      render();
    };
  }
  render();
}

/** 6. SHOP (Unlock Recipes, Custom Slots, Truck Decor, Chef Outfits & New Clothes!) */
export function openShopModal(backdrop, box, state, hooks, initialTab = 'outfits') {
  let tab = initialTab;
  let outfitTarget = 'p1';

  function render() {
    const nextSlotCost = getNextSlotCost(state.customSlots);
    const lockedRecipes = SIGNATURE_RECIPES.filter((r) => r.unlockCost > 0);
    box.innerHTML = `
      <div class="yatu-modal-head">
        <div>
          <h3 class="yatu-modal-title">🛍️ Ira's Shop — ${state.coins} 🪙</h3>
          <p class="yatu-mini-note">Spend coins on new chef outfits, clothes, truck decor, recipes &amp; custom slots!</p>
        </div>
        <button type="button" class="yatu-close-btn" id="yatu-x">✕</button>
      </div>
      <div class="yatu-tabs">
        <button type="button" class="yatu-tab ${tab === 'outfits' ? 'active' : ''}" data-tab="outfits">👗 Clothes &amp; Outfits</button>
        <button type="button" class="yatu-tab ${tab === 'decor' ? 'active' : ''}" data-tab="decor">🎨 Truck Decor</button>
        <button type="button" class="yatu-tab ${tab === 'recipes' ? 'active' : ''}" data-tab="recipes">🍳 Recipes &amp; Slots</button>
      </div>
      ${tab === 'outfits' ? `
        ${state.mode === 2 ? `
          <div class="yatu-chip-row">
            <button type="button" class="yatu-chip ${outfitTarget === 'p1' ? 'active' : ''}" data-target="p1">P1 Outfit</button>
            <button type="button" class="yatu-chip ${outfitTarget === 'p2' ? 'active' : ''}" data-target="p2">P2 Outfit</button>
          </div>
        ` : ''}
        <div class="yatu-shop-grid">
          ${OUTFITS.map((o) => {
            const owned = state.ownedOutfits.includes(o.id);
            const worn = state.equippedOutfits[outfitTarget] === o.id;
            return `
              <div class="yatu-shop-card">
                <span class="yatu-shop-emoji">${o.emoji}</span>
                <strong>${esc(o.name)}</strong>
                <small>${o.kind === 'chef' ? 'Chef Outfit' : 'New Clothes'} · ${esc(o.desc)}</small>
                ${owned
                  ? `<button type="button" class="yatu-btn ${worn ? 'yatu-btn-purple' : 'yatu-btn-blue'}" data-wear="${o.id}">${worn ? '✓ Wearing!' : 'Wear It'}</button>`
                  : `<button type="button" class="yatu-btn yatu-btn-orange" data-buy-outfit="${o.id}">Buy ${o.cost} 🪙</button>`
                }
              </div>
            `;
          }).join('')}
        </div>
      ` : tab === 'decor' ? `
        <div class="yatu-shop-grid">
          ${TRUCK_DECOR.map((d) => {
            const owned = state.ownedDecor.includes(d.id);
            const placed = state.placedDecor.includes(d.id);
            return `
              <div class="yatu-shop-card">
                <span class="yatu-shop-emoji">${d.emoji}</span>
                <strong>${esc(d.name)}</strong>
                <small>${esc(d.desc)}</small>
                ${owned
                  ? `<button type="button" class="yatu-btn ${placed ? 'yatu-btn-green' : 'yatu-btn-blue'}" data-toggle-decor="${d.id}">${placed ? '✓ On Truck' : 'Put On Truck'}</button>`
                  : `<button type="button" class="yatu-btn yatu-btn-orange" data-buy-decor="${d.id}">Buy ${d.cost} 🪙</button>`
                }
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="yatu-banner-callout">
          <span>✨ Custom Recipe Slots: <strong>${state.customSlots} / ${MAX_CUSTOM_SLOTS}</strong> (started at ${BASE_CUSTOM_SLOTS})</span>
          ${state.customSlots < MAX_CUSTOM_SLOTS
            ? `<button type="button" class="yatu-btn yatu-btn-purple" id="yatu-shop-slot">➕ +1 Slot (${nextSlotCost} 🪙)</button>`
            : '<span class="yatu-badge">MAX!</span>'
          }
        </div>
        <div class="yatu-shop-grid">
          ${lockedRecipes.map((r) => {
            const owned = state.unlockedRecipeIds.includes(r.id);
            const p = PLACE_MAP[r.placeId];
            return `
              <div class="yatu-shop-card">
                <span class="yatu-shop-emoji">${r.emoji}</span>
                <strong>${esc(state.dietMode === 'no-veg' ? r.meatName : r.vegName)}</strong>
                <small>${p ? `${p.flag} ${esc(p.name)}` : ''}</small>
                ${owned
                  ? `<span class="yatu-badge">✓ Unlocked!</span>`
                  : `<button type="button" class="yatu-btn yatu-btn-orange" data-buy-rec="${r.id}">Buy ${r.unlockCost} 🪙</button>`
                }
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
    backdrop.hidden = false;
    box.querySelector('#yatu-x').onclick = hooks.onClose;
    box.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => { sound.click(); tab = b.dataset.tab; render(); }; });
    box.querySelectorAll('[data-target]').forEach((b) => { b.onclick = () => { sound.click(); outfitTarget = b.dataset.target; render(); }; });
    box.querySelectorAll('[data-buy-outfit]').forEach((b) => {
      b.onclick = () => { if (hooks.onBuyOutfit(b.dataset.buyOutfit, outfitTarget)) render(); };
    });
    box.querySelectorAll('[data-wear]').forEach((b) => {
      b.onclick = () => { hooks.onWearOutfit(b.dataset.wear, outfitTarget); render(); };
    });
    box.querySelectorAll('[data-buy-decor]').forEach((b) => {
      b.onclick = () => { if (hooks.onBuyDecor(b.dataset.buyDecor)) render(); };
    });
    box.querySelectorAll('[data-toggle-decor]').forEach((b) => {
      b.onclick = () => { hooks.onToggleDecor(b.dataset.toggleDecor); render(); };
    });
    box.querySelector('#yatu-shop-slot')?.addEventListener('click', () => {
      if (hooks.onBuySlot()) render();
    });
    box.querySelectorAll('[data-buy-rec]').forEach((b) => {
      b.onclick = () => {
        const d = lockedRecipes.find((x) => x.id === b.dataset.buyRec);
        if (d && hooks.onUnlockDish(d)) render();
      };
    });
  }
  render();
}

/** 7. PASSPORT STICKER BOOK */
export function openPassportModal(backdrop, box, state, onClose) {
  const visitedEarth = state.visitedPlaces.filter((id) => EARTH_COUNTRIES.some((c) => c.id === id));
  const visitedSpace = state.visitedPlaces.filter((id) => SPACE_STOPS.some((s) => s.id === id));
  box.innerHTML = `
    <div class="yatu-modal-head">
      <div>
        <h3 class="yatu-modal-title">📘 World &amp; Space Passport</h3>
        <p class="yatu-mini-note">${visitedEarth.length}/${TOTAL_EARTH_COUNTRIES} countries · ${visitedSpace.length}/${SPACE_STOPS.length} space stops · ${state.dishesSold} dishes sold · ${state.tasteTestsDone} taste tests · ${state.birthdaysCelebrated} birthdays 🎂</p>
      </div>
      <button type="button" class="yatu-close-btn" id="yatu-x">✕</button>
    </div>
    <div class="yatu-passport-list">
      ${state.visitedPlaces.map((id) => {
        const p = PLACE_MAP[id];
        if (!p) return '';
        return `
          <div class="yatu-passport-stamp">
            <span class="yatu-place-flag">${p.flag}</span>
            <div>
              <strong>${esc(p.name)}</strong>
              <small>${esc(p.fact)}</small>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
  backdrop.hidden = false;
  box.querySelector('#yatu-x').onclick = onClose;
}

/** 8. DISH POSTCARD EXPORTER */
export function exportPostcard(state) {
  const place = PLACE_MAP[state.currentPlaceId] || PLACE_MAP.jp;
  const c = document.createElement('canvas');
  c.width = 720;
  c.height = 440;
  const ctx = c.getContext('2d');
  const pal = place.palette;
  const grad = ctx.createLinearGradient(0, 0, 0, 320);
  grad.addColorStop(0, pal.skyTop);
  grad.addColorStop(1, pal.skyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 440);
  ctx.fillStyle = pal.ground;
  ctx.fillRect(0, 300, 720, 140);

  drawRocketTruck(ctx, 70, 165, 250, 145, state.placedDecor, 0, state.dietMode, place.shortName || place.name);
  drawCharacter(ctx, state.players.p1.characterId, 430, 326, 1.35, 1, 0, { outfitId: state.equippedOutfits.p1 });
  if (place.customerType === 'alien') drawAlien(ctx, 560, 322, 1.25, 0, 'cheer');

  ctx.strokeStyle = '#fffdf8';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 706, 426);
  ctx.fillStyle = '#fffdf8';
  ctx.font = 'bold 28px "Chalkboard SE", "Comic Sans MS", sans-serif';
  ctx.fillText(`Yum Across the Universe! — ${place.flag} ${place.name}`, 32, 48);
  ctx.font = 'bold 16px "Chalkboard SE", "Comic Sans MS", sans-serif';
  ctx.fillText(`Chef ${state.players.p1.characterId.toUpperCase()} · ${state.dishesSold} dishes sold · ira.seth.ltd`, 32, 404);

  const a = document.createElement('a');
  a.download = `yum-across-the-universe-${place.id}.png`;
  a.href = c.toDataURL('image/png');
  a.click();
}

/** 9. SETTINGS & YATU1: SAVE CODE */
export function openSettingsModal(backdrop, box, state, hooks) {
  const code = exportSaveCode(state);
  box.innerHTML = `
    <div class="yatu-modal-head">
      <h3 class="yatu-modal-title">⚙️ Settings &amp; Save Code</h3>
      <button type="button" class="yatu-close-btn" id="yatu-x">✕</button>
    </div>
    <div class="yatu-pantry-row">
      <strong>Music Tracks (4!):</strong>
      ${['bubbly', 'cozy', 'sleepy', 'space', 'off'].map((m) => `<button type="button" class="yatu-chip ${state.musicStyle === m ? 'active' : ''}" data-music="${m}">${m === 'bubbly' ? '🫧 Bubbly' : m === 'cozy' ? '🌸 Cozy' : m === 'sleepy' ? '😴 Sleepy' : m === 'space' ? '🚀 Silly Space' : '🔇 Off'}</button>`).join('')}
    </div>
    <div class="yatu-pantry-row">
      <strong>Dietary Swaps:</strong>
      ${dietButtonsHtml(state.dietMode)}
    </div>
    <label class="yatu-field">
      <span>Portable Save Code (copy to move computers!):</span>
      <textarea id="yatu-code-box" class="yatu-input" rows="3">${esc(code)}</textarea>
    </label>
    <div class="yatu-modal-foot">
      <button type="button" class="yatu-btn yatu-btn-blue" id="yatu-load-code">📥 Load Code</button>
      <button type="button" class="yatu-btn yatu-btn-red" id="yatu-reset">🔄 Reset Game</button>
    </div>
  `;
  backdrop.hidden = false;
  box.querySelector('#yatu-x').onclick = hooks.onClose;
  box.querySelectorAll('[data-music]').forEach((b) => {
    b.onclick = () => { hooks.onSetMusic(b.dataset.music); openSettingsModal(backdrop, box, state, hooks); };
  });
  box.querySelectorAll('[data-diet]').forEach((b) => {
    b.onclick = () => { hooks.onSetDiet(b.dataset.diet); openSettingsModal(backdrop, box, state, hooks); };
  });
  box.querySelector('#yatu-load-code').onclick = () => {
    try {
      const next = importSaveCode(box.querySelector('#yatu-code-box').value);
      hooks.onImportState(next);
    } catch (err) {
      alert(err.message);
    }
  };
  box.querySelector('#yatu-reset').onclick = () => {
    if (confirm('Start a brand-new Yum Across the Universe! save?')) hooks.onReset();
  };
}

/** 10. FOOD STORIES & GEOGRAPHY BOOK (26 real origin stories & naming legends!) */
export function openStoriesModal(backdrop, box, state, hooks) {
  let continent = 'All';
  let query = '';
  const regions = ['All', 'Asia', 'Europe', 'Africa', 'Americas', 'Oceania'];

  function render() {
    const q = query.trim().toLowerCase();
    const list = FOOD_STORIES.filter((s) => {
      if (continent !== 'All' && s.continent !== continent) return false;
      if (!q) return true;
      return (
        s.dish.toLowerCase().includes(q) ||
        s.country.toLowerCase().includes(q) ||
        s.story.toLowerCase().includes(q) ||
        s.geoClue.toLowerCase().includes(q)
      );
    });
    box.innerHTML = `
      <div class="yatu-modal-head">
        <div>
          <h3 class="yatu-modal-title">📖 Food Stories &amp; Geography (${TOTAL_STORIES} legends!)</h3>
          <p class="yatu-mini-note">How dishes like Pizza Margherita, Sandwich, Nachos, Pavlova &amp; Blini got their names — plus where they live on Earth!</p>
        </div>
        <button type="button" class="yatu-close-btn" id="yatu-x">✕</button>
      </div>
      <div class="yatu-atlas-controls">
        <input id="yatu-story-search" class="yatu-input" type="search" placeholder="Search a food story (e.g. Margherita, Sandwich, Russia, cookie)..." value="${esc(query)}" />
        <div class="yatu-chip-row">
          ${regions.map((r) => `<button type="button" class="yatu-chip ${continent === r ? 'active' : ''}" data-reg="${r}">${r}</button>`).join('')}
        </div>
      </div>
      <div class="yatu-story-list">
        ${list.map((s) => `
          <article class="yatu-story-card">
            <div class="yatu-story-head">
              <span class="yatu-story-emoji">${s.id === 'ratatouille' ? tinyChefRatSvg() : s.emoji}</span>
              <div class="yatu-story-meta">
                <h4>${esc(s.dish)} <small>${s.flag} ${esc(s.country)}</small></h4>
                <span class="yatu-badge">${esc(s.tag)} · ${esc(s.year)}</span>
                <div class="yatu-pron-line">🗣️ Say it: <strong>${esc(PRONUNCIATION_MAP[s.id] || s.dish)}</strong> <button type="button" class="yatu-say-chip" data-say="${esc(s.dish)}">🔊</button> <button type="button" class="yatu-say-chip" data-say-slow="${esc(s.dish)}">🐢 Slow</button></div>
              </div>
              <button type="button" class="yatu-btn yatu-btn-blue yatu-story-fly" data-fly="${s.placeId}">✈️ Visit!</button>
            </div>
            <p class="yatu-story-text">${esc(s.story)}</p>
            <p class="yatu-story-geo">🗺️ <strong>Geography (${esc(s.continent)}):</strong> ${esc(s.geoClue)}</p>
          </article>
        `).join('') || '<p class="yatu-empty">No stories matched — try another search!</p>'}
      </div>
    `;
    backdrop.hidden = false;
    box.querySelector('#yatu-x').onclick = hooks.onClose;
    const sEl = box.querySelector('#yatu-story-search');
    if (sEl) {
      sEl.oninput = (e) => {
        query = e.target.value;
        const caret = e.target.selectionStart ?? query.length;
        render();
        const next = box.querySelector('#yatu-story-search');
        if (next) { next.focus(); next.setSelectionRange(caret, caret); }
      };
    }
    box.querySelectorAll('[data-reg]').forEach((b) => {
      b.onclick = () => { sound.click(); continent = b.dataset.reg; render(); };
    });
    box.querySelectorAll('[data-fly]').forEach((b) => {
      b.onclick = () => hooks.onTravel(b.dataset.fly);
    });
    box.querySelectorAll('[data-say]').forEach((b) => {
      b.onclick = () => sound.speak(b.dataset.say, false);
    });
    box.querySelectorAll('[data-say-slow]').forEach((b) => {
      b.onclick = () => sound.speak(b.dataset.saySlow, true);
    });
  }
  render();
}

/** 11. PRONUNCIATION GUIDE ("Say It!" — hear & practice all 34 world & alien foods!) */
export function openPronounceModal(backdrop, box, hooks) {
  let query = '';
  const extraSpace = [
    { id: 'ex-ira', dish: "Ira's Rainbow Noodle Bowl", flag: '⭐', country: 'Spelled I-R-A, said EE-rah!', emoji: '🍜', pron: 'EE-rahz RAIN-boh NOO-dul bohl' },
    { id: 'ex-booger', dish: 'Booger Boba', flag: '👽', country: 'TRAPPIST-1e', emoji: '🧋', pron: 'BOO-ger BOH-bah' },
    { id: 'ex-pelmeni', dish: 'Pelmeni', flag: '🇷🇺', country: 'Russia', emoji: '🥟', pron: 'pel-MEH-nee' },
    { id: 'ex-varenyky', dish: 'Varenyky', flag: '🇺🇦', country: 'Ukraine / Russia', emoji: '🥟', pron: 'vah-reh-NIH-kih' },
    { id: 'ex-onigiri', dish: 'Onigiri', flag: '🇯🇵', country: 'Japan', emoji: '🍙', pron: 'oh-nee-GEE-ree' },
    { id: 'ex-trappist', dish: 'TRAPPIST-1e', flag: '🪐', country: 'Space!', emoji: '🚀', pron: 'TRAP-ist won-EE' },
    { id: 'ex-ratatouille', dish: 'Ratatouille', flag: '🇫🇷', country: 'France', emoji: '🍲', pron: 'rah-tah-TOO-ee' },
    { id: 'ex-gyoza', dish: 'Gyoza', flag: '🇯🇵', country: 'Japan', emoji: '🥟', pron: 'GYOH-zah' },
    { id: 'ex-gnocchi', dish: 'Gnocchi', flag: '🇮🇹', country: 'Italy', emoji: '🥔', pron: 'NYOH-kee' },
  ];
  const items = [
    ...FOOD_STORIES.map((s) => ({
      id: s.id,
      dish: s.dish,
      flag: s.flag,
      country: s.country,
      emoji: s.emoji,
      pron: PRONUNCIATION_MAP[s.id] || s.dish,
    })),
    ...extraSpace,
  ];

  function render() {
    const q = query.trim().toLowerCase();
    const list = items.filter((it) => !q || it.dish.toLowerCase().includes(q) || it.country.toLowerCase().includes(q) || it.pron.toLowerCase().includes(q));
    box.innerHTML = `
      <div class="yatu-modal-head">
        <div>
          <h3 class="yatu-modal-title">🗣️ Say It! Food Pronunciation Guide (${items.length} foods!)</h3>
          <p class="yatu-mini-note">Tap <strong>🔊 Say It</strong> or <strong>🐢 Slow</strong> to hear every yummy food out loud — plus easy reading guides!</p>
        </div>
        <button type="button" class="yatu-close-btn" id="yatu-x">✕</button>
      </div>
      <input id="yatu-pron-search" class="yatu-input" type="search" placeholder="Search a food to pronounce (e.g. Khachapuri, Gnocchi, Bibimbap)..." value="${esc(query)}" />
      <div class="yatu-pron-grid">
        ${list.map((it) => `
          <div class="yatu-pron-card">
            <span class="yatu-pron-emoji">${it.emoji}</span>
            <div class="yatu-pron-body">
              <strong>${esc(it.dish)} <small>${it.flag}</small></strong>
              <span class="yatu-pron-phonetic">“${esc(it.pron)}”</span>
              <small class="yatu-mini-note">${esc(it.country)}</small>
            </div>
            <div class="yatu-pron-btns">
              <button type="button" class="yatu-btn yatu-btn-blue yatu-say-mini" data-say="${esc(it.dish)}">🔊 Say It</button>
              <button type="button" class="yatu-btn yatu-btn-teal yatu-say-mini" data-say-slow="${esc(it.dish)}">🐢 Slow</button>
            </div>
          </div>
        `).join('') || '<p class="yatu-empty">No matching foods — try another word!</p>'}
      </div>
    `;
    backdrop.hidden = false;
    box.querySelector('#yatu-x').onclick = hooks.onClose;
    const el = box.querySelector('#yatu-pron-search');
    if (el) {
      el.oninput = (e) => {
        query = e.target.value;
        const caret = e.target.selectionStart ?? query.length;
        render();
        const next = box.querySelector('#yatu-pron-search');
        if (next) { next.focus(); next.setSelectionRange(caret, caret); }
      };
    }
    box.querySelectorAll('[data-say]').forEach((b) => {
      b.onclick = () => {
        if (!sound.speak(b.dataset.say, false)) hooks.onToast('Voice speech is not available in this browser — read the phonetic guide!');
      };
    });
    box.querySelectorAll('[data-say-slow]').forEach((b) => {
      b.onclick = () => {
        if (!sound.speak(b.dataset.saySlow, true)) hooks.onToast('Voice speech is not available in this browser — read the phonetic guide!');
      };
    });
  }
  render();
}

/** 12. 80-STICKER PROGRESS BOOK ("Shows everything you have done!") */
export function openStickersModal(backdrop, box, state, onClose) {
  let chapter = 'all';
  const earnedSet = new Set(state.stickers || []);

  function render() {
    const list = STICKERS.filter((st) => chapter === 'all' || st.ch === chapter);
    const earnedCount = STICKERS.filter((st) => earnedSet.has(st.id)).length;
    const pct = Math.round((earnedCount / TOTAL_STICKERS) * 100);
    box.innerHTML = `
      <div class="yatu-modal-head">
        <div>
          <h3 class="yatu-modal-title">🌟 My Sticker Book (${earnedCount} / ${TOTAL_STICKERS} unlocked!)</h3>
          <p class="yatu-mini-note">Every country, planet, dish, birthday, outfit, story &amp; swap earns a sticker!</p>
        </div>
        <button type="button" class="yatu-close-btn" id="yatu-x">✕</button>
      </div>
      <div class="yatu-sticker-progress" aria-label="Sticker progress">
        <div class="yatu-sticker-fill" style="width:${pct}%"></div>
        <span>${pct}% complete!</span>
      </div>
      <div class="yatu-chip-row">
        ${STICKER_CHAPTERS.map((c) => {
          const chItems = STICKERS.filter((st) => c.id === 'all' || st.ch === c.id);
          const chGot = chItems.filter((st) => earnedSet.has(st.id)).length;
          return `<button type="button" class="yatu-chip ${chapter === c.id ? 'active' : ''}" data-ch="${c.id}">${c.emoji} ${esc(c.label)} (${chGot}/${chItems.length})</button>`;
        }).join('')}
      </div>
      <div class="yatu-sticker-grid">
        ${list.map((st) => {
          const got = earnedSet.has(st.id);
          return `
            <div class="yatu-sticker-card ${got ? 'unlocked' : 'locked'}">
              <span class="yatu-sticker-icon">${got ? st.emoji : '🔒'}</span>
              <strong>${esc(st.name)}</strong>
              <small>${esc(st.desc)}</small>
            </div>
          `;
        }).join('')}
      </div>
    `;
    backdrop.hidden = false;
    box.querySelector('#yatu-x').onclick = onClose;
    box.querySelectorAll('[data-ch]').forEach((b) => {
      b.onclick = () => { sound.click(); chapter = b.dataset.ch; render(); };
    });
  }
  render();
}
