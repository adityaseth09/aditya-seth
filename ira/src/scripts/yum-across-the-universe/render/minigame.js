/**
 * Juicy, forgiving step-by-step Cooking Mini-Game!
 * Supports Ira's requested steps: Chop/Cut, Mix/Stir, Cook/Sizzle, and Plate/Serve!
 */
import { sound } from '../audio.js';

const STEP_META = {
  chop: { title: 'Chop & Cut!', icon: '🔪', hint: 'Tap or swipe across each veggie/piece to chop it!' },
  mix: { title: 'Mix & Stir!', icon: '🥄', hint: 'Stir in circles (or tap the bowl / press Space) to blend!' },
  cook: { title: 'Cook & Sizzle!', icon: '🍳', hint: 'Tap Flip / Sizzle to fill the golden yummy meter!' },
  plate: { title: 'Plate & Toppings!', icon: '🍽️', hint: 'Tap toppings to bounce them onto your dish, then Serve!' },
};

export function openCookingMiniGame(backdrop, container, dish, resolved, place, onComplete, onCancel) {
  const steps = Array.isArray(dish.steps) && dish.steps.length ? dish.steps : ['chop', 'mix', 'cook', 'plate'];
  let stepIndex = 0;
  let rafId = null;
  let onPointerUp = null;

  // Step state
  let chopItems = [];
  let mixProgress = 0;
  let lastPointer = null;
  let cookProgress = 0;
  let cookHeat = 0.5;
  let platedToppings = 0;
  const toppingChoices = dish.isAlien
    ? ['👁️', '🫧', '✨', '🟢', '⭐']
    : resolved.mode === 'veg'
      ? ['🌿', '🥑', '🌽', '⭐', '✨']
      : ['🧂', '🌿', '⭐', '🧀', '✨'];

  function close() {
    if (rafId) cancelAnimationFrame(rafId);
    if (onPointerUp) window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('keydown', onKey);
  }

  function initStep() {
    const s = steps[stepIndex];
    if (s === 'chop') {
      const icon = dish.isAlien ? '🍄' : resolved.mode === 'veg' ? '🥕' : '🍖';
      chopItems = [0, 1, 2, 3, 4].map((i) => ({
        x: 68 + i * 74,
        y: 120 + (i % 2) * 14,
        cut: false,
        icon: i === 2 ? '🧅' : i === 3 ? '🌶️' : icon,
      }));
    } else if (s === 'mix') {
      mixProgress = 0;
      lastPointer = null;
    } else if (s === 'cook') {
      cookProgress = 0;
      cookHeat = 0.52;
    } else if (s === 'plate') {
      platedToppings = 0;
    }
    renderStep();
  }

  function advance() {
    sound.plate();
    if (stepIndex < steps.length - 1) {
      stepIndex += 1;
      initStep();
    } else {
      close();
      onComplete();
    }
  }

  function onKey(e) {
    if (e.code !== 'Space' && e.code !== 'Enter') return;
    e.preventDefault();
    const s = steps[stepIndex];
    if (s === 'chop') {
      const next = chopItems.find((c) => !c.cut);
      if (next) {
        next.cut = true;
        sound.chop();
        if (chopItems.every((c) => c.cut)) setTimeout(advance, 260);
      }
    } else if (s === 'mix') {
      mixProgress = Math.min(100, mixProgress + 20);
      sound.mix();
      if (mixProgress >= 100) setTimeout(advance, 260);
    } else if (s === 'cook') {
      cookProgress = Math.min(100, cookProgress + 22);
      sound.sizzle();
      if (cookProgress >= 100) setTimeout(advance, 260);
    } else if (s === 'plate') {
      if (platedToppings < 4) {
        platedToppings += 1;
        sound.click();
        updatePlateUI();
      } else {
        advance();
      }
    }
  }

  function updatePlateUI() {
    const bowl = container.querySelector('#yatu-plate-toppings');
    const btn = container.querySelector('#yatu-serve-btn');
    if (bowl) {
      bowl.textContent = toppingChoices.slice(0, platedToppings).join(' ');
    }
    if (btn) {
      btn.textContent = platedToppings >= 3 ? `🚀 Serve ${resolved.name}!` : `Add ${3 - platedToppings} more topping(s) or Serve!`;
    }
  }

  function renderStep() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    const s = steps[stepIndex];
    const meta = STEP_META[s];
    const dots = steps
      .map((st, idx) => `<span class="yatu-step-dot ${idx < stepIndex ? 'done' : idx === stepIndex ? 'active' : ''}">${STEP_META[st].icon}</span>`)
      .join('');

    let bodyHtml = '';
    if (s === 'chop' || s === 'mix' || s === 'cook') {
      bodyHtml = `<canvas id="yatu-cook-canvas" class="yatu-cook-canvas" width="440" height="220"></canvas>`;
    } else {
      bodyHtml = `
        <div class="yatu-plate-stage">
          <div class="yatu-plate-dish" style="border-color:${dish.color}">
            <span class="yatu-plate-main">${dish.emoji}</span>
            <div id="yatu-plate-toppings" class="yatu-plate-tops"></div>
          </div>
          <div class="yatu-topping-row">
            ${toppingChoices.map((em) => `<button type="button" class="yatu-top-btn" data-top="${em}">${em} Add</button>`).join('')}
          </div>
          <button type="button" id="yatu-serve-btn" class="yatu-btn yatu-btn-green yatu-btn-lg">Add 3 more topping(s) or Serve!</button>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="yatu-modal-head">
        <div>
          <span class="yatu-badge">${place.flag} ${resolved.badge}${resolved.swapped ? ' · Swapped!' : ''}</span>
          <h3 class="yatu-modal-title">${meta.icon} ${meta.title} — ${resolved.name}</h3>
        </div>
        <button type="button" class="yatu-close-btn" id="yatu-cook-cancel" aria-label="Cancel cooking">✕</button>
      </div>
      <div class="yatu-step-bar">${dots}</div>
      <div class="yatu-music-strip" role="group" aria-label="Cooking music tracks">
        <span>🎵</span>
        ${[
          ['bubbly', '🫧 Bubbly'],
          ['cozy', '🌸 Cozy'],
          ['sleepy', '😴 Sleepy'],
          ['space', '🚀 Silly Space'],
          ['off', '🔇 Off'],
        ].map(([id, label]) => `<button type="button" class="yatu-chip ${sound.musicStyle === id && !sound.muted ? 'active' : id === 'off' && sound.muted ? 'active' : ''}" data-cook-music="${id}">${label}</button>`).join('')}
      </div>
      <p class="yatu-hint">${meta.hint}</p>
      ${bodyHtml}
      <div class="yatu-modal-foot">
        <span class="yatu-mini-note">Tip: You can also press <strong>Space</strong>!</span>
        <button type="button" class="yatu-btn yatu-btn-purple" id="yatu-skip-step">Skip Step →</button>
      </div>
    `;

    backdrop.hidden = false;
    container.querySelector('#yatu-cook-cancel').onclick = () => {
      close();
      onCancel();
    };
    container.querySelector('#yatu-skip-step').onclick = () => advance();
    container.querySelectorAll('[data-cook-music]').forEach((btn) => {
      btn.onclick = () => {
        const track = btn.dataset.cookMusic;
        sound.unlock();
        sound.setMuted(track === 'off');
        sound.setMusicStyle(track);
        container.querySelectorAll('[data-cook-music]').forEach((b) => {
          b.classList.toggle('active', b.dataset.cookMusic === track);
        });
      };
    });

    if (s === 'plate') {
      container.querySelectorAll('.yatu-top-btn').forEach((btn) => {
        btn.onclick = () => {
          platedToppings = Math.min(6, platedToppings + 1);
          sound.click();
          btn.classList.add('yatu-pop');
          setTimeout(() => btn.classList.remove('yatu-pop'), 200);
          updatePlateUI();
        };
      });
      container.querySelector('#yatu-serve-btn').onclick = () => advance();
      return;
    }

    // Canvas mini-game loop
    const canvas = container.querySelector('#yatu-cook-canvas');
    const ctx = canvas.getContext('2d');
    let t = 0;

    function ptrPos(e) {
      const r = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * canvas.width,
        y: ((e.clientY - r.top) / r.height) * canvas.height,
      };
    }

    function handleInteract(pt, isMove = false) {
      if (s === 'chop') {
        let hitAny = false;
        chopItems.forEach((c) => {
          if (!c.cut && Math.hypot(pt.x - c.x, pt.y - c.y) < 42) {
            c.cut = true;
            hitAny = true;
          }
        });
        if (hitAny) {
          sound.chop();
          if (chopItems.every((c) => c.cut)) setTimeout(advance, 280);
        }
      } else if (s === 'mix') {
        const dist = lastPointer ? Math.hypot(pt.x - lastPointer.x, pt.y - lastPointer.y) : 16;
        lastPointer = pt;
        mixProgress = Math.min(100, mixProgress + (isMove ? dist * 0.16 : 18));
        if (!isMove || Math.random() < 0.25) sound.mix();
        if (mixProgress >= 100) setTimeout(advance, 280);
      } else if (s === 'cook' && !isMove) {
        cookProgress = Math.min(100, cookProgress + 20);
        cookHeat = Math.min(1, cookHeat + 0.18);
        sound.sizzle();
        if (cookProgress >= 100) setTimeout(advance, 280);
      }
    }

    let dragging = false;
    if (onPointerUp) window.removeEventListener('pointerup', onPointerUp);
    onPointerUp = () => { dragging = false; lastPointer = null; };
    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      handleInteract(ptrPos(e), false);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (dragging) handleInteract(ptrPos(e), true);
    });
    window.addEventListener('pointerup', onPointerUp);

    function draw() {
      t += 0.04;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (s === 'chop') {
        // Wooden cutting board
        ctx.fillStyle = '#d9a468';
        ctx.strokeStyle = '#2f2d38';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(22, 34, 396, 156, 22); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e8b982';
        ctx.beginPath(); ctx.roundRect(36, 48, 368, 128, 14); ctx.fill();

        chopItems.forEach((c) => {
          ctx.save();
          ctx.translate(c.x, c.y);
          if (c.cut) {
            ctx.font = '26px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(c.icon, -12, -4);
            ctx.fillText(c.icon, 12, 8);
            ctx.fillStyle = '#5eaa61';
            ctx.font = 'bold 16px sans-serif';
            ctx.fillText('✓', 0, -34);
          } else {
            ctx.font = '44px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(c.icon, 0, Math.sin(t * 2 + c.x) * 3);
            ctx.strokeStyle = '#e04f4f';
            ctx.setLineDash([4, 4]);
            ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, 32); ctx.stroke();
            ctx.setLineDash([]);
          }
          ctx.restore();
        });
      } else if (s === 'mix') {
        ctx.fillStyle = '#fdf3dc';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // Big bowl
        ctx.fillStyle = '#4a90d9';
        ctx.strokeStyle = '#2f2d38';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(220, 114, 78, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = dish.color || '#f2c14e';
        ctx.beginPath(); ctx.arc(220, 114, 62, 0, Math.PI * 2); ctx.fill();

        // Swirling spoon!
        const a = t * (1.2 + mixProgress * 0.04) + mixProgress * 0.12;
        const sx = 220 + Math.cos(a) * 32;
        const sy = 114 + Math.sin(a) * 32;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(220, 114, 34, a, a + 1.8); ctx.stroke();
        ctx.font = '32px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🥄', sx, sy);

        // Progress bar
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#2f2d38';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(110, 194, 220, 16, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#5eaa61';
        ctx.beginPath(); ctx.roundRect(112, 196, (216 * mixProgress) / 100, 12, 6); ctx.fill();
      } else if (s === 'cook') {
        cookHeat = Math.max(0.2, cookHeat - 0.004);
        ctx.fillStyle = '#fff1d9';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // Sizzling pan
        ctx.fillStyle = '#3c3c48';
        ctx.strokeStyle = '#2f2d38';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(278, 102, 120, 22, 10); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(200, 112, 72, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#575769';
        ctx.beginPath(); ctx.arc(200, 112, 58, 0, Math.PI * 2); ctx.fill();
        // Bouncing food in pan
        ctx.font = '56px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(dish.emoji, 200, 110 - Math.abs(Math.sin(t * 3.5)) * (8 + cookHeat * 12));
        // Bubbles
        for (let i = 0; i < 4; i += 1) {
          const by = 82 - ((t * 28 + i * 24) % 45);
          ctx.fillStyle = 'rgba(255,220,120,0.85)';
          ctx.beginPath(); ctx.arc(165 + i * 24, by, 5 + (i % 2) * 2, 0, Math.PI * 2); ctx.fill();
        }
        // Yummy meter
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#2f2d38';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(80, 192, 280, 18, 9); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#eb8b3e';
        ctx.beginPath(); ctx.roundRect(82, 194, (276 * cookProgress) / 100, 14, 7); ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    }
    rafId = requestAnimationFrame(draw);
  }

  window.addEventListener('keydown', onKey);
  initStep();
}
