// The page that opens a folder of AWA documents: the index.html an assistant puts beside the .journey.json and .awa.json
// files it hands over, so that a double click shows them. The page holds the documents; this script draws them:
// each journey as its map (awa-map.js, the journey map designed in Claude Design), then the same journey stage by stage
// (how each stage starts, who does what, each decision with the condition of each branch, what the subject lives, when
// the stage is complete and where it leads), the workflows no journey tells as cards, the files beside the page, and a
// print layout that saves as PDF. The page moves as it is read, unless the reader asks for less motion.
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
const OFFSET_PATHS = !!(window.CSS && window.CSS.supports && window.CSS.supports('offset-path', "path('M0 0H1')"));

/** The documents the page holds, as given; a journey is { definition, instances } */
function read(data) {
    const journeys = list(data && data.journeys).filter(j => j && typeof j === 'object').map(j => (j.definition ? { definition: j.definition, instances: list(j.instances) } : { definition: j, instances: [] }))
        .filter(j => list(j.definition.stages).length);
    const workflows = list(data && data.workflows).filter(w => w && typeof w === 'object' && (w.id || w.name));
    const files = list(data && data.files).map(str).filter(f => f && !/^[a-z][a-z0-9+.-]*:/i.test(f) && !f.startsWith('/') && !f.includes('..'));
    return { title: str(data && data.title), lang: str(data && data.lang), journeys, workflows, files };
}

/** The words of a language. W(key) says a message; W.H(key, { name: html }) says it as HTML, its {name} replaced by HTML already escaped */
function words_for(lang) {
    const all = window.AWA_OPEN_WORDS || {}, en = all.en || {}, own = all[lang] || {};
    const W = key => own[key] || en[key] || key;
    W.H = (key, vars = {}) => esc(W(key)).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
    return W;
}
function lang_of(given) {
    for (const l of [given, document.documentElement.lang, ...(navigator.languages || [navigator.language])]) {
        const short = str(l).toLowerCase().slice(0, 2);
        if (LANGS.includes(short)) return short;
    }
    return 'en';
}

const LOGO = '<svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true"><rect width="64" height="64" rx="15" fill="#36D399"/><g fill="none" stroke="#0A2A20" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 30l7-11.5 7 11.5"/><path d="M22 39.5l5 8.5 5-7.5 5 7.5 5-8.5"/><path d="M40.5 30l7-11.5 7 11.5"/></g></svg>';
// The lane of the map each kind of actor is drawn in; a step's dot takes that lane's colour (awa-map.js, LANES)
const LANE_OF = { ai_agent: 'ai_agents', human: 'people', application: 'systems', robot: 'systems' };
const KNOWN = Object.keys(LANE_OF);
const ICON = {
    star: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path fill="currentColor" d="M8 .8l2.2 4.6 5 .6-3.7 3.4 1 5L8 12l-4.5 2.4 1-5L.8 6l5-.6z"/></svg>',
    in: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M2 8h10M8 4l4 4-4 4"/></svg>',
    out: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M14 8H4M8 4L4 8l4 4"/></svg>',
    doc: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M4 1.5h5l3 3v10H4z M9 1.5v3h3"/></svg>',
    flag: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M3 1h1.6v14H3z M4.6 2h8.4l-2 3.2 2 3.3H4.6z"/></svg>',
    next: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M3 8h10M9 4l4 4-4 4"/></svg>',
};

const STYLE = `:root{color-scheme:light dark;--o-ground:var(--bg,light-dark(#f5f6f8,#0b0f19));--o-ink:var(--text,light-dark(#0f172a,#f8fafc));--o-soft:var(--soft,light-dark(#475569,#cbd5e1));
--o-line:color-mix(in srgb,var(--o-ink) 14%,transparent);--o-card:light-dark(#ffffff,#121a2b);--o-mass:var(--accent-fill,light-dark(#4338ca,#4f46e5));--o-accent:var(--accent-text,light-dark(#4338ca,#a5b4fc));
--o-up:light-dark(#047857,#34d399);--o-down:light-dark(#b42318,#f97066);
--o-display:var(--font-display,'Space Grotesk',Inter,system-ui,sans-serif);--o-body:var(--font-body,Inter,system-ui,-apple-system,'Segoe UI',sans-serif);--o-mono:ui-monospace,'SFMono-Regular',Consolas,'Liberation Mono',monospace;--o-ease:cubic-bezier(.2,.7,.2,1)}
body{margin:0;background:var(--o-ground);color:var(--o-ink);font-family:var(--o-body);-webkit-font-smoothing:antialiased}
#awa-open *,#awa-open ::before,#awa-open ::after{box-sizing:border-box}
.ao-top{position:sticky;top:0;z-index:6;display:flex;align-items:center;gap:20px;height:58px;padding:0 28px;background:color-mix(in srgb,var(--o-ground) 86%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--o-line)}
.ao-mark{display:flex;align-items:center;gap:10px;color:inherit;text-decoration:none;font:700 15px/1 var(--o-display);letter-spacing:.04em}
.ao-mark svg{display:block;border-radius:8px}
.ao-title{min-width:0;flex:1;font:600 15px/1.3 var(--o-display);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--o-soft)}
.ao-nav{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none}
.ao-nav a{flex:none;padding:8px 12px;border-radius:999px;color:var(--o-soft);text-decoration:none;font:500 13px/1 var(--o-body);white-space:nowrap;transition:background-color .25s,color .25s}
.ao-nav a:hover,.ao-nav a.on{background:color-mix(in srgb,var(--o-ink) 9%,transparent);color:var(--o-ink)}
.ao-act{display:flex;gap:8px}.ao-short{display:none}@media (max-width:760px){.ao-short{display:inline}}
.ao-act button{font:600 13px/1 var(--o-body);color:var(--o-ink);background:transparent;border:1px solid color-mix(in srgb,var(--o-ink) 26%,transparent);border-radius:8px;padding:0 13px;min-height:34px;cursor:pointer;white-space:nowrap;transition:filter .2s,transform .2s}
.ao-act button.ao-primary{background:var(--o-mass);border-color:var(--o-mass);color:var(--on-accent,#fff)}
.ao-act button:hover{filter:brightness(1.08)}.ao-act button:active{transform:scale(.97)}.ao-act button:focus-visible,.ao-nav a:focus-visible,#awa-open a:focus-visible,.ao-journey [data-s]:focus-visible{outline:2px solid var(--o-mass);outline-offset:2px}
.ao-journey{scroll-margin-top:58px;border-bottom:1px solid var(--o-line)}
.ao-journey .awa-map{background:transparent}
.ao-journey .am-heads li{cursor:pointer;transition:opacity .3s}
.ao-journey .am-heads li h2{transition:transform .3s var(--o-ease)}
.ao-journey .am-heads li:hover h2,.ao-journey .am-heads li.ao-on h2{transform:translateX(4px);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}
.ao-journey .am-cell{transition:opacity .3s}.ao-journey .am-page.ao-hl .am-cell:not(.ao-on),.ao-journey .am-page.ao-hl .am-heads li:not(.ao-on){opacity:.32}
.ao-token{position:absolute;left:0;top:0;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:var(--on-accent,#fff);box-shadow:0 0 0 6px color-mix(in srgb,var(--on-accent,#fff) 28%,transparent),0 0 26px 6px color-mix(in srgb,var(--on-accent,#fff) 55%,transparent);offset-rotate:0deg;opacity:0;pointer-events:none}
.ao-kick{display:inline-block;font:600 12.5px/1 var(--o-body);letter-spacing:.09em;text-transform:uppercase;color:var(--o-accent)}
.ao-sec-h h2{margin:12px 0 14px;font:600 44px/1.05 var(--o-display);letter-spacing:-.03em;text-wrap:balance}
.ao-sec-h>p{margin:0;max-width:800px;font-size:17px;line-height:1.55;color:var(--o-soft);text-wrap:pretty}
.ao-legend{display:flex;flex-wrap:wrap;align-items:center;gap:10px 22px;margin:26px 0 0;padding:0;list-style:none;font-size:13.5px;color:var(--o-soft)}
.ao-legend li{display:flex;align-items:center;gap:8px}.ao-legend .ao-m{width:20px;height:20px}
.ao-stages{position:relative;padding:88px 72px 24px;scroll-margin-top:58px;border-bottom:1px solid var(--o-line)}
.ao-rail{position:sticky;top:58px;z-index:4;margin:40px -72px 0;padding:0 72px;background:color-mix(in srgb,var(--o-ground) 88%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--o-line)}
.ao-rail ol{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));margin:0;padding:0;list-style:none}
.ao-rail a{display:flex;align-items:baseline;gap:10px;padding:15px 14px 15px 0;color:var(--o-soft);text-decoration:none;font:500 14px/1.2 var(--o-body);transition:color .3s}
.ao-rail a b{font:600 19px/1 var(--o-display);transition:color .3s,transform .35s var(--o-ease)}.ao-rail a span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ao-rail a:hover,.ao-rail a.on{color:var(--o-ink)}.ao-rail a.on b{color:var(--o-accent);transform:scale(1.18)}
.ao-fill{position:absolute;left:0;right:0;bottom:-1px;height:3px;background:var(--o-mass);transform-origin:left;transform:scaleX(var(--p,0))}
.ao-stage{display:grid;grid-template-columns:minmax(230px,290px) minmax(0,1fr);gap:56px;padding:64px 0;scroll-margin-top:120px}
.ao-stage+.ao-stage{border-top:1px solid var(--o-line)}
.ao-sid{position:sticky;top:136px;align-self:start}
.ao-num{display:block;font:500 104px/.86 var(--o-display);letter-spacing:-.05em;color:var(--o-accent)}
.ao-sid h3{margin:14px 0 10px;font:600 32px/1.08 var(--o-display);letter-spacing:-.02em;text-wrap:balance}
.ao-sid>p{margin:0;color:var(--o-soft);font-size:15.5px;line-height:1.5;text-wrap:pretty}
.ao-sid dl{display:grid;grid-template-columns:auto 1fr;gap:7px 12px;margin:20px 0 0;font-size:14px;line-height:1.35}.ao-sid dt{color:var(--o-soft)}.ao-sid dd{margin:0;font-weight:600}
.ao-blk{margin-top:22px;padding:16px 18px;border-radius:14px;background:var(--o-card);border:1px solid var(--o-line)}
.ao-blk h4,.ao-done h4{margin:0 0 10px;font:600 12px/1 var(--o-body);letter-spacing:.09em;text-transform:uppercase;color:var(--o-soft)}
.ao-blk p{margin:0;font-size:14.5px;line-height:1.5;text-wrap:pretty}.ao-blk p+p{margin-top:9px}
code.ao-x{font:500 .9em/1.5 var(--o-mono);padding:1px 6px;border-radius:6px;background:color-mix(in srgb,var(--o-accent) 11%,transparent);color:inherit;overflow-wrap:anywhere}
.ao-main{min-width:0}
.ao-wfl{background:var(--o-card);border:1px solid var(--o-line);border-radius:18px;padding:26px 28px 16px;box-shadow:0 1px 2px rgb(15 23 42/.04),0 10px 30px -16px rgb(15 23 42/.16)}
.ao-wfl+.ao-wfl{margin-top:20px}
.ao-wfl>header h3{margin:8px 0 6px;font:600 25px/1.15 var(--o-display);letter-spacing:-.015em;text-wrap:balance}
.ao-wfl>header p{margin:0;color:var(--o-soft);font-size:15px;line-height:1.5;text-wrap:pretty}
.ao-facts{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0 0;padding:0;list-style:none}
.ao-facts li{font:600 12px/1 var(--o-body);padding:6px 9px;border-radius:999px;background:color-mix(in srgb,var(--o-ink) 7%,transparent);color:var(--o-soft)}
.ao-flow{position:relative;margin:14px 0 0;padding:0;list-style:none}
.ao-flow::before{content:'';position:absolute;left:11px;top:16px;bottom:16px;width:2px;border-radius:2px;background:color-mix(in srgb,var(--o-ink) 15%,transparent);transform-origin:top}
.ao-s{position:relative;display:grid;grid-template-columns:24px minmax(0,1fr);gap:14px;padding:10px 0}
.ao-m{position:relative;z-index:1;display:grid;place-items:center;width:24px;height:24px}
.ao-m::before{content:'';display:block;box-sizing:border-box}
.ao-do>.ao-m::before,.ao-legend .ao-do::before{width:16px;height:16px;border-radius:50%;background:var(--o-card);border:4px solid var(--c,var(--o-soft))}
.ao-dec>.ao-m::before,.ao-legend .ao-dec::before{width:14px;height:14px;border-radius:3px;background:var(--o-accent);transform:rotate(45deg)}
.ao-wait>.ao-m::before,.ao-legend .ao-wait::before{width:18px;height:18px;border-radius:50%;border:2.5px dashed var(--o-soft);background:var(--o-card)}
.ao-start>.ao-m::before{width:16px;height:16px;border-radius:50%;border:2.5px solid var(--o-ink);background:var(--o-card)}
.ao-end>.ao-m::before{width:14px;height:14px;border-radius:3px;background:var(--o-ink)}
.ao-join>.ao-m::before{width:10px;height:10px;border-radius:50%;background:color-mix(in srgb,var(--o-ink) 30%,transparent)}
.ao-b{min-width:0;padding-top:1px}
.ao-n{font:600 16px/1.35 var(--o-body);text-wrap:pretty}.ao-start .ao-n,.ao-end .ao-n,.ao-wait .ao-n,.ao-join .ao-n{font-weight:500}.ao-join .ao-n{font-size:14px;color:var(--o-soft)}
.ao-n small{font-weight:500;color:var(--o-soft)}
.ao-who{margin-top:4px;padding-left:16px;text-indent:-16px;font-size:13px;line-height:1.35;color:var(--o-soft)}
.ao-who::before{content:'';display:inline-block;width:9px;height:9px;margin-right:7px;border-radius:50%;background:var(--c);vertical-align:0}
.ao-who span{opacity:.8;white-space:nowrap}
.ao-d{margin:5px 0 0;font-size:14px;line-height:1.5;color:var(--o-soft);text-wrap:pretty}
.ao-tps{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}
.ao-tp{--t:var(--o-accent);display:inline-block;max-width:100%;padding:5px 11px 5px 9px;border-radius:13px;font-size:12.5px;line-height:1.25;background:color-mix(in srgb,var(--t) 9%,var(--o-card));border:1px solid color-mix(in srgb,var(--t) 32%,transparent);color:var(--o-ink)}
.ao-tp svg{color:var(--t);vertical-align:-1px;margin-right:5px}.ao-tp small{color:var(--o-soft);margin-left:6px}.ao-tp small+svg{margin-left:8px;margin-right:0}.ao-tp .ao-mood{margin-left:6px}
.ao-tp.ao-mot{background:var(--o-mass);border-color:var(--o-mass);color:var(--on-accent,#fff)}.ao-tp.ao-mot svg,.ao-tp.ao-mot small{color:inherit;opacity:.92}
.ao-mood{font:700 11.5px/1 var(--o-body);padding:3px 6px;border-radius:6px;background:color-mix(in srgb,currentColor 12%,transparent)}.ao-mood.up{color:var(--o-up)}.ao-mood.down{color:var(--o-down)}
.ao-tp.ao-mot .ao-mood{color:inherit;background:rgb(255 255 255/.18)}
.ao-q{display:block;font:600 11.5px/1 var(--o-body);letter-spacing:.08em;text-transform:uppercase;color:var(--o-accent);margin-bottom:5px}
.ao-branches{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr));align-items:start;gap:12px;margin-top:12px}
.ao-br{min-width:0;border:1px solid var(--o-line);border-top:3px solid var(--o-accent);border-radius:12px;padding:12px 14px 4px;background:color-mix(in srgb,var(--o-ground) 50%,var(--o-card));transition:border-color .25s,box-shadow .25s,transform .25s var(--o-ease)}
.ao-br:hover{transform:translateY(-2px);box-shadow:0 12px 28px -18px rgb(15 23 42/.35);border-color:color-mix(in srgb,var(--o-accent) 45%,transparent)}
.ao-if{font-size:13.5px;line-height:1.45}.ao-if b{font-weight:600}.ao-if .ao-k{font-weight:700;color:var(--o-accent)}
.ao-if>strong{display:block;margin-top:3px;font:600 15px/1.3 var(--o-display)}
.ao-br>.ao-flow{margin-top:4px}
.ao-br:has(.ao-dec){grid-column:1/-1}
.ao-none-more{margin:8px 0 10px;font-size:13.5px;color:var(--o-soft);font-style:italic}
.ao-done{margin-top:20px;padding:22px 24px;border-radius:18px;background:var(--o-mass);color:var(--on-accent,#fff);display:grid;gap:12px;font-size:15px;line-height:1.5}
.ao-done h4{color:inherit;opacity:.8;margin:0}.ao-done p{margin:0}.ao-done code.ao-x{background:rgb(255 255 255/.16)}
.ao-done ul{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}
.ao-ms{display:inline-flex;flex-wrap:wrap;align-items:center;gap:8px;padding:7px 12px;border-radius:10px;background:rgb(255 255 255/.14);font-weight:600}
.ao-ms small{font-weight:400;opacity:.9}
.ao-next{display:flex;align-items:center;gap:8px;font-weight:600}.ao-next a{color:inherit;text-underline-offset:3px}
.ao-blk a{color:var(--o-accent);font-weight:600;text-underline-offset:3px}
#awa-open q{quotes:'“' '”'}#awa-open:lang(fr) q{quotes:'«\\00a0' '\\00a0»'}#awa-open:lang(de) q,#awa-open:lang(lb) q{quotes:'„' '“'}
.ao-after{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:20px;padding:56px 0 64px}
.ao-after>section{background:var(--o-card);border:1px solid var(--o-line);border-radius:18px;padding:24px 26px}
.ao-after h3{margin:0 0 6px;font:600 22px/1.2 var(--o-display)}.ao-after>section>p{margin:0 0 14px;font-size:14.5px;line-height:1.5;color:var(--o-soft)}
.ao-after ul{margin:0;padding:0;list-style:none}.ao-after li{padding:12px 0;border-top:1px solid var(--o-line);font-size:14.5px;line-height:1.45}
.ao-rule{display:grid;grid-template-columns:minmax(0,1fr) 120px;gap:14px;align-items:center}
.ao-rule small{display:block;color:var(--o-soft);font-size:13px}
.ao-bar{position:relative;height:10px;margin-top:14px;border-radius:5px;background:color-mix(in srgb,var(--o-ink) 7%,transparent)}
.ao-bar::before{content:'';position:absolute;left:50%;top:-3px;bottom:-3px;width:1px;background:color-mix(in srgb,var(--o-ink) 30%,transparent)}
.ao-bar i{position:absolute;top:0;bottom:0;border-radius:5px}.ao-bar i.up{left:50%;background:var(--o-up);transform-origin:left}.ao-bar i.down{right:50%;background:var(--o-down);transform-origin:right}
.ao-bar b{position:absolute;top:-17px;font:700 11.5px/1 var(--o-body)}.ao-bar b.up{left:52%;color:var(--o-up)}.ao-bar b.down{right:52%;color:var(--o-down)}
.ao-wf{padding:72px 72px 80px;scroll-margin-top:58px}
.ao-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(380px,1fr));gap:20px;margin-top:36px}
.ao-card{display:flex;flex-direction:column}.ao-card>header h3{margin-top:0}.ao-wfl.ao-card+.ao-wfl{margin-top:0}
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
@media (max-width:980px){.ao-stage{grid-template-columns:1fr;gap:28px}.ao-sid{position:static}.ao-num{font-size:72px}}
@media (max-width:760px){.ao-top{padding:0 16px;gap:12px}.ao-title,.ao-nav,.ao-long{display:none}.ao-mark{margin-right:auto}.ao-wf,.ao-stages{padding:48px 20px 24px}.ao-rail{margin:28px -20px 0;padding:0 20px}.ao-rail a span{display:none}
.ao-foot{padding:24px 20px}.ao-sec-h h2{font-size:34px}.ao-wfl{padding:20px 18px 12px}.ao-grid{grid-template-columns:1fr}.ao-rule{grid-template-columns:1fr}}
@keyframes ao-rise{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
@keyframes ao-slide{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:none}}
@keyframes ao-pop{0%{opacity:0;transform:scale(.2)}65%{opacity:1;transform:scale(1.18)}100%{opacity:1;transform:scale(1)}}
@keyframes ao-wipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes ao-grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes ao-growy{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes ao-travel{0%{offset-distance:0%;opacity:0}5%{opacity:1}92%{opacity:1}100%{offset-distance:100%;opacity:0}}
@keyframes ao-glow{0%,100%{box-shadow:0 0 0 0 color-mix(in srgb,var(--o-mass) 0%,transparent)}50%{box-shadow:0 0 0 7px color-mix(in srgb,var(--o-mass) 24%,transparent)}}
@media (prefers-reduced-motion:no-preference){
html:has(#awa-open.ao-motion){scroll-behavior:smooth}
.ao-motion .am-say h1{animation:ao-rise .9s var(--o-ease) both}.ao-motion .am-say p{animation:ao-rise .9s .12s var(--o-ease) both}
.ao-motion .am-climb svg{animation:ao-wipe 1.8s .3s cubic-bezier(.55,.1,.35,1) both}
.ao-motion .am-climb circle{transform-box:fill-box;transform-origin:center;animation:ao-pop .55s calc(.35s + var(--x,0) * 1.8s) var(--o-ease) both}
.ao-motion .am-up{animation:ao-rise .6s calc(.5s + var(--x,0) * 1.8s) var(--o-ease) both}
.ao-motion .ao-token{animation:ao-travel 1.9s .3s cubic-bezier(.55,.1,.35,1) both}
.ao-motion .am-heads li{animation:ao-rise .7s calc(.15s + var(--i,0) * .09s) var(--o-ease) both}
.ao-motion .am-lanes>section>h2{animation:ao-slide .6s var(--o-ease) both}
.ao-motion .am-cell.go::before{transform-origin:left;animation:ao-grow .55s calc(.1s + var(--i,0) * .13s) cubic-bezier(.5,0,.3,1) both}
.ao-motion .am-cell.on::after{animation:ao-pop .45s calc(.08s + var(--i,0) * .13s) var(--o-ease) both}
.ao-motion .am-cell p{animation:ao-rise .55s calc(.18s + var(--i,0) * .13s) var(--o-ease) both}
.ao-motion .am-more>section{animation:ao-rise .7s var(--o-ease) both}
.ao-motion .ao-sec-h>*{animation:ao-rise .8s calc(var(--i,0) * .1s) var(--o-ease) both}
.ao-motion .ao-sid>*{animation:ao-rise .7s calc(var(--i,0) * .08s) var(--o-ease) both}
.ao-motion .ao-wfl,.ao-motion .ao-after>section{animation:ao-rise .75s var(--o-ease) both}
.ao-motion .ao-flow::before{animation:ao-growy 1s .2s cubic-bezier(.5,0,.3,1) both}
.ao-motion .ao-s{animation:ao-rise .55s calc(.25s + var(--i,0) * .07s) var(--o-ease) both}
.ao-motion .ao-s>.ao-m::before{animation:ao-pop .45s calc(.25s + var(--i,0) * .07s) var(--o-ease) both}
.ao-motion .ao-br{animation:ao-slide .6s calc(.3s + var(--k,0) * .12s) var(--o-ease) both}
.ao-motion .ao-done{animation:ao-rise .7s .15s var(--o-ease) both}
.ao-motion .ao-done .ao-ms{animation:ao-pop .5s calc(.45s + var(--k,0) * .12s) var(--o-ease) both}
.ao-motion .ao-bar i{animation:ao-grow .9s calc(.2s + var(--k,0) * .08s) cubic-bezier(.5,0,.3,1) both}
.ao-motion .ao-tp.ao-mot{animation:ao-glow 2.4s 1.2s ease-in-out 2}
.ao-motion .ao-fill{transition:transform .18s linear}
.ao-motion .ao-sec:not(.ao-play),.ao-motion .ao-sec:not(.ao-play) *,.ao-motion .ao-sec:not(.ao-play) ::before,.ao-motion .ao-sec:not(.ao-play) ::after{animation-play-state:paused!important}}
@page{size:A4 landscape;margin:10mm}
@media print{:root{color-scheme:light}body{background:#fff}.ao-top{position:static;backdrop-filter:none;background:none}.ao-act,.ao-nav,.am-bar,.ao-rail,.ao-token{display:none!important}
#awa-open *,#awa-open ::before,#awa-open ::after{animation:none!important;transition:none!important}
.ao-journey{break-after:page;border:0}.am-lanes>*,.am-more{break-inside:avoid}.ao-stages,.ao-wf{padding:0 0 24px;break-before:page}.ao-stage{grid-template-columns:220px 1fr;gap:28px;padding:24px 0}.ao-sid{position:static}
.ao-s:not(.ao-dec),.ao-br:not(:has(.ao-dec)),.ao-done,.ao-blk,.ao-after li{break-inside:avoid}.ao-dec>.ao-b>.ao-q{break-after:avoid}.ao-wfl,.ao-after>section{box-shadow:none}.ao-foot{padding:16px 0}}`;

// ---------------------------------------------------------------- what the documents say, said plainly

const ISO = /^P(?:([\d.,]+)Y)?(?:([\d.,]+)M)?(?:([\d.,]+)W)?(?:([\d.,]+)D)?(?:T(?:([\d.,]+)H)?(?:([\d.,]+)M)?(?:([\d.,]+)S)?)?$/;
const UNITS = ['year', 'month', 'week', 'day', 'hour', 'minute', 'second'];
/** An ISO 8601 duration in words: P14D is "14 days"; anything else is shown as written */
function duration(text, W) {
    const m = ISO.exec(str(text).trim());
    if (!m || !m.slice(1).some(Boolean)) return str(text);
    return UNITS.map((u, i) => {
        if (!m[i + 1]) return '';
        const n = Number(m[i + 1].replace(',', '.'));
        return `${n} ${n === 1 ? W(`open.unit.${u}`) : W(`open.unit.${u}s`)}`;
    }).filter(Boolean).join(' ');
}
/** An expression of the documents, its operators in words; the expression as written is its tooltip */
function expression(text, W) {
    const said = str(text).replace(/\s*&&\s*/g, ` ${W('open.and')} `).replace(/\s*\|\|\s*/g, ` ${W('open.or')} `).replace(/\s*!=\s*/g, ' ≠ ')
        .replace(/\s*==\s*/g, ' = ').replace(/\s*>=\s*/g, ' ≥ ').replace(/\s*<=\s*/g, ' ≤ ').replace(/\btrue\b/g, W('open.yes')).replace(/\bfalse\b/g, W('open.no'))
        .replace(/\bnot exists\b/g, W('open.missing')).replace(/\bexists\b/g, W('open.exists'));
    return `<code class="ao-x" title="${esc(text)}">${esc(said)}</code>`;
}
const quoted = s => `<q>${esc(s)}</q>`;
const event_code = name => `<code class="ao-x">${esc(name)}</code>`;

/** The condition of one rule of a decision table, as the inputs it tests: "Strategic flag = yes and …" */
function rule_condition(table, rule, W) {
    const inputs = list(table && table.inputs);
    return list(rule.input_entries).map((entry, i) => {
        const e = str(entry).trim(), input = inputs[i] || {}, name = esc(input.label || input.name || `#${i + 1}`);
        if (!e || e === '-') return '';
        if (e === 'true' || e === 'false') return `<b>${name}</b> = ${esc(W(e === 'true' ? 'open.yes' : 'open.no'))}`;
        if (/^"[^"]*"$/.test(e)) return `<b>${name}</b> = ${quoted(e.slice(1, -1))}`;
        if (/^-?[\d.]+$/.test(e)) return `<b>${name}</b> = ${esc(e)}`;
        if (/^"[^"]*"(\s*,\s*"[^"]*")+$/.test(e)) return `<b>${name}</b> ∈ ${e.split(',').map(x => quoted(x.trim().slice(1, -1))).join(', ')}`;
        return `<b>${name}</b> ${esc(e.replace(/^(<=|>=|!=)/, m => ({ '<=': '≤', '>=': '≥', '!=': '≠' })[m]))}`;
    }).filter(Boolean).join(` ${esc(W('open.and'))} `);
}

// ---------------------------------------------------------------- a workflow, told step by step

/**
 * A workflow as the reader follows it: from its start, each activity with who does it, each wait, and each decision
 * with the condition of each branch; the branches meet again where every one of them leads. Touchpoints of the journey
 * are shown at the activity or the event they happen at, with their effect on the subject's mood.
 */
function told(w, ctx) {
    const { W, colour } = ctx;
    const nodes = new Map(), out = new Map();
    for (const a of list(w.activities)) nodes.set(a.id, { kind: 'activity', node: a });
    for (const e of list(w.events)) nodes.set(e.id, { kind: 'event', node: e });
    for (const d of list(w.decision_nodes || w.decisions)) nodes.set(d.id, { kind: 'decision', node: d });
    for (const e of list(w.edges)) (out.get(e.source_id) || out.set(e.source_id, []).get(e.source_id)).push(e);
    const roles = new Map(list(w.roles).map(r => [r.id, r]));
    const reach = from => {
        const dist = new Map([[from, 0]]), queue = [from];
        for (let k = 0; k < queue.length; k++) for (const e of list(out.get(queue[k]))) if (!dist.has(e.target_id)) { dist.set(e.target_id, dist.get(queue[k]) + 1); queue.push(e.target_id); }
        return dist;
    };
    // Where branches meet: the nearest node every branch reaches
    const meet = targets => {
        const ds = targets.map(reach);
        let best = null, score = Infinity;
        for (const [id] of ds[0]) {
            if (!ds.every(d => d.has(id))) continue;
            const far = Math.max(...ds.map(d => d.get(id))), sum = ds.reduce((t, d) => t + d.get(id), 0);
            if (far * 1000 + sum < score) { score = far * 1000 + sum; best = id; }
        }
        return best;
    };
    const done = new Set();
    let order = 0;
    const li = (cls, body, style = '') => `<li class="ao-s ${cls}" style="--i:${Math.min(order++, 16)}${style}"><span class="ao-m" aria-hidden="true"></span><div class="ao-b">${body}</div></li>`;
    const touchpoints = (where, name) => {
        const tps = list(ctx.touchpoints).filter(t => t.on && t.on[where] === name);
        tps.forEach(t => ctx.placed.add(t.id));
        return tps.length ? `<div class="ao-tps">${tps.map(t => touchpoint(t, ctx)).join('')}</div>` : '';
    };

    const activity = a => {
        const role = roles.get(a.role_id), given = a.actor_type || (role && role.actor_type), type = KNOWN.includes(given) ? given : 'human';
        const who = role && role.name ? `${esc(role.name)} <span>· ${esc(W(`open.actor.${type}`))}</span>` : esc(W(`open.actor.${type}`));
        return li('ao-do', `<div class="ao-n">${esc(a.name || a.id)}</div><div class="ao-who" style="--c:${colour(type)}">${who}</div>${a.description ? `<p class="ao-d">${esc(a.description)}</p>` : ''}${touchpoints('activity', a.name)}`, `;--c:${colour(type)}`);
    };
    const event = (e, first) => {
        const def = e.event_definition || {}, name = str(def.name), type = e.event_type;
        const tps = name ? touchpoints('event', name) : '';
        const desc = e.description ? `<p class="ao-d">${esc(e.description)}</p>` : '';
        const label = e.name ? ` <small>· ${esc(e.name)}</small>` : '';
        if (type === 'start') return li('ao-start', `<div class="ao-n">${name ? W.H('open.start_on', { event: event_code(name) }) : esc(W(first ? 'open.start_stage' : 'open.start'))}${label}</div>${desc}${tps}`);
        if (type === 'end') return li('ao-end', `<div class="ao-n">${W.H('open.end', { name: quoted(e.name || '') })}</div>${desc}${tps}`);
        if (type === 'timer') return li('ao-wait', `<div class="ao-n">${W.H('open.wait_time', { time: esc(duration(def.duration || def.date || '', W)) })}${label}</div>${desc}${tps}`);
        if ((type === 'message' || type === 'signal') && def.mode === 'publish') return li('ao-start', `<div class="ao-n">${W.H('open.publishes', { event: event_code(name) })}${label}</div>${desc}${tps}`);
        if (type === 'message' || type === 'signal') {
            const whose = def.correlation_key ? W.H('open.same', { key: event_code(def.correlation_key) }) : esc(W('open.anyone'));
            return li('ao-wait', `<div class="ao-n">${W.H('open.waits', { event: event_code(name) })}${label}</div><p class="ao-d">${whose}${def.timeout ? ` ${W.H('open.timeout', { time: esc(duration(def.timeout, W)) })}` : ''}</p>${desc}${tps}`);
        }
        return li('ao-wait', `<div class="ao-n">${esc(e.name || e.id)}</div>${desc}${tps}`);
    };
    // The branches out of a node with several ways on, each with what it takes
    const branches = (entry, edges) => {
        const d = entry.kind === 'decision' ? entry.node : null, table = d && d.decision_table;
        const rules = list(table && table.rules), first = !table || !table.hit_policy || table.hit_policy === 'first' || table.hit_policy === 'priority';
        const def = (entry.kind === 'event' && entry.node.event_definition) || {};
        const parallel = !d && edges.every(e => !e.condition && !e.is_default && e.id !== def.timeout_edge_id);
        return edges.map((e, k) => {
            const rule = rules.find(r => r.output_edge_id === e.id);
            let cond;
            if (parallel) cond = `<span class="ao-k">${esc(W('open.parallel'))}</span>`;
            else if (e.id === def.timeout_edge_id) cond = `<span class="ao-k">${W.H('open.after_timeout', { time: esc(duration(def.timeout, W)) })}</span>`;
            else if (rule) { const c = rule_condition(table, rule, W); cond = c ? `<span class="ao-k">${esc(W(k && first ? 'open.else_if' : 'open.if'))}</span> ${c}` : `<span class="ao-k">${esc(W(k ? 'open.otherwise' : 'open.always'))}</span>`; }
            else if (e.condition) cond = `<span class="ao-k">${esc(W(k && first ? 'open.else_if' : 'open.if'))}</span> ${expression(e.condition, W)}`;
            else if (e.is_default || (d && d.default_output_edge_id === e.id)) cond = `<span class="ao-k">${esc(W('open.otherwise'))}</span>`;
            else cond = `<span class="ao-k">${esc(W(entry.kind === 'event' ? 'open.when_arrives' : 'open.otherwise'))}</span>`;
            const title = str(e.label || (rule && rule.description));
            return { id: e.target_id, head: `${cond}${title ? `<strong>${esc(title)}</strong>` : ''}` };
        });
    };
    const sequence = (from, stop, first) => {
        let html = '', id = from;
        while (id && id !== stop) {
            const entry = nodes.get(id);
            if (!entry) break;
            if (done.has(id)) { html += li('ao-join', `<div class="ao-n">${W.H('open.back_to', { name: quoted(entry.node.name || id) })}</div>`); break; }
            done.add(id);
            const edges = list(out.get(id));
            if (entry.kind === 'activity') html += activity(entry.node);
            else if (entry.kind === 'event') html += event(entry.node, first);
            first = false;
            if (edges.length > 1 || entry.kind === 'decision') {
                const ways = branches(entry, edges), join = edges.length > 1 ? meet(edges.map(e => e.target_id)) : null;
                const d = entry.kind === 'decision' ? entry.node : null;
                const head = d ? `<span class="ao-q">${esc(W('open.decision_title'))}</span><div class="ao-n">${esc(d.name || d.id)}</div>${d.description ? `<p class="ao-d">${esc(d.description)}</p>` : ''}` : `<span class="ao-q">${esc(W('open.ways'))}</span>`;
                const body = ways.map((b, k) => {
                    const inner = sequence(b.id, join, false);
                    return `<div class="ao-br" style="--k:${k}"><div class="ao-if">${b.head}</div>${inner ? `<ol class="ao-flow">${inner}</ol>` : `<p class="ao-none-more">${esc(W('open.straight_on'))}</p>`}</div>`;
                }).join('');
                html += li(d ? 'ao-dec' : 'ao-dec ao-fork', `${head}<div class="ao-branches">${body}</div>`);
                if (join && ways.length > 1 && nodes.has(join) && !done.has(join)) html += li('ao-join', `<div class="ao-n">${esc(W('open.join'))}</div>`);
                id = join;
                continue;
            }
            id = edges[0] && edges[0].target_id;
        }
        return html;
    };
    const starts = list(w.events).filter(e => e.event_type === 'start').map(e => e.id);
    const roots = starts.length ? starts : [list(w.activities)[0] && w.activities[0].id].filter(Boolean);
    let html = roots.map(id => sequence(id, null, true)).join('');
    // What the walk from the start does not reach is told after it
    for (const a of list(w.activities)) if (!done.has(a.id)) html += sequence(a.id, null, false);
    return `<ol class="ao-flow">${html}</ol>`;
}

/** A moment the subject lives, as a chip: where it comes from or goes to, its channel, what is exchanged, its effect on the mood */
function touchpoint(t, ctx) {
    const { W, journey } = ctx;
    const mood = list(journey.sentiment && journey.sentiment.rules).filter(r => r.on === 'touchpoint' && r.touchpoint === t.id).map(r => ctx.signed(r.change));
    const artefacts = new Map(list(journey.artefacts).map(a => [a.id, a]));
    const things = list(t.exchanges).map(x => artefacts.get(x.artefact)).filter(Boolean);
    const party = t.party && t.party !== 'subject' ? `${esc(t.party)} · ` : '';
    const says = `${W(t.direction === 'inbound' ? 'open.inbound' : 'open.outbound')}${t.moment_of_truth ? ` · ${W('open.legend_moment')}` : ''}`;
    return `<span class="ao-tp${t.moment_of_truth ? ' ao-mot' : ''}" title="${esc(says)}">${t.moment_of_truth ? ICON.star : t.direction === 'inbound' ? ICON.in : ICON.out}<span>${party}${esc(t.name || t.id)}</span>${t.channel ? `<small>${esc(t.channel)}</small>` : ''}${things.map(a => `${ICON.doc}<small>${esc(a.name || a.id)}</small>`).join('')}${mood.map(m => `<span class="ao-mood ${m.up ? 'up' : 'down'}">${m.text}</span>`).join('')}</span>`;
}

// ---------------------------------------------------------------- a journey, stage by stage

function stage_by_stage(j, at, doc, ctx) {
    const { W } = ctx, journey = j.definition, stages = list(journey.stages), id = `awa-stages-${at}`;
    const by_id = new Map(doc.workflows.map(w => [w.id, w])), name_of = wid => (by_id.get(wid) || {}).name || wid;
    const goals = list(journey.goals), MAP = window.AWA_MAP, goal_at = g => (MAP && MAP.goal_stage ? MAP.goal_stage(journey, g) : undefined);
    const triggers = list(journey.triggers), told_in = new Map();
    const c = { ...ctx, journey, touchpoints: list(journey.touchpoints), placed: new Set() };
    const stage_link = (k, s) => `<a href="#${id}-${k + 1}">${quoted(s.name || s.id)}</a>`;
    const stage = (s, i) => {
        // How the stage starts
        const enter = [];
        if (i === 0) for (const t of triggers.filter(t => t.starts_journey)) enter.push(W.H('open.opens', { event: event_code(t.event) }) + (t.start_workflow ? ` ${W.H('open.launches', { name: quoted(name_of(t.start_workflow)) })}` : ''));
        for (const t of triggers.filter(t => t.enter_stage === s.id)) enter.push(W.H('open.enters_on', { event: event_code(t.event) }));
        stages.forEach((p, k) => {
            const via = list(p.transitions).find(x => x.to === s.id);
            if ((k === i - 1 && p.transitions === undefined) || via) enter.push(W.H('open.after', { n: String(k + 1), name: stage_link(k, p) }) + (via && via.condition ? W.H('open.provided', { cond: expression(via.condition, W) }) : '') + '.');
        });
        if (s.on_enter && s.on_enter.start_workflow) enter.push(W.H('open.on_enter', { name: quoted(name_of(s.on_enter.start_workflow)) }));
        const here = list(s.workflows);
        for (const t of triggers.filter(t => !t.starts_journey && !t.enter_stage && t.start_workflow && here.includes(t.start_workflow))) enter.push(W.H('open.starts_on', { event: event_code(t.event), name: quoted(name_of(t.start_workflow)) }));
        // Its work
        const work = here.map(wid => {
            const w = by_id.get(wid);
            if (!w) return `<section class="ao-wfl ao-sec"><header><span class="ao-kick">${esc(W('open.workflow'))}</span><h3>${esc(wid)}</h3><p>${esc(W('open.not_given'))}</p></header></section>`;
            if (told_in.has(wid)) return `<section class="ao-wfl ao-sec"><header><span class="ao-kick">${esc(W('open.workflow'))}</span><h3>${esc(w.name || w.id)}</h3><p>${W.H('open.told_at', { n: String(told_in.get(wid) + 1) })}</p></header></section>`;
            told_in.set(wid, i);
            return workflow_block(w, c);
        }).join('');
        // How it ends
        const reached = goals.filter(g => goal_at(g) === i);
        const next = s.transitions === undefined
            ? (i < stages.length - 1 ? [W.H('open.then', { n: String(i + 2), name: stage_link(i + 1, stages[i + 1]) })] : [esc(W('open.ends_here'))])
            : !list(s.transitions).length ? [esc(W('open.ends_here'))]
                : list(s.transitions).map((x, k) => {
                    const to = stages.findIndex(t => t.id === x.to), target = to >= 0 ? stage_link(to, stages[to]) : quoted(x.to);
                    const cond = x.condition ? `<b>${esc(W(k ? 'open.else_if' : 'open.if'))}</b> ${expression(x.condition, W)} — ` : x.is_default ? `<b>${esc(W('open.otherwise'))}</b> — ` : '';
                    return `${cond}${W.H('open.then', { n: String(to + 1), name: target })}`;
                });
        const sid = [
            `<span class="ao-num">${i + 1}</span>`, `<h3>${esc(s.name || s.id)}</h3>`, s.description ? `<p>${esc(s.description)}</p>` : '',
            s.owner || s.max_duration ? `<dl>${s.owner ? `<dt>${esc(W('open.owner'))}</dt><dd>${esc(s.owner)}</dd>` : ''}${s.max_duration ? `<dt>${esc(W('open.max_duration'))}</dt><dd>${esc(duration(s.max_duration, W))}</dd>` : ''}</dl>` : '',
            enter.length ? `<div class="ao-blk"><h4>${esc(W('open.how_starts'))}</h4>${enter.map(p => `<p>${p}</p>`).join('')}</div>` : '',
        ].filter(Boolean).map((x, k) => x.replace(/^<(\w+)/, `<$1 style="--i:${k}"`)).join('');
        const end = `<footer class="ao-done ao-sec"><h4>${esc(W('open.stage_end'))}</h4>
${s.complete_when ? `<p>${W.H('open.done_when', { cond: expression(s.complete_when, W) })}</p>` : `<p>${esc(W('open.done_when_work'))}</p>`}
${reached.length ? `<ul>${reached.map((g, k) => `<li class="ao-ms" style="--k:${k}">${ICON.flag}<span>${W.H('open.milestone', { name: esc(g.name || g.id) })}</span>${g.expression && g.expression !== s.complete_when ? `<small>${expression(g.expression, W)}</small>` : ''}</li>`).join('')}</ul>` : ''}
${s.max_duration ? `<p>${W.H('open.overdue', { time: esc(duration(s.max_duration, W)) })}</p>` : ''}
${next.map(n => `<p class="ao-next">${ICON.next}<span>${n}</span></p>`).join('')}</footer>`;
        return `<article class="ao-stage" id="${id}-${i + 1}" data-s="${i}"><aside class="ao-sid ao-sec">${sid}</aside><div class="ao-main">${work}${end}</div></article>`;
    };
    const body = stages.map(stage).join('');
    // What belongs to no stage: moments that come with an event no workflow waits for, ways out, goals no stage reaches, the mood
    const loose = c.touchpoints.filter(t => !c.placed.has(t.id));
    const unplaced = goals.filter(g => goal_at(g) === undefined);
    const sentiment = journey.sentiment, rules = list(sentiment && sentiment.rules);
    const span = Math.max(0.5, ...rules.map(r => Math.abs(Number(r.change) || 0)));
    const tp_name = new Map(c.touchpoints.map(t => [t.id, t.name || t.id])), goal_name = new Map(goals.map(g => [g.id, g.name || g.id])), stage_name = new Map(stages.map(s => [s.id, s.name || s.id]));
    const when = r => (r.on === 'touchpoint' ? W.H('open.mood_at', { name: quoted(tp_name.get(r.touchpoint) || r.touchpoint) })
        : r.on === 'goal_reached' ? W.H('open.mood_goal', { name: quoted(goal_name.get(r.goal) || r.goal) })
            : r.on === 'waited' ? W.H('open.mood_waited', { time: esc(duration(r.longer_than, W)) })
                : r.on === 'stalled' ? esc(W('open.mood_stalled'))
                    : r.on === 'stage_completed' ? W.H('open.mood_stage', { name: quoted(stage_name.get(r.stage) || r.stage || '') })
                        : r.on === 'run_failed' ? esc(W('open.mood_failed'))
                            : r.on === 'event' ? W.H('open.mood_event', { event: event_code(r.event) }) : esc(r.on));
    const after = [
        loose.length ? `<section class="ao-sec"><h3>${esc(W('open.anytime'))}</h3><p>${esc(W('open.anytime_say'))}</p><ul>${loose.map(t => `<li>${touchpoint(t, c)}${t.on && t.on.event ? `<p class="ao-d">${W.H('open.when_event', { event: event_code(t.on.event) })}</p>` : ''}</li>`).join('')}</ul></section>` : '',
        list(journey.exits).length ? `<section class="ao-sec"><h3>${esc(W('map.ways_out'))}</h3><p>${esc(W('open.exits_say'))}</p><ul>${list(journey.exits).map(x => `<li>${W.H('open.exit', { event: event_code(x.event), outcome: `<b>${esc(W(`open.outcome.${x.outcome === 'completed' ? 'completed' : 'abandoned'}`))}</b>` })}${x.reason ? `<p class="ao-d">${esc(x.reason)}</p>` : ''}</li>`).join('')}</ul></section>` : '',
        unplaced.length ? `<section class="ao-sec"><h3>${esc(W('map.milestones'))}</h3><p>${esc(W('open.goals_say'))}</p><ul>${unplaced.map(g => `<li>${ICON.flag} <b>${esc(g.name || g.id)}</b><p class="ao-d">${expression(g.expression, W)}</p></li>`).join('')}</ul></section>` : '',
        rules.length ? `<section class="ao-sec"><h3>${esc(W('open.mood'))}</h3><p>${W.H('open.mood_say', { min: esc(ctx.number(sentiment.min ?? -2)), max: esc(ctx.number(sentiment.max ?? 2)), start: esc(ctx.number(sentiment.initial ?? 0)) })}</p><ul>${rules.map((r, k) => {
            const n = Number(r.change) || 0, up = n >= 0, width = Math.min(50, Math.abs(n) / span * 50), said = ctx.signed(n).text;
            return `<li class="ao-rule"><span>${when(r)}${r.reason ? `<small>${esc(r.reason)}</small>` : ''}</span><span class="ao-bar" role="img" aria-label="${esc(said)}"><i class="${up ? 'up' : 'down'}" style="width:${width}%;--k:${k}"></i><b class="${up ? 'up' : 'down'}">${esc(said)}</b></span></li>`;
        }).join('')}</ul></section>` : '',
    ].filter(Boolean).join('');
    const legend = `<ul class="ao-legend"><li><span class="ao-m ao-do" style="--c:${ctx.colour('human')}"></span>${esc(W('open.legend_activity'))}</li><li><span class="ao-m ao-dec"></span>${esc(W('open.legend_decision'))}</li><li><span class="ao-m ao-wait"></span>${esc(W('open.legend_wait'))}</li><li><span class="ao-tp">${ICON.out}<span>${esc(W('open.legend_touchpoint'))}</span></span></li><li><span class="ao-tp ao-mot">${ICON.star}<span>${esc(W('open.legend_moment'))}</span></span></li></ul>`;
    return `<section class="ao-stages" id="${id}" aria-label="${esc(W('open.stages'))}">
<header class="ao-sec-h ao-sec"><span class="ao-kick" style="--i:0">${esc(W('open.stages'))}</span><h2 style="--i:1">${esc(journey.name || journey.id)}</h2><p style="--i:2">${W.H('open.stages_say', { n: String(stages.length) })}</p><div style="--i:3">${legend}</div></header>
<nav class="ao-rail" aria-label="${esc(W('open.stages'))}" style="--n:${stages.length}"><ol>${stages.map((s, i) => `<li><a href="#${id}-${i + 1}"><b>${i + 1}</b><span>${esc(s.name || s.id)}</span></a></li>`).join('')}</ol><span class="ao-fill"></span></nav>
<div class="ao-list">${body}</div>${after ? `<div class="ao-after">${after}</div>` : ''}</section>`;
}

/** A workflow in a stage, or as a card of its own: what it is for, then its steps */
function workflow_block(w, ctx, card) {
    const { W } = ctx, roles = new Map(list(w.roles).map(r => [r.id, r]));
    const decisions = list(w.decision_nodes || w.decisions).length, waits = list(w.events).filter(e => ['message', 'signal', 'timer'].includes(e.event_type) && !(e.event_definition && e.event_definition.mode === 'publish')).length;
    const kinds = [...new Set(list(w.activities).map(a => a.actor_type || (roles.get(a.role_id) || {}).actor_type).filter(t => KNOWN.includes(t)))];
    const count = (n, one, many) => `${n} ${W(n === 1 ? one : many)}`;
    const facts = [count(list(w.activities).length, 'open.activity', 'open.activities'), ...(decisions ? [count(decisions, 'open.decision', 'open.decisions')] : []), ...(waits ? [count(waits, 'open.wait', 'open.waits_n')] : []), ...kinds.map(t => W(`open.actor.${t}`))];
    return `<section class="ao-wfl ao-sec${card ? ' ao-card' : ''}"><header>${card ? '' : `<span class="ao-kick">${esc(W('open.workflow'))}</span>`}<h3>${esc(w.name || w.id)}</h3>${w.description ? `<p>${esc(w.description)}</p>` : ''}<ul class="ao-facts">${facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul></header>${told(w, ctx)}</section>`;
}

// ---------------------------------------------------------------- the map, alive

/** Marks the map's columns with their stage, so that a stage is lit across the lanes and its head leads to its story */
function decorate(el, stages_id, motion) {
    const page = el.querySelector('.am-page');
    if (!page) return;
    const width = parseFloat(page.style.width) || page.scrollWidth || 1;
    page.querySelectorAll('.am-heads ol.am-cols > li').forEach((li, i) => {
        li.dataset.s = i; li.style.setProperty('--i', i); li.tabIndex = 0; li.setAttribute('role', 'link');
        const go = e => { e.stopPropagation(); const to = document.getElementById(`${stages_id}-${i + 1}`); if (to) to.scrollIntoView({ behavior: motion ? 'smooth' : 'auto' }); };
        li.onclick = go; li.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(e); } };
    });
    for (const lane of page.querySelectorAll('.am-lanes > section')) {
        const from = Number(lane.style.getPropertyValue('--from')) || 1;
        for (const cell of lane.querySelectorAll('.am-cell')) {
            const i = (Number((/grid-column:\s*(\d+)/.exec(cell.getAttribute('style') || '') || [])[1]) || 1) - 1;
            cell.dataset.s = i; cell.style.setProperty('--i', i - from + 1);
        }
    }
    for (const c of page.querySelectorAll('.am-climb circle')) c.style.setProperty('--x', (Number(c.getAttribute('cx')) / width).toFixed(3));
    for (const u of page.querySelectorAll('.am-up')) u.style.setProperty('--x', (parseFloat(u.style.left) / width).toFixed(3));
    const climb = page.querySelector('.am-climb'), line = page.querySelectorAll('.am-climb path')[1];
    if (motion && climb && line && OFFSET_PATHS) {
        const token = document.createElement('i'); token.className = 'ao-token'; token.setAttribute('aria-hidden', 'true'); token.style.offsetPath = `path('${line.getAttribute('d')}')`; climb.append(token);
    }
    const light = i => {
        page.classList.toggle('ao-hl', i !== null);
        for (const n of page.querySelectorAll('[data-s]')) n.classList.toggle('ao-on', i !== null && n.dataset.s === i);
    };
    page.addEventListener('pointerover', e => { const t = e.target.closest('[data-s]'); light(t ? t.dataset.s : null); });
    page.addEventListener('pointerleave', () => light(null));
    page.addEventListener('focusin', e => { const t = e.target.closest('[data-s]'); light(t ? t.dataset.s : null); });
    page.addEventListener('focusout', () => light(null));
    // Each part of the map moves when it comes into view
    for (const part of page.querySelectorAll('.am-hero, .am-heads, .am-lanes > section, .am-more')) part.classList.add('ao-sec');
}

// ---------------------------------------------------------------- the page

/** Draws the page in the body, from the documents it holds */
function open(data) {
    const doc = read(data), lang = lang_of(doc.lang), W = words_for(lang), MAP = window.AWA_MAP;
    const motion = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: no-preference)').matches);
    if (!document.documentElement.lang) document.documentElement.lang = lang;
    const map_words = Object.fromEntries(Object.keys((MAP && MAP.WORDS) || {}).map(k => [k, W('map.' + k)]));
    const title = doc.title || (doc.journeys[0] && doc.journeys[0].definition.name) || (doc.workflows[0] && doc.workflows[0].name) || 'AWA';
    if (!document.title) document.title = title;
    if (BASE && !document.getElementById('awa-open-fonts')) {
        const fonts = document.createElement('link'); fonts.id = 'awa-open-fonts'; fonts.rel = 'stylesheet'; fonts.href = BASE + 'awa-fonts.css'; document.head.append(fonts);
    }
    const style = document.createElement('style'); style.id = 'awa-open-css'; style.textContent = STYLE; document.head.append(style);
    for (const old of document.querySelectorAll('#awa-offline, noscript')) old.remove();

    // The colour of each kind of actor: that of its lane on the first map; without a journey, the order the map would give them
    const maps_of = doc.journeys.map(j => (MAP ? MAP.from_journey(j.definition, doc.workflows, j.instances, map_words) : null));
    const first = maps_of.find(Boolean), names = first ? first.lanes.map(l => l.name) : [];
    const colour = type => {
        const lanes = (MAP && MAP.LANES) || [], at = names.indexOf(map_words[LANE_OF[type]]);
        return lanes[at >= 0 ? at : { ai_agents: 1, people: 2, systems: 3 }[LANE_OF[type]]] || 'currentColor';
    };
    const fmt = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 }), sfmt = new Intl.NumberFormat(lang, { maximumFractionDigits: 2, signDisplay: 'exceptZero' });
    const ctx = { W, colour, number: n => fmt.format(Number(n) || 0), signed: n => ({ up: Number(n) >= 0, text: sfmt.format(Number(n) || 0) }), journey: {}, touchpoints: [], placed: new Set() };

    // The workflows a journey tells stage by stage are not told again as cards
    const in_journeys = new Set(doc.journeys.flatMap(j => list(j.definition.stages).flatMap(s => list(s.workflows))));
    const cards = doc.workflows.filter(w => !in_journeys.has(w.id));

    const root = document.createElement('div'); root.id = 'awa-open';
    if (motion) root.classList.add('ao-motion');
    const nav = [...doc.journeys.flatMap((j, i) => [[`awa-journey-${i + 1}`, j.definition.name || j.definition.id], [`awa-stages-${i + 1}`, W('open.stages')]]), ...(cards.length ? [['awa-workflows', W('open.workflows')]] : [])];
    root.innerHTML = `<header class="ao-top"><a class="ao-mark" href="https://agentic-workflow-architecture.web.app/" target="_blank" rel="noopener">${LOGO}<span>AWA</span></a>
<div class="ao-title">${esc(title)}</div>
${nav.length > 1 ? `<nav class="ao-nav" aria-label="${esc(W('open.contents'))}">${nav.map(([id, name]) => `<a href="#${id}">${esc(name)}</a>`).join('')}</nav>` : ''}
<div class="ao-act">${doc.files.length ? `<button type="button" class="ao-show-files">${esc(W('open.files'))}</button>` : ''}<button type="button" class="ao-primary ao-print" aria-label="${esc(W('open.print'))}"><span class="ao-long">${esc(W('open.print'))}</span><span class="ao-short">PDF</span></button></div></header>
<main>${doc.journeys.map((j, i) => `<section class="ao-journey" id="awa-journey-${i + 1}" aria-label="${esc(j.definition.name || '')}"><div class="ao-map"></div></section>${stage_by_stage(j, i + 1, doc, ctx)}`).join('')}
${cards.length ? `<section class="ao-wf" id="awa-workflows"><header class="ao-sec-h ao-sec"><h2 style="--i:0">${esc(W('open.workflows'))}</h2><p style="--i:1">${esc(W(doc.journeys.length ? 'open.workflows_other' : 'open.workflows_say'))}</p></header><div class="ao-grid">${cards.map(w => workflow_block(w, ctx, true)).join('')}</div></section>` : ''}
${!doc.journeys.length && !doc.workflows.length ? `<p class="ao-none">${esc(W('open.nothing'))}</p>` : ''}</main>
<footer class="ao-foot"><span>${esc(W('open.designed'))}</span><a href="https://agentic-workflow-architecture.web.app/" target="_blank" rel="noopener">agentic-workflow-architecture.web.app</a></footer>
${doc.files.length ? `<dialog class="ao-files"><h2>${esc(W('open.files'))}</h2><ul>${doc.files.map(f => `<li><a href="${esc(encodeURI(f))}" target="_blank" rel="noopener">${esc(f)}<span>${esc((f.match(/\.([a-z0-9]+)$/i) || [, ''])[1])}</span></a></li>`).join('')}</ul><form method="dialog"><div class="ao-act"><button type="submit">${esc(W('open.close'))}</button></div></form></dialog>` : ''}`;
    document.body.append(root);

    // Each part moves once, when it comes into view
    const seen = motion && 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
        for (const e of entries) if (e.isIntersecting) { e.target.classList.add('ao-play'); seen.unobserve(e.target); }
    }, { rootMargin: '0px 0px -6% 0px' }) : null;
    const watch = within => { for (const s of within.querySelectorAll('.ao-sec:not(.ao-play)')) if (seen) seen.observe(s); else s.classList.add('ao-play'); };

    // Each journey as its map. Printing draws the maps at the width of the paper, then back at the width of the window
    const els = root.querySelectorAll('.ao-map');
    const maps = doc.journeys.map((j, i) => ({ el: els[i], map: maps_of[i], stages: `awa-stages-${i + 1}` }));
    const mount = again => {
        for (const m of maps) if (m.map) {
            MAP.mount(m.el, m.map, map_words); decorate(m.el, m.stages, motion && !again);
            if (again) for (const s of m.el.querySelectorAll('.ao-sec')) s.classList.add('ao-play');
        }
    };
    mount(false);
    watch(root);
    addEventListener('beforeprint', () => { for (const m of maps) m.el.style.width = '1050px'; mount(true); });
    addEventListener('afterprint', () => { for (const m of maps) m.el.style.width = ''; mount(true); });
    root.querySelector('.ao-print').onclick = () => print();
    const files = root.querySelector('.ao-files'), show = root.querySelector('.ao-show-files');
    if (files && show) show.onclick = () => files.showModal();

    // The section in view is marked in the bar; the stage in view is marked in its rail, which fills as the stages are read
    const links = [...root.querySelectorAll('.ao-nav a')];
    if (links.length && 'IntersectionObserver' in window) {
        const here = new IntersectionObserver(entries => {
            for (const e of entries) if (e.isIntersecting) for (const a of links) a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id);
        }, { rootMargin: '-45% 0px -50% 0px' });
        for (const s of root.querySelectorAll('main > section')) here.observe(s);
    }
    const rails = [...root.querySelectorAll('.ao-stages')].map(section => ({ section, list: section.querySelector('.ao-list'), fill: section.querySelector('.ao-fill'), links: [...section.querySelectorAll('.ao-rail a')], stages: [...section.querySelectorAll('.ao-stage')] }));
    let queued = false;
    const follow = () => {
        queued = false;
        // At the foot of the page, what is in view has been read: the line is the bottom of the window
        const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 2, mid = end ? innerHeight : innerHeight * 0.45;
        for (const r of rails) {
            const box = r.list.getBoundingClientRect();
            r.fill.style.setProperty('--p', Math.min(1, Math.max(0, (mid - box.top) / Math.max(1, box.height))).toFixed(4));
            let on = -1;
            r.stages.forEach((s, i) => { if (s.getBoundingClientRect().top < mid - (end ? 120 : 0)) on = i; });
            r.links.forEach((a, i) => a.classList.toggle('on', i === on));
        }
    };
    if (rails.length) { addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(follow); } }, { passive: true }); addEventListener('resize', follow); follow(); }
    return { lang, journeys: doc.journeys.length, workflows: doc.workflows.length, files: doc.files.length, motion };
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
