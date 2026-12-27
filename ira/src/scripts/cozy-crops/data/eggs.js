/**
 * 5 Egg Tiers — ALL hatch in exactly 1 minute (60,000 ms).
 * Pet Dog is strictly an autonomous helper pet (NOT playable Stella!).
 */
export const EGG_HATCH_MS = 60_000;

export const EGGS = [
  {
    id: 'meadow-egg',
    name: 'Meadow Egg',
    cost: 45,
    color: '#ffe8d6',
    spotColor: '#f29cb8',
    hatchMs: EGG_HATCH_MS,
    pool: ['rabbit'],
    summary: 'Hatches a Rabbit (1.5× safe nibble coins!)',
  },
  {
    id: 'buzz-egg',
    name: 'Buzz Egg',
    cost: 55,
    color: '#fff19a',
    spotColor: '#41403c',
    hatchMs: EGG_HATCH_MS,
    pool: ['bee'],
    summary: 'Hatches a Bee (nectar -> auto-sells for coins!)',
  },
  {
    id: 'sky-egg',
    name: 'Sky Egg',
    cost: 65,
    color: '#b8e8ff',
    spotColor: '#ffffff',
    hatchMs: EGG_HATCH_MS,
    pool: ['bird'],
    summary: 'Hatches a Bird (sprinkles growth dust!)',
  },
  {
    id: 'mystery-pup-egg',
    name: 'Mystery Pup Egg',
    cost: 90,
    color: '#f5d2b3',
    spotColor: '#8c542c',
    hatchMs: EGG_HATCH_MS,
    pool: ['dog'],
    summary: 'Hatches a Pet Dog (5 random superpowers!)',
  },
  {
    id: 'magic-critter-egg',
    name: 'Magic Critter Egg',
    cost: 120,
    color: '#e6c8ff',
    spotColor: '#5ce1e6',
    hatchMs: EGG_HATCH_MS,
    pool: ['axolotl', 'capybara', 'frog', 'butterfly'],
    summary: 'Random: Axolotl, Capybara, Frog, or Butterfly!',
  },
];

export const PETS = {
  rabbit: {
    id: 'rabbit',
    name: 'Rabbit',
    color: '#ffffff',
    accent: '#f7b2c4',
    actionIntervalMs: 14_000,
    ability: 'Nibbles a tiny happy bite off grown crops & bursts 1.5× coins — never shrinks or destroys plants!',
  },
  bee: {
    id: 'bee',
    name: 'Bee',
    color: '#ffd93d',
    accent: '#41403c',
    actionIntervalMs: 11_000,
    ability: 'Gathers glowing nectar from flowers & auto-sells it for coin pops!',
  },
  bird: {
    id: 'bird',
    name: 'Bird',
    color: '#5eb8ff',
    accent: '#ffcf4d',
    actionIntervalMs: 12_000,
    ability: 'Flies across the garden sprinkling growth dust on crops!',
  },
  dog: {
    id: 'dog',
    name: 'Pet Dog',
    color: '#d9985f',
    accent: '#7a4420',
    actionIntervalMs: 22_000,
    ability: '5 random powers: Treasure Dig, Mega Woof, Zoomies Splash, Mystery Seed Drop, Lucky Roll!',
  },
  axolotl: {
    id: 'axolotl',
    name: 'Axolotl',
    color: '#ff9ec4',
    accent: '#ff5c93',
    actionIntervalMs: 14_000,
    ability: 'Blows bubbly splashes that water plants & can add Rainbow-Dewed!',
  },
  capybara: {
    id: 'capybara',
    name: 'Capybara',
    color: '#b57b4a',
    accent: '#6e4728',
    actionIntervalMs: 10_000,
    ability: 'Cozy chill aura that speeds up Giant Lv 4 growth nearby!',
  },
  frog: {
    id: 'frog',
    name: 'Frog',
    color: '#67c767',
    accent: '#a9ef9a',
    actionIntervalMs: 13_000,
    ability: 'Hops from wells/ponds splashing water onto nearby thirsty tiles!',
  },
  butterfly: {
    id: 'butterfly',
    name: 'Butterfly',
    color: '#c77dff',
    accent: '#ffde59',
    actionIntervalMs: 12_000,
    ability: 'Flutters over flowers making them sparkle for double Bee nectar!',
  },
};

export const EGG_MAP = Object.fromEntries(EGGS.map((e) => [e.id, e]));
export const PET_LIST = Object.values(PETS);

export const DOG_POWERS = [
  { id: 'treasure-dig', label: 'Treasure Dig! 🪙' },
  { id: 'mega-woof', label: 'Mega Woof! +1 Size 🐾' },
  { id: 'zoomies-splash', label: 'Zoomies Splash! 💧' },
  { id: 'mystery-seed', label: 'Mystery Seed Drop! 🌱' },
  { id: 'lucky-roll', label: 'Lucky Roll! ✨ Golden!' },
];
