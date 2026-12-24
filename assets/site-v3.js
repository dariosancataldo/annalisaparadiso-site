// Menu
const top_ = document.querySelector('.top');
const menu = document.querySelector('.menu');
const nav = document.getElementById('nav');
const setMenu = open => {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
};
if (menu && nav) {
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
  });
}
const onScroll = () => top_.classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Voce di menu (o dell'indice) della sezione che si sta leggendo
const marks = [...document.querySelectorAll('.nav a[href^="#"]:not(.btn), .toc a')];
const targets = marks.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
if (targets.length) {
  const spy = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    marks.forEach(a => a.hash === '#' + en.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }), { rootMargin: '-25% 0px -65% 0px' });
  targets.forEach(t => spy.observe(t));
}

// Aree di supporto: su schermo largo una risposta alla volta
const voices = [...document.querySelectorAll('.voice')];
const small = matchMedia('(max-width: 820px)');
const openVoice = (v, on) => {
  v.classList.toggle('on', on);
  v.querySelector('button').setAttribute('aria-expanded', on);
};
voices.forEach(v => v.querySelector('button').addEventListener('click', () => {
  const wasOpen = v.classList.contains('on');
  if (small.matches) return openVoice(v, !wasOpen); // su telefono niente si chiude da solo: la voce toccata resta ferma
  voices.forEach(o => openVoice(o, o === v));
}));

// Barra mobile: compare dopo l'apertura e si ritira quando i contatti sono in vista
const bar = document.querySelector('.bar');
if (bar) {
  const seen = new Set();
  const watch = new IntersectionObserver(entries => {
    entries.forEach(en => en.isIntersecting ? seen.add(en.target) : seen.delete(en.target));
    bar.classList.toggle('show', seen.size === 0);
  });
  document.querySelectorAll('.hero, .contact, .art-head, .next, .foot').forEach(el => watch.observe(el));
}

// Modulo: si chiede solo il recapito del canale scelto
const form = document.querySelector('form[name="contatto-annalisa"]');
if (form) {
  const f = form.elements;
  const wa = document.getElementById('via-wa');
  // Un solo recapito, quello del canale scelto. La stessa frase diventa il messaggio WhatsApp.
  const sync = () => {
    const mail = f.canale.value === 'via email';
    form.querySelectorAll('.slot').forEach(s => { s.hidden = (s.dataset.for === 'email') !== mail; });
    f.phone.required = !mail; f.phone.disabled = mail;
    f.email.required = mail; f.email.disabled = !mail;
    const who = f.name.value.trim();
    const when = f.orario.selectedIndex ? ` Se possibile, può rispondermi ${f.orario.value}.` : '';
    wa.href = 'https://wa.me/393294779131?text=' + encodeURIComponent(
      `Buongiorno Dott.ssa Paradiso${who ? `, sono ${who}` : ''}. Vorrei ${f.mode.value} ${f.per.value}.${when}`);
  };
  form.addEventListener('input', sync);
  sync();

  const button = form.querySelector('[type=submit]');
  const status = form.querySelector('.status');
  const label = button.textContent;
  const say = (state, text) => { status.dataset.state = state; status.textContent = text; };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (button.disabled) return;
    if (document.documentElement.hasAttribute('data-preview')) {
      say('success', 'Anteprima: il modulo è disattivato, nessun dato è stato inviato.');
      return;
    }
    button.disabled = true;
    button.textContent = 'Invio in corso…';
    say('loading', 'Un attimo, sto inviando la richiesta.');
    try {
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString(),
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      sync();
      say('success', 'Grazie, la tua richiesta è stata inviata. Ti ricontatterò ai recapiti indicati.');
    } catch {
      say('error', 'Non è stato possibile confermare l’invio. I dati sono rimasti nel modulo: puoi riprovare oppure contattarmi per telefono, WhatsApp o email.');
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  });
}

// Il filo dell'apertura: scorrendo, o avvicinando il puntatore, il groviglio si scioglie
const filo = document.getElementById('filo');
if (filo && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const N = 74, knot = [], loose = [];
  for (let k = 0; k < N; k++) {
    const t = k / (N - 1), a = t * 2 * Math.PI * 6.2;
    const r = 78 * (.62 + .38 * Math.sin(2.3 * a + .7)) * (1 - .15 * t);
    knot.push([110 + r * Math.cos(a) * (1.05 + .25 * Math.sin(a * .37)), 105 + r * .86 * Math.sin(a + .5 * Math.sin(a * .61))]);
    loose.push([30 + 175 * t, 60 + 62 * t + 26 * Math.sin(t * Math.PI * 2.6) * (1 - t)]);
  }
  const tail = [[215, 130], [262, 196], [214, 262], [160, 232], [196, 180], [270, 214], [300, 330], [250, 470], [120, 560], [-60, 610], [-300, 640], [-700, 650]];
  const calm = [[215, 130], [250, 176], [272, 226], [284, 268], [292, 300], [296, 330], [290, 390], [240, 480], [120, 560], [-60, 610], [-300, 640], [-700, 650]];
  const from = knot.concat(tail), to = loose.concat(calm);
  const path = p => {
    let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(i - 1, 0)], b = p[i], c = p[i + 1], e = p[Math.min(i + 2, p.length - 1)];
      d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
    }
    return d;
  };
  const svg = filo.ownerSVGElement;
  let near = 0, now = 0, running = false;
  const goal = () => Math.max(near, Math.min(1, scrollY / (innerHeight * .55)));
  const step = () => {
    const g = goal();
    now += (g - now) * .07;
    if (Math.abs(g - now) < .002) now = g;
    filo.setAttribute('d', path(from.map((p, i) => [p[0] + (to[i][0] - p[0]) * now, p[1] + (to[i][1] - p[1]) * now])));
    if (now !== g) requestAnimationFrame(step); else running = false;
  };
  const wake = () => { if (!running && now !== goal()) { running = true; requestAnimationFrame(step); } };
  addEventListener('scroll', wake, { passive: true });
  document.querySelector('.hero').addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const b = svg.getBoundingClientRect(), u = b.width / 680;
    const dist = Math.hypot(e.clientX - (b.left + 440 * u), e.clientY - (b.top + 105 * u));
    near = Math.max(0, Math.min(1, 1.25 - dist / 260));
    wake();
  });
}
