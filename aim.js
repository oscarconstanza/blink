const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/></svg>';

const TOTAL = 20;

function verdict(ms) {
  if (ms < 350) return 'Précision chirurgicale. Respect.';
  if (ms < 450) return 'Sniper confirmé.';
  if (ms < 600) return 'Pas mal du tout, continue.';
  return 'Faut viser, hein.';
}

const fmtSeconds = (ms) => `${(ms / 1000).toFixed(2).replace('.', ',')} s`;

export default {
  id: 'aim',
  name: 'Aim Trainer',
  description: `${TOTAL} cibles, une à une, n’importe où. Vise vite, vise juste : chaque milliseconde compte.`,
  accent: '#22e1ff',
  accentRgb: '34, 225, 255',
  icon: ICON,
  isBetter: (a, b) => a < b,
  formatScore: (v) => ({ value: String(Math.round(v)), unit: 'ms' }),

  start(stage, { el, finish }) {
    const splits = [];
    let remaining = TOTAL;
    let started = false;
    let last = 0;
    let misses = 0;
    let timer = 0;
    let pos = null;

    const count = el('span', { class: 'aim-count' }, String(TOTAL));
    const fill = el('span', { class: 'aim-fill' });
    const arena = el('div', { class: 'aim-arena' });
    const hint = el('div', { class: 'aim-hint' },
      el('strong', {}, 'Touche la cible pour commencer'),
      el('span', {}, `${TOTAL} cibles · le chrono démarre au premier tir`));

    stage.append(el('div', { class: 'aim screen' },
      el('div', { class: 'aim-hud' },
        el('div', { class: 'aim-stat' }, count, el('span', { class: 'aim-label' }, 'Cibles restantes')),
        el('div', { class: 'aim-bar' }, fill)),
      arena));
    arena.append(hint);

    const px = (n) => `${n}px`;

    function fx(cls, x, y, size, text) {
      const node = el('span', {
        class: cls,
        style: { left: px(x), top: px(y), width: size && px(size), height: size && px(size) },
      }, text);
      node.addEventListener('animationend', () => node.remove());
      arena.append(node);
    }

    function spawn(centered = false) {
      const w = arena.clientWidth;
      const h = arena.clientHeight;
      const size = Math.round(Math.min(88, Math.max(54, Math.min(w, h) * 0.14)));
      const pad = 12;
      let x = (w - size) / 2;
      let y = (h - size) / 2;
      if (!centered) {
        // Évite de faire réapparaître la cible juste à côté de la précédente.
        for (let i = 0; i < 15; i++) {
          x = pad + Math.random() * (w - size - pad * 2);
          y = pad + Math.random() * (h - size - pad * 2);
          if (!pos || Math.hypot(x - pos.x, y - pos.y) > size * 2) break;
        }
      }
      pos = { x, y, size };
      const target = el('button', {
        class: 'aim-target',
        'aria-label': 'Cible',
        style: { left: px(x), top: px(y), width: px(size), height: px(size) },
      });
      target.addEventListener('pointerdown', hit);
      arena.append(target);
    }

    function hit(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      const now = e.timeStamp;
      e.currentTarget.remove();
      fx('aim-burst', pos.x, pos.y, pos.size);

      if (!started) {
        started = true;
        last = now;
        hint.classList.add('gone');
        spawn();
        return;
      }

      const split = now - last;
      last = now;
      splits.push(split);
      fx('aim-float', pos.x + pos.size / 2, pos.y, null, String(Math.round(split)));

      remaining--;
      count.textContent = remaining;
      count.classList.remove('bump');
      void count.offsetWidth;
      count.classList.add('bump');
      fill.style.width = `${(1 - remaining / TOTAL) * 100}%`;

      if (remaining === 0) timer = setTimeout(done, 550);
      else spawn();
    }

    arena.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!started || remaining === 0) return;
      misses++;
      const r = arena.getBoundingClientRect();
      fx('aim-miss', e.clientX - r.left, e.clientY - r.top);
    });
    arena.addEventListener('contextmenu', (e) => e.preventDefault());

    function done() {
      const total = splits.reduce((a, b) => a + b, 0);
      const avg = total / TOTAL;
      const accuracy = Math.round((TOTAL / (TOTAL + misses)) * 100);
      finish({
        score: Math.round(avg),
        label: 'Temps moyen par cible',
        message: verdict(avg),
        details: [
          { label: 'Plus rapide', value: `${Math.round(Math.min(...splits))} ms`, highlight: true },
          { label: 'Plus lente', value: `${Math.round(Math.max(...splits))} ms` },
          { label: 'Précision', value: `${accuracy} %` },
          { label: 'Temps total', value: fmtSeconds(total) },
        ],
        stats: { accuracy },
      });
    }

    spawn(true);

    return () => clearTimeout(timer);
  },
};
