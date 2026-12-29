/**
 * 80 Collectible Stickers across 6 Chapters for Yum Across the Universe!
 * Tracks everything you have done (countries, planets, cooking, swaps, aliens,
 * birthdays, outfits, truck decor, stories, pronunciation & music!).
 */
export const STICKER_CHAPTERS = [
  { id: 'all', label: 'All (80)', emoji: '🌈' },
  { id: 'crew', label: 'Crew', emoji: '👋' },
  { id: 'earth', label: 'Earth', emoji: '🌍' },
  { id: 'space', label: 'Space', emoji: '🚀' },
  { id: 'alien', label: 'Aliens', emoji: '👽' },
  { id: 'cooking', label: 'Kitchen & Bday', emoji: '🎂' },
  { id: 'style', label: 'Style & Stories', emoji: '✨' },
];

const hasPlace = (s, id) => (s.visitedPlaces || []).includes(id);
const hasCooked = (s, id) => (s.cookedDishIds || []).includes(id);
const hasUnlocked = (s, id) => (s.unlockedRecipeIds || []).includes(id);
const activeChar = (s, id) => s.players?.p1?.characterId === id || (s.mode === 2 && s.players?.p2?.characterId === id);

export const STICKERS = [
  // --- CHAPTER 1: CREW (10) ---
  { id: 'crew-first', ch: 'crew', emoji: '🎉', name: 'Kitchen Open!', desc: 'Started Yum Across the Universe!', check: () => true },
  { id: 'crew-ira', ch: 'crew', emoji: '⭐', name: 'Chef Ira (EE-rah!)', desc: 'Played as Ira (spelled I-R-A!)', check: (s) => activeChar(s, 'ira') },
  { id: 'crew-myrah', ch: 'crew', emoji: '🎀', name: 'Myrah Two Pigtails', desc: 'Played as Myrah (M-Y-R-A-H)!', check: (s) => activeChar(s, 'myrah') },
  { id: 'crew-kritu', ch: 'crew', emoji: '🐬', name: 'Kritu One Pigtail', desc: 'Played as Kritu (K-R-I-T-U)!', check: (s) => activeChar(s, 'kritu') },
  { id: 'crew-martina', ch: 'crew', emoji: '👓', name: 'Martina Big Braid', desc: 'Played as Martina with blue glasses!', check: (s) => activeChar(s, 'martina') },
  { id: 'crew-mia', ch: 'crew', emoji: '👟', name: 'Speedy Chef Mia', desc: 'Played as Mia!', check: (s) => activeChar(s, 'mia') },
  { id: 'crew-ziggy', ch: 'crew', emoji: '🌀', name: 'Ziggy Flip Ace', desc: 'Played as Ziggy!', check: (s) => activeChar(s, 'ziggy') },
  { id: 'crew-stella', ch: 'crew', emoji: '🐶', name: 'Stella Sous Chef', desc: 'Played as Stella the dog-human!', check: (s) => activeChar(s, 'stella') },
  { id: 'crew-robo', ch: 'crew', emoji: '🤖', name: 'Chef Robo', desc: 'Played as Robo (careful with sugar!)', check: (s) => activeChar(s, 'robo') },
  { id: 'crew-2p', ch: 'crew', emoji: '👫', name: 'Dynamic Kitchen Duo', desc: 'Started 2-Player co-op mode!', check: (s) => s.mode === 2 },

  // --- CHAPTER 2: EARTH (18) ---
  { id: 'earth-jp', ch: 'earth', emoji: '🇯🇵', name: 'Japan Stamp', desc: 'Visited Japan & Mt. Fuji!', check: (s) => hasPlace(s, 'jp') },
  { id: 'earth-in', ch: 'earth', emoji: '🇮🇳', name: 'India Stamp', desc: 'Visited India!', check: (s) => hasPlace(s, 'in') },
  { id: 'earth-it', ch: 'earth', emoji: '🇮🇹', name: 'Italy Stamp', desc: 'Visited Italy (Pizza Margherita!)', check: (s) => hasPlace(s, 'it') },
  { id: 'earth-mx', ch: 'earth', emoji: '🇲🇽', name: 'Mexico Stamp', desc: 'Visited Mexico!', check: (s) => hasPlace(s, 'mx') },
  { id: 'earth-fr', ch: 'earth', emoji: '🇫🇷', name: 'France Stamp', desc: 'Visited France (Ratatouille!)', check: (s) => hasPlace(s, 'fr') },
  { id: 'earth-ru', ch: 'earth', emoji: '🇷🇺', name: 'Russia Stamp', desc: 'Visited Russia (Blini!)', check: (s) => hasPlace(s, 'ru') },
  { id: 'earth-cn', ch: 'earth', emoji: '🇨🇳', name: 'China Stamp', desc: 'Visited China!', check: (s) => hasPlace(s, 'cn') },
  { id: 'earth-kr', ch: 'earth', emoji: '🇰🇷', name: 'South Korea Stamp', desc: 'Visited South Korea!', check: (s) => hasPlace(s, 'kr') },
  { id: 'earth-br', ch: 'earth', emoji: '🇧🇷', name: 'Brazil Stamp', desc: 'Visited Brazil!', check: (s) => hasPlace(s, 'br') },
  { id: 'earth-eg', ch: 'earth', emoji: '🇪🇬', name: 'Egypt Stamp', desc: 'Visited Egypt & the Pyramids!', check: (s) => hasPlace(s, 'eg') },
  { id: 'earth-ng', ch: 'earth', emoji: '🇳🇬', name: 'Nigeria Stamp', desc: 'Visited Nigeria!', check: (s) => hasPlace(s, 'ng') },
  { id: 'earth-gr', ch: 'earth', emoji: '🇬🇷', name: 'Greece Stamp', desc: 'Visited Greece!', check: (s) => hasPlace(s, 'gr') },
  { id: 'earth-gb', ch: 'earth', emoji: '🇬🇧', name: 'UK Stamp', desc: 'Visited the UK (Sandwich!)', check: (s) => hasPlace(s, 'gb') },
  { id: 'earth-ca', ch: 'earth', emoji: '🇨🇦', name: 'Canada Stamp', desc: 'Visited Canada!', check: (s) => hasPlace(s, 'ca') },
  { id: 'earth-au', ch: 'earth', emoji: '🇦🇺', name: 'Australia Stamp', desc: 'Visited Australia!', check: (s) => hasPlace(s, 'au') },
  { id: 'earth-5', ch: 'earth', emoji: '🧳', name: 'Globe Trotter', desc: 'Visited 5 places!', check: (s) => (s.visitedPlaces || []).length >= 5 },
  { id: 'earth-10', ch: 'earth', emoji: '🗺️', name: 'World Atlas Explorer', desc: 'Visited 10 places!', check: (s) => (s.visitedPlaces || []).length >= 10 },
  { id: 'earth-20', ch: 'earth', emoji: '🌎', name: 'Mega Map Champion', desc: 'Visited 20 places!', check: (s) => (s.visitedPlaces || []).length >= 20 },

  // --- CHAPTER 3: SPACE (12) ---
  { id: 'space-moon', ch: 'space', emoji: '🌕', name: 'NASA Moon Lunch', desc: 'Visited the Moon NASA base!', check: (s) => hasPlace(s, 'moon') },
  { id: 'space-trappist', ch: 'space', emoji: '👽', name: 'TRAPPIST-1e Arrival', desc: 'Landed on TRAPPIST-1e!', check: (s) => hasPlace(s, 'trappist-1e') },
  { id: 'space-mars', ch: 'space', emoji: '🔴', name: 'Mars Crater Diner', desc: 'Visited Mars!', check: (s) => hasPlace(s, 'mars') },
  { id: 'space-europa', ch: 'space', emoji: '🧊', name: 'Europa Ice Café', desc: 'Visited Europa!', check: (s) => hasPlace(s, 'europa') },
  { id: 'space-saturn', ch: 'space', emoji: '🪐', name: 'Saturn Rings Truck', desc: 'Visited Saturn’s Rings!', check: (s) => hasPlace(s, 'saturn') },
  { id: 'space-betel', ch: 'space', emoji: '💥', name: 'Betelgeuse Lookout', desc: 'Visited giant red Betelgeuse!', check: (s) => hasPlace(s, 'betelgeuse') },
  { id: 'space-2', ch: 'space', emoji: '🚀', name: 'Orbit Rookie', desc: 'Visited 2 space stops!', check: (s) => ['moon','trappist-1e','mars','europa','saturn','betelgeuse'].filter((id) => hasPlace(s, id)).length >= 2 },
  { id: 'space-4', ch: 'space', emoji: '✨', name: 'Starlight Cruiser', desc: 'Visited 4 space stops!', check: (s) => ['moon','trappist-1e','mars','europa','saturn','betelgeuse'].filter((id) => hasPlace(s, id)).length >= 4 },
  { id: 'space-all', ch: 'space', emoji: '🌌', name: 'Galaxy Captain!', desc: 'Visited all 6 space stops!', check: (s) => ['moon','trappist-1e','mars','europa','saturn','betelgeuse'].every((id) => hasPlace(s, id)) },
  { id: 'space-nasa-meal', ch: 'space', emoji: '🧀', name: 'Zero-G Delivery', desc: 'Cooked Moon Astro Mac or Burgers!', check: (s) => hasCooked(s, 'moon-mac') || hasCooked(s, 'moon-ramen') },
  { id: 'space-moon-ramen', ch: 'space', emoji: '🍜', name: 'Rocket Fuel Soup', desc: 'Unlocked Moon Rocket Fuel Soup!', check: (s) => hasUnlocked(s, 'moon-ramen') },
  { id: 'space-postcard', ch: 'space', emoji: '📸', name: 'Space Photographer', desc: 'Saved a Yum Dish Postcard!', check: (s) => (s.postcardsSaved || 0) >= 1 },

  // --- CHAPTER 4: ALIENS & TASTE TEST (14) ---
  { id: 'alien-goulash', ch: 'alien', emoji: '👁️', name: 'Eyeball Goulash!', desc: 'Cooked Ira’s signature Eyeball Goulash!', check: (s) => hasCooked(s, 'alien-eyeball-goulash') },
  { id: 'alien-boba', ch: 'alien', emoji: '🧋', name: 'Booger Boba Pop', desc: 'Cooked silly Booger Boba!', check: (s) => hasCooked(s, 'alien-booger-boba') },
  { id: 'alien-slime', ch: 'alien', emoji: '🟢', name: 'Glowing Slime Chef', desc: 'Cooked Glowing Slime Soup!', check: (s) => hasCooked(s, 'alien-slime-soup') },
  { id: 'alien-worms', ch: 'alien', emoji: '🪱', name: 'Wormy Glow-Noodles', desc: 'Unlocked Wormy Glow-Noodles!', check: (s) => hasUnlocked(s, 'alien-wormy-noodles') },
  { id: 'alien-organ', ch: 'alien', emoji: '🧁', name: 'Organ Cupcake Baker', desc: 'Unlocked Organ Cupcake!', check: (s) => hasUnlocked(s, 'alien-organ-cupcake') },
  { id: 'alien-tacos', ch: 'alien', emoji: '🐙', name: 'Tentacle Tacos', desc: 'Unlocked Tentacle Tacos!', check: (s) => hasUnlocked(s, 'alien-tentacle-tacos') },
  { id: 'alien-meteor', ch: 'alien', emoji: '☄️', name: 'Meteor Meatballs', desc: 'Unlocked Meteor Meatballs!', check: (s) => hasUnlocked(s, 'alien-meteor-balls') },
  { id: 'alien-brain', ch: 'alien', emoji: '🧠', name: 'Brain-Freeze Pie', desc: 'Unlocked Brain-Freeze Jelly Pie!', check: (s) => hasUnlocked(s, 'alien-brain-pie') },
  { id: 'alien-floss', ch: 'alien', emoji: '☁️', name: 'Stardust Floss', desc: 'Unlocked Stardust Cotton Candy!', check: (s) => hasUnlocked(s, 'alien-stardust-floss') },
  { id: 'alien-tt-1', ch: 'alien', emoji: '🎭', name: 'First Taste Test!', desc: 'Showed Earth food to alien crowds!', check: (s) => (s.tasteTestsDone || 0) >= 1 },
  { id: 'alien-tt-3', ch: 'alien', emoji: '😂', name: '2 Good, 1 Silly!', desc: 'Hosted 3 Alien Taste-Test Shows!', check: (s) => (s.tasteTestsDone || 0) >= 3 },
  { id: 'alien-tt-5', ch: 'alien', emoji: '👑', name: 'Alien TV Host', desc: 'Hosted 5 Alien Taste-Test Shows!', check: (s) => (s.tasteTestsDone || 0) >= 5 },
  { id: 'alien-bday', ch: 'alien', emoji: '🥳', name: 'Alien Birthday Pal', desc: 'Gave a free alien dessert on TRAPPIST-1e!', check: (s) => (s.birthdayHistory || []).some((b) => b.placeId === 'trappist-1e') },
  { id: 'alien-decor', ch: 'alien', emoji: '🛸', name: 'Neon UFO Sign', desc: 'Bought the Alien Snack Sign!', check: (s) => (s.ownedDecor || []).includes('alien-neon') },

  // --- CHAPTER 5: KITCHEN, SWAPS & BIRTHDAYS (14) ---
  { id: 'kit-1', ch: 'cooking', emoji: '🍳', name: 'First Order Served', desc: 'Cooked & sold 1 dish!', check: (s) => (s.dishesSold || 0) >= 1 },
  { id: 'kit-5', ch: 'cooking', emoji: '🥄', name: 'Busy Food Truck', desc: 'Sold 5 dishes!', check: (s) => (s.dishesSold || 0) >= 5 },
  { id: 'kit-10', ch: 'cooking', emoji: '👨‍🍳', name: 'Master Cook', desc: 'Sold 10 dishes!', check: (s) => (s.dishesSold || 0) >= 10 },
  { id: 'kit-25', ch: 'cooking', emoji: '🏆', name: 'Universe Legend', desc: 'Sold 25 dishes!', check: (s) => (s.dishesSold || 0) >= 25 },
  { id: 'kit-nom', ch: 'cooking', emoji: '🌱', name: 'No Meat Hero', desc: 'Swapped menu with No Meat!', check: (s) => s.dietMode === 'no-meat' || (s.dietSwapsUsed || []).includes('no-meat') },
  { id: 'kit-nov', ch: 'cooking', emoji: '🍖', name: 'No Veg Switch', desc: 'Swapped menu with No Veg!', check: (s) => s.dietMode === 'no-veg' || (s.dietSwapsUsed || []).includes('no-veg') },
  { id: 'kit-c1', ch: 'cooking', emoji: '💡', name: 'Recipe Inventor', desc: 'Already have a custom recipe!', check: (s) => (s.customRecipes || []).length >= 1 },
  { id: 'kit-c2', ch: 'cooking', emoji: '🎨', name: 'Double Inventor', desc: 'Saved 2 custom recipes!', check: (s) => (s.customRecipes || []).length >= 2 },
  { id: 'kit-slot', ch: 'cooking', emoji: '➕', name: 'Extra Recipe Slot', desc: 'Bought an extra custom slot!', check: (s) => (s.customSlots || 3) >= 4 },
  { id: 'kit-b1', ch: 'cooking', emoji: '🎂', name: 'Free Cake Hero', desc: 'Celebrated 1 customer birthday!', check: (s) => (s.birthdaysCelebrated || 0) >= 1 },
  { id: 'kit-b3', ch: 'cooking', emoji: '🎈', name: 'Birthday Party Pro', desc: 'Celebrated 3 birthdays!', check: (s) => (s.birthdaysCelebrated || 0) >= 3 },
  { id: 'kit-b5', ch: 'cooking', emoji: '💌', name: 'Card Artist', desc: 'Handed out 5 Happy Birthday cards!', check: (s) => (s.birthdaysCelebrated || 0) >= 5 },
  { id: 'kit-sneeze', ch: 'cooking', emoji: '🤧', name: 'Robo Sparkle Sneeze!', desc: 'Gave Robo a sugary treat!', check: (s) => (s.roboSneezes || 0) >= 1 },
  { id: 'kit-jp-ramen', ch: 'cooking', emoji: '🍜', name: 'Japan Ramen Star', desc: 'Cooked Japan Ramen!', check: (s) => hasCooked(s, 'jp-ramen') },

  // --- CHAPTER 6: STYLE, STORIES & EXTRAS (12) ---
  { id: 'sty-stories', ch: 'style', emoji: '📖', name: 'Food Historian', desc: 'Opened the 35 Food Stories book!', check: (s) => Boolean(s.openedStories) },
  { id: 'sty-sayit', ch: 'style', emoji: '🗣️', name: 'Say It! Speaker', desc: 'Opened the Pronunciation Guide!', check: (s) => Boolean(s.openedSayIt) },
  { id: 'sty-dj', ch: 'style', emoji: '🎵', name: 'Kitchen DJ', desc: 'Switched cooking music tracks!', check: (s) => Boolean(s.switchedMusic) },
  { id: 'sty-outfit1', ch: 'style', emoji: '👗', name: 'New Clothes!', desc: 'Bought a chef outfit or clothes!', check: (s) => (s.ownedOutfits || []).length >= 2 },
  { id: 'sty-outfit3', ch: 'style', emoji: '👑', name: 'Fashion Superstar', desc: 'Owned 3 outfits or clothes!', check: (s) => (s.ownedOutfits || []).length >= 3 },
  { id: 'sty-decor1', ch: 'style', emoji: '✨', name: 'Truck Decorator', desc: 'Placed fairy lights or truck decor!', check: (s) => (s.ownedDecor || []).length >= 1 },
  { id: 'sty-decor3', ch: 'style', emoji: '🌈', name: 'Sparkly Food Truck', desc: 'Owned 3 truck decorations!', check: (s) => (s.ownedDecor || []).length >= 3 },
  { id: 'sty-coin150', ch: 'style', emoji: '🪙', name: 'Coin Collector', desc: 'Earned 150 total coins!', check: (s) => (s.totalEarned || 0) >= 150 },
  { id: 'sty-coin300', ch: 'style', emoji: '💰', name: 'Space Tycoon', desc: 'Earned 300 total coins!', check: (s) => (s.totalEarned || 0) >= 300 },
  { id: 'sty-pizza', ch: 'style', emoji: '🍕', name: 'Queen Margherita!', desc: 'Cooked Italy Margherita Pizza!', check: (s) => hasCooked(s, 'it-pizza') },
  { id: 'sty-blini', ch: 'style', emoji: '🥞', name: 'Sunny Blini', desc: 'Cooked Russian Blini!', check: (s) => hasCooked(s, 'ru-blini') },
  { id: 'sty-master', ch: 'style', emoji: '🌟', name: 'Yum Master!', desc: 'Unlocked 25+ stickers!', check: (s) => (s.stickers || []).length >= 25 },
];

export const TOTAL_STICKERS = STICKERS.length;

/** Checks state and permanently unlocks any newly earned stickers. Returns array of newly earned sticker objects! */
export function syncStickers(state) {
  if (!Array.isArray(state.stickers)) state.stickers = [];
  const newlyEarned = [];
  for (const st of STICKERS) {
    if (!state.stickers.includes(st.id) && st.check(state)) {
      state.stickers.push(st.id);
      newlyEarned.push(st);
    }
  }
  return newlyEarned;
}
