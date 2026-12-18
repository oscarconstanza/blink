// Règles de progression : niveaux, XP, succès et défi du jour. Aucune donnée stockée ici.

export const XP = {
  game: 20,
  record: 50,
  daily: 100,
  tier: { bronze: 30, silver: 60, gold: 120 },
};

/* ---------- Niveaux ---------- */

// XP cumulée pour atteindre un niveau : 2 → 100, 3 → 300, 4 → 600, 5 → 1000…
export const xpForLevel = (level) => 50 * (level - 1) * level;

const TITLES = [
  [20, 'Légende'],
  [16, 'Cyborg'],
  [12, 'Pilote'],
  [8, 'Fulgurant'],
  [5, 'Affûté'],
  [3, 'Réactif'],
  [1, 'Novice'],
];

export function levelInfo(xp) {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level++;
  const base = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return {
    level,
    title: TITLES.find(([min]) => level >= min)[1],
    current: xp - base,
    needed: next - base,
    progress: (xp - base) / (next - base),
  };
}

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export function performanceXp(gameId, score) {
  switch (gameId) {
    case 'reflex': return clamp(Math.round((450 - score) / 4), 0, 80);
    case 'aim': return clamp(Math.round((750 - score) / 6), 0, 80);
    case 'memory': return clamp((score - 1) * 10, 0, 120);
    default: return 0;
  }
}

/* ---------- Succès ---------- */

export const ACHIEVEMENTS = [
  { id: 'first', name: 'Premiers pas', desc: 'Termine ta première partie.', icon: 'play', tier: 'bronze', check: (c) => c.gamesPlayed >= 1 },
  { id: 'explorer', name: 'Touche-à-tout', desc: 'Joue aux trois jeux.', icon: 'grid', tier: 'bronze', check: (c) => c.gamesTried >= 3 },
  { id: 'reflex300', name: 'Bien réveillé', desc: 'Moyenne sous 300 ms aux Réflexes.', icon: 'bolt', tier: 'bronze', check: (c) => c.game === 'reflex' && c.score < 300 },
  { id: 'reflex250', name: 'Éclair', desc: 'Moyenne sous 250 ms aux Réflexes.', icon: 'bolt', tier: 'silver', check: (c) => c.game === 'reflex' && c.score < 250 },
  { id: 'reflex200', name: 'Pilote de chasse', desc: 'Moyenne sous 200 ms aux Réflexes.', icon: 'bolt', tier: 'gold', check: (c) => c.game === 'reflex' && c.score < 200 },
  { id: 'aim500', name: 'Œil de lynx', desc: 'Moins de 500 ms par cible.', icon: 'target', tier: 'bronze', check: (c) => c.game === 'aim' && c.score < 500 },
  { id: 'aim400', name: 'Sniper', desc: 'Moins de 400 ms par cible.', icon: 'target', tier: 'silver', check: (c) => c.game === 'aim' && c.score < 400 },
  { id: 'aimPerfect', name: 'Sans bavure', desc: '100 % de précision à l’Aim Trainer.', icon: 'target', tier: 'silver', check: (c) => c.game === 'aim' && c.stats.accuracy === 100 },
  { id: 'mem5', name: 'Bonne mémoire', desc: 'Atteins le niveau 5 en Mémoire.', icon: 'grid', tier: 'bronze', check: (c) => c.game === 'memory' && c.score >= 5 },
  { id: 'mem10', name: 'Mémoire d’éléphant', desc: 'Atteins le niveau 10 en Mémoire.', icon: 'grid', tier: 'silver', check: (c) => c.game === 'memory' && c.score >= 10 },
  { id: 'mem15', name: 'Disque dur', desc: 'Atteins le niveau 15 en Mémoire.', icon: 'grid', tier: 'gold', check: (c) => c.game === 'memory' && c.score >= 15 },
  { id: 'games25', name: 'Habitué', desc: 'Termine 25 parties.', icon: 'trophy', tier: 'silver', check: (c) => c.gamesPlayed >= 25 },
  { id: 'games100', name: 'Accro', desc: 'Termine 100 parties.', icon: 'trophy', tier: 'gold', check: (c) => c.gamesPlayed >= 100 },
  { id: 'daily1', name: 'Défi relevé', desc: 'Réussis ton premier défi du jour.', icon: 'calendar', tier: 'bronze', check: (c) => c.dailyDone >= 1 },
  { id: 'streak3', name: 'Régulier', desc: 'Série de 3 défis d’affilée.', icon: 'flame', tier: 'silver', check: (c) => c.streak >= 3 },
  { id: 'streak7', name: 'Inarrêtable', desc: 'Série de 7 défis d’affilée.', icon: 'flame', tier: 'gold', check: (c) => c.streak >= 7 },
  { id: 'level5', name: 'Montée en grade', desc: 'Atteins le niveau joueur 5.', icon: 'crown', tier: 'silver', check: (c) => c.level >= 5 },
  { id: 'level10', name: 'Vétéran', desc: 'Atteins le niveau joueur 10.', icon: 'crown', tier: 'gold', check: (c) => c.level >= 10 },
];

/* ---------- Défi du jour ---------- */

const pad = (n) => String(n).padStart(2, '0');

export const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dateKey(d);
}

// Générateur pseudo-aléatoire déterministe : tout le monde a le même défi le même jour.
function seeded(seed) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = (rnd, list) => list[Math.floor(rnd() * list.length)];

const TEMPLATES = [
  (rnd) => {
    const t = pick(rnd, [330, 300, 280, 260]);
    return { game: 'reflex', title: `Sous les ${t} ms`, text: `Fais une moyenne sous ${t} ms aux Réflexes.`, check: (c) => c.game === 'reflex' && c.score < t };
  },
  (rnd) => {
    const t = pick(rnd, [560, 500, 450]);
    return { game: 'aim', title: `Viseur à ${t} ms`, text: `Descends sous ${t} ms par cible à l’Aim Trainer.`, check: (c) => c.game === 'aim' && c.score < t };
  },
  (rnd) => {
    const t = pick(rnd, [5, 6, 7, 8]);
    return { game: 'memory', title: `Niveau ${t}`, text: `Atteins le niveau ${t} au jeu de Mémoire.`, check: (c) => c.game === 'memory' && c.score >= t };
  },
  () => ({
    game: null,
    title: 'Touche-à-tout',
    text: 'Joue aux trois jeux aujourd’hui.',
    progress: (c) => ({ value: c.todayGames.size, max: 3 }),
    check: (c) => c.todayGames.size >= 3,
  }),
  () => ({
    game: null,
    title: 'Marathon',
    text: 'Termine 5 parties aujourd’hui.',
    progress: (c) => ({ value: Math.min(5, c.todayCount), max: 5 }),
    check: (c) => c.todayCount >= 5,
  }),
];

export function dailyChallenge(key = dateKey()) {
  const rnd = seeded(`blink-${key}`);
  rnd();
  return { key, ...pick(rnd, TEMPLATES)(rnd) };
}

export function untilTomorrow() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const min = Math.ceil((midnight - now) / 60000);
  return min >= 60 ? `${Math.floor(min / 60)} h ${pad(min % 60)}` : `${min} min`;
}
