/**
 * Interactive Animated Canvas Scene for Yum Across the Universe!
 * Renders the current country/planet backdrop, landmarks, floating zero-G bubbles,
 * customizable Rocket Food Truck, crew chefs (1P or 2P), hungry customers
 * (Earth locals, NASA astronauts, TRAPPIST-1e aliens!), and juicy sparkle FX.
 */
import { PLACE_MAP } from '../data/places.js';
import { drawAlien, drawAstronaut, drawCharacter, drawEarthCustomer, drawRocketTruck, INK } from './sprites.js';

function drawLandmark(ctx, landmark, w, h, groundY, pal, t) {
  ctx.save();
  if (landmark === 'fuji') {
    ctx.fillStyle = '#6c7ea8';
    ctx.beginPath();
    ctx.moveTo(w * 0.56, groundY);
    ctx.lineTo(w * 0.72, groundY - h * 0.44);
    ctx.lineTo(w * 0.88, groundY);
    ctx.closePath();
    ctx.fill();
    // Snow cap
    ctx.fillStyle = '#fff9f5';
    ctx.beginPath();
    ctx.moveTo(w * 0.675, groundY - h * 0.31);
    ctx.lineTo(w * 0.72, groundY - h * 0.44);
    ctx.lineTo(w * 0.765, groundY - h * 0.31);
    ctx.lineTo(w * 0.74, groundY - h * 0.27);
    ctx.lineTo(w * 0.70, groundY - h * 0.27);
    ctx.closePath();
    ctx.fill();
    // Red Torii gate
    ctx.fillStyle = '#d94343';
    ctx.fillRect(w * 0.82, groundY - 62, 7, 62);
    ctx.fillRect(w * 0.88, groundY - 62, 7, 62);
    ctx.fillRect(w * 0.80, groundY - 66, 60, 8);
    ctx.fillRect(w * 0.815, groundY - 50, 48, 5);
  } else if (landmark === 'taj') {
    ctx.fillStyle = '#fff5ea';
    ctx.strokeStyle = 'rgba(130, 90, 70, 0.35)';
    ctx.lineWidth = 2;
    ctx.fillRect(w * 0.66, groundY - 72, 92, 72);
    ctx.beginPath(); ctx.arc(w * 0.66 + 46, groundY - 72, 30, Math.PI, 0); ctx.fill();
    ctx.fillRect(w * 0.62, groundY - 96, 10, 96);
    ctx.fillRect(w * 0.66 + 100, groundY - 96, 10, 96);
    ctx.fillStyle = '#d49a6a';
    ctx.beginPath(); ctx.arc(w * 0.66 + 46, groundY - 26, 18, Math.PI, 0); ctx.fillRect(w * 0.66 + 28, groundY - 26, 36, 26); ctx.fill();
  } else if (landmark === 'eiffel') {
    ctx.strokeStyle = '#6c5a70';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(w * 0.72, groundY);
    ctx.lineTo(w * 0.77, groundY - h * 0.42);
    ctx.lineTo(w * 0.82, groundY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w * 0.735, groundY - h * 0.14); ctx.lineTo(w * 0.805, groundY - h * 0.14);
    ctx.moveTo(w * 0.752, groundY - h * 0.27); ctx.lineTo(w * 0.788, groundY - h * 0.27);
    ctx.stroke();
  } else if (landmark === 'pyramid') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.moveTo(w * 0.62, groundY); ctx.lineTo(w * 0.74, groundY - 120); ctx.lineTo(w * 0.86, groundY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b8822a';
    ctx.beginPath(); ctx.moveTo(w * 0.74, groundY - 120); ctx.lineTo(w * 0.86, groundY); ctx.lineTo(w * 0.77, groundY); ctx.closePath(); ctx.fill();
  } else if (landmark === 'moon-base') {
    // Glowing blue Earth rising in the starry Moon sky!
    ctx.fillStyle = '#4a90d9';
    ctx.beginPath(); ctx.arc(w * 0.78, h * 0.24, 38, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5eaa61';
    ctx.beginPath(); ctx.ellipse(w * 0.76, h * 0.22, 16, 10, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(w * 0.80, h * 0.28, 12, 8, -0.2, 0, Math.PI * 2); ctx.fill();
    // Small craters
    ctx.fillStyle = '#9aa0ad';
    ctx.beginPath(); ctx.ellipse(w * 0.16, groundY + 34, 42, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(w * 0.76, groundY + 28, 54, 13, 0, 0, Math.PI * 2); ctx.fill();
  } else if (landmark === 'alien-plaza') {
    // Glowing red dwarf star + twin moons + neon mushrooms!
    ctx.fillStyle = '#ff6b72';
    ctx.beginPath(); ctx.arc(w * 0.82, h * 0.24, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,160,150,0.32)';
    ctx.beginPath(); ctx.arc(w * 0.82, h * 0.24, 62 + Math.sin(t * 2) * 5, 0, Math.PI * 2); ctx.fill();
    // Glowing alien mushrooms
    for (const [mx, mh] of [[w * 0.08, 48], [w * 0.90, 58]]) {
      ctx.fillStyle = '#b9f5d0';
      ctx.fillRect(mx - 6, groundY - mh, 12, mh);
      ctx.fillStyle = '#73f2a0';
      ctx.beginPath(); ctx.ellipse(mx, groundY - mh, 28, 14, 0, Math.PI, 0); ctx.fill();
    }
  } else if (landmark === 'saturn-rings') {
    ctx.save();
    ctx.translate(w * 0.76, h * 0.27);
    ctx.rotate(-0.2);
    ctx.strokeStyle = '#f5e4b8';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.ellipse(0, 0, 68, 16, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ebd498';
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (landmark === 'mars-dome' || landmark === 'europa-ice' || landmark === 'star-lookout') {
    ctx.fillStyle = pal.accent;
    ctx.globalAlpha = 0.25;
    ctx.beginPath(); ctx.arc(w * 0.78, h * 0.26, 48, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    // Glass dome silhouette
    ctx.fillStyle = 'rgba(200, 240, 255, 0.35)';
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(w * 0.78, groundY, 54, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    // Cozy rolling hills / silhouettes
    ctx.fillStyle = pal.groundEdge;
    ctx.globalAlpha = 0.35;
    ctx.beginPath(); ctx.arc(w * 0.18, groundY, 120, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.78, groundY, 145, Math.PI, 0); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export class WorldScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.floaters = [];
    this.hitZones = [];
  }

  spawnParticles(xNorm, yNorm, color = '#ffe04d', count = 14, emoji = null) {
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const spd = 42 + Math.random() * 98;
      const life = 1.15 + Math.random() * 0.45;
      this.particles.push({
        x: xNorm * this.width,
        y: yNorm * this.height,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 95,
        life,
        maxLife: life,
        color,
        r: 4.5 + Math.random() * 4,
        emoji,
      });
    }
  }

  spawnFloater(xNorm, yNorm, text, color = '#ffe04d') {
    this.floaters.push({ x: xNorm * this.width, y: yNorm * this.height, text, color, life: 1.5 });
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, rect.width);
    this.height = Math.max(260, rect.height);
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  render(state, t, dt, runtime) {
    if (!this.width) this.resize();
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const place = PLACE_MAP[state.currentPlaceId] || PLACE_MAP.jp;
    const pal = place.palette;
    const groundY = h * 0.72;
    this.hitZones = [];

    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, pal.skyTop);
    sky.addColorStop(1, pal.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, groundY + 10);

    // Stars for space stops, clouds for Earth!
    if (place.kind === 'space') {
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 36; i += 1) {
        const sx = ((i * 97.3) % 100) / 100 * w;
        const sy = ((i * 43.1) % 62) / 100 * h;
        const tw = 0.45 + 0.55 * Math.sin(t * 2.5 + i);
        ctx.globalAlpha = tw;
        ctx.beginPath(); ctx.arc(sx, sy, (i % 3 === 0 ? 2.4 : 1.5), 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      for (let i = 0; i < 4; i += 1) {
        const cx = ((w + 180) + (i * w * 0.28 + t * (10 + i * 2))) % (w + 180) - 90;
        const cy = h * (0.17 + (i % 2) * 0.11);
        ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.arc(cx + 22, cy - 8, 22, 0, Math.PI * 2); ctx.arc(cx + 44, cy, 20, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Landmark
    drawLandmark(ctx, place.landmark, w, h, groundY, pal, t);

    // Ground
    ctx.fillStyle = pal.ground;
    ctx.fillRect(0, groundY, w, h - groundY);
    ctx.fillStyle = pal.groundEdge;
    ctx.fillRect(0, groundY, w, 7);

    // Rocket Food Truck (clickable -> opens Cook Menu!)
    const truckW = Math.min(310, Math.max(210, w * 0.34));
    const truckH = Math.min(165, Math.max(122, h * 0.29));
    const truckX = w * 0.08;
    const truckY = groundY - truckH + 18;
    drawRocketTruck(ctx, truckX, truckY, truckW, truckH, state.placedDecor, t, state.dietMode, `${place.flag} ${place.shortName || place.name}`);
    this.hitZones.push({ id: 'truck', x: truckX, y: truckY - 24, w: truckW, h: truckH + 24 });

    // Hungry Customers queued on the right!
    const custBaseX = Math.max(truckX + truckW + 58, w * 0.56);
    const spacing = Math.min(92, (w - custBaseX - 30) / 2.2);
    for (let i = 0; i < 3; i += 1) {
      const cx = custBaseX + i * spacing;
      const cy = groundY + 18 + (i % 2) * 14;
      const mood = runtime.alienMood || 'happy';
      if (place.customerType === 'alien') {
        drawAlien(ctx, cx, cy, Math.min(1.12, h / 500), t + i * 0.7, mood);
      } else if (place.customerType === 'nasa') {
        drawAstronaut(ctx, cx, cy, Math.min(1.1, h / 500), t + i * 0.6);
      } else {
        drawEarthCustomer(ctx, cx, cy, Math.min(1.08, h / 510), t, pal.accent, i);
      }
      this.hitZones.push({ id: `cust-${i}`, x: cx - 26, y: cy - 72, w: 52, h: 78 });

      // Front customer speech bubble!
      if (i === 0) {
        const bubbleText = runtime.customerLine || (
          place.customerType === 'nasa'
            ? place.nasaLines[Math.floor(t / 5) % place.nasaLines.length]
            : place.customerType === 'alien'
              ? place.alienLines[Math.floor(t / 5) % place.alienLines.length]
              : `Order ${place.name}!`
        );
        ctx.save();
        ctx.font = 'bold 12px "Chalkboard SE", "Comic Sans MS", sans-serif';
        const bw = Math.min(220, ctx.measureText(bubbleText).width + 22);
        const bx = Math.min(w - bw - 12, Math.max(12, cx - bw / 2));
        const by = cy - 110;
        ctx.fillStyle = '#fffdf8';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, 30, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(bubbleText, bx + bw / 2, by + 15, bw - 12);
        ctx.restore();
      }
    }

    // Zero-G floating soup/snack bubbles on the Moon & space stops!
    if (place.zeroG) {
      const snacks = ['🍜', '🌮', '🧋', '🍕', '🫧'];
      for (let i = 0; i < 5; i += 1) {
        const bx = w * (0.28 + i * 0.14) + Math.sin(t * 0.9 + i) * 18;
        const by = h * 0.34 + Math.cos(t * 1.1 + i * 1.7) * 26;
        ctx.fillStyle = 'rgba(200, 240, 255, 0.25)';
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(bx, by, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(snacks[i], bx, by + 1);
      }
    }

    // Playable Crew Chef(s) — P1 & optional P2!
    const charScale = Math.min(1.18, Math.max(0.88, h / 480));
    const drawOrder = state.mode === 2 ? ['p1', 'p2'] : ['p1'];
    for (const key of drawOrder) {
      const p = state.players[key];
      const px = p.x * w;
      const py = groundY + (key === 'p1' ? 32 : 42);
      const isDizzy = runtime.dizzyTimers?.[key] > 0;
      const walkPhase = runtime.walkPhases?.[key] || 0;
      drawCharacter(ctx, p.characterId, px, py, charScale, p.facing, t, {
        walkPhase,
        outfitId: state.equippedOutfits?.[key] || 'starter',
        dizzy: isDizzy,
        allergic: isDizzy,
      });
      this.hitZones.push({ id: `player-${key}`, x: px - 24, y: py - 74 * charScale, w: 48, h: 78 * charScale });
    }

    // Sparkle / heart / crumb particles (stay bright & vivid at 100% until final 30%!)
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) { this.particles.splice(i, 1); continue; }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 120 * dt;
      const ratio = pt.life / pt.maxLife;
      ctx.globalAlpha = ratio > 0.3 ? 1 : Math.max(0, ratio / 0.3);
      if (pt.emoji) {
        ctx.font = '22px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pt.emoji, pt.x, pt.y);
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Floating callout text (+coins, sneeze!, yum!)
    for (let i = this.floaters.length - 1; i >= 0; i -= 1) {
      const fl = this.floaters[i];
      fl.life -= dt;
      fl.y -= 36 * dt;
      if (fl.life <= 0) { this.floaters.splice(i, 1); continue; }
      ctx.globalAlpha = Math.min(1, fl.life * 1.4);
      ctx.font = 'bold 18px "Chalkboard SE", "Comic Sans MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.strokeText(fl.text, fl.x, fl.y);
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, fl.x, fl.y);
      ctx.globalAlpha = 1;
    }
  }

  hitTest(px, py) {
    for (let i = this.hitZones.length - 1; i >= 0; i -= 1) {
      const z = this.hitZones[i];
      if (px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h) return z.id;
    }
    return null;
  }
}
