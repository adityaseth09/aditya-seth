/**
 * Wacky Alien Marketplace (TRAPPIST-1e Alien Base!)
 * Run by classic aliens: green weird-shaped head, big black eyes, smooth WHITE space suit (NO helmet bowl, NO backpack!).
 */
export const WEIRD_BAKERY_ITEMS = [
  {
    id: 'eyeball-juice',
    name: 'Eyeball Juice',
    icon: '👁️',
    cost: 12,
    stickerId: 'shop:eyeball-juice',
    color: '#7ef29d',
    desc: 'Fizzy neon-green juice with bouncing cartoon eyeball boba!',
    fact: 'Eye fact: Your eye lens flips the whole world upside down — your brain flips it right side up!',
  },
  {
    id: 'organ-cake',
    name: 'Organ Cake',
    icon: '🫀',
    cost: 18,
    stickerId: 'shop:organ-cake',
    color: '#ff7fa3',
    desc: 'Wobbly cartoon jelly layer cake shaped like silly hearts & swirls!',
    fact: 'Heart fact: Your real heart beats about 100,000 times every single day!',
  },
  {
    id: 'glowing-slime-snacks',
    name: 'Glowing Slime Snacks',
    icon: '🫧',
    cost: 14,
    stickerId: 'shop:glowing-slime-snacks',
    color: '#9bff5c',
    desc: 'Wiggly glowing lime puffs that float slightly above your plate!',
    fact: 'Glow fact: Some deep-sea ocean creatures make their own glow (bioluminescence) — maybe Europa ocean life does too!',
  },
  {
    id: 'booger-boba',
    name: 'Booger Boba',
    icon: '🧋',
    cost: 15,
    stickerId: 'shop:booger-boba',
    color: '#b8ed5e',
    desc: 'Goofy green kiwi-tea with squishy pop-bubbles and a curly straw!',
    fact: 'Body fact: Sticky mucus traps dust & germs before they reach your lungs!',
  },
  {
    id: 'brain-jelly-cupcakes',
    name: 'Brain-Jelly Cupcakes',
    icon: '🧁',
    cost: 20,
    stickerId: 'shop:brain-jelly-cupcakes',
    color: '#f29bc6',
    desc: 'Wrinkly pink raspberry-jelly frosting with twinkling star sprinkles!',
    fact: 'Brain fact: Your brain uses about 20% of your body\'s energy — even when you\'re dreaming!',
  },
  {
    id: 'tentacle-noodles',
    name: 'Tentacle Noodles',
    icon: '🍜',
    cost: 16,
    stickerId: 'shop:tentacle-noodles',
    color: '#9c78ff',
    desc: 'Twisty purple space-noodles that wiggle when you slurp them!',
    fact: 'Ocean fact: Real octopuses have 3 hearts and blue blood!',
  },
  {
    id: 'galaxy-gummy-worms',
    name: 'Galaxy Gummy Worms',
    icon: '🐛',
    cost: 11,
    stickerId: 'shop:galaxy-gummy-worms',
    color: '#5ec9ff',
    desc: 'Sparkly stardust gummies swirling blue, violet & gold!',
    fact: 'Space fact: Scientists have found real sugar-like molecules floating inside cosmic dust clouds!',
  },
  {
    id: 'fossil-cookies',
    name: 'Fossil Cookies',
    icon: '🍪',
    cost: 13,
    stickerId: 'shop:fossil-cookies',
    color: '#d9a46f',
    desc: 'Crunchy crater cookies stamped with tiny spiral ammonite shells!',
    fact: 'Earth fact: Fossils show how creatures lived millions of years ago — helping us know what to look for on Mars!',
  },
  {
    id: 'meteor-nachos',
    name: 'Meteor Nachos',
    icon: '🧀',
    cost: 17,
    stickerId: 'shop:meteor-nachos',
    color: '#ffd147',
    desc: 'Triangle asteroid chips dipped in warm glowing comet-cheese!',
    fact: 'Space fact: Shooting stars aren\'t stars — they\'re tiny meteors burning up bright in Earth\'s air!',
  },
];

export const GEAR_UPGRADES = [
  {
    id: 'rover-turbo',
    name: 'Turbo Rover Wheels',
    icon: '🏎️',
    cost: 40,
    maxLevel: 3,
    desc: 'Zoom across rocky craters & clouds much faster!',
  },
  {
    id: 'air-tank-xl',
    name: 'Giant Air & Battery Tank',
    icon: '🫁',
    cost: 35,
    maxLevel: 3,
    desc: 'Stay out on Rover survival runs way longer!',
  },
  {
    id: 'magnet-scoop',
    name: 'Crystal Magnet Scoop',
    icon: '🧲',
    cost: 45,
    maxLevel: 2,
    desc: 'Pulls nearby ice, rocks & glowing crystals straight to you!',
  },
  {
    id: 'storm-shield-pro',
    name: 'Pro Storm Shield',
    icon: '🛡️',
    cost: 50,
    maxLevel: 2,
    desc: 'Keeps base meters super happy even during dust storms & eclipses!',
  },
];

export const SOUVENIR_ITEMS = [
  { id: 'europa-lamp', name: 'Europa Ice Lamp', icon: '🪔', cost: 25, desc: 'Shimmers like a warm deep-ocean vent!' },
  { id: 'trappist-poster', name: 'Twin-Planet Poster', icon: '🖼️', cost: 20, desc: 'Shows TRAPPIST-1e\'s glowing red sky!' },
  { id: 'ufo-plushie', name: 'Mini UFO Plushie', icon: '🛸', cost: 30, desc: 'Squeaks with friendly alien beeps!' },
  { id: 'star-jar', name: 'Jar of Stardust', icon: '✨', cost: 28, desc: 'Packed with sparkling safe nebula glitter!' },
];

export const ICE_CREAM_CONES = [
  { id: 'crater-waffle', name: 'Crater Waffle', color: '#d99a5b', stripe: '#a66d32', sugary: true },
  { id: 'nebula-cup', name: 'Starlight Cup', color: '#7d58b8', stripe: '#b896ff', sugary: false },
  { id: 'comet-cone', name: 'Crystal Cone', color: '#6fd6e8', stripe: '#2f8da3', sugary: true },
  { id: 'veggie-cup', name: 'Robo Veggie Bowl', color: '#58b86a', stripe: '#2e753c', sugary: false },
];

export const ICE_CREAM_SCOOPS = [
  { id: 'moonberry', name: 'Moonberry Glow', color: '#a86bff', dot: '#f0dcff', sugary: true, stickerId: 'shop:moonberry-glow-scoop' },
  { id: 'diamond', name: 'Diamond Crunch', color: '#7de8ff', dot: '#ffffff', sugary: true, stickerId: 'shop:diamond-crunch-cone' },
  { id: 'comet-mint', name: 'Comet Mint', color: '#62f0b2', dot: '#d6ffec', sugary: true, stickerId: 'shop:comet-mint-cone' },
  { id: 'saturn-swirl', name: 'Saturn Swirl', color: '#ffd966', dot: '#ff9642', sugary: true, stickerId: null },
  { id: 'eyeball-lime', name: 'Eyeball Lime', color: '#9bff52', dot: '#2e4d12', sugary: true, stickerId: null },
  { id: 'sugar-free-lettuce', name: 'Space Lettuce Sorbet (0 Sugar!)', color: '#72cf78', dot: '#c2f7c5', sugary: false, stickerId: null },
];

export const ICE_CREAM_TOPPINGS = [
  { id: 'stars', name: '✨ Star Sprinkles', icon: '✨', sugary: true },
  { id: 'rings', name: '🪐 Mini Sugar Rings', icon: '🪐', sugary: true },
  { id: 'eyeballs', name: '👁️ Eyeball Pearls', icon: '👁️', sugary: true },
  { id: 'slime', name: '🫧 Glowing Slime Drizzle', icon: '🫧', sugary: true },
  { id: 'berries', name: '🫐 Zero-G Bubbles', icon: '🫐', sugary: false },
  { id: 'lettuce-leaf', name: '🥬 Fresh Space Lettuce Leaf', icon: '🥬', sugary: false },
];
