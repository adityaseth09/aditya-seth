import { CHARACTER_MAP } from '../data/characters.js';
import { getOverrideImage } from '../data/assets.js';
import { ICE_CREAM_CONES, ICE_CREAM_SCOOPS } from '../data/shop.js';

const INK = '#2f2d38';

function drawStickerImage(ctx, img, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.3)';
  ctx.shadowBlur = 8;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.roundRect(x - w / 2 - 4, y - h / 2 - 4, w + 8, h + 8, 12);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.drawImage(img, x - w / 2, y - h / 2, w, h);
  ctx.restore();
}

function drawStarPath(ctx, cx, cy, spikes, outerR, innerR) {
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / spikes) * i - Math.PI / 2;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/** Playable characters from ira.seth.ltd (Ira, Mia, Ziggy, Stella dog-human, Robo!). */
export function drawCharacter(ctx, charId, x, y, scale = 1, facing = 1, walkPhase = 0, options = {}) {
  const override = getOverrideImage(`char:${charId}`);
  if (override) {
    drawStickerImage(ctx, override, x, y - 24 * scale, 48 * scale, 56 * scale);
    return;
  }
  const c = CHARACTER_MAP[charId] || CHARACTER_MAP.ira;
  const sitting = Boolean(options.sitting);
  const sleeping = Boolean(options.sleeping);
  const facingBack = Boolean(options.facingBack);
  const nowSec = performance.now() / 1000;
  const bob = (sitting || sleeping) ? 0 : Math.abs(Math.sin(walkPhase)) * 3.5 * scale;
  const swing = (sitting || sleeping) ? 0 : Math.sin(walkPhase) * 6 * scale;
  const sitDrop = sitting ? 4 : 0;

  ctx.save();
  if (sleeping) {
    // Actually lie flat horizontally (head to the LEFT on the pillow, feet tucked RIGHT under the blanket!)
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.rotate(-Math.PI / 2);
  } else {
    ctx.translate(x, y - bob + sitDrop * scale);
    ctx.scale(facing * scale, scale);
  }
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Soft ground shadow (skip under-feet shadow when tucked in bed!)
  if (!sleeping) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 2 + bob / scale - sitDrop * 0.4, sitting ? 18 : 15, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ira's shoulder-length back hair (drapes behind shoulders & torso — never under her chin!)
  if (c.hairLength === 'shoulder') {
    const sway = Math.sin(walkPhase) * 1.1;
    ctx.fillStyle = c.hair;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-14.5, -49);
    ctx.quadraticCurveTo(-18.8, -39, -17.8 + sway, -27.5);
    ctx.quadraticCurveTo(-16.5, -24, -11.5 + sway * 0.5, -25);
    ctx.lineTo(11.5 + sway * 0.5, -25);
    ctx.quadraticCurveTo(16.5, -24, 17.8 + sway, -27.5);
    ctx.quadraticCurveTo(18.8, -39, 14.5, -49);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Stella's wagging puppy tail!
  if (c.isDogHuman) {
    ctx.save();
    ctx.translate(-9, -15);
    ctx.rotate(-0.4 + Math.sin(walkPhase * 1.4 + performance.now() / 200) * 0.45);
    ctx.fillStyle = c.tailColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(-8, -4, 9, 4.5, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Legs (cute front-facing chibi sitting pose with both legs kicking up in the air — never sideways like a horse!)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.fillStyle = c.pants;
  if (sitting && !sleeping) {
    const kickL = Math.sin(nowSec * 3.8) * 0.14;
    const kickR = Math.sin(nowSec * 3.8 + Math.PI) * 0.14;
    for (const [lx, rot] of [[-7.5, 0.58 + kickL], [7.5, -0.58 + kickR]]) {
      ctx.save();
      ctx.translate(lx, -12);
      ctx.rotate(rot);
      ctx.fillStyle = c.pants;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-4.2, -1, 8.4, 12.5, 4.2);
      ctx.fill();
      ctx.stroke();
      // Cute rounded shoe tip facing forward!
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(0, 10.5, 4.1, 3.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else {
    ctx.beginPath();
    ctx.roundRect(-8 + swing * 0.25, -13, 6.5, 13, 3);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(1.5 - swing * 0.25, -13, 6.5, 13, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Torso / Hoodie
  ctx.fillStyle = c.shirt;
  ctx.beginPath();
  ctx.roundRect(-12, -33, 24, 22, c.isRobot ? 4 : 8);
  ctx.fill();
  ctx.stroke();

  // Shirt accent
  ctx.fillStyle = c.accent;
  if (c.isRobot) {
    ctx.fillRect(-6, -27, 12, 8);
    ctx.strokeRect(-6, -27, 12, 8);
  } else if (c.isDogHuman) {
    // Cozy hoodie trim
    ctx.fillStyle = c.hoodieTrim;
    ctx.fillRect(-9, -32, 18, 4);
  } else {
    ctx.beginPath();
    ctx.arc(0, -23, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Arms
  ctx.fillStyle = c.shirt;
  ctx.beginPath();
  ctx.roundRect(-17, -30 - swing * 0.15, 6, 15, 3);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(11, -30 + swing * 0.15, 6, 15, 3);
  ctx.fill();
  ctx.stroke();

  // Mia's bouncy ponytail trailing behind her head!
  if (c.id === 'mia') {
    const sway = Math.sin(walkPhase) * 1.8;
    ctx.fillStyle = c.hair;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-12.5, -50);
    ctx.quadraticCurveTo(-22, -52, -23.5 + sway, -42);
    ctx.quadraticCurveTo(-23 + sway, -34.5, -17.5 + sway * 0.7, -34);
    ctx.quadraticCurveTo(-19.5 + sway * 0.4, -40.5, -13, -46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Head
  ctx.fillStyle = facingBack && !c.isRobot ? c.hair : c.skin;
  ctx.beginPath();
  if (c.isRobot) {
    ctx.roundRect(-14, -56, 28, 24, 6);
  } else {
    ctx.arc(0, -45, 14, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.stroke();

  if (facingBack) {
    // Turned away looking UP at the Galaxy Map screen!
    if (c.isRobot) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -56); ctx.lineTo(0, -64);
      ctx.stroke();
      ctx.fillStyle = '#5ce1e6';
      ctx.beginPath();
      ctx.arc(0, -66, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cool back-of-head glowing vent bar
      ctx.fillStyle = '#5ce1e6';
      ctx.fillRect(-7, -46, 14, 4);
    } else if (c.isDogHuman) {
      ctx.fillStyle = c.earColor;
      ctx.beginPath();
      ctx.ellipse(-14, -44, 5.5, 11, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(14, -44, 5.5, 11, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (c.id === 'ziggy') {
      ctx.fillStyle = c.hair;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-14.2, -48.5);
      ctx.quadraticCurveTo(-15.5, -55.8, -10.5, -58.5);
      ctx.quadraticCurveTo(-12.6, -63, -10.8, -65.5);
      ctx.quadraticCurveTo(-7.2, -63.2, -5.5, -60.8);
      ctx.quadraticCurveTo(-3.4, -66, -1.2, -68.2);
      ctx.quadraticCurveTo(1.8, -65.2, 3, -61.2);
      ctx.quadraticCurveTo(6.3, -65.8, 8.2, -66.5);
      ctx.quadraticCurveTo(9, -62.2, 8.8, -59.2);
      ctx.quadraticCurveTo(12, -61.5, 13.8, -61.4);
      ctx.quadraticCurveTo(13, -57.2, 12.2, -55);
      ctx.quadraticCurveTo(15.2, -52.5, 14.2, -48.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (c.id === 'ira') {
      drawStarPath(ctx, 7.5, -52.5, 5, 4.9, 2.2);
      ctx.fillStyle = '#ffe04d';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.lineWidth = 2.5;
    } else if (c.id === 'mia') {
      ctx.fillStyle = c.accent;
      ctx.beginPath();
      ctx.ellipse(-14, -48.5, 2.8, 3.8, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (c.isRobot) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.lineTo(0, -64);
    ctx.stroke();
    ctx.fillStyle = '#5ce1e6';
    ctx.beginPath();
    ctx.arc(0, -66, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (c.isDogHuman) {
    // Stella's floppy puppy ears
    ctx.fillStyle = c.earColor;
    ctx.beginPath();
    ctx.ellipse(-14, -44, 5.5, 11, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(14, -44, 5.5, 11, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hair tuft
    ctx.fillStyle = c.hair;
    ctx.beginPath();
    ctx.arc(0, -51, 13, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (c.id === 'ziggy') {
    // Seamless hair cap + soft chunky hair spikes made out of Ziggy's own hair!
    ctx.fillStyle = c.hair;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-14.2, -48.5);
    ctx.quadraticCurveTo(-15.5, -55.8, -10.5, -58.5);
    ctx.quadraticCurveTo(-12.6, -63, -10.8, -65.5);
    ctx.quadraticCurveTo(-7.2, -63.2, -5.5, -60.8);
    ctx.quadraticCurveTo(-3.4, -66, -1.2, -68.2);
    ctx.quadraticCurveTo(1.8, -65.2, 3, -61.2);
    ctx.quadraticCurveTo(6.3, -65.8, 8.2, -66.5);
    ctx.quadraticCurveTo(9, -62.2, 8.8, -59.2);
    ctx.quadraticCurveTo(12, -61.5, 13.8, -61.4);
    ctx.quadraticCurveTo(13, -57.2, 12.2, -55);
    ctx.quadraticCurveTo(15.2, -52.5, 14.2, -48.5);
    ctx.quadraticCurveTo(0, -51.8, -14.2, -48.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Ira's side hair locks framing her face down to her shoulders (drawn before top bangs!)
    if (c.hairLength === 'shoulder') {
      ctx.fillStyle = c.hair;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 10.6, -50.5);
        ctx.quadraticCurveTo(side * 15.8, -40, side * 15.4, -29.5);
        ctx.quadraticCurveTo(side * 13.2, -26.5, side * 11, -29.2);
        ctx.quadraticCurveTo(side * 12.4, -38.5, side * 10.2, -46.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    // Hair cap / bangs
    ctx.fillStyle = c.hair;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -49, 13.8, Math.PI * 0.96, Math.PI * 2.04);
    ctx.fill();
    ctx.stroke();
    // Ira's cute yellow star hair clip!
    if (c.id === 'ira') {
      drawStarPath(ctx, 8.6, -53.2, 5, 4.9, 2.2);
      ctx.fillStyle = '#ffe04d';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.lineWidth = 2.5;
    }
    // Mia's yellow scrunchie / hair tie holding her ponytail!
    if (c.id === 'mia') {
      ctx.fillStyle = c.accent;
      ctx.beginPath();
      ctx.ellipse(-14, -48.5, 2.8, 3.8, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Face (skip when turned around looking at the Galaxy Map!)
  if (!facingBack) {
    if (sleeping) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-4.5, -44.5, 2.7, 0.15, Math.PI - 0.15);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(5, -44.5, 2.7, 0.15, Math.PI - 0.15);
      ctx.stroke();
    } else {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(-4.5, -44, c.isRobot ? 2.8 : 2.1, 0, Math.PI * 2);
      ctx.arc(5, -44, c.isRobot ? 2.8 : 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
    // Cute nose / blush for Stella
    if (c.isDogHuman) {
      ctx.fillStyle = '#523424';
      ctx.beginPath();
      ctx.ellipse(0.5, -40.5, 2.7, 1.9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0.5, -39, 4.2, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  // Optional outdoor space helmet visor (inside base domes = NO helmet!)
  if (options.helmet) {
    ctx.fillStyle = 'rgba(180, 235, 255, 0.28)';
    ctx.strokeStyle = '#d9f4ff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -45, 18.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.ellipse(-6, -53, 5, 2.5, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Player indicator tag (skip rotation tilt when sleeping!)
  if (options.tag && !sleeping) {
    ctx.scale(facing, 1);
    ctx.font = 'bold 10px "Comic Sans MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = options.tag === 'P1' ? '#4da356' : '#4a90d9';
    ctx.beginPath();
    ctx.roundRect(-12, -83, 24, 13, 6);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.fillText(options.tag, 0, -73);
  }

  ctx.restore();
}

/**
 * IRA'S EXACT CLASSIC ALIEN SPEC:
 * - Green weird pear-shaped head
 * - Big shiny solid black oval eyes
 * - Smooth WHITE space suit (body, arms, legs)
 * - STRICTLY NO glass helmet bowl on the head!
 * - STRICTLY NO backpack!
 * - Fixed classic look (no suit color customization).
 */
export function drawClassicAlien(ctx, x, y, scale = 1, t = 0, options = {}) {
  const override = getOverrideImage('alien:classic');
  if (override) {
    drawStickerImage(ctx, override, x, y - 28 * scale, 48 * scale, 60 * scale);
    return;
  }
  const wave = options.waving ? Math.sin(t * 5.2) * 0.45 : Math.sin(t * 2.2) * 0.08;
  const bob = Math.sin(t * 3 + x * 0.02) * 1.8 * scale;

  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Soft ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2 + bob / scale, 14, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs — smooth WHITE space suit (NO backpack!)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.fillStyle = '#f7f9fc';
  ctx.beginPath();
  ctx.roundRect(-8.5, -14, 7, 14, 3.5);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(1.5, -14, 7, 14, 3.5);
  ctx.fill();
  ctx.stroke();

  // White space-suit boots
  ctx.fillStyle = '#dce3ed';
  ctx.beginPath();
  ctx.roundRect(-9.5, -4.5, 8.5, 4.8, 2.4);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(1, -4.5, 8.5, 4.8, 2.4);
  ctx.fill();
  ctx.stroke();

  // Smooth WHITE space-suit torso (body only — no helmet bowl, no backpack!)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-11.5, -35, 23, 22, 8);
  ctx.fill();
  ctx.stroke();

  // Subtle gray-silver suit seam & chest emblem (keeps it crisp white!)
  ctx.strokeStyle = '#c8d2e0';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-10, -20);
  ctx.lineTo(10, -20);
  ctx.stroke();
  ctx.fillStyle = '#e5ebf2';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, -28, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5bd669';
  ctx.beginPath();
  ctx.arc(0, -28, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Collar ring (no bowl attached!)
  ctx.fillStyle = '#dfe6f0';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, -35, 8.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Left arm (white suit)
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-16.5, -32, 6, 15, 3);
  ctx.fill();
  ctx.stroke();

  // Right arm (waves hello!)
  ctx.save();
  ctx.translate(12, -30);
  ctx.rotate(options.waving ? -2.2 + wave : 0.1 + wave);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-2.5, 0, 6, 15, 3);
  ctx.fill();
  ctx.stroke();
  // Cute green alien hand
  ctx.fillStyle = '#74e06c';
  ctx.beginPath();
  ctx.arc(0.5, 16, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Left green hand
  ctx.fillStyle = '#74e06c';
  ctx.beginPath();
  ctx.arc(-13.5, -16, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Green weird pear-shaped alien head (NO helmet bowl!)
  ctx.fillStyle = '#74e06c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, -36);
  ctx.bezierCurveTo(-11, -37, -18, -48, -16, -57);
  ctx.bezierCurveTo(-14, -67, -6, -70, 0, -70);
  ctx.bezierCurveTo(6, -70, 14, -67, 16, -57);
  ctx.bezierCurveTo(18, -48, 11, -37, 0, -36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle top highlight on green head
  ctx.fillStyle = 'rgba(205, 255, 196, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-5, -62, 5, 2.8, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // BIG shiny solid black oval eyes!
  ctx.fillStyle = '#0e0f17';
  ctx.save();
  ctx.translate(-6.5, -52);
  ctx.rotate(0.28);
  ctx.beginPath();
  ctx.ellipse(0, 0, 5.2, 7.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-1.6, -2.5, 1.5, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#0e0f17';
  ctx.save();
  ctx.translate(6.5, -52);
  ctx.rotate(-0.28);
  ctx.beginPath();
  ctx.ellipse(0, 0, 5.2, 7.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-1.6, -2.5, 1.5, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Friendly little smile
  ctx.strokeStyle = '#1f5222';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(0, -43.5, 3.6, 0.25, Math.PI - 0.25);
  ctx.stroke();

  ctx.restore();
}

/** Glowing mystery alien saucer UFO! */
export function drawUfoSaucer(ctx, x, y, scale = 1, t = 0, showBeam = false) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2.8) * 5 * scale);
  ctx.scale(scale, scale);

  if (showBeam) {
    const grad = ctx.createLinearGradient(0, 10, 0, 92);
    grad.addColorStop(0, 'rgba(92, 242, 210, 0.55)');
    grad.addColorStop(1, 'rgba(92, 242, 210, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-18, 12);
    ctx.lineTo(18, 12);
    ctx.lineTo(44, 92);
    ctx.lineTo(-44, 92);
    ctx.closePath();
    ctx.fill();
  }

  // Top dome
  ctx.fillStyle = 'rgba(130, 245, 232, 0.8)';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, -4, 22, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Main saucer disc
  ctx.fillStyle = '#d8e3ed';
  ctx.beginPath();
  ctx.ellipse(0, 4, 42, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glowing colored rim lights
  const lightCols = ['#ff78c8', '#ffe169', '#5ce1e6', '#7ef29d', '#b57cff'];
  for (let i = -2; i <= 2; i += 1) {
    const col = lightCols[(i + 2 + Math.floor(t * 4)) % lightCols.length];
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(i * 14, 7 + Math.abs(i) * -0.6, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  ctx.restore();
}

/** Chunky 6-wheel space Rover (or hovering Sky-Pod Probe on gas giants!). */
export function drawRover(ctx, x, y, scale = 1, facing = 1, t = 0, isSkyPod = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;

  if (isSkyPod) {
    const bob = Math.sin(t * 4) * 3;
    ctx.translate(0, bob);
    // Thruster flames
    ctx.fillStyle = 'rgba(105, 225, 255, 0.8)';
    ctx.beginPath();
    ctx.moveTo(-14, 8); ctx.lineTo(-10, 22 + Math.sin(t * 16) * 4); ctx.lineTo(-6, 8);
    ctx.moveTo(6, 8); ctx.lineTo(10, 22 + Math.cos(t * 16) * 4); ctx.lineTo(14, 8);
    ctx.fill();
    // Rounded cloud-probe pod
    ctx.fillStyle = '#4a90d9';
    ctx.beginPath();
    ctx.roundRect(-24, -14, 48, 24, 12);
    ctx.fill();
    ctx.stroke();
    // Bubble glass canopy
    ctx.fillStyle = 'rgba(195, 242, 255, 0.88)';
    ctx.beginPath();
    ctx.arc(4, -14, 13, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 28, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Chassis
  ctx.fillStyle = '#ffd159';
  ctx.beginPath();
  ctx.roundRect(-26, -12, 52, 18, 7);
  ctx.fill();
  ctx.stroke();

  // Blue stripe & cabin dome
  ctx.fillStyle = '#4a90d9';
  ctx.fillRect(-24, -3, 48, 5);
  ctx.fillStyle = 'rgba(180, 236, 255, 0.85)';
  ctx.beginPath();
  ctx.arc(6, -12, 13, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Antenna dish
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.moveTo(-14, -12);
  ctx.lineTo(-14, -26);
  ctx.stroke();
  ctx.fillStyle = '#ff70a6';
  ctx.beginPath();
  ctx.arc(-14, -27, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 3 chunky wheels on this side (represents 6-wheel rover!)
  for (const wx of [-17, 0, 17]) {
    ctx.fillStyle = '#383a47';
    ctx.beginPath();
    ctx.arc(wx, 8, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d9dee6';
    ctx.beginPath();
    ctx.arc(wx, 8, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawPodDoor(ctx, x, bottomY, w, h, frameColor = '#d8e3f0', doorColor = '#ffffff', accent = '#4a90d9') {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;
  ctx.fillStyle = frameColor;
  ctx.beginPath();
  ctx.roundRect(x - w / 2 - 2.5, bottomY - h - 2.5, w + 5, h + 3, [w / 2 + 2, w / 2 + 2, 2, 2]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = doorColor;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, bottomY - h, w, h, [w / 2, w / 2, 1, 1]);
  ctx.fill();
  ctx.stroke();
  // Cute round window pane
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(x, bottomY - h + 6.5, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1;
  ctx.stroke();
  // Tiny doorknob dot
  ctx.fillStyle = '#f6d453';
  ctx.beginPath();
  ctx.arc(x + w * 0.27, bottomY - h * 0.4, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Cozy hand-drawn Space Base Dome Modules (+ Sky-Pod hover thrusters for gas giants!). */
export function drawDomeModule(ctx, roomId, x, y, scale = 1, t = 0, options = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;

  // Gas giant floating Sky-Pod thrusters!
  if (options.isSkyPod) {
    ctx.fillStyle = 'rgba(98, 224, 255, 0.65)';
    ctx.beginPath();
    ctx.moveTo(-26, 4); ctx.lineTo(-18, 26 + Math.sin(t * 9 + x) * 4); ctx.lineTo(-10, 4);
    ctx.moveTo(10, 4); ctx.lineTo(18, 26 + Math.cos(t * 9 + x) * 4); ctx.lineTo(26, 4);
    ctx.fill();
    ctx.fillStyle = '#6c7b96';
    ctx.beginPath();
    ctx.roundRect(-40, -2, 80, 10, 5);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 44, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (roomId === 'solar-panel') {
    // Cozy white Solar Satellite Control Pod with a real door + tilted solar wing + dish!
    ctx.fillStyle = '#edf2f7';
    ctx.beginPath();
    ctx.roundRect(-24, -28, 48, 30, 10);
    ctx.fill();
    ctx.stroke();
    // Little satellite dish antenna on top-left
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-18, -28);
    ctx.lineTo(-24, -40);
    ctx.stroke();
    ctx.fillStyle = '#dbe7f5';
    ctx.beginPath();
    ctx.arc(-25, -43, 8, Math.PI * 0.2, Math.PI * 1.15);
    ctx.fill();
    ctx.stroke();
    // Mast to tilted glossy blue solar wing
    ctx.fillStyle = '#b9c4d1';
    ctx.fillRect(4, -46, 8, 20);
    ctx.strokeRect(4, -46, 8, 20);
    ctx.save();
    ctx.translate(4, -50);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#2d6ac4';
    ctx.beginPath();
    ctx.roundRect(-34, -13, 68, 24, 4);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#9be0ff';
    ctx.lineWidth = 1.6;
    for (let gx = -22; gx <= 22; gx += 14) {
      ctx.beginPath(); ctx.moveTo(gx, -13); ctx.lineTo(gx, 11); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-34, -1); ctx.lineTo(34, -1); ctx.stroke();
    ctx.restore();
    drawPodDoor(ctx, 0, 1, 15, 19, '#b8d7f5', '#ffffff', '#63c5ff');
    ctx.restore();
    return;
  }

  if (roomId === 'battery-tower') {
    ctx.fillStyle = '#e8ecf2';
    ctx.beginPath();
    ctx.roundRect(-24, -54, 48, 56, 8);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 2; i += 1) {
      const pulse = 0.7 + 0.3 * Math.sin(t * 4 + i);
      ctx.fillStyle = `rgba(255, 224, 77, ${pulse})`;
      ctx.fillRect(-16, -34 - i * 14, 32, 10);
      ctx.strokeRect(-16, -34 - i * 14, 32, 10);
    }
    drawPodDoor(ctx, 0, 1, 15, 19, '#ffe27a', '#f7f9fc', '#f5a623');
    ctx.restore();
    return;
  }

  if (roomId === 'ice-melter') {
    ctx.fillStyle = '#cdeeff';
    ctx.beginPath();
    ctx.roundRect(-26, -52, 52, 54, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4cb3f0';
    ctx.beginPath();
    ctx.roundRect(-22, -28, 44, 24, 10);
    ctx.fill();
    // Little steam bubbles
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-8, -38 - (t * 10 % 10), 4, 0, Math.PI * 2);
    ctx.arc(8, -36 - ((t * 10 + 5) % 10), 3.2, 0, Math.PI * 2);
    ctx.fill();
    drawPodDoor(ctx, 0, 1, 15, 19, '#8fd8ff', '#eaf8ff', '#329be6');
    ctx.restore();
    return;
  }

  // Standard Clear Glass Dome Base!
  const radius = roomId === 'hub-dome' ? 46 : 38;
  // Base deck floor
  ctx.fillStyle = '#edf1f7';
  ctx.beginPath();
  ctx.roundRect(-radius - 4, -8, radius * 2 + 8, 12, 6);
  ctx.fill();
  ctx.stroke();

  // Warm interior glow
  const glow = roomId === 'led-greenhouse'
    ? 'rgba(255, 130, 218, 0.45)'
    : roomId === 'pet-bay'
      ? 'rgba(130, 218, 255, 0.42)'
      : 'rgba(255, 238, 173, 0.48)';
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -6, radius, Math.PI, Math.PI * 2);
  ctx.fill();

  // Interior Details
  if (roomId === 'led-greenhouse') {
    // Pink/purple LED light bar!
    ctx.fillStyle = '#ff57cb';
    ctx.fillRect(-24, -33, 48, 5);
    ctx.strokeRect(-24, -33, 48, 5);
    // Rows of bright green Space Lettuce!
    const grown = options.lettuceReady ? 1.15 : 0.72;
    for (const lx of [-18, 0, 18]) {
      ctx.fillStyle = '#52c459';
      ctx.beginPath();
      ctx.arc(lx, -13, 7 * grown, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#8ef08c';
      ctx.beginPath();
      ctx.arc(lx - 2, -16, 3.5 * grown, 0, Math.PI * 2);
      ctx.fill();
    }
    if (options.lettuceReady) {
      ctx.font = 'bold 14px "Comic Sans MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff0a6';
      ctx.fillText('✨🥬!', 0, -48 + Math.sin(t * 5) * 3);
    }
  } else if (roomId === 'hub-dome') {
    // Cozy glowing map screen & tiny bunk bed
    ctx.fillStyle = '#3b82d6';
    ctx.fillRect(-16, -34, 32, 16);
    ctx.strokeRect(-16, -34, 32, 16);
    ctx.fillStyle = '#ffe57a';
    ctx.beginPath();
    ctx.arc(-6, -26, 3.5, 0, Math.PI * 2);
    ctx.arc(8, -24, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Door hatch
    ctx.fillStyle = '#c8d2de';
    ctx.beginPath();
    ctx.roundRect(-9, -20, 18, 16, 8);
    ctx.fill();
    ctx.stroke();
  } else if (roomId === 'telescope-deck') {
    // Telescope poking out top right!
    ctx.save();
    ctx.translate(10, -34);
    ctx.rotate(-0.62);
    ctx.fillStyle = '#f5f7fb';
    ctx.fillRect(-4, -6, 32, 12);
    ctx.strokeRect(-4, -6, 32, 12);
    ctx.fillStyle = '#f6d453';
    ctx.fillRect(24, -7, 6, 14);
    ctx.strokeRect(24, -7, 6, 14);
    ctx.restore();
    // Radar glow dot
    ctx.fillStyle = '#6ef2cc';
    ctx.beginPath();
    ctx.arc(-10, -18, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (roomId === 'pet-bay') {
    // Stella's blue dog bed & Robo's orange recharge station!
    ctx.fillStyle = '#4a90d9';
    ctx.beginPath();
    ctx.roundRect(-24, -17, 20, 10, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#eb8b3e';
    ctx.fillRect(6, -28, 16, 21);
    ctx.strokeRect(6, -28, 16, 21);
    ctx.fillStyle = '#5ce1e6';
    ctx.fillRect(10, -23, 8, 6);
  }

  // Crisp clear glass outline & shine
  ctx.fillStyle = 'rgba(215, 245, 255, 0.22)';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, -6, radius, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -6, radius - 6, Math.PI * 1.15, Math.PI * 1.48);
  ctx.stroke();

  // Welcoming enterable airlock door on every dome!
  if (roomId === 'hub-dome') {
    drawPodDoor(ctx, 0, -2, 17, 21, '#ffe27a', '#d7e6f5', '#68e3d6');
  } else if (roomId === 'led-greenhouse') {
    drawPodDoor(ctx, 0, -2, 15, 19, '#ff9be0', '#ffeaf8', '#52c459');
  } else if (roomId === 'telescope-deck') {
    drawPodDoor(ctx, 0, -2, 15, 19, '#f6d453', '#edf0f7', '#6ef2cc');
  } else if (roomId === 'pet-bay') {
    drawPodDoor(ctx, 0, -2, 16, 20, '#8cc8ff', '#fff0db', '#eb8b3e');
  }

  ctx.restore();
}

/** Shaded sketchbook planet orb (reused in Planet Builder preview + Size Comparator!). */
export function drawPlanetOrb(ctx, x, y, r, world, t = 0) {
  ctx.save();
  ctx.translate(x, y);

  // Back ring half
  if (world.rings) {
    ctx.save();
    ctx.rotate(-0.22);
    ctx.strokeStyle = world.ringColor || '#f5e4b8';
    ctx.lineWidth = Math.max(2, r * 0.22);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.68, r * 0.44, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Soft outer glow
  ctx.shadowColor = world.planetColor || '#70d6ff';
  ctx.shadowBlur = Math.min(24, r * 0.35);
  ctx.fillStyle = world.planetColor || '#4a90d9';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1.5, r), 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Clip stripes/craters
  if (r >= 6) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = world.accentColor || '#ffffff';
    ctx.globalAlpha = 0.52;
    ctx.beginPath();
    ctx.ellipse(-r * 0.25, -r * 0.2, r * 0.55, r * 0.16, 0.2, 0, Math.PI * 2);
    ctx.ellipse(r * 0.2, r * 0.28, r * 0.62, r * 0.2, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Gentle shadow crescent
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = '#0b0c1c';
    ctx.beginPath();
    ctx.arc(r * 0.4, r * 0.35, r * 1.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.min(3, Math.max(1.2, r * 0.06));
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Front ring half
  if (world.rings) {
    ctx.save();
    ctx.rotate(-0.22);
    ctx.strokeStyle = world.ringColor || '#f5e4b8';
    ctx.lineWidth = Math.max(2, r * 0.22);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.68, r * 0.44, 0, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/** Custom Alien Ice Cream preview cone! */
export function drawAlienIceCream(ctx, x, y, scale = 1, coneId = 'crater-waffle', scoopIds = ['moonberry'], toppingIds = ['stars'], t = 0) {
  const cone = ICE_CREAM_CONES.find((c) => c.id === coneId) || ICE_CREAM_CONES[0];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';

  // Cone / Cup
  ctx.fillStyle = cone.color;
  if (cone.id === 'nebula-cup' || cone.id === 'veggie-cup') {
    ctx.beginPath();
    ctx.moveTo(-24, 6); ctx.lineTo(24, 6); ctx.lineTo(18, 42); ctx.lineTo(-18, 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-24, 4); ctx.lineTo(24, 4); ctx.lineTo(0, 56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = cone.stripe;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-14, 22); ctx.lineTo(14, 22);
    ctx.moveTo(-8, 36); ctx.lineTo(8, 36);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
  }

  // Stacked glowing scoops!
  scoopIds.forEach((sid, idx) => {
    const sc = ICE_CREAM_SCOOPS.find((s) => s.id === sid) || ICE_CREAM_SCOOPS[0];
    const sy = -2 - idx * 24;
    ctx.fillStyle = sc.color;
    ctx.beginPath();
    ctx.arc(0, sy, 22 - idx * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = sc.dot;
    ctx.beginPath();
    ctx.arc(-7, sy - 6, 4.5, 0, Math.PI * 2);
    ctx.arc(8, sy + 2, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Floating zero-G toppings!
  const topY = -8 - (scoopIds.length - 1) * 24;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  toppingIds.forEach((tid, idx) => {
    const angle = idx * 1.3 + t * 1.8;
    const tx = Math.cos(angle) * 26;
    const ty = topY - 12 + Math.sin(angle * 1.2) * 8;
    const icon = tid === 'stars' ? '✨'
      : tid === 'rings' ? '🪐'
      : tid === 'eyeballs' ? '👁️'
      : tid === 'slime' ? '🫧'
      : tid === 'berries' ? '🫐'
      : '🥬';
    ctx.fillText(icon, tx, ty);
  });

  ctx.restore();
}
