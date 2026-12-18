import reflex from './reflex.js';
import aim from './aim.js';
import memory from './memory.js';
import { el, press, tap, ICONS, countUp, sparks, avatar, toast, profileForm } from './ui.js';
import * as store from './store.js';
import { levelInfo, dailyChallenge, ACHIEVEMENTS } from './progress.js';
import { renderDashboard, playerPanel, dailyPanel } from './dashboard.js';

const GAMES = [reflex, aim, memory];

function scoreNode(game, value, cls = 'score') {
  if (value == null) return el('span', { class: `${cls} is-empty` }, '—');
  const { value: v, unit } = game.formatScore(value);
  return el('span', { class: cls }, v, unit && el('small', {}, unit));
}

/* ---------- Vues ---------- */

const app = el('div', { class: 'app' });
document.body.append(app);
let current = null;

// Profondeur des vues : on « plonge » vers un jeu, on « remonte » vers l'accueil.
const DEPTH = { onboarding: 0, home: 0, profile: 1, game: 2 };
const DEFAULT_WARP = '120, 200, 255';

// Flash « hyperespace » par-dessus la transition, aux couleurs de la destination.
function warp(rgb, dir) {
  const fx = el('div', { class: `warp warp-${dir}`, style: { '--wa': rgb }, 'aria-hidden': 'true' },
    el('i', { class: 'warp-rays' }),
    el('i', { class: 'warp-beam' }),
    el('i', { class: 'warp-flash' }));
  document.body.append(fx);
  setTimeout(() => fx.remove(), 1000);
}

function mount(node, view, cleanup) {
  closeMenu();
  // Un champ resté focus dans l'ancienne vue ferait défiler la page pour rester visible.
  document.activeElement?.blur();
  const half = window.innerHeight / 2;

  if (current) {
    const old = current.node;
    const dir = DEPTH[view] >= DEPTH[current.view] ? 'forward' : 'back';
    current.cleanup?.();
    // On fige l'ancienne vue là où elle était à l'écran avant de remonter en haut de page.
    const y = window.scrollY;
    old.style.marginTop = `${-y}px`;
    old.style.setProperty('--origin', `50% ${y + half}px`);
    old.classList.remove('view-enter', 'view-forward', 'view-back');
    old.classList.add('view-leave', `view-${dir}`);
    old.inert = true;
    setTimeout(() => old.remove(), 560);
    node.classList.add(`view-${dir}`);
    warp(node.style.getPropertyValue('--accent-rgb') || DEFAULT_WARP, dir);
  }

  document.body.dataset.view = view;
  node.style.setProperty('--origin', `50% ${half}px`);
  node.classList.add('view', 'view-enter');
  app.append(node);
  current = { node, view, cleanup };
  window.scrollTo(0, 0);
}

function navigate(view, arg) {
  if (!store.getActive()) view = 'onboarding';
  const routes = { onboarding: renderOnboarding, home: renderHome, profile: renderProfile, game: openGame };
  routes[view](arg);
}

/* ---------- Barre de navigation & menu joueur ---------- */

let menu = null;

function closeMenu() {
  if (!menu) return;
  const { node, chip } = menu;
  menu = null;
  chip.setAttribute('aria-expanded', 'false');
  node.classList.add('is-leaving');
  setTimeout(() => node.remove(), 200);
  document.removeEventListener('pointerdown', onOutside, true);
}

function onOutside(e) {
  if (menu && !menu.node.contains(e.target) && !menu.chip.contains(e.target)) closeMenu();
}

function openMenu(chip) {
  const active = store.getActive();
  const item = (content, fn, cls = '') => {
    const b = el('button', { class: `menu-item ${cls}`, role: 'menuitem' }, content);
    press(b, () => { closeMenu(); fn(); });
    return b;
  };
  const node = el('div', { class: 'menu', role: 'menu' },
    el('p', { class: 'menu-label' }, 'Joueurs'),
    store.getProfiles().map((p) => item([
      avatar(p, 'sm'),
      el('span', { class: 'menu-name' }, el('strong', {}, p.name), el('small', {}, `Niveau ${levelInfo(p.xp).level}`)),
      p.id === active.id && el('span', { class: 'menu-check', html: ICONS.check }),
    ], () => {
      if (p.id === active.id) return;
      store.switchProfile(p.id);
      toast({ icon: ICONS.user, title: `C’est au tour de ${p.name}`, text: 'Joueur actif changé', hue: p.hue });
      navigate(current?.view === 'profile' ? 'profile' : 'home');
    }, p.id === active.id ? 'is-active' : '')),
    el('div', { class: 'menu-sep' }),
    item([el('span', { class: 'menu-icon', html: ICONS.user }), 'Mon profil'], () => navigate('profile')),
    item([el('span', { class: 'menu-icon', html: ICONS.plus }), 'Nouveau joueur'], () => navigate('onboarding', { canCancel: true })),
  );
  chip.parentElement.append(node);
  chip.setAttribute('aria-expanded', 'true');
  menu = { node, chip };
  document.addEventListener('pointerdown', onOutside, true);
}

function navBar(active) {
  const p = store.getActive();
  const info = levelInfo(p.xp);

  const link = (id, label, icon) => {
    const b = el('button', { class: `nav-link${active === id ? ' is-active' : ''}`, 'aria-current': active === id ? 'page' : null },
      el('span', { class: 'nav-icon', html: icon }), el('span', { class: 'nav-text' }, label));
    press(b, () => { if (active !== id) navigate(id); });
    return b;
  };

  const logo = el('button', { class: 'nav-logo', 'aria-label': 'Accueil' }, el('span', { class: 'nav-logo-mark' }), 'Blink');
  press(logo, () => { if (active !== 'home') navigate('home'); });

  const chip = el('button', { class: 'nav-chip', style: { '--h': p.hue }, 'aria-haspopup': 'menu', 'aria-expanded': 'false' },
    avatar(p, 'sm'),
    el('span', { class: 'nav-chip-text' },
      el('strong', {}, p.name),
      el('span', { class: 'nav-chip-xp' }, el('i', { style: { width: `${(info.progress * 100).toFixed(1)}%` } }))),
    el('span', { class: 'nav-chip-lvl' }, info.level),
    el('span', { class: 'nav-chip-caret', html: ICONS.chevron }));
  press(chip, () => (menu ? closeMenu() : openMenu(chip)));

  return el('nav', { class: 'nav' },
    logo,
    el('div', { class: 'nav-links' }, link('home', 'Jeux', ICONS.grid), link('profile', 'Profil', ICONS.user)),
    el('div', { class: 'nav-right' }, chip));
}

/* ---------- Onboarding ---------- */

function renderOnboarding({ canCancel = false } = {}) {
  document.title = 'Blink — Crée ton profil';
  const first = store.getProfiles().length === 0;
  const form = profileForm({
    submitLabel: first ? 'C’est parti' : 'Créer le joueur',
    onSubmit: (data) => {
      const p = store.createProfile(data);
      navigate('home');
      toast({ icon: ICONS.sparkle, title: `Bienvenue, ${p.name} !`, text: 'Ton profil est prêt. Joue pour gagner de l’XP.', hue: p.hue });
    },
    onCancel: canCancel && store.getActive() ? () => navigate('home') : null,
  });

  const view = el('main', { class: 'onboard' },
    el('div', { class: 'onboard-brand' }, el('span', { class: 'nav-logo-mark' }), 'Blink'),
    el('section', { class: 'onboard-card' },
      el('p', { class: 'eyebrow' }, el('span', { class: 'eyebrow-dot' }), first ? 'Bienvenue' : 'Nouveau joueur'),
      el('h1', { class: 'onboard-title' }, first ? 'Crée ton profil' : 'Qui joue ?'),
      el('p', { class: 'onboard-sub' }, 'Choisis un pseudo et une couleur. Tes records, ton XP et tes succès seront liés à ce profil.'),
      form),
    el('ul', { class: 'onboard-perks' },
      perk(ICONS.crown, 'Monte en niveau', 'Chaque partie rapporte de l’XP.'),
      perk(ICONS.trophy, `${ACHIEVEMENTS.length} succès`, 'Bronze, argent, or.'),
      perk(ICONS.flame, 'Défi du jour', 'Enchaîne les séries.')),
  );
  mount(view, 'onboarding');
  setTimeout(() => form.focusInput(), 350);
}

function perk(icon, title, text) {
  return el('li', {}, el('span', { class: 'perk-icon', html: icon }), el('strong', {}, title), el('span', {}, text));
}

/* ---------- Accueil ---------- */

function renderHome() {
  document.title = 'Blink — Mini-jeux de réflexes';
  const p = store.getActive();
  const challenge = dailyChallenge();
  const dailyOpen = !store.dailyDoneToday(p);

  const view = el('div', { class: 'page' },
    navBar('home'),
    el('main', { class: 'home' },
      el('header', { class: 'hero' },
        el('p', { class: 'eyebrow' }, el('span', { class: 'eyebrow-dot' }), 'Plateforme de réflexes'),
        el('h1', { class: 'title' }, 'Blink'),
        el('p', { class: 'subtitle' }, 'Trois épreuves. Quelques millisecondes. ', el('strong', {}, 'Zéro excuse.'))),
      el('section', { class: 'panels' },
        playerPanel(p, { navigate }),
        dailyPanel(p, { navigate, games: GAMES })),
      el('section', { class: 'cards', 'aria-label': 'Jeux' },
        GAMES.map((g, i) => gameCard(g, i, p, dailyOpen && challenge.game === g.id))),
      el('footer', { class: 'foot' },
        el('kbd', {}, 'Échap'), ' pour revenir ici à tout moment · données enregistrées sur cet appareil'),
    ),
  );
  mount(view, 'home');
}

function gameCard(game, i, profile, isDaily) {
  const card = el('button', {
    class: 'card',
    style: { '--accent': game.accent, '--accent-rgb': game.accentRgb, '--i': i },
    'aria-label': `Jouer à ${game.name}`,
  },
    el('div', { class: 'card-top' },
      el('span', { class: 'card-icon', html: game.icon }),
      isDaily
        ? el('span', { class: 'card-tag' }, el('span', { html: ICONS.calendar }), 'Défi du jour')
        : el('span', { class: 'card-index' }, `0${i + 1}`)),
    el('h2', { class: 'card-name' }, game.name),
    el('p', { class: 'card-desc' }, game.description),
    el('div', { class: 'card-foot' },
      el('div', { class: 'card-best' },
        el('span', { class: 'card-label' }, 'Ton record'),
        scoreNode(game, profile.bests[game.id], 'card-score')),
      el('span', { class: 'card-cta' }, 'Jouer', el('span', { class: 'card-arrow', html: ICONS.arrow }))),
  );
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
  tap(card, () => openGame(game));
  return card;
}

/* ---------- Profil ---------- */

function renderProfile() {
  document.title = `${store.getActive().name} — Blink`;
  mount(el('div', { class: 'page' }, navBar('profile'), renderDashboard({ games: GAMES, navigate })), 'profile');
}

/* ---------- Jeu ---------- */

function openGame(game) {
  document.title = `${game.name} — Blink`;
  const stage = el('div', { class: 'stage' });
  const best = el('span', { class: 'pill-value' });
  const refreshBest = () => best.replaceChildren(scoreNode(game, store.getActive().bests[game.id]));
  refreshBest();

  const back = el('button', { class: 'back', 'aria-label': 'Retour à l’accueil' },
    el('span', { class: 'back-icon', html: ICONS.back }), el('span', { class: 'back-text' }, 'Accueil'));
  press(back, () => navigate('home'));

  const view = el('main', { class: 'game', style: { '--accent': game.accent, '--accent-rgb': game.accentRgb } },
    el('header', { class: 'game-bar' },
      back,
      el('div', { class: 'game-title' }, el('span', { class: 'game-icon', html: game.icon }), el('span', {}, game.name)),
      el('div', { class: 'pill' }, el('span', { class: 'pill-label' }, 'Record'), best)),
    stage,
  );

  let cleanup = null;
  const run = () => {
    cleanup?.();
    stage.replaceChildren();
    cleanup = game.start(stage, { el, press, finish });
  };
  function finish(result) {
    cleanup?.();
    cleanup = null;
    const outcome = store.recordGame(game, result);
    refreshBest();
    showResult(stage, game, result, outcome, run);
  }

  mount(view, 'game', () => cleanup?.());
  run();
}

/* ---------- Résultat ---------- */

function xpCard(xp) {
  const before = levelInfo(xp.before);
  const after = levelInfo(xp.after);
  const gain = el('span', { class: 'xpc-num' }, '0');
  const level = el('span', { class: 'xpc-level' }, `Niv. ${before.level}`);
  const amount = el('span', { class: 'xpc-amount' }, `${before.current} / ${before.needed} XP`);
  const fill = el('span', { class: 'xp-fill', style: { width: `${before.progress * 100}%` } });

  const card = el('div', { class: 'xpc' },
    el('div', { class: 'xpc-head' },
      el('span', { class: 'xpc-gain' }, '+', gain, ' XP'),
      el('span', { class: 'xpc-side' }, level, amount)),
    el('div', { class: 'xp-track xpc-track' }, fill),
    el('ul', { class: 'xpc-breakdown' }, xp.breakdown.map((b, i) =>
      el('li', { style: { '--i': i } }, b.label, el('strong', {}, `+${b.xp}`)))));

  const settle = () => {
    fill.style.width = `${after.progress * 100}%`;
    amount.textContent = `${after.current} / ${after.needed} XP`;
  };

  setTimeout(() => {
    if (!card.isConnected) return;
    countUp(gain, xp.gained, (v) => String(Math.round(v)), 1000);
    if (after.level === before.level) return settle();

    fill.style.width = '100%';
    setTimeout(() => {
      if (!card.isConnected) return;
      card.classList.add('is-levelup');
      level.textContent = `Niv. ${after.level}`;
      fill.style.transition = 'none';
      fill.style.width = '0%';
      void fill.offsetWidth;
      fill.style.transition = '';
      settle();
      sparks(card.querySelector('.xpc-head'), 22);
      toast({ icon: ICONS.crown, title: `Niveau ${after.level} atteint !`, text: `Nouveau titre : ${after.title}`, tone: 'level' });
    }, 900);
  }, 1000);

  return card;
}

function showResult(stage, game, result, outcome, replay) {
  const { unit } = game.formatScore(result.score);
  const num = el('span', { class: 'result-num' }, '0');
  const badge = outcome.isRecord && el('div', { class: 'badge' }, el('span', { class: 'badge-icon', html: ICONS.star }), 'Nouveau record !');

  const replayBtn = el('button', { class: 'btn btn-primary' }, el('span', { class: 'btn-icon', html: ICONS.replay }), 'Rejouer');
  const homeBtn = el('button', { class: 'btn' }, 'Accueil');
  press(replayBtn, replay);
  press(homeBtn, () => navigate('home'));

  const screen = el('section', { class: 'screen result' },
    el('p', { class: 'result-label' }, result.label),
    el('div', { class: 'result-score' }, num, unit && el('span', { class: 'result-unit' }, unit)),
    badge,
    el('p', { class: 'result-msg' }, result.message),
    result.details && el('ul', { class: 'result-details' },
      result.details.map((d, i) => el('li', { class: d.highlight ? 'is-hl' : null, style: { '--i': i } },
        el('span', {}, d.label), el('strong', {}, d.value)))),
    xpCard(outcome.xp),
    !outcome.isRecord && el('p', { class: 'result-best' }, 'Ton record : ', scoreNode(game, outcome.best)),
    el('div', { class: 'result-actions' }, replayBtn, homeBtn),
  );
  stage.replaceChildren(screen);
  countUp(num, result.score, (v) => game.formatScore(v).value);
  if (badge) setTimeout(() => badge.isConnected && sparks(badge), 650);

  let delay = 1400;
  if (outcome.daily) {
    const { streak } = outcome.daily;
    setTimeout(() => toast({
      icon: ICONS.calendar,
      title: 'Défi du jour relevé !',
      text: streak > 1 ? `Série de ${streak} jours d’affilée` : 'Reviens demain pour lancer ta série.',
      tone: 'daily',
    }), delay);
    delay += 700;
  }
  outcome.unlocked.forEach((a, i) => setTimeout(() => toast({
    icon: ICONS[a.icon],
    title: `Succès débloqué : ${a.name}`,
    text: a.desc,
    tone: `tier-${a.tier}`,
  }), delay + i * 700));

  replayBtn.focus({ preventScroll: true });
}

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (menu) { closeMenu(); return; }
  if (current?.view !== 'home' && store.getActive()) {
    e.preventDefault();
    navigate('home');
  }
});

navigate('home');
