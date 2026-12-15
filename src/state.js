// Persistent localStorage state for First Shield

const STORAGE_KEY = 'first_shield_v1_state';

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function createDefaultState() {
  return {
    date: todayKey(),
    agentName: 'Agent',
    practiceMode: false,
    soundEnabled: true,
    energy: 2, // Start with 2 energy so Episode 1 is immediately playable
    maxEnergy: 10,
    grit: 25, // 0..100
    counts: {
      outreach: 0,
      followup: 0,
      rejected: 0,
      appointment: 0,
      closed: 0
    },
    shieldedEpisodes: [],
    banterIndex: 0
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const merged = {
      ...createDefaultState(),
      ...parsed,
      counts: {
        ...createDefaultState().counts,
        ...(parsed.counts || {})
      },
      shieldedEpisodes: Array.isArray(parsed.shieldedEpisodes) ? parsed.shieldedEpisodes : []
    };
    return merged;
  } catch {
    return createDefaultState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function totalReps(state) {
  const c = state.counts;
  return c.outreach + c.followup + c.rejected + c.appointment + c.closed;
}

export function getGritRank(state) {
  const reps = totalReps(state);
  const shielded = state.shieldedEpisodes.length;
  const score = reps + state.counts.rejected * 2 + shielded * 3 + state.counts.closed * 5;
  if (score >= 25) return 'Shield Legend 🏆';
  if (score >= 15) return 'Storm Walker ⚡';
  if (score >= 8) return 'Steady Guardian 🛡️';
  if (score >= 3) return 'Rising Agent ✨';
  return 'Fresh Starter 🌱';
}
