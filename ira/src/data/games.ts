/**
 * Ira's game shelf. Every game on ira.seth.ltd is listed here once — the
 * homepage cards, in-game "switch game" buttons, sitemap.xml, and JSON-LD
 * structured data all read from this list.
 * To add a new game: add an entry here + a page in src/pages/games/.
 */
export const SITE_NAME = "Ira's Games";
export const SITE_URL = "https://ira.seth.ltd";
export const HOME_TITLE = "Ira's Games — Free Kid-Friendly Browser Games (1 & 2 Player)";
export const HOME_DESCRIPTION =
  "Play free, ad-free browser games designed by Ira (age 8): Yum Across the Universe, Planet Odyssey Explorers, Cozy Crops, Clam Collector, Food Run, and Tag Time. Fun 1 & 2 player games for kids with no login!";

export interface GameInfo {
  id: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  href: string;
  emoji: string;
  /** crayon color for the card + buttons */
  color: string;
  tagline: string;
  /** little sticker badges on the card */
  badges: string[];
  genre: string[];
  ogImage: string;
  ogImageAlt: string;
  updated: string;
  sketch: { src: string; alt: string; width: number; height: number; caption?: string };
  isNew?: boolean;
}

export const GAMES: GameInfo[] = [
  {
    id: "yum-across-the-universe",
    title: "Yum Across the Universe!",
    seoTitle: "Yum Across the Universe! — Free Earth & Space Cooking Game | Ira's Games",
    seoDescription:
      "Play Yum Across the Universe! free in your browser! Cook traditional & custom recipes across all 197 Earth countries, feed NASA astronauts on the Moon, serve Eyeball Goulash on TRAPPIST-1e, swap dishes with No Meat & No Veg buttons, throw free birthday parties, and buy new clothes!",
    href: "/games/yum-across-the-universe/",
    emoji: "🚀",
    color: "var(--crayon-pink)",
    tagline:
      "Star with Ira, Myrah (M-Y-R-A-H), Martina, Kritu (K-R-I-T-U), Mia, Ziggy, Stella & Robo! Cook across all 197 countries + NASA on the Moon + TRAPPIST-1e Eyeball Goulash, flip No Meat & No Veg swaps, run Alien Taste Tests, give free Birthday Cakes & cards, and shop for new clothes!",
    badges: ["👫 1 or 2 players", "🌍 197 countries", "👽 TRAPPIST-1e", "🎂 Free bday cake"],
    genre: ["Cooking", "Simulation", "Space", "Kids"],
    ogImage: "/og-yum-across-the-universe.png",
    ogImageAlt: "Yum Across the Universe! — a free Earth and space food truck cooking game for kids on Ira's Games",
    updated: "2026-12-29",
    sketch: {
      src: "/yum-across-the-universe-card.svg",
      alt: "A rainbow rocket food truck with Earth, Moon, a green-headed TRAPPIST-1e alien, and a bowl of Eyeball Goulash",
      width: 640,
      height: 400,
      caption: "cook across 197 countries, feed NASA & aliens, throw birthday parties!",
    },
    isNew: true,
  },
  {
    id: "planet-odyssey-explorers",
    title: "Planet Odyssey Explorers!",
    seoTitle: "Planet Odyssey Explorers! — Free Space Base & Science Game | Ira's Games",
    seoDescription:
      "Play Planet Odyssey Explorers free in your browser! Build space bases across the Solar System, make your own planet, explore Betelgeuse & Black Holes, befriend aliens, and unlock 76 science stickers. 1 or 2 players, no ads.",
    href: "/games/planet-odyssey-explorers/",
    emoji: "🪐",
    color: "var(--crayon-purple)",
    tagline:
      "Build domes across the Solar System, drive Rover survival runs, make your own planet, explore Betelgeuse & Black Holes, befriend aliens on TRAPPIST-1e, try Eyeball Juice & Alien Ice Cream, and unlock 76 stickers!",
    badges: ["👫 1 or 2 players", "🪐 29 worlds", "📖 76 stickers", "🛸 Alien shops"],
    genre: ["Simulation", "Science", "Space", "Kids"],
    ogImage: "/og-planet-odyssey-explorers.png",
    ogImageAlt: "Planet Odyssey Explorers! — a free real-science space base game for kids on Ira's Games",
    updated: "2026-12-28",
    sketch: {
      src: "/planet-odyssey-explorers-card.svg",
      alt: "A Mars space base with glass domes, pink LED greenhouse, solar panel, Rover, Saturn, and a waving green-headed alien in a white space suit",
      width: 640,
      height: 400,
      caption: "build bases, invent planets, meet aliens & unlock 76 stickers!",
    },
  },
  {
    id: "cozy-crops",
    title: "Cozy Crops!",
    seoTitle: "Cozy Crops! — Free Cozy Garden Game for Kids | Ira's Games",
    seoDescription:
      "Play Cozy Crops free in your browser! Plant flowers, cotton candy & pizza, hatch helper pets, and grow giant crops. 1 or 2 player game for kids, no ads.",
    href: "/games/cozy-crops/",
    emoji: "🌷",
    color: "var(--crayon-green)",
    tagline:
      "Plant daisies, cotton candy, pizza, and Ira's rare red tulip! Water from the well, hatch 1-minute pet eggs, grow GIANT weather-sparkly crops, sell to Merchant Milo, and expand your garden!",
    badges: ["👫 1 or 2 players", "🌷 18 crops & hybrids", "🥚 8 helper pets", "🌦️ 5-min weather"],
    genre: ["Simulation", "Cozy Game", "Kids"],
    ogImage: "/og-cozy-crops.png",
    ogImageAlt: "Cozy Crops! — a free garden simulation game for kids on Ira's Games",
    updated: "2026-12-27",
    sketch: {
      src: "/cozy-crops-card.svg",
      alt: "A cozy garden with Ira's red tulip, a daisy, cotton candy, pizza, a bunny, and rainbow hearts",
      width: 640,
      height: 400,
      caption: "plant, water, hatch pets & grow GIANT crops!",
    },
  },
  {
    id: "clam-collector",
    title: "Clam Collector!",
    seoTitle: "Clam Collector! — Free Octopus Key Game | Ira's Games",
    seoDescription:
      "Play Clam Collector free in your browser! Swim as an octopus, grab every key, dodge fish & coral, and open the clam. 8 levels for 1 or 2 players, no ads.",
    href: "/games/clam-collector/",
    emoji: "🐙",
    color: "var(--crayon-blue)",
    tagline:
      "Swim through the sea, collect every key, and open the clam to find the pearl! Watch out — coral sticks to you, and the fish, jellies and eels send you back to the start.",
    badges: ["👫 1 or 2 players", "🐙 5 octopuses", "🌊 3 seas", "🐚 8 levels"],
    genre: ["Arcade", "Action", "Kids"],
    ogImage: "/og-clam-collector.png",
    ogImageAlt: "Clam Collector! — a free underwater octopus game for kids on Ira's Games",
    updated: "2026-10-30",
    sketch: {
      src: "/clam-collector-card.svg",
      alt: "An octopus swimming past keys and coral toward a clam with a pearl",
      width: 640,
      height: 400,
      caption: "swim, grab the keys, open the clam!",
    },
  },
  {
    id: "food-run",
    title: "Food Run!",
    seoTitle: "Food Run! — Free Food Platformer Game for Kids | Ira's Games",
    seoDescription:
      "Play Food Run free in your browser! Eat every snack across 20 levels and 4 food worlds, grab Energy Bars, and dodge moldy food. 1 or 2 players, no ads.",
    href: "/games/food-run/",
    emoji: "🍕",
    color: "var(--crayon-orange)",
    tagline:
      "Eat lots of food and find the best food in the world! Grab the Energy Bar to go super fast — and when you find a sack of sugar… do you want sugar? yes or no?",
    badges: ["👫 1 or 2 players", "🐶 5 characters", "🌍 4 food worlds", "🍔 20 levels"],
    genre: ["Platformer", "Kids"],
    ogImage: "/og-food-run.png",
    ogImageAlt: "Food Run! — a free food platformer game for kids on Ira's Games",
    updated: "2026-10-30",
    sketch: {
      src: "/ira-sketch-food-run.jpg",
      alt: "Ira's hand-drawn design for Food Run, with Mia, Ziggy, Stella the dog, Robo and Ira",
      width: 1024,
      height: 768,
    },
  },
  {
    id: "tag-time",
    title: "Tag Time!",
    seoTitle: "Tag Time! — Free 2-Player Obstacle Game | Ira's Games",
    seoDescription:
      "Play Tag Time free in your browser! Jump over lava, grab both keys, push the lever & beat 70 levels across 7 worlds including Halloween. 1 or 2 players, no ads.",
    href: "/games/tag-time/",
    emoji: "🔑",
    color: "var(--crayon-red)",
    tagline:
      "Jump over the lava and spikes, dodge the beasts, birds, bats, spiders and monsters (or jump on their heads!), find both keys, push the lever… and open the doors to win!",
    badges: ["👫 1 or 2 players", "🪐 7 worlds", "⭐ 70 levels"],
    genre: ["Platformer", "Obstacle Course", "Co-op"],
    ogImage: "/og-tag-time.png",
    ogImageAlt: "Tag Time! — a free 1 & 2 player obstacle course game on Ira's Games",
    updated: "2026-10-30",
    sketch: {
      src: "/ira-sketch-tag-time.jpg",
      alt: "Ira's hand-drawn sketch of Tag Time!",
      width: 1024,
      height: 768,
    },
  },
];

export function getGameById(id: string): GameInfo {
  const game = GAMES.find((g) => g.id === id);
  if (!game) throw new Error(`Unknown game id: ${id}`);
  return game;
}

export function buildVideoGameNode(game: GameInfo, site: URL | string = SITE_URL): Record<string, unknown> {
  const url = new URL(game.href, site).href;
  return {
    "@type": "VideoGame",
    "@id": `${url}#game`,
    name: game.title.replace(/!$/, ""),
    alternateName: game.title,
    url,
    description: game.seoDescription,
    image: new URL(game.ogImage, site).href,
    genre: game.genre,
    gamePlatform: "Web Browser",
    applicationCategory: "Game",
    operatingSystem: "Any",
    playMode: ["SinglePlayer", "CoOp", "MultiPlayer"],
    numberOfPlayers: {
      "@type": "QuantitativeValue",
      minValue: 1,
      maxValue: 2,
    },
    isAccessibleForFree: true,
    isFamilyFriendly: true,
    inLanguage: "en",
    audience: {
      "@type": "PeopleAudience",
      suggestedMinAge: 5,
    },
    author: {
      "@type": "Person",
      name: "Ira",
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
    dateModified: game.updated,
  };
}

export function buildGamePageJsonLd(game: GameInfo, site: URL | string = SITE_URL): Record<string, unknown> {
  const homeUrl = new URL("/", site).href;
  const gameUrl = new URL(game.href, site).href;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${homeUrl}#website`,
        url: homeUrl,
        name: SITE_NAME,
      },
      buildVideoGameNode(game, site),
      {
        "@type": "BreadcrumbList",
        "@id": `${gameUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: SITE_NAME,
            item: homeUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: game.title,
            item: gameUrl,
          },
        ],
      },
    ],
  };
}
