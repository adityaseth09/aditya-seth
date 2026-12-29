/**
 * Rocket Food Truck Decorations & Custom Recipe Slot Upgrades.
 */
export const TRUCK_DECOR = [
  { id: 'fairy-lights', name: 'Starlight Fairy Lights', emoji: '✨', cost: 35, desc: 'Twinkly golden bulbs along the rocket awning!' },
  { id: 'rainbow-awning', name: 'Rainbow Awning', emoji: '🌈', cost: 50, desc: 'Cheerful rainbow stripes above the serving window!' },
  { id: 'alien-neon', name: 'Alien Snack Sign', emoji: '👽', cost: 65, desc: 'Glowing green UFO sign that aliens adore!' },
  { id: 'moon-flag', name: 'NASA Moon Pennant', emoji: '🇺🇸', cost: 45, desc: 'Zero-G pennant waving on the rocket roof!' },
  { id: 'space-plant', name: 'Pink LED Herb Box', emoji: '🌿', cost: 55, desc: 'Fresh space basil & lettuce right on the counter!' },
  { id: 'disco-ball', name: 'Cosmic Disco Ball', emoji: '🪩', cost: 80, desc: 'Sparkly rainbow dots while you cook!' },
  { id: 'chef-crown', name: 'Giant Chef Hat Sign', emoji: '👨‍🍳', cost: 90, desc: 'Iconic golden chef hat perched on the rocket!' },
  { id: 'glitter-trail', name: 'Stardust Flame Booster', emoji: '💫', cost: 110, desc: 'Rainbow thruster sparkles on every landing!' },
  { id: 'boba-stand', name: 'Bubble Tea Window', emoji: '🧋', cost: 75, desc: 'Cute Booger Boba & chai display jar!' },
  { id: 'cozy-rug', name: 'Picnic Welcome Mat', emoji: '🧺', cost: 40, desc: 'Warm plaid mat for hungry explorers!' },
];

export const DECOR_MAP = Object.fromEntries(TRUCK_DECOR.map((d) => [d.id, d]));

export const MAX_CUSTOM_SLOTS = 12;
export const BASE_CUSTOM_SLOTS = 3;

export function getNextSlotCost(currentSlots) {
  return 40 + (currentSlots - BASE_CUSTOM_SLOTS) * 25;
}

/**
 * Chef Outfits & New Clothes Boutique (Ira's idea!)
 * Each outfit visibly changes your character's clothes/hat right on the canvas!
 */
export const OUTFITS = [
  { id: 'starter', name: 'Classic Kitchen Apron', emoji: '🧑‍🍳', cost: 0, kind: 'chef', color: null, desc: 'Your signature chef outfit!' },
  { id: 'chef-pro', name: 'Tall Puffy Chef Hat', emoji: '👨‍🍳', cost: 35, kind: 'chef', color: '#fffdf8', hat: 'chef', desc: 'A tall bouncy chef toque + crisp coat!' },
  { id: 'cozy-overalls', name: 'Sunny Yellow Overalls', emoji: '🌼', cost: 45, kind: 'clothes', color: '#f2c14e', hat: 'flower', desc: 'Bright everyday overalls with a tiny flower clip!' },
  { id: 'rainbow-chef', name: 'Rainbow Star Chef Coat', emoji: '🌈', cost: 55, kind: 'chef', color: 'rainbow', hat: 'chef-star', desc: 'Pastel rainbow chef jacket with sparkly buttons!' },
  { id: 'sakura-robe', name: 'Sakura Cozy Jacket', emoji: '🌸', cost: 60, kind: 'clothes', color: '#f7a8c4', hat: 'sakura', desc: 'Cherry-blossom wrap jacket inspired by Japan!' },
  { id: 'fiesta-jacket', name: 'Sunny Fiesta Jacket', emoji: '🎉', cost: 55, kind: 'clothes', color: '#2fb0a7', hat: 'sun', desc: 'Bright teal jacket with cheerful zig-zag stripes!' },
  { id: 'space-chef', name: 'NASA Astro-Chef Suit', emoji: '🚀', cost: 65, kind: 'chef', color: '#eef4ff', hat: 'visor', desc: 'White moon-chef suit with blue mission patch!' },
  { id: 'alien-hoodie', name: 'TRAPPIST-1e Alien Hoodie', emoji: '👽', cost: 70, kind: 'clothes', color: '#58d68d', hat: 'antennae', desc: 'Cozy glowing green hoodie + bouncy antennae!' },
  { id: 'disco-sparkle', name: 'Glitter Party Outfit', emoji: '🪩', cost: 75, kind: 'clothes', color: '#9a6fd0', hat: 'party', desc: 'Shiny purple star outfit + party hat!' },
  { id: 'royal-cape', name: 'Golden Crown & Cape', emoji: '👑', cost: 85, kind: 'clothes', color: '#e04f4f', hat: 'crown', desc: 'A royal red cape + gleaming golden crown!' },
];

export const OUTFIT_MAP = Object.fromEntries(OUTFITS.map((o) => [o.id, o]));
