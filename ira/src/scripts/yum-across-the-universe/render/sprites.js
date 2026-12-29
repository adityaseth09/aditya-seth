/**
 * Crisp ink-outlined sticker sprites for Yum Across the Universe!
 * Includes:
 * - ALL 8 crew characters with Ira's exact hair specs:
 *   - Myrah (M-Y-R-A-H): ALWAYS two bouncy pigtails!
 *   - Martina: ONE big braid!
 *   - Kritu (K-R-I-T-U): ONE pigtail!
 *   - Ira: shoulder-length dark brown hair + star clip
 *   - Mia: bouncy ponytail
 *   - Ziggy: curly hair
 *   - Stella: dog-human friend (floppy ears, wagging tail!)
 *   - Robo: boxy robot (allergic to sugar -> X_X sneeze!)
 * - Visible Chef Outfits & Everyday Clothes from the Boutique!
 * - NASA Astronauts (Moon!) & Green-Head Black-Eyes White-Suit Aliens (TRAPPIST-1e!)
 * - Customizable Rocket Food Truck with player decorations!
 */
import { CHARACTER_MAP } from '../data/characters.js';
import { OUTFIT_MAP } from '../data/shop.js';

export const INK = '#2f2d38';

function drawStar(ctx, cx, cy, spikes, outerR, innerR) {
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (Math.PI / spikes) * i - Math.PI / 2;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function drawCharacter(ctx, charId, x, y, scale = 1, facing = 1, t = 0, opts = {}) {
  const c = CHARACTER_MAP[charId] || CHARACTER_MAP.ira;
  const outfit = OUTFIT_MAP[opts.outfitId || 'starter'] || OUTFIT_MAP.starter;
  const walk = opts.walkPhase || 0;
  const dizzy = Boolean(opts.dizzy);
  const bob = dizzy ? Math.sin(t * 28) * 1.6 : Math.abs(Math.sin(walk)) * 3.2 + Math.sin(t * 2.5) * 0.8;
  const swing = Math.sin(walk) * 5.2;

  ctx.save();
  ctx.translate(x + (dizzy ? Math.sin(t * 32) * 3 * scale : 0), y - bob * scale);
  ctx.scale(facing * scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Ground shadow
  ctx.fillStyle = 'rgba(20, 20, 35, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 2 + bob * 0.7, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Royal cape behind everything
  if (outfit.id === 'royal-cape') {
    const wave = Math.sin(t * 6) * 4;
    ctx.fillStyle = '#e04f4f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-10, -32);
    ctx.quadraticCurveTo(-22 + wave, -16, -20 + wave, -2);
    ctx.lineTo(14, -4);
    ctx.lineTo(10, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // ---- BACK HAIR LAYER ----
  ctx.fillStyle = c.hair;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;

  if (c.hairStyle === 'shoulder') {
    // Ira: shoulder-length flowing hair behind torso
    const sway = Math.sin(t * 2.4 + walk) * 1.1;
    ctx.beginPath();
    ctx.moveTo(-14.5, -49);
    ctx.quadraticCurveTo(-19, -38, -17.5 + sway, -27);
    ctx.quadraticCurveTo(-15.5, -23.5, -10.5, -25);
    ctx.lineTo(10.5, -25);
    ctx.quadraticCurveTo(15.5, -23.5, 17.5 + sway, -27);
    ctx.quadraticCurveTo(19, -38, 14.5, -49);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (c.hairStyle === 'two-pigtails') {
    // Myrah (M-Y-R-A-H): ALWAYS TWO bouncy pigtails!
    const bounce = Math.sin(t * 4.2 + walk) * 1.8;
    for (const side of [-1, 1]) {
      // Hair tie
      ctx.fillStyle = c.accent;
      ctx.beginPath();
      ctx.arc(side * 14, -46, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Pigtail puff
      ctx.fillStyle = c.hair;
      ctx.beginPath();
      ctx.moveTo(side * 14, -46);
      ctx.quadraticCurveTo(side * 25, -47 + bounce, side * 24, -34 + bounce);
      ctx.quadraticCurveTo(side * 21, -26 + bounce, side * 15, -31 + bounce * 0.5);
      ctx.quadraticCurveTo(side * 16, -39, side * 14, -46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (c.hairStyle === 'big-braid') {
    // Martina: ONE BIG thick braid draped cleanly off the side!
    const sway = Math.sin(t * 3 + walk) * 1.5;
    for (let i = 0; i < 4; i += 1) {
      const bx = -13 - i * 1.6 + sway * (i * 0.25);
      const by = -43 + i * 7.5;
      ctx.fillStyle = c.hair;
      ctx.beginPath();
      ctx.ellipse(bx, by, 5.8 - i * 0.35, 5.2, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Diagonal braid cross-line
      ctx.beginPath();
      ctx.moveTo(bx - 3, by - 2);
      ctx.lineTo(bx + 3, by + 2);
      ctx.stroke();
    }
    // Ribbon tie at bottom of braid!
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.arc(-18 + sway, -13, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (c.hairStyle === 'one-pigtail') {
    // Kritu (K-R-I-T-U): ONE cute bouncy pigtail!
    const sway = Math.sin(t * 3.8 + walk) * 1.8;
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.arc(-13.5, -48, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = c.hair;
    ctx.beginPath();
    ctx.moveTo(-14, -48);
    ctx.quadraticCurveTo(-26, -50 + sway, -25, -35 + sway);
    ctx.quadraticCurveTo(-23, -27 + sway, -16, -32 + sway * 0.4);
    ctx.quadraticCurveTo(-18, -40, -14, -48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (c.hairStyle === 'ponytail') {
    // Mia: bouncy ponytail
    const sway = Math.sin(t * 3.4 + walk) * 1.8;
    ctx.beginPath();
    ctx.moveTo(-12.5, -50);
    ctx.quadraticCurveTo(-23, -52, -23.5 + sway, -41);
    ctx.quadraticCurveTo(-22 + sway, -34, -17 + sway * 0.6, -34);
    ctx.quadraticCurveTo(-19, -41, -12.5, -46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Stella's wagging dog tail
  if (c.isDogHuman) {
    ctx.save();
    ctx.translate(-9, -15);
    ctx.rotate(-0.4 + Math.sin(t * 7 + walk) * 0.42);
    ctx.fillStyle = c.tailColor;
    ctx.beginPath();
    ctx.ellipse(-8, -4, 9, 4.5, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Legs
  ctx.fillStyle = outfit.id === 'cozy-overalls' ? '#f2c14e' : c.pants;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-8 + swing * 0.25, -13, 6.5, 13, 3);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(1.5 - swing * 0.25, -13, 6.5, 13, 3);
  ctx.fill();
  ctx.stroke();

  // Torso (outfit overrides shirt!)
  if (outfit.color === 'rainbow') {
    const grad = ctx.createLinearGradient(-12, -33, 12, -11);
    grad.addColorStop(0, '#ff87b2');
    grad.addColorStop(0.33, '#ffd766');
    grad.addColorStop(0.66, '#7ce0a8');
    grad.addColorStop(1, '#7ab8ff');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = outfit.color || c.shirt;
  }
  ctx.beginPath();
  ctx.roundRect(-12, -33, 24, 22, c.isRobot ? 4 : 8);
  ctx.fill();
  ctx.stroke();

  // Outfit details / Chef apron!
  if (outfit.id === 'starter' || outfit.kind === 'chef') {
    ctx.fillStyle = '#fff9ee';
    ctx.beginPath();
    ctx.roundRect(-8.5, -25, 17, 13.5, 3);
    ctx.fill();
    ctx.stroke();
    // Tiny pocket / star button
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.arc(0, -19, 2.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (outfit.id === 'cozy-overalls') {
    ctx.fillStyle = '#4a90d9';
    ctx.fillRect(-10, -32, 20, 6);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-6, -24, 2, 0, Math.PI * 2);
    ctx.arc(6, -24, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (outfit.id === 'fiesta-jacket') {
    ctx.strokeStyle = '#ffd86b';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-11, -21);
    ctx.lineTo(-5, -25);
    ctx.lineTo(0, -21);
    ctx.lineTo(5, -25);
    ctx.lineTo(11, -21);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
  } else if (outfit.id === 'space-chef') {
    ctx.fillStyle = '#4a90d9';
    ctx.beginPath();
    ctx.arc(5, -27, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (c.isRobot) {
    ctx.fillStyle = c.accent;
    ctx.fillRect(-6, -27, 12, 8);
    ctx.strokeRect(-6, -27, 12, 8);
  }

  // Arms
  ctx.fillStyle = outfit.color === 'rainbow' ? '#ffd766' : (outfit.color || c.shirt);
  ctx.beginPath();
  ctx.roundRect(-17, -30 - swing * 0.14, 6, 15, 3);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(11, -30 + swing * 0.14, 6, 15, 3);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = c.skin;
  ctx.beginPath();
  if (c.isRobot) ctx.roundRect(-14, -56, 28, 24, 6);
  else ctx.arc(0, -45, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair front crown + Stella dog ears + Robot antenna
  if (c.isRobot) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.lineTo(0, -64);
    ctx.stroke();
    ctx.fillStyle = dizzy ? '#ff5f6d' : c.accent;
    ctx.beginPath();
    ctx.arc(0, -66, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (c.isDogHuman) {
    const earWag = Math.sin(t * 4) * 0.08;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 12, -52);
      ctx.rotate(side * (0.28 + earWag));
      ctx.fillStyle = c.earColor;
      ctx.beginPath();
      ctx.ellipse(side * 2, 9, 5.2, 10.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = c.hair;
    ctx.beginPath();
    ctx.arc(0, -47, 13.8, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
    ctx.stroke();
  } else if (c.hairStyle === 'curly') {
    ctx.fillStyle = c.hair;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.arc(i * 5.2, -56 + Math.abs(i) * 2.2, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = c.hair;
    ctx.beginPath();
    ctx.arc(0, -46.5, 14.3, Math.PI * 0.98, Math.PI * 2.02);
    ctx.quadraticCurveTo(6, -50, 0, -52);
    ctx.quadraticCurveTo(-7, -49, -14.3, -46.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (c.id === 'ira') {
      drawStar(ctx, 8, -52, 5, 4.4, 2);
      ctx.fillStyle = '#ffe04d';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.lineWidth = 2.4;
    }
  }

  // Face (Robo gets X_X when dizzy/allergic!)
  if (dizzy || (c.isRobot && opts.allergic)) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    for (const ex of [-5.2, 5.2]) {
      ctx.beginPath();
      ctx.moveTo(ex - 2.6, -47);
      ctx.lineTo(ex + 2.6, -42);
      ctx.moveTo(ex + 2.6, -47);
      ctx.lineTo(ex - 2.6, -42);
      ctx.stroke();
    }
    ctx.fillStyle = '#ff6b78';
    ctx.beginPath();
    ctx.arc(0, -37.5, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-4.6, -44.5, 2.2, 0, Math.PI * 2);
    ctx.arc(4.6, -44.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-5.2, -45.3, 0.75, 0, Math.PI * 2);
    ctx.arc(4, -45.3, 0.75, 0, Math.PI * 2);
    ctx.fill();
    if (c.isDogHuman) {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(0, -41.5, 2.1, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Rosy cheeks
    ctx.fillStyle = 'rgba(240, 120, 145, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-8.5, -41.2, 2.8, 1.6, 0, 0, Math.PI * 2);
    ctx.ellipse(8.5, -41.2, 2.8, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Smile
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    if (c.isRobot) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(-5.5, -40, 11, 3.6);
      ctx.strokeRect(-5.5, -40, 11, 3.6);
    } else {
      ctx.beginPath();
      ctx.arc(0, -41.5, 4, 0.16 * Math.PI, 0.84 * Math.PI);
      ctx.stroke();
    }
    // Cute sleek blue glasses (Martina!) — centered cleanly over eyes with subtle lens shine
    if (c.glassesColor) {
      ctx.save();
      ctx.strokeStyle = c.glassesColor;
      ctx.lineWidth = 1.9;
      ctx.fillStyle = 'rgba(185, 228, 255, 0.16)';
      // Left & right rounded-rectangle lenses
      ctx.beginPath(); ctx.roundRect(-9.2, -48.1, 7.6, 6.2, 2.2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(1.6, -48.1, 7.6, 6.2, 2.2); ctx.fill(); ctx.stroke();
      // Tiny nose bridge
      ctx.beginPath(); ctx.moveTo(-1.6, -45.2); ctx.lineTo(1.6, -45.2); ctx.stroke();
      // Tiny diagonal sheen inside each lens
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-7.6, -46.8); ctx.lineTo(-5.8, -45);
      ctx.moveTo(3.2, -46.8); ctx.lineTo(5.0, -45);
      ctx.stroke();
      ctx.restore();
    }
  }

  // ---- OUTFIT HATS ----
  if (outfit.hat === 'chef' || outfit.hat === 'chef-star' || outfit.id === 'starter') {
    const hatColor = outfit.hat === 'chef-star' ? '#fff3b8' : '#ffffff';
    const isStarter = outfit.id === 'starter';
    ctx.fillStyle = hatColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    const bandY = isStarter ? -59 : -63;
    const bandH = isStarter ? 7 : 10;
    ctx.beginPath();
    ctx.roundRect(-10.5, bandY, 21, bandH, 3);
    ctx.fill();
    ctx.stroke();
    const cy = isStarter ? -62 : -69;
    const puffs = isStarter ? [[-5.5, 5.2], [0, 6.4], [5.5, 5.2]] : [[-7, 6.5], [0, 8], [7, 6.5]];
    for (const [dx, r] of puffs) {
      ctx.beginPath();
      ctx.arc(dx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (outfit.hat === 'chef-star') {
      drawStar(ctx, 0, cy, 5, 4.8, 2.2);
      ctx.fillStyle = '#ff8ec7';
      ctx.fill();
      ctx.stroke();
    }
  } else if (outfit.hat === 'crown') {
    ctx.fillStyle = '#f6d453';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-10, -56);
    ctx.lineTo(-10, -67);
    ctx.lineTo(-4, -61);
    ctx.lineTo(0, -69);
    ctx.lineTo(4, -61);
    ctx.lineTo(10, -67);
    ctx.lineTo(10, -56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (outfit.hat === 'antennae') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-6, -56); ctx.lineTo(-11, -68 + Math.sin(t * 5) * 2);
    ctx.moveTo(6, -56); ctx.lineTo(11, -68 - Math.sin(t * 5) * 2);
    ctx.stroke();
    ctx.fillStyle = '#73f2a0';
    ctx.beginPath();
    ctx.arc(-11, -69 + Math.sin(t * 5) * 2, 3.6, 0, Math.PI * 2);
    ctx.arc(11, -69 - Math.sin(t * 5) * 2, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (outfit.hat === 'party') {
    ctx.fillStyle = '#ff7fb8';
    ctx.beginPath();
    ctx.moveTo(-9, -56); ctx.lineTo(0, -73); ctx.lineTo(9, -56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f6d453';
    ctx.beginPath(); ctx.arc(0, -74, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (outfit.hat === 'flower' || outfit.hat === 'sakura') {
    ctx.fillStyle = outfit.hat === 'sakura' ? '#ff9ec4' : '#ffe04d';
    ctx.beginPath(); ctx.arc(9, -56, 4.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(9, -56, 1.8, 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore();
}

/**
 * TRAPPIST-1e Alien (matches Planet Odyssey Explorers! lore):
 * Green head, big oval black eyes, white space suit — NO helmet bowl, NO backpack!
 */
export function drawAlien(ctx, x, y, scale = 1, t = 0, mood = 'happy') {
  const bob = mood === 'cheer' ? Math.abs(Math.sin(t * 9)) * 12 : Math.sin(t * 3 + x * 0.03) * 2;
  ctx.save();
  ctx.translate(x, y - bob * scale);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2 + bob * 0.7, 14, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs (white suit)
  ctx.fillStyle = '#f4f7fa';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.roundRect(-7, -12, 5.8, 12, 3); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(1.2, -12, 5.8, 12, 3); ctx.fill(); ctx.stroke();

  // White suit torso
  ctx.fillStyle = '#f4f7fa';
  ctx.beginPath(); ctx.roundRect(-10.5, -31, 21, 20, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#58d68d';
  ctx.beginPath(); ctx.arc(0, -21, 3.8, 0, Math.PI * 2); ctx.fill();

  // Arms
  const armUp = mood === 'cheer' ? -14 : 0;
  ctx.fillStyle = '#f4f7fa';
  ctx.beginPath(); ctx.roundRect(-15.5, -28 + armUp, 5.2, 13, 2.6); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(10.3, -28 + armUp, 5.2, 13, 2.6); ctx.fill(); ctx.stroke();

  // Classic green head (no helmet bowl!)
  ctx.fillStyle = '#73de7b';
  ctx.beginPath();
  ctx.ellipse(0, -45, 13, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Big black oval eyes
  ctx.fillStyle = '#15141c';
  ctx.beginPath(); ctx.ellipse(-5.2, -45.5, 4.2, 5.8, 0.18, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(5.2, -45.5, 4.2, 5.8, -0.18, 0, Math.PI * 2); ctx.fill();
  // Cute shine dots
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(-6.3, -47.6, 1.3, 0, Math.PI * 2); ctx.arc(4.1, -47.6, 1.3, 0, Math.PI * 2); ctx.fill();

  // Mouth (happy / cheer / spit!)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  if (mood === 'spit') {
    ctx.fillStyle = '#2f2d38';
    ctx.beginPath(); ctx.ellipse(0, -36, 4, 3, 0, 0, Math.PI * 2); ctx.fill();
    // Little funny spit droplet arc!
    ctx.fillStyle = '#7cf2ff';
    const d = (t * 45) % 24;
    ctx.beginPath(); ctx.arc(d, -36 - Math.sin((d / 24) * Math.PI) * 10, 3, 0, Math.PI * 2); ctx.fill();
  } else if (mood === 'cheer') {
    ctx.fillStyle = '#ff6b8b';
    ctx.beginPath(); ctx.arc(0, -37.5, 4.2, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(0, -38.5, 3.2, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  ctx.restore();
}

/** NASA Astronaut customer for the Moon & Mars stops! */
export function drawAstronaut(ctx, x, y, scale = 1, t = 0) {
  const float = Math.sin(t * 2.2 + x * 0.02) * 3.5;
  ctx.save();
  ctx.translate(x, y - 4 - float);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Backpack
  ctx.fillStyle = '#d8dee8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.roundRect(-14, -33, 28, 19, 5); ctx.fill(); ctx.stroke();

  // Legs
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath(); ctx.roundRect(-8, -13, 6.5, 13, 3); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(1.5, -13, 6.5, 13, 3); ctx.fill(); ctx.stroke();

  // Suit torso
  ctx.beginPath(); ctx.roundRect(-11.5, -32, 23, 21, 7); ctx.fill(); ctx.stroke();
  // NASA red/blue stripe
  ctx.fillStyle = '#e04f4f'; ctx.fillRect(-6, -24, 5, 4);
  ctx.fillStyle = '#4a90d9'; ctx.fillRect(1, -24, 5, 4);

  // Arms waving
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath(); ctx.roundRect(-17, -29, 5.5, 13, 2.8); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(11.5, -32 + Math.sin(t * 4) * 3, 5.5, 13, 2.8); ctx.fill(); ctx.stroke();

  // Helmet + gold reflective visor
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath(); ctx.arc(0, -45, 14.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  const vg = ctx.createLinearGradient(-10, -52, 10, -39);
  vg.addColorStop(0, '#ffd86b');
  vg.addColorStop(0.55, '#f0a630');
  vg.addColorStop(1, '#c46c1d');
  ctx.fillStyle = vg;
  ctx.beginPath(); ctx.roundRect(-10.5, -51.5, 21, 13, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath(); ctx.ellipse(-5, -48.5, 4, 2, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Friendly local Earth customer wearing place accent colors! */
export function drawEarthCustomer(ctx, x, y, scale = 1, t = 0, accent = '#4a90d9', idx = 0) {
  const skinColors = ['#f6d2b6', '#e0ac80', '#c78c60', '#8d5837', '#f0c4a0'];
  const hairColors = ['#2f211c', '#5e3b24', '#1d1c24', '#7a4d2c', '#3c2e28'];
  const bob = Math.sin(t * 2.8 + idx) * 1.4;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(0, 2, 13, 4, 0, 0, Math.PI * 2); ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.fillStyle = '#475569';
  ctx.beginPath(); ctx.roundRect(-6.5, -12, 5.5, 12, 2.5); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(1, -12, 5.5, 12, 2.5); ctx.fill(); ctx.stroke();

  ctx.fillStyle = accent;
  ctx.beginPath(); ctx.roundRect(-10.5, -31, 21, 20, 7); ctx.fill(); ctx.stroke();

  ctx.fillStyle = skinColors[idx % skinColors.length];
  ctx.beginPath(); ctx.arc(0, -43, 12.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = hairColors[idx % hairColors.length];
  ctx.beginPath(); ctx.arc(0, -45, 12.8, Math.PI * 1.02, Math.PI * 1.98); ctx.fill(); ctx.stroke();

  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(-4.2, -43, 1.9, 0, Math.PI * 2); ctx.arc(4.2, -43, 1.9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -40, 3.2, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.restore();
}

/**
 * Ira's ROCKET FOOD TRUCK — displays every bought & placed Truck Decoration!
 */
export function drawRocketTruck(ctx, x, y, w, h, placedDecor = [], t = 0, dietMode = 'all', placeLabel = '') {
  const has = (id) => placedDecor.includes(id);

  ctx.save();
  ctx.translate(x, y);

  // Welcome mat
  if (has('cozy-rug')) {
    ctx.fillStyle = '#e05b5b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(w * 0.24, h - 6, w * 0.56, 16, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd86b';
    ctx.fillRect(w * 0.30, h - 2, w * 0.44, 6);
  }

  // Thruster flames on the left tail!
  const flick = 10 + Math.sin(t * 22) * 5;
  ctx.fillStyle = has('glitter-trail') ? '#ff7fd8' : '#ff9f43';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.48);
  ctx.lineTo(-22 - flick, h * 0.62);
  ctx.lineTo(0, h * 0.78);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = has('glitter-trail') ? '#7cf2ff' : '#ffe04d';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.56);
  ctx.lineTo(-10 - flick * 0.5, h * 0.63);
  ctx.lineTo(0, h * 0.72);
  ctx.closePath();
  ctx.fill();

  // Wheels
  for (const wx of [w * 0.22, w * 0.78]) {
    ctx.fillStyle = '#363442';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(wx, h - 4, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(wx, h - 4, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Truck body (rocket shaped nose on right!)
  ctx.fillStyle = '#fff9ee';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(0, 0, w * 0.88, h - 10, 22);
  ctx.fill();
  ctx.stroke();

  // Rocket nose cone on right
  ctx.fillStyle = '#e04f4f';
  ctx.beginPath();
  ctx.moveTo(w * 0.84, 6);
  ctx.quadraticCurveTo(w * 1.08, h * 0.45, w * 0.84, h - 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Porthole window on nose
  ctx.fillStyle = '#9be8ff';
  ctx.beginPath(); ctx.arc(w * 0.91, h * 0.44, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Accent stripe
  ctx.fillStyle = dietMode === 'no-meat' ? '#5eaa61' : dietMode === 'no-veg' ? '#e04f4f' : '#9a6fd0';
  ctx.fillRect(4, h * 0.70, w * 0.82, 12);

  // Serving window
  ctx.fillStyle = '#242336';
  ctx.beginPath(); ctx.roundRect(w * 0.14, h * 0.24, w * 0.56, h * 0.36, 10); ctx.fill(); ctx.stroke();
  // Warm interior glow
  ctx.fillStyle = '#ffefc2';
  ctx.fillRect(w * 0.16, h * 0.27, w * 0.52, h * 0.29);

  // Counter shelf
  ctx.fillStyle = '#d49a52';
  ctx.beginPath(); ctx.roundRect(w * 0.11, h * 0.56, w * 0.62, 12, 5); ctx.fill(); ctx.stroke();

  // Pink LED Herb Box
  if (has('space-plant')) {
    ctx.fillStyle = '#ff87d5';
    ctx.fillRect(w * 0.15, h * 0.46, 26, 11);
    ctx.strokeRect(w * 0.15, h * 0.46, 26, 11);
    ctx.fillStyle = '#53cc6b';
    ctx.beginPath(); ctx.arc(w * 0.18, h * 0.45, 6, 0, Math.PI * 2); ctx.arc(w * 0.22, h * 0.44, 7, 0, Math.PI * 2); ctx.fill();
  }

  // Boba jar
  if (has('boba-stand')) {
    ctx.fillStyle = '#b9f5a6';
    ctx.beginPath(); ctx.roundRect(w * 0.57, h * 0.42, 16, 15, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2f2d38';
    ctx.fillRect(w * 0.60, h * 0.52, 3, 3);
    ctx.fillRect(w * 0.66, h * 0.52, 3, 3);
  }

  // Awning stripes
  const stripeCount = 7;
  const awW = (w * 0.62) / stripeCount;
  const rainbow = ['#e04f4f', '#ef8f4a', '#f2c14e', '#5eaa61', '#4a90d9', '#9a6fd0', '#e07fb0'];
  for (let i = 0; i < stripeCount; i += 1) {
    ctx.fillStyle = has('rainbow-awning') ? rainbow[i % 7] : (i % 2 === 0 ? '#e04f4f' : '#fffdf8');
    ctx.beginPath();
    ctx.roundRect(w * 0.11 + i * awW, h * 0.17, awW + 1, 20, [4, 4, 8, 8]);
    ctx.fill();
    ctx.stroke();
  }

  // Starlight fairy lights!
  if (has('fairy-lights')) {
    for (let i = 0; i < 6; i += 1) {
      const lx = w * 0.14 + i * (w * 0.105);
      const glow = 0.6 + 0.4 * Math.sin(t * 5 + i);
      ctx.fillStyle = `rgba(255, 224, 77, ${glow})`;
      ctx.beginPath(); ctx.arc(lx, h * 0.28 + (i % 2) * 3, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff9c4';
      ctx.beginPath(); ctx.arc(lx, h * 0.28 + (i % 2) * 3, 2.8, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Roof banner sign: YUM!
  ctx.fillStyle = '#4a2b7a';
  ctx.beginPath(); ctx.roundRect(w * 0.14, -22, w * 0.54, 24, 9); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe04d';
  ctx.font = 'bold 13px "Chalkboard SE", "Comic Sans MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(dietMode === 'no-meat' ? '🌱 VEGGIE MODE' : dietMode === 'no-veg' ? '🍖 MEAT MODE' : (placeLabel || 'YUM TRUCK!'), w * 0.41, -10);

  // Giant Chef Hat Sign
  if (has('chef-crown')) {
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath(); ctx.arc(w * 0.78, -14, 11, 0, Math.PI * 2); ctx.arc(w * 0.73, -9, 8, 0, Math.PI * 2); ctx.arc(w * 0.83, -9, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Alien neon sign
  if (has('alien-neon')) {
    ctx.fillStyle = '#241b40';
    ctx.beginPath(); ctx.roundRect(w * 0.72, h * 0.26, 30, 20, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#62f2a7';
    ctx.font = '14px sans-serif';
    ctx.fillText('👽', w * 0.72 + 15, h * 0.26 + 10);
  }

  // NASA pennant
  if (has('moon-flag')) {
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(w * 0.08, 0); ctx.lineTo(w * 0.08, -32); ctx.stroke();
    ctx.fillStyle = '#4a90d9';
    ctx.beginPath(); ctx.moveTo(w * 0.08, -32); ctx.lineTo(w * 0.20, -24 + Math.sin(t * 5) * 2); ctx.lineTo(w * 0.08, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Disco ball!
  if (has('disco-ball')) {
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(w * 0.42, 0); ctx.lineTo(w * 0.42, h * 0.22); ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath(); ctx.arc(w * 0.42, h * 0.24, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  ctx.restore();
}
