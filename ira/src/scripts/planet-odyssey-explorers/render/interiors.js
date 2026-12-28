import { ensureBaseForWorld } from '../state/store.js';
import { ROOM_INTERIORS, ROOM_MAP } from '../data/rooms.js';
import { drawCharacter, drawPlanetOrb } from './sprites.js';

const INK = '#2f2d38';

function drawPillTag(ctx, text, x, y, bg = '#fffdf8', fg = INK) {
  ctx.save();
  ctx.font = 'bold 11px "Comic Sans MS", sans-serif';
  ctx.textAlign = 'center';
  const pw = Math.max(64, Math.ceil(ctx.measureText(text).width) + 18);
  ctx.fillStyle = bg;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - pw / 2, y - 11, pw, 22, 11);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.fillText(text, x, y + 4);
  ctx.restore();
}

function drawDoorArch(ctx, x, floorY, label, subColor, icon, t) {
  const glow = 0.25 + 0.12 * Math.sin(t * 3.5);
  ctx.save();
  // Door frame
  ctx.fillStyle = '#dde6f2';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x - 36, floorY - 112, 72, 114, [36, 36, 4, 4]);
  ctx.fill();
  ctx.stroke();

  // Inner door glass/panel
  ctx.fillStyle = subColor;
  ctx.beginPath();
  ctx.roundRect(x - 28, floorY - 103, 56, 105, [28, 28, 2, 2]);
  ctx.fill();
  ctx.stroke();

  // Soft invite pulse
  ctx.fillStyle = `rgba(255,255,255,${glow})`;
  ctx.beginPath();
  ctx.roundRect(x - 22, floorY - 94, 44, 40, [20, 20, 8, 8]);
  ctx.fill();

  // Handle + icon
  ctx.fillStyle = '#ffe169';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(x + 17, floorY - 52, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(icon, x, floorY - 68);

  drawPillTag(ctx, label, x, floorY - 126, '#fff3b0', INK);
  ctx.restore();
}

/** Draw the cozy walk-around interior of any built dome, satellite, or pod! */
export function renderRoomInterior(ctx, w, h, state, world, runtime, t, drawStars, drawParticles) {
  const base = ensureBaseForWorld(state, world.id);
  const roomId = state.currentRoomId && ROOM_INTERIORS[state.currentRoomId]
    ? state.currentRoomId
    : (base.slots[state.currentRoomSlot] || 'hub-dome');
  const spec = ROOM_INTERIORS[roomId] || ROOM_INTERIORS['hub-dome'];
  const floorY = h * 0.67;
  const rs = runtime.roomState;

  // Background wall gradient
  const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
  wallGrad.addColorStop(0, spec.wallTop);
  wallGrad.addColorStop(1, spec.wallBottom);
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, w, h);

  // Giant curved panoramic window looking out at the current planet's real sky!
  ctx.save();
  const winX = w * 0.5;
  const winY = h * 0.44;
  const winRX = w * 0.36;
  const winRY = h * 0.25;
  ctx.beginPath();
  ctx.ellipse(winX, winY, winRX, winRY, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(winX + winRX, floorY - 40);
  ctx.lineTo(winX - winRX, floorY - 40);
  ctx.closePath();
  ctx.clip();

  const sky = ctx.createLinearGradient(0, winY - winRY, 0, floorY - 40);
  sky.addColorStop(0, world.skyTop);
  sky.addColorStop(1, world.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, floorY);
  drawStars(ctx, w, h * 0.72, t, 0.92);

  // View out the window: orbiting sun & dish on Solar Satellite, else planet orb!
  if (roomId === 'solar-panel') {
    drawPlanetOrb(ctx, w * 0.68, h * 0.31, 36, { planetColor: '#ffd452', accentColor: '#fff5b5' }, t);
    // Floating rotating satellite dish visible right outside the window!
    ctx.save();
    ctx.translate(w * 0.36, h * 0.34);
    ctx.rotate(rs.dishAngle || -0.35);
    ctx.strokeStyle = '#9ce7ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(36, -24);
    ctx.stroke();
    ctx.fillStyle = '#e8f4ff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 26, Math.PI * 0.3, Math.PI * 1.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (performance.now() < rs.powerPulseUntil) {
      ctx.strokeStyle = 'rgba(255, 240, 120, 0.9)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(46, -32, 16 + ((t * 40) % 24), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    drawPlanetOrb(
      ctx,
      w * 0.66,
      h * 0.32,
      30,
      {
        planetColor: world.id === 'mars' ? '#ebd498' : (world.planetColor || '#5ec9ff'),
        accentColor: world.accentColor || '#ffffff',
        rings: world.id !== 'saturn',
        ringColor: '#f5e4b8',
      },
      t
    );
  }
  ctx.restore();

  // Panoramic window glass frame & dome ribs
  ctx.strokeStyle = '#c8d6eb';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(winX, winY, winRX, winRY, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(winX + winRX, floorY - 40);
  ctx.lineTo(winX - winRX, floorY - 40);
  ctx.closePath();
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Cozy dome ceiling arch tint & window ribs
  ctx.fillStyle = spec.domeTint;
  ctx.fillRect(0, 0, w, floorY);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(winX, winY - winRY);
  ctx.lineTo(winX, floorY - 40);
  ctx.stroke();

  // Interior floor deck
  ctx.fillStyle = spec.floorColor;
  ctx.fillRect(0, floorY, w, h - floorY);
  ctx.fillStyle = spec.floorEdge;
  ctx.fillRect(0, floorY, w, 8);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(w, floorY);
  ctx.stroke();

  // Cozy round rug in the middle of the room
  ctx.fillStyle = roomId === 'pet-bay' ? 'rgba(92, 198, 255, 0.35)' : roomId === 'led-greenhouse' ? 'rgba(255, 130, 218, 0.25)' : 'rgba(255, 224, 130, 0.32)';
  ctx.strokeStyle = 'rgba(47, 45, 56, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, floorY + h * 0.11, w * 0.24, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Room title banner tucked neatly below the top HUD
  drawPillTag(ctx, `${ROOM_MAP[roomId]?.icon || '🏠'} ${spec.title} — ${spec.subtitle}`, w * 0.5, h * 0.19, 'rgba(255,253,248,0.92)', '#2b235c');

  // Reset hitboxes
  runtime.hitboxes = [];

  // LEFT EXIT DOOR (always goes back outside!)
  const exitX = w * 0.095;
  drawDoorArch(ctx, exitX, floorY, '🚪 Exit', '#7be3f6', '🌍', t);
  runtime.hitboxes.push({ kind: 'room-exit', x: exitX, y: floorY - 56, r: 58 });

  // RIGHT NEXT-ROOM DOOR (connects built domes like real glass tunnels!)
  const builtSlots = base.slots.map((rid, idx) => (idx < 5 && rid ? idx : -1)).filter((i) => i >= 0);
  if (builtSlots.length > 1) {
    const curPos = builtSlots.indexOf(state.currentRoomSlot);
    const nextSlot = builtSlots[(curPos + 1) % builtSlots.length];
    const nextRoom = ROOM_MAP[base.slots[nextSlot]];
    const nextX = w * 0.905;
    drawDoorArch(ctx, nextX, floorY, `Next: ${nextRoom.shortName}`, '#ffe28a', nextRoom.icon, t);
    runtime.hitboxes.push({ kind: 'room-next', nextSlot, x: nextX, y: floorY - 56, r: 58 });
  }

  // Room-specific cozy furniture & interactive props!
  drawRoomFurniture(ctx, roomId, w, floorY, base, rs, t);

  // Add hitboxes + pill tags for every prop (positioned cleanly above tall furniture & moving ball!)
  for (const prop of spec.props) {
    const isBall = prop.id === 'ball';
    const px = isBall ? rs.ball.x * w : prop.x * w;
    const py = isBall ? rs.ball.y * h : prop.y * h;
    if (!(prop.id === 'map' && rs.lookingAtMap)) {
      const nearP1 = Math.hypot(state.players.p1.x - (isBall ? rs.ball.x : prop.x), state.players.p1.y - (isBall ? rs.ball.y : prop.y)) < 0.14;
      const tagBg = nearP1
        ? '#ffe885'
        : prop.id === 'sun-boost'
          ? '#fff1b3'
          : 'rgba(255,253,248,0.92)';
      const tagOffset = prop.id === 'robo-dock' ? 78
        : prop.id === 'sun-boost' ? 78
        : prop.id === 'telescope' || prop.id === 'map' || prop.id === 'chimes' || prop.id === 'valve' ? 74
        : prop.kind === 'sit' ? 96
        : prop.id === 'bunk' ? 80
        : prop.id === 'snack' ? 58
        : isBall ? 30
        : 52;
      drawPillTag(ctx, `${prop.btn}`, px, py - tagOffset, tagBg, INK);
    }
    runtime.hitboxes.push({ kind: 'room-prop', propId: prop.id, x: px, y: py - 14, r: prop.r });
  }

  // Bouncy space ball physics render inside Stella & Robo's Pod!
  if (roomId === 'pet-bay') {
    const bx = rs.ball.x * w;
    const by = rs.ball.y * h;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(bx, floorY + h * 0.11, 14, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a8ff3e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(bx, by, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bx - 4, by - 4, 9, 0.3, Math.PI * 0.9);
    ctx.stroke();
    ctx.restore();
  }

  // Characters walking / sitting / napping inside (NO helmets needed!)
  const p1Sit = rs.sitting.p1;
  const p2Sit = rs.sitting.p2;
  const anyoneSleepingInBunk = roomId === 'hub-dome' && Boolean(p1Sit?.sleeping || p2Sit?.sleeping);
  const bx = w * 0.78;

  const drawInteriorPlayer = (pid, sit) => {
    const p = state.players[pid];
    if (sit?.sleeping && roomId === 'hub-dome') {
      // Lay player flat horizontally on the Space Bunk pillow!
      drawCharacter(ctx, p.characterId, bx + 20, floorY - 3, 1.08, 1, 0, {
        helmet: false,
        sitting: false,
        sleeping: true,
        tag: null,
      });
      runtime.hitboxes.unshift({ kind: 'char', charId: p.characterId, x: bx - 10, y: floorY - 6, r: 44 });
      return;
    }
    const px = (sit ? sit.x : p.x) * w;
    const py = (sit ? sit.y : Math.max(0.68, Math.min(0.83, p.y))) * h;
    const isLookingAtMap = roomId === 'hub-dome' && rs.lookingAtMap === pid;
    drawCharacter(ctx, p.characterId, px, py, 1.26, p.facing, runtime.walkPhase[pid], {
      helmet: false,
      sitting: Boolean(sit),
      sleeping: false,
      facingBack: isLookingAtMap,
      tag: state.mode === 2 ? pid.toUpperCase() : null,
    });
    runtime.hitboxes.unshift({ kind: 'char', charId: p.characterId, x: px, y: py - 32, r: 36 });
  };

  drawInteriorPlayer('p1', p1Sit);
  if (state.mode === 2) drawInteriorPlayer('p2', p2Sit);

  // Pull the cozy blue blanket right OVER any player napping in the Space Bunk!
  if (anyoneSleepingInBunk) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.fillStyle = '#6f87d9';
    ctx.beginPath();
    ctx.roundRect(bx - 12, floorY - 22, 58, 34, 10);
    ctx.fill();
    ctx.stroke();
    // Cozy folded cream trim at the top of the blanket
    ctx.fillStyle = '#eef2ff';
    ctx.beginPath();
    ctx.roundRect(bx - 12, floorY - 22, 12, 34, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Fun temporary indoor room effects!
  const nowMs = performance.now();
  if (roomId === 'led-greenhouse' && nowMs < rs.mistUntil) {
    for (let i = 0; i < 24; i += 1) {
      const mx = w * (0.2 + ((i * 0.037 + t * 0.05) % 0.6));
      const my = floorY - 120 + ((i * 29 + t * 90) % 160);
      ctx.fillStyle = 'rgba(155, 240, 255, 0.72)';
      ctx.beginPath();
      ctx.arc(mx, my, 3.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (roomId === 'ice-melter' && nowMs < rs.bubblesUntil) {
    for (let i = 0; i < 20; i += 1) {
      const bx = w * (0.24 + ((i * 0.053) % 0.52)) + Math.sin(t * 2 + i) * 16;
      const by = floorY + 60 - ((t * 95 + i * 38) % 240);
      ctx.strokeStyle = 'rgba(220, 248, 255, 0.9)';
      ctx.fillStyle = 'rgba(130, 224, 255, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx, by, 7 + (i % 4) * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  if (roomId === 'battery-tower' && nowMs < rs.discoUntil) {
    const cols = ['rgba(255,105,190,0.2)', 'rgba(110,235,255,0.2)', 'rgba(255,230,90,0.22)', 'rgba(135,255,145,0.2)'];
    for (let b = 0; b < 4; b += 1) {
      ctx.fillStyle = cols[(b + Math.floor(t * 6)) % cols.length];
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 0);
      ctx.lineTo(w * (b * 0.28 - 0.05), floorY + 120);
      ctx.lineTo(w * (b * 0.28 + 0.24), floorY + 120);
      ctx.closePath();
      ctx.fill();
    }
  }
  if (roomId === 'telescope-deck' && nowMs < rs.radarUntil) {
    const rad = ((t * 140) % 160) + 18;
    ctx.strokeStyle = `rgba(110, 255, 190, ${Math.max(0, 1 - rad / 180)})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(w * 0.76, floorY - 32, rad, 0, Math.PI * 2);
    ctx.stroke();
  }

  drawParticles(ctx, runtime.particles);
}

function drawRoomFurniture(ctx, roomId, w, floorY, base, rs, t) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;

  if (roomId === 'hub-dome') {
    // Cozy pink sofa!
    const sx = w * 0.28;
    ctx.fillStyle = '#df6aa8';
    ctx.beginPath();
    ctx.roundRect(sx - 46, floorY - 24, 92, 34, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f28bc0';
    ctx.beginPath();
    ctx.roundRect(sx - 40, floorY + 2, 80, 18, 8);
    ctx.fill();
    ctx.stroke();
    // Little yellow cushion
    ctx.fillStyle = '#ffe169';
    ctx.beginPath();
    ctx.roundRect(sx - 30, floorY - 12, 20, 18, 6);
    ctx.fill();
    ctx.stroke();

    // Hot cocoa table
    const cx = w * 0.45;
    ctx.fillStyle = '#a47148';
    ctx.beginPath();
    ctx.roundRect(cx - 26, floorY - 6, 52, 12, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(cx - 20, floorY + 6, 7, 22);
    ctx.strokeRect(cx - 20, floorY + 6, 7, 22);
    ctx.fillRect(cx + 13, floorY + 6, 7, 22);
    ctx.strokeRect(cx + 13, floorY + 6, 7, 22);
    // Steaming mug
    ctx.fillStyle = '#ff7b89';
    ctx.fillRect(cx - 8, floorY - 22, 16, 16);
    ctx.strokeRect(cx - 8, floorY - 22, 16, 16);

    // Glowing Galaxy Map Console (projects holographic planets when you walk up to look!)
    const mx = w * 0.61;
    const mapActive = Boolean(rs.lookingAtMap);
    if (mapActive) {
      const holo = ctx.createRadialGradient(mx, floorY - 40, 8, mx, floorY - 40, 72);
      holo.addColorStop(0, 'rgba(130, 235, 255, 0.55)');
      holo.addColorStop(1, 'rgba(130, 235, 255, 0)');
      ctx.fillStyle = holo;
      ctx.beginPath();
      ctx.arc(mx, floorY - 40, 72, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = mapActive ? '#4fa2ff' : '#3b82d6';
    ctx.beginPath();
    ctx.roundRect(mx - 36, floorY - 58, 72, 42, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe57a';
    ctx.beginPath();
    ctx.arc(mx - 12, floorY - 38, mapActive ? 7.5 : 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8ef5ff';
    ctx.beginPath();
    ctx.arc(mx + 14, floorY - 33, mapActive ? 6.5 : 5, 0, Math.PI * 2);
    ctx.fill();
    if (mapActive) {
      drawPlanetOrb(ctx, mx - 24, floorY - 82 + Math.sin(t * 4) * 3, 9, { planetColor: '#ff78c8', accentColor: '#fff' }, t);
      drawPlanetOrb(ctx, mx + 4, floorY - 94 + Math.cos(t * 3.6) * 3, 12, { planetColor: '#f5d47a', accentColor: '#fff', rings: true, ringColor: '#fff1b3' }, t);
      drawPlanetOrb(ctx, mx + 28, floorY - 78 + Math.sin(t * 4.5 + 1) * 3, 8, { planetColor: '#66d9ff', accentColor: '#fff' }, t);
    }

    // Space Bunk Bed
    const bx = w * 0.78;
    ctx.fillStyle = '#eef2f7';
    ctx.beginPath();
    ctx.roundRect(bx - 48, floorY - 12, 96, 30, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6f87d9';
    ctx.beginPath();
    ctx.roundRect(bx - 22, floorY - 10, 66, 20, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff5c2';
    ctx.beginPath();
    ctx.roundRect(bx - 42, floorY - 18, 24, 14, 7);
    ctx.fill();
    ctx.stroke();
  } else if (roomId === 'pet-bay') {
    // Stella's giant plush blue dog bed!
    const dx = w * 0.28;
    ctx.fillStyle = '#4a90d9';
    ctx.beginPath();
    ctx.ellipse(dx, floorY + 26, 52, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9dd0ff';
    ctx.beginPath();
    ctx.ellipse(dx, floorY + 23, 38, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🐾', dx, floorY - 4);

    // Zero-sugar treat bowl
    const fx = w * 0.61;
    ctx.fillStyle = '#ff7fa6';
    ctx.beginPath();
    ctx.roundRect(fx - 26, floorY + 12, 52, 18, 8);
    ctx.fill();
    ctx.stroke();
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('🦴🔩', fx, floorY + 9);

    // Robo's orange recharge station + "NO SUGAR!" sign!
    const rx = w * 0.77;
    ctx.fillStyle = '#eb8b3e';
    ctx.beginPath();
    ctx.roundRect(rx - 38, floorY - 64, 76, 86, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1f2b3a';
    ctx.beginPath();
    ctx.roundRect(rx - 28, floorY - 50, 56, 30, 6);
    ctx.fill();
    ctx.stroke();
    const glow = 0.65 + 0.35 * Math.sin(t * 4);
    ctx.fillStyle = `rgba(92, 225, 230, ${glow})`;
    ctx.fillRect(rx - 20, floorY - 40, 40, 10);
    // Friendly No Sugar badge!
    ctx.fillStyle = '#fff5f5';
    ctx.font = 'bold 9.5px "Comic Sans MS", sans-serif';
    ctx.textAlign = 'center';
    const nsW = Math.max(84, Math.ceil(ctx.measureText('🚫 NO SUGAR').width) + 14);
    ctx.beginPath();
    ctx.roundRect(rx - nsW / 2, floorY - 114, nsW, 22, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c92a2a';
    ctx.fillText('🚫 NO SUGAR', rx, floorY - 100);
  } else if (roomId === 'solar-panel') {
    // Cozy swivel control chair
    const cx = w * 0.30;
    ctx.fillStyle = '#4a90d9';
    ctx.beginPath();
    ctx.roundRect(cx - 24, floorY - 26, 48, 42, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8b9cb5';
    ctx.fillRect(cx - 6, floorY + 14, 12, 18);
    ctx.strokeRect(cx - 6, floorY + 14, 12, 18);

    // Satellite aiming console + lever
    const lx = w * 0.54;
    ctx.fillStyle = '#e8eef5';
    ctx.beginPath();
    ctx.roundRect(lx - 42, floorY - 30, 84, 48, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2d6ac4';
    ctx.fillRect(lx - 30, floorY - 20, 60, 22);
    ctx.strokeRect(lx - 30, floorY - 20, 60, 22);
    // Big red lever
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx + 18, floorY - 2);
    ctx.lineTo(lx + 18 + Math.sin(rs.dishAngle) * 18, floorY - 38);
    ctx.stroke();
    ctx.fillStyle = '#ff5964';
    ctx.beginPath();
    ctx.arc(lx + 18 + Math.sin(rs.dishAngle) * 18, floorY - 38, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Solar Power Meter tower
    const px = w * 0.76;
    ctx.fillStyle = '#f2f6fb';
    ctx.beginPath();
    ctx.roundRect(px - 28, floorY - 62, 56, 80, 10);
    ctx.fill();
    ctx.stroke();
    const boost = performance.now() < rs.powerPulseUntil;
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = boost ? '#fff066' : '#f5b82e';
      ctx.fillRect(px - 19, floorY - 12 - i * 18, 38, 12);
      ctx.strokeRect(px - 19, floorY - 12 - i * 18, 38, 12);
    }
  } else if (roomId === 'led-greenhouse') {
    // Glowing overhead pink LED light bars!
    for (const bx of [w * 0.32, w * 0.52, w * 0.72]) {
      ctx.fillStyle = '#ff57cb';
      ctx.beginPath();
      ctx.roundRect(bx - 52, floorY - 152, 104, 12, 6);
      ctx.fill();
      ctx.stroke();
      const beam = ctx.createLinearGradient(0, floorY - 140, 0, floorY);
      beam.addColorStop(0, 'rgba(255, 87, 203, 0.25)');
      beam.addColorStop(1, 'rgba(255, 87, 203, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(bx - 58, floorY - 140, 116, 140);
    }

    // Wooden garden bench
    const gx = w * 0.27;
    ctx.fillStyle = '#c48f5a';
    ctx.beginPath();
    ctx.roundRect(gx - 38, floorY - 4, 76, 16, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(gx - 28, floorY + 12, 8, 18);
    ctx.strokeRect(gx - 28, floorY + 12, 8, 18);
    ctx.fillRect(gx + 20, floorY + 12, 8, 18);
    ctx.strokeRect(gx + 20, floorY + 12, 8, 18);

    // Space Lettuce planter bed!
    const px = w * 0.52;
    ctx.fillStyle = '#8d5b36';
    ctx.beginPath();
    ctx.roundRect(px - 68, floorY - 8, 136, 36, 10);
    ctx.fill();
    ctx.stroke();
    const scale = 0.65 + base.lettuceProgress * 0.55;
    for (const lx of [px - 38, px, px + 38]) {
      ctx.fillStyle = '#52c459';
      ctx.beginPath();
      ctx.arc(lx, floorY - 14, 16 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#9ef797';
      ctx.beginPath();
      ctx.arc(lx - 4, floorY - 19, 7 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    if (base.lettuceProgress >= 1) {
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✨READY!✨', px, floorY - 38 + Math.sin(t * 5) * 3);
    }

    // Mist sprayer tank
    const mx = w * 0.76;
    ctx.fillStyle = '#6ec8ff';
    ctx.beginPath();
    ctx.roundRect(mx - 22, floorY - 40, 44, 58, 12);
    ctx.fill();
    ctx.stroke();
  } else if (roomId === 'telescope-deck') {
    // Science desk & stool
    const sx = w * 0.28;
    ctx.fillStyle = '#6c7a9c';
    ctx.beginPath();
    ctx.roundRect(sx - 40, floorY - 10, 80, 20, 6);
    ctx.fill();
    ctx.stroke();
    drawPlanetOrb(ctx, sx, floorY - 34, 13, { planetColor: '#78d5ff', accentColor: '#fff', rings: true, ringColor: '#ffe082' }, t);

    // Giant brass-and-white Telescope!
    const tx = w * 0.52;
    ctx.save();
    ctx.translate(tx, floorY - 22);
    ctx.rotate(-0.55);
    ctx.fillStyle = '#f5f7fb';
    ctx.beginPath();
    ctx.roundRect(-24, -14, 92, 26, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f6d453';
    ctx.fillRect(58, -16, 14, 30);
    ctx.strokeRect(58, -16, 14, 30);
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(tx - 16, floorY + 26); ctx.lineTo(tx, floorY - 20); ctx.lineTo(tx + 18, floorY + 26);
    ctx.stroke();

    // Alien Radar Screen
    const rx = w * 0.76;
    ctx.fillStyle = '#183d2e';
    ctx.beginPath();
    ctx.arc(rx, floorY - 32, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#6ef29d';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(rx, floorY - 32);
    ctx.lineTo(rx + Math.cos(t * 2.5) * 26, floorY - 32 + Math.sin(t * 2.5) * 26);
    ctx.stroke();
  } else if (roomId === 'battery-tower') {
    const disco = performance.now() < rs.discoUntil;
    const discoCols = ['#ff78c8', '#7be8ff', '#a8ff78', '#ffe066'];
    // Glowing giant power cells along wall!
    for (let i = 0; i < 4; i += 1) {
      const bx = w * (0.28 + i * 0.145);
      ctx.fillStyle = '#eef2f7';
      ctx.beginPath();
      ctx.roundRect(bx - 22, floorY - 82, 44, 72, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = disco ? discoCols[(i + Math.floor(t * 6)) % discoCols.length] : '#ffe04d';
      ctx.beginPath();
      ctx.roundRect(bx - 15, floorY - 70, 30, 48, 6);
      ctx.fill();
      ctx.stroke();
    }
    // Cozy yellow egg chair
    ctx.fillStyle = '#ffd159';
    ctx.beginPath();
    ctx.ellipse(w * 0.28, floorY + 6, 30, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Super switch
    ctx.fillStyle = '#ff6b6b';
    ctx.beginPath();
    ctx.roundRect(w * 0.52 - 18, floorY - 12, 36, 34, 8);
    ctx.fill();
    ctx.stroke();
    // Disco button
    ctx.fillStyle = disco ? '#a855f7' : '#ff78c8';
    ctx.beginPath();
    ctx.arc(w * 0.76, floorY - 6, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (roomId === 'ice-melter') {
    // Giant crystal water tank
    const vx = w * 0.52;
    ctx.fillStyle = '#b9e8ff';
    ctx.beginPath();
    ctx.roundRect(vx - 58, floorY - 92, 116, 108, 22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4cb3f0';
    ctx.beginPath();
    ctx.roundRect(vx - 50, floorY - 46, 100, 56, 16);
    ctx.fill();
    for (let i = 0; i < 6; i += 1) {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.arc(vx - 36 + i * 14, floorY - 12 - ((t * 28 + i * 18) % 60), 4 + (i % 3) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Spa bench
    ctx.fillStyle = '#89d4ff';
    ctx.beginPath();
    ctx.roundRect(w * 0.28 - 36, floorY - 4, 72, 18, 8);
    ctx.fill();
    ctx.stroke();
    // Hanging icicle chimes
    for (let i = -2; i <= 2; i += 1) {
      const ix = w * 0.76 + i * 11;
      const ih = 26 + Math.abs(i) * 8;
      ctx.fillStyle = i % 2 === 0 ? '#a8f4ff' : '#ffffff';
      ctx.beginPath();
      ctx.moveTo(ix - 5, floorY - 82);
      ctx.lineTo(ix + 5, floorY - 82);
      ctx.lineTo(ix, floorY - 82 + ih + Math.sin(t * 3 + i) * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();
}
