const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="2.5" y="2.5" width="5" height="5" rx="1.4"/><rect x="9.5" y="2.5" width="5" height="5" rx="1.4"/><rect x="16.5" y="2.5" width="5" height="5" rx="1.4" fill="currentColor"/><rect x="2.5" y="9.5" width="5" height="5" rx="1.4"/><rect x="9.5" y="9.5" width="5" height="5" rx="1.4" fill="currentColor"/><rect x="16.5" y="9.5" width="5" height="5" rx="1.4"/><rect x="2.5" y="16.5" width="5" height="5" rx="1.4" fill="currentColor"/><rect x="9.5" y="16.5" width="5" height="5" rx="1.4"/><rect x="16.5" y="16.5" width="5" height="5" rx="1.4"/></svg>';

const SIZE = 9;

function verdict(level) {
  if (level >= 13) return 'Mémoire d’éléphant. Rien ne t’échappe.';
  if (level >= 10) return 'Excellente mémoire, franchement.';
  if (level >= 7) return 'Solide. Tu tiens la distance.';
  if (level >= 4) return 'Échauffement terminé. On remet ça ?';
  return 'Mémoire de poisson rouge ?';
}

export default {
  id: 'memory',
  name: 'Mémoire',
  description: 'Une séquence de cases s’allume, reproduis-la. Chaque niveau en ajoute une. Jusqu’où tiendras-tu ?',
  accent: '#b46bff',
  accentRgb: '180, 107, 255',
  icon: ICON,
  isBetter: (a, b) => a > b,
  formatScore: (v) => ({ value: String(Math.round(v)), unit: 'niv.' }),

  start(stage, { el, press, finish }) {
    const sequence = [];
    let level = 1;
    let step = 0;
    let accepting = false;
    const timers = new Set();

    const later = (fn, ms) => {
      const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
      timers.add(id);
    };

    const tiles = Array.from({ length: SIZE }, (_, i) =>
      el('button', { class: 'mem-tile', style: { '--i': i }, 'aria-label': `Case ${i + 1}` }));
    const grid = el('div', { class: 'mem-grid', 'data-phase': 'idle' }, tiles);
    const levelNum = el('span', { class: 'mem-level' }, '1');
    const status = el('p', { class: 'mem-status', 'aria-live': 'polite' },
      'Mémorise l’ordre des cases qui s’allument, puis reproduis-le.');
    const startBtn = el('button', { class: 'btn btn-primary' }, 'Commencer');
    const actions = el('div', { class: 'mem-actions' }, startBtn);

    stage.append(el('div', { class: 'mem screen' },
      el('div', { class: 'mem-head' },
        el('span', { class: 'mem-level-label' }, 'Niveau'),
        levelNum,
        status),
      grid,
      actions));

    function setStatus(text, tone = '') {
      status.textContent = text;
      status.className = `mem-status${tone ? ` is-${tone}` : ''}`;
    }

    function flash(i, cls, duration) {
      const tile = tiles[i];
      tile.classList.remove(cls);
      void tile.offsetWidth;
      tile.classList.add(cls);
      later(() => tile.classList.remove(cls), duration);
    }

    function nextLevel() {
      let next;
      do next = Math.floor(Math.random() * SIZE);
      while (next === sequence[sequence.length - 1]);
      sequence.push(next);

      step = 0;
      accepting = false;
      grid.dataset.phase = 'show';
      levelNum.textContent = level;
      levelNum.classList.remove('bump');
      void levelNum.offsetWidth;
      levelNum.classList.add('bump');
      setStatus('Regarde bien…');

      // La séquence accélère un peu à chaque niveau.
      const on = Math.max(300, 540 - level * 18);
      const gap = Math.max(140, 260 - level * 8);
      const lead = 650;
      sequence.forEach((tile, k) => later(() => flash(tile, 'lit', on), lead + k * (on + gap)));
      later(() => {
        accepting = true;
        grid.dataset.phase = 'input';
        setStatus('À toi !', 'go');
      }, lead + sequence.length * (on + gap) - gap);
    }

    function onTile(e, i) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      if (!accepting) return;

      if (i === sequence[step]) {
        flash(i, 'tap', 280);
        step++;
        if (step === sequence.length) {
          accepting = false;
          grid.dataset.phase = 'success';
          setStatus('Parfait !', 'go');
          level++;
          later(nextLevel, 800);
        }
        return;
      }

      accepting = false;
      grid.dataset.phase = 'over';
      flash(i, 'wrong', 1400);
      tiles[sequence[step]].classList.add('hint');
      grid.classList.add('shake');
      setStatus('Raté !', 'bad');
      later(() => {
        finish({
          score: level,
          label: 'Niveau atteint',
          message: verdict(level),
          details: [
            { label: 'Plus longue séquence', value: `${level - 1} case${level - 1 > 1 ? 's' : ''}`, highlight: true },
            { label: 'Cases mémorisées', value: String(((level - 1) * level) / 2) },
          ],
        });
      }, 1300);
    }

    tiles.forEach((tile, i) => tile.addEventListener('pointerdown', (e) => onTile(e, i)));
    grid.addEventListener('contextmenu', (e) => e.preventDefault());

    press(startBtn, () => {
      startBtn.classList.add('leaving');
      later(() => startBtn.remove(), 250);
      nextLevel();
    });

    return () => timers.forEach(clearTimeout);
  },
};
