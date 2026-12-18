// Briques d'interface partagées : DOM, interactions, avatar, toasts, formulaire de profil.

const svg = (body, extra = '') =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${extra}>${body}</svg>`;

export const ICONS = {
  back: svg('<path d="M19 12H5M12 19l-7-7 7-7"/>'),
  arrow: svg('<path d="M5 12h14M12 5l7 7-7 7"/>'),
  replay: svg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', ' stroke-width="2.2"'),
  star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>',
  bolt: svg('<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>'),
  target: svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3"/>'),
  grid: svg('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
  user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  flame: svg('<path d="M12 22c4.4 0 7-2.9 7-6.8 0-3.9-3-6.4-4.4-9.7-.4 2-1.4 3.3-2.7 4C11.6 6.3 10 3.8 8.4 2c.3 3.3-3.4 6.6-3.4 11.2C5 19.1 7.6 22 12 22z"/>'),
  trophy: svg('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'),
  crown: svg('<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>'),
  calendar: svg('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M9 15l2 2 4-4"/>'),
  play: svg('<path d="M7 4.5v15l12-7.5z"/>'),
  lock: svg('<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', ' stroke-width="2.6"'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  edit: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
  trash: svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  chevron: svg('<path d="M6 9l6 6 6-6"/>'),
  sparkle: svg('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>'),
};

/* ---------- DOM ---------- */

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'html') node.innerHTML = value;
    else if (key === 'style') {
      for (const [prop, v] of Object.entries(value)) if (v != null) node.style.setProperty(prop, v);
    } else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.append(child.nodeType ? child : document.createTextNode(child));
  }
  return node;
}

/* ---------- Interactions ---------- */

// Action immédiate au pointerdown (souris, doigt, stylet).
// Entrée / Espace au clavier déclenchent un click avec detail === 0 : on le garde comme fallback.
export function press(node, fn) {
  node.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    fn(e);
  });
  node.addEventListener('click', (e) => { if (e.detail === 0) fn(e); });
}

// Pour les éléments dans une zone qu'on scrolle au doigt : on valide au relâchement
// seulement si le pointeur n'a pas bougé, sinon on déclencherait une action en voulant scroller.
export function tap(node, fn) {
  let start = null;
  node.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    start = { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  node.addEventListener('pointerup', (e) => {
    if (!start || e.pointerId !== start.id) return;
    const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y);
    start = null;
    if (moved < 10) fn(e);
  });
  node.addEventListener('pointercancel', () => { start = null; });
  node.addEventListener('click', (e) => { if (e.detail === 0) fn(e); });
}

/* ---------- Effets ---------- */

export function countUp(node, to, format, duration = 900, from = 0) {
  const t0 = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - t0) / duration);
    node.textContent = format(from + (to - from) * (1 - Math.pow(1 - t, 4)));
    if (t < 1 && node.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function sparks(host, count = 28) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 50 + Math.random() * 130;
    const spark = el('i', {
      class: 'spark',
      style: {
        '--dx': `${Math.cos(angle) * dist}px`,
        '--dy': `${Math.sin(angle) * dist}px`,
        '--delay': `${Math.random() * 0.15}s`,
        '--s': (0.5 + Math.random()).toFixed(2),
      },
    });
    spark.addEventListener('animationend', () => spark.remove());
    host.append(spark);
  }
}

let toastHost = null;

export function toast({ icon = ICONS.sparkle, title, text, tone = '', hue = null, duration = 4200 }) {
  if (!toastHost?.isConnected) {
    toastHost = el('div', { class: 'toasts', 'aria-live': 'polite' });
    document.body.append(toastHost);
  }
  const node = el('div', { class: `toast${tone ? ` toast-${tone}` : ''}`, style: { '--h': hue } },
    el('span', { class: 'toast-icon', html: icon }),
    el('div', { class: 'toast-body' }, el('strong', {}, title), text && el('span', {}, text)));
  const close = () => {
    if (node.classList.contains('is-leaving')) return;
    node.classList.add('is-leaving');
    setTimeout(() => node.remove(), 320);
  };
  node.close = close;
  press(node, close);
  // Trois toasts max à l'écran : le plus ancien laisse sa place.
  const visible = [...toastHost.children].filter((t) => !t.classList.contains('is-leaving'));
  if (visible.length >= 3) visible[0].close();
  toastHost.append(node);
  setTimeout(close, duration);
}

/* ---------- Joueur ---------- */

export const HUES = [150, 188, 268, 318, 24, 48, 212, 352];

export function hash(str) {
  let h = 2166136261;
  for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

// Gadgets : un seul par perso. Dessinés dans un repère où la boule est le cercle (50, 50) de rayon 44.
// Classes de remplissage : ga = couleur du perso, gb = complémentaire, gm = métal, gg = or, gt = bois / cuir, gr = rouge pastel.
export const GADGETS = [
  { id: 'none', name: 'Aucun', svg: '' },
  {
    id: 'tophat', name: 'Haut-de-forme', svg: `<g transform="rotate(-10 50 12)">
      <rect class="gb" x="32" y="-24" width="36" height="34" rx="4"/>
      <rect class="gg" x="32" y="0" width="36" height="7"/>
      <ellipse class="gb" cx="50" cy="11" rx="28" ry="6"/>
      <rect class="gw nl" x="36" y="-20" width="5" height="17" rx="2.5"/></g>`,
  },
  {
    id: 'cap', name: 'Casquette', svg: `<g transform="rotate(-8 50 16)">
      <path class="gb" d="M78,15 C92,11 106,15 108,23 C96,25 86,23 76,21 Z"/>
      <path class="gb" d="M17,20 C17,-6 83,-6 83,20 Z"/>
      <path class="open" d="M50,0 C47,8 46,14 46,20"/>
      <circle class="ga" cx="50" cy="0" r="3.5"/>
      <path class="gw nl" d="M26,11 C28,3 35,-1 41,-1 C35,3 31,8 29,14 Z"/></g>`,
  },
  {
    id: 'crown', name: 'Couronne', svg: `<g transform="rotate(8 50 14)">
      <path class="gg" d="M27,20 L24,-6 L38,6 L50,-14 L62,6 L76,-6 L73,20 Z"/>
      <circle class="ga" cx="50" cy="11" r="4"/>
      <circle class="gb" cx="36" cy="14" r="2.8"/>
      <circle class="gb" cx="64" cy="14" r="2.8"/>
      <circle class="gg" cx="24" cy="-7" r="3"/><circle class="gg" cx="50" cy="-15" r="3"/><circle class="gg" cx="76" cy="-7" r="3"/>
      <path class="gw nl" d="M30,16 L28,0 L34,6 Z"/></g>`,
  },
  {
    id: 'cowboy', name: 'Cowboy', svg: `<g transform="rotate(-6 50 14)">
      <path class="gt" d="M30,12 C29,-10 38,-17 50,-11 C62,-17 71,-10 70,12 Z"/>
      <rect class="ga" x="30" y="4" width="40" height="7"/>
      <path class="gt" d="M-2,10 C10,24 90,24 102,10 C96,4 86,8 80,12 C60,18 40,18 20,12 C14,8 4,4 -2,10 Z"/></g>`,
  },
  {
    id: 'propeller', name: 'Hélice', svg: `
      <path class="gb" d="M18,22 C18,-4 82,-4 82,22 Z"/>
      <rect class="ga" x="18" y="15" width="64" height="7" rx="3.5"/>
      <rect class="gm2" x="48" y="-11" width="4" height="10"/>
      <g class="g-spin"><ellipse class="ga" cx="36" cy="-12" rx="14" ry="3.5"/><ellipse class="gr" cx="64" cy="-12" rx="14" ry="3.5"/></g>
      <circle class="gg" cx="50" cy="-12" r="3.5"/>`,
  },
  {
    id: 'headband', name: 'Bandeau', svg: `
      <g class="g-flutter"><path class="gr" d="M83,26 C96,22 108,27 117,37 C107,36 98,34 87,33 Z"/>
      <path class="gr" d="M85,29 C98,31 106,39 110,50 C101,44 94,40 85,34 Z"/></g>
      <path class="gr" d="M15,25 C30,13 70,13 85,25 L87,32 C70,20 30,20 13,32 Z"/>`,
  },
  {
    id: 'headphones', name: 'Casque audio', svg: `
      <path class="hp-o" d="M11,50 C11,-14 89,-14 89,50"/>
      <path class="hp-i" d="M11,50 C11,-14 89,-14 89,50"/>
      <rect class="gb" x="1" y="37" width="15" height="27" rx="7"/>
      <rect class="gb" x="84" y="37" width="15" height="27" rx="7"/>
      <rect class="ga nl" x="5" y="42" width="5" height="17" rx="2.5"/>
      <rect class="ga nl" x="90" y="42" width="5" height="17" rx="2.5"/>`,
  },
  {
    id: 'blaster', name: 'Pistolet', svg: `<g class="g-weapon" transform="translate(66 60) rotate(-12)">
      <path class="gb" d="M6,10 L16,10 L20,30 C20,34 11,35 9,31 Z"/>
      <path class="open" d="M16,13 C16,20 24,20 24,13"/>
      <rect class="gb" x="0" y="0" width="34" height="13" rx="5"/>
      <rect class="gm" x="32" y="2.5" width="12" height="8" rx="2"/>
      <circle class="ga g-glow" cx="46" cy="6.5" r="3"/>
      <rect class="gw nl" x="4" y="2.5" width="18" height="3" rx="1.5"/></g>`,
  },
  {
    id: 'rifle', name: 'Fusil', svg: `<g class="g-weapon" transform="translate(36 76) rotate(-12)">
      <path class="gt" d="M-4,1 L12,0 L13,12 L-6,18 C-10,13 -8,5 -4,1 Z"/>
      <path class="gb" d="M27,10 L34,10 L32,22 L25,22 Z"/>
      <rect class="gb" x="10" y="0" width="44" height="11" rx="3"/>
      <rect class="gm" x="52" y="3" width="30" height="5" rx="2"/>
      <rect class="gm2" x="80" y="2" width="5" height="7" rx="1"/>
      <rect class="gm2" x="18" y="-9" width="24" height="7" rx="3"/>
      <circle class="ga" cx="42" cy="-5.5" r="2.6"/>
      <rect class="gw nl" x="14" y="2" width="20" height="2.5" rx="1.25"/></g>`,
  },
  {
    id: 'wand', name: 'Baguette', svg: `<g class="g-weapon" transform="translate(94 44) rotate(35)">
      <rect class="gt" x="-2.5" y="4" width="5" height="34" rx="2.5"/>
      <path class="gg g-twinkle" d="M0,-14 L4,-5 L13.5,-4 L6.5,2.5 L8.5,12 L0,7 L-8.5,12 L-6.5,2.5 L-13.5,-4 L-4,-5 Z"/></g>
      <path class="gg nl g-twinkle" d="M108,22 L110,27 L115,29 L110,31 L108,36 L106,31 L101,29 L106,27 Z"/>`,
  },
];

const gadgetOf = (id) => GADGETS.find((g) => g.id === id);

// Avatar : boule bonbon façon Polcompball, générée à partir du pseudo.
// Les yeux (ovales blancs sans pupille) donnent l'humeur et suivent le pointeur.
export const MOODS = [
  { id: 'normal', name: 'Normal' },
  { id: 'happy', name: 'Joyeux' },
  { id: 'angry', name: 'Énervé' },
  { id: 'sleepy', name: 'Endormi' },
  { id: 'surprised', name: 'Surpris' },
  { id: 'sad', name: 'Triste' },
  { id: 'sus', name: 'Méfiant' },
];

// Réglages du perso. Un profil sans réglage reçoit des yeux et un gadget tirés du pseudo, toujours les mêmes.
export function traits(profile) {
  const h = hash((profile.name || '').trim().toLowerCase() || '?');
  return {
    h,
    eyes: profile.eyes ?? (h % 5 !== 0 ? 2 : 1),
    mood: (MOODS.find((m) => m.id === profile.mood) ?? MOODS[(h >>> 3) % MOODS.length]).id,
    gadget: gadgetOf(profile.gadget) ?? GADGETS[1 + ((h >>> 6) % (GADGETS.length - 1))],
  };
}

export function avatar(profile, size = 'md') {
  const { h, eyes, mood, gadget } = traits(profile);
  const twoEyes = eyes === 2;

  const node = el('span', {
    class: `avatar avatar-${size} mood-${mood} has-${gadget.id}`,
    style: { '--h': profile.hue, '--blink': `${((h >>> 9) % 40) / 10}s` },
    'aria-hidden': 'true',
  },
    el('span', { class: 'av-body' },
      el('span', { class: 'av-shine' }),
      el('span', { class: `av-eyes${twoEyes ? '' : ' is-single'}` },
        el('span', { class: 'av-eye av-eye-l' }),
        twoEyes && el('span', { class: 'av-eye av-eye-r' }))),
    gadget.svg && el('span', { class: 'av-gadget', html: `<svg viewBox="-25 -40 150 150">${gadget.svg}</svg>` }));
  if (pointer) requestAnimationFrame(lookAtPointer);
  return node;
}

let pointer = null;
let lookFrame = 0;

function lookAtPointer() {
  lookFrame = 0;
  for (const av of document.querySelectorAll('.avatar')) {
    const r = av.getBoundingClientRect();
    if (!r.width) continue;
    const dx = pointer.x - (r.left + r.width / 2);
    const dy = pointer.y - (r.top + r.height * 0.4);
    const dist = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, dist / 140);
    av.style.setProperty('--px', ((dx / dist) * k).toFixed(3));
    av.style.setProperty('--py', ((dy / dist) * k).toFixed(3));
  }
}

window.addEventListener('pointermove', (e) => {
  pointer = { x: e.clientX, y: e.clientY };
  if (!lookFrame) lookFrame = requestAnimationFrame(lookAtPointer);
}, { passive: true });

export function xpBar(info, { label = true } = {}) {
  const fill = el('span', { class: 'xp-fill', style: { width: `${(info.progress * 100).toFixed(1)}%` } });
  return el('div', { class: 'xp' },
    el('div', { class: 'xp-track' }, fill),
    label && el('div', { class: 'xp-meta' },
      el('span', {}, `Niv. ${info.level}`),
      el('span', {}, `${info.current} / ${info.needed} XP`)));
}

export function profileForm({ initial = {}, submitLabel, onSubmit, onCancel }) {
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const data = {
    name: initial.name ?? '',
    hue: initial.hue ?? pick(HUES),
    gadget: initial.gadget ?? pick(GADGETS.slice(1)).id,
    mood: initial.mood ?? pick(MOODS).id,
    eyes: initial.eyes ?? 2,
  };
  // Profil existant : on part de ce que le perso affiche déjà.
  if (initial.name) Object.assign(data, { ...traits(initial), gadget: traits(initial).gadget.id });
  delete data.h;

  const preview = el('div', { class: 'pf-preview' });
  const input = el('input', {
    class: 'pf-input', type: 'text', maxlength: '16', placeholder: 'Ton pseudo', value: data.name,
    autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': 'Pseudo',
  });
  const submit = el('button', { class: 'btn btn-primary', type: 'button' }, submitLabel, el('span', { class: 'btn-icon', html: ICONS.arrow }));
  const swatches = HUES.map((hue) => {
    const sw = el('button', { class: 'swatch', type: 'button', style: { '--h': hue }, 'aria-label': `Couleur ${hue}` });
    press(sw, () => { data.hue = hue; refresh(); });
    return sw;
  });
  const gadgets = el('div', { class: 'pf-gadgets' });
  const moods = el('div', { class: 'pf-gadgets' });
  const eyeCount = el('div', { class: 'pf-segment' });

  // Grille d'options : chaque choix montre le perso du joueur avec ce réglage.
  function options(host, list, key, preview = {}) {
    host.replaceChildren(...list.map((item) => {
      const opt = el('button', { class: 'gadget-opt', type: 'button', 'aria-pressed': String(item.id === data[key]) },
        avatar({ ...data, ...preview, [key]: item.id }, 'sm'), el('span', {}, item.name));
      press(opt, () => { data[key] = item.id; refresh(); });
      return opt;
    }));
  }

  function refresh() {
    preview.replaceChildren(avatar(data, 'xl'));
    preview.style.setProperty('--h', data.hue);
    swatches.forEach((sw, i) => sw.setAttribute('aria-pressed', String(HUES[i] === data.hue)));
    options(eyeCount, [{ id: 1, name: 'Un œil' }, { id: 2, name: 'Deux yeux' }], 'eyes', { gadget: 'none' });
    options(moods, MOODS, 'mood', { gadget: 'none' });
    options(gadgets, GADGETS, 'gadget');
    submit.disabled = !data.name.trim();
  }

  const form = el('div', { class: 'pf', style: { '--h': data.hue } },
    preview,
    el('div', { class: 'pf-fields' },
      el('label', { class: 'pf-label' }, 'Pseudo'),
      input,
      el('span', { class: 'pf-label' }, 'Couleur'),
      el('div', { class: 'pf-swatches' }, swatches),
      el('span', { class: 'pf-label' }, 'Yeux'),
      eyeCount,
      moods,
      el('span', { class: 'pf-label' }, 'Gadget'),
      gadgets),
    el('div', { class: 'pf-actions' },
      onCancel && (() => { const b = el('button', { class: 'btn', type: 'button' }, 'Annuler'); press(b, onCancel); return b; })(),
      submit));

  function send() {
    const name = data.name.trim();
    if (!name) {
      input.classList.remove('shake');
      void input.offsetWidth;
      input.classList.add('shake');
      input.focus();
      return;
    }
    onSubmit({ name, hue: data.hue, gadget: data.gadget, mood: data.mood, eyes: data.eyes });
  }

  input.addEventListener('input', () => { data.name = input.value; refresh(); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); send(); } });
  press(submit, send);
  refresh();
  form.focusInput = () => input.focus({ preventScroll: true });
  return form;
}

const rtf = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' });

export function relTime(ts) {
  const sec = Math.round((ts - Date.now()) / 1000);
  const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [unit, size] of units) if (Math.abs(sec) >= size) return rtf.format(Math.round(sec / size), unit);
  return 'à l’instant';
}
