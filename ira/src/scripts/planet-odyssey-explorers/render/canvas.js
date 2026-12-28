import { getWorldById, ensureBaseForWorld } from '../state/store.js';
import { BASE_SLOTS, ROOM_MAP } from '../data/rooms.js';
import {
  drawCharacter,
  drawClassicAlien,
  drawUfoSaucer,
  drawRover,
  drawDomeModule,
  drawPlanetOrb,
} from './sprites.js';
import { renderRoomInterior } from './interiors.js';

const STAR_SEEDS = Array.from({ length: 90 }, (_, i) => ({
  x: (Math.sin(i * 12.9898) * 43758.5453) % 1,
  y: (Math.sin(i * 78.233) * 43758.5453) % 1,
  r: 0.9 + (i % 3) * 0.7,
  p: i * 0.7,
})).map((s) => ({ ...s, x: Math.abs(s.x), y: Math.abs(s.y) }));

export const ALIEN_STALLS = [
  { id: 'bakery', label: '👁️ Eyeball Juice & Bakery', x: 0.17, color: '#7ef29d' },
  { id: 'ice-cream', label: '🍦 Alien Ice Cream!', x: 0.39, color: '#ff8ad4' },
  { id: 'gear', label: '🔧 Rover Gear Shop', x: 0.61, color: '#ffd159' },
  { id: 'souvenir', label: '🎁 Alien Souvenirs', x: 0.83, color: '#7be8ff' },
];

function drawStars(ctx, w, h, t, alpha = 1) {
  ctx.save();
  for (const s of STAR_SEEDS) {
    const twinkle = 0.4 + 0.6 * Math.sin(t * 2.1 + s.p);
    ctx.fillStyle = `rgba(255,255,255,${twinkle * alpha})`;
    ctx.beginPath();
    ctx.arc(s.x * w, s.y * h * 0.74, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWeather(ctx, w, h, weather, t) {
  if (!weather || weather === 'clear') return;
  ctx.save();
  if (weather === 'aurora') {
    for (let b = 0; b < 3; b += 1) {
      const grad = ctx.createLinearGradient(0, 0, w, h * 0.45);
      grad.addColorStop(0, 'rgba(60, 255, 190, 0)');
      grad.addColorStop(0.5, b % 2 === 0 ? 'rgba(60, 255, 190, 0.28)' : 'rgba(180, 110, 255, 0.24)');
      grad.addColorStop(1, 'rgba(60, 255, 190, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      const baseY = h * (0.14 + b * 0.08);
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= w; x += 40) {
        ctx.lineTo(x, baseY + Math.sin(x * 0.012 + t * 1.1 + b) * 26);
      }
      ctx.lineTo(w, baseY + 60);
      ctx.lineTo(0, baseY + 60);
      ctx.closePath();
      ctx.fill();
    }
  } else if (weather === 'dust') {
    ctx.fillStyle = 'rgba(220, 128, 66, 0.16)';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255, 200, 145, 0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 18; i += 1) {
      const x = ((i * 110 + t * 240) % (w + 180)) - 90;
      const y = ((i * 71) % h);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 48, y + 6);
      ctx.stroke();
    }
  } else if (weather === 'diamonds') {
    for (let i = 0; i < 24; i += 1) {
      const x = (i * 57 + t * 25) % w;
      const y = (i * 43 + t * 140) % h;
      ctx.fillStyle = i % 2 === 0 ? '#a8f4ff' : '#ffffff';
      ctx.beginPath();
      ctx.moveTo(x, y - 6); ctx.lineTo(x + 4, y); ctx.lineTo(x, y + 6); ctx.lineTo(x - 4, y);
      ctx.closePath();
      ctx.fill();
    }
  } else if (weather === 'bubbles') {
    for (let i = 0; i < 22; i += 1) {
      const x = (i * 63 + Math.sin(t + i) * 18) % w;
      const y = (i * 39 + t * 44) % h;
      ctx.strokeStyle = 'rgba(220, 235, 255, 0.72)';
      ctx.fillStyle = 'rgba(200, 220, 255, 0.22)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x, y, 5 + (i % 4) * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (weather === 'meteors') {
    for (let i = 0; i < 6; i += 1) {
      const cycle = (t * 0.7 + i * 0.37) % 1;
      const x = w * (0.1 + i * 0.16) + cycle * 240;
      const y = cycle * h * 0.75;
      ctx.strokeStyle = 'rgba(255, 200, 120, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 36, y - 24);
      ctx.stroke();
      ctx.fillStyle = '#fff6c2';
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (weather === 'eclipse') {
    ctx.fillStyle = 'rgba(8, 10, 24, 0.38)';
    ctx.fillRect(0, 0, w, h);
    const sx = w * 0.74;
    const sy = h * 0.22;
    ctx.strokeStyle = '#fff4c2';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(sx, sy, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#08091a';
    ctx.beginPath();
    ctx.arc(sx, sy, 32, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function renderGameCanvas(ctx, w, h, state, runtime, t) {
  ctx.clearRect(0, 0, w, h);
  const world = getWorldById(state, state.currentWorldId);

  if (state.viewMode === 'rover') {
    renderRoverRun(ctx, w, h, state, world, runtime, t);
  } else if (state.viewMode === 'alien-base') {
    renderAlienBase(ctx, w, h, state, runtime, t);
  } else if (state.viewMode === 'observatory') {
    renderObservatory(ctx, w, h, world, t);
  } else if (state.viewMode === 'room') {
    renderRoomInterior(ctx, w, h, state, world, runtime, t, drawStars, drawParticles);
  } else {
    renderBaseView(ctx, w, h, state, world, runtime, t);
  }
}

function renderBaseView(ctx, w, h, state, world, runtime, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  sky.addColorStop(0, world.skyTop);
  sky.addColorStop(1, world.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  drawStars(ctx, w, h, t, world.id === 'earth' ? 0.35 : 0.92);

  // Decorative neighboring planet / Earth / Jupiter in the sky!
  if (world.id === 'moon') {
    drawPlanetOrb(ctx, w * 0.78, h * 0.22, 42, { planetColor: '#3f95d9', accentColor: '#56b562' }, t);
  } else if (world.id === 'europa') {
    drawPlanetOrb(ctx, w * 0.78, h * 0.24, 58, { planetColor: '#e09d67', accentColor: '#b85c3a' }, t);
  } else if (world.id === 'enceladus' || world.id === 'titan') {
    drawPlanetOrb(ctx, w * 0.76, h * 0.22, 40, { planetColor: '#ebd498', accentColor: '#c7a461', rings: true, ringColor: '#f5e4b8' }, t);
  } else if (world.id !== 'earth') {
    drawPlanetOrb(ctx, w * 0.80, h * 0.22, 26, { planetColor: world.rings ? '#b896ff' : '#ebd498', accentColor: '#ffffff', rings: !world.rings, ringColor: '#f5e4b8' }, t);
  }

  const isSkyPod = world.baseKind === 'skypod';

  // Horizon hills / swirling gas-giant cloud bands
  if (isSkyPod) {
    for (let i = 0; i < 4; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? world.groundColor : world.groundEdge;
      ctx.globalAlpha = 0.35 + i * 0.16;
      const cy = h * (0.64 + i * 0.10);
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 60) {
        ctx.lineTo(x, cy + Math.sin(x * 0.008 + t * (0.5 + i * 0.2) + i) * 14);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else {
    // Distant ridge
    ctx.fillStyle = world.accentColor;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.62);
    ctx.quadraticCurveTo(w * 0.22, h * 0.46, w * 0.46, h * 0.56);
    ctx.quadraticCurveTo(w * 0.74, h * 0.44, w, h * 0.60);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // Ground surface
    ctx.fillStyle = world.groundColor;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.63);
    ctx.quadraticCurveTo(w * 0.5, h * 0.59, w, h * 0.64);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = world.groundEdge;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.63);
    ctx.quadraticCurveTo(w * 0.5, h * 0.59, w, h * 0.64);
    ctx.stroke();

    // Cute craters
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (const [cx, cy, rx] of [[0.14, 0.84, 34], [0.58, 0.90, 26], [0.85, 0.87, 42]]) {
      ctx.beginPath();
      ctx.ellipse(w * cx, h * cy, rx, rx * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Mystery UFO Sighting on the distant ridge! (Click it to track signal!)
  if (state.alienUfoSpotted && !isSkyPod) {
    drawUfoSaucer(ctx, w * 0.20, h * 0.44, 0.72, t, true);
    drawClassicAlien(ctx, w * 0.20, h * 0.54, 0.48, t, { waving: true });
    ctx.fillStyle = '#d6ffe6';
    ctx.strokeStyle = '#2f2d38';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(w * 0.14, h * 0.34, 118, 22, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1f4d32';
    ctx.font = 'bold 11px "Comic Sans MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🛸 Alien Signal! Click', w * 0.14 + 59, h * 0.34 + 14.5);
  }

  // Glass connecting tunnels between adjacent occupied dome slots
  const base = ensureBaseForWorld(state, world.id);
  const scale = Math.min(1.05, Math.max(0.68, w / 920));
  for (let i = 0; i < 4; i += 1) {
    if (base.slots[i] && base.slots[i + 1]) {
      const a = BASE_SLOTS[i];
      const b = BASE_SLOTS[i + 1];
      ctx.strokeStyle = '#2f2d38';
      ctx.lineWidth = 14 * scale;
      ctx.beginPath();
      ctx.moveTo(a.x * w, a.y * h - 10 * scale);
      ctx.lineTo(b.x * w, b.y * h - 10 * scale);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(210, 245, 255, 0.75)';
      ctx.lineWidth = 9 * scale;
      ctx.stroke();
    }
  }

  // Base Dome Modules & Clickable Empty Slots (with glowing Door invite above the closest built room!)
  runtime.hitboxes = [];
  let nearestRoomSlot = -1;
  let nearestDist = 0.22;
  for (let i = 0; i < 5; i += 1) {
    if (!base.slots[i]) continue;
    const d = Math.abs(state.players.p1.x - BASE_SLOTS[i].x);
    if (d < nearestDist) {
      nearestDist = d;
      nearestRoomSlot = i;
    }
  }
  for (let i = 0; i < 5; i += 1) {
    const slot = BASE_SLOTS[i];
    const sx = slot.x * w;
    const sy = slot.y * h;
    const roomId = base.slots[i];
    if (roomId) {
      drawDomeModule(ctx, roomId, sx, sy, scale, t, {
        isSkyPod,
        lettuceReady: roomId === 'led-greenhouse' && base.lettuceProgress >= 1.0,
      });
      // Friendly floating Door pill so kids know every room, satellite & pod is enterable!
      if (i === nearestRoomSlot) {
        const rm = ROOM_MAP[roomId];
        const tagText = `🚪 Enter ${rm?.shortName || 'Room'}`;
        ctx.save();
        ctx.font = 'bold 11px "Comic Sans MS", sans-serif';
        ctx.textAlign = 'center';
        const tw = Math.max(76, Math.ceil(ctx.measureText(tagText).width) + 16);
        const by = sy - 76 * scale + Math.sin(t * 4) * 2.5;
        ctx.fillStyle = '#fff3b0';
        ctx.strokeStyle = '#2f2d38';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(sx - tw / 2, by - 11, tw, 21, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#2b235c';
        ctx.fillText(tagText, sx, by + 3.5);
        ctx.restore();
      }
      runtime.hitboxes.push({ kind: 'room', slotIndex: i, roomId, x: sx, y: sy - 26 * scale, r: 44 * scale });
    } else {
      // Friendly glowing build pad!
      ctx.save();
      ctx.translate(sx, sy);
      ctx.strokeStyle = runtime.placingRoomId ? '#ffe169' : 'rgba(255,255,255,0.65)';
      ctx.lineWidth = runtime.placingRoomId ? 3.5 : 2.2;
      ctx.setLineDash([6, 5]);
      ctx.fillStyle = runtime.placingRoomId ? 'rgba(255,225,105,0.25)' : 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 34 * scale, 11 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${Math.round(16 * scale)}px "Comic Sans MS", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('+', 0, -6 * scale);
      ctx.restore();
      runtime.hitboxes.push({ kind: 'slot', slotIndex: i, x: sx, y: sy - 10 * scale, r: 38 * scale });
    }
  }

  // Parked Rover / Sky-Pod Probe on right pad!
  const rx = BASE_SLOTS[5].x * w - 26;
  const ry = BASE_SLOTS[5].y * h;
  drawRover(ctx, rx, ry, scale * 0.92, -1, t, isSkyPod);
  runtime.hitboxes.push({ kind: 'rover', x: rx, y: ry - 10, r: 44 * scale });

  // UFO ridge hitbox
  if (state.alienUfoSpotted && !isSkyPod) {
    runtime.hitboxes.push({ kind: 'ufo', x: w * 0.20, y: h * 0.45, r: 58 });
  }

  // Playable Heroes walking in front of the base! (Tappable for goofy character sounds!)
  const p1x = state.players.p1.x * w;
  const p1y = Math.min(0.81, state.players.p1.y) * h;
  drawCharacter(
    ctx,
    state.players.p1.characterId,
    p1x,
    p1y,
    scale * 0.95,
    state.players.p1.facing,
    runtime.walkPhase.p1,
    { helmet: world.id !== 'earth', tag: state.mode === 2 ? 'P1' : null }
  );
  runtime.hitboxes.unshift({ kind: 'char', charId: state.players.p1.characterId, x: p1x, y: p1y - 26 * scale, r: 30 * scale });
  if (state.mode === 2) {
    const p2x = state.players.p2.x * w;
    const p2y = Math.min(0.81, state.players.p2.y) * h;
    drawCharacter(
      ctx,
      state.players.p2.characterId,
      p2x,
      p2y,
      scale * 0.95,
      state.players.p2.facing,
      runtime.walkPhase.p2,
      { helmet: world.id !== 'earth', tag: 'P2' }
    );
    runtime.hitboxes.unshift({ kind: 'char', charId: state.players.p2.characterId, x: p2x, y: p2y - 26 * scale, r: 30 * scale });
  }

  // Weather overlay on top!
  drawWeather(ctx, w, h, world.weather, t);

  // Floating "+1" / sparkle bursts
  drawParticles(ctx, runtime.particles);
}

function renderRoverRun(ctx, w, h, state, world, runtime, t) {
  const rv = runtime.rover;
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, world.skyTop);
  sky.addColorStop(1, world.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  drawStars(ctx, w, h, t, 0.78);

  const isSkyPod = world.baseKind === 'skypod';
  // Playfield floor
  ctx.fillStyle = isSkyPod ? world.skyBottom : world.groundColor;
  ctx.fillRect(0, h * 0.16, w, h * 0.84);
  if (!isSkyPod) {
    ctx.strokeStyle = world.groundEdge;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.16);
    ctx.lineTo(w, h * 0.16);
    ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let i = 0; i < 8; i += 1) {
      ctx.beginPath();
      ctx.ellipse(w * ((i * 0.17 + 0.08) % 0.95), h * (0.30 + (i % 3) * 0.22), 26 + (i % 3) * 8, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Cloud streaks
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = 0; i < 6; i += 1) {
      const cx = ((i * 190 - t * 40) % (w + 180) + (w + 180)) % (w + 180) - 90;
      ctx.beginPath();
      ctx.roundRect(cx, h * (0.24 + i * 0.11), 130, 22, 12);
      ctx.fill();
    }
  }

  // Pickups
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const item of rv.items) {
    const bob = Math.sin(t * 4 + item.x * 10) * 4;
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.arc(item.x * w, item.y * h + bob, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillText(item.icon, item.x * w, item.y * h + bob);
  }

  // Gentle tumbling mini-meteors (bump = tiny -6 battery bounce, super forgiving!)
  for (const m of rv.hazards) {
    ctx.fillStyle = '#5a4d5c';
    ctx.strokeStyle = '#2f2d38';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff9642';
    ctx.beginPath();
    ctx.arc(m.x * w - 4, m.y * h - 4, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Alien Ship Encounter on the right side!
  if (rv.hasAlien) {
    const ax = rv.alienX * w;
    const ay = rv.alienY * h;
    drawUfoSaucer(ctx, ax, ay - 56, 0.85, t, true);
    drawClassicAlien(ctx, ax, ay + 12, 0.86, t, { waving: true });
    ctx.fillStyle = '#d6ffe6';
    ctx.strokeStyle = '#2f2d38';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(ax - 74, ay + 20, 148, 22, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1d4f32';
    ctx.font = 'bold 11px "Comic Sans MS", sans-serif';
    ctx.fillText(state.resources.lettuce > 0 ? 'Drive close! Share 🥬!' : 'Drive close to say hi!', ax, ay + 31);
  }

  // Rover / Sky-Pod Probe
  drawRover(ctx, rv.x * w, rv.y * h, 1.0, rv.facing, t, isSkyPod);

  // Return air/battery meter bar (center top-ish)
  const pct = Math.max(0, Math.min(1, rv.energy / rv.maxEnergy));
  ctx.fillStyle = 'rgba(255,253,248,0.92)';
  ctx.strokeStyle = '#2f2d38';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(w / 2 - 125, h * 0.16 + 10, 250, 24, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = pct > 0.35 ? '#4da356' : '#eb8b3e';
  ctx.beginPath();
  ctx.roundRect(w / 2 - 121, h * 0.16 + 14, Math.max(4, 242 * pct), 16, 8);
  ctx.fill();
  ctx.fillStyle = '#2f2d38';
  ctx.font = 'bold 12px "Comic Sans MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`🔋 Rover Air/Battery: ${Math.round(pct * 100)}% · Haul: ${rv.collected}`, w / 2, h * 0.16 + 22);

  drawWeather(ctx, w, h, world.weather, t);
  drawParticles(ctx, runtime.particles);
}

function renderAlienBase(ctx, w, h, state, runtime, t) {
  // TRAPPIST-1e glowing red-star sky + giant twin sister planets!
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  sky.addColorStop(0, '#1a0a2e');
  sky.addColorStop(0.6, '#5c1f42');
  sky.addColorStop(1, '#c44b57');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  drawStars(ctx, w, h, t, 0.9);

  // Glowing TRAPPIST-1 red dwarf star & twin sister planets huge in the sky!
  drawPlanetOrb(ctx, w * 0.22, h * 0.24, 46, { planetColor: '#ff5d47', accentColor: '#ffd166' }, t);
  drawPlanetOrb(ctx, w * 0.68, h * 0.20, 32, { planetColor: '#5ec9ff', accentColor: '#b5fff2' }, t);
  drawPlanetOrb(ctx, w * 0.84, h * 0.30, 24, { planetColor: '#ff96d5', accentColor: '#ffe07a', rings: true, ringColor: '#ffe8b8' }, t);

  // Giant Alien Base Glass Dome Roof framing the marketplace!
  ctx.strokeStyle = 'rgba(130, 245, 224, 0.5)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.92, Math.min(w * 0.56, h * 0.78), Math.PI, Math.PI * 2);
  ctx.stroke();

  // Floor
  ctx.fillStyle = '#2d6870';
  ctx.fillRect(0, h * 0.62, w, h * 0.38);
  ctx.fillStyle = '#53b8ad';
  ctx.fillRect(0, h * 0.62, w, 6);

  // Glowing Europa Under-Ice Portal on far right!
  const px = w * 0.93;
  const py = h * 0.54;
  ctx.fillStyle = 'rgba(100, 225, 255, 0.35)';
  ctx.strokeStyle = '#9be8ff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(px, py, 24, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#dff7ff';
  ctx.font = 'bold 11px "Comic Sans MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Europa', px, py - 60);
  ctx.fillText('Portal', px, py - 47);

  runtime.hitboxes = [{ kind: 'europa-portal', x: px, y: py, r: 42 }];

  // 4 Interactive Wacky Alien Marketplace Stalls!
  for (const stall of ALIEN_STALLS) {
    const sx = stall.x * w;
    const sy = h * 0.63;
    // Shopkeeper alien: Ira's exact green head, black eyes, WHITE suit, NO helmet bowl, NO backpack!
    drawClassicAlien(ctx, sx, sy - 6, 0.80, t + sx * 0.01, { waving: true });

    // Stall awning & counter (dynamically sized so labels NEVER clip!)
    ctx.font = 'bold 11px "Comic Sans MS", sans-serif';
    ctx.textAlign = 'center';
    const awW = Math.max(134, Math.ceil(ctx.measureText(stall.label).width) + 26);
    ctx.fillStyle = stall.color;
    ctx.strokeStyle = '#2f2d38';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(sx - awW / 2, sy - 86, awW, 25, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.roundRect(sx - 58, sy - 8, 116, 30, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2f2d38';
    ctx.fillText(stall.label, sx, sy - 69.5);
    ctx.fillText('Tap to Visit!', sx, sy + 11);

    runtime.hitboxes.push({ kind: 'stall', stallId: stall.id, x: sx, y: sy - 20, r: Math.max(66, awW / 2) });
  }

  // Heroes walking around the marketplace! (Tappable for goofy character sounds!)
  const ap1x = state.players.p1.x * w;
  const ap1y = Math.min(0.81, state.players.p1.y) * h;
  drawCharacter(
    ctx,
    state.players.p1.characterId,
    ap1x,
    ap1y,
    0.92,
    state.players.p1.facing,
    runtime.walkPhase.p1,
    { helmet: false, tag: state.mode === 2 ? 'P1' : null }
  );
  runtime.hitboxes.unshift({ kind: 'char', charId: state.players.p1.characterId, x: ap1x, y: ap1y - 26, r: 30 });
  if (state.mode === 2) {
    const ap2x = state.players.p2.x * w;
    const ap2y = Math.min(0.81, state.players.p2.y) * h;
    drawCharacter(
      ctx,
      state.players.p2.characterId,
      ap2x,
      ap2y,
      0.92,
      state.players.p2.facing,
      runtime.walkPhase.p2,
      { helmet: false, tag: 'P2' }
    );
    runtime.hitboxes.unshift({ kind: 'char', charId: state.players.p2.characterId, x: ap2x, y: ap2y - 26, r: 30 });
  }

  drawWeather(ctx, w, h, 'aurora', t);
  drawParticles(ctx, runtime.particles);
}

function renderObservatory(ctx, w, h, world, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, world.skyTop || '#060517');
  sky.addColorStop(1, world.skyBottom || '#1c1842');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  drawStars(ctx, w, h, t, 1);

  const cx = w * 0.5;
  const cy = h * 0.48;
  const k = world.observatoryKind;

  if (k === 'black-hole') {
    // Live gravitational lensing arcs bending starlight!
    for (let i = 0; i < 6; i += 1) {
      ctx.strokeStyle = `rgba(255, 190, 100, ${0.18 + i * 0.08})`;
      ctx.lineWidth = 4 + (5 - i) * 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 130 + i * 16, 42 + i * 4, -0.18, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 224, 150, 0.72)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, 74, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.fillStyle = '#04040a';
    ctx.beginPath();
    ctx.arc(cx, cy, 64, 0, Math.PI * 2);
    ctx.fill();
  } else if (k === 'merger') {
    // Two spiraling black holes sending gravitational wave ripples!
    for (let r = 0; r < 6; r += 1) {
      const rad = ((t * 95 + r * 55) % 340) + 30;
      ctx.strokeStyle = `rgba(165, 128, 255, ${Math.max(0, 1 - rad / 360) * 0.75})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rad, rad * 0.72, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    const sep = 42 + Math.sin(t * 2) * 14;
    for (const dir of [-1, 1]) {
      const bx = cx + Math.cos(t * 3.2) * sep * dir;
      const by = cy + Math.sin(t * 3.2) * sep * 0.6 * dir;
      ctx.strokeStyle = '#ff96d5';
      ctx.lineWidth = 5;
      ctx.fillStyle = '#060512';
      ctx.beginPath();
      ctx.arc(bx, by, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (k === 'wormhole') {
    const cols = ['#ff70d6', '#7be8ff', '#a8ff78', '#ffd966', '#b07cff'];
    for (let i = 10; i >= 1; i -= 1) {
      const rad = i * 24 + ((t * 50) % 24);
      ctx.strokeStyle = cols[i % cols.length];
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#dff7ff';
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();
  } else if (k === 'betelgeuse' || k === 'sun' || k === 'star' || k === 'polaris') {
    const r = k === 'betelgeuse' ? 128 : 88;
    const pulse = Math.sin(t * 2.5) * 6;
    const grad = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r + 48 + pulse);
    grad.addColorStop(0, '#fff7cc');
    grad.addColorStop(0.5, world.planetColor);
    grad.addColorStop(0.8, world.accentColor);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 48 + pulse, 0, Math.PI * 2);
    ctx.fill();
    if (k === 'betelgeuse') {
      // Tiny Earth dot for mind-blowing scale contrast!
      ctx.fillStyle = '#4a90d9';
      ctx.beginPath();
      ctx.arc(cx + r + 76, cy + 28, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px "Comic Sans MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('← Earth (way smaller!)', cx + r + 115, cy + 50);
    }
    if (k === 'polaris') {
      ctx.strokeStyle = 'rgba(255,245,184,0.85)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 130); ctx.lineTo(cx, cy + 130);
      ctx.moveTo(cx - 130, cy); ctx.lineTo(cx + 130, cy);
      ctx.stroke();
    }
  } else if (k === 'pulsar') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 2.6);
    for (const dir of [-1, 1]) {
      const grad = ctx.createLinearGradient(0, 0, dir * 280, 0);
      grad.addColorStop(0, 'rgba(110, 245, 255, 0.92)');
      grad.addColorStop(1, 'rgba(110, 245, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, -6); ctx.lineTo(dir * 280, -34); ctx.lineTo(dir * 280, 34); ctx.lineTo(0, 6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#e6fbff';
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (k === 'galaxy') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.14);
    for (let arm = 0; arm < 4; arm += 1) {
      for (let i = 0; i < 42; i += 1) {
        const ang = arm * (Math.PI / 2) + i * 0.14;
        const dist = 14 + i * 4.2;
        ctx.fillStyle = i % 3 === 0 ? '#ffd8f0' : i % 2 === 0 ? '#a8d5ff' : '#d2a6ff';
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * dist, Math.sin(ang) * dist * 0.62, 2 + (i % 4), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff9d6';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (k === 'nebula-orion' || k === 'pillars') {
    const blobs = k === 'pillars'
      ? [[cx - 90, cy + 40, 68, '#d99655'], [cx, cy, 88, '#55bab5'], [cx + 95, cy + 30, 62, '#9e70d9']]
      : [[cx - 70, cy - 10, 95, '#ff70c8'], [cx + 60, cy + 10, 105, '#5ec9ff'], [cx, cy - 20, 80, '#c07dff']];
    for (const [bx, by, br, col] of blobs) {
      const grad = ctx.createRadialGradient(bx, by, 10, bx, by, br + Math.sin(t + bx) * 8);
      grad.addColorStop(0, col);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bx, by, br + 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (k === 'comet') {
    const tx = (w * 0.15) + ((t * 110) % (w * 0.75));
    const ty = h * 0.44 + Math.sin(t * 1.4) * 32;
    const grad = ctx.createLinearGradient(tx, ty, tx - 240, ty + 48);
    grad.addColorStop(0, 'rgba(180, 248, 255, 0.92)');
    grad.addColorStop(1, 'rgba(180, 248, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(tx, ty - 14); ctx.lineTo(tx - 240, ty + 20); ctx.lineTo(tx - 230, ty + 70); ctx.lineTo(tx, ty + 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#eafbff';
    ctx.strokeStyle = '#2f2d38';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(tx, ty, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (k === 'eclipse') {
    drawWeather(ctx, w, h, 'aurora', t);
    const grad = ctx.createRadialGradient(cx, cy, 62, cx, cy, 138);
    grad.addColorStop(0, 'rgba(255, 245, 196, 0.95)');
    grad.addColorStop(1, 'rgba(255, 245, 196, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 138, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#08091a';
    ctx.beginPath();
    ctx.arc(cx, cy, 66, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff9d6';
    ctx.beginPath();
    ctx.arc(cx - 48, cy - 42, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Science Fact Card overlay near bottom
  ctx.fillStyle = 'rgba(255, 253, 248, 0.94)';
  ctx.strokeStyle = '#2f2d38';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(w * 0.12, h - 134, w * 0.76, 62, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2b235c';
  ctx.font = 'bold 14px "Comic Sans MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${world.icon} ${world.name}`, cx, h - 112);
  ctx.fillStyle = '#34323b';
  ctx.font = 'bold 12px "Comic Sans MS", sans-serif';
  const shortFact = world.fact.length > 110 ? `${world.fact.slice(0, 108)}…` : world.fact;
  ctx.fillText(shortFact, cx, h - 90);
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.font = p.font || 'bold 18px "Comic Sans MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = p.color || '#ffe169';
    ctx.fillText(p.text, p.x, p.y);
    ctx.restore();
  }
}
