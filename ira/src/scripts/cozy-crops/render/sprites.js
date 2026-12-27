import { CHARACTER_MAP } from '../data/characters.js';
import { SEED_MAP } from '../data/seeds.js';
import { getOverrideImage } from '../data/assets.js';

const INK = '#3c3a36';

function drawStickerImage(ctx, img, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  // Crisp white die-cut paper-sticker outline + soft drop shadow
  ctx.shadowColor = 'rgba(60,58,54,0.28)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 3;
  const r = size * 0.48;
  ctx.fillStyle = '#fffdf8';
  ctx.beginPath();
  ctx.arc(0, 0, r + 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  let w = size * 0.86;
  let h = size * 0.86;
  if (aspect > 1) h = w / aspect;
  else w = h * aspect;
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
}

export function drawCharacter(ctx, charId, x, y, size, opts = {}) {
  const ch = CHARACTER_MAP[charId] || CHARACTER_MAP.ira;
  const t = opts.time || 0;
  const bob = opts.moving ? Math.sin(t * 14) * 3.2 : Math.sin(t * 3.5) * 1.2;
  const splashShake = opts.splashed ? Math.sin(t * 48) * 5 : 0;

  ctx.save();
  ctx.translate(x + splashShake, y + bob);

  // Ground shadow
  ctx.fillStyle = 'rgba(60,58,54,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, size * 0.38 - bob, size * 0.28, size * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();

  const override = getOverrideImage(`char:${charId}`);
  if (override) {
    drawStickerImage(ctx, override, 0, -size * 0.05, size * 0.95);
    ctx.restore();
    return;
  }

  const facing = opts.facing === -1 ? -1 : 1;
  ctx.scale(facing, 1);

  const s = size / 60;
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // White die-cut sticker halo behind body
  ctx.fillStyle = '#fffdf8';
  ctx.beginPath();
  ctx.ellipse(
    0,
    -4,
    ch.isDogHuman ? 29 : ch.id === 'ira' ? 26 : 24,
    ch.id === 'ira' ? 31 : 30,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Ira's full shoulder-length back hair (drapes behind head & rests on shoulders)
  if (ch.id === 'ira') {
    const sway = opts.moving ? Math.sin(t * 14) * 1.4 : Math.sin(t * 3) * 0.6;
    ctx.fillStyle = ch.hair;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-16, -21);
    ctx.quadraticCurveTo(-20.5, -10, -19.5 + sway, 2.5);
    ctx.quadraticCurveTo(-18, 6, -12 + sway * 0.5, 4.5);
    ctx.lineTo(12 + sway * 0.5, 4.5);
    ctx.quadraticCurveTo(18, 6, 19.5 + sway, 2.5);
    ctx.quadraticCurveTo(20.5, -10, 16, -21);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Stella's wagging puppy tail (unmistakably dog-human!)
  if (ch.isDogHuman) {
    const wag = Math.sin(t * 11) * 0.45;
    ctx.save();
    ctx.translate(-12, 8);
    ctx.rotate(-0.6 + wag);
    ctx.fillStyle = ch.tailColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-15, -6, -18, -17);
    ctx.quadraticCurveTo(-9, -18, -3, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Legs / shoes
  const legSwing = opts.moving ? Math.sin(t * 14) * 5 : 0;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.fillStyle = ch.pants;
  ctx.beginPath();
  ctx.roundRect(-9, 13, 8, 12 + legSwing * 0.3, 4);
  ctx.roundRect(1, 13, 8, 12 - legSwing * 0.3, 4);
  ctx.fill();
  ctx.stroke();

  // Cozy Torso / Hoodie
  ctx.fillStyle = ch.shirt;
  ctx.beginPath();
  ctx.roundRect(-14, -4, 28, 22, ch.isDogHuman ? 9 : 6);
  ctx.fill();
  ctx.stroke();

  // Outfit details
  if (ch.isDogHuman) {
    // Cozy hoodie collar + yellow drawstrings + cute paw patch
    ctx.fillStyle = ch.hoodieTrim;
    ctx.beginPath();
    ctx.arc(0, -3, 12, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = ch.hoodieTrim;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.lineTo(-4, 9);
    ctx.moveTo(4, 2);
    ctx.lineTo(4, 9);
    ctx.stroke();
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.arc(0, 11, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
  } else if (ch.id === 'ira') {
    // Yellow star on Ira's sweater
    drawStarPath(ctx, 0, 7, 5, 6, 2.8);
    ctx.fillStyle = ch.accent;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.lineWidth = 2.6;
  } else if (ch.isRobot) {
    ctx.fillStyle = '#5ce1e6';
    ctx.beginPath();
    ctx.roundRect(-7, 2, 14, 8, 2);
    ctx.fill();
    ctx.stroke();
  }

  // Arms (front arm holds watering can when watering!)
  ctx.fillStyle = ch.shirt;
  ctx.beginPath();
  ctx.roundRect(-19, -1, 7, 13, 4);
  ctx.roundRect(12, -1, 7, 13, 4);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = ch.skin;
  ctx.beginPath();
  if (ch.isRobot) {
    ctx.roundRect(-15, -31, 30, 26, 6);
  } else {
    ctx.arc(0, -17, 15.5, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.stroke();

  // Hair / ears / antenna
  if (ch.isDogHuman) {
    // Big floppy puppy ears angled further OUT from Stella's face so they're extra cute!
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 15, -27);
      ctx.rotate(side * (0.42 + Math.sin(t * 5) * 0.05));
      ctx.fillStyle = ch.earColor;
      ctx.beginPath();
      ctx.ellipse(side * 6.5, 8.5, 6.5, 13.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ch.earInner;
      ctx.beginPath();
      ctx.ellipse(side * 6, 8.5, 3.3, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Hair tuft bangs
    ctx.fillStyle = ch.hair;
    ctx.beginPath();
    ctx.arc(0, -22, 14.5, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
    ctx.stroke();
  } else if (ch.isRobot) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, -31);
    ctx.lineTo(0, -39);
    ctx.stroke();
    ctx.fillStyle = '#ffe04d';
    ctx.beginPath();
    ctx.arc(0, -41, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = ch.hair;
    ctx.beginPath();
    ctx.arc(0, -21, 15.8, Math.PI * 0.98, Math.PI * 2.02);
    ctx.fill();
    ctx.stroke();
    if (ch.id === 'ira') {
      // Side hair framing face smoothly down to her shoulders!
      ctx.fillStyle = ch.hair;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 12, -23);
        ctx.quadraticCurveTo(side * 16.8, -12, side * 16.2, -1);
        ctx.quadraticCurveTo(side * 13.8, 2.5, side * 11.8, -0.5);
        ctx.quadraticCurveTo(side * 13, -10, side * 11, -19);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Cute star hair clip!
      drawStarPath(ctx, 10, -26, 5, 5.5, 2.5);
      ctx.fillStyle = '#ffe04d';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.lineWidth = 2.6;
    } else if (ch.id === 'mia') {
      // Ponytail
      ctx.beginPath();
      ctx.ellipse(-16, -20, 6, 9, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (ch.id === 'ziggy') {
      // Cool spikes
      ctx.beginPath();
      ctx.moveTo(-10, -32);
      ctx.lineTo(-6, -40);
      ctx.lineTo(0, -34);
      ctx.lineTo(5, -42);
      ctx.lineTo(10, -32);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Face
  if (ch.isRobot) {
    ctx.fillStyle = '#253945';
    ctx.beginPath();
    ctx.roundRect(-10, -23, 20, 11, 3);
    ctx.fill();
    ctx.fillStyle = '#6cf7ff';
    ctx.beginPath();
    ctx.arc(-4.5, -17.5, 2.4, 0, Math.PI * 2);
    ctx.arc(4.5, -17.5, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Eyes
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-5, -17, 2.3, 0, Math.PI * 2);
    ctx.arc(5, -17, 2.3, 0, Math.PI * 2);
    ctx.fill();
    // Rosy cheeks
    ctx.fillStyle = 'rgba(240,120,140,0.45)';
    ctx.beginPath();
    ctx.arc(-9.5, -12.5, 3, 0, Math.PI * 2);
    ctx.arc(9.5, -12.5, 3, 0, Math.PI * 2);
    ctx.fill();
    // Cute puppy nose & two-curve animal mouth (:3 / w) on Stella!
    if (ch.isDogHuman) {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(0, -13.6, 2.8, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(0, -11.6);
      ctx.lineTo(0, -10.4);
      // Left curve + right curve meeting in the middle!
      ctx.moveTo(-4.4, -10.2);
      ctx.quadraticCurveTo(-2.2, -7.2, 0, -10.4);
      ctx.quadraticCurveTo(2.2, -7.2, 4.4, -10.2);
      ctx.stroke();
    } else {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -12.2, 4.2, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }

  // Watering can flash when watering!
  if (opts.watering) {
    ctx.save();
    ctx.translate(22, 4);
    ctx.rotate(0.55);
    ctx.fillStyle = '#5bb8f5';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-6, -6, 13, 11, 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(7, -2);
    ctx.lineTo(15, -6);
    ctx.stroke();
    ctx.restore();
  }

  // Splash droplets when splashed in Co-op Splash Fight!
  if (opts.splashed) {
    ctx.fillStyle = '#5bb8f5';
    for (let i = 0; i < 4; i += 1) {
      const ang = t * 8 + i * 1.5;
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * 20, -18 + Math.sin(ang) * 14, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();

  // Optional player badge (P1 / P2)
  if (opts.badge) {
    ctx.save();
    ctx.font = `bold ${Math.max(10, Math.round(size * 0.2))}px "Comic Sans MS", "Chalkboard SE", sans-serif`;
    const bw = ctx.measureText(opts.badge).width + 10;
    ctx.fillStyle = opts.badge === 'P2' ? '#4a90d9' : '#df6aa8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(x - bw / 2, y - size * 0.88 + bob, bw, 16, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(opts.badge, x, y - size * 0.88 + 8.5 + bob);
    ctx.restore();
  }
}

export function drawPlant(ctx, seedId, sizeLevel, mutations, x, y, tileSize, time = 0, wobble = 0, locked = false) {
  const seed = SEED_MAP[seedId];
  if (!seed) return;

  // Size progression — Lv 4 GIANT is comically huge (bigger than the player!)
  const levelScales = [0.42, 0.72, 0.96, 1.24, 1.62];
  const scale = levelScales[Math.max(0, Math.min(4, sizeLevel))];

  ctx.save();
  ctx.translate(x, y);

  // Subtle dirt patch underneath every planted crop
  ctx.fillStyle = '#b9895d';
  ctx.strokeStyle = 'rgba(60,58,54,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, tileSize * 0.28, tileSize * 0.36, tileSize * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Golden sun aura behind plant
  if (mutations.includes('golden')) {
    ctx.save();
    ctx.translate(0, -tileSize * 0.08);
    ctx.fillStyle = 'rgba(255, 214, 70, 0.34)';
    ctx.beginPath();
    ctx.arc(0, 0, tileSize * 0.44 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 198, 40, 0.7)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 8; i += 1) {
      const a = time * 0.9 + (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * tileSize * 0.28 * scale, Math.sin(a) * tileSize * 0.28 * scale);
      ctx.lineTo(Math.cos(a) * tileSize * 0.5 * scale, Math.sin(a) * tileSize * 0.5 * scale);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Joyful wobble pivot at base
  ctx.save();
  ctx.translate(0, tileSize * 0.25);
  ctx.rotate(wobble + (sizeLevel === 4 ? Math.sin(time * 2.2) * 0.04 : 0));
  ctx.translate(0, -tileSize * 0.25);

  const drawSize = tileSize * scale;

  // Seed / Sprout stage
  if (sizeLevel <= 0) {
    ctx.fillStyle = '#5bb85b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, tileSize * 0.24);
    ctx.lineTo(0, tileSize * 0.0);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-7, 0, 7, 4.2, -0.5, 0, Math.PI * 2);
    ctx.ellipse(7, 0, 7, 4.2, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    const override = getOverrideImage(`crop:${seedId}`);
    if (override) {
      drawStickerImage(ctx, override, 0, -drawSize * 0.12, drawSize * 0.92);
    } else {
      drawCropVector(ctx, seed, drawSize, time);
    }
  }

  // Rainbow-Dewed overlay arc + droplets
  if (mutations.includes('rainbow') && sizeLevel >= 1) {
    const colors = ['#ff6b81', '#ffa94d', '#ffe066', '#69db7c', '#74c0fc', '#b197fc'];
    ctx.save();
    ctx.translate(0, -drawSize * 0.2);
    ctx.globalAlpha = 0.72;
    colors.forEach((col, i) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, drawSize * 0.36 + i * 2.2, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    });
    ctx.restore();
  }

  // Frosted snow cap & icy sparkles
  if (mutations.includes('frosted') && sizeLevel >= 1) {
    ctx.save();
    ctx.fillStyle = '#eaf8ff';
    ctx.strokeStyle = '#62b6e5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -drawSize * 0.36, drawSize * 0.24, drawSize * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Ice diamonds
    ctx.fillStyle = '#c4f0ff';
    for (let i = 0; i < 3; i += 1) {
      const sx = Math.cos(time * 2.5 + i * 2.1) * drawSize * 0.32;
      const sy = -drawSize * 0.1 + Math.sin(time * 2.5 + i * 2.1) * drawSize * 0.18;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore(); // wobble pivot

  // Favorite Star Lock indicator
  if (locked) {
    ctx.save();
    drawStarPath(ctx, tileSize * 0.3, -tileSize * 0.28, 5, 8.5, 4);
    ctx.fillStyle = '#ffe04d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Giant badge sparkles
  if (sizeLevel === 4) {
    ctx.save();
    const sparkleY = -drawSize * 0.45 + Math.sin(time * 4) * 3;
    drawStarPath(ctx, -drawSize * 0.28, sparkleY, 4, 6, 2.2);
    ctx.fillStyle = '#ffe04d';
    ctx.fill();
    drawStarPath(ctx, drawSize * 0.28, sparkleY + 8, 4, 5, 2);
    ctx.fillStyle = '#ff9ad5';
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawCropVector(ctx, seed, s, time) {
  ctx.save();
  ctx.translate(0, -s * 0.08);
  const u = s / 54;
  ctx.scale(u, u);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // White die-cut sticker halo behind every plant!
  ctx.fillStyle = '#fffdf8';
  ctx.beginPath();
  ctx.arc(0, -2, 23, 0, Math.PI * 2);
  ctx.fill();

  const id = seed.id;
  if (id === 'daisy') {
    ctx.strokeStyle = seed.stemColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.lineTo(0, -2);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 11, -6 + Math.sin(a) * 11, 6, 4.2, a, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#f6d453';
    ctx.beginPath();
    ctx.arc(0, -6, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (id === 'cauliflower') {
    ctx.fillStyle = '#62b35c';
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.ellipse(i * 7, 10, 8, 9, i * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#faf5e4';
    const puffs = [[-8, -2], [8, -2], [0, -10], [-4, -6], [4, -6], [0, 0]];
    for (const [px, py] of puffs) {
      ctx.beginPath();
      ctx.arc(px, py, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (id === 'red-tulip' || id === 'solar-crown-tulip') {
    // Stem + leafy blades
    ctx.strokeStyle = seed.stemColor;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.lineTo(0, -2);
    ctx.stroke();
    ctx.fillStyle = '#52b356';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(-9, 10, 10, 4.5, -0.6, 0, Math.PI * 2);
    ctx.ellipse(9, 11, 9, 4.2, 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Classic red tulip petals
    ctx.fillStyle = seed.primaryColor;
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.quadraticCurveTo(-15, -20, -6, -15);
    ctx.quadraticCurveTo(0, -26, 6, -15);
    ctx.quadraticCurveTo(15, -20, 14, -4);
    ctx.quadraticCurveTo(10, 8, 0, 8);
    ctx.quadraticCurveTo(-10, 8, -14, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Glossy petal crease
    ctx.strokeStyle = id === 'solar-crown-tulip' ? '#ffe04d' : '#ff9ca2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -11);
    ctx.quadraticCurveTo(-8, -2, -2, 3);
    ctx.stroke();
    if (id === 'solar-crown-tulip') {
      // Royal golden crown halo!
      drawStarPath(ctx, 0, -22, 5, 7, 3);
      ctx.fillStyle = '#ffd43b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.fill();
      ctx.stroke();
    }
  } else if (id === 'cotton-candy') {
    ctx.fillStyle = '#f1dfc8';
    ctx.beginPath();
    ctx.moveTo(-5, 5);
    ctx.lineTo(5, 5);
    ctx.lineTo(2, 23);
    ctx.lineTo(-2, 23);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff9ad5';
    ctx.beginPath();
    ctx.arc(-8, -5, 11, 0, Math.PI * 2);
    ctx.arc(8, -5, 10, 0, Math.PI * 2);
    ctx.arc(0, -14, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9be7ff';
    ctx.beginPath();
    ctx.arc(4, -7, 7.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'pizza' || id === 'candy-pizza') {
    // Crust
    ctx.fillStyle = id === 'candy-pizza' ? '#ff9ad5' : '#cf8c40';
    ctx.beginPath();
    ctx.moveTo(-18, -14);
    ctx.quadraticCurveTo(0, -22, 18, -14);
    ctx.lineTo(0, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cheese / frosting
    ctx.fillStyle = id === 'candy-pizza' ? '#ffe0f2' : '#ffcf48';
    ctx.beginPath();
    ctx.moveTo(-13, -10);
    ctx.quadraticCurveTo(0, -15, 13, -10);
    ctx.lineTo(0, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Toppings
    const dots = id === 'candy-pizza'
      ? [[-6, -5, '#6be5ff'], [5, -4, '#ff6bc1'], [0, 3, '#ffe066'], [-1, -10, '#74e88a']]
      : [[-5, -6, '#db3d35'], [5, -5, '#db3d35'], [0, 4, '#db3d35']];
    for (const [dx, dy, c] of dots) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(dx, dy, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (id === 'carrot') {
    ctx.fillStyle = '#4da84c';
    for (const a of [-0.5, 0, 0.5]) {
      ctx.beginPath();
      ctx.ellipse(a * 12, -13, 4.5, 10, a, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#f28029';
    ctx.beginPath();
    ctx.moveTo(-10, -6);
    ctx.lineTo(10, -6);
    ctx.lineTo(0, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (id === 'strawberry') {
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.bezierCurveTo(-18, 8, -17, -12, 0, -10);
    ctx.bezierCurveTo(17, -12, 18, 8, 0, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4ea84e';
    ctx.beginPath();
    ctx.moveTo(-10, -10);
    ctx.lineTo(0, -16);
    ctx.lineTo(10, -10);
    ctx.lineTo(4, -5);
    ctx.lineTo(-4, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe066';
    for (const [sx, sy] of [[-6, 0], [6, 0], [0, 5], [-3, 10], [4, 10]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'sunflower') {
    ctx.strokeStyle = '#4da84c';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(0, 23);
    ctx.lineTo(0, 0);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i += 1) {
      const a = (i * Math.PI) / 6;
      ctx.fillStyle = '#f7c931';
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 12, -5 + Math.sin(a) * 12, 6, 3.6, a, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#6f4222';
    ctx.beginPath();
    ctx.arc(0, -5, 8.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (id === 'mega-pumpkin') {
    ctx.fillStyle = '#6b472a';
    ctx.beginPath();
    ctx.roundRect(-3.5, -20, 7, 10, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f27829';
    ctx.beginPath();
    ctx.ellipse(-9, 2, 10, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(9, 2, 10, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(0, 2, 11, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (id === 'boba-tea-bush' || id === 'party-boba-shake') {
    // Striped straw
    ctx.fillStyle = '#58c9b9';
    ctx.beginPath();
    ctx.roundRect(-2.5, -24, 5, 16, 2);
    ctx.fill();
    ctx.stroke();
    // Cup
    ctx.fillStyle = '#e6be98';
    ctx.beginPath();
    ctx.moveTo(-12, -6);
    ctx.lineTo(12, -6);
    ctx.lineTo(8, 19);
    ctx.lineTo(-8, 19);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Lid dome
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(0, -6, 12, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    // Jiggly tapioca pearls!
    const bounce = Math.sin(time * 5) * 1;
    ctx.fillStyle = '#33221d';
    for (const [bx, by] of [[-4, 13], [3, 14], [-1, 8], [5, 9]]) {
      ctx.beginPath();
      ctx.arc(bx, by + bounce, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    if (id === 'party-boba-shake') {
      // Stacked Disco Donut right on top!
      ctx.fillStyle = '#f576c4';
      ctx.beginPath();
      ctx.arc(0, -14, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fffdf8';
      ctx.beginPath();
      ctx.arc(0, -14, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (id === 'gummy-bear-vine') {
    ctx.strokeStyle = '#3ba56e';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.quadraticCurveTo(-8, 8, 0, -6);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillStyle = '#52e093';
    // Bear ears, head & belly
    ctx.beginPath();
    ctx.arc(-6, -11, 4, 0, Math.PI * 2);
    ctx.arc(6, -11, 4, 0, Math.PI * 2);
    ctx.arc(0, -5, 8.5, 0, Math.PI * 2);
    ctx.ellipse(0, 7, 9.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-3, -6, 1.5, 0, Math.PI * 2);
    ctx.arc(3, -6, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'disco-donut') {
    ctx.fillStyle = '#c98d4c';
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f576c4';
    ctx.beginPath();
    ctx.arc(0, -1.5, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Spinning disco sprinkles!
    const spr = ['#ffe169', '#5ce1e6', '#ffffff', '#69db7c', '#ff6b6b'];
    spr.forEach((col, i) => {
      const a = time * 1.4 + (i * Math.PI * 2) / 5;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 10.5, Math.sin(a) * 10.5, 2.3, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (id === 'volcano-ice-cream') {
    ctx.fillStyle = '#d49a5d';
    ctx.beginPath();
    ctx.moveTo(-11, 2);
    ctx.lineTo(11, 2);
    ctx.lineTo(0, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#70d6ff';
    ctx.beginPath();
    ctx.arc(-6, -2, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.arc(6, -2, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff70a6';
    ctx.beginPath();
    ctx.arc(0, -12, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Fizz bubbles!
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-8, -19 + Math.sin(time * 5) * 2, 2.8, 0, Math.PI * 2);
    ctx.arc(9, -18 + Math.cos(time * 4) * 2, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (id === 'cosmic-taco') {
    ctx.fillStyle = '#59c97b';
    ctx.beginPath();
    ctx.arc(0, 2, 16, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6b4bd6';
    ctx.beginPath();
    ctx.arc(0, 7, 17.5, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe04d';
    for (const [tx, ty] of [[-6, 0], [0, -4], [7, 0]]) {
      drawStarPath(ctx, tx, ty, 5, 3.8, 1.8);
      ctx.fill();
    }
  } else if (id === 'galaxy-slushie') {
    ctx.fillStyle = '#ff96d5';
    ctx.beginPath();
    ctx.roundRect(-2, -23, 4, 14, 2);
    ctx.fill();
    ctx.stroke();
    const grad = ctx.createLinearGradient(-12, -10, 12, 18);
    grad.addColorStop(0, '#b05cff');
    grad.addColorStop(1, '#48a9ff');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-12, -4);
    ctx.lineTo(12, -4);
    ctx.lineTo(9, 19);
    ctx.lineTo(-9, 19);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -4, 12.5, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    // Orbiting mini planet!
    const px = Math.cos(time * 2) * 18;
    const py = -12 + Math.sin(time * 2) * 5;
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.arc(px, py, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function drawPet(ctx, species, x, y, size, time = 0, opts = {}) {
  const override = getOverrideImage(`pet:${species}`);
  ctx.save();
  const isFlying = species === 'bee' || species === 'bird' || species === 'butterfly';
  const hover = isFlying ? Math.sin(time * 7) * 5 - 8 : Math.abs(Math.sin(time * 4)) * -2;
  ctx.translate(x, y + hover);

  if (opts.flipTimer > 0) {
    ctx.rotate((1 - opts.flipTimer / 0.65) * Math.PI * 2);
  }
  ctx.scale(opts.facing === -1 ? -1 : 1, 1);

  if (override) {
    drawStickerImage(ctx, override, 0, 0, size);
    ctx.restore();
    return;
  }

  const u = size / 44;
  ctx.scale(u, u);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // White die-cut sticker outline
  ctx.fillStyle = '#fffdf8';
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();

  if (species === 'rabbit') {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(-6, -13, 4, 10, -0.15, 0, Math.PI * 2);
    ctx.ellipse(5, -13, 4, 10, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f9c2d1';
    ctx.beginPath();
    ctx.ellipse(-6, -13, 2, 6, -0.15, 0, Math.PI * 2);
    ctx.ellipse(5, -13, 2, 6, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(0, 3, 12, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-4, 0, 1.8, 0, Math.PI * 2);
    ctx.arc(4, 0, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f78fb3';
    ctx.beginPath();
    ctx.arc(0, 3.5, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (species === 'bee') {
    const wf = Math.sin(time * 28) * 3;
    ctx.fillStyle = 'rgba(220,248,255,0.9)';
    ctx.beginPath();
    ctx.ellipse(-4, -9 + wf * 0.4, 8, 5, -0.35, 0, Math.PI * 2);
    ctx.ellipse(5, -9 - wf * 0.4, 8, 5, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd93d';
    ctx.beginPath();
    ctx.ellipse(0, 1, 12, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-4, -7);
    ctx.lineTo(-4, 9);
    ctx.moveTo(2, -7);
    ctx.lineTo(2, 9);
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(7, -1, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (species === 'bird') {
    const wf = Math.sin(time * 18) * 5;
    ctx.fillStyle = '#5eb8ff';
    ctx.beginPath();
    ctx.ellipse(0, 1, 12, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3c96e0';
    ctx.beginPath();
    ctx.ellipse(-3, -2 + wf * 0.5, 7, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffcf4d';
    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.lineTo(17, 1);
    ctx.lineTo(10, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(6, -2, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (species === 'dog') {
    // Autonomous small Pet Dog (clearly different from tall hoodie-wearing Stella!)
    ctx.fillStyle = '#d9985f';
    ctx.beginPath();
    ctx.ellipse(0, 3, 12, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8a522a';
    ctx.beginPath();
    ctx.ellipse(-10, -2, 4.5, 7.5, 0.35, 0, Math.PI * 2);
    ctx.ellipse(10, -2, 4.5, 7.5, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Little red collar
    ctx.strokeStyle = '#e04a4a';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-7, 10);
    ctx.lineTo(7, 10);
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-4, -1, 1.8, 0, Math.PI * 2);
    ctx.arc(4, -1, 1.8, 0, Math.PI * 2);
    ctx.ellipse(0, 3.5, 2.5, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (species === 'axolotl') {
    ctx.strokeStyle = '#ff5c93';
    ctx.lineWidth = 3;
    for (const side of [-1, 1]) {
      for (const dy of [-5, 0, 5]) {
        ctx.beginPath();
        ctx.moveTo(side * 10, dy);
        ctx.lineTo(side * 16, dy - 2);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.fillStyle = '#ff9ec4';
    ctx.beginPath();
    ctx.ellipse(0, 1, 12, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-4.5, -1, 1.8, 0, Math.PI * 2);
    ctx.arc(4.5, -1, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 2, 4, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  } else if (species === 'capybara') {
    ctx.fillStyle = '#b57b4a';
    ctx.beginPath();
    ctx.roundRect(-13, -7, 26, 19, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f79c1d'; // cute chill orange on head!
    ctx.beginPath();
    ctx.arc(0, -10.5, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Chill closed eyes
    ctx.beginPath();
    ctx.moveTo(-7, 0);
    ctx.lineTo(-2, 0);
    ctx.moveTo(2, 0);
    ctx.lineTo(7, 0);
    ctx.stroke();
    ctx.fillStyle = '#6e4728';
    ctx.beginPath();
    ctx.ellipse(0, 5, 4.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (species === 'frog') {
    ctx.fillStyle = '#67c767';
    ctx.beginPath();
    ctx.arc(-6, -8, 5, 0, Math.PI * 2);
    ctx.arc(6, -8, 5, 0, Math.PI * 2);
    ctx.ellipse(0, 2, 13, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-6, -8, 3, 0, Math.PI * 2);
    ctx.arc(6, -8, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-6, -8, 1.4, 0, Math.PI * 2);
    ctx.arc(6, -8, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 3, 5, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  } else if (species === 'butterfly') {
    const flap = Math.abs(Math.cos(time * 10)) * 0.6 + 0.4;
    ctx.fillStyle = '#c77dff';
    ctx.beginPath();
    ctx.ellipse(-8 * flap, -3, 9 * flap, 7, -0.3, 0, Math.PI * 2);
    ctx.ellipse(8 * flap, -3, 9 * flap, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffde59';
    ctx.beginPath();
    ctx.ellipse(-7 * flap, 6, 7 * flap, 5.5, 0.3, 0, Math.PI * 2);
    ctx.ellipse(7 * flap, 6, 7 * flap, 5.5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(0, 1, 2.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawDecoration(ctx, type, x, y, tileSize, time = 0, weatherPhase = 'normal') {
  const override = getOverrideImage(`decor:${type}`);
  if (override) {
    drawStickerImage(ctx, override, x, y, tileSize * 0.92);
    return;
  }

  ctx.save();
  ctx.translate(x, y);
  const u = tileSize / 56;
  ctx.scale(u, u);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (type === 'fence') {
    ctx.fillStyle = '#c7965e';
    ctx.beginPath();
    ctx.roundRect(-22, -4, 44, 7, 2);
    ctx.roundRect(-22, 7, 44, 7, 2);
    ctx.roundRect(-16, -16, 9, 32, 2);
    ctx.roundRect(7, -16, 9, 32, 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'stepping-stone') {
    ctx.fillStyle = '#d3d0c7';
    ctx.beginPath();
    ctx.ellipse(-6, 4, 11, 7, -0.1, 0, Math.PI * 2);
    ctx.ellipse(9, -3, 10, 6.5, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'bench') {
    ctx.fillStyle = '#b57c46';
    ctx.beginPath();
    ctx.roundRect(-20, -10, 40, 10, 3);
    ctx.roundRect(-22, 2, 44, 9, 3);
    ctx.roundRect(-16, 11, 6, 9, 2);
    ctx.roundRect(10, 11, 6, 9, 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'signpost') {
    ctx.fillStyle = '#9c6838';
    ctx.beginPath();
    ctx.roundRect(-4, -4, 8, 26, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffeeb0';
    ctx.beginPath();
    ctx.roundRect(-22, -20, 44, 21, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = 'bold 8.5px "Comic Sans MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText("Ira's", 0, -13);
    ctx.fillText('Garden!', 0, -4);
  } else if (type === 'picnic-blanket') {
    ctx.fillStyle = '#fff5f8';
    ctx.beginPath();
    ctx.roundRect(-22, -16, 44, 32, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(235, 115, 158, 0.45)';
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        if ((r + c) % 2 === 0) ctx.fillRect(-22 + c * 11, -16 + r * 8, 11, 8);
      }
    }
    ctx.strokeRect(-22, -16, 44, 32);
  } else if (type === 'lantern') {
    const glow = weatherPhase === 'winter' || weatherPhase === 'rain';
    if (glow) {
      ctx.fillStyle = 'rgba(255, 210, 90, 0.35)';
      ctx.beginPath();
      ctx.arc(0, -4, 25 + Math.sin(time * 3) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#735a44';
    ctx.beginPath();
    ctx.roundRect(-3, 2, 6, 18, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = glow ? '#ffe066' : '#ff9f68';
    ctx.beginPath();
    ctx.ellipse(0, -6, 11, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'mushroom-stool') {
    ctx.fillStyle = '#f5eedc';
    ctx.beginPath();
    ctx.roundRect(-7, 2, 14, 15, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e04a4a';
    ctx.beginPath();
    ctx.arc(0, 2, 16, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-6, -5, 3, 0, Math.PI * 2);
    ctx.arc(5, -7, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'gnome') {
    ctx.fillStyle = '#4a90d9';
    ctx.beginPath();
    ctx.roundRect(-10, 2, 20, 17, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f6d2b6';
    ctx.beginPath();
    ctx.arc(0, -2, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e04a4a';
    ctx.beginPath();
    ctx.moveTo(-10, -4);
    ctx.lineTo(0, -22);
    ctx.lineTo(10, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (type === 'duck-pond') {
    ctx.fillStyle = '#7bd3ff';
    ctx.strokeStyle = '#4e91c4';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 3, 24, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Little duckie!
    const bob = Math.sin(time * 3) * 1.5;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillStyle = '#ffe04d';
    ctx.beginPath();
    ctx.ellipse(-2, 1 + bob, 7.5, 5.5, 0, 0, Math.PI * 2);
    ctx.arc(4, -4 + bob, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff8b3d';
    ctx.beginPath();
    ctx.moveTo(8, -4 + bob);
    ctx.lineTo(12, -2.5 + bob);
    ctx.lineTo(8, -1 + bob);
    ctx.closePath();
    ctx.fill();
  } else if (type === 'mini-well') {
    ctx.fillStyle = '#b9c0c7';
    ctx.beginPath();
    ctx.roundRect(-14, 0, 28, 17, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5bb8f5';
    ctx.beginPath();
    ctx.ellipse(0, 1, 10, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9534f';
    ctx.beginPath();
    ctx.moveTo(-18, -8);
    ctx.lineTo(0, -22);
    ctx.lineTo(18, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function drawMainWell(ctx, x, y, tileSize, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  const u = tileSize / 66;
  ctx.scale(u, u);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // White sticker halo
  ctx.fillStyle = '#fffdf8';
  ctx.beginPath();
  ctx.roundRect(-30, -34, 60, 62, 16);
  ctx.fill();

  // Stone base
  ctx.fillStyle = '#b8bfc4';
  ctx.beginPath();
  ctx.roundRect(-24, -2, 48, 24, 9);
  ctx.fill();
  ctx.stroke();

  // Water shimmer
  ctx.fillStyle = '#5bb8f5';
  ctx.beginPath();
  ctx.ellipse(0, -1, 17, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Support posts
  ctx.fillStyle = '#9c6838';
  ctx.beginPath();
  ctx.roundRect(-20, -22, 6, 22, 2);
  ctx.roundRect(14, -22, 6, 22, 2);
  ctx.fill();
  ctx.stroke();

  // Roof shingles
  ctx.fillStyle = '#e0604c';
  ctx.beginPath();
  ctx.moveTo(-28, -14);
  ctx.lineTo(0, -34);
  ctx.lineTo(28, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bobbing water droplet badge
  const dy = Math.sin(time * 4) * 2;
  ctx.fillStyle = '#4a90d9';
  ctx.beginPath();
  ctx.moveTo(0, -45 + dy);
  ctx.quadraticCurveTo(6, -37 + dy, 0, -34 + dy);
  ctx.quadraticCurveTo(-6, -37 + dy, 0, -45 + dy);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fffdf8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-24, 15, 48, 13, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2e71ba';
  ctx.font = 'bold 8px "Comic Sans MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WELL 100%', 0, 22);

  ctx.restore();
}

export function drawStarPath(ctx, cx, cy, spikes, outerR, innerR) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i += 1) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
}

/** Inline SVG portrait for Merchant Milo (huge floppy straw hat, rosy cheeks, curly mustache!) */
export function getMerchantMiloSVG() {
  return `
  <svg viewBox="0 0 110 110" width="92" height="92" aria-label="Merchant Milo">
    <ellipse cx="55" cy="36" rx="46" ry="13" fill="#f5d061" stroke="#3c3a36" stroke-width="3"/>
    <path d="M29 34 Q55 2 81 34 Z" fill="#f5d061" stroke="#3c3a36" stroke-width="3"/>
    <path d="M31 28 Q55 34 79 28" fill="none" stroke="#e04a4a" stroke-width="6"/>
    <circle cx="55" cy="59" r="24" fill="#f6cfb0" stroke="#3c3a36" stroke-width="3"/>
    <circle cx="46" cy="54" r="3" fill="#3c3a36"/>
    <circle cx="64" cy="54" r="3" fill="#3c3a36"/>
    <circle cx="38" cy="64" r="5" fill="#f4959c" opacity="0.65"/>
    <circle cx="72" cy="64" r="5" fill="#f4959c" opacity="0.65"/>
    <path d="M55 62 C47 58 40 67 35 61 C36 72 49 71 55 66 C61 71 74 72 75 61 C70 67 63 58 55 62 Z" fill="#6b4423" stroke="#3c3a36" stroke-width="2"/>
    <path d="M47 73 Q55 80 63 73" fill="none" stroke="#3c3a36" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="33" y="83" width="44" height="24" rx="10" fill="#51a351" stroke="#3c3a36" stroke-width="3"/>
    <rect x="42" y="83" width="26" height="24" rx="5" fill="#4a90d9" stroke="#3c3a36" stroke-width="2.5"/>
    <circle cx="47" cy="91" r="2.8" fill="#ffe066" stroke="#3c3a36" stroke-width="1.5"/>
    <circle cx="63" cy="91" r="2.8" fill="#ffe066" stroke="#3c3a36" stroke-width="1.5"/>
  </svg>`;
}

const iconCache = new Map();
/** Renders a crisp mini PNG icon data URL for UI cards, hotbar & Sticker Book. */
export function getIconDataURL(kind, id, size = 56, silhouette = false) {
  const key = `${kind}:${id}:${size}:${silhouette ? 's' : 'c'}`;
  if (iconCache.has(key) && !getOverrideImage(`${kind}:${id}`)) {
    return iconCache.get(key);
  }
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (kind === 'crop' || kind === 'hybrid') {
    drawPlant(ctx, id, 2, [], size / 2, size * 0.56, size * 0.72, 0, 0, false);
  } else if (kind === 'pet') {
    drawPet(ctx, id, size / 2, size * 0.54, size * 0.85, 0, { flipTimer: 0 });
  } else if (kind === 'char') {
    drawCharacter(ctx, id, size / 2, size * 0.62, size * 0.78, { time: 0 });
  } else if (kind === 'decor') {
    drawDecoration(ctx, id, size / 2, size * 0.55, size * 0.88, 0, 'normal');
  }
  if (silhouette) {
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = '#5c5a55';
    ctx.fillRect(0, 0, size, size);
  }
  const url = c.toDataURL('image/png');
  iconCache.set(key, url);
  return url;
}
