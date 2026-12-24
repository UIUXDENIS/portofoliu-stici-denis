{
const $$ = (s, r = document) => [...r.querySelectorAll(s)], $ = s => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* bara de sus ia culorile secțiunii de sub ea */
const bar = $('.bar'), secs = $$('.hero,.sec');
const paint = () => {
  const s = secs.findLast(e => e.getBoundingClientRect().top <= 40) || secs[0], c = getComputedStyle(s);
  bar.style.setProperty('--bar-bg', c.backgroundColor);
  bar.style.setProperty('--bar-fg', c.color);
};
addEventListener('scroll', paint, { passive: true }); addEventListener('resize', paint); paint();

/* mesaj scurt + copiere */
const toast = $('.toast'); let timer;
const say = m => { toast.textContent = m; toast.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => toast.classList.remove('on'), 1800); };
$$('[data-copy]').forEach(b => b.onclick = async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); say('Copiat: ' + b.dataset.copy); }
  catch { say(b.dataset.copy); }
});

/* vizualizare mare, cu navigare în cadrul aceleiași secțiuni */
const box = $('dialog'), big = $('dialog img'), cap = $('dialog p'); let set = [], at = 0;
const show = i => {
  at = (i + set.length) % set.length;
  const m = set[at].querySelector('img');
  big.src = m.src; big.alt = m.alt; cap.textContent = `${m.alt} (${at + 1} din ${set.length})`;
};
$$('.t,.bleed').forEach(b => b.onclick = () => {
  set = $$('.t:not([hidden]),.bleed', b.closest('.sec')); show(set.indexOf(b)); box.showModal();
});
$('#prev').onclick = () => show(at - 1);
$('#next').onclick = () => show(at + 1);
$('#close').onclick = () => box.close();
big.onclick = () => box.close();
box.onkeydown = e => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); };

/* schiță / logo */
const cmp = $('.cmp'), range = $('.cmp input');
range.oninput = () => cmp.style.setProperty('--x', range.value + '%');

/* postări: filtru + derulare */
const strip = $('.strip'), posts = $$('.t', strip);
$$('[data-f]').forEach(b => b.onclick = () => {
  $$('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b));
  posts.forEach(p => p.hidden = b.dataset.f !== '' && p.dataset.g !== b.dataset.f);
  strip.scrollTo({ left: 0 });
});
const move = d => strip.scrollBy({ left: d * strip.clientWidth * .7, behavior: calm ? 'auto' : 'smooth' });
$('#sprev').onclick = () => move(-1);
$('#snext').onclick = () => move(1);
strip.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); move(d); } };

/* cărți de vizită: se trag cu mouse-ul / degetul, se întorc la clic */
const table = $('.table'), cards = $$('.card'); let top = 1;
cards.forEach(c => {
  let x0, y0, dx = 0, dy = 0, down = false, moved = false;
  c.onpointerdown = e => { if (e.button) return; down = true; moved = false; x0 = e.clientX - dx; y0 = e.clientY - dy; c.style.zIndex = ++top; };
  c.onpointermove = e => {
    if (!down) return;
    const nx = e.clientX - x0, ny = e.clientY - y0;
    if (!moved && Math.hypot(nx - dx, ny - dy) < 6) return;
    if (!moved) { moved = true; c.classList.add('drag'); c.setPointerCapture(e.pointerId); }
    dx = nx; dy = ny; c.style.setProperty('--dx', dx + 'px'); c.style.setProperty('--dy', dy + 'px');
  };
  c.onpointerup = c.onpointercancel = () => { down = false; c.classList.remove('drag'); };
  c.onclick = () => { if (moved) { moved = false; return; } c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true'); };
  c.reset = () => { dx = dy = 0; c.style.removeProperty('--dx'); c.style.removeProperty('--dy'); };
});
const tidy = $('#tidy');
tidy.onclick = () => {
  const n = table.classList.toggle('neat'); cards.forEach(c => c.reset());
  tidy.textContent = n ? 'Împrăștie cărțile' : 'Aranjează cărțile';
};
$('#flip').onclick = () => { const to = cards.some(c => c.getAttribute('aria-pressed') !== 'true'); cards.forEach(c => c.setAttribute('aria-pressed', to)); };
}
