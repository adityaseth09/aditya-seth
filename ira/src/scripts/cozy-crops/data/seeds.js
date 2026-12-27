/**
 * Complete Cozy Crops Seed & Hybrid Catalog.
 * - 15 shop seeds (5 locked Ira picks + 4 finalized real + 6 finalized unreal)
 * - 3 secret neighbor hybrids (hybridOnly: true, discovered via cross-breeding)
 *
 * Size Multipliers:
 *   Lv 1 Small = 1.0x | Lv 2 Medium = 1.6x | Lv 3 Big = 2.5x | Lv 4 Giant = 4.0x
 * Stackable Weather Mutations:
 *   Rainbow-Dewed (Rain / Axolotl) = 1.5x
 *   Golden (Sun / Pet Dog)         = 2.0x
 *   Frosted (Winter)               = 2.0x
 */
export const SIZE_MULTIPLIERS = {
  1: 1.0,
  2: 1.6,
  3: 2.5,
  4: 4.0,
};

export const SIZE_LABELS = {
  1: 'Small',
  2: 'Medium',
  3: 'Big',
  4: 'GIANT',
};

export const MUTATIONS = {
  rainbow: { id: 'rainbow', label: 'Rainbow-Dewed', mult: 1.5, color: '#58b8ff', icon: '🌈' },
  golden: { id: 'golden', label: 'Golden', mult: 2.0, color: '#f5b82e', icon: '✨' },
  frosted: { id: 'frosted', label: 'Frosted', mult: 2.0, color: '#9ee2ff', icon: '❄️' },
};

export const SEEDS = [
  // ---- Ira's Locked Picks ----
  {
    id: 'daisy',
    name: 'Daisy',
    category: 'real',
    isFlower: true,
    rarity: 'Common',
    iraPick: true,
    seedCost: 5,
    baseSell: 8,
    growSecPerStage: 6,
    primaryColor: '#ffffff',
    secondaryColor: '#f6d453',
    stemColor: '#51a351',
    description: 'Sweet sunny starter flower that blooms fast!',
  },
  {
    id: 'cauliflower',
    name: 'Cauliflower',
    category: 'real',
    isFlower: false,
    rarity: 'Common',
    iraPick: true,
    seedCost: 12,
    baseSell: 20,
    growSecPerStage: 8,
    primaryColor: '#f7f4e8',
    secondaryColor: '#76b963',
    stemColor: '#4c9448',
    description: 'Fluffy veggie cloud wrapped in cozy green leaves.',
  },
  {
    id: 'red-tulip',
    name: "Ira's Red Tulip",
    category: 'real',
    isFlower: true,
    rarity: 'Rare',
    iraPick: true,
    signature: true,
    seedCost: 60,
    baseSell: 110,
    growSecPerStage: 11,
    primaryColor: '#e03c45',
    secondaryColor: '#ff7d85',
    stemColor: '#459e4c',
    description: "Ira's handmade red tulip sticker — super rare!",
  },
  {
    id: 'cotton-candy',
    name: 'Cotton Candy',
    category: 'unreal',
    isFlower: true,
    rarity: 'Epic',
    iraPick: true,
    seedCost: 45,
    baseSell: 80,
    growSecPerStage: 10,
    primaryColor: '#ff9ad5',
    secondaryColor: '#9be7ff',
    stemColor: '#d9c4b0',
    description: 'A goofy pastel puff growing on a paper cone!',
  },
  {
    id: 'pizza',
    name: 'Pizza',
    category: 'unreal',
    isFlower: false,
    rarity: 'Epic',
    iraPick: true,
    seedCost: 55,
    baseSell: 95,
    growSecPerStage: 11,
    primaryColor: '#f6be3b',
    secondaryColor: '#db4035',
    stemColor: '#c98842',
    description: 'Cheesy pepperoni slices sprouting right out of the dirt!',
  },

  // ---- Finalized Extra Real Crops ----
  {
    id: 'carrot',
    name: 'Carrot',
    category: 'real',
    isFlower: false,
    rarity: 'Common',
    seedCost: 6,
    baseSell: 10,
    growSecPerStage: 6,
    primaryColor: '#ef7d2d',
    secondaryColor: '#4da84c',
    stemColor: '#4da84c',
    description: 'Crunchy orange classic for speedy coins.',
  },
  {
    id: 'strawberry',
    name: 'Strawberry',
    category: 'real',
    isFlower: false,
    rarity: 'Uncommon',
    seedCost: 18,
    baseSell: 30,
    growSecPerStage: 8,
    primaryColor: '#e63c4b',
    secondaryColor: '#ffe07a',
    stemColor: '#4da84c',
    description: 'Bright ruby berry bush dotted with tiny seeds.',
  },
  {
    id: 'sunflower',
    name: 'Sunflower',
    category: 'real',
    isFlower: true,
    rarity: 'Uncommon',
    seedCost: 22,
    baseSell: 36,
    growSecPerStage: 9,
    primaryColor: '#f7c931',
    secondaryColor: '#754624',
    stemColor: '#499c4a',
    description: 'Tall sunny bloom loved by bees!',
  },
  {
    id: 'mega-pumpkin',
    name: 'Mega Pumpkin',
    category: 'real',
    isFlower: false,
    rarity: 'Rare',
    seedCost: 40,
    baseSell: 72,
    growSecPerStage: 12,
    primaryColor: '#f27829',
    secondaryColor: '#c45113',
    stemColor: '#6b472a',
    description: 'Gets ABSURDLY huge at Level 4 Giant!',
  },

  // ---- Finalized Extra Unreal / Silly Crops ----
  {
    id: 'boba-tea-bush',
    name: 'Boba Tea Bush',
    category: 'unreal',
    isFlower: false,
    rarity: 'Rare',
    seedCost: 42,
    baseSell: 75,
    growSecPerStage: 10,
    primaryColor: '#d9a77c',
    secondaryColor: '#3a2520',
    stemColor: '#58c9b9',
    description: 'Bouncy milk-tea cups with jiggly tapioca pearls & straws!',
  },
  {
    id: 'gummy-bear-vine',
    name: 'Gummy Bear Vine',
    category: 'unreal',
    isFlower: false,
    rarity: 'Rare',
    seedCost: 48,
    baseSell: 86,
    growSecPerStage: 10,
    primaryColor: '#52e093',
    secondaryColor: '#ff6ba8',
    stemColor: '#3ba56e',
    description: 'Wiggly neon gummy bears sparkling on a vine!',
  },
  {
    id: 'disco-donut',
    name: 'Disco Donut',
    category: 'unreal',
    isFlower: false,
    rarity: 'Epic',
    seedCost: 65,
    baseSell: 118,
    growSecPerStage: 12,
    primaryColor: '#f576c4',
    secondaryColor: '#ffe169',
    stemColor: '#c98d4c',
    description: 'Glossy frosted donut with spinning sprinkles & disco sparkles!',
  },
  {
    id: 'volcano-ice-cream',
    name: 'Volcano Ice Cream',
    category: 'unreal',
    isFlower: false,
    rarity: 'Epic',
    seedCost: 70,
    baseSell: 128,
    growSecPerStage: 12,
    primaryColor: '#ff70a6',
    secondaryColor: '#70d6ff',
    stemColor: '#d49a5d',
    description: 'Triple-scoop rainbow cone fizzing with silly bubbles!',
  },
  {
    id: 'cosmic-taco',
    name: 'Cosmic Taco',
    category: 'unreal',
    isFlower: false,
    rarity: 'Epic',
    seedCost: 78,
    baseSell: 140,
    growSecPerStage: 13,
    primaryColor: '#6b4bd6',
    secondaryColor: '#ffe04d',
    stemColor: '#59c97b',
    description: 'Crunchy galaxy shell glowing with twinkling star-cheese!',
  },
  {
    id: 'galaxy-slushie',
    name: 'Galaxy Slushie',
    category: 'unreal',
    isFlower: false,
    rarity: 'Legendary',
    seedCost: 130,
    baseSell: 240,
    growSecPerStage: 15,
    primaryColor: '#48a9ff',
    secondaryColor: '#b05cff',
    stemColor: '#ff96d5',
    description: 'Swirling neon cloud cup with floating mini planets!',
  },

  // ---- Secret Neighbor Hybrids (Cross-Breed Only!) ----
  {
    id: 'candy-pizza',
    name: 'Candy Pizza',
    category: 'hybrid',
    hybridOnly: true,
    isFlower: false,
    rarity: 'Secret',
    seedCost: 0,
    baseSell: 320,
    growSecPerStage: 12,
    primaryColor: '#ff96d5',
    secondaryColor: '#6be5ff',
    stemColor: '#f6d453',
    description: 'Secret hybrid! Pink cotton-candy crust with rainbow toppings.',
  },
  {
    id: 'solar-crown-tulip',
    name: 'Solar Crown Tulip',
    category: 'hybrid',
    hybridOnly: true,
    isFlower: true,
    rarity: 'Secret',
    seedCost: 0,
    baseSell: 420,
    growSecPerStage: 12,
    primaryColor: '#e63946',
    secondaryColor: '#ffd43b',
    stemColor: '#459e4c',
    description: 'Secret hybrid! Glowing royal ruby-and-gold crown tulip.',
  },
  {
    id: 'party-boba-shake',
    name: 'Party Boba Shake',
    category: 'hybrid',
    hybridOnly: true,
    isFlower: false,
    rarity: 'Secret',
    seedCost: 0,
    baseSell: 380,
    growSecPerStage: 12,
    primaryColor: '#ff70c8',
    secondaryColor: '#7be8ff',
    stemColor: '#ffe07a',
    description: 'Secret hybrid! Stacked disco donut right on a boba cup!',
  },
];

export const SHOP_SEEDS = SEEDS.filter((s) => !s.hybridOnly);
export const HYBRID_SEEDS = SEEDS.filter((s) => s.hybridOnly);
export const SEED_MAP = Object.fromEntries(SEEDS.map((s) => [s.id, s]));

export function computeCropValue(seedId, sizeLevel = 1, mutations = []) {
  const seed = SEED_MAP[seedId];
  if (!seed) return 0;
  const sizeMult = SIZE_MULTIPLIERS[sizeLevel] || 1;
  let mutMult = 1;
  for (const m of mutations) {
    if (MUTATIONS[m]) mutMult *= MUTATIONS[m].mult;
  }
  return Math.round(seed.baseSell * sizeMult * mutMult);
}

export function formatCropDisplayName(seedId, sizeLevel = 1, mutations = []) {
  const seed = SEED_MAP[seedId];
  const base = seed ? seed.name : seedId;
  const parts = [];
  if (sizeLevel === 4) parts.push('GIANT');
  else if (sizeLevel === 3) parts.push('Big');
  if (mutations.includes('frosted')) parts.push('Frosted');
  if (mutations.includes('golden')) parts.push('Golden');
  if (mutations.includes('rainbow')) parts.push('Rainbow');
  parts.push(base);
  return parts.join(' ');
}
