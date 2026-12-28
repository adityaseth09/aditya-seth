/**
 * Interactive Supernova Life-Cycle Viewer!
 * Scrub step-by-step through the REAL stages of a massive star's life — then choose one of 3 endings!
 */
export const SUPERNOVA_STAGES = [
  {
    step: 0,
    title: 'Stage 1: Star Nursery (Nebula)',
    stickerId: 'space:sn-nebula-nursery',
    emoji: '🩷',
    summary: 'Gravity slowly squeezes a giant glowing cloud of hydrogen gas and space dust together until a brand-new massive star lights up!',
    fact: 'Some nebulae are wider than hundreds of Solar Systems!',
  },
  {
    step: 1,
    title: 'Stage 2: Red Supergiant (like Betelgeuse!)',
    stickerId: 'space:sn-red-supergiant',
    emoji: '🔥',
    summary: 'Millions of years later, the giant star runs low on hydrogen fuel, swells up HUNDREDS of times wider, and glows deep fiery red-orange.',
    fact: 'Betelgeuse is in this stage right now — it could go boom tomorrow OR in 100,000 years!',
  },
  {
    step: 2,
    title: 'Stage 3: Core Collapse & BOOM! (Supernova)',
    stickerId: 'space:sn-explosion',
    emoji: '💥',
    summary: 'When the heavy iron core can\'t hold up anymore, it collapses in a split second and rebounds in a gigantic explosion brighter than an entire galaxy!',
    fact: 'That flash blasts brand-new elements — iron, oxygen, gold, and calcium — across space!',
  },
];

export const SUPERNOVA_ENDINGS = [
  {
    id: 'nebula',
    title: 'Ending A: New Stardust Nebula',
    stickerId: 'space:sn-new-nebula',
    emoji: '🌈',
    summary: 'The explosion blooms into a swirling rainbow cloud like the Crab Nebula — seeding brand-new planets, oceans, and even kids like us!',
    fact: 'The calcium in your bones & iron in your blood were forged inside ancient stars!',
  },
  {
    id: 'pulsar',
    title: 'Ending B: Spinning Pulsar (Neutron Star)',
    stickerId: 'space:sn-pulsar',
    emoji: '🚨',
    summary: 'A heavy star\'s crushed core spins super fast like a cosmic lighthouse, shooting bright energy beams across space!',
    fact: 'A single teaspoon of neutron star stuff would weigh about a billion tons on Earth!',
  },
  {
    id: 'black-hole',
    title: 'Ending C: Black Hole!',
    stickerId: 'space:sn-black-hole',
    emoji: '🕳️',
    summary: 'If the exploding star was MEGA-massive (20+ times heavier than our Sun!), gravity keeps squeezing until even light can\'t escape!',
    fact: 'From far away, a black hole bends starlight like a curved glass marble!',
  },
];
