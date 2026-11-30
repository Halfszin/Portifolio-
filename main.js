const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Menu (phone)
const menuBtn = $('.menu-btn'), nav = $('#menu');
const setMenu = open => { nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); menuBtn.textContent = open ? 'Fechar' : 'Menu'; };
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
$$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => e.key === 'Escape' && nav.classList.contains('open') && (setMenu(false), menuBtn.focus()));

// Prumo plan: approve moves every row, undo brings them back
const rows = $$('.plan-list li'), status = $('.plan-status');
const approve = $('[data-plan=approve]'), undo = $('[data-plan=undo]');
rows.forEach((li, i) => li.style.setProperty('--i', i));
const setPlan = moved => {
  rows.forEach(li => li.classList.toggle('moved', moved));
  status.textContent = moved ? `${rows.length} arquivos movidos. Nada foi sobrescrito.` : 'Tudo voltou para a Downloads.';
  approve.hidden = moved; undo.hidden = !moved;
  (moved ? undo : approve).focus();
};
approve.addEventListener('click', () => setPlan(true));
undo.addEventListener('click', () => setPlan(false));

// Project tabs (click + arrow keys)
const tabs = $$('[role=tab]');
const select = tab => tabs.forEach(t => {
  const on = t === tab;
  t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
  $('#' + t.getAttribute('aria-controls')).hidden = !on;
});
tabs.forEach((t, i) => {
  t.addEventListener('click', () => select(t));
  t.addEventListener('keydown', e => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = tabs[(i + step + tabs.length) % tabs.length];
    select(next); next.focus();
  });
});

// Kohako island: answer the agent's request
const island = $('.island'), msg = $('.isl-msg'), beacon = $('.beacon'), reset = $('.isl-reset');
const replies = {
  allow: ['Permitido. Rodando npm run build…', 'ok', 'Build concluído em 4,2 s.'],
  always: ['Permitido sempre para npm run build.', 'ok'],
  deny: ['Negado. O agente foi avisado.', 'no'],
};
let timer;
$$('[data-k]', island).forEach(b => b.addEventListener('click', () => {
  clearTimeout(timer);
  const r = replies[b.dataset.k];
  island.classList.toggle('answered', !!r);
  reset.hidden = !r;
  beacon.className = 'beacon' + (r ? ' ' + r[1] : '');
  msg.textContent = r ? r[0] : 'Quer executar um comando:';
  if (r?.[2]) timer = setTimeout(() => (msg.textContent = r[2]), 1400);
  (r ? reset : $('.go', island)).focus();
}));

// Orbi notch: hover opens it (CSS); click/tap toggles for keyboard and touch
const orbi = $('.orbi'), orbiBar = $('.orbi-bar');
orbiBar.addEventListener('click', () => {
  const open = orbi.classList.toggle('open');
  orbiBar.setAttribute('aria-expanded', open);
  orbiBar.setAttribute('aria-label', open ? 'Fechar o Orbi' : 'Abrir o Orbi');
});

// Statement lights up word by word while its section passes
const st = $('[data-words]');
st.innerHTML = st.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
const words = $$('span', st);
const light = () => {
  const r = st.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, (innerHeight * 0.9 - r.top) / (innerHeight * 0.5)));
  words.forEach((w, i) => w.classList.toggle('on', i < Math.round(p * words.length)));
};
if (!calm) { light(); addEventListener('scroll', () => requestAnimationFrame(light), { passive: true }); }

// Copy e-mail
$$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  const label = b.textContent;
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'E-mail copiado'; }
  catch { b.textContent = 'Não deu para copiar'; }
  setTimeout(() => (b.textContent = label), 2000);
}));
