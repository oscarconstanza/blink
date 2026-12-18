// Données des joueurs, sauvegardées dans localStorage.
import { XP, ACHIEVEMENTS, levelInfo, performanceXp, dailyChallenge, dateKey, yesterdayKey } from './progress.js';

const KEY = 'blink:v1';
const LEGACY_KEY = 'pulse:best';
const HISTORY_MAX = 500;

let state = load();

function load() {
  try {
    // Reprend aussi les profils créés quand le site s'appelait encore Pulse.
    const saved = JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem('pulse:v2'));
    if (saved && saved.profiles) return saved;
  } catch { /* données illisibles : on repart de zéro */ }
  return { activeId: null, profiles: {} };
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* stockage indisponible */ }
}

/* ---------- Profils ---------- */

export const getProfiles = () => Object.values(state.profiles).sort((a, b) => b.lastSeen - a.lastSeen);
export const getActive = () => state.profiles[state.activeId] ?? null;

export function createProfile({ name, hue, gadget, mood, eyes }) {
  const id = `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const isFirst = Object.keys(state.profiles).length === 0;
  const profile = {
    id,
    name,
    hue,
    gadget,
    mood,
    eyes,
    createdAt: Date.now(),
    lastSeen: Date.now(),
    xp: 0,
    gamesPlayed: 0,
    bests: {},
    history: [],
    achievements: {},
    daily: { streak: 0, best: 0, last: null, done: 0 },
  };
  // Récupère les records de la première version du site.
  if (isFirst) {
    try {
      Object.assign(profile.bests, JSON.parse(localStorage.getItem(LEGACY_KEY)) || {});
      localStorage.removeItem(LEGACY_KEY);
    } catch { /* rien à migrer */ }
  }
  state.profiles[id] = profile;
  state.activeId = id;
  save();
  return profile;
}

export function switchProfile(id) {
  if (!state.profiles[id]) return;
  state.activeId = id;
  state.profiles[id].lastSeen = Date.now();
  save();
}

export function updateProfile(id, patch) {
  Object.assign(state.profiles[id], patch);
  save();
}

export function deleteProfile(id) {
  delete state.profiles[id];
  if (state.activeId === id) state.activeId = getProfiles()[0]?.id ?? null;
  save();
}

/* ---------- Défi & série ---------- */

export const dailyDoneToday = (p) => p.daily.last === dateKey();

export function currentStreak(p) {
  const { last, streak } = p.daily;
  return last === dateKey() || last === yesterdayKey() ? streak : 0;
}

export function todayContext(p) {
  const today = dateKey();
  const games = p.history.filter((h) => dateKey(new Date(h.at)) === today);
  return { todayCount: games.length, todayGames: new Set(games.map((g) => g.game)) };
}

/* ---------- Fin de partie ---------- */

export function recordGame(game, result) {
  const p = getActive();
  const now = Date.now();
  const prev = p.bests[game.id] ?? null;
  const isRecord = prev == null || game.isBetter(result.score, prev);
  if (isRecord) p.bests[game.id] = result.score;

  p.history.push({ game: game.id, score: result.score, at: now, record: isRecord && prev != null });
  if (p.history.length > HISTORY_MAX) p.history.splice(0, p.history.length - HISTORY_MAX);
  p.gamesPlayed++;
  p.lastSeen = now;

  const before = p.xp;
  const breakdown = [{ label: 'Partie', xp: XP.game }];
  const perf = performanceXp(game.id, result.score);
  if (perf > 0) breakdown.push({ label: 'Performance', xp: perf });
  if (isRecord && prev != null) breakdown.push({ label: 'Record', xp: XP.record });

  const ctx = {
    game: game.id,
    score: result.score,
    stats: result.stats || {},
    gamesPlayed: p.gamesPlayed,
    gamesTried: Object.keys(p.bests).length,
    ...todayContext(p),
  };

  let daily = null;
  const challenge = dailyChallenge();
  if (!dailyDoneToday(p) && challenge.check(ctx)) {
    p.daily.streak = p.daily.last === yesterdayKey() ? p.daily.streak + 1 : 1;
    p.daily.best = Math.max(p.daily.best, p.daily.streak);
    p.daily.last = dateKey();
    p.daily.done++;
    breakdown.push({ label: 'Défi du jour', xp: XP.daily });
    daily = { challenge, streak: p.daily.streak };
  }

  const subtotal = breakdown.reduce((s, b) => s + b.xp, 0);
  Object.assign(ctx, { streak: currentStreak(p), dailyDone: p.daily.done, level: levelInfo(before + subtotal).level });

  const unlocked = ACHIEVEMENTS.filter((a) => !p.achievements[a.id] && a.check(ctx));
  unlocked.forEach((a) => { p.achievements[a.id] = now; });
  const achievementXp = unlocked.reduce((s, a) => s + XP.tier[a.tier], 0);
  if (achievementXp) breakdown.push({ label: unlocked.length > 1 ? `${unlocked.length} succès` : 'Succès', xp: achievementXp });

  const gained = subtotal + achievementXp;
  p.xp += gained;
  save();

  return { isRecord, best: p.bests[game.id], xp: { before, after: p.xp, gained, breakdown }, unlocked, daily };
}
