/**
 * Handcrafted signature dishes (Earth, Moon/NASA, and TRAPPIST-1e Alien Menu!),
 * PLUS automatic authentic Meat + Vegetarian recipe generation for ALL 197 Earth countries!
 *
 * Dietary Rule (Ira's design!):
 * - No Meat button SWAPS meat dishes into vegetarian versions (never hides them!)
 * - No Veg button SWAPS veggie dishes into meaty versions (never hides them!)
 */
import { PLACE_MAP } from './places.js';

export const SIGNATURE_RECIPES = [
  // --- JAPAN (Ira specifically noted vegetarian options alongside meat!) ---
  {
    id: 'jp-ramen',
    placeId: 'jp',
    emoji: '🍜',
    meatName: 'Tonkotsu Ramen',
    vegName: 'Veggie Miso Ramen',
    meatOnlyDesc: 'Savory broth + pork chashu + egg',
    vegDesc: 'Golden miso broth + tofu + corn & nori',
    price: 22,
    unlockCost: 0,
    color: '#e8a84a',
    defaultDiet: 'meat',
    hasSugar: false,
    steps: ['chop', 'mix', 'cook', 'plate'],
    fact: 'Vegetarian miso ramen tastes just as rich using mushrooms, kelp, and toasted sesame!',
  },
  {
    id: 'jp-sushi',
    placeId: 'jp',
    emoji: '🍣',
    meatName: 'Salmon Sushi Roll',
    vegName: 'Avocado Cucumber Sushi',
    meatOnlyDesc: 'Fresh salmon slices + seasoned rice',
    vegDesc: 'Creamy avocado + crisp cucumber + sesame',
    price: 20,
    unlockCost: 0,
    color: '#e07b6e',
    defaultDiet: 'veg',
    hasSugar: false,
    steps: ['chop', 'mix', 'plate'],
    fact: 'Cucumber kappa-maki rolls are one of Japan’s oldest favorite snacks!',
  },
  {
    id: 'jp-mochi',
    placeId: 'jp',
    emoji: '🍡',
    meatName: 'Savory Bacon Dango',
    vegName: 'Strawberry Matcha Mochi',
    meatOnlyDesc: 'Sweet-salty glazed bacon rice skewers',
    vegDesc: 'Chewy sweet rice cake with berry cream',
    price: 18,
    unlockCost: 30,
    color: '#f29bc0',
    defaultDiet: 'veg',
    hasSugar: true,
    steps: ['mix', 'cook', 'plate'],
    fact: 'Careful — sweet Mochi makes Robo do a giant sparkle sneeze!',
  },
  // --- INDIA ---
  {
    id: 'in-curry',
    placeId: 'in',
    emoji: '🍛',
    meatName: 'Butter Chicken & Naan',
    vegName: 'Paneer Tikka & Dosa',
    meatOnlyDesc: 'Creamy tomato curry + warm garlic naan',
    vegDesc: 'Cozy spiced paneer cubes + crispy golden dosa',
    price: 24,
    unlockCost: 0,
    color: '#eb8b3e',
    defaultDiet: 'veg',
    hasSugar: false,
    steps: ['chop', 'mix', 'cook', 'plate'],
    fact: 'Dosas can roll up taller than a wizard hat!',
  },
  // --- ITALY ---
  {
    id: 'it-pizza',
    placeId: 'it',
    emoji: '🍕',
    meatName: 'Pepperoni Pizza',
    vegName: 'Margherita Veggie Pizza',
    meatOnlyDesc: 'Crisp crust + melty cheese + pepperoni',
    vegDesc: 'Red tomato + white mozzarella + green basil',
    price: 22,
    unlockCost: 0,
    color: '#e04f4f',
    defaultDiet: 'veg',
    hasSugar: false,
    steps: ['chop', 'mix', 'cook', 'plate'],
    fact: 'Margherita pizza wears the exact colors of Italy’s flag!',
  },
  {
    id: 'it-pasta',
    placeId: 'it',
    emoji: '🍝',
    meatName: 'Meatball Spaghetti',
    vegName: 'Pesto Rainbow Pasta',
    meatOnlyDesc: 'Twirly pasta + marinara + tender meatballs',
    vegDesc: 'Bright basil pesto + cherry tomatoes + cheese',
    price: 24,
    unlockCost: 35,
    color: '#5eaa61',
    defaultDiet: 'veg',
    hasSugar: false,
    steps: ['chop', 'mix', 'cook', 'plate'],
    fact: 'There are over 350 different pasta shapes in Italy!',
  },
  // --- MEXICO ---
  {
    id: 'mx-tacos',
    placeId: 'mx',
    emoji: '🌮',
    meatName: 'Beef Street Tacos',
    vegName: 'Guac & Black Bean Tacos',
    meatOnlyDesc: 'Warm corn tortilla + sizzling seasoned beef',
    vegDesc: 'Creamy guacamole + warm beans + crisp salsa',
    price: 20,
    unlockCost: 0,
    color: '#f2c14e',
    defaultDiet: 'meat',
    hasSugar: false,
    steps: ['chop', 'cook', 'plate'],
    fact: 'Corn tortillas have been flipped warm in Mexico for thousands of years!',
  },
  // --- FRANCE ---
  {
    id: 'fr-crepes',
    placeId: 'fr',
    emoji: '🥞',
    meatName: 'Ham & Cheese Galette',
    vegName: 'Berry Sweet Crepes',
    meatOnlyDesc: 'Savory buckwheat crepe + melty cheese + ham',
    vegDesc: 'Lacy thin crepe + strawberries + warm vanilla',
    price: 23,
    unlockCost: 35,
    color: '#df6aa8',
    defaultDiet: 'veg',
    hasSugar: true,
    steps: ['mix', 'cook', 'plate'],
    fact: 'Watch out — sweet crepes contain sugar for Robo!',
  },
  // --- RUSSIA ---
  {
    id: 'ru-blini',
    placeId: 'ru',
    emoji: '🥞',
    meatName: 'Savory Caviar-Style Salmon Blini',
    vegName: 'Golden Sun Blini & Berry Jam',
    meatOnlyDesc: 'Warm round pancakes topped with salmon & dill cream',
    vegDesc: 'Round sun-shaped golden pancakes + berry jam & sour cream',
    price: 23,
    unlockCost: 0,
    color: '#f2c14e',
    defaultDiet: 'veg',
    hasSugar: true,
    steps: ['mix', 'cook', 'plate'],
    fact: 'Blini celebrate Maslenitsa — round & golden like the returning spring sun!',
  },
  {
    id: 'ru-pelmeni',
    placeId: 'ru',
    emoji: '🥟',
    meatName: 'Beef & Herb Pelmeni',
    vegName: 'Potato & Mushroom Varenyky',
    meatOnlyDesc: 'Cozy pinched dumplings simmered warm with butter',
    vegDesc: 'Soft pillowy dumplings stuffed with potato & herbs',
    price: 24,
    unlockCost: 35,
    color: '#c9a66b',
    defaultDiet: 'veg',
    hasSugar: false,
    steps: ['chop', 'mix', 'cook', 'plate'],
    fact: 'Families fold dozens of dumplings together around the kitchen table!',
  },
  // --- MOON (NASA!) ---
  {
    id: 'moon-mac',
    placeId: 'moon',
    emoji: '🧀',
    meatName: 'Zero-G Cheeseburger Bites',
    vegName: 'Astro Mac & Space Cheese',
    meatOnlyDesc: 'Tiny bite-sized mini burgers so crumbs don’t float!',
    vegDesc: 'Extra sticky cheese sauce so noodles stay in the bowl!',
    price: 30,
    unlockCost: 0,
    color: '#f2c14e',
    defaultDiet: 'veg',
    hasSugar: false,
    steps: ['chop', 'mix', 'cook', 'plate'],
    fact: 'Astronauts use tortillas instead of bread because bread crumbs float into buttons!',
  },
  {
    id: 'moon-ramen',
    placeId: 'moon',
    emoji: '🚀',
    meatName: 'Rocket Fuel Meatball Soup',
    vegName: 'Moon-Landing Miso Pot',
    meatOnlyDesc: 'Warm savory rescue meal for hungry NASA crews',
    vegDesc: 'Cozy broth in a spill-proof space pouch!',
    price: 32,
    unlockCost: 45,
    color: '#4a90d9',
    defaultDiet: 'meat',
    hasSugar: false,
    steps: ['chop', 'mix', 'cook', 'plate'],
    fact: 'On the Moon you weigh 6 times less — and soup bubbles bounce like bouncy balls!',
  },
  // --- TRAPPIST-1e WACKY ALIEN MENU (Ira's Eyeball Goulash + friends!) ---
  {
    id: 'alien-eyeball-goulash',
    placeId: 'trappist-1e',
    emoji: '👁️',
    meatName: 'Eyeball Goulash',
    vegName: 'Jelly-Eye Beet Goulash',
    meatOnlyDesc: 'Bouncy eyeball-meatballs in smoky red paprika stew!',
    vegDesc: 'Googly lychee-berry eyes floating in ruby beet goulash!',
    price: 36,
    unlockCost: 0,
    color: '#d93860',
    defaultDiet: 'meat',
    hasSugar: false,
    isAlien: true,
    steps: ['chop', 'mix', 'cook', 'plate'],
    fact: 'Ira’s signature TRAPPIST-1e dish — spooky googly eyeballs optional!',
  },
  {
    id: 'alien-booger-boba',
    placeId: 'trappist-1e',
    emoji: '🧋',
    meatName: 'Savory Slime-Jerky Boba',
    vegName: 'Booger Boba',
    meatOnlyDesc: 'Giggle-green fizz + salty alien crispies on top!',
    vegDesc: 'Squishy lime tapioca "booger" pearls in glowing milk tea!',
    price: 28,
    unlockCost: 0,
    color: '#73d94e',
    defaultDiet: 'veg',
    hasSugar: true,
    isAlien: true,
    steps: ['mix', 'plate'],
    fact: 'Warning: Robo sneezes neon sparkles if he drinks sweet Booger Boba!',
  },
  {
    id: 'alien-slime-soup',
    placeId: 'trappist-1e',
    emoji: '🟢',
    meatName: 'Slime & Meteor Soup',
    vegName: 'Glowing Slime Soup',
    meatOnlyDesc: 'Bright green kelp broth + crunchy mini space-meatballs!',
    vegDesc: 'Bubbling neon spinach-kelp soup that glows in the dark!',
    price: 30,
    unlockCost: 0,
    color: '#4de09b',
    defaultDiet: 'veg',
    hasSugar: false,
    isAlien: true,
    steps: ['chop', 'mix', 'cook', 'plate'],
    fact: 'Real spinach and kelp make soup turn awesome glowing slime-green!',
  },
  {
    id: 'alien-wormy-noodles',
    placeId: 'trappist-1e',
    emoji: '🪱',
    meatName: 'Wormy Meatball Noodles',
    vegName: 'Wormy Glow-Noodles',
    meatOnlyDesc: 'Wiggly red spaghetti + juicy alien sausage bites!',
    vegDesc: 'Wiggly neon herb noodles with sparkly peas!',
    price: 32,
    unlockCost: 40,
    color: '#a86ee8',
    defaultDiet: 'veg',
    hasSugar: false,
    isAlien: true,
    steps: ['chop', 'mix', 'cook', 'plate'],
    fact: 'Beet and spinach juice dye real pasta bright purple and green!',
  },
  {
    id: 'alien-organ-cupcake',
    placeId: 'trappist-1e',
    emoji: '🧁',
    meatName: 'Savory Bacon-Jam Cupcake',
    vegName: 'Organ Cupcake',
    meatOnlyDesc: 'Cheesy cupcake stuffed with smoky bacon-berry jam!',
    vegDesc: 'Spooky purple cupcake oozing squishy raspberry-jelly core!',
    price: 34,
    unlockCost: 50,
    color: '#b83b6e',
    defaultDiet: 'veg',
    hasSugar: true,
    isAlien: true,
    steps: ['mix', 'cook', 'plate'],
    fact: 'Classic TRAPPIST-1e bakery favorite — straight from Planet Odyssey Explorers!',
  },
  {
    id: 'alien-tentacle-tacos',
    placeId: 'trappist-1e',
    emoji: '🐙',
    meatName: 'Tentacle Tacos',
    vegName: 'Glow-Kelp Crunch Tacos',
    meatOnlyDesc: 'Crispy grilled calamari curls in purple corn shells!',
    vegDesc: 'Crunchy curled kelp strips + starry guacamole!',
    price: 35,
    unlockCost: 55,
    color: '#7a52d4',
    defaultDiet: 'meat',
    hasSugar: false,
    isAlien: true,
    steps: ['chop', 'cook', 'plate'],
    fact: 'Both crispy squid AND crispy seaweed curl up like silly little tentacles!',
  },
  {
    id: 'alien-meteor-balls',
    placeId: 'trappist-1e',
    emoji: '☄️',
    meatName: 'Meteor Meatballs',
    vegName: 'Moon-Mushroom Balls',
    meatOnlyDesc: 'Crater-crispy spiced meatballs orbiting red sauce!',
    vegDesc: 'Roasted bouncy mushroom meteors in smoky tomato dip!',
    price: 34,
    unlockCost: 50,
    color: '#c95c38',
    defaultDiet: 'meat',
    hasSugar: false,
    isAlien: true,
    steps: ['chop', 'mix', 'cook', 'plate'],
    fact: 'Real meteors get tiny bumpy craters — just like crispy roasted snacks!',
  },
  {
    id: 'alien-brain-pie',
    placeId: 'trappist-1e',
    emoji: '🧠',
    meatName: 'Savory Swirl Meat Pie',
    vegName: 'Brain-Freeze Jelly Pie',
    meatOnlyDesc: 'Swirly puff-pastry topping over cozy gravy!',
    vegDesc: 'Chilly pink swirly berry-jelly pie that makes aliens giggle!',
    price: 38,
    unlockCost: 65,
    color: '#ff7fb8',
    defaultDiet: 'veg',
    hasSugar: true,
    isAlien: true,
    steps: ['mix', 'cook', 'plate'],
    fact: 'Warning: Brain-Freeze Pie has sugar — keep extra tissues near Robo!',
  },
  {
    id: 'alien-stardust-floss',
    placeId: 'trappist-1e',
    emoji: '☁️',
    meatName: 'Crunchy Bacon Stardust Cone',
    vegName: 'Stardust Cotton Candy',
    meatOnlyDesc: 'Sweet-salty maple crisp spun into a pink cloud!',
    vegDesc: 'Giant glowing nebula cloud that melts on your tongue!',
    price: 30,
    unlockCost: 45,
    color: '#9b7dff',
    defaultDiet: 'veg',
    hasSugar: true,
    isAlien: true,
    steps: ['mix', 'plate'],
    fact: 'Space clouds in the Orion Nebula actually contain sparkly gas dust — though not real candy!',
  },
];

export const SIGNATURE_MAP = Object.fromEntries(SIGNATURE_RECIPES.map((r) => [r.id, r]));

/**
 * Generates the authentic local dishes for ANY of the 197 Earth countries + 6 space stops!
 */
export function getDishesForPlace(placeId, customRecipes = []) {
  const place = PLACE_MAP[placeId];
  const sig = SIGNATURE_RECIPES.filter((r) => r.placeId === placeId);
  const items = [...sig];

  // Ensure every single Earth country & planet always has its own signature meat+veg dish pair!
  if (place && sig.length === 0) {
    items.push({
      id: `local-${place.id}`,
      placeId: place.id,
      emoji: place.kind === 'space' ? '🛸' : '🍽️',
      meatName: place.meatDish,
      vegName: place.vegDish,
      meatOnlyDesc: `Traditional ${place.name} meat dish`,
      vegDesc: `Traditional ${place.name} vegetarian dish`,
      price: place.kind === 'space' ? 32 : 22,
      unlockCost: 0,
      color: place.palette.accent,
      defaultDiet: 'veg',
      hasSugar: /cake|cookie|pie|sweet|candy|pancake|waffle|pudding|tart|ice cream|shake|doughnut|churro|floss|muffin|crepe|halwa|jam|honey|maple/i.test(
        place.vegDish
      ),
      isAlien: place.customerType === 'alien',
      steps: ['chop', 'mix', 'cook', 'plate'],
      fact: place.fact,
    });
  }

  // On TRAPPIST-1e, also let players cook Earth food? That happens inside Taste Test Show!
  // Always include player's Custom Recipes at the bottom of every menu!
  const custom = customRecipes.map((c) => ({
    id: c.id,
    placeId: 'custom',
    isCustom: true,
    emoji: c.emoji || '⭐',
    meatName: c.hasMeat ? c.name : `${c.name} (Meaty Remix)`,
    vegName: c.hasMeat ? `${c.name} (Veggie Swap)` : c.name,
    meatOnlyDesc: 'Your custom invention — meaty edition!',
    vegDesc: 'Your custom invention — veggie edition!',
    price: c.price || 28,
    unlockCost: 0,
    color: c.color || '#df6aa8',
    defaultDiet: c.hasMeat ? 'meat' : 'veg',
    hasSugar: Boolean(c.hasSugar),
    steps: ['chop', 'mix', 'cook', 'plate'],
    fact: 'Invented by Chef Ira & crew inside Yum Across the Universe!',
    customData: c,
  }));

  return [...items, ...custom];
}

/**
 * Resolves a recipe's display name, description, and active diet variant under Ira's No Meat / No Veg buttons!
 */
export function resolveDishForDiet(dish, dietMode) {
  if (dietMode === 'no-meat') {
    return {
      name: dish.vegName,
      desc: dish.vegDesc,
      mode: 'veg',
      badge: '🌱 Veggie',
      swapped: dish.defaultDiet === 'meat',
    };
  }
  if (dietMode === 'no-veg') {
    return {
      name: dish.meatName,
      desc: dish.meatOnlyDesc,
      mode: 'meat',
      badge: '🍖 Meat',
      swapped: dish.defaultDiet === 'veg',
    };
  }
  const useVeg = dish.defaultDiet === 'veg';
  return {
    name: useVeg ? dish.vegName : dish.meatName,
    desc: useVeg ? dish.vegDesc : dish.meatOnlyDesc,
    mode: useVeg ? 'veg' : 'meat',
    badge: useVeg ? '🌱 Veg' : '🍖 Meat',
    swapped: false,
  };
}

/**
 * Custom Recipe Builder Pantry — respects No Meat / No Veg swaps!
 */
export const CUSTOM_PANTRY = {
  bases: [
    { id: 'noodles', label: 'Noodles', emoji: '🍜', color: '#f2c14e' },
    { id: 'rice', label: 'Fluffy Rice', emoji: '🍚', color: '#fff8ec' },
    { id: 'taco', label: 'Taco Shell', emoji: '🌮', color: '#eb9f44' },
    { id: 'pizza', label: 'Flatbread / Pizza', emoji: '🍕', color: '#e06652' },
    { id: 'soup', label: 'Magic Soup Pot', emoji: '🍲', color: '#5eaa61' },
    { id: 'cupcake', label: 'Cupcake / Cake', emoji: '🧁', color: '#df6aa8', sugar: true },
  ],
  proteins: [
    { id: 'tofu', label: 'Golden Tofu', emoji: '🧈', hasMeat: false, hasVeg: true },
    { id: 'beans', label: 'Cozy Beans', emoji: '🫘', hasMeat: false, hasVeg: true },
    { id: 'paneer', label: 'Cheese Cubes', emoji: '🧀', hasMeat: false, hasVeg: true },
    { id: 'chicken', label: 'Crispy Chicken', emoji: '🍗', hasMeat: true, hasVeg: false },
    { id: 'beef', label: 'Meatballs', emoji: '🍖', hasMeat: true, hasVeg: false },
    { id: 'eyeball', label: 'Googly Eyeballs!', emoji: '👁️', hasMeat: false, hasVeg: false, alien: true },
  ],
  veggies: [
    { id: 'none', label: 'No Veggies', emoji: '✨', hasVeg: false },
    { id: 'carrot', label: 'Sweet Carrots', emoji: '🥕', hasVeg: true },
    { id: 'avocado', label: 'Creamy Avocado', emoji: '🥑', hasVeg: true },
    { id: 'corn', label: 'Sunny Corn', emoji: '🌽', hasVeg: true },
    { id: 'mushroom', label: 'Bouncy Mushrooms', emoji: '🍄', hasVeg: true },
    { id: 'slime-kelp', label: 'Glow Kelp', emoji: '🌿', hasVeg: true, alien: true },
  ],
  sauces: [
    { id: 'tomato', label: 'Ruby Tomato', emoji: '🍅', color: '#e04f4f' },
    { id: 'soy-sparkle', label: 'Miso Soy', emoji: '🥣', color: '#8a5d3b' },
    { id: 'green-slime', label: 'Glow Slime Sauce!', emoji: '🟢', color: '#55e07d' },
    { id: 'mango-gold', label: 'Mango Curry', emoji: '🥭', color: '#f2b830' },
    { id: 'berry-jelly', label: 'Berry Jelly Swirl', emoji: '🍇', color: '#b04ec9', sugar: true },
  ],
  toppings: [
    { id: 'star-cheese', label: 'Star Cheese', emoji: '⭐' },
    { id: 'sesame', label: 'Sesame Sparkles', emoji: '✨' },
    { id: 'boba-pearls', label: 'Booger Boba!', emoji: '🧋' },
    { id: 'sprinkles', label: 'Rainbow Sprinkles', emoji: '🌈', sugar: true },
    { id: 'chilis', label: 'Cozy Spice', emoji: '🌶️' },
  ],
};

/**
 * Friendly & funny Alien Taste Test crowds!
 * Ira's rule: ALWAYS 2 happy crowds + 1 silly "bad!" crowd so nobody feels bad about their country's food!
 */
export const GOOD_ALIEN_QUOTES = [
  'Oh! This is SO GOOD!! 100 glowing stars!',
  'Beep-glorp! Earth food tastes like happy fireworks!',
  'Best bite in 40 light-years!! Seconds please!',
  'Mmm! My antennae are dancing!',
  'This is SO yummy — teach our whole planet!',
];

export const BAD_ALIEN_QUOTES = [
  'Eh... this is so bad! *PTOOEY!* Too Earthy for my tongue!',
  'Blech!! *spits out a sparkle!* More slime please!',
  'Eh, nope! *ptooey!* I’m sticking to Eyeball Goulash!',
  'Whoa — funny crunch! *ptooey!* Give me Booger Boba!',
];
