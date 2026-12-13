// AWA: the page that opens a folder of AWA documents. Built from tools/visualization (awa-open-bundle.mjs); Apache-2.0.
window.AWA_OPEN_WORDS = {"en":{"map.customer":"Customer","map.ai_agents":"AI agents","map.people":"People","map.systems":"Systems and robots","map.partners":"Partners","map.milestones":"Milestones","map.ways_out":"Ways out","map.full_size":"Full size","map.map":"Journey map","map.expand":"Expand","open.contents":"Contents","open.files":"Files","open.print":"Print or save as PDF","open.workflows":"Workflows","open.workflows_say":"The work behind the journey: each workflow, its activities in the order they are reached, and who does them.","open.activity":"activity","open.activities":"activities","open.decision":"decision","open.decisions":"decisions","open.more":"All the activities","open.close":"Close","open.nothing":"This page holds no journey and no workflow to show.","open.designed":"Designed with Agentic Workflow Architecture. Everything on this page is a design: nothing has been executed.","open.actor.ai_agent":"AI agent","open.actor.human":"Person","open.actor.application":"System","open.actor.robot":"Robot"},"fr":{"map.customer":"Client","map.ai_agents":"Agents d’IA","map.people":"Personnes","map.systems":"Systèmes et robots","map.partners":"Partenaires","map.milestones":"Jalons","map.ways_out":"Sorties","map.full_size":"Taille réelle","map.map":"Carte du parcours","map.expand":"Agrandir","open.contents":"Sommaire","open.files":"Fichiers","open.print":"Imprimer ou enregistrer en PDF","open.workflows":"Workflows","open.workflows_say":"Le travail derrière le parcours : chaque workflow, ses activités dans l’ordre où elles sont atteintes, et qui les réalise.","open.activity":"activité","open.activities":"activités","open.decision":"décision","open.decisions":"décisions","open.more":"Toutes les activités","open.close":"Fermer","open.nothing":"Cette page ne contient aucun parcours ni aucun workflow à afficher.","open.designed":"Conçu avec Agentic Workflow Architecture. Tout ce que montre cette page est une conception : rien n’a été exécuté.","open.actor.ai_agent":"Agent IA","open.actor.human":"Personne","open.actor.application":"Système","open.actor.robot":"Robot"},"de":{"map.customer":"Kunde","map.ai_agents":"KI-Agenten","map.people":"Menschen","map.systems":"Systeme und Roboter","map.partners":"Partner","map.milestones":"Meilensteine","map.ways_out":"Ausstiege","map.full_size":"Originalgröße","map.map":"Karte der Customer Journey","map.expand":"Vergrößern","open.contents":"Inhalt","open.files":"Dateien","open.print":"Drucken oder als PDF speichern","open.workflows":"Workflows","open.workflows_say":"Die Arbeit hinter der Customer Journey: jeder Workflow, seine Aktivitäten in der Reihenfolge, in der sie erreicht werden, und wer sie ausführt.","open.activity":"Aktivität","open.activities":"Aktivitäten","open.decision":"Entscheidung","open.decisions":"Entscheidungen","open.more":"Alle Aktivitäten","open.close":"Schließen","open.nothing":"Diese Seite enthält keine Customer Journey und keinen Workflow zum Anzeigen.","open.designed":"Entworfen mit Agentic Workflow Architecture. Alles auf dieser Seite ist ein Entwurf: Nichts wurde ausgeführt.","open.actor.ai_agent":"KI-Agent","open.actor.human":"Person","open.actor.application":"System","open.actor.robot":"Roboter"},"lb":{"map.customer":"Client","map.ai_agents":"KI-Agenten","map.people":"Leit","map.systems":"Systemer a Roboteren","map.partners":"Partner","map.milestones":"Meilesteng","map.ways_out":"Ausstiger","map.full_size":"Original-Gréisst","map.map":"Kaart vum Parcours","map.expand":"Vergréisseren","open.contents":"Inhalt","open.files":"Fichieren","open.print":"Drécken oder als PDF späicheren","open.workflows":"Workflows","open.workflows_say":"D’Aarbecht hannert dem Parcours: all Workflow, seng Aktivitéiten an der Reiefolleg, an där se erreecht ginn, a wien se mécht.","open.activity":"Aktivitéit","open.activities":"Aktivitéiten","open.decision":"Decisioun","open.decisions":"Decisiounen","open.more":"All d’Aktivitéiten","open.close":"Zoumaachen","open.nothing":"Op dëser Säit ass kee Parcours a kee Workflow fir ze weisen.","open.designed":"Entworf mat Agentic Workflow Architecture. Alles op dëser Säit ass en Entworf: Näischt gouf ausgefouert.","open.actor.ai_agent":"KI-Agent","open.actor.human":"Persoun","open.actor.application":"System","open.actor.robot":"Roboter"}};
// The map of a journey on one page: its stages side by side, who does what in each, its milestones and how it ends.
// The journey climbs: one step up for each stage that reaches a milestone. Below, each actor is a line that starts where they come in.
// No model, no clock, no network: the same map always gives the same page. In a browser: window.AWA_MAP; in Node: require.
//
//   { title, description?, stages: ["Application", ...],
//     phases?:  ["Evaluation", "Evaluation", "Decision", ...]        one per stage; equal neighbours are drawn as one
//     lanes:    [{ name, kind?: "milestone", cells: ["text", null, ...] }]   one cell per stage; a line break starts a new item
//     sections?: [{ title, text }] }                                 below the map; a line that starts with "- " is a list item
//
// from_journey() drafts one from a journey, its workflows and, where there are, its records. html() writes it, mount() shows it.
// The colours and fonts are the custom properties of the page around it (awa-brand.js), else AWA's own.
(function () {
'use strict';
const list = x => (Array.isArray(x) ? x : []), str = x => (typeof x === 'string' ? x : x === undefined || x === null ? '' : String(x));
const esc = s => str(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ---------------------------------------------------------------- a map from a journey

// The words a drafted map and its frame say; a page or a server in another language gives its own (journey.html, the MCP server)
const WORDS = { customer: 'Customer', ai_agents: 'AI agents', people: 'People', systems: 'Systems and robots', partners: 'Partners', milestones: 'Milestones', ways_out: 'Ways out', full_size: 'Full size', map: 'Journey map', expand: 'Expand' };
const words_of = given => ({ ...WORDS, ...Object.fromEntries(Object.entries(given || {}).filter(([k, v]) => k in WORDS && typeof v === 'string' && v)) });
const sentence = s => { const t = str(s).trim(); return t ? t[0].toUpperCase() + t.slice(1) : t; };

/**
 * @param journey    the journey's definition
 * @param workflows  the definitions of the workflows it refers to
 * @param instances  its records ({ instance, runs }), if any. They say in which stage each moment and activity took place;
 *                   without one, an activity stands in the first stage that lists its workflow.
 */
function from_journey(journey, workflows, instances, words) {
    const W = words_of(words), OF_ACTOR = { ai_agent: W.ai_agents, human: W.people, application: W.systems, robot: W.systems };
    const stages = list(journey.stages), index = new Map(stages.map((s, i) => [s.id, i]));
    const votes = new Map();
    const vote = (key, i) => { if (i === undefined) return; const v = votes.get(key) || votes.set(key, new Map()).get(key); v.set(i, (v.get(i) || 0) + 1); };
    const seen = key => { const v = votes.get(key); return v && [...v].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0]; };
    for (const { instance, runs } of list(instances)) {
        for (const e of list(instance && instance.events)) {
            if (e.type === 'journey.touchpoint' && e.data) vote('t:' + e.data.touchpoint_id, index.get(e.stage_id));
            if (e.type === 'journey.goal_reached' && e.data) vote('g:' + (e.data.goal_id || e.data.goal), index.get(e.stage_id));
        }
        // Work belongs to the stage it started in. Work that starts at the instant one stage ends and the next begins
        // belongs to the next one, and a stage left the instant it was entered holds none. Work whose result carried the
        // journey through several stages at once belongs to the stage that result led to
        const history = list(instance && instance.stage_history);
        const at = time => { const s = history.find(h => h.entered_at <= time && (!h.left_at || h.left_at > time)); return s && index.get(s.stage_id); };
        const passed = time => history.filter(h => h.left_at === time).length;
        for (const run of list(runs)) {
            const started = new Map();
            for (const e of list(run.events)) {
                if (e.type === 'activity.started') started.set(e.node_name, e.time);
                if (e.type === 'activity.completed' && started.has(e.node_name)) {
                    const from = started.get(e.node_name), moved = passed(e.time) > 1 && history.some(h => h.left_at === e.time && h.entered_at <= from);
                    vote(`a:${run.workflow_id}:${e.node_name}`, at(moved ? e.time : from)); started.delete(e.node_name);
                }
            }
            for (const [name, time] of started) vote(`a:${run.workflow_id}:${name}`, at(time));          // still running when the record was taken
        }
    }

    const lanes = new Map(), put = (lane, i, text) => {
        const cells = lanes.get(lane) || lanes.set(lane, stages.map(() => [])).get(lane);
        if (text && !cells[i].includes(text)) cells[i].push(text);
    };
    const subject = sentence(journey.subject && journey.subject.name) || W.customer;
    const work = new Map(), waits = new Map();                       // where each activity, and each event waited for, stands
    const placed = [];
    for (const w of list(workflows)) {
        const first = stages.findIndex(s => list(s.workflows).includes(w.id)), trigger = list(journey.triggers).find(t => t.start_workflow === w.id);
        if (first < 0 && !trigger) continue;
        const home = Math.max(first, 0);
        // Work no record shows stands with the work that leads to it
        const before = new Map(), name = new Map(list(w.activities).map(a => [a.id, a.name])), nodes = new Map();
        for (const e of list(w.edges)) before.set(e.target_id, [...(before.get(e.target_id) || []), e.source_id]);
        const stand = id => {
            if (nodes.has(id)) return nodes.get(id);
            nodes.set(id, undefined);
            const found = name.has(id) ? seen(`a:${w.id}:${name.get(id)}`) : undefined, led = found === undefined ? list(before.get(id)).map(stand).filter(i => i !== undefined) : [];
            nodes.set(id, found ?? (led.length ? Math.max(...led) : undefined));
            return nodes.get(id);
        };
        for (const a of in_order(w)) {
            const i = stand(a.id) ?? home;
            work.set(a.name, i); placed.push([OF_ACTOR[a.actor_type] || W.people, i, a.name]);
        }
        for (const e of list(w.events)) if (e.event_definition && e.event_definition.name) waits.set(e.event_definition.name, home);
    }
    for (const t of list(journey.touchpoints)) {
        const on = t.on || {}, i = seen('t:' + t.id) ?? work.get(on.activity) ?? waits.get(on.event) ?? 0;
        put(t.party && t.party !== 'subject' ? W.partners : subject, i, t.party && t.party !== 'subject' ? `${sentence(t.party)}: ${t.name}` : t.name);
    }
    for (const name of [W.ai_agents, W.people, W.systems]) for (const [lane, i, text] of placed) if (lane === name) put(lane, i, text);
    const order = [subject, W.ai_agents, W.people, W.systems, W.partners].filter(name => lanes.has(name));
    for (const g of list(journey.goals)) {
        const same = stages.findIndex(s => s.complete_when && s.complete_when === g.expression);
        put(W.milestones, same >= 0 ? same : seen('g:' + g.id) ?? stages.length - 1, g.name || g.id);
    }
    const exits = list(journey.exits).map(x => `- ${x.reason || x.event}`);
    return {
        title: str(journey.name), description: str(journey.description), stages: stages.map(s => str(s.name || s.id)),
        lanes: [...order.map(name => ({ name, cells: lanes.get(name).map(c => c.join('\n') || null) })),
            ...(lanes.has(W.milestones) ? [{ name: W.milestones, kind: 'milestone', cells: lanes.get(W.milestones).map(c => c.join('\n') || null) }] : [])],
        sections: exits.length ? [{ title: W.ways_out, text: exits.join('\n') }] : [],
    };
}
/** A workflow's activities in the order they are reached from its start */
function in_order(w) {
    const rank = new Map(), queue = list(w.events).filter(e => e.event_type === 'start').map(e => e.id);
    for (let k = 0; k < queue.length; k++) { if (rank.has(queue[k])) continue; rank.set(queue[k], rank.size); for (const e of list(w.edges)) if (e.source_id === queue[k] && !rank.has(e.target_id)) queue.push(e.target_id); }
    return [...list(w.activities)].sort((a, b) => (rank.get(a.id) ?? 1e6) - (rank.get(b.id) ?? 1e6));
}

// ---------------------------------------------------------------- the page

const PAD = 72, STEP = 56, LOW = 44;      // the page's margin, the height of a step, the ground under the first one
const CSS = `.awa-map{--m-ground:var(--bg,light-dark(#f5f6f8,#0b0f19));--m-ink:var(--text,light-dark(#0f172a,#f8fafc));--m-soft:var(--soft,light-dark(#334155,#cbd5e1));
--m-mass:var(--accent-fill,light-dark(#4338ca,#4f46e5));--m-on:var(--on-accent,#fff);--m-edge:color-mix(in srgb,var(--m-on) 62%,var(--m-mass));--m-display:var(--font-display,'Space Grotesk',Inter,system-ui,sans-serif);
position:relative;display:flex;flex-direction:column;min-height:0;background:var(--m-ground);color:var(--m-ink);font-family:var(--font-body,Inter,system-ui,-apple-system,'Segoe UI',sans-serif)}
.awa-map *,.awa-map ::before,.awa-map ::after{box-sizing:border-box}
.am-bar{position:absolute;z-index:1;top:12px;right:22px;display:flex;gap:8px}
.am-bar button{font:600 13px/1 var(--font-body,system-ui,sans-serif);color:var(--m-ink);background:var(--m-ground);border:1px solid color-mix(in srgb,var(--m-ink) 30%,transparent);border-radius:8px;padding:0 12px;min-height:34px;cursor:pointer}
.am-bar button:hover{background:color-mix(in srgb,var(--m-ink) 10%,var(--m-ground))}.am-bar button:focus-visible,.am-sheet:focus-visible{outline:2px solid var(--m-edge);outline-offset:-2px}
.am-sheet{overflow:auto;min-height:0;flex:1}
:where(.am-page) :is(h1,h2,p,ul,ol){margin:0;padding:0}.am-page ol{list-style:none}
.am-page h1,.am-page h2,.am-up{font-family:var(--m-display);font-weight:600}
.am-hero,.am-cols{display:grid}.am-hero>*{grid-area:1/1}
.am-cols{grid-template-columns:repeat(var(--n),minmax(0,1fr));padding:0 ${PAD}px}
.am-say h1{font-size:68px;line-height:1.04;letter-spacing:-.03em;text-wrap:balance;overflow-wrap:anywhere}
.am-say p{margin-top:24px;max-width:740px;font-size:18px;line-height:1.5;color:var(--m-soft);text-wrap:pretty}
.am-climb{position:relative;align-self:end;pointer-events:none}.am-climb svg{position:absolute;inset:0;display:block}
.am-up{position:absolute;color:var(--m-on);font-size:18px;line-height:22px}
.am-heads{background:var(--m-mass);color:var(--m-on);padding:26px 0 34px}
.am-phases{margin-bottom:20px}.am-phases div{margin-right:22px;padding-bottom:8px;border-bottom:1px solid var(--m-edge);font-size:15px;line-height:20px}.am-phases div:empty{border-color:transparent}
.am-heads li{padding-right:22px}.am-heads b{display:block;font:500 52px/52px var(--m-display);letter-spacing:-.03em}.am-heads h2{margin-top:6px;font-size:20px;line-height:24px;text-wrap:balance}
.am-lanes{display:flex;flex-direction:column;gap:44px;padding:52px 0 64px}
.am-lanes h2{grid-column:var(--from)/-1;margin-bottom:8px;font-size:19px;line-height:24px;color:var(--c)}
.am-cell{grid-row:2;position:relative;padding:32px 22px 0 0;min-height:18px;font-size:15px;line-height:21px;text-wrap:pretty}.am-cell p+p{margin-top:8px}
.am-cell.on::after{content:'';position:absolute;left:0;top:0;width:18px;height:18px;border:4px solid var(--c);border-radius:50%;background:var(--m-ground)}
.am-cell.go::before{content:'';position:absolute;left:0;right:-8px;top:7px;height:4px;background:var(--c)}
.am-more{margin:0 ${PAD}px;padding:40px 0 72px;border-top:1px solid color-mix(in srgb,var(--m-ink) 20%,transparent);display:grid;gap:40px 72px;font-size:16px;line-height:24px;color:var(--m-soft)}
.am-more h2{margin-bottom:14px;font-size:26px;line-height:30px;letter-spacing:-.01em;color:var(--m-ink)}.am-more ul{padding-left:18px}.am-more li+li{margin-top:7px}.am-more p+*{margin-top:12px}.am-more p,.am-more li{text-wrap:pretty;overflow-wrap:anywhere}
.am-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;
// Colours that differ in lightness as well as in hue, and that are not those of a state
const LANES = ['var(--accent-text,light-dark(#4338ca,#a5b4fc))', 'light-dark(#b4450c,#fb9a4b)', 'light-dark(#0b7285,#45cbe0)', 'light-dark(#a21664,#f58ac4)', 'light-dark(#475569,#b6c2d2)'];

/** The width of a map's page, in pixels: a column holds a short sentence in three or four lines */
const column = n => Math.max(200, Math.floor(1240 / n));
const page_width = map => Math.max(1, list(map.stages).length) * column(Math.max(1, list(map.stages).length)) + 2 * PAD;

function html(map) {
    const stages = list(map.stages), n = Math.max(1, stages.length), col = column(n), w = page_width(map);
    const goals = list(map.lanes).filter(l => l.kind === 'milestone'), lanes = list(map.lanes).filter(l => l.kind !== 'milestone');
    const items = t => str(t).replace(/ (?=[€%:;!?»])|(?<=[0-9]) (?=[0-9]{3})/g, '\u00a0').split('\n').map(x => x.trim()).filter(Boolean);
    const reached = stages.map((_, i) => goals.flatMap(l => items(list(l.cells)[i])));
    let up = 0;
    const level = reached.map(g => (g.length ? ++up : up)), h = LOW + up * STEP + 14, x = i => PAD + i * col, y = i => h - LOW - level[i] * STEP;
    let line = `M0 ${h - LOW}`;
    reached.forEach((g, i) => { if (g.length) line += `L${x(i) - STEP - 12} ${y(i) + STEP}L${x(i) - 12} ${y(i)}`; });      // it rises just before the stage
    line += `H${w}`;
    const dots = reached.map((g, i) => (g.length ? `<circle cx="${x(i) + 11}" cy="${y(i)}" r="11" fill="var(--m-on)" stroke="var(--m-mass)" stroke-width="5"/>` : `<circle cx="${x(i) + 7}" cy="${y(i)}" r="7" fill="var(--m-edge)"/>`)).join('');
    // The title stands on the steps below it
    const under = Math.max(1, Math.round(n * 0.6)), clear = LOW + (level[under - 1] || 0) * STEP + 48;
    const phases = [];
    if (list(map.phases).some(Boolean)) stages.forEach((_, i) => { const p = str(map.phases[i]), last = phases[phases.length - 1]; if (last && last.p === p) last.span++; else phases.push({ p, span: 1 }); });

    const lane = (l, k) => {
        const cells = stages.map((_, i) => items(list(l.cells)[i])), on = cells.map((c, i) => (c.length ? i : -1)).filter(i => i >= 0);
        if (!on.length) return '';
        const from = on[0], to = on[on.length - 1];
        return `<section class="am-cols" style="--c:${LANES[k % LANES.length]};--from:${from + 1}"><h2>${esc(l.name)}</h2>${cells.slice(from, to + 1).map((c, i) => `<div class="am-cell${c.length ? ' on' : ''}${from + i < to ? ' go' : ''}" style="grid-column:${from + i + 1}">${c.length ? `<span class="am-sr">${esc(stages[from + i])}: </span>` : ''}${c.map(p => `<p>${esc(p)}</p>`).join('')}</div>`).join('')}</section>`;
    };
    const prose = text => {
        let out = '', open = false;
        for (const t of items(text)) {
            const item = /^[-*] /.test(t);
            if (item !== open) { out += item ? '<ul>' : '</ul>'; open = item; }
            out += item ? `<li>${esc(t.slice(2))}</li>` : `<p>${esc(t)}</p>`;
        }
        return out + (open ? '</ul>' : '');
    };
    const sections = list(map.sections);
    return `<article class="am-page" style="width:${w}px;--n:${n}">
<header class="am-hero"><div class="am-say" style="width:${PAD + under * col}px;padding:64px 60px ${clear}px ${PAD}px"><h1>${esc(map.title)}</h1>${map.description ? `<p>${esc(map.description)}</p>` : ''}</div>
<div class="am-climb" style="height:${h}px"><svg aria-hidden="true" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${line}V${h}H0Z" fill="var(--m-mass)"/><path d="${line}" fill="none" stroke="var(--m-edge)" stroke-width="6" stroke-linejoin="round"/>${dots}</svg>${reached.map((g, i) => (g.length ? `<div class="am-up" style="left:${x(i)}px;top:${y(i) + 20}px;width:${col - 22}px"><span class="am-sr">${esc(stages[i])}: </span>${g.map(esc).join('<br>')}</div>` : '')).join('')}</div></header>
<div class="am-heads">${phases.length ? `<div class="am-cols am-phases">${phases.map(p => `<div style="grid-column:span ${p.span}">${esc(p.p)}</div>`).join('')}</div>` : ''}<ol class="am-cols">${stages.map((s, i) => `<li><b>${i + 1}</b><h2>${esc(s)}</h2></li>`).join('')}</ol></div>
<div class="am-lanes">${lanes.map(lane).join('\n')}</div>
${sections.length ? `<div class="am-more" style="grid-template-columns:repeat(${Math.min(3, sections.length)},minmax(0,1fr))">${sections.map(s => `<section><h2>${esc(s.title)}</h2>${prose(s.text)}</section>`).join('')}</div>` : ''}
</article>`;
}

/** Shows the map in an element, as wide as the element; a button, or a click on the map, brings it to its full size and back */
function mount(root, map, words) {
    const W = words_of(words);
    if (!document.getElementById('awa-map-css')) { const s = document.createElement('style'); s.id = 'awa-map-css'; s.textContent = CSS; document.head.append(s); }
    root.classList.add('awa-map');
    root.innerHTML = `<div class="am-bar"><button type="button" class="am-size" aria-pressed="false">${esc(W.full_size)}</button></div><div class="am-sheet" tabindex="0" role="region" aria-label="${esc(W.map)}">${html(map)}</div>`;
    const sheet = root.querySelector('.am-sheet'), page = sheet.firstElementChild, button = root.querySelector('.am-size'), w = page_width(map);
    let full = false, scale = 1;
    const fit = () => {
        const whole = sheet.clientWidth / w;
        button.hidden = whole >= 1; scale = full && whole < 1 ? 1 : whole;
        if (scale > 0) page.style.zoom = scale;
    };
    const turn = (px, py) => {                                     // px, py: the point of the page to keep in view, unscaled
        full = !full; button.setAttribute('aria-pressed', String(full)); fit();
        sheet.scrollTo(px * scale - sheet.clientWidth / 2, py * scale - sheet.clientHeight / 2);
    };
    button.onclick = () => turn(0, 0);
    page.onclick = e => {
        if (button.hidden || String(getSelection())) return;
        const box = page.getBoundingClientRect(); turn((e.clientX - box.left) / box.width * w, (e.clientY - box.top) / box.width * w);
    };
    new ResizeObserver(fit).observe(sheet); fit();
}

const api = { from_journey, html, mount, in_order, WORDS, LANES };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else window.AWA_MAP = api;
})();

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
