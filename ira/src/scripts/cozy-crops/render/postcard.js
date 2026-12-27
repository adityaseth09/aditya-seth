import { getBestShowcasePlant } from '../systems/plants.js';
import { getStickerProgress, stampSticker } from '../state/stickers.js';

/**
 * Generates a downloadable PNG Garden Postcard with a masking-tape notebook frame,
 * rarest/biggest crop flex banner, sticker count, and "Play at ira.seth.ltd" footer!
 */
export function downloadGardenPostcard(liveCanvas, state, events) {
  const outW = 1000;
  const outH = 740;
  const c = document.createElement('canvas');
  c.width = outW;
  c.height = outH;
  const ctx = c.getContext('2d');

  // Ruled notebook postcard background
  ctx.fillStyle = '#fdfbf5';
  ctx.fillRect(0, 0, outW, outH);
  ctx.strokeStyle = 'rgba(130, 165, 210, 0.28)';
  ctx.lineWidth = 1.5;
  for (let y = 28; y < outH; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(outW, y);
    ctx.stroke();
  }

  // Outer ink border
  ctx.strokeStyle = '#3c3a36';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(18, 18, outW - 36, outH - 36, 22);
  ctx.stroke();

  // Header: rainbow title
  const title = 'Cozy Crops — My Garden!';
  const colors = ['#e04a4a', '#51a351', '#8b5cc4', '#eb8b3e', '#4a90d9', '#df6aa8'];
  ctx.font = 'bold 42px "Comic Sans MS", "Chalkboard SE", sans-serif';
  ctx.textBaseline = 'middle';
  const totalW = ctx.measureText(title).width;
  let cx = (outW - totalW) / 2;
  ctx.textAlign = 'left';
  for (let i = 0; i < title.length; i += 1) {
    const ch = title[i];
    const cw = ctx.measureText(ch).width;
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#3c3a36';
    ctx.strokeText(ch, cx, 70);
    ctx.fillStyle = ch === ' ' ? 'transparent' : colors[i % colors.length];
    ctx.fillText(ch, cx, 70);
    cx += cw;
  }

  // Embedded live garden snapshot frame
  const snapX = 56;
  const snapY = 116;
  const snapW = outW - 112;
  const snapH = 470;
  ctx.fillStyle = '#3c3a36';
  ctx.beginPath();
  ctx.roundRect(snapX + 8, snapY + 8, snapW, snapH, 16);
  ctx.fill();

  ctx.fillStyle = '#fffdf8';
  ctx.strokeStyle = '#3c3a36';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(snapX, snapY, snapW, snapH, 16);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(snapX + 8, snapY + 8, snapW - 16, snapH - 16, 12);
  ctx.clip();
  const scale = Math.max((snapW - 16) / liveCanvas.width, (snapH - 16) / liveCanvas.height);
  const dw = liveCanvas.width * scale;
  const dh = liveCanvas.height * scale;
  ctx.drawImage(liveCanvas, snapX + (snapW - dw) / 2, snapY + (snapH - dh) / 2, dw, dh);
  ctx.restore();

  // Translucent yellow masking tape strips on top corners!
  drawTape(ctx, snapX + 26, snapY - 12, -0.3);
  drawTape(ctx, snapX + snapW - 26, snapY - 12, 0.3);

  // Flex banner spotlighting rarest / biggest plant!
  const best = getBestShowcasePlant(state);
  const bannerText = best
    ? `Home of a ${best.label}!`
    : 'Freshly planted & growing cozy!';
  ctx.fillStyle = '#ffe57f';
  ctx.strokeStyle = '#3c3a36';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(76, 608, outW - 152, 54, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3c3a36';
  ctx.font = 'bold 25px "Comic Sans MS", "Chalkboard SE", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(bannerText, outW / 2, 636);

  // Footer: Sticker count + "Play at ira.seth.ltd"
  const st = stampSticker(state, 'moment:postcard');
  if (st && events?.onSticker) events.onSticker(st);
  const { earned, total } = getStickerProgress(state);

  ctx.fillStyle = '#5c5a55';
  ctx.font = 'bold 21px "Comic Sans MS", "Chalkboard SE", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`📖 ${earned} / ${total} Stickers   •   🪙 ${state.coins} Coins`, 56, 694);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#4a90d9';
  ctx.fillText('Play at ira.seth.ltd', outW - 56, 694);

  const link = document.createElement('a');
  link.download = 'cozy-crops-postcard.png';
  link.href = c.toDataURL('image/png');
  link.click();

  if (events?.emitToast) events.emitToast('📸 Saved your Garden Postcard!');
  if (events?.playSound) events.playSound('pop');
  if (events?.saveSoon) events.saveSoon();
}

function drawTape(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = 'rgba(255, 232, 128, 0.78)';
  ctx.strokeStyle = 'rgba(60, 58, 54, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.fillRect(-44, -14, 88, 28);
  ctx.strokeRect(-44, -14, 88, 28);
  ctx.restore();
}
