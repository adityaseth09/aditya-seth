/**
 * Placeable garden decorations.
 * Items with `isWaterRefill: true` act as extra 100% watering-can refill stations!
 */
export const DECORATIONS = [
  {
    id: 'fence',
    name: 'Wood Fence',
    cost: 12,
    isWaterRefill: false,
    description: 'Cute hand-drawn wooden fence post.',
  },
  {
    id: 'stepping-stone',
    name: 'Stepping Stone',
    cost: 10,
    isWaterRefill: false,
    description: 'Cozy round stone path tile.',
  },
  {
    id: 'bench',
    name: 'Cozy Bench',
    cost: 35,
    isWaterRefill: false,
    description: 'A sunny spot to admire your Giant crops!',
  },
  {
    id: 'signpost',
    name: 'Garden Sign',
    cost: 28,
    isWaterRefill: false,
    description: 'Reads "Ira\'s Garden!" in crayon ink.',
  },
  {
    id: 'picnic-blanket',
    name: 'Picnic Blanket',
    cost: 40,
    isWaterRefill: false,
    description: 'Checkered pink & cream blanket for snacks.',
  },
  {
    id: 'lantern',
    name: 'Paper Lantern',
    cost: 38,
    isWaterRefill: false,
    description: 'Glows warmly during Rain & Winter!',
  },
  {
    id: 'mushroom-stool',
    name: 'Mushroom Stool',
    cost: 30,
    isWaterRefill: false,
    description: 'Red spotted fairy-garden toadstool.',
  },
  {
    id: 'gnome',
    name: 'Garden Gnome',
    cost: 55,
    isWaterRefill: false,
    description: 'Cheerful little buddy guarding your tulips.',
  },
  {
    id: 'duck-pond',
    name: 'Duck Pond',
    cost: 110,
    isWaterRefill: true,
    description: 'Cute pond with a duckie — refills water cans to 100%!',
  },
  {
    id: 'mini-well',
    name: 'Mini Wishing Well',
    cost: 140,
    isWaterRefill: true,
    description: 'Extra wishing well — refills water cans to 100% anywhere!',
  },
];

export const DECORATION_MAP = Object.fromEntries(DECORATIONS.map((d) => [d.id, d]));
