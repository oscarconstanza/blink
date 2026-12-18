// Panneaux joueur / défi du jour (accueil) et tableau de bord du profil.
import { el, press, tap, ICONS, avatar, xpBar, profileForm, relTime, toast } from './ui.js';
import * as store from './store.js';
import { levelInfo, ACHIEVEMENTS, XP, dailyChallenge, untilTomorrow } from './progress.js';

const DAILY_ACCENT = { '--accent': '#ffb020', '--accent-rgb': '255, 176, 32' };
const accentOf = (game) => ({ '--accent': game.accent, '--accent-rgb': game.accentRgb });
const average = (list) => list.reduce((a, b) => a + b, 0) / list.length;

function score(game, value) {
  if (value == null) return '—';
  const { value: v, unit } = game.formatScore(value);
  return [v, unit && el('small', {}, unit)];
}

function stat(label, value, cls = 'mini-stat') {
  return el('div', { class: cls }, el('span', {}, label), el('strong', {}, value));
}

/* ---------- Panneaux de l'accueil ---------- */

export function playerPanel(p, { navigate }) {
  const info = levelInfo(p.xp);
  const panel = el('button', { class: 'panel player-panel', style: { '--h': p.hue }, 'aria-label': 'Voir mon profil' },
    el('div', { class: 'pp-top' },
      avatar(p, 'lg'),
      el('div', { class: 'pp-id' },
        el('span', { class: 'panel-label' }, 'Salut,'),
        el('strong', { class: 'pp-name' }, p.name),
        el('span', { class: 'pp-title' }, `Niveau ${info.level} · ${info.title}`)),
      el('span', { class: 'pp-go', html: ICONS.arrow })),
    xpBar(info),
    el('div', { class: 'pp-stats' },
      stat('Parties', p.gamesPlayed),
      stat('Succès', `${Object.keys(p.achievements).length}/${ACHIEVEMENTS.length}`),
      stat('Série', [el('span', { class: 'flame', html: ICONS.flame }), store.currentStreak(p)])));
  tap(panel, () => navigate('profile'));
  return panel;
}

export function dailyPanel(p, { navigate, games }) {
  const challenge = dailyChallenge();
  const done = store.dailyDoneToday(p);
  const game = games.find((g) => g.id === challenge.game);
  const progress = challenge.progress?.(store.todayContext(p));
  const streak = store.currentStreak(p);

  let action = null;
  if (done) {
    action = el('div', { class: 'daily-done' }, el('span', { html: ICONS.check }), `Relevé · +${XP.daily} XP`);
  } else if (game) {
    action = el('button', { class: 'btn btn-primary btn-sm' }, 'Relever le défi', el('span', { class: 'btn-icon', html: ICONS.arrow }));
    press(action, () => navigate('game', game));
  }

  return el('section', { class: `panel daily-panel${done ? ' is-done' : ''}`, style: game ? accentOf(game) : DAILY_ACCENT },
    el('div', { class: 'daily-head' },
      el('span', { class: 'panel-label' }, el('span', { class: 'daily-icon', html: game ? game.icon : ICONS.calendar }), 'Défi du jour'),
      el('span', { class: 'daily-timer' }, `Nouveau dans ${untilTomorrow()}`)),
    el('h3', { class: 'daily-title' }, challenge.title),
    el('p', { class: 'daily-text' }, challenge.text),
    progress && !done && el('div', { class: 'daily-progress' },
      el('div', { class: 'xp-track' }, el('span', { class: 'xp-fill', style: { width: `${(progress.value / progress.max) * 100}%` } })),
      el('span', {}, `${progress.value}/${progress.max}`)),
    el('div', { class: 'daily-foot' },
      action,
      el('span', { class: `streak${streak ? ' is-on' : ''}` },
        el('span', { html: ICONS.flame }),
        streak ? `Série de ${streak} jour${streak > 1 ? 's' : ''}` : 'Lance ta série')));
}

/* ---------- Tableau de bord ---------- */

function chart(game, scores) {
  if (scores.length < 2) {
    return el('div', { class: 'chart chart-empty' }, scores.length ? 'Encore une partie pour tracer ta courbe' : 'Aucune partie pour l’instant');
  }
  // Pour les jeux en ms, plus bas = mieux : on inverse l'axe pour que la courbe monte quand on progresse.
  const lowerIsBetter = game.isBetter(1, 2);
  const W = 300, H = 90, P = 8;
  const min = Math.min(...scores);
  const span = Math.max(...scores) - min || 1;
  const pts = scores.map((s, i) => {
    let t = (s - min) / span;
    if (lowerIsBetter) t = 1 - t;
    return [P + (i * (W - 2 * P)) / (scores.length - 1), H - P - t * (H - 2 * P)];
  });
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const [lx, ly] = pts[pts.length - 1];
  const id = `grad-${game.id}`;
  return el('div', { class: 'chart' },
    el('div', { class: 'chart-plot' }, el('div', {
      class: 'chart-svg',
      html: `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="rgb(${game.accentRgb})" stop-opacity=".35"/>
          <stop offset="1" stop-color="rgb(${game.accentRgb})" stop-opacity="0"/>
        </linearGradient></defs>
        <path d="${line} L${lx},${H} L${pts[0][0]},${H} Z" fill="url(#${id})"/>
        <path d="${line}" fill="none" stroke="rgb(${game.accentRgb})" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
      </svg>`,
    }),
    el('span', { class: 'chart-dot', style: { left: `${(lx / W) * 100}%`, top: `${(ly / H) * 100}%` } })),
    el('span', { class: 'chart-caption' }, `${scores.length} dernières parties`));
}

function trend(game, scores) {
  if (scores.length < 4) return '—';
  const half = Math.min(5, Math.floor(scores.length / 2));
  const recent = average(scores.slice(-half));
  const older = average(scores.slice(-half * 2, -half));
  const { value, unit } = game.formatScore(Math.abs(recent - older));
  if (value === '0') return el('span', { class: 'trend' }, 'stable');
  const better = game.isBetter(recent, older);
  return el('span', { class: `trend ${better ? 'is-up' : 'is-down'}` }, better ? '▲ ' : '▼ ', value, el('small', {}, unit));
}

function sectionHead(title, meta) {
  return el('header', { class: 'section-head' }, el('h2', {}, title), meta && el('span', {}, meta));
}

export function renderDashboard({ games, navigate }) {
  const p = store.getActive();
  const unlockedCount = Object.keys(p.achievements).length;

  /* En-tête du profil */
  const hero = el('section', { class: 'panel dash-hero', style: { '--h': p.hue } });

  function renderHero(editing = false) {
    if (editing) {
      const form = profileForm({
        initial: p,
        submitLabel: 'Enregistrer',
        onSubmit: (data) => {
          store.updateProfile(p.id, data);
          toast({ icon: ICONS.check, title: 'Profil mis à jour', hue: data.hue });
          navigate('profile');
        },
        onCancel: () => renderHero(),
      });
      hero.replaceChildren(el('h2', { class: 'dash-edit-title' }, 'Modifier le profil'), form);
      form.focusInput();
      return;
    }
    const info = levelInfo(p.xp);
    const edit = el('button', { class: 'icon-btn' }, el('span', { html: ICONS.edit }), el('span', {}, 'Modifier'));
    press(edit, () => renderHero(true));
    hero.replaceChildren(
      el('div', { class: 'dh-id' },
        avatar(p, 'xl'),
        el('div', { class: 'dh-text' },
          el('span', { class: 'panel-label' }, `Membre depuis ${new Date(p.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`),
          el('h1', { class: 'dh-name' }, p.name),
          el('p', { class: 'dh-title' }, el('span', { class: 'lvl-badge' }, `Niv. ${info.level}`), info.title)),
        edit),
      el('div', { class: 'dh-xp' },
        xpBar(info),
        el('p', { class: 'dh-next' }, `Encore ${info.needed - info.current} XP avant le niveau ${info.level + 1}`)),
      el('div', { class: 'dh-stats' },
        stat('Parties jouées', p.gamesPlayed, 'big-stat'),
        stat('XP totale', p.xp.toLocaleString('fr-FR'), 'big-stat'),
        stat('Succès', `${unlockedCount}/${ACHIEVEMENTS.length}`, 'big-stat'),
        stat('Meilleure série', [el('span', { class: 'flame', html: ICONS.flame }), p.daily.best], 'big-stat')));
  }
  renderHero();

  /* Stats par jeu */
  const gameStats = games.map((game) => {
    const scores = p.history.filter((h) => h.game === game.id).map((h) => h.score);
    const last10 = scores.slice(-10);
    const play = el('button', { class: 'icon-btn icon-btn-accent', 'aria-label': `Jouer à ${game.name}` }, el('span', { html: ICONS.play }), el('span', {}, 'Jouer'));
    press(play, () => navigate('game', game));
    return el('article', { class: 'panel gstat', style: accentOf(game) },
      el('header', { class: 'gstat-head' }, el('span', { class: 'gstat-icon', html: game.icon }), el('h3', {}, game.name), play),
      el('div', { class: 'gstat-best' },
        el('span', { class: 'panel-label' }, 'Record'),
        el('strong', { class: `gstat-score${p.bests[game.id] == null ? ' is-empty' : ''}` }, score(game, p.bests[game.id]))),
      chart(game, scores.slice(-20)),
      el('div', { class: 'gstat-row' },
        stat('Parties', scores.length),
        stat('Moy. 10 dern.', last10.length ? score(game, average(last10)) : '—'),
        stat('Tendance', trend(game, scores))));
  });

  /* Succès */
  const achievements = el('section', { class: 'panel dash-ach' },
    sectionHead('Succès', `${unlockedCount} / ${ACHIEVEMENTS.length}`),
    el('div', { class: 'ach-progress xp-track' }, el('span', { class: 'xp-fill', style: { width: `${(unlockedCount / ACHIEVEMENTS.length) * 100}%` } })),
    el('div', { class: 'ach-grid' }, ACHIEVEMENTS.map((a, i) => {
      const at = p.achievements[a.id];
      return el('div', { class: `ach tier-${a.tier}${at ? ' is-unlocked' : ''}`, style: { '--i': i } },
        el('span', { class: 'ach-icon', html: at ? ICONS[a.icon] : ICONS.lock }),
        el('div', { class: 'ach-body' }, el('strong', {}, a.name), el('span', {}, a.desc)),
        el('span', { class: 'ach-meta' }, at ? new Date(at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : `+${XP.tier[a.tier]} XP`));
    })));

  /* Historique */
  const recent = p.history.slice(-12).reverse();
  const history = el('section', { class: 'panel dash-hist' },
    sectionHead('Dernières parties', recent.length ? `${p.gamesPlayed} au total` : null),
    recent.length
      ? el('ul', { class: 'hist' }, recent.map((h, i) => {
        const game = games.find((g) => g.id === h.game);
        if (!game) return null;
        return el('li', { class: 'hist-row', style: { ...accentOf(game), '--i': i } },
          el('span', { class: 'hist-icon', html: game.icon }),
          el('div', { class: 'hist-main' }, el('strong', {}, game.name), el('span', {}, relTime(h.at))),
          h.record && el('span', { class: 'hist-tag' }, 'Record'),
          el('span', { class: 'hist-score' }, score(game, h.score)));
      }))
      : el('p', { class: 'empty' }, 'Aucune partie pour l’instant. Lance un jeu pour remplir ton historique.'));

  /* Suppression */
  const del = el('button', { class: 'btn btn-danger' }, el('span', { class: 'btn-icon', html: ICONS.trash }), el('span', {}, 'Supprimer ce profil'));
  let armed = false;
  press(del, () => {
    if (armed) {
      store.deleteProfile(p.id);
      toast({ icon: ICONS.trash, title: 'Profil supprimé', text: p.name });
      navigate('home');
      return;
    }
    armed = true;
    del.classList.add('is-armed');
    del.lastChild.textContent = 'Confirmer la suppression';
    setTimeout(() => {
      armed = false;
      del.classList.remove('is-armed');
      del.lastChild.textContent = 'Supprimer ce profil';
    }, 3000);
  });

  return el('main', { class: 'dash' },
    el('div', { class: 'dash-top' }, hero, dailyPanel(p, { navigate, games })),
    sectionHead('Statistiques par jeu'),
    el('div', { class: 'dash-games' }, gameStats),
    el('div', { class: 'dash-bottom' }, achievements, history),
    el('footer', { class: 'dash-danger' },
      el('div', {}, el('strong', {}, 'Zone sensible'), el('span', {}, 'Supprime définitivement ce profil, ses records et ses succès.')),
      del));
}
