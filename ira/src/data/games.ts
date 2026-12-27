/**
 * Ira's game shelf. Every game on ira.seth.ltd is listed here once — the
 * homepage cards and the in-game "switch game" buttons read from this list.
 * To add a new game: add an entry here + a page in src/pages/games/.
 */
export interface GameInfo {
  id: string;
  title: string;
  href: string;
  emoji: string;
  /** crayon color for the card + buttons */
  color: string;
  tagline: string;
  /** little sticker badges on the card */
  badges: string[];
  sketch: { src: string; alt: string; caption?: string };
  isNew?: boolean;
}

export const GAMES: GameInfo[] = [
  {
    id: "cozy-crops",
    title: "Cozy Crops!",
    href: "/games/cozy-crops/",
    emoji: "🌷",
    color: "var(--crayon-green)",
    tagline:
      "Plant daisies, cotton candy, pizza, and Ira's rare red tulip! Water from the well, hatch 1-minute pet eggs, grow GIANT weather-sparkly crops, sell to Merchant Milo, and expand your garden!",
    badges: ["👫 1 or 2 players", "🌷 18 crops & hybrids", "🥚 8 helper pets", "🌦️ 5-min weather"],
    sketch: {
      src: "/cozy-crops-card.svg",
      alt: "A cozy garden with Ira's red tulip, a daisy, cotton candy, pizza, a bunny, and rainbow hearts",
      caption: "plant, water, hatch pets & grow GIANT crops!",
    },
    isNew: true,
  },
  {
    id: "clam-collector",
    title: "Clam Collector!",
    href: "/games/clam-collector/",
    emoji: "🐙",
    color: "var(--crayon-blue)",
    tagline:
      "Swim through the sea, collect every key, and open the clam to find the pearl! Watch out — coral sticks to you, and the fish, jellies and eels send you back to the start.",
    badges: ["👫 1 or 2 players", "🐙 5 octopuses", "🌊 3 seas", "🐚 8 levels"],
    sketch: {
      src: "/clam-collector-card.svg",
      alt: "An octopus swimming past keys and coral toward a clam with a pearl",
      caption: "swim, grab the keys, open the clam!",
    },
  },
  {
    id: "food-run",
    title: "Food Run!",
    href: "/games/food-run/",
    emoji: "🍕",
    color: "var(--crayon-orange)",
    tagline:
      "Eat lots of food and find the best food in the world! Grab the Energy Bar to go super fast — and when you find a sack of sugar… do you want sugar? yes or no?",
    badges: ["👫 1 or 2 players", "🐶 5 characters", "🌍 4 food worlds", "🍔 20 levels"],
    sketch: { src: "/ira-sketch-food-run.jpg", alt: "Ira's hand-drawn design for Food Run, with Mia, Ziggy, Stella the dog, Robo and Ira" },
  },
  {
    id: "tag-time",
    title: "Tag Time!",
    href: "/games/tag-time/",
    emoji: "🔑",
    color: "var(--crayon-red)",
    tagline:
      "Jump over the lava and spikes, dodge the beasts, birds, bats, spiders and monsters (or jump on their heads!), find both keys, push the lever… and open the doors to win!",
    badges: ["👫 1 or 2 players", "🪐 7 worlds", "⭐ 70 levels"],
    sketch: { src: "/ira-sketch-tag-time.jpg", alt: "Ira's hand-drawn sketch of Tag Time!" },
  },
];
