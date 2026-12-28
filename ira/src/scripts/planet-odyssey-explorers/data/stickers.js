/**
 * MEGA Unlockable Sticker Book — EXACTLY 76 stickers across 6 chapters!
 * (15 + 20 + 10 + 8 + 13 + 10 = 76)
 */
export const STICKER_CHAPTERS = [
  { id: 'planets', label: '🪐 Planets & Moons', count: 15 },
  { id: 'stars', label: '✨ Stars & Supernova', count: 20 },
  { id: 'base', label: '🏠 Base & Gear', count: 10 },
  { id: 'aliens', label: '🛸 Aliens & TRAPPIST-1e', count: 8 },
  { id: 'shops', label: '🛍️ Wacky Shops & Ice Cream', count: 13 },
  { id: 'badges', label: '🔬 Science Badges', count: 10 },
];

export const STICKERS = [
  // ---- Chapter 1: Planets & Moons (15) ----
  { id: 'planet:mercury', chapter: 'planets', name: 'Mercury', icon: '⚫', color: '#a39c93', hint: 'Visit Mercury on the Galaxy Map!', fact: 'Hidden craters at Mercury\'s poles stay freezing cold and hold real ice!' },
  { id: 'planet:venus', chapter: 'planets', name: 'Venus', icon: '🟡', color: '#e8c47a', hint: 'Visit Venus\'s Sky-Pod clouds!', fact: 'Venus spins backward compared to most planets, and its clouds trap blazing heat!' },
  { id: 'planet:earth', chapter: 'planets', name: 'Earth', icon: '🌍', color: '#4a90d9', hint: 'Visit Home Sweet Earth!', fact: 'Earth is the only known world with liquid oceans on top and edible green leaves!' },
  { id: 'planet:moon', chapter: 'planets', name: 'The Moon', icon: '🌕', color: '#d4d3cf', hint: 'Hop onto The Moon!', fact: 'Footprints left by Apollo astronauts can stay on the Moon for millions of years — no wind!' },
  { id: 'planet:mars', chapter: 'planets', name: 'Mars', icon: '🔴', color: '#d46342', hint: 'Launch your starter base on Mars!', fact: 'Sunsets on Mars look BLUE because tiny dust scatters red light away!' },
  { id: 'planet:europa', chapter: 'planets', name: 'Europa', icon: '🧊', color: '#9fc5de', hint: 'Land on Jupiter\'s icy moon Europa!', fact: 'Europa has MORE liquid water under its ice than all of Earth\'s oceans combined!' },
  { id: 'planet:enceladus', chapter: 'planets', name: 'Enceladus', icon: '💦', color: '#b9def5', hint: 'Visit Saturn\'s geyser moon!', fact: 'Enceladus blasts shimmering water plumes hundreds of miles into space!' },
  { id: 'planet:jupiter', chapter: 'planets', name: 'Jupiter', icon: '🟠', color: '#e09d67', hint: 'Build a Sky-Pod above Jupiter!', fact: 'Jupiter\'s Great Red Spot is a hurricane bigger than the whole planet Earth!' },
  { id: 'planet:saturn', chapter: 'planets', name: 'Saturn', icon: '🪐', color: '#ebd498', hint: 'Float beside Saturn\'s rings!', fact: 'Saturn is so light and fluffy (mostly gas) that it\'s less dense than water!' },
  { id: 'planet:titan', chapter: 'planets', name: 'Titan', icon: '🍊', color: '#e69f47', hint: 'Explore Titan\'s orange sky!', fact: 'Titan has thick orange air, rain, and real lakes made of freezing liquid methane!' },
  { id: 'planet:uranus', chapter: 'planets', name: 'Uranus', icon: '🩵', color: '#8ee6eb', hint: 'Visit tilted sideways Uranus!', fact: 'Uranus rolls around the Sun almost completely on its side!' },
  { id: 'planet:neptune', chapter: 'planets', name: 'Neptune', icon: '🔵', color: '#446ee8', hint: 'Brave Neptune\'s supersonic winds!', fact: 'Neptune was the first planet discovered using math before anyone saw it in a telescope!' },
  { id: 'planet:pluto', chapter: 'planets', name: 'Pluto', icon: '🤍', color: '#d9c9ba', hint: 'Visit Pluto\'s icy heart!', fact: 'Pluto\'s giant white heart is a huge glacier of frozen nitrogen snow!' },
  { id: 'planet:first-created', chapter: 'planets', name: 'First Created Planet!', icon: '➕', color: '#ff8ad4', hint: 'Tap "+ Planet" to invent your very first planet!', fact: 'Every real star system started from swirling dust and rock — just like your imagination!' },
  { id: 'planet:master-world-maker', chapter: 'planets', name: 'Master World Maker', icon: '🌟', color: '#f6d453', hint: 'Create 3 custom planets!', fact: 'Astronomers have found over 5,500 real exoplanets — and counting!' },

  // ---- Chapter 2: Stars, Supernova & Deep Space (20) ----
  { id: 'space:sun', chapter: 'stars', name: 'Our Sun', icon: '☀️', color: '#ffd43b', hint: 'Inspect Our Sun behind heat shields!', fact: 'Sunlight takes about 8 minutes and 20 seconds to travel from the Sun to your nose!' },
  { id: 'space:betelgeuse', chapter: 'stars', name: 'Betelgeuse', icon: '🔥', color: '#ff5d2e', hint: 'Warp to giant Betelgeuse!', fact: 'If Betelgeuse replaced our Sun, it would swallow Mercury, Venus, Earth, AND Mars!' },
  { id: 'space:proxima-centauri', chapter: 'stars', name: 'Proxima Centauri', icon: '❤️', color: '#ff6b6b', hint: 'Visit our closest neighbor star!', fact: 'Even at highway driving speed, it would take over 40 million years to drive there!' },
  { id: 'space:sirius', chapter: 'stars', name: 'Sirius', icon: '💎', color: '#b8e8ff', hint: 'Spot the brightest night-sky star!', fact: 'Sirius shines 25 times brighter than our Sun!' },
  { id: 'space:polaris', chapter: 'stars', name: 'Polaris (North Star)', icon: '🧭', color: '#fff5b8', hint: 'Find the North Star compass!', fact: 'Polaris barely seems to move at night while other stars wheel around it!' },
  { id: 'space:sn-nebula-nursery', chapter: 'stars', name: 'Stage 1: Star Nursery', icon: '🩷', color: '#ff96d5', hint: 'Open 💥 Star Lab → Stage 1!', fact: 'Stars are born when gravity squishes giant cold clouds of hydrogen gas together!' },
  { id: 'space:sn-red-supergiant', chapter: 'stars', name: 'Stage 2: Red Supergiant', icon: '🟠', color: '#ff7b29', hint: 'Scrub to Stage 2 in Star Lab!', fact: 'Supergiants swell huge and fuse heavier elements like carbon, oxygen, and iron!' },
  { id: 'space:sn-explosion', chapter: 'stars', name: 'Stage 3: Supernova BOOM!', icon: '💥', color: '#ffe169', hint: 'Trigger the Supernova in Star Lab!', fact: 'For a few weeks, one exploding star can outshine billions of other stars!' },
  { id: 'space:sn-new-nebula', chapter: 'stars', name: 'Stage 4a: New Nebula', icon: '🌈', color: '#7be8ff', hint: 'Pick Ending A in Star Lab!', fact: 'Supernova clouds recycle stardust into brand-new planets — and people!' },
  { id: 'space:sn-pulsar', chapter: 'stars', name: 'Stage 4b: Spinning Pulsar', icon: '🚨', color: '#66f5ff', hint: 'Pick Ending B (or visit Pulsar)!', fact: 'Some pulsars spin hundreds of times every single second!' },
  { id: 'space:sn-black-hole', chapter: 'stars', name: 'Stage 4c: Black Hole', icon: '🕳️', color: '#8f6be8', hint: 'Visit Black Hole or pick Ending C!', fact: 'Black holes bend starlight right around them like a giant cosmic magnifying lens!' },
  { id: 'space:black-hole-merger', chapter: 'stars', name: 'Black Hole Merger', icon: '🌊', color: '#9b78ff', hint: 'Watch gravitational wave ripples!', fact: 'LIGO detectors feel ripples thinner than 1/1,000th of a single proton!' },
  { id: 'space:pillars-of-creation', chapter: 'stars', name: 'Pillars of Creation', icon: '🏛️', color: '#e8a25d', hint: 'Visit Pillars of Creation!', fact: 'These cosmic dust towers are roughly 4 to 5 light-years tall!' },
  { id: 'space:orion-nebula', chapter: 'stars', name: 'Orion Nebula', icon: '🌸', color: '#ff78c8', hint: 'Peek inside the Orion Nebula!', fact: 'You can see Orion Nebula with binoculars as a fuzzy star in Orion\'s sword!' },
  { id: 'space:solar-eclipse', chapter: 'stars', name: 'Solar Eclipse', icon: '🌑', color: '#3b4266', hint: 'View Eclipse & Aurora Sky!', fact: 'The Sun is 400× wider than the Moon — and 400× farther away — so they match perfectly!' },
  { id: 'space:neon-aurora', chapter: 'stars', name: 'Neon Aurora', icon: '🟩', color: '#5cffbd', hint: 'Spot a glowing aurora over a base!', fact: 'Auroras glow green & purple when solar wind sparkles into a planet\'s magnetic air!' },
  { id: 'space:asteroid-belt', chapter: 'stars', name: 'Asteroid Belt', icon: '🪨', color: '#8d837a', hint: 'Mine rocks in the Asteroid Belt!', fact: 'Spacecraft can zip straight through the belt safely because rocks are huge distances apart!' },
  { id: 'space:comet-trail', chapter: 'stars', name: 'Comet Trail', icon: '🌠', color: '#a8f0ff', hint: 'Ride alongside the Comet Trail!', fact: 'A comet\'s tail always points AWAY from the Sun — pushed by sunlight and solar wind!' },
  { id: 'space:andromeda-galaxy', chapter: 'stars', name: 'Andromeda Galaxy', icon: '🌌', color: '#d9a6ff', hint: 'Warp to Andromeda Galaxy!', fact: 'Andromeda holds about 1 trillion stars — double our Milky Way!' },
  { id: 'space:secret-wormhole', chapter: 'stars', name: 'Secret Wormhole', icon: '🌀', color: '#ff70d6', hint: 'Jump through the Secret Wormhole!', fact: 'Wormholes bend space like folding a piece of paper so far-away places touch!' },

  // ---- Chapter 3: Base Rooms & Gear (10) ----
  { id: 'base:hub-dome', chapter: 'base', name: 'Center Hub Dome', icon: '🏠', color: '#ffd86b', hint: 'Starter dome in your very first base!', fact: 'Real space habitats keep air pressure steady so astronauts don\'t need helmets inside.' },
  { id: 'base:led-greenhouse', chapter: 'base', name: 'Pink LED Greenhouse', icon: '💡', color: '#ff70c8', hint: 'Build or tap an LED Greenhouse!', fact: 'Astronauts on the ISS use pink-and-purple LED lights because plants love red & blue light!' },
  { id: 'base:first-space-lettuce', chapter: 'base', name: 'First Space Lettuce', icon: '🥬', color: '#61c46d', hint: 'Harvest fresh lettuce from your Greenhouse!', fact: 'NASA\'s "Veggie" garden grew real edible red romaine lettuce in space in 2015!' },
  { id: 'base:solar-panel', chapter: 'base', name: 'Solar Panel Array', icon: '☀️', color: '#4a90d9', hint: 'Place a Solar Panel Array!', fact: 'Sunlight turns straight into electricity with zero smoke or noisy engines!' },
  { id: 'base:battery-tower', chapter: 'base', name: 'Battery Tower', icon: '🔋', color: '#f5b82e', hint: 'Build a Battery Tower!', fact: 'Because nights on the Moon last 14 Earth days, giant batteries are super important!' },
  { id: 'base:ice-melter', chapter: 'base', name: 'Ice Melter Tank', icon: '💧', color: '#58c0ff', hint: 'Build an Ice Melter Tank!', fact: 'Space stations recycle over 90% of their water — even sweat and moisture in the air!' },
  { id: 'base:rover', chapter: 'base', name: 'Crater Rover', icon: '🚙', color: '#eb8b3e', hint: 'Go on a Rover survival run!', fact: 'Real Mars Rovers like Perseverance have 6 chunky wheels and a tiny helicopter buddy!' },
  { id: 'base:sky-pod-station', chapter: 'base', name: 'Sky-Pod Station', icon: '🎈', color: '#70d6ff', hint: 'Visit any gas giant (Jupiter, Saturn, Uranus, Neptune)!', fact: 'Gas giants have no solid ground to land on — only swirling clouds getting thicker and hotter!' },
  { id: 'base:telescope-deck', chapter: 'base', name: 'Telescope Lab', icon: '🔬', color: '#9c78ff', hint: 'Build a Telescope Lab!', fact: 'The James Webb Space Telescope uses golden mirrors to peek 13+ billion years back in time!' },
  { id: 'base:storm-shield', chapter: 'base', name: "Stella & Robo's Pod", icon: '🐾', color: '#df6aa8', hint: 'Build Stella & Robo\'s Cozy Pod!', fact: 'Happy, cozy spaces help astronauts stay cheerful on long missions far from home!' },

  // ---- Chapter 4: Aliens & TRAPPIST-1e (8) ----
  { id: 'alien:mystery-ship', chapter: 'aliens', name: 'Mystery Alien Ship', icon: '🛸', color: '#5ce1e6', hint: 'Spot a glowing UFO on your ridge or Rover run!', fact: 'Real sky mysteries (UAPs) are usually balloons, satellites, or meteors — but a few keep scientists curious!' },
  { id: 'alien:green-alien-friend', chapter: 'aliens', name: 'Green Alien Friend', icon: '👽', color: '#7be87e', hint: 'Meet the green-head, black-eyes, white-suit alien!', fact: 'No helmet bowl or backpack needed — they breathe their own home planet\'s air!' },
  { id: 'alien:alien-signal', chapter: 'aliens', name: 'Alien Radio Signal', icon: '📡', color: '#61e8c4', hint: 'Track a UFO signal beam!', fact: 'Scientists use giant radio dishes on Earth to listen quietly for any possible messages from space!' },
  { id: 'alien:trappist-1e', chapter: 'aliens', name: 'TRAPPIST-1e', icon: '🟥', color: '#e65a74', hint: 'Travel to the Alien Base on TRAPPIST-1e!', fact: 'TRAPPIST-1e is a real Earth-sized world 40 light-years away inside its star\'s Goldilocks Zone!' },
  { id: 'alien:twin-sisters', chapter: 'aliens', name: 'Sister Planet Sky', icon: '🪐', color: '#b57cff', hint: 'Explore the TRAPPIST-1e base view!', fact: 'TRAPPIST-1\'s planets orbit so close that standing on one, the others look bigger than our Moon!' },
  { id: 'alien:europa-ice-portal', chapter: 'aliens', name: 'Europa Ice Portal', icon: '🌀', color: '#72d8ff', hint: 'Use the Europa portal from TRAPPIST-1e!', fact: 'Warm volcanic vents under Europa\'s ice could power whole ecosystems with zero sunlight!' },
  { id: 'alien:space-lettuce-gift', chapter: 'aliens', name: 'Space Lettuce Gift', icon: '🥗', color: '#7ce38b', hint: 'Share fresh Space Lettuce with an alien!', fact: 'Sharing home-grown veggies makes instant friends across the whole galaxy!' },
  { id: 'alien:best-friends-badge', chapter: 'aliens', name: 'Cosmic Best Friends!', icon: '🤝', color: '#ff96d5', hint: 'Befriend the aliens & unlock their home base!', fact: 'Science says life might look totally different on other worlds — friendly teamwork works everywhere!' },

  // ---- Chapter 5: Wacky Shops & Ice Cream (13) ----
  { id: 'shop:eyeball-juice', chapter: 'shops', name: 'Eyeball Juice', icon: '👁️', color: '#7ef29d', hint: 'Buy Eyeball Juice in the Alien Base!', fact: 'Your eye lens bends light upside down, and your clever brain flips the picture right back!' },
  { id: 'shop:organ-cake', chapter: 'shops', name: 'Organ Cake', icon: '🫀', color: '#ff7fa3', hint: 'Buy Organ Cake in the Alien Base!', fact: 'Your heart pumps blood through miles of tiny vessels about 100,000 times a day!' },
  { id: 'shop:glowing-slime-snacks', chapter: 'shops', name: 'Glowing Slime Snacks', icon: '🫧', color: '#9bff5c', hint: 'Buy Glowing Slime Snacks!', fact: 'Fireflies and glowing deep-sea fish make cold light using chemistry called bioluminescence!' },
  { id: 'shop:booger-boba', chapter: 'shops', name: 'Booger Boba', icon: '🧋', color: '#b8ed5e', hint: 'Buy Booger Boba!', fact: 'Real mucus keeps your nose & lungs clean by catching sneaky dust and germs!' },
  { id: 'shop:brain-jelly-cupcakes', chapter: 'shops', name: 'Brain-Jelly Cupcakes', icon: '🧁', color: '#f29bc6', hint: 'Buy Brain-Jelly Cupcakes!', fact: 'Your brain has about 86 billion tiny helper cells called neurons!' },
  { id: 'shop:tentacle-noodles', chapter: 'shops', name: 'Tentacle Noodles', icon: '🍜', color: '#9c78ff', hint: 'Buy Tentacle Noodles!', fact: 'Octopuses have 3 hearts — two pump blood to their gills and one to the rest of their body!' },
  { id: 'shop:galaxy-gummy-worms', chapter: 'shops', name: 'Galaxy Gummy Worms', icon: '🐛', color: '#5ec9ff', hint: 'Buy Galaxy Gummy Worms!', fact: 'Space telescopes actually spotted simple sugar-like building blocks in giant star clouds!' },
  { id: 'shop:fossil-cookies', chapter: 'shops', name: 'Fossil Cookies', icon: '🍪', color: '#d9a46f', hint: 'Buy Fossil Cookies!', fact: 'Rovers on Mars search old clay lake beds for tiny fossil clues from billions of years ago!' },
  { id: 'shop:meteor-nachos', chapter: 'shops', name: 'Meteor Nachos', icon: '🧀', color: '#ffd147', hint: 'Buy Meteor Nachos!', fact: 'A rock in space is a meteoroid, a glowing streak is a meteor, and on the ground it\'s a meteorite!' },
  { id: 'shop:moonberry-glow-scoop', chapter: 'shops', name: 'Moonberry Glow Scoop', icon: '🍨', color: '#a86bff', hint: 'Craft Alien Ice Cream with Moonberry Glow!', fact: 'Astronaut ice cream is freeze-dried so it doesn\'t melt and float all over the spaceship!' },
  { id: 'shop:diamond-crunch-cone', chapter: 'shops', name: 'Diamond Crunch Cone', icon: '💠', color: '#7de8ff', hint: 'Craft Alien Ice Cream with Diamond Crunch!', fact: 'Real diamonds are pure carbon atoms squeezed super tightly deep inside planets!' },
  { id: 'shop:comet-mint-cone', chapter: 'shops', name: 'Comet Mint Cone', icon: '🍦', color: '#62f0b2', hint: 'Craft Alien Ice Cream with Comet Mint!', fact: 'Real ice in space stays rock-hard because shadows can drop below −200°C!' },
  { id: 'shop:robo-sparkle-sneeze', chapter: 'shops', name: 'Robo Sparkle Sneeze!', icon: '🤧', color: '#ffe169', hint: 'Hand a sugary Alien Ice Cream to Robo!', fact: 'Classic Robo rule: he\'s allergic to sugar — always check ingredients!' },

  // ---- Chapter 6: Science Badges (10) ----
  { id: 'badge:ocean-scientist', chapter: 'badges', name: 'Hidden Ocean Scientist', icon: '🌊', color: '#4db8ff', hint: 'Visit both Europa AND Enceladus!', fact: 'Earth isn\'t the only place with oceans — icy moons hide huge salty seas underground!' },
  { id: 'badge:first-space-farmer', chapter: 'badges', name: 'First Space Farmer', icon: '🌱', color: '#51a351', hint: 'Harvest 3 Space Lettuce leaves!', fact: 'Growing food in space makes oxygen AND fresh snacks for long Mars trips!' },
  { id: 'badge:gas-giant-pilot', chapter: 'badges', name: 'Gas Giant Pilot', icon: '🎈', color: '#f0b429', hint: 'Visit 2 gas or ice giants!', fact: 'Jupiter, Saturn, Uranus & Neptune are huge worlds with no solid rocky surface!' },
  { id: 'badge:gravity-stretcher', chapter: 'badges', name: 'Gravity Stretcher', icon: '🌀', color: '#9c78ff', hint: 'Visit Black Hole & Black Hole Merger!', fact: 'Getting way too close to a black hole would stretch objects out like spaghetti ("spaghettification!")!' },
  { id: 'badge:size-explorer', chapter: 'badges', name: 'Size Explorer', icon: '📏', color: '#4a90d9', hint: 'Compare Earth & Betelgeuse in 📏 Sizes!', fact: 'Betelgeuse is roughly 97,000 times wider across than Earth!' },
  { id: 'badge:stardust-kid', chapter: 'badges', name: 'Stardust Kid', icon: '✨', color: '#ff8ad4', hint: 'Complete all 3 Supernova stages + 1 ending!', fact: 'Nearly every heavy atom in your body was cooked inside an ancient star!' },
  { id: 'badge:weather-watcher', chapter: 'badges', name: 'Weather Watcher', icon: '🌦️', color: '#5ce1e6', hint: 'Experience 3 planets with different weather!', fact: 'Space weather includes dust storms, methane rain, diamond hail, and glowing auroras!' },
  { id: 'badge:warp-speed-pioneer', chapter: 'badges', name: 'Warp Speed Pioneer', icon: '🚀', color: '#df6aa8', hint: 'Visit 6 different worlds on the Galaxy Map!', fact: 'Light zooms 300,000 km every second — circling Earth 7.5 times in 1 blink!' },
  { id: 'badge:meteor-dodger', chapter: 'badges', name: 'Brave Rover Driver', icon: '🛡️', color: '#eb8b3e', hint: 'Complete 3 Rover / Sky-Pod runs!', fact: 'Smart mission planners always bring extra backup batteries and safe return beams!' },
  { id: 'badge:master-odyssey-explorer', chapter: 'badges', name: 'Master Odyssey Explorer!', icon: '👑', color: '#ffd43b', hint: 'Unlock 30+ stickers in your MEGA Sticker Book!', fact: 'You\'re officially a cosmic scientist, builder, chef, and alien diplomat!' },
];

export const STICKER_MAP = Object.fromEntries(STICKERS.map((s) => [s.id, s]));
export const TOTAL_STICKERS = STICKERS.length; // Exact count: 76!
