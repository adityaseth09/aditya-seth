/**
 * The five playable characters, drawn as crayon stick figures
 * straight from Ira's sketches:
 * Mia, Ziggy, Stella (Ira's dog!), Robo (allergic to sugar!), and Ira!
 */
import { sketchCircle, sketchLine, sketchRect, boil, hash, INK } from "./draw";

export type CharKind = "girl" | "boy" | "dog" | "cat" | "robot" | "ira" | "myrah" | "martina" | "kritu";

export interface CharacterDef {
  id: string;
  name: string;
  kind: CharKind;
  hair: string;
  clothes: string;
  skin?: string;
  glassesColor?: string;
}

export const CHARACTERS: CharacterDef[] = [
  { id: "mia", name: "Mia", kind: "girl", hair: "#7a4a1f", clothes: "#e07fb0" },
  { id: "ziggy", name: "Ziggy", kind: "boy", hair: "#3b3a36", clothes: "#4a90d9" },
  { id: "stella", name: "Stella", kind: "dog", hair: "#ef8f4a", clothes: "#f2c14e" },
  { id: "robo", name: "Robo", kind: "robot", hair: "#9a6fd0", clothes: "#5eaa61" },
  { id: "ira", name: "Ira", kind: "ira", hair: "#3b2a1e", clothes: "#9a6fd0" },
];

/** Ira's friends — revealed when you click Expand inside the Crew modal (and starring in Yum Across the Universe!). */
export const IRA_FRIENDS: CharacterDef[] = [
  { id: "myrah", name: "Myrah", kind: "myrah", hair: "#1f1716", clothes: "#9a6fd0", glassesColor: "#9c2b7a" },
  { id: "martina", name: "Martina", kind: "martina", hair: "#a8844c", clothes: "#eb8b3e", glassesColor: "#3a86e8" },
  { id: "kritu", name: "Kritu", kind: "kritu", hair: "#261b18", clothes: "#28b8b0", skin: "#cf9768" },
];

/** Helper to look up a character by ID (maps legacy "whiskers" to "stella"). */
export function findCharacter(id: string | null | undefined): CharacterDef {
  if (id === "whiskers") return CHARACTERS[2];
  return (
    (id ? CHARACTERS.find((c) => c.id === id) ?? IRA_FRIENDS.find((c) => c.id === id) : undefined) ??
    CHARACTERS[0]
  );
}

export type Pose = "idle" | "run" | "jump" | "fall" | "cheer" | "dizzy";

export interface CharOptions {
  /** equipped outfit id (cape | crown | party | bowtie | wings | helmet | shades | socks) */
  outfit?: string | null;
  /** selected dance id for the level-clear celebration (twirl | wiggle | stars | moonwalk | robot | backflip) */
  dance?: string | null;
  /** Robo's X_X sugar allergy / dizzy state */
  allergic?: boolean;
  /** Speedy motion trail when boosted by Energy Bar or Sugar Rush */
  speedy?: boolean;
  /** Slow / sleepy sugar crash state */
  slowed?: boolean;
}

/**
 * Draw a character. (cx, footY) is the center-bottom pivot point.
 * facing: 1 = right, -1 = left. t = seconds for animation.
 */
export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  def: CharacterDef,
  cx: number,
  footY: number,
  pose: Pose,
  facing: number,
  t: number,
  scale = 1,
  opts: CharOptions = {},
): void {
  const f = boil(t);
  const seed = def.id.charCodeAt(0) * 31 + 7;
  const s = scale;

  // celebration dance transforms (wrap the whole drawing)
  if (pose === "cheer" && opts.dance) {
    ctx.save();
    if (opts.dance === "twirl") {
      ctx.translate(cx, footY);
      ctx.rotate(t * 5);
      ctx.translate(-cx, -footY);
    } else if (opts.dance === "wiggle") {
      ctx.translate(Math.sin(t * 10) * 8, 0);
      ctx.rotate(Math.sin(t * 10) * 0.08);
    } else if (opts.dance === "stars") {
      ctx.translate(0, -Math.abs(Math.sin(t * 5)) * 36);
    } else if (opts.dance === "moonwalk") {
      // glide smoothly backwards with a cool lean
      ctx.translate(-Math.sin(t * 2.5) * 26, 0);
      ctx.rotate(0.1);
    } else if (opts.dance === "robot") {
      // snap between poses a few times a second, like a robot
      const step = Math.floor(t * 4) % 4;
      ctx.translate(step === 1 || step === 3 ? 10 : -6, step === 2 ? -6 : 0);
      ctx.rotate(step === 1 ? 0.12 : step === 3 ? -0.12 : 0);
    } else if (opts.dance === "backflip") {
      // a full flip around the middle of the body
      ctx.translate(cx, footY - 20 * s);
      ctx.rotate(t * 7);
      ctx.translate(-cx, -(footY - 20 * s));
    }
  }

  // dizzy / allergic wobble transform
  const isDizzy = pose === "dizzy" || Boolean(opts.allergic);
  if (isDizzy) {
    ctx.save();
    ctx.translate(Math.sin(t * 24) * 3 * s, 0);
  }

  // speedy motion lines behind the character when boosted
  if (opts.speedy) {
    for (let i = 0; i < 3; i++) {
      const ly = footY - (8 + i * 11) * s;
      const lx = cx - facing * (12 + i * 5) * s;
      const len = (10 + ((Math.floor(t * 12) + i) % 3) * 5) * s;
      sketchLine(ctx, lx, ly, lx - facing * len, ly, seed + 60 + i, f, 0.8, "#f2c14e", 2.5);
    }
  }

  const bodyTop = footY - 26 * s;

  // cape (worn behind everything, waving in the wind)
  if (opts.outfit === "cape") {
    const shoulderY = bodyTop - 14 * s;
    const wave = Math.sin(t * 6) * 4 * s;
    ctx.beginPath();
    ctx.moveTo(cx - 4 * s * facing, shoulderY);
    ctx.lineTo(cx - 18 * s * facing + wave, shoulderY + 22 * s + wave);
    ctx.lineTo(cx - 2 * s * facing, shoulderY + 20 * s);
    ctx.closePath();
    ctx.fillStyle = "#e04f4f";
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // flutter wings (behind everything, flapping faster when you move)
  if (opts.outfit === "wings") {
    const shoulderY = bodyTop - 15 * s;
    const flapSpeed = pose === "run" || pose === "jump" ? 14 : 5;
    const flap = Math.sin(t * flapSpeed) * 0.5;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(cx - 2 * s * facing, shoulderY);
      ctx.rotate(side * (0.5 + flap) * (facing === 1 ? 1 : -1));
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-14 * s * side, -12 * s, -20 * s * side, 2 * s);
      ctx.quadraticCurveTo(-12 * s * side, 4 * s, 0, 8 * s);
      ctx.closePath();
      ctx.fillStyle = side === 1 ? "#f2c14e" : "#efb53e";
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }
  const headR = 8 * s;
  const headCy = bodyTop - headR - 2 * s;

  const swing = pose === "run" ? Math.sin(t * 14) : 0;
  const bob = pose === "idle" ? Math.sin(t * 2.4) * 1.2 : 0;

  // legs
  if (pose === "jump" || pose === "cheer") {
    sketchLine(ctx, cx, bodyTop, cx - 7 * s * facing, footY - 4 * s, seed + 1, f, 1.2);
    sketchLine(ctx, cx, bodyTop, cx + 6 * s * facing, footY - 2 * s, seed + 2, f, 1.2);
  } else if (pose === "fall") {
    sketchLine(ctx, cx, bodyTop, cx - 6 * s, footY - 8 * s, seed + 1, f, 1.2);
    sketchLine(ctx, cx, bodyTop, cx + 8 * s, footY - 6 * s, seed + 2, f, 1.2);
  } else {
    sketchLine(ctx, cx, bodyTop, cx - 6 * s * facing + swing * 5 * s, footY, seed + 1, f, 1.2);
    sketchLine(ctx, cx, bodyTop, cx + 6 * s * facing - swing * 5 * s, footY, seed + 2, f, 1.2);
  }

  // body / clothes
  if (
    def.kind === "girl" ||
    def.kind === "ira" ||
    def.kind === "myrah" ||
    def.kind === "martina" ||
    def.kind === "kritu"
  ) {
    // dress: triangle from shoulders widening to hips
    ctx.beginPath();
    ctx.moveTo(cx - 3 * s, bodyTop - 16 * s);
    ctx.lineTo(cx + 3 * s, bodyTop - 16 * s);
    ctx.lineTo(cx + 10 * s, bodyTop + bob);
    ctx.lineTo(cx - 10 * s, bodyTop + bob);
    ctx.closePath();
    ctx.fillStyle = def.clothes;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (def.kind === "robot") {
    sketchRect(ctx, cx - 7 * s, bodyTop - 16 * s, 14 * s, 16 * s, def.clothes, seed + 5, f, 1.2);
  } else {
    sketchRect(ctx, cx - 7 * s, bodyTop - 16 * s, 14 * s, 10 * s, def.clothes, seed + 5, f, 1.2);
    if (def.kind === "boy") {
      sketchRect(ctx, cx - 7 * s, bodyTop - 6 * s, 14 * s, 6 * s, "#8bb8e8", seed + 6, f, 1.2);
    }
    if (def.kind === "dog") {
      // Stella's "0" collar tag / shirt badge from Ira's sketch
      sketchCircle(ctx, cx, bodyTop - 11 * s, 2.6 * s, "#ffffff", seed + 6, f, 0.5, INK);
    }
  }

  // arms
  const armY = bodyTop - 13 * s;
  if (pose === "cheer") {
    sketchLine(ctx, cx - 5 * s, armY, cx - 11 * s, armY - 12 * s, seed + 3, f, 1.2);
    sketchLine(ctx, cx + 5 * s, armY, cx + 11 * s, armY - 12 * s, seed + 4, f, 1.2);
  } else if (isDizzy) {
    sketchLine(ctx, cx - 5 * s, armY, cx - 11 * s, armY + Math.sin(t * 18) * 5 * s, seed + 3, f, 1.2);
    sketchLine(ctx, cx + 5 * s, armY, cx + 11 * s, armY - Math.sin(t * 18) * 5 * s, seed + 4, f, 1.2);
  } else if (pose === "run" || pose === "jump") {
    sketchLine(ctx, cx - 5 * s, armY, cx - 10 * s * facing, armY + 6 * s + swing * 3, seed + 3, f, 1.2);
    sketchLine(ctx, cx + 5 * s, armY, cx + 10 * s * facing, armY + 6 * s - swing * 3, seed + 4, f, 1.2);
  } else {
    sketchLine(ctx, cx - 5 * s, armY, cx - 8 * s, armY + 8 * s + bob, seed + 3, f, 1.2);
    sketchLine(ctx, cx + 5 * s, armY, cx + 8 * s, armY + 8 * s + bob, seed + 4, f, 1.2);
  }

  // head
  const headCx = cx + facing * 1.5 * s;
  if (def.kind === "robot") {
    sketchRect(ctx, headCx - headR, headCy - headR, headR * 2, headR * 2, "#e8e6df", seed + 8, f, 1.2);
    // antenna
    sketchLine(ctx, headCx, headCy - headR, headCx + 3 * s, headCy - headR - 7 * s, seed + 9, f, 1);
    sketchCircle(ctx, headCx + 3 * s, headCy - headR - 9 * s, 2.5 * s, isDizzy ? "#e04f4f" : def.hair, seed + 10, f, 0.8);
    // Robo's face from Ira's sketch: X_X eyes + [___] rectangular mouth!
    const ex1 = headCx - 3.6 * s;
    const ex2 = headCx + 3.6 * s;
    const ey = headCy - 2 * s;
    const xr = 2.1 * s;
    sketchLine(ctx, ex1 - xr, ey - xr, ex1 + xr, ey + xr, seed + 20, f, 0.4, INK, 1.8);
    sketchLine(ctx, ex1 + xr, ey - xr, ex1 - xr, ey + xr, seed + 21, f, 0.4, INK, 1.8);
    sketchLine(ctx, ex2 - xr, ey - xr, ex2 + xr, ey + xr, seed + 22, f, 0.4, INK, 1.8);
    sketchLine(ctx, ex2 + xr, ey - xr, ex2 - xr, ey + xr, seed + 23, f, 0.4, INK, 1.8);
    // rectangular robot mouth
    sketchRect(ctx, headCx - 4.5 * s, headCy + 2.2 * s, 9 * s, 3.2 * s, isDizzy ? "#e04f4f" : "#ffffff", seed + 24, f, 0.5);
  } else {
    sketchCircle(ctx, headCx, headCy, headR, def.skin ?? "#fde7d0", seed + 8, f, 1);
    if (def.kind === "cat") {
      // pointy ears
      sketchLine(ctx, headCx - headR * 0.8, headCy - headR * 0.7, headCx - headR * 0.9, headCy - headR * 1.7, seed + 11, f, 0.8, def.hair, 3);
      sketchLine(ctx, headCx - headR * 0.9, headCy - headR * 1.7, headCx + 0.5 * s, headCy - headR * 1.05, seed + 12, f, 0.8, def.hair, 3);
      sketchLine(ctx, headCx + headR * 0.8, headCy - headR * 0.7, headCx + headR * 0.9, headCy - headR * 1.7, seed + 13, f, 0.8, def.hair, 3);
      sketchLine(ctx, headCx + headR * 0.9, headCy - headR * 1.7, headCx - 0.5 * s, headCy - headR * 1.05, seed + 14, f, 0.8, def.hair, 3);
      // whiskers
      sketchLine(ctx, headCx + facing * headR * 0.9, headCy - 2 * s, headCx + facing * (headR + 8 * s), headCy - 4 * s, seed + 15, f, 0.7, INK, 1.5);
      sketchLine(ctx, headCx + facing * headR * 0.9, headCy, headCx + facing * (headR + 9 * s), headCy + 1 * s, seed + 16, f, 0.7, INK, 1.5);
    } else if (def.kind === "dog") {
      // Stella's floppy dog ears on both sides of her head (just like Ira's sketch!)
      const earWag = Math.sin(t * 6) * 1.2 * s;
      ctx.save();
      for (const side of [-1, 1]) {
        ctx.beginPath();
        const ex = headCx + side * headR * 0.85;
        const ey = headCy - headR * 0.4;
        ctx.ellipse(ex + side * 2 * s, ey + 5 * s + earWag, 3.6 * s, 6.5 * s, side * 0.25, 0, Math.PI * 2);
        ctx.fillStyle = def.hair;
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
      // wagging dog tail
      const tailWag = Math.sin(t * 9) * 6 * s;
      sketchLine(ctx, cx - 8 * s * facing, bodyTop - 2 * s, cx - 15 * s * facing, bodyTop - 11 * s + tailWag, seed + 19, f, 1.2, def.hair, 4);
    }
    // hair
    if (def.kind === "girl") {
      // Mia: cute top bun (from Food Run sketch) + side strands
      sketchCircle(ctx, headCx, headCy - headR - 3.5 * s, 3.6 * s, def.hair, seed + 16, f, 0.8);
      sketchLine(ctx, headCx - headR, headCy, headCx - headR - 2 * s, headCy + 14 * s, seed + 17, f, 1.2, def.hair, 4.5);
      sketchLine(ctx, headCx + headR, headCy, headCx + headR + 2 * s, headCy + 14 * s, seed + 18, f, 1.2, def.hair, 4.5);
      ctx.beginPath();
      ctx.arc(headCx, headCy - 1 * s, headR + 1.5 * s, Math.PI * 1.05, Math.PI * 1.95);
      ctx.strokeStyle = def.hair;
      ctx.lineWidth = 5;
      ctx.stroke();
    } else if (def.kind === "ira") {
      // Ira: long flowing hair down past shoulders
      sketchLine(ctx, headCx - headR, headCy - 1 * s, headCx - headR - 3 * s, headCy + 18 * s, seed + 17, f, 1.2, def.hair, 5.5);
      sketchLine(ctx, headCx + headR, headCy - 1 * s, headCx + headR + 3 * s, headCy + 18 * s, seed + 18, f, 1.2, def.hair, 5.5);
      ctx.beginPath();
      ctx.arc(headCx, headCy - 1 * s, headR + 1.8 * s, Math.PI * 1.02, Math.PI * 1.98);
      ctx.strokeStyle = def.hair;
      ctx.lineWidth = 5.5;
      ctx.stroke();
    } else if (def.kind === "myrah") {
      // Myrah (M-Y-R-A-H): ALWAYS two bouncy pigtails!
      ctx.beginPath();
      ctx.arc(headCx, headCy - 1 * s, headR + 1.6 * s, Math.PI * 1.04, Math.PI * 1.96);
      ctx.strokeStyle = def.hair;
      ctx.lineWidth = 5.2;
      ctx.stroke();
      const bounce = Math.sin(t * 4) * 1.2 * s;
      for (const side of [-1, 1]) {
        sketchCircle(ctx, headCx + side * (headR + 1.2 * s), headCy - 2 * s, 2.2 * s, "#ff8ec7", seed + 40 + side, f, 0.4);
        sketchLine(ctx, headCx + side * (headR + 2 * s), headCy - 1 * s, headCx + side * (headR + 5.8 * s), headCy + 8.5 * s + bounce, seed + 42 + side, f, 0.9, def.hair, 5.2);
        sketchCircle(ctx, headCx + side * (headR + 6.2 * s), headCy + 9 * s + bounce, 3.2 * s, def.hair, seed + 44 + side, f, 0.5, INK);
      }
    } else if (def.kind === "martina") {
      // Martina: ONE big thick braid draped off the side with a ribbon!
      ctx.beginPath();
      ctx.arc(headCx, headCy - 1 * s, headR + 1.6 * s, Math.PI * 1.04, Math.PI * 1.96);
      ctx.strokeStyle = def.hair;
      ctx.lineWidth = 5.2;
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        sketchCircle(ctx, headCx - headR - (1.2 + i * 0.6) * s, headCy + (1 + i * 4.2) * s, (3.2 - i * 0.2) * s, def.hair, seed + 50 + i, f, 0.4, INK);
      }
      sketchCircle(ctx, headCx - headR - 3.2 * s, headCy + 17.5 * s, 2.2 * s, "#ffd86b", seed + 55, f, 0.3, INK);
    } else if (def.kind === "kritu") {
      // Kritu (K-R-I-T-U): ONE cute bouncy pigtail!
      ctx.beginPath();
      ctx.arc(headCx, headCy - 1 * s, headR + 1.6 * s, Math.PI * 1.04, Math.PI * 1.96);
      ctx.strokeStyle = def.hair;
      ctx.lineWidth = 5.2;
      ctx.stroke();
      const sway = Math.sin(t * 3.8) * 1.2 * s;
      sketchCircle(ctx, headCx - headR - 1 * s, headCy - 2.2 * s, 2.2 * s, "#7ce0c3", seed + 57, f, 0.4);
      sketchLine(ctx, headCx - headR - 2 * s, headCy - 1 * s, headCx - headR - 6.4 * s, headCy + 9 * s + sway, seed + 58, f, 0.9, def.hair, 5.5);
      sketchCircle(ctx, headCx - headR - 6.8 * s, headCy + 9.5 * s + sway, 3.4 * s, def.hair, seed + 59, f, 0.5, INK);
    } else if (def.kind === "boy") {
      // Ziggy: curly top hair
      ctx.beginPath();
      ctx.arc(headCx, headCy - 1 * s, headR + 1.5 * s, Math.PI * 1.08, Math.PI * 1.92);
      ctx.strokeStyle = def.hair;
      ctx.lineWidth = 5;
      ctx.stroke();
      for (let c = -1; c <= 1; c++) {
        sketchCircle(ctx, headCx + c * 4 * s, headCy - headR - 1 * s, 2.4 * s, def.hair, seed + 25 + c, f, 0.5);
      }
    } else if (def.kind === "cat") {
      // tail
      const tailWag = Math.sin(t * 5) * 6 * s;
      sketchLine(ctx, cx - 9 * s * facing, bodyTop - 2 * s, cx - 16 * s * facing, bodyTop - 10 * s + tailWag, seed + 19, f, 1.2, def.hair, 4);
    }
    // face: eyes + smile
    const eyeDx = 2.8 * s;
    if (def.kind === "ira") {
      // Ira's big sparkly dark eyes from her sketch!
      sketchCircle(ctx, headCx - eyeDx, headCy - 1.5 * s, 2.1 * s, INK, seed + 20, f, 0.4);
      sketchCircle(ctx, headCx + eyeDx, headCy - 1.5 * s, 2.1 * s, INK, seed + 21, f, 0.4);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(headCx - eyeDx - 0.5 * s, headCy - 2.1 * s, 0.7 * s, 0, Math.PI * 2);
      ctx.arc(headCx + eyeDx - 0.5 * s, headCy - 2.1 * s, 0.7 * s, 0, Math.PI * 2);
      ctx.fill();
    } else {
      sketchCircle(ctx, headCx - eyeDx, headCy - 1.5 * s, 1.4 * s, INK, seed + 20, f, 0.4);
      sketchCircle(ctx, headCx + eyeDx, headCy - 1.5 * s, 1.4 * s, INK, seed + 21, f, 0.4);
      if (def.kind === "dog") {
        // cute little dog nose
        sketchCircle(ctx, headCx + facing * 1.2 * s, headCy + 0.6 * s, 1.3 * s, INK, seed + 29, f, 0.3);
      }
    }
    ctx.beginPath();
    ctx.arc(headCx, headCy + 2.5 * s, 3.5 * s, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    // Cute sleek blue glasses (Martina!) — neatly spaced around eyes without overlapping
    if (def.glassesColor) {
      ctx.save();
      const gy = headCy - 1.5 * s;
      ctx.strokeStyle = def.glassesColor;
      ctx.lineWidth = Math.max(1.6, 0.9 * s);
      ctx.fillStyle = "rgba(185, 228, 255, 0.16)";
      ctx.beginPath(); ctx.ellipse(headCx - 3.3 * s, gy, 2.4 * s, 2.0 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(headCx + 3.3 * s, gy, 2.4 * s, 2.0 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(headCx - 0.9 * s, gy); ctx.lineTo(headCx + 0.9 * s, gy); ctx.stroke();
      ctx.restore();
    }
  }

  // dizzy stars spinning above head when Robo has his sugar allergy
  if (isDizzy) {
    for (let i = 0; i < 3; i++) {
      const a = t * 6 + (i * Math.PI * 2) / 3;
      const sx = headCx + Math.cos(a) * 11 * s;
      const sy = headCy - headR - 10 * s + Math.sin(a) * 3 * s;
      sketchCircle(ctx, sx, sy, 2.2 * s, "#f2c14e", seed + 70 + i, f, 0.5);
    }
  }

  // sleepy drops when slowed (sugar crash)
  if (opts.slowed) {
    const dropY = headCy - headR - 4 * s + ((t * 10) % 6) * s;
    sketchCircle(ctx, headCx - headR - 4 * s, dropY, 1.8 * s, "#4a90d9", seed + 75, f, 0.4);
  }

  // hats & accessories (drawn on top)
  const headTop = headCy - headR - 2 * s;
  if (opts.outfit === "crown") {    ctx.beginPath();
    const cy0 = headTop - 1;
    ctx.moveTo(cx - 7 * s, cy0);
    ctx.lineTo(cx - 7 * s, cy0 - 7 * s);
    ctx.lineTo(cx - 3.5 * s, cy0 - 3 * s);
    ctx.lineTo(cx, cy0 - 8 * s);
    ctx.lineTo(cx + 3.5 * s, cy0 - 3 * s);
    ctx.lineTo(cx + 7 * s, cy0 - 7 * s);
    ctx.lineTo(cx + 7 * s, cy0);
    ctx.closePath();
    ctx.fillStyle = "#f2c14e";
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (opts.outfit === "party") {
    ctx.beginPath();
    ctx.moveTo(cx - 6 * s, headTop);
    ctx.lineTo(cx + Math.sin(t * 3) * 2 * s, headTop - 14 * s);
    ctx.lineTo(cx + 6 * s, headTop);
    ctx.closePath();
    ctx.fillStyle = "#e07fb0";
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    sketchCircle(ctx, cx + Math.sin(t * 3) * 2 * s, headTop - 15 * s, 2.5 * s, "#4a90d9", seed + 30, f, 0.6);
  } else if (opts.outfit === "bowtie") {
    const by = bodyTop - 15 * s;
    ctx.beginPath();
    ctx.moveTo(cx, by);
    ctx.lineTo(cx - 6 * s, by - 3 * s);
    ctx.lineTo(cx - 6 * s, by + 3 * s);
    ctx.closePath();
    ctx.moveTo(cx, by);
    ctx.lineTo(cx + 6 * s, by - 3 * s);
    ctx.lineTo(cx + 6 * s, by + 3 * s);
    ctx.closePath();
    ctx.fillStyle = "#4a90d9";
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    sketchCircle(ctx, cx, by, 1.6 * s, "#f2c14e", seed + 31, f, 0.4);
  }

  // space helmet: a see-through bubble around the head
  if (opts.outfit === "helmet") {
    sketchCircle(ctx, headCx, headCy, headR + 5 * s, "rgba(160,210,240,0.35)", seed + 40, f, 1.2, "rgba(74,144,217,0.8)");
    // shine highlight
    sketchLine(ctx, headCx - headR - 2 * s, headCy - 5 * s, headCx - headR + 2 * s, headCy - 8 * s, seed + 41, f, 0.8, "#ffffff", 3);
  }

  // cool sunglasses: a band across the eyes
  if (opts.outfit === "shades") {
    const gy = headCy - 1.5 * s;
    ctx.beginPath();
    ctx.moveTo(headCx - 6 * s, gy - 3 * s);
    ctx.lineTo(headCx + 7 * s, gy - 3 * s);
    ctx.lineTo(headCx + 7 * s, gy + 2 * s);
    ctx.lineTo(headCx - 6 * s, gy + 2 * s);
    ctx.closePath();
    ctx.fillStyle = "#41403c";
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    sketchLine(ctx, headCx + 7 * s, gy - 1 * s, headCx + headR + 2 * s, gy - 3 * s, seed + 42, f, 0.6, INK, 1.5);
  }

  // rainbow socks: striped bands at the ankles
  if (opts.outfit === "socks") {
    const sockY = footY - 5 * s;
    const colors = ["#e04f4f", "#f2c14e", "#5eaa61", "#4a90d9", "#9a6fd0"];
    for (let lx = -1; lx <= 1; lx += 2) {
      for (let r = 0; r < 5; r++) {
        ctx.fillStyle = colors[r];
        ctx.fillRect(cx + (lx === -1 ? -8 * s : 3 * s), sockY + r * 2 * s * 1.2, 5 * s, 2.4 * s);
      }
    }
  }

  if (isDizzy) {
    ctx.restore();
  }
  // close the dance transform
  if (pose === "cheer" && opts.dance) {
    ctx.restore();
  }
}

/* ---------- pet sidekicks (bought in the shop, follow you around) ---------- */

/**
 * Draw a pet sidekick. (cx, footY) is the center-bottom pivot point,
 * same convention as drawCharacter. Purely cosmetic.
 */
export function drawPet(
  ctx: CanvasRenderingContext2D,
  petId: string,
  cx: number,
  footY: number,
  t: number,
  scale = 1,
): void {
  const f = boil(t);
  const s = scale;
  if (petId === "petStar") drawStarPet(ctx, cx, footY, t, f, s);
  else if (petId === "petAlien") drawAlienPet(ctx, cx, footY, t, f, s);
}

/** Twinkle the Star: a bobbing golden star with a happy face. */
function drawStarPet(
  ctx: CanvasRenderingContext2D, cx: number, footY: number, t: number, f: number, s: number,
): void {
  const bob = Math.sin(t * 4) * 5 * s;
  const cy = footY - 14 * s + bob;
  const spin = Math.sin(t * 2) * 0.15;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(spin);
  // five-point star
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = (i % 2 === 0 ? 11 : 5) * s;
    const wob = (hash(i + 3, f) - 0.5) * 2;
    const px = Math.cos(a) * (rr + wob) * s;
    const py = Math.sin(a) * (rr + wob) * s;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = "#f2c14e";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // happy face
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-2.5 * s, -1 * s, 1.2 * s, 0, Math.PI * 2);
  ctx.arc(2.5 * s, -1 * s, 1.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 1.5 * s, 2 * s, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
  // little sparkle trail
  const sp = (t * 2) % 1;
  sketchCircle(ctx, cx - 12 * s - sp * 10 * s, cy + 6 * s - sp * 8 * s, 1.8 * (1 - sp), "#f2c14e", 77, f, 0.5);
}

/** Zorp the Alien: a green wobbling alien with antennae. */
function drawAlienPet(
  ctx: CanvasRenderingContext2D, cx: number, footY: number, t: number, f: number, s: number,
): void {
  const wobble = Math.sin(t * 6) * 2 * s;
  const bodyY = footY - 10 * s;
  // little feet
  const step = Math.sin(t * 8) * 3 * s;
  sketchLine(ctx, cx - 4 * s, bodyY, cx - 5 * s + step, footY, 81, f, 1, INK, 3);
  sketchLine(ctx, cx + 4 * s, bodyY, cx + 5 * s - step, footY, 82, f, 1, INK, 3);
  // squishy body
  sketchCircle(ctx, cx + wobble * 0.5, bodyY - 8 * s, 8 * s, "#8ed16f", 83, f, 1.4);
  // antennae
  const atip = Math.sin(t * 5) * 2 * s;
  sketchLine(ctx, cx - 3 * s, bodyY - 14 * s, cx - 6 * s, bodyY - 20 * s + atip, 84, f, 0.8, INK, 2);
  sketchLine(ctx, cx + 3 * s, bodyY - 14 * s, cx + 6 * s, bodyY - 20 * s - atip, 85, f, 0.8, INK, 2);
  sketchCircle(ctx, cx - 6 * s, bodyY - 21 * s + atip, 1.6 * s, "#e07fb0", 86, f, 0.4);
  sketchCircle(ctx, cx + 6 * s, bodyY - 21 * s - atip, 1.6 * s, "#e07fb0", 87, f, 0.4);
  // happy face
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(cx - 2.5 * s + wobble * 0.5, bodyY - 9 * s, 1.1 * s, 0, Math.PI * 2);
  ctx.arc(cx + 2.5 * s + wobble * 0.5, bodyY - 9 * s, 1.1 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + wobble * 0.5, bodyY - 7 * s, 2.2 * s, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}
