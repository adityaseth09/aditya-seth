/**
 * 5-minute weather rotation (matches Ira's exact pattern):
 *   Normal -> Rain -> Normal -> Sun -> Normal -> Winter -> (repeat)
 *
 * Every ~5 min (300s) a weather event starts:
 *   Normal = 240s (4m), Special Weather (Rain / Sun / Winter) = 60s (1m)
 *   Total cycle between each special weather event = 5 minutes!
 */
export const WEATHER_SEQUENCE = [
  { phase: 'normal', durationMs: 240_000, label: 'Normal', icon: '🌤️', nextLabel: 'Rain' },
  { phase: 'rain', durationMs: 60_000, label: 'Rain', icon: '🌧️', nextLabel: 'Normal' },
  { phase: 'normal', durationMs: 240_000, label: 'Normal', icon: '🌤️', nextLabel: 'Sun' },
  { phase: 'sun', durationMs: 60_000, label: 'Sun', icon: '☀️', nextLabel: 'Normal' },
  { phase: 'normal', durationMs: 240_000, label: 'Normal', icon: '🌤️', nextLabel: 'Winter' },
  { phase: 'winter', durationMs: 60_000, label: 'Winter', icon: '❄️', nextLabel: 'Normal' },
];

export function getWeatherEntry(index) {
  const safe = ((index % WEATHER_SEQUENCE.length) + WEATHER_SEQUENCE.length) % WEATHER_SEQUENCE.length;
  return WEATHER_SEQUENCE[safe];
}

export function createInitialWeather() {
  const entry = WEATHER_SEQUENCE[0];
  return {
    phaseIndex: 0,
    phase: entry.phase,
    timerRemainingMs: entry.durationMs,
  };
}

/**
 * Advances weather timer (called every frame with dtMs while active).
 * Returns `{ changed, phase, previousPhase }` when transitioning.
 */
export function tickWeather(state, dtMs) {
  if (!state.weather) state.weather = createInitialWeather();
  state.weather.timerRemainingMs -= dtMs;
  if (state.weather.timerRemainingMs <= 0) {
    const previousPhase = state.weather.phase;
    const nextIdx = (state.weather.phaseIndex + 1) % WEATHER_SEQUENCE.length;
    const nextEntry = WEATHER_SEQUENCE[nextIdx];
    state.weather.phaseIndex = nextIdx;
    state.weather.phase = nextEntry.phase;
    state.weather.timerRemainingMs = nextEntry.durationMs;
    return { changed: true, phase: nextEntry.phase, previousPhase };
  }
  return { changed: false, phase: state.weather.phase, previousPhase: state.weather.phase };
}

export function formatCountdown(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
