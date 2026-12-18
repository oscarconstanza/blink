const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/></svg>';
const WARN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 7v6M12 17h.01"/></svg>';

const TRIALS = 5;
const MIN_DELAY = 1500;
const MAX_DELAY = 5000;

function verdict(ms) {
  if (ms < 200) return 'Réflexes de pilote de chasse.';
  if (ms < 250) return 'Rapide comme l’éclair. Impressionnant.';
  if (ms < 300) return 'Au-dessus de la moyenne. Pas mal du tout.';
  if (ms < 400) return 'Dans la moyenne. Encore un petit effort.';
  return 'T’es réveillé ?';
}

export default {
  id: 'reflex',
  name: 'Réflexes',
  description: 'Attends que l’écran passe au vert, puis frappe. Ton temps de réaction, mesuré à la milliseconde.',
  accent: '#3dff8f',
  accentRgb: '61, 255, 143',
  icon: ICON,
  isBetter: (a, b) => a < b,
  formatScore: (v) => ({ value: String(Math.round(v)), unit: 'ms' }),

  start(stage, { el, finish }) {
    const times = [];
    let state = 'intro';
    let timer = 0;
    let t0 = 0;

    const dots = Array.from({ length: TRIALS }, () => el('span', { class: 'rx-dot' }));
    const icon = el('div', { class: 'rx-icon' });
    const big = el('div', { class: 'rx-big' });
    const sub = el('p', { class: 'rx-sub' });
    const content = el('div', { class: 'rx-content', 'aria-live': 'polite' }, icon, big, sub);
    const tip = el('p', { class: 'rx-tip' }, matchMedia('(hover: hover)').matches ? 'Astuce : la barre Espace marche aussi' : '');
    const panel = el('div', { class: 'rx-panel screen' }, el('div', { class: 'rx-dots' }, dots), content, tip);
    stage.append(panel);

    function show(next, { title, text = '', svg = '' }) {
      state = next;
      panel.dataset.state = next;
      icon.innerHTML = svg;
      big.replaceChildren(...[].concat(title));
      sub.textContent = text;
      content.classList.remove('pop');
      void content.offsetWidth;
      content.classList.add('pop');
      dots.forEach((d, i) => {
        d.classList.toggle('done', i < times.length);
        d.classList.toggle('current', i === times.length);
      });
    }

    function arm() {
      show('wait', { title: 'Attends le vert…', text: 'Ne touche pas encore' });
      timer = setTimeout(fire, MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY));
    }

    function fire() {
      show('go', { title: 'Clique !' });
      t0 = performance.now();
      // On recale le départ sur la frame où le vert est réellement peint.
      requestAnimationFrame(() => { t0 = performance.now(); });
    }

    function trigger(timeStamp) {
      switch (state) {
        case 'intro':
        case 'trial':
        case 'early':
          arm();
          break;
        case 'wait':
          clearTimeout(timer);
          show('early', { title: 'Trop tôt !', text: 'Essai annulé. Touche pour réessayer.', svg: WARN });
          break;
        case 'go': {
          let ms = Math.round(timeStamp - t0);
          if (!(ms > 0 && ms < 10000)) ms = Math.round(performance.now() - t0);
          times.push(ms);
          const last = times.length === TRIALS;
          show(last ? 'done' : 'trial', {
            title: [String(ms), el('small', {}, 'ms')],
            text: last ? 'Calcul de ta moyenne…' : `Essai ${times.length}/${TRIALS} · touche pour continuer`,
          });
          if (last) timer = setTimeout(done, 1100);
          break;
        }
      }
    }

    function done() {
      const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
      const bestIndex = times.indexOf(Math.min(...times));
      finish({
        score: avg,
        label: 'Temps de réaction moyen',
        message: verdict(avg),
        details: times.map((t, i) => ({ label: `Essai ${i + 1}`, value: `${t} ms`, highlight: i === bestIndex })),
      });
    }

    panel.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      trigger(e.timeStamp);
    });
    panel.addEventListener('contextmenu', (e) => e.preventDefault());

    const onKey = (e) => {
      if (e.code !== 'Space' || e.repeat) return;
      e.preventDefault();
      trigger(e.timeStamp);
    };
    document.addEventListener('keydown', onKey);

    show('intro', {
      title: 'Prêt ?',
      text: `Quand l’écran passe au vert, touche-le le plus vite possible. ${TRIALS} essais.`,
      svg: ICON,
    });

    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKey);
    };
  },
};
