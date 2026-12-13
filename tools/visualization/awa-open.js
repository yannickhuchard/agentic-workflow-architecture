// The page that opens a folder of AWA documents: the index.html an assistant puts beside the .journey.json and .awa.json
// files it hands over, so that a double click shows them. The page holds the documents; this script draws them:
// each journey as its map (awa-map.js, the journey map designed in Claude Design), its workflows as cards, the files
// beside it, and a print layout that saves as PDF.
//
// The page an assistant writes (references/handover.md in the skill says how):
//
//   <script type="application/json" id="awa-data">{ "title"?, "lang"?, "journeys": [...], "workflows": [...], "files"?: [...] }</script>
//   <script src="https://agentic-workflow-architecture.web.app/open/v1/awa-open.js"></script>
//
//   journeys   journey definitions, or { "definition", "instances" } from a portfolio export (the records place the work)
//   workflows  workflow definitions
//   files      the names of the files beside the page, which it links to
//
// The script asks only for its typefaces, beside it. The words come from the views' catalogues (window.AWA_OPEN_WORDS, written by the build:
// awa-open-bundle.mjs), in English, French, German and Luxembourgish. An element #awa-offline, shown when the script
// cannot load, is removed.
(function () {
'use strict';
const list = x => (Array.isArray(x) ? x : []), str = x => (typeof x === 'string' ? x : x === undefined || x === null ? '' : String(x));
const esc = s => str(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const LANGS = ['en', 'fr', 'de', 'lb'];
// Where this script was loaded from: its typefaces are beside it (awa-fonts.css). Read while the script runs
const BASE = str(document.currentScript && document.currentScript.src).replace(/[^/]*$/, '');

/** The documents the page holds, as given; a journey is { definition, instances } */
function read(data) {
    const journeys = list(data && data.journeys).filter(j => j && typeof j === 'object').map(j => (j.definition ? { definition: j.definition, instances: list(j.instances) } : { definition: j, instances: [] }))
        .filter(j => list(j.definition.stages).length);
    const workflows = list(data && data.workflows).filter(w => w && typeof w === 'object' && (w.id || w.name));
    const files = list(data && data.files).map(str).filter(f => f && !/^[a-z][a-z0-9+.-]*:/i.test(f) && !f.startsWith('/') && !f.includes('..'));
    return { title: str(data && data.title), lang: str(data && data.lang), journeys, workflows, files };
}

function words_for(lang) {
    const all = window.AWA_OPEN_WORDS || {}, en = all.en || {}, own = all[lang] || {};
    return key => own[key] || en[key] || key;
}
function lang_of(given) {
    for (const l of [given, document.documentElement.lang, ...(navigator.languages || [navigator.language])]) {
        const short = str(l).toLowerCase().slice(0, 2);
        if (LANGS.includes(short)) return short;
    }
    return 'en';
}

const LOGO = '<svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true"><rect width="64" height="64" rx="15" fill="#36D399"/><g fill="none" stroke="#0A2A20" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 30l7-11.5 7 11.5"/><path d="M22 39.5l5 8.5 5-7.5 5 7.5 5-8.5"/><path d="M40.5 30l7-11.5 7 11.5"/></g></svg>';
// The lane of the map each kind of actor is drawn in; a card's dot takes that lane's colour (awa-map.js, LANES)
const LANE_OF = { ai_agent: 'ai_agents', human: 'people', application: 'systems', robot: 'systems' };
const KNOWN = Object.keys(LANE_OF);

const CSS = `:root{color-scheme:light dark;--o-ground:var(--bg,light-dark(#f5f6f8,#0b0f19));--o-ink:var(--text,light-dark(#0f172a,#f8fafc));--o-soft:var(--soft,light-dark(#475569,#cbd5e1));
--o-line:color-mix(in srgb,var(--o-ink) 14%,transparent);--o-card:light-dark(#ffffff,#121a2b);--o-mass:var(--accent-fill,light-dark(#4338ca,#4f46e5));
--o-display:var(--font-display,'Space Grotesk',Inter,system-ui,sans-serif);--o-body:var(--font-body,Inter,system-ui,-apple-system,'Segoe UI',sans-serif)}
body{margin:0;background:var(--o-ground);color:var(--o-ink);font-family:var(--o-body);-webkit-font-smoothing:antialiased}
#awa-open *,#awa-open ::before,#awa-open ::after{box-sizing:border-box}
.ao-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:20px;padding:12px 28px;background:color-mix(in srgb,var(--o-ground) 86%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--o-line)}
.ao-mark{display:flex;align-items:center;gap:10px;color:inherit;text-decoration:none;font:700 15px/1 var(--o-display);letter-spacing:.04em}
.ao-mark svg{display:block;border-radius:8px}
.ao-title{min-width:0;flex:1;font:600 15px/1.3 var(--o-display);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--o-soft)}
.ao-nav{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none}
.ao-nav a{flex:none;padding:8px 12px;border-radius:999px;color:var(--o-soft);text-decoration:none;font:500 13px/1 var(--o-body);white-space:nowrap}
.ao-nav a:hover,.ao-nav a.on{background:color-mix(in srgb,var(--o-ink) 9%,transparent);color:var(--o-ink)}
.ao-act{display:flex;gap:8px}.ao-short{display:none}@media (max-width:760px){.ao-short{display:inline}}
.ao-act button{font:600 13px/1 var(--o-body);color:var(--o-ink);background:transparent;border:1px solid color-mix(in srgb,var(--o-ink) 26%,transparent);border-radius:8px;padding:0 13px;min-height:34px;cursor:pointer;white-space:nowrap}
.ao-act button.ao-primary{background:var(--o-mass);border-color:var(--o-mass);color:var(--on-accent,#fff)}
.ao-act button:hover{filter:brightness(1.08)}.ao-act button:focus-visible,.ao-nav a:focus-visible{outline:2px solid var(--o-mass);outline-offset:2px}
.ao-journey{scroll-margin-top:60px;border-bottom:1px solid var(--o-line)}
.ao-journey .awa-map{background:transparent}
.ao-wf{padding:72px 72px 80px;scroll-margin-top:60px}
.ao-wf>h2{margin:0 0 8px;font:600 44px/1.05 var(--o-display);letter-spacing:-.03em}
.ao-wf>p{margin:0 0 36px;max-width:720px;font-size:17px;line-height:1.5;color:var(--o-soft)}
.ao-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:20px}
.ao-card{display:flex;flex-direction:column;background:var(--o-card);border:1px solid var(--o-line);border-radius:16px;padding:24px 24px 18px;box-shadow:0 1px 2px rgb(15 23 42/.04),0 8px 24px -12px rgb(15 23 42/.12)}
.ao-card h3{margin:0;font:600 22px/1.15 var(--o-display);letter-spacing:-.01em;text-wrap:balance}
.ao-card>p{margin:10px 0 0;font-size:14.5px;line-height:1.5;color:var(--o-soft);text-wrap:pretty}
.ao-facts{display:flex;flex-wrap:wrap;gap:6px;margin:16px 0 4px;padding:0;list-style:none}
.ao-facts li{font:600 12px/1 var(--o-body);padding:6px 9px;border-radius:999px;background:color-mix(in srgb,var(--o-ink) 7%,transparent);color:var(--o-soft)}
.ao-steps{margin:14px 0 0;padding:0;list-style:none;counter-reset:s;border-top:1px solid var(--o-line)}
.ao-steps li{counter-increment:s;display:grid;grid-template-columns:26px 1fr auto;align-items:baseline;gap:10px;padding:10px 0;border-bottom:1px solid var(--o-line);font-size:14.5px;line-height:1.35}
.ao-steps li:last-child{border-bottom:0}
.ao-steps li::before{content:counter(s);font:600 12px/1 var(--o-display);color:var(--o-soft)}
.ao-who{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--o-soft);white-space:nowrap}
.ao-who::before{content:'';width:9px;height:9px;border-radius:50%;background:var(--c)}
.ao-more{margin-top:auto;padding-top:10px}
.ao-more summary{cursor:pointer;font:600 13px/1 var(--o-body);color:var(--o-soft);padding:6px 0;list-style:none}.ao-more summary::-webkit-details-marker{display:none}
.ao-more summary::after{content:' +'}.ao-more[open] summary::after{content:' −'}
.ao-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;padding:28px 72px 40px;border-top:1px solid var(--o-line);font-size:13px;line-height:1.5;color:var(--o-soft)}
.ao-foot a{color:inherit}
.ao-files{border:1px solid var(--o-line);border-radius:16px;padding:0;background:var(--o-card);color:var(--o-ink);width:min(520px,92vw);box-shadow:0 30px 80px -20px rgb(0 0 0/.45)}
.ao-files::backdrop{background:rgb(11 15 25/.45);backdrop-filter:blur(3px)}
.ao-files h2{margin:0;padding:22px 24px 6px;font:600 22px/1.2 var(--o-display)}
.ao-files ul{margin:0;padding:8px 12px 12px;list-style:none}
.ao-files a{display:flex;justify-content:space-between;gap:12px;padding:11px 12px;border-radius:10px;color:inherit;text-decoration:none;font-size:14.5px}
.ao-files a:hover{background:color-mix(in srgb,var(--o-ink) 7%,transparent)}
.ao-files a span{color:var(--o-soft);font-size:12px;text-transform:uppercase;letter-spacing:.06em}
.ao-files form{display:flex;justify-content:flex-end;padding:0 18px 18px}
.ao-none{padding:72px;font-size:17px;color:var(--o-soft)}
@media (max-width:760px){.ao-top{padding:10px 16px;gap:12px}.ao-title,.ao-nav,.ao-long{display:none}.ao-mark{margin-right:auto}.ao-wf{padding:48px 20px}.ao-foot{padding:24px 20px}.ao-wf>h2{font-size:34px}}
@page{size:A4 landscape;margin:10mm}
@media print{:root{color-scheme:light}body{background:#fff}.ao-top{position:static;backdrop-filter:none;background:none}.ao-act,.ao-nav,.am-bar{display:none!important}
.ao-journey{break-after:page;border:0}.am-lanes>*,.am-more{break-inside:avoid}.ao-wf{padding:0 0 24px;break-before:page}.ao-card{break-inside:avoid;box-shadow:none}.ao-more>*{display:block}.ao-more summary{display:none}.ao-foot{padding:16px 0}}`;

/** A workflow as a card: what it is for, who does its activities, in the order they are reached */
function card(w, W, map, colour) {
    const roles = new Map(list(w.roles).map(r => [r.id, r]));
    const steps = (map && map.in_order ? map.in_order(w) : list(w.activities)).map(a => {
        const role = roles.get(a.role_id), given = a.actor_type || (role && role.actor_type), type = KNOWN.includes(given) ? given : 'human';
        return `<li><span>${esc(a.name)}</span><span class="ao-who" style="--c:${colour(type)}">${esc(role && role.name ? role.name : W(`open.actor.${type}`))}</span></li>`;
    });
    const decisions = list(w.decision_nodes || w.decisions).length, kinds = [...new Set(list(w.activities).map(a => a.actor_type || (roles.get(a.role_id) || {}).actor_type).filter(t => KNOWN.includes(t)))];
    const count = (n, one, many) => `${n} ${W(n === 1 ? one : many)}`;
    const facts = [count(steps.length, 'open.activity', 'open.activities'), ...(decisions ? [count(decisions, 'open.decision', 'open.decisions')] : []), ...kinds.map(t => W(`open.actor.${t}`))];
    const shown = 6;
    return `<article class="ao-card"><h3>${esc(w.name || w.id)}</h3>${w.description ? `<p>${esc(w.description)}</p>` : ''}
<ul class="ao-facts">${facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
${steps.length ? `<ol class="ao-steps">${steps.slice(0, shown).join('')}</ol>${steps.length > shown ? `<details class="ao-more"><summary>${esc(W('open.more'))}</summary><ol class="ao-steps" start="${shown + 1}" style="counter-reset:s ${shown}">${steps.slice(shown).join('')}</ol></details>` : ''}` : ''}</article>`;
}

/** Draws the page in the body, from the documents it holds */
function open(data) {
    const doc = read(data), lang = lang_of(doc.lang), W = words_for(lang), MAP = window.AWA_MAP;
    if (!document.documentElement.lang) document.documentElement.lang = lang;
    const map_words = Object.fromEntries(Object.keys((MAP && MAP.WORDS) || {}).map(k => [k, W('map.' + k)]));
    const title = doc.title || (doc.journeys[0] && doc.journeys[0].definition.name) || (doc.workflows[0] && doc.workflows[0].name) || 'AWA';
    if (!document.title) document.title = title;
    if (BASE && !document.getElementById('awa-open-fonts')) {
        const fonts = document.createElement('link'); fonts.id = 'awa-open-fonts'; fonts.rel = 'stylesheet'; fonts.href = BASE + 'awa-fonts.css'; document.head.append(fonts);
    }
    const style = document.createElement('style'); style.id = 'awa-open-css'; style.textContent = CSS; document.head.append(style);
    for (const old of document.querySelectorAll('#awa-offline, noscript')) old.remove();

    const root = document.createElement('div'); root.id = 'awa-open';
    const nav = [...doc.journeys.map((j, i) => [`awa-journey-${i + 1}`, j.definition.name || j.definition.id]), ...(doc.workflows.length ? [['awa-workflows', W('open.workflows')]] : [])];
    root.innerHTML = `<header class="ao-top"><a class="ao-mark" href="https://agentic-workflow-architecture.web.app/" target="_blank" rel="noopener">${LOGO}<span>AWA</span></a>
<div class="ao-title">${esc(title)}</div>
${nav.length > 1 ? `<nav class="ao-nav" aria-label="${esc(W('open.contents'))}">${nav.map(([id, name]) => `<a href="#${id}">${esc(name)}</a>`).join('')}</nav>` : ''}
<div class="ao-act">${doc.files.length ? `<button type="button" class="ao-show-files">${esc(W('open.files'))}</button>` : ''}<button type="button" class="ao-primary ao-print" aria-label="${esc(W('open.print'))}"><span class="ao-long">${esc(W('open.print'))}</span><span class="ao-short">PDF</span></button></div></header>
<main>${doc.journeys.map((j, i) => `<section class="ao-journey" id="awa-journey-${i + 1}" aria-label="${esc(j.definition.name || '')}"><div class="ao-map"></div></section>`).join('')}
${doc.workflows.length ? `<section class="ao-wf" id="awa-workflows"><h2>${esc(W('open.workflows'))}</h2><p>${esc(W('open.workflows_say'))}</p><div class="ao-grid"></div></section>` : ''}
${!doc.journeys.length && !doc.workflows.length ? `<p class="ao-none">${esc(W('open.nothing'))}</p>` : ''}</main>
<footer class="ao-foot"><span>${esc(W('open.designed'))}</span><a href="https://agentic-workflow-architecture.web.app/" target="_blank" rel="noopener">agentic-workflow-architecture.web.app</a></footer>
${doc.files.length ? `<dialog class="ao-files"><h2>${esc(W('open.files'))}</h2><ul>${doc.files.map(f => `<li><a href="${esc(encodeURI(f))}" target="_blank" rel="noopener">${esc(f)}<span>${esc((f.match(/\.([a-z0-9]+)$/i) || [, ''])[1])}</span></a></li>`).join('')}</ul><form method="dialog"><div class="ao-act"><button type="submit">${esc(W('open.close'))}</button></div></form></dialog>` : ''}`;
    document.body.append(root);

    // Each journey as its map. Printing draws the maps at the width of the paper, then back at the width of the window
    const els = root.querySelectorAll('.ao-map');
    const maps = doc.journeys.map((j, i) => ({ el: els[i], map: MAP ? MAP.from_journey(j.definition, doc.workflows, j.instances, map_words) : null }));
    // A card's dots take the colours of the lanes of the first map; without a journey, the order the map would give them
    const first = maps.find(m => m.map), names = first ? first.map.lanes.map(l => l.name) : [];
    const colour = type => {
        const lanes = (MAP && MAP.LANES) || [], at = names.indexOf(map_words[LANE_OF[type]]);
        return lanes[at >= 0 ? at : { ai_agents: 1, people: 2, systems: 3 }[LANE_OF[type]]] || 'currentColor';
    };
    const grid = root.querySelector('.ao-grid');
    if (grid) grid.innerHTML = doc.workflows.map(w => card(w, W, MAP, colour)).join('');
    const mount = () => { for (const m of maps) if (m.map) MAP.mount(m.el, m.map, map_words); };
    mount();
    addEventListener('beforeprint', () => { for (const m of maps) m.el.style.width = '1050px'; mount(); });
    addEventListener('afterprint', () => { for (const m of maps) m.el.style.width = ''; mount(); });
    root.querySelector('.ao-print').onclick = () => print();
    const files = root.querySelector('.ao-files'), show = root.querySelector('.ao-show-files');
    if (files && show) show.onclick = () => files.showModal();

    // The section in view is marked in the bar
    const links = [...root.querySelectorAll('.ao-nav a')];
    if (links.length && 'IntersectionObserver' in window) {
        const seen = new IntersectionObserver(entries => {
            for (const e of entries) if (e.isIntersecting) for (const a of links) a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id);
        }, { rootMargin: '-45% 0px -50% 0px' });
        for (const s of root.querySelectorAll('main > section')) seen.observe(s);
    }
    return { lang, journeys: doc.journeys.length, workflows: doc.workflows.length, files: doc.files.length };
}

function start() {
    const holder = document.getElementById('awa-data');
    let data = {};
    try { data = holder ? JSON.parse(holder.textContent) : {}; } catch (error) { data = { error: error.message }; }
    window.AWA_open_result = open(data);
}
window.AWA_open = open;
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
