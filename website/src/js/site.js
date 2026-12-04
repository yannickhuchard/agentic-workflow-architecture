// The AWA website's script. Every page is complete without it: it adds the menus, copying, tabs, the language
// memory, motion, the film and the 3D scene, never content. Motion follows board 21 (durations, easings, triggers,
// reduced-motion states); the 3D scene loads after LCP, on idle, only when it can be afforded.
import { home, how } from './stage.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const S = JSON.parse($('#strings')?.textContent || '{}');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode: nothing to remember */ } },
};
const page = document.body.dataset.page;
window.AWA_SITE = { marks: {}, page };
const mark = (n) => { try { performance.mark(n); } catch { /* old browser */ } window.AWA_SITE.marks[n] = performance.now(); };

// ---------------------------------------------------------------- the header: solid once the hero has left, collapsed by measurement
const top = $('#top');
const onScrollHeader = () => top.classList.toggle('solid', scrollY > (page === 'home' ? innerHeight * 0.6 : 8));
addEventListener('scroll', onScrollHeader, { passive: true }); onScrollHeader();
function measure() {
  // the links collapse into the menu when they do not fit, whatever the language (board 20b)
  const html = document.documentElement, links = $('.links');
  html.classList.remove('collapsed');
  const wide = innerWidth >= S.collapse;
  if (!wide) return;
  if (links && links.scrollWidth > links.clientWidth + 1) html.classList.add('collapsed');
}
addEventListener('resize', measure); document.fonts?.ready.then(measure); measure();

// ---------------------------------------------------------------- popups: the language menu, the connect panel, the mobile menu
function popup(button, panel, { onOpen, focusFirst = true } = {}) {
  const open = (o) => {
    button.setAttribute('aria-expanded', String(o)); panel.classList.toggle('open', o);
    if (o) { onOpen?.(); if (focusFirst) (panel.querySelector('[aria-current]') || panel.querySelector('a, button, [tabindex]'))?.focus(); }
  };
  button.addEventListener('click', (e) => { e.stopPropagation(); open(button.getAttribute('aria-expanded') !== 'true'); });
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { open(false); button.focus(); } });
  document.addEventListener('click', (e) => { if (!panel.contains(e.target) && e.target !== button) open(false); });
  panel.addEventListener('focusout', (e) => { if (!panel.contains(e.relatedTarget) && e.relatedTarget !== button && e.relatedTarget) open(false); });
  return open;
}
const langBtn = $('.lang > button'), langList = $('#langs');
if (langBtn) {
  popup(langBtn, langList);
  langList.addEventListener('keydown', (e) => {
    const items = $$('a', langList), i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    if (e.key === 'Home') { e.preventDefault(); items[0].focus(); }
    if (e.key === 'End') { e.preventDefault(); items[items.length - 1].focus(); }
  });
}
const connect = $('.connect'), panel = $('#connect-panel');
if (connect) {
  const openPanel = popup(connect, panel);
  connect.addEventListener('click', (e) => {
    // collapsed header (phones, long languages): the button copies at once
    if (getComputedStyle($('.connect .short')).display !== 'none') { e.stopImmediatePropagation(); openPanel(false); copyText(connect.dataset.mcp, connect); }
  }, { capture: true });
}
const menuBtn = $('.menu-btn'), sheet = $('#sheet');
if (menuBtn) {
  const setMenu = (o) => {
    menuBtn.setAttribute('aria-expanded', String(o)); sheet.classList.toggle('open', o); document.body.classList.toggle('menu-open', o);
    menuBtn.innerHTML = o ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    if (o) $('a', sheet).focus();
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  sheet.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { setMenu(false); menuBtn.focus(); }
    if (e.key === 'Tab') { // the focus stays in the sheet and its button while it is open
      const f = [menuBtn, ...$$('a, button', sheet)], i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  addEventListener('resize', () => { if (getComputedStyle(menuBtn).display === 'none') setMenu(false); });
}

// ---------------------------------------------------------------- languages: remembered, the page and the place kept, a suggestion and never a redirect
$$('a[data-lang]').forEach((a) => a.addEventListener('click', () => {
  store.set('awa.lang', a.dataset.lang);
  try { sessionStorage.setItem('awa.switch', JSON.stringify({ y: scrollY / Math.max(1, document.documentElement.scrollHeight), path: a.pathname })); } catch { /* nothing to keep */ }
  if (location.hash) a.href = a.href.split('#')[0] + location.hash;
}));
try {
  const sw = JSON.parse(sessionStorage.getItem('awa.switch') || 'null');
  sessionStorage.removeItem('awa.switch');
  if (sw && sw.path === location.pathname && !location.hash) addEventListener('load', () => scrollTo(0, sw.y * document.documentElement.scrollHeight), { once: true });
} catch { /* nothing kept */ }
addEventListener('pageswap', (e) => { // the 150 ms cross-fade is for a change of language only
  if (!e.viewTransition) return;
  const to = e.activation?.entry?.url ? new URL(e.activation.entry.url) : null;
  const same = to && to.pathname.replace(/^\/(fr|de|lb)(\/|$)/, '/') === location.pathname.replace(/^\/(fr|de|lb)(\/|$)/, '/');
  if (!same) e.viewTransition.skipTransition();
});
(function suggest() {
  if (store.get('awa.lang') || store.get('awa.suggested')) return;
  const want = (navigator.languages || []).map((l) => l.slice(0, 2).toLowerCase()).find((l) => ['en', 'fr', 'de', 'lb'].includes(l));
  if (!want || want === S.lang) return;
  const a = $(`#langs a[data-lang="${want}"]`); if (!a) return;
  const bar = document.createElement('div');
  bar.className = 'langbar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', a.childNodes[1]?.textContent.trim() || a.textContent.trim()); bar.lang = want;
  // the language's name, without the code beside it in the menu
  const p = document.createElement('p'); const link = document.createElement('a'); link.href = a.href; link.textContent = a.childNodes[1]?.textContent.trim() || a.textContent.trim(); link.lang = want; link.hreflang = want;
  p.append(link);
  const x = document.createElement('button'); x.type = 'button'; x.className = 'btn sm s'; x.textContent = S.dismiss; x.lang = S.lang;
  x.addEventListener('click', () => { store.set('awa.suggested', '1'); bar.remove(); });
  link.addEventListener('click', () => store.set('awa.lang', want));
  bar.append(p, x); document.body.append(bar);
})();

// ---------------------------------------------------------------- copy, announced politely (150 ms in, held 2 s)
const toast = $('#toast');
async function copyText(text, button, say) {
  let ok = true;
  try { await navigator.clipboard.writeText(text); } catch {
    const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.className = 'sr'; document.body.appendChild(ta); ta.select();
    try { ok = document.execCommand('copy'); } catch { ok = false; } ta.remove();
  }
  window.AWA_SITE.copied = { text, ok, at: performance.now() };
  const label = button?.querySelector('[data-label]');
  if (label) { label.textContent = S.copied; clearTimeout(label._t); label._t = setTimeout(() => { label.textContent = S.copy; }, 2000); }
  toast.textContent = say || S.copiedSay; toast.classList.add('on'); clearTimeout(copyText.t); copyText.t = setTimeout(() => toast.classList.remove('on'), 2150);
  $$('[data-copied-note]').forEach((n) => { n.textContent = S.copiedSay; clearTimeout(n._t); n._t = setTimeout(() => { n.textContent = ''; }, 2150); });
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-copy], [data-copy-from-pre]');
  if (!b || b === connect) return;
  const text = b.dataset.copy ?? b.parentElement.querySelector('pre').textContent;
  copyText(text, b, b.dataset.say);
});

// ---------------------------------------------------------------- tabs (ARIA): arrows, Home, End; an assistant's tab remembered
$$('[role=tablist]').forEach((list) => {
  const tabs = $$('[role=tab]', list);
  const select = (b, focus) => {
    tabs.forEach((x) => { const on = x === b; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
    if (focus) b.focus();
    if (b.dataset.assistant) store.set('awa.assistant', b.dataset.assistant);
    const panelEl = document.getElementById(b.getAttribute('aria-controls')); panelEl?.querySelectorAll('[data-countup]').forEach((el) => countUp(el, true));
  };
  tabs.forEach((b) => b.addEventListener('click', () => select(b)));
  list.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement); if (i < 0) return;
    const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (n === undefined) return; e.preventDefault(); select(tabs[(n + tabs.length) % tabs.length], true);
  });
  // the assistant chosen before, else the one the browser suggests
  if (tabs[0]?.dataset.assistant) {
    let want = store.get('awa.assistant');
    if (!want) { const ua = navigator.userAgent; want = /Cursor/i.test(ua) ? 'cursor' : null; }
    const b = tabs.find((x) => x.dataset.assistant === want); if (b) select(b);
  }
});

// ---------------------------------------------------------------- sections rise in view (600 ms, 16 px), numbers count up once (800 ms)
const rise = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); rise.unobserve(e.target); } }), { threshold: 0.2, rootMargin: '0px 0px -5% 0px' });
$$('.rv').forEach((el) => (reduced.matches ? el.classList.add('in') : rise.observe(el)));
const lang = document.documentElement.lang;
const LOC = { en: 'en-GB', fr: 'fr-FR', de: 'de-DE', lb: 'lb-LU' }[lang] || 'en-GB';
function countUp(box, again) {
  if (box._done && !again) return; box._done = true;
  const els = $$('[data-count]', box).map((el) => ({ el, final: el.textContent, pair: el.dataset.count.split(',').map(Number), cur: el.dataset.currency }));
  if (reduced.matches || document.body.classList.contains('paused')) return;
  const nf = new Intl.NumberFormat(LOC);
  const t0 = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - t0) / 800), e = 1 - Math.pow(1 - p, 3);
    for (const x of els) {
      if (p >= 1) { x.el.textContent = x.final; continue; }
      const [a, b] = x.pair;
      if (b === -1) x.el.textContent = new Intl.NumberFormat(LOC, { style: 'currency', currency: x.cur || 'EUR', currencyDisplay: 'code', minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(a * e).replace(/ /g, ' ');
      else if (b === 0) x.el.textContent = nf.format(Math.round(a * e));
      else x.el.textContent = x.final.replace(nf.format(a), nf.format(Math.round(a * e)));
    }
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const counter = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { countUp(e.target); counter.unobserve(e.target); } }), { threshold: 0.4 });
$$('[data-countup]').forEach((el) => counter.observe(el));

// ---------------------------------------------------------------- the nav item of the home section in view is underlined (300 ms)
if (page === 'home') {
  const map = { layers: 'how', examples: 'examples', use: 'use', compliance: 'compliance', community: 'community' };
  const spy = new IntersectionObserver((es) => es.forEach((e) => { const a = $(`.links a[data-nav="${map[e.target.id]}"]`); if (a) a.classList.toggle('here', e.isIntersecting); }), { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(map).forEach((id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
}

// ---------------------------------------------------------------- theme: light, dark or the system's
function applyTheme(v) {
  const light = v === 'light' || (v === 'system' && matchMedia('(prefers-color-scheme: light)').matches);
  if (light) document.documentElement.setAttribute('data-theme', 'light'); else document.documentElement.removeAttribute('data-theme');
  $$('[data-theme-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themeSet === v)));
}
applyTheme(store.get('awa.theme') || 'dark');
$$('[data-theme-set]').forEach((b) => b.addEventListener('click', () => { store.set('awa.theme', b.dataset.themeSet); applyTheme(b.dataset.themeSet); }));

// ---------------------------------------------------------------- the film: the journey view, loaded when asked, tells the record
function startFilm(box) {
  if (box.querySelector('iframe')) return;
  const f = document.createElement('iframe');
  f.src = box.dataset.film; f.title = box.dataset.title; f.allow = 'fullscreen'; f.setAttribute('allowfullscreen', '');
  const go = box.querySelector('.go'); go.querySelector('small').textContent = S.filmLoading || '';
  box.append(f);
  f.addEventListener('load', () => {
    const w = f.contentWindow;
    let tries = 0;
    (function open() { // the view says it is ready once it has drawn the record: then its Film button tells it
      const b = w.document.getElementById('b-film');
      if (b && w.document.querySelector('#source')?.textContent && w.AWA_VIEW && !b.disabled) { b.click(); go.remove(); f.focus(); window.AWA_SITE.film = 'open'; return; }
      if (++tries < 200) setTimeout(open, 100);
    })();
  });
}
$$('[data-film-start]').forEach((b) => b.addEventListener('click', () => startFilm(b.closest('.film'))));
if (location.hash === '#film') { const box = $('.film'); if (box) startFilm(box); }

// ---------------------------------------------------------------- Pause motion (WCAG 2.2.2): tokens, drift, the arc
let paused = store.get('awa.paused') === '1';
const pauseBtn = $('#pause');
const scenes = [];
function setPaused(p) {
  paused = p; document.body.classList.toggle('paused', p);
  if (pauseBtn) { pauseBtn.setAttribute('aria-pressed', String(p)); pauseBtn.querySelector('span').textContent = p ? S.play : S.pause; pauseBtn.querySelector('svg').innerHTML = p ? '<path d="M8 5l11 7-11 7z" fill="currentColor"/>' : '<path d="M8 5v14M16 5v14"/>'; }
  scenes.forEach((s) => s.pause(p));
}
pauseBtn?.addEventListener('click', () => { setPaused(!paused); store.set('awa.paused', paused ? '1' : '0'); });
if (paused) setPaused(true);

// ---------------------------------------------------------------- the stages of Home and How it works
const ctx = { S, $, $$, reduced, mark, get paused() { return paused; }, onScene: (s) => { scenes.push(s); s.pause(paused); } };
if (page === 'home') home(ctx);
if (page === 'how') how(ctx);
mark('site:ready');
