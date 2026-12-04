// AWA film player: plays a storyboard (awa-film.js) in the journey view
//
// The journey view itself is the stage: the player draws a frame around it (chapters, a caption, whom the film
// follows, the record as it was written) and moves the view from place to place, as a reader would. Nothing is
// loaded: the film works in a file, in a page and in an MCP Apps widget.
//
//   window.AWA_FILM_PLAYER.open(film, { play: true });   // then close(), play(), pause(), seek(ms), state()
//
// Wide enough, it is the 1920 x 1080 frame of the AWA Studio (tools/video); in a narrow window, such as a chat,
// the stage takes the width and the caption keeps a size that reads.
(function () {
'use strict';
const WIDE = { w: 1920, h: 1136, stage: [24, 80, 1440, 900] }, NARROW_BELOW = 1100;
const ACTORS = ['customer', 'partner', 'system', 'agent', 'person', 'guardrail', 'refused', 'journey'];
/** The player's words, in the film's language (awa-i18n.js); English when the page has no catalogue */
const tl = (key, params) => { const I = window.AWA_I18N; return I ? I.t(I.choose(film && film.lang), key, params) : key; };
const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tok = v => String(v ?? '').replace(/[^A-Za-z0-9_-]/g, '');
const mmss = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const ic = path => `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
const PLAY = ic('<path d="M7 4l13 8-13 8z" fill="currentColor"/>'), PAUSE = ic('<path d="M8 5v14M16 5v14"/>'), AGAIN = ic('<path d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5"/>'), FULL = ic('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), SHUT = ic('<path d="M6 6l12 12M18 6L6 18"/>');

const CSS = `
#film { position: fixed; inset: 0; z-index: 50; pointer-events: none; color: var(--text); font-family: var(--font-body); }
#film * { box-sizing: border-box; }
#film-in { position: absolute; left: 0; top: 0; }
#film button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; pointer-events: auto; }
#film svg { width: 1.25em; height: 1.25em; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; display: block; }
#film .fh { font-family: var(--font-display); }
#film .fm { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
#film [hidden] { display: none !important; }
#fit[inert] #b-film { visibility: hidden; }
#film-head { display: flex; align-items: center; background: var(--panel); border-bottom: 1px solid var(--line); overflow: hidden; }
#film-title { color: var(--soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#film-chapters { display: flex; gap: 4px; }
#film-chapters button { color: var(--mute); white-space: nowrap; border: 1px solid transparent; border-radius: var(--radius); transition: color .4s, background-color .4s; }
#film-chapters button.past { color: var(--soft); }
#film-chapters button.on { color: var(--text); font-weight: 600; background: color-mix(in srgb, var(--accent) 18%, transparent); border-color: color-mix(in srgb, var(--accent) 45%, transparent); }
#film-shield { position: absolute; pointer-events: auto !important; cursor: pointer; }
#film-tiles { position: absolute; background: var(--bg); display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-content: center; }
#film-tiles div { background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius-lg); display: flex; flex-direction: column; min-width: 0; animation: film-up .6s ease both; animation-delay: calc(var(--n) * .18s); }
#film-tiles b { font-family: var(--font-display); font-weight: 600; white-space: nowrap; }
#film-tiles span { color: var(--mute); } #film-tiles i { font-style: normal; color: var(--soft); }
#film-cap { display: flex; align-items: center; }
#film-step { color: var(--accent-text); white-space: nowrap; }
#film-say { font-weight: 600; line-height: 1.3; display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden; }
#film-cap.in > * { animation: film-up .45s ease both; }
@keyframes film-up { from { opacity: 0; transform: translateY(10px); } }
#film-rail { background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius-lg); display: flex; flex-direction: column; overflow: hidden; }
#film-rail .lab { font-size: 12px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: var(--mute); }
#film-now { padding: 14px 16px 12px; border-bottom: 1px solid var(--line); display: flex; flex-direction: column; gap: 8px; min-height: 148px; }
#film-who { font-size: 22px; font-weight: 600; } #film-what { font-size: 13px; color: var(--soft); }
#film-chips { display: flex; flex-wrap: wrap; gap: 6px; }
#film-chips span { font-size: 12px; padding: 3px 9px; border-radius: 999px; border: 1px solid currentColor; }
.ft-acc { color: var(--accent-text); } .ft-ok { color: var(--ok-ink); } .ft-wait { color: var(--wait-ink); } .ft-soft { color: var(--soft); }
#film-record { flex: 1 1 auto; min-height: 0; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; gap: 2px; padding: 0 8px 12px; -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 56px); mask-image: linear-gradient(to bottom, transparent 0, #000 56px); }
#film-record div { flex: none; padding: 9px 10px; border-radius: 8px; border: 1px solid transparent; display: grid; grid-template-columns: 1fr auto; gap: 4px 10px; }
#film-record div.new { animation: film-up .4s ease both; animation-delay: calc(var(--n) * .35s); }
#film-record div:last-child { background: color-mix(in srgb, var(--accent) 12%, transparent); border-color: color-mix(in srgb, var(--accent) 45%, transparent); }
#film-record b { font-size: 10px; letter-spacing: .08em; text-transform: uppercase; } #film-record i { font-style: normal; font-size: 11px; color: var(--mute); }
#film-record span { grid-column: 1 / -1; font-size: 13px; line-height: 1.4; color: var(--soft); }
.fa-customer, .fa-partner { color: var(--soft); } .fa-system { color: var(--sky-ink); } .fa-agent { color: var(--run-ink); } .fa-person { color: var(--wait-ink); } .fa-guardrail, .fa-refused { color: var(--bad-ink); } .fa-journey { color: var(--ok-ink); }
#film-counts { padding: 12px 16px 16px; border-top: 1px solid var(--line); }
#film-counts > div { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 8px; }
#film-counts p { margin: 0; padding: 10px 12px; border-radius: 8px; background: var(--bg); border: 1px solid var(--line); display: flex; flex-direction: column; gap: 2px; }
#film-counts span { font-size: 11px; color: var(--mute); } #film-counts b { font-size: 22px; font-weight: 600; white-space: nowrap; }
#film-card { position: absolute; z-index: 2; pointer-events: auto; display: flex; flex-direction: column; justify-content: center; background: radial-gradient(60% 55% at 50% 40%, color-mix(in srgb, var(--accent) 14%, var(--bg)) 0%, var(--bg) 100%); transition: opacity .7s ease, visibility 0s linear 0s; overflow: hidden; }
#film-card.off { opacity: 0; visibility: hidden; pointer-events: none; transition: opacity .7s ease, visibility 0s linear .7s; }
#film-tag { font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: var(--wait-ink); }
#film-card h1 { margin: 0; line-height: 1.1; font-weight: 700; } #film-card p { margin: 0; line-height: 1.45; color: var(--soft); }
#film-points { display: flex; flex-wrap: wrap; } #film-points span { border-radius: 10px; background: var(--panel); border: 1px solid var(--line); color: var(--soft); }
#film #film-start { align-self: flex-start; display: inline-flex; align-items: center; gap: .6em; background: var(--accent-fill); color: var(--on-accent); font-weight: 600; border-radius: 999px; }
#film-bar { display: flex; align-items: center; background: var(--panel); border-top: 1px solid var(--line); pointer-events: auto; z-index: 3; }
#film-bar button { display: inline-flex; align-items: center; justify-content: center; border-radius: var(--radius); flex: none; }
#film-bar button:hover { background: var(--hover); }
#film #film-play { background: var(--accent-fill); color: var(--on-accent); }
#film-seek { flex: 1 1 0; min-width: 40px; accent-color: var(--accent); }
#film-time { color: var(--soft); white-space: nowrap; }
#film #film-open { border: 1px solid var(--line-strong); white-space: nowrap; }
/* The studio's frame, scaled to the window */
#film.wide #film-in { width: 1920px; height: 1136px; transform-origin: 0 0; }
.wide #film-head { position: absolute; left: 0; top: 0; width: 1920px; height: 64px; padding: 0 24px; gap: 18px; }
.wide #film-brand { font-size: 22px; font-weight: 700; } .wide #film-title { font-size: 14px; flex: 0 1 auto; max-width: 360px; }
.wide #film-chapters { flex: 1 0 auto; justify-content: center; } .wide #film-chapters button { height: 30px; padding: 0 11px; font-size: 13px; }
.wide #film-shield, .wide #film-tiles { left: 24px; top: 80px; width: 1440px; height: 900px; border-radius: 12px; border: 1px solid var(--line); }
.wide #film-tiles { gap: 24px; padding: 0 90px; } .wide #film-tiles div { padding: 30px 32px; gap: 10px; font-size: 18px; } .wide #film-tiles b { font-size: 56px; line-height: 1.1; }
.wide #film-cap { position: absolute; left: 24px; top: 992px; width: 1440px; height: 72px; gap: 20px; } .wide #film-step { font-size: 16px; } .wide #film-say { font-size: 24px; -webkit-line-clamp: 2; }
.wide #film-rail { position: absolute; left: 1488px; top: 80px; width: 408px; height: 984px; }
.wide #film-card { left: 0; top: 0; width: 1920px; height: 1080px; padding: 0 240px; gap: 22px; } .wide #film-tag { font-size: 15px; } .wide #film-card h1 { font-size: 64px; max-width: 1400px; } .wide #film-card p { font-size: 26px; max-width: 1300px; }
.wide #film-points { gap: 12px; } .wide #film-points span { font-size: 17px; padding: 10px 16px; } .wide #film-start { font-size: 20px; padding: 14px 26px !important; margin-top: 14px; }
.wide #film-bar { position: absolute; left: 0; top: 1080px; width: 1920px; height: 56px; padding: 0 24px; gap: 14px; font-size: 16px; } .wide #film-bar button { height: 38px; min-width: 38px; padding: 0 12px; }
/* A narrow window: the stage takes the width, the words keep their size */
#film.narrow #film-in { inset: 0; width: 100%; height: 100%; }
.narrow #film-head { position: absolute; left: 0; right: 0; top: 0; height: 36px; padding: 0 12px; gap: 10px; font-size: 13px; } .narrow #film-brand { font-weight: 700; } .narrow #film-title { flex: 1 1 0; }
.narrow #film-chapters button { display: none; font-size: 12px; padding: 2px 9px; } .narrow #film-chapters button.on { display: block; }
.narrow #film-rail { display: none; }
.narrow #film-tiles { gap: 8px; padding: 0 4%; } .narrow #film-tiles div { padding: 10px 12px; gap: 2px; font-size: 11px; } .narrow #film-tiles b { font-size: clamp(15px, 3.6vw, 30px); }
.narrow #film-cap { position: absolute; left: 0; right: 0; bottom: 48px; height: 76px; padding: 0 14px; } .narrow #film-step { display: none; } .narrow #film-say { font-size: 15px; -webkit-line-clamp: 3; }
.narrow #film-card { left: 0; right: 0; top: 0; bottom: 48px; padding: 0 7%; gap: 12px; } .narrow #film-tag { font-size: 11px; } .narrow #film-card h1 { font-size: clamp(20px, 4.6vw, 40px); } .narrow #film-card p { font-size: clamp(13px, 2.1vw, 18px); }
.narrow #film-points { gap: 6px; } .narrow #film-points span { font-size: 12px; padding: 5px 10px; } .narrow #film-start { font-size: 14px; padding: 9px 18px !important; }
.narrow #film-bar { position: absolute; left: 0; right: 0; bottom: 0; height: 48px; padding: 0 10px; gap: 6px; font-size: 13px; } .narrow #film-bar button { height: 34px; min-width: 34px; padding: 0 8px; }
@media (max-width: 480px) { #film-open { display: none !important; } #film-points { display: none !important; } }
`;

let film = null, root = null, at = 0, playing = false, shown = -1, swept = -1, last = 0, raf = 0, opener = null, stage = null;
const $ = id => document.getElementById(id);
const view = () => $('fit');

function layout() {
    if (!film) return;
    const W = innerWidth, H = innerHeight, wide = W >= NARROW_BELOW;
    root.className = wide ? 'wide' : 'narrow';
    const place = (el, [x, y, w, h]) => Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
    if (wide) {
        const k = Math.min(W / WIDE.w, H / WIDE.h), x = (W - WIDE.w * k) / 2, y = (H - WIDE.h * k) / 2, [sx, sy, sw, sh] = WIDE.stage;
        $('film-in').style.transform = `translate(${x}px, ${y}px) scale(${k})`;
        for (const id of ['film-shield', 'film-tiles']) $(id).removeAttribute('style');
        stage = { x: x + sx * k, y: y + sy * k, w: sw * k, h: sh * k };
    } else {
        $('film-in').style.transform = '';
        const room = Math.max(80, H - 36 - 76 - 48), w = Math.min(W, room * 1.6), h = w / 1.6;
        stage = { x: (W - w) / 2, y: 36 + (room - h) / 2, w, h };
        for (const id of ['film-shield', 'film-tiles']) place($(id), [stage.x, stage.y, stage.w, stage.h]);
    }
    window.AWA_set_frame(() => stage);
}

const scene_at = ms => { let k = 0; film.scenes.forEach((s, n) => { if (s.at <= ms) k = n; }); return k; };

/** Puts scene k on screen. Everything is drawn from the storyboard, so that any moment can be jumped to */
function show(k) {
    const s = film.scenes[k], forward = k === shown + 1;
    shown = k; swept = -1;
    const card = $('film-card');
    card.classList.toggle('off', !s.card);
    if (s.card) {
        $('film-tag').textContent = s.card.tag || ''; $('film-h').textContent = s.card.title || ''; $('film-text').textContent = s.card.text || '';
        $('film-points').innerHTML = (s.card.points || []).map(p => `<span>${esc(p)}</span>`).join('');
    }
    $('film-tiles').hidden = !s.tiles;
    if (s.tiles) $('film-tiles').innerHTML = s.tiles.map(([l, v, w], n) => `<div style="--n:${n}"><span>${esc(l)}</span><b>${esc(v)}</b><i>${esc(w)}</i></div>`).join('');
    if (s.from) window.AWA_go(s.from);
    // Under a card, the view already goes to the place the next scene shows
    const place = s.place || (s.card && film.scenes[k + 1] && film.scenes[k + 1].place);
    if (place) window.AWA_go((s.place ? s : film.scenes[k + 1]).sweep ? `${place}/0` : place);
    const cap = $('film-cap');
    $('film-step').textContent = s.say ? String(film.scenes.slice(0, k + 1).filter(x => x.say).length) : ''; $('film-say').textContent = s.say || '';
    if (s.say) { cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in'); }
    document.querySelectorAll('#film-chapters button').forEach((b, n) => { b.className = n === s.chapter ? 'on' : n < s.chapter ? 'past' : ''; if (n === s.chapter) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    const now = [...film.scenes.slice(0, k + 1)].reverse().find(x => x.now), counts = [...film.scenes.slice(0, k + 1)].reverse().find(x => x.counts);
    $('film-who').textContent = now ? now.now.who : film.customer; $('film-what').textContent = now ? now.now.what : film.journey;
    $('film-chips').innerHTML = now ? now.now.chips.map(([t, tone]) => `<span class="ft-${tok(tone)}">${esc(t)}</span>`).join('') : '';
    $('film-counts').hidden = !counts;
    if (counts) $('film-counts').lastElementChild.innerHTML = counts.counts.map(([l, v]) => `<p><span>${esc(l)}</span><b class="fh">${esc(v)}</b></p>`).join('');
    const line = (l, n) => `<div${n >= 0 ? ` class="new" style="--n:${n}"` : ''}><b class="fa-${tok(l.actor)}">${esc(ACTORS.includes(l.actor) ? tl(`player.actor.${l.actor}`) : l.actor)}</b><i>${esc(l.when)}</i><span>${esc(l.text)}</span></div>`;
    const before = film.scenes.slice(0, k).flatMap(x => x.lines), fresh = s.lines;
    $('film-record').innerHTML = [...before.slice(-14).map(l => line(l, -1)), ...fresh.map((l, n) => line(l, forward ? n : -1))].join('');
}

function sweep() {
    const s = film.scenes[shown];
    if (!s.sweep) return;
    const pos = Math.min(s.sweep - 1, Math.floor((at - s.at) / (s.ms * .92) * s.sweep));
    if (pos !== swept) { swept = pos; window.AWA_go(`${s.place}/${pos}`); }
}
function controls() {
    const ended = at >= film.duration_ms, b = $('film-play');
    const state = playing ? 'pause' : ended ? 'again' : 'play';
    if (b.dataset.state !== state) { b.dataset.state = state; b.innerHTML = { pause: PAUSE, again: AGAIN, play: PLAY }[state]; b.setAttribute('aria-label', tl(`player.${state}`)); }
    $('film-start').hidden = playing || at > 0;
    $('film-seek').value = Math.round(at); $('film-seek').setAttribute('aria-valuetext', `${mmss(at)} of ${mmss(film.duration_ms)}`);
    $('film-time').textContent = `${mmss(at)} / ${mmss(film.duration_ms)}`;
}
function draw() { const k = scene_at(Math.min(at, film.duration_ms - 1)); if (k !== shown) show(k); sweep(); controls(); }
function tick(t) {
    if (!playing || !film) return;
    // A window that was hidden does not skip what it did not show
    at = Math.min(film.duration_ms, at + Math.min(250, Math.max(0, t - last))); last = t;
    if (at >= film.duration_ms) playing = false;
    draw();
    if (playing) raf = requestAnimationFrame(tick);
}
function play() { if (!film || playing) return; if (at >= film.duration_ms) at = 0; playing = true; last = performance.now(); draw(); raf = requestAnimationFrame(tick); }
function pause() { playing = false; cancelAnimationFrame(raf); if (film) controls(); }
function seek(ms) { if (!film) return; at = Math.max(0, Math.min(film.duration_ms, Number(ms) || 0)); last = performance.now(); draw(); }
const toggle = () => (playing ? pause() : play());

function keys(e) {
    if (!film || e.ctrlKey || e.metaKey || e.altKey) return;
    const on_button = e.target.tagName === 'BUTTON';
    if (e.key === 'Escape') close();
    else if (e.key === ' ' && !on_button) toggle();
    else if (e.key === 'ArrowRight') seek(film.scenes[Math.min(shown + 1, film.scenes.length - 1)].at);
    else if (e.key === 'ArrowLeft') seek(film.scenes[Math.max(0, at - film.scenes[shown].at > 1500 ? shown : shown - 1)].at);
    else { if (e.key !== 'Tab' && e.key !== 'Enter' && e.key !== ' ') e.stopPropagation(); return; }
    e.preventDefault(); e.stopPropagation();
}

/** Opens a film over the journey view. play: starts at once; otherwise it waits on its title card */
function open(storyboard, { play: start = false } = {}) {
    if (!storyboard || !Array.isArray(storyboard.scenes) || !storyboard.scenes.length) throw new Error('This is not a film.');
    const I = window.AWA_I18N;
    if (I && storyboard.lang && I.choose(storyboard.lang) !== I.choose(document.documentElement.lang)) console.warn(`The film is in ${storyboard.lang}, the page in ${document.documentElement.lang}`);
    if (film) close();
    film = storyboard; at = 0; shown = -1; opener = document.activeElement;
    if (!$('film-css')) { const css = document.createElement('style'); css.id = 'film-css'; css.textContent = CSS; document.head.append(css); }
    root = document.createElement('div'); root.id = 'film'; root.setAttribute('role', 'region'); root.setAttribute('aria-label', tl('player.label', { title: film.title })); root.lang = film.lang || 'en';
    root.innerHTML = `<div id="film-in"><div id="film-head"><span id="film-brand" class="fh"></span><span id="film-title"></span><nav id="film-chapters" aria-label="${esc(tl('html.chapters'))}">${film.chapters.map((c, n) => `<button type="button" data-n="${n}">${esc(c.name)}</button>`).join('')}</nav></div>
<div id="film-shield"></div><div id="film-tiles" hidden></div>
<div id="film-cap"><span id="film-step" class="fm"></span><span id="film-say" aria-live="polite"></span></div>
<aside id="film-rail"><div id="film-now"><span class="lab">${esc(tl('player.now'))}</span><span id="film-who" class="fh"></span><span id="film-what"></span><div id="film-chips"></div></div><div style="padding:12px 16px 4px"><span class="lab">${esc(tl('player.record'))}</span></div><div id="film-record"></div><div id="film-counts"><span class="lab">${esc(tl('print.bp.numbers'))}</span><div></div></div></aside>
<div id="film-card"><span id="film-tag"></span><h1 id="film-h" class="fh"></h1><p id="film-text"></p><div id="film-points"></div><button type="button" id="film-start">${PLAY}<span>${esc(tl('player.start'))}</span></button></div>
<div id="film-bar"><button type="button" id="film-play"></button><input id="film-seek" type="range" min="0" max="${Number(film.duration_ms) || 0}" step="100" value="0" aria-label="${esc(tl('player.seek'))}"><span id="film-time" class="fm"></span><button type="button" id="film-open" title="${esc(tl('player.open.title'))}">${esc(tl('player.open'))}</button><button type="button" id="film-full" aria-label="${esc(tl('player.full'))}" title="${esc(tl('player.full'))}">${FULL}</button><button type="button" id="film-close" aria-label="${esc(tl('player.close'))}" title="${esc(tl('player.close'))}">${SHUT}</button></div></div>`;
    document.body.append(root);
    $('film-brand').textContent = ($('brandmark') && $('brandmark').title) || 'AWA';
    $('film-title').textContent = film.title;
    view().inert = true;
    $('film-chapters').onclick = e => { const b = e.target.closest('button'); if (b) seek(film.chapters[+b.dataset.n].at); };
    $('film-shield').onclick = toggle; $('film-play').onclick = toggle; $('film-start').onclick = () => { play(); $('film-play').focus(); };
    $('film-seek').oninput = e => seek(e.target.value);
    $('film-open').onclick = close; $('film-close').onclick = close;
    const full = api.fullscreen || (document.fullscreenEnabled ? () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()) : null);
    $('film-full').hidden = !full; $('film-full').onclick = () => Promise.resolve(full()).catch(() => { });
    document.addEventListener('keydown', keys, true); addEventListener('resize', layout);
    layout(); draw(); changed();
    // A film a conversation opened leaves the reader's keyboard where it is
    if (start) $('film-play').focus({ preventScroll: true });
    if (start && !reduced()) play();
}
/** Closes the film and leaves the journey view at the moment it was showing */
function close() {
    if (!film) return;
    pause(); film = null;
    document.removeEventListener('keydown', keys, true); removeEventListener('resize', layout);
    root.remove(); root = null; view().inert = false; window.AWA_set_frame(null);
    changed();
    if (opener && opener.isConnected && opener.focus) opener.focus({ preventScroll: true });
}
/** A page around the view hears that a film opened or closed: AWA_FILM_PLAYER.changed = () => ... */
function changed() { if (typeof api.changed === 'function') api.changed(); }
const api = { open, close, play, pause, seek, fullscreen: null, changed: null, state: () => (film ? { at, playing, scene: shown, film } : null) };
window.AWA_FILM_PLAYER = api;
})();
