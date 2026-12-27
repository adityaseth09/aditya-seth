import { getExpansion } from '../data/expansions.js';
import { drawCharacter, drawPlant, drawPet, drawDecoration, drawMainWell, drawStarPath } from './sprites.js';
import { getMainWellPos } from '../systems/plants.js';

export class GardenRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 800;
    this.height = 520;
    this.tileSize = 56;
    this.originX = 0;
    this.originY = 0;
    this.hoverTile = null;
    this.weatherParticles = [];
    this._seedWeatherParticles();
  }

  _seedWeatherParticles() {
    this.weatherParticles = Array.from({ length: 65 }, () => ({
      x: Math.random(),
      y: Math.random(),
      speed: 0.3 + Math.random() * 0.6,
      size: 2 + Math.random() * 3.5,
      drift: (Math.random() - 0.5) * 0.1,
    }));
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(320, Math.round(rect.width));
    const h = Math.max(240, Math.round(rect.height));
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.width = w;
    this.height = h;
  }

  computeLayout(state) {
    const exp = getExpansion(state.gardenLevel);
    const padX = 52;
    const padTop = 128; // clean clearance for top HUD + Garden Well roof/badge!
    const padBottom = 82; // clean clearance for bottom hotbar!
    const availW = Math.max(180, this.width - padX * 2);
    const availH = Math.max(140, this.height - padTop - padBottom);
    this.tileSize = Math.floor(Math.min(availW / exp.cols, availH / exp.rows, 64));
    const gridW = exp.cols * this.tileSize;
    const gridH = exp.rows * this.tileSize;
    this.originX = Math.round((this.width - gridW) / 2);
    this.originY = Math.round(padTop + (availH - gridH) / 2);
    return { exp, gridW, gridH };
  }

  screenToTile(clientX, clientY, state) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const tx = Math.floor((sx - this.originX) / this.tileSize);
    const ty = Math.floor((sy - this.originY) / this.tileSize);
    const exp = getExpansion(state.gardenLevel);
    if (tx < 0 || ty < 0 || tx >= exp.cols || ty >= exp.rows) return null;
    return { tx, ty };
  }

  render(state, runtime, timeSec, dtSec) {
    this.resize();
    const ctx = this.ctx;
    const { exp, gridW, gridH } = this.computeLayout(state);
    const ts = this.tileSize;
    const phase = state.weather.phase;

    // Warm ruled notebook paper backdrop matching ira.seth.ltd
    ctx.fillStyle = phase === 'winter' ? '#f2f7fc' : phase === 'rain' ? '#eef2f5' : '#fdfbf5';
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.strokeStyle = 'rgba(130, 165, 210, 0.22)';
    ctx.lineWidth = 1;
    for (let y = 24; y < this.height; y += 26) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }

    // Meadow border around open garden
    const borderPad = 14;
    ctx.fillStyle = phase === 'winter' ? '#dfeef7' : phase === 'sun' ? '#cfe9a6' : '#c6e3a2';
    ctx.strokeStyle = '#3c3a36';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(
      this.originX - borderPad,
      this.originY - borderPad,
      gridW + borderPad * 2,
      gridH + borderPad * 2,
      22
    );
    ctx.fill();
    ctx.stroke();

    // Inner open garden grass
    for (let r = 0; r < exp.rows; r += 1) {
      for (let c = 0; c < exp.cols; c += 1) {
        const px = this.originX + c * ts;
        const py = this.originY + r * ts;
        const checker = (r + c) % 2 === 0;
        ctx.fillStyle = phase === 'winter'
          ? (checker ? '#eef7fc' : '#e2eff8')
          : (checker ? '#bfe08e' : '#b4d883');
        ctx.fillRect(px, py, ts, ts);
      }
    }

    // Faint organic hand-drawn tile guides
    ctx.strokeStyle = 'rgba(70, 92, 52, 0.14)';
    ctx.lineWidth = 1;
    for (let r = 0; r <= exp.rows; r += 1) {
      ctx.beginPath();
      ctx.moveTo(this.originX, this.originY + r * ts);
      ctx.lineTo(this.originX + gridW, this.originY + r * ts);
      ctx.stroke();
    }
    for (let c = 0; c <= exp.cols; c += 1) {
      ctx.beginPath();
      ctx.moveTo(this.originX + c * ts, this.originY);
      ctx.lineTo(this.originX + c * ts, this.originY + gridH);
      ctx.stroke();
    }

    // Hover / placing-decor highlight
    if (this.hoverTile) {
      const hx = this.originX + this.hoverTile.tx * ts;
      const hy = this.originY + this.hoverTile.ty * ts;
      ctx.fillStyle = runtime.placingDecorId
        ? 'rgba(255, 224, 102, 0.42)'
        : 'rgba(255, 255, 255, 0.25)';
      ctx.strokeStyle = runtime.placingDecorId ? '#d48a00' : 'rgba(60,58,54,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(hx + 2, hy + 2, ts - 4, ts - 4, 8);
      ctx.fill();
      ctx.stroke();

      if (runtime.placingDecorId) {
        ctx.save();
        ctx.globalAlpha = 0.72;
        drawDecoration(ctx, runtime.placingDecorId, hx + ts / 2, hy + ts / 2, ts, timeSec, phase);
        ctx.restore();
      }
    }

    // Main Garden Well positioned above center edge
    const well = getMainWellPos(state);
    drawMainWell(ctx, this.originX + well.x * ts, this.originY + well.y * ts, ts, timeSec);

    // Depth-sorted entities (decorations, plants, pets, players!)
    const drawables = [];

    for (const d of state.decorations) {
      drawables.push({
        sortY: d.type === 'stepping-stone' || d.type === 'picnic-blanket' ? -10 : d.y + 0.5,
        draw: () => drawDecoration(
          ctx, d.type,
          this.originX + (d.x + 0.5) * ts,
          this.originY + (d.y + 0.5) * ts,
          ts, timeSec, phase
        ),
      });
    }

    for (const pl of state.plants) {
      const wobble = pl.wobbleTimer > 0
        ? Math.sin(pl.wobbleTimer * 28) * 0.16 * (pl.wobbleTimer / 0.6) * (pl.wobbleDir || 1)
        : 0;
      drawables.push({
        sortY: pl.y + 0.55,
        draw: () => {
          const px = this.originX + (pl.x + 0.5) * ts;
          const py = this.originY + (pl.y + 0.5) * ts;
          drawPlant(ctx, pl.seedId, pl.sizeLevel, pl.mutations, px, py, ts, timeSec, wobble, pl.locked);
          // Thirsty droplet icon floats cleanly ABOVE petals at every sizeLevel!
          if (pl.needsWater) {
            const dy = Math.sin(timeSec * 5 + pl.x) * 2.8;
            const dropletY = py - ts * (0.42 + pl.sizeLevel * 0.2) + dy;
            ctx.save();
            ctx.fillStyle = '#5bb8f5';
            ctx.strokeStyle = '#3c3a36';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(px, dropletY - 12);
            ctx.quadraticCurveTo(px + 6, dropletY + 2, px, dropletY + 6);
            ctx.quadraticCurveTo(px - 6, dropletY + 2, px, dropletY - 12);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        },
      });
    }

    for (const pet of state.pets) {
      drawables.push({
        sortY: pet.y + 0.15,
        draw: () => drawPet(
          ctx, pet.species,
          this.originX + pet.x * ts,
          this.originY + pet.y * ts,
          ts * 0.85, timeSec,
          { flipTimer: pet.flipTimer, facing: pet.facing }
        ),
      });
    }

    const activeKeys = state.mode === 2 ? ['p1', 'p2'] : ['p1'];
    for (const key of activeKeys) {
      const p = state.players[key];
      const pr = runtime.players[key];
      drawables.push({
        sortY: p.y + 0.25,
        draw: () => drawCharacter(
          ctx, p.characterId,
          this.originX + p.x * ts,
          this.originY + p.y * ts,
          ts * 1.02,
          {
            time: timeSec,
            moving: pr.moving,
            facing: p.facing,
            watering: pr.wateringTimer > 0,
            splashed: pr.splashedTimer > 0,
            badge: state.mode === 2 ? (key === 'p1' ? 'P1' : 'P2') : null,
          }
        ),
      });
    }

    drawables.sort((a, b) => a.sortY - b.sortY);
    for (const item of drawables) item.draw();

    // Weather FX overlay
    this._renderWeatherFX(ctx, phase, dtSec, timeSec);

    // Particles, hearts, confetti
    for (let i = runtime.particles.length - 1; i >= 0; i -= 1) {
      const pt = runtime.particles[i];
      pt.life -= dtSec;
      if (pt.life <= 0) {
        runtime.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dtSec;
      pt.y += pt.vy * dtSec;
      if (pt.gravity) pt.vy += pt.gravity * dtSec;
      // Keep hearts bright and vivid for 70% of their float before gently fading!
      const alpha = pt.kind === 'heart'
        ? Math.min(1, (pt.life / pt.maxLife) * 3.3)
        : Math.min(1, pt.life / pt.maxLife);
      const sx = this.originX + pt.x * ts;
      const sy = this.originY + pt.y * ts;
      ctx.save();
      ctx.globalAlpha = alpha;
      if (pt.kind === 'heart') {
        // Crisp hand-drawn sticker heart (white halo + ink border + vivid color!)
        const r = pt.size * 0.56;
        ctx.translate(sx, sy);
        ctx.scale(pt.scale || 1, pt.scale || 1);
        ctx.beginPath();
        ctx.moveTo(0, r * 0.78);
        ctx.bezierCurveTo(-r * 1.25, r * 0.1, -r * 1.15, -r * 0.95, 0, -r * 0.32);
        ctx.bezierCurveTo(r * 1.15, -r * 0.95, r * 1.25, r * 0.1, 0, r * 0.78);
        ctx.closePath();
        // White sticker outline so yellow/green/blue hearts POP on grass, rain & snow!
        ctx.lineWidth = 6.5;
        ctx.strokeStyle = '#fffdf8';
        ctx.stroke();
        ctx.fillStyle = pt.color || '#ff3b5c';
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = '#3c3a36';
        ctx.stroke();
        // Cute glossy shine dot
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.arc(-r * 0.36, -r * 0.25, Math.max(1.5, r * 0.16), 0, Math.PI * 2);
        ctx.fill();
      } else if (pt.kind === 'confetti') {
        ctx.translate(sx, sy);
        ctx.rotate(pt.rot + timeSec * pt.spin);
        ctx.fillStyle = pt.color;
        ctx.fillRect(-pt.size / 2, -pt.size / 3, pt.size, pt.size * 0.6);
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(sx, sy, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Floating callout text
    for (let i = runtime.floats.length - 1; i >= 0; i -= 1) {
      const fl = runtime.floats[i];
      fl.life -= dtSec;
      if (fl.life <= 0) {
        runtime.floats.splice(i, 1);
        continue;
      }
      fl.y -= dtSec * 0.55;
      const alpha = Math.min(1, (fl.life / fl.maxLife) * 1.4);
      const sx = this.originX + fl.x * ts;
      const sy = this.originY + fl.y * ts;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `bold ${fl.big ? 16 : 13}px "Comic Sans MS", "Chalkboard SE", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#fffdf8';
      ctx.strokeText(fl.text, sx, sy);
      ctx.fillStyle = fl.color || '#3c3a36';
      ctx.fillText(fl.text, sx, sy);
      ctx.restore();
    }
  }

  _renderWeatherFX(ctx, phase, dtSec, timeSec) {
    if (phase === 'rain') {
      ctx.fillStyle = 'rgba(70, 120, 180, 0.08)';
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.strokeStyle = 'rgba(72, 148, 224, 0.65)';
      ctx.lineWidth = 2;
      for (const p of this.weatherParticles) {
        p.y += p.speed * dtSec * 1.65;
        p.x -= p.speed * dtSec * 0.25;
        if (p.y > 1) {
          p.y = -0.05;
          p.x = Math.random();
        }
        if (p.x < 0) p.x = 1;
        const sx = p.x * this.width;
        const sy = p.y * this.height;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 4, sy + 13);
        ctx.stroke();
      }
    } else if (phase === 'sun') {
      const grad = ctx.createLinearGradient(0, 0, this.width * 0.8, this.height * 0.8);
      grad.addColorStop(0, 'rgba(255, 224, 96, 0.24)');
      grad.addColorStop(1, 'rgba(255, 224, 96, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      for (let i = 0; i < 10; i += 1) {
        const sx = ((i * 137 + timeSec * 18) % this.width);
        const sy = ((i * 93 + Math.sin(timeSec + i) * 20) % (this.height * 0.85)) + 30;
        drawStarPath(ctx, sx, sy, 4, 4.5, 1.8);
        ctx.fillStyle = 'rgba(255, 232, 110, 0.75)';
        ctx.fill();
      }
    } else if (phase === 'winter') {
      ctx.fillStyle = 'rgba(180, 220, 250, 0.14)';
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.strokeStyle = 'rgba(135, 185, 220, 0.5)';
      ctx.lineWidth = 1;
      for (const p of this.weatherParticles) {
        p.y += p.speed * dtSec * 0.22;
        p.x += Math.sin(timeSec * 1.3 + p.size) * 0.03 * dtSec + p.drift * dtSec;
        if (p.y > 1) {
          p.y = -0.02;
          p.x = Math.random();
        }
        if (p.x < 0) p.x = 1;
        if (p.x > 1) p.x = 0;
        const sx = p.x * this.width;
        const sy = p.y * this.height;
        ctx.beginPath();
        ctx.arc(sx, sy, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  }
}
