/**
 * Base Dome Modules & Outdoor Space Gear.
 * Each planet base has 6 build slots so building feels snappy, visual, and impossible to break!
 */
export const ROOM_TYPES = [
  {
    id: 'hub-dome',
    name: 'Center Hub Dome',
    icon: '🏠',
    cost: { coins: 0, rock: 0, ice: 0, crystal: 0 },
    effect: { air: 20, power: 10, water: 10 },
    stickerId: 'base:hub-dome',
    science: 'A pressurized dome keeps air inside so astronauts can breathe safely with no helmets!',
    description: 'Cozy crew home with bunks & map screen.',
    starter: true,
  },
  {
    id: 'led-greenhouse',
    name: 'LED Greenhouse',
    icon: '🥬',
    cost: { coins: 20, rock: 2, ice: 2, crystal: 0 },
    effect: { air: 32, power: -5, water: -4 },
    stickerId: 'base:led-greenhouse',
    science: 'Pink-and-purple LED lights help real space lettuce grow — plants turn CO₂ into fresh Oxygen (O₂)!',
    description: 'Grows Space Lettuce you can share with aliens!',
  },
  {
    id: 'solar-panel',
    name: 'Solar Panel Array',
    icon: '☀️',
    cost: { coins: 15, rock: 2, ice: 0, crystal: 0 },
    effect: { air: 0, power: 36, water: 0 },
    stickerId: 'base:solar-panel',
    science: 'Solar panels catch sunlight and turn it into clean electricity — brighter closer to the Sun!',
    description: 'Makes electricity for domes & lights.',
  },
  {
    id: 'battery-tower',
    name: 'Battery Tower',
    icon: '🔋',
    cost: { coins: 22, rock: 2, ice: 0, crystal: 1 },
    effect: { air: 0, power: 28, water: 0 },
    stickerId: 'base:battery-tower',
    science: 'Batteries store extra sunshine power so your base stays warm during nights & dust storms!',
    description: 'Stores backup power for storms & eclipses.',
  },
  {
    id: 'ice-melter',
    name: 'Ice Melter Tank',
    icon: '💧',
    cost: { coins: 18, rock: 2, ice: 1, crystal: 0 },
    effect: { air: 5, power: -4, water: 36 },
    stickerId: 'base:ice-melter',
    science: 'No rain on Mars or the Moon! Astronauts melt buried ice and recycle every single drop!',
    description: 'Turns mined ice into clean water.',
  },
  {
    id: 'telescope-deck',
    name: 'Telescope Lab',
    icon: '🔬',
    cost: { coins: 30, rock: 3, ice: 0, crystal: 2 },
    effect: { air: 8, power: -4, water: 0 },
    stickerId: 'base:telescope-deck',
    science: 'Telescopes catch faint starlight from millions of light-years away — and spot alien ship signals!',
    description: 'Spots UFO signals & unlocks science stickers!',
  },
  {
    id: 'pet-bay',
    name: "Stella & Robo's Pod",
    icon: '🐾',
    cost: { coins: 25, rock: 2, ice: 1, crystal: 1 },
    effect: { air: 12, power: 10, water: 5 },
    stickerId: 'base:storm-shield',
    science: 'Cozy crew rooms keep astronauts happy on long space trips! (Zero sugar inside Robo\'s bay!)',
    description: 'Cozy dog bed, Robo bay & Storm Shield dome!',
  },
];

export const ROOM_MAP = Object.fromEntries(ROOM_TYPES.map((r) => [r.id, r]));

/** 6 build slots arranged left-to-right across the base scene (normalized 0..1 x positions). */
export const BASE_SLOTS = [
  { id: 0, x: 0.14, y: 0.67, label: 'Slot 1' },
  { id: 1, x: 0.30, y: 0.67, label: 'Slot 2' },
  { id: 2, x: 0.48, y: 0.66, label: 'Center Hub' },
  { id: 3, x: 0.66, y: 0.67, label: 'Slot 4' },
  { id: 4, x: 0.82, y: 0.67, label: 'Slot 5' },
  { id: 5, x: 0.92, y: 0.76, label: 'Pad' },
];
