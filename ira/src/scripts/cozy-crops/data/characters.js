/**
 * The 5 playable characters from ira.seth.ltd.
 * IMPORTANT: Stella is strictly a playable dog-human character
 * (floppy puppy ears, wagging tail, bright cozy hoodie) — separate
 * from the autonomous Pet Dog hatched from the Mystery Pup Egg!
 */
export const CHARACTERS = [
  {
    id: 'ira',
    name: 'Ira',
    tagline: 'creator & star gardener!',
    hairLength: 'shoulder',
    skin: '#f6d2b6',
    hair: '#3a2a24',
    shirt: '#df6aa8',
    accent: '#f6d453',
    pants: '#4a90d9',
    isDogHuman: false,
    isRobot: false,
  },
  {
    id: 'mia',
    name: 'Mia',
    tagline: 'loves running!',
    skin: '#f2c7a4',
    hair: '#6c3c22',
    shirt: '#e04a4a',
    accent: '#ffd86b',
    pants: '#3f5f8a',
    isDogHuman: false,
    isRobot: false,
  },
  {
    id: 'ziggy',
    name: 'Ziggy',
    tagline: 'super jumper!',
    skin: '#e8b98e',
    hair: '#243a4d',
    shirt: '#51a351',
    accent: '#f6d453',
    pants: '#584b7a',
    isDogHuman: false,
    isRobot: false,
  },
  {
    id: 'stella',
    name: 'Stella',
    tagline: 'dog-human player! 🐾',
    skin: '#f5d2b3',
    hair: '#8a522a',
    earColor: '#7a4420',
    earInner: '#f1a7a7',
    tailColor: '#8a522a',
    shirt: '#4a90d9', // bright cozy hoodie
    hoodieTrim: '#ffe07a',
    accent: '#ffffff',
    pants: '#4b4d5a',
    isDogHuman: true,
    isRobot: false,
  },
  {
    id: 'robo',
    name: 'Robo',
    tagline: 'allergic to sugar!',
    skin: '#b8c9d4',
    hair: '#7891a2',
    shirt: '#eb8b3e',
    accent: '#5ce1e6',
    pants: '#5e7382',
    isDogHuman: false,
    isRobot: true,
  },
];

export const CHARACTER_MAP = Object.fromEntries(CHARACTERS.map((c) => [c.id, c]));
