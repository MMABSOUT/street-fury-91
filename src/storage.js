const STATS_KEY = 'street_fury_91_stats_v1';
const MUTED_KEY = 'street_fury_91_muted_v1';

const DEFAULT_STATS = Object.freeze({
  wins: 0,
  losses: 0,
  bestCombo: 0,
  arcadeClears: 0,
});

function getStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function toSafeInt(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

function cloneDefaults() {
  return { ...DEFAULT_STATS };
}

/**
 * Retrieve persisted arcade stats: { wins, losses, bestCombo, arcadeClears }.
 */
export function getStats() {
  const storage = getStorage();
  if (!storage) {
    return cloneDefaults();
  }
  try {
    const raw = storage.getItem(STATS_KEY);
    if (!raw) {
      return cloneDefaults();
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return cloneDefaults();
    }
    return {
      wins: toSafeInt(parsed.wins),
      losses: toSafeInt(parsed.losses),
      bestCombo: toSafeInt(parsed.bestCombo),
      arcadeClears: toSafeInt(parsed.arcadeClears),
    };
  } catch {
    return cloneDefaults();
  }
}

/**
 * Record the result of a completed match safely in localStorage and return updated stats.
 */
export function recordMatchResult({ won = false, bestCombo = 0, arcadeClear = false } = {}) {
  const current = getStats();
  const updated = {
    wins: current.wins + (won ? 1 : 0),
    losses: current.losses + (won ? 0 : 1),
    bestCombo: Math.max(current.bestCombo, toSafeInt(bestCombo)),
    arcadeClears: current.arcadeClears + (arcadeClear ? 1 : 0),
  };

  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(STATS_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota or privacy-mode errors
    }
  }
  return updated;
}

/**
 * Read persisted audio mute preference.
 */
export function getMutedPref() {
  const storage = getStorage();
  if (!storage) {
    return false;
  }
  try {
    return storage.getItem(MUTED_KEY) === 'true';
  } catch {
    return false;
  }
}

/**
 * Persist audio mute preference safely.
 */
export function setMutedPref(muted) {
  const storage = getStorage();
  if (!storage) {
    return;
  }
  try {
    storage.setItem(MUTED_KEY, String(Boolean(muted)));
  } catch {
    // Ignore storage errors
  }
}
