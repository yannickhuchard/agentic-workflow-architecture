// Examples: the index, and one page per example (board 17): the film, the journey at a glance, the measures,
// what to change first, the blueprint, the dossier, the live views, and how to plug it into one's own systems.
import { esc, ic, inline } from '../lib/html.mjs';
import { exampleCard, pageHead, viewUrl, picture, sectionHead, githubFile, githubTree, codeCopy } from '../lib/components.mjs';

// insurance first, then retail and the driverless ride
export const EXAMPLE_IDS = ['claims', 'retail-omnichannel', 'autonomous-ride', 'life-insurance-savings', 'electricity-onboarding'];

export function examplesIndex(c) {
  const t = c.t, X = 'examples.index';
  const others = t(`${X}.others`);
  return {
    kind: 'examples', section: 'examples', title: t('nav.examples'), description: t(`${X}.description`), solidHeader: true,
    body: `${pageHead(c, { crumbs: [[t('nav.examples'), '']], h1: t(`${X}.h1`), lead: t(`${X}.lead`) })}
<div class="wrap"><div class="grid3">${EXAMPLE_IDS.map((id, k) => exampleCard(c, id, k)).join('')}</div></div>
<section class="s" aria-labelledby="shelf-h"><div class="wrap split"><div class="stack lg">${sectionHead(c, { eyebrow: t(`${X}.shelf.eyebrow`), h2: t(`${X}.shelf.h2`), p: t(`${X}.shelf.p`), id: 'shelf-h' })}</div>
<div class="kv">${t(`${X}.shelf.items`).map(([b, s]) => `<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('')}</div></div></section>
<section class="s" aria-labelledby="others-h"><div class="wrap">${sectionHead(c, { h2: t(`${X}.othersH`), p: t(`${X}.othersP`), id: 'others-h' })}
<div class="grid3">${others.map(([dir, name, desc]) => `<a class="lcard" href="${githubTree(`examples/${dir}`)}" rel="noopener"><span class="t">${esc(name)}${ic('ext', 15)}</span><p>${esc(desc)}</p><code>examples/${esc(dir)}</code></a>`).join('')}</div></div></section>`,
  };
}

function find(E, name) {
  for (const [j, J] of E.story.journeys.entries()) { const i = J.instances.findIndex((x) => x.name === name); if (i >= 0) return { j, i, J, I: J.instances[i] }; }
  return { j: 0, i: 0, J: E.story.journeys[0], I: E.story.journeys[0].instances[0] };
}

export function examplePage(c, id) {
  const t = c.t, D = c.data, E = D.examples[id], X = `examples.${id}`, P = 'examples.page';
  const name = t(`${X}.name`);
  const dossiers = D.dossiers[id] || [];
  const film = find(E, E.filmCustomer);
  const blue = find(E, t(`${X}.blueprintCustomer`));
  const runIdx = Math.max(0, blue.I.runs.length > 1 ? 1 : 0);
  const pdf = dossiers[0] && dossiers[0].files.pdf;

  const chips = t(`${X}.chips`).map((x, k) => `<span class="chip${k ? ' w' : ''}">${esc(c.fill(x, { workflows: c.num(E.workflows), stages: c.num(E.stages), subjects: c.num(E.subjects), runs: c.num(E.runs), journeys: c.num(E.journeys.length), instances: c.num(E.instances) }))}</span>`).join('');
  const actions = `<a class="btn s" href="${viewUrl(c, E)}" target="_blank" rel="noopener"><span>${esc(t('common.openLive'))}<span class="sr"> (${esc(t('common.newTab'))})</span></span>${ic('ext', 16)}</a>`
    + (pdf ? `<a class="btn p" href="/downloads/${id}/${pdf.file}" download>${ic('down', 16)}<span>${esc(c.fill(t('common.dossierPdf'), { size: c.bytes(pdf.bytes) }))}</span></a>` : (dossiers.length ? `<a class="btn p" href="#dossier">${esc(t(`${P}.dossierOpen`))}${ic('arrow', 16)}</a>` : `<a class="btn p" href="#replay">${esc(t(`${X}.replay`))}${ic('arrow', 16)}</a>`));

  // the film: a poster and a button; the journey view loads only when asked, and tells the film
  const filmSrc = viewUrl(c, E, 'journey.html', `#story/${film.j}/${film.i}/0/0`);
  const filmBlock = `<section class="block" id="film" aria-labelledby="film-h"><h2 class="sr" id="film-h">${esc(t(`${P}.film`))}</h2>
<div class="film" data-film="${esc(filmSrc)}" data-title="${esc(c.fill(t(`${P}.filmTitle`), { name }))}">${picture(c, `film-${E.image}`, '', { w: 1600, h: 1000 })}
<div class="go"><button type="button" class="btn p" data-film-start>${ic('play', 20)}<span>${esc(c.fill(t(`${P}.watch`), { length: c.filmLength(E.filmMs), customer: E.filmCustomer }))}</span></button><small>${esc(t(`${P}.filmNote`))}</small></div></div>
<div class="film-meta"><span>${esc(t(`${P}.filmDrawn`))}</span><span>${esc(t(`${P}.filmKeys`))}</span></div></section>`;

  // the journey at a glance: each customer, how far they went, how it ended
  const endLabel = (r) => {
    if (r.kind === 'completed') return r.goals > 1 && r.reached === r.goals ? t(`${P}.ends.allGoals`) : r.reached ? t(`${P}.ends.goal`) : t(`${P}.ends.completed`);
    if (r.kind === 'stalled') return c.fill(t(`${P}.ends.stalled`), { stage: r.lastName });
    if (r.kind === 'abandoned') return c.fill(t(`${P}.ends.left`), { stage: r.lastName });
    return c.fill(t(`${P}.ends.active`), { stage: r.lastName });
  };
  const glance = `<section class="block" id="glance" aria-labelledby="glance-h"><div class="card glance"><div class="t"><h2 id="glance-h">${esc(t(`${P}.glance`))}</h2><span>${esc(c.fill(t(`${P}.glanceSub`), { stages: c.num(E.stages), names: E.journeys.join(' · '), from: c.date(E.period[0]), to: c.date(E.period[1]) }))}</span></div>
${E.glance.map((J) => `<div class="table-wrap" tabindex="0" role="region" aria-label="${esc(J.name)}"><table><caption class="sr">${esc(J.name)}</caption><thead><tr><th scope="col">${esc(t(`${P}.who`))}</th><th scope="col">${E.glance.length > 1 ? `<span lang="en">${esc(J.name)}</span>: ` : ''}<span class="stg"${c.lang !== 'en' ? ' lang="en"' : ''}>${esc(J.stages.join(' · '))}</span></th><th scope="col">${esc(t(`${P}.ended`))}</th></tr></thead>
<tbody>${J.rows.map((r) => `<tr><td>${esc(r.name)}</td><td class="bar"><svg viewBox="0 0 400 14" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="6" width="400" height="2" fill="currentColor" opacity=".12"/><rect x="0" y="5" width="${Math.round(r.progress * 392)}" height="4" rx="2" fill="${r.kind === 'completed' ? '#10b981' : r.kind === 'stalled' ? '#fbbf24' : '#8b95a5'}"/></svg><span class="sr">${esc(c.fill(t(`${P}.reachedStage`), { stage: r.lastName }))}</span></td><td><span class="end ${r.kind}">${esc(endLabel(r))}</span></td></tr>`).join('')}</tbody></table></div>`).join('')}
</div></section>`;

  // measures, each with its count
  const goalPair = E.allGoals[0] !== E.goal[0] || E.glance.some((J) => J.goals.length > 1) ? E.allGoals : E.goal;
  const tiles = [
    [t(`${X}.tileGoal`), c.of(goalPair), 'ok', t(goalPair[1] < 10 ? `${P}.few` : `${P}.rate`).replace('{pct}', c.pct(goalPair[0] / goalPair[1]))],
    [t(`${P}.tiles.auto`), c.of(E.auto), '', c.fill(t(`${P}.tiles.autoSub`), { n: c.num(E.auto[1] - E.auto[0]) })],
    [t(`${P}.tiles.contract`), c.of(E.contract), '', c.fill(t(`${P}.tiles.contractSub`), { n: c.num(E.contract[1] - E.contract[0]) })],
    [t(`${P}.tiles.wait`), E.humanWait ? c.duration(E.humanWait.value) : '—', 'w', E.humanWait ? c.fill(t(`${P}.tiles.waitSub`), { n: c.num(E.humanWait.n) }) : ''],
    [t(`${P}.tiles.mood`), E.mood ? c.signed(E.mood.value) : '—', '', E.moodMeasured[0] ? c.fill(t(`${P}.tiles.moodSub`), { pct: c.pct(E.moodMeasured[0] / E.moodMeasured[1]) }) : c.fill(t(`${P}.tiles.moodInferred`), { n: c.num(E.mood ? E.mood.n : 0) })],
    [t(`${P}.tiles.cost`), c.money(E.cost.value, E.currency, 3), '', c.fill(t(`${P}.tiles.costSub`), { n: c.num(E.cost.n) })],
  ];
  const measures = `<section class="block" id="measures" aria-labelledby="measures-h"><h2 class="sr" id="measures-h">${esc(t(`${P}.measures`))}</h2><div class="tiles">${tiles.map(([l, v, cls, s]) => `<div class="tile"><span>${esc(l)}</span><b${cls ? ` class="${cls}"` : ''}>${esc(v)}</b><small>${esc(s)}</small></div>`).join('')}</div>
<p class="note">${ic('doc', 14)}<span>${inline(c.fill(t(`${P}.measuresNote`), { file: E.recordPath }))}</span></p></section>`;

  // what to change first
  const effort = (n) => t(`${P}.effort`)[Math.max(0, Math.min(2, (n || 1) - 1))];
  const impact = (v) => t(`${P}.impact`)[v >= 1 ? 2 : v >= 0.5 ? 1 : 0];
  const en = c.lang !== 'en' ? ' lang="en"' : '';
  const recs = `<section class="block" id="recommendations" aria-labelledby="recs-h"><div class="split even"><div class="card pad"><div class="head-row"><div class="head"><h2 id="recs-h">${esc(t(`${P}.recs`))}</h2></div><span class="muted">${esc(c.fill(t(`${P}.recsSub`), { n: c.num(E.recs.total), rules: c.num(E.recs.rules) }))}</span></div>
<div class="recs">${E.recs.top.map((r, k) => `<div class="rec"><span class="n" aria-hidden="true">${k + 1}</span><h3${en}>${esc(r.title)}</h3><span class="chips"><span class="chip ${r.method === 'replay' ? 'i' : 'ok'}">${esc(r.method === 'replay' ? t(`${P}.byReplay`) : impact(r.impact))}</span><span class="chip">${esc(effort(r.effort))}</span></span><p${en}>${esc(r.finding)}</p></div>`).join('')}</div>
<a class="btn g" href="${viewUrl(c, E, 'journey.html', '#recommendations')}" target="_blank" rel="noopener"><span>${esc(t(`${P}.allRecs`))}<span class="sr"> (${esc(t('common.newTab'))})</span></span>${ic('ext', 16)}</a></div>
<figure class="shot">${picture(c, `recs-${E.image}`, t(`${P}.recsAlt`), { w: 1200, h: 750 })}<figcaption>${esc(t(`${P}.recsCaption`))}</figcaption></figure></div></section>`;

  // the blueprint of one customer's journey
  const blueprint = `<section class="block" id="blueprint" aria-labelledby="blue-h"><div class="head"><h2 id="blue-h">${esc(c.fill(t(`${P}.blueprint`), { customer: blue.I.name }))}</h2><p>${esc(t(`${P}.blueprintP`))}</p></div>
<figure class="shot">${picture(c, `blueprint-${E.image}`, c.fill(t(`${P}.blueprintAlt`), { customer: blue.I.name }), { w: 1600, h: 900 })}<figcaption><a href="${viewUrl(c, E, 'journey.html', `#story/${blue.j}/${blue.i}/0/999`)}" target="_blank" rel="noopener">${esc(c.fill(t(`${P}.blueprintOpen`), { customer: blue.I.name }))}<span class="sr"> (${esc(t('common.newTab'))})</span></a></figcaption></figure></section>`;

  // the dossier, or for claims the replay and the recipe
  const edLabel = (e) => (e.edition === 'professional' ? t(`${P}.professional`) : c.fill(t(`${P}.client`), { customer: blue.I.name }));
  // without a PDF there is no page count: the sentence that gives it goes
  const edText = (e) => { const x = t(e.edition === 'professional' ? `${P}.professionalP` : `${P}.clientP`); return e.pages ? c.fill(x, { pages: c.num(e.pages) }) : x.replace(/s*{pages}[^.]*.$/, ''); };
  const dossier = dossiers.length ? `<section class="block" id="dossier" aria-labelledby="dossier-h"><div class="split"><figure class="shot">${picture(c, `dossier-${E.image}`, t(`${P}.dossierAlt`), { w: 1200, h: 750 })}</figure>
<div class="stack lg"><span class="eyebrow">${esc(t(`${P}.dossierEyebrow`))}</span><h2 id="dossier-h">${esc(t(`${P}.dossierH`))}</h2><p class="muted">${esc(t(`${P}.dossierP`))}</p>
<div class="dl">${dossiers.map((e) => `<div class="ed"><div><b>${esc(edLabel(e))}</b><p>${esc(edText(e))}</p></div><div class="row">${['pdf', 'html', 'docx'].filter((f) => e.files[f]).map((f, k) => `<a class="btn sm ${k === 0 && e.edition === 'professional' ? 'p' : 's'}" href="/downloads/${id}/${e.files[f].file}"${f === 'html' ? ' target="_blank" rel="noopener"' : ' download'}>${ic(f === 'html' ? 'ext' : 'down', 15)}<span>${f.toUpperCase()}${f === 'pdf' ? ` ${esc(c.bytes(e.files[f].bytes))}` : ''}<span class="sr">, ${esc(edLabel(e))}</span></span></a>`).join('')}</div></div>`).join('')}</div></div></div></section>`
    : `<section class="block" id="replay" aria-labelledby="replay-h"><div class="split"><div class="stack lg"><span class="eyebrow">${esc(t(`${X}.replayEyebrow`))}</span><h2 id="replay-h">${esc(t(`${X}.replayH`))}</h2><p class="muted">${esc(t(`${X}.replayP`))}</p>
<div class="row"><a class="btn p" href="/views/replay?lang=${c.lang}" target="_blank" rel="noopener"><span>${esc(t(`${X}.replayOpen`))}<span class="sr"> (${esc(t('common.newTab'))})</span></span>${ic('ext', 16)}</a><a class="btn s" href="${githubFile('examples/claims-settlement/RECIPE.md')}" rel="noopener"><span>${esc(t(`${X}.recipe`))}</span>${ic('ext', 16)}</a></div></div>
<div class="kv">${t(`${X}.replayItems`).map(([b, s]) => `<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('')}</div></div></section>`;

  // the real views, loaded with this record
  const moment = id === 'electricity-onboarding' ? E.moment.hash : `#run/${blue.j}/${blue.i}/${runIdx}/0`;
  const live = [
    ['users', t(`${P}.live.atlas`), t(`${P}.live.atlasP`), viewUrl(c, E, 'journey.html', '#atlas/0/0/0/0')],
    ['route', c.fill(t(`${P}.live.story`), { customer: blue.I.name }), t(`${P}.live.storyP`), viewUrl(c, E, 'journey.html', `#story/${blue.j}/${blue.i}/0/999`)],
    ['flow', t(`${P}.live.run`), t(`${P}.live.runP`), viewUrl(c, E, 'journey.html', moment)],
    ['spark', t(`${P}.live.recs`), t(`${P}.live.recsP`), viewUrl(c, E, 'journey.html', '#recommendations')],
    ['chart', t(`${P}.live.measures`), t(`${P}.live.measuresP`), viewUrl(c, E, 'dashboard.html')],
  ];
  const liveBlock = `<section class="block" id="live" aria-labelledby="live-h">${sectionHead(c, { eyebrow: t(`${P}.liveEyebrow`), h2: t(`${P}.liveH`), p: t(`${P}.liveP`), id: 'live-h' })}
<div class="links-cards">${live.map(([icon, title, p, href]) => `<a class="lcard" href="${esc(href)}" target="_blank" rel="noopener"><span class="t"><span>${ic(icon, 16)} ${esc(title)}</span>${ic('ext', 15)}</span><p>${esc(p)}</p><code>${esc(href.replace(/\?.*?(#|$)/, '?…$1'))}</code><span class="sr">(${esc(t('common.newTab'))})</span></a>`).join('')}</div></section>`;

  // take it off the shelf
  const shelfItems = t(`${X}.shelf`);
  const shelf = `<section class="block" id="shelf" aria-labelledby="shelf-h"><div class="split"><div class="stack lg"><span class="eyebrow">${esc(t(`${P}.shelfEyebrow`))}</span><h2 id="shelf-h">${esc(t(`${P}.shelfH`))}</h2><p class="muted">${esc(t(`${P}.shelfP`))}</p>
${codeCopy(c, t(`${X}.clone`))}</div>
<div class="kv">${shelfItems.map(([b, s, href]) => `<div><b><a href="${esc(href.startsWith('/') ? href : href.endsWith('/') ? githubTree(href.slice(0, -1)) : githubFile(href))}"${href.startsWith('/') ? '' : ' rel="noopener"'}>${esc(b)}</a></b><span>${esc(s)}</span></div>`).join('')}</div></div></section>`;

  return {
    kind: 'example', section: 'examples', title: name, description: t(`${X}.lead`), solidHeader: true,
    strings: { filmLoading: t(`${P}.filmLoading`) },
    body: `${pageHead(c, { crumbs: [[t('nav.examples'), c.url('/examples')], [name, '']], h1: t(`${X}.h1`), lead: t(`${X}.lead`), actions, chips })}
<div class="wrap">${filmBlock}${glance}${measures}${recs}${blueprint}${dossier}${liveBlock}${shelf}</div>`,
  };
}
