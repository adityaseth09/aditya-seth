/**
 * Open-garden expansions (no buying individual planting beds!).
 * Players start with a generous 10x7 open garden and expand outward with coins.
 */
export const EXPANSIONS = [
  { level: 0, name: 'Starter Garden', cols: 10, rows: 7, cost: 0 },
  { level: 1, name: 'Cozy Meadow', cols: 12, rows: 8, cost: 150 },
  { level: 2, name: 'Sunny Acre', cols: 14, rows: 9, cost: 400 },
  { level: 3, name: 'Tulip Estate', cols: 16, rows: 10, cost: 900 },
  { level: 4, name: 'Mega Garden', cols: 18, rows: 12, cost: 2000 },
];

export function getExpansion(level) {
  const clamped = Math.max(0, Math.min(EXPANSIONS.length - 1, level || 0));
  return EXPANSIONS[clamped];
}
