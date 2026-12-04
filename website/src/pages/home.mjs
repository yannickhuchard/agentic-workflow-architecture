// Home (boards 15, 15a to 15c, 20): the pinned 3D workflow, what AWA fixes, three layers, proof from the record,
// the examples, use it, compliance, community.
import { esc, ic, inline, LOGO } from '../lib/html.mjs';
import { MCP } from '../lib/layout.mjs';
import { copyField, jsonHtml, exampleCard, viewUrl, sectionHead, codeCopy, logoTile } from '../lib/components.mjs';

const KEY_BLOCKS = [1, 3, 7];

export function sceneStrings(c) {
  const t = c.t, s = {};
  for (const k of ['system', 'agent', 'person']) { s[`layer.${k}`] = t(`scene.layer.${k}`); s[`word.${k}`] = t(`scene.word.${k}`); }
  c.data.examples['electricity-onboarding'].stageNames.forEach((n, i) => { s[`stage.${i}`] = t(`scene.stages`)[i]; });
  t('scene.blocks').forEach((n, i) => { s[`block.${i}`] = n; });
  return s;
}

export function contractCard(c, cls = 'card-float', id = 'contract') {
  const t = c.t, V = c.data.examples['electricity-onboarding'].verify;
  const post = V.post.map((p, k) => `<div class="ck">${ic('check', 16)}<span><span>${esc(t('home.contract.post')[k] || p.name)}</span><code>${esc(p.expression)}</code></span></div>`).join('');
  const chips = [c.fill(t('home.contract.attempts'), { n: c.num(V.budgets.max_attempts) }), c.duration(c.iso(V.budgets.max_duration)), c.fill(t('home.contract.toolCalls'), { n: c.num(V.budgets.max_tool_calls) })];
  return `<div class="${cls}" id="${id}" aria-hidden="true"><span class="t">${esc(c.fill(t('home.contract.title'), { activity: t('scene.blocks')[1] }))}</span>${post}
<div class="chips">${chips.map((x) => `<span class="chip">${esc(x)}</span>`).join('')}<span class="chip w">${esc(t('home.contract.else'))}</span></div></div>`;
}

export function homePage(c) {
  const t = c.t, D = c.data, E = D.examples['electricity-onboarding'];
  const H = 'home';
  const pr = (k) => t(`${H}.proof.${k}`);
  const stat = (id, k) => {
    const X = D.examples[id];
    const subs = {
      goal: c.fill(t(`examples.${id}.statGoal`), { left: c.num(X.ends.abandoned), stalled: c.num(X.ends.stalled), journeys: c.num(X.journeys.length) }),
      auto: c.fill(t('home.proofs.autoSub'), { n: c.num(X.auto[1] - X.auto[0]) }),
      contract: c.fill(t('home.proofs.contractSub'), { n: c.num(X.contract[1] - X.contract[0]) }),
      tools: c.fill(t('home.proofs.toolsSub'), { n: c.num(X.toolFail[0]), pct: c.pct(X.toolFailRate, 1) }),
      cost: c.fill(t('home.proofs.costSub'), { n: c.num(X.cost.n), tokens: c.num(X.inputTokens) }),
    };
    const value = { goal: c.of(X.goal), auto: c.of(X.auto), contract: c.of(X.contract), tools: c.num(X.tools), cost: c.money(X.cost.value, X.currency) }[k];
    const count = { goal: X.goal, auto: X.auto, contract: X.contract, tools: [X.tools, 0], cost: [X.cost.value, -1] }[k];
    return `<div class="stat"><b${k === 'goal' ? ' class="ok"' : ''} data-count="${count.join(',')}" data-currency="${X.currency}">${esc(value)}</b><span>${esc(t(`${H}.proofs.${k === 'goal' ? `goal.${id}` : k}`))}</span><small>${esc(subs[k])}</small></div>`;
  };
  const tabs = ['electricity-onboarding', 'life-insurance-savings', 'claims'];
  const M = E.moment;

  const principle = `<div class="principle" id="principle"><span class="eyebrow">${esc(t(`${H}.principle.eyebrow`))}</span><h2 id="fixes">${esc(t(`${H}.principle.h2`))}</h2><p class="lead">${esc(t(`${H}.principle.sub`))}</p>
${[1, 2, 3].map((n) => `<div class="beat" data-beat="${n}"><span class="n" aria-hidden="true">${n}</span><div><h3>${esc(t(`${H}.principle.b${n}t`))}</h3><p>${esc(t(`${H}.principle.b${n}d`))}</p><span class="refs">${esc(t(`${H}.principle.b${n}r`))}</span></div></div>`).join('')}</div>`;

  const hero = `<div class="pin" id="pin"><div class="stage dark" id="stage">
<div class="bgl"></div>
<div class="hero-text" id="hero">
<span class="pill"><b>${esc(t(`${H}.hero.pill`))}</b><span>${esc(c.fill(t(`${H}.hero.pill2`), { version: D.spec.version, n: c.num(D.spec.impl.filter((x) => x.all).length) }))}</span></span>
<h1 class="h1"><span>${esc(t(`${H}.hero.h1a`))}</span><span>${esc(t(`${H}.hero.h1b`))}</span><span class="g">${esc(t(`${H}.hero.h1c`))}</span><span class="g">${esc(t(`${H}.hero.h1d`))}</span></h1>
<p class="lead">${esc(t(`${H}.hero.sub`))}</p>
<p class="hint">${inline(t(`${H}.hero.mcp`))}</p>
${copyField(c, MCP, t('common.copyAddress'))}
<div class="row"><a class="btn s" href="${c.url('/examples/electricity-onboarding')}#film">${ic('play', 16)}<span>${esc(c.fill(t(`${H}.hero.film`), { length: c.filmLength(E.filmMs) }))}</span></a><a class="btn g" href="${c.url('/spec')}"><span>${esc(t(`${H}.hero.spec`))}</span>${ic('arrow', 16)}</a></div></div>
<div class="scene" id="scene"><div class="poster" aria-hidden="true">${c.posters.rest}</div><canvas aria-hidden="true"></canvas><div class="ov" aria-hidden="true"></div>
<p class="sr">${esc(t('scene.caption'))}</p></div>
<template id="more-posters">${c.posters.zoom}${c.posters.flat}</template>
<div class="scrim"></div>
${contractCard(c)}
${principle}
<div class="rail" id="rail" aria-hidden="true"><i></i></div>
<button type="button" class="btn s inside" id="inside">${ic('arrow', 16)}<span>${esc(t(`${H}.run.inside`))}</span></button>
<div class="runview" id="runview" role="region" aria-label="${esc(t(`${H}.run.label`))}"><div class="bar"><span class="crumb"><b>AWA</b></span><span class="crumb">${esc(t(`${H}.run.journeys`))}</span><span class="crumb">${esc(E.heroRun.journey)}</span><span class="crumb">${esc(E.heroRun.customer)}</span><span class="crumb on">${esc(E.heroRun.run)}</span>
<span class="acts"><a class="btn sm s" href="${viewUrl(c, E, 'journey.html', E.heroRun.hash)}" target="_blank" rel="noopener" id="run-open"><span>${esc(t(`${H}.run.open`))}</span>${ic('ext', 14)}</a><button type="button" class="btn sm s" id="back">${ic('back', 14)}<span>${esc(t(`${H}.run.back`))}</span></button></span></div>
<div class="head2"><h2>${esc(E.heroRun.run)}</h2><p>${esc(c.fill(t(`${H}.run.serving`), { stage: t('scene.stages')[1], journey: E.heroRun.journey, customer: E.heroRun.customer }))}</p></div></div>
<div class="proof" id="proof"><span class="from">${esc(pr('from'))}</span><span><b>${esc(c.of(E.goal))}</b>${esc(pr('a'))}</span><span><b>${esc(c.of(E.auto))}</b>${esc(pr('b'))}</span><span><b>${esc(c.num(E.injected))}</b>${esc(pr('c'))}</span>
<button type="button" class="pause" id="pause" aria-pressed="false">${ic('pause', 14)}<span>${esc(t('common.pause'))}</span></button></div>
</div></div>`;

  const code = `<section class="s first" aria-labelledby="fixes-code"><div class="wrap split">
<div class="stack lg rv"><span class="eyebrow">${esc(t(`${H}.code.eyebrow`))}</span><h2 class="h2s" id="fixes-code">${esc(t(`${H}.code.h2`))}</h2><p class="muted">${esc(t(`${H}.code.p`))}</p>
<a class="btn g" href="${c.url('/how-it-works')}"><span>${esc(t(`${H}.code.more`))}</span>${ic('arrow', 16)}</a></div>
<div class="rv"><div class="code-block"><pre class="json" tabindex="0" aria-label="${esc(t(`${H}.code.label`))}"><code><span class="c">// ${esc(c.fill(t(`${H}.code.comment`), { activity: E.verify.activity }))}</span>
${jsonHtml(E.contractJson)}</code></pre></div>
<p class="caption">${ic('check', 14)}<span>${esc(c.fill(t(`${H}.code.caption`), { of: c.of(E.contract) }))}</span></p></div></div></section>`;

  const art = {
    w: `<svg viewBox="0 0 320 150" aria-hidden="true">${c.posters.rest.replace(/^<svg[^>]*>/, '<svg x="10" y="-6" width="300" height="162" viewBox="0 0 880 770">').replace(/(id="|url\(#|href="#)rest-/g, '$1mini-')}</svg>`,
    j: `<svg viewBox="0 0 320 150" aria-hidden="true"><path d="M30 118 L68 96 L104 108 L140 76 L176 72 L212 52 L250 46" fill="none" stroke="#34d399" stroke-width="3"/>${[[30, 118], [68, 96], [104, 108], [140, 76], [176, 72], [212, 52], [250, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#0b0f19" stroke="#34d399" stroke-width="3"/>`).join('')}<path d="M30 130 Q100 128 140 118 T250 96" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 5"/><text x="30" y="146" fill="#a3acb9" font-size="11" font-family="Inter, sans-serif">${esc(t(`${H}.layers.moodArt`))}</text></svg>`,
    t: `<svg viewBox="0 0 320 150" aria-hidden="true"><rect x="30" y="52" width="88" height="44" rx="8" fill="#1e293b" stroke="#c084fc" stroke-width="1.5"/><text x="42" y="70" fill="#c084fc" font-size="9" font-weight="700" letter-spacing=".08em" font-family="Inter, sans-serif">${esc(t('scene.word.agent').toUpperCase())}</text><text x="42" y="86" fill="#f8fafc" font-size="12" font-weight="600" font-family="Inter, sans-serif">${esc(t(`${H}.layers.trustArt1`))}</text><path d="M118 74 H150" stroke="#ff6b6d" stroke-width="2" stroke-dasharray="4 4"/><path d="M158 64 L168 74 L158 84 L148 74 Z" fill="none" stroke="#ff6b6d" stroke-width="2"/><path d="M168 74 C190 74 190 36 214 36" fill="none" stroke="#fbbf24" stroke-width="2"/><path d="M168 74 C190 74 190 112 214 112" fill="none" stroke="#8b95a5" stroke-width="2"/><rect x="214" y="16" width="92" height="40" rx="8" fill="#281e08" stroke="#fbbf24" stroke-width="1.5"/><text x="224" y="32" fill="#fbbf24" font-size="9" font-weight="700" letter-spacing=".08em" font-family="Inter, sans-serif">${esc(t('scene.word.person').toUpperCase())}</text><text x="224" y="47" fill="#f8fafc" font-size="11.5" font-weight="600" font-family="Inter, sans-serif">${esc(t(`${H}.layers.trustArt2`))}</text><rect x="214" y="94" width="92" height="40" rx="8" fill="#111827" stroke="#8b95a5" stroke-width="1.5"/><text x="224" y="110" fill="#a3acb9" font-size="9" font-weight="700" letter-spacing=".08em" font-family="Inter, sans-serif">${esc(t(`${H}.layers.trustArt3`).toUpperCase())}</text><text x="224" y="125" fill="#cbd5e1" font-size="11" font-family="Inter, sans-serif">${esc(t(`${H}.layers.trustArt4`))}</text></svg>`,
  };
  const layers = `<section class="s" id="layers" aria-labelledby="layers-h"><div class="wrap">${sectionHead(c, { eyebrow: t(`${H}.layers.eyebrow`), h2: t(`${H}.layers.h2`), p: t(`${H}.layers.sub`), id: 'layers-h' })}
<div class="grid3">${[['w', 'flow', 'workflows'], ['j', 'route', 'journeys'], ['t', 'shield', 'trust']].map(([k, icon, anchor], n) => `<div class="card layer-card rv"><div class="art">${art[k]}</div><div class="in"><h3><span class="c-${k}">${ic(icon, 22)}</span>${esc(t(`${H}.layers.${k}`))}</h3><p>${esc(t(`${H}.layers.${k}d`))}</p>
<ul class="checks">${t(`${H}.layers.${k}l`).map((x) => `<li>${ic('check', 14)}<span>${esc(x)}</span></li>`).join('')}</ul>
<a class="btn g more" href="${c.url('/how-it-works')}#${anchor}"><span>${esc(t(`${H}.layers.${k}`))}<span class="sr">: ${esc(t(`${H}.layers.more`))}</span></span>${ic('arrow', 16)}</a></div></div>`).join('')}</div></div></section>`;

  const proofs = `<section class="s tint" id="proofs" aria-labelledby="proofs-h"><div class="wrap">${sectionHead(c, { eyebrow: t(`${H}.proofs.eyebrow`), h2: t(`${H}.proofs.h2`), p: t(`${H}.proofs.sub`), id: 'proofs-h' })}
<div class="tabs" role="tablist" aria-label="${esc(t(`${H}.proofs.tabs`))}">${tabs.map((id, k) => `<button type="button" role="tab" id="tab-${id}" aria-controls="panel-${id}" aria-selected="${k === 0}" tabindex="${k === 0 ? 0 : -1}">${esc(t(`examples.${id}.name`))}</button>`).join('')}</div>
${tabs.map((id, k) => `<div role="tabpanel" id="panel-${id}" aria-labelledby="tab-${id}" tabindex="0"${k ? ' hidden' : ''}><div class="stats rv" data-countup>${['goal', 'auto', 'contract', 'tools', 'cost'].map((s) => stat(id, s)).join('')}</div>
<p class="note">${ic('doc', 14)}<span>${inline(c.fill(t(`${H}.proofs.note`), { file: `${D.examples[id].dir}/journeys.json` }))}</span></p></div>`).join('')}
<div class="moment rv"><span class="when">${esc(M.when)}</span><span class="kind">${esc(t(`${H}.proofs.guardrail`))}</span><p>${esc(c.fill(t(`${H}.proofs.moment`), { tool: M.tool, activity: M.activity, person: (M.person || '').split(',')[0], role: t(`${H}.proofs.role`) }))}</p><a class="btn sm s" href="${viewUrl(c, E, 'journey.html', M.hash)}" target="_blank" rel="noopener"><span>${esc(t(`${H}.proofs.openMoment`))}<span class="sr"> (${esc(t('common.newTab'))})</span></span>${ic('ext', 14)}</a></div>
</div></section>`;

  const examples = `<section class="s" id="examples" aria-labelledby="examples-h"><div class="wrap"><div class="head-row">${sectionHead(c, { eyebrow: t(`${H}.examples.eyebrow`), h2: t(`${H}.examples.h2`), p: t(`${H}.examples.sub`), id: 'examples-h' })}<a class="btn g" href="${c.url('/examples')}"><span>${esc(t(`${H}.examples.all`))}</span>${ic('arrow', 16)}</a></div>
<div class="grid3">${tabs.map((id, k) => exampleCard(c, id, k)).join('')}</div></div></section>`;

  const assistants = ['claude', 'chatgpt', 'lechat', 'claudecode', 'cursor'];
  const use = `<section class="s" id="use" aria-labelledby="use-h"><div class="wrap">${sectionHead(c, { eyebrow: t(`${H}.use.eyebrow`), h2: t(`${H}.use.h2`), p: t(`${H}.use.sub`), id: 'use-h' })}
<div class="use"><div class="card mcp rv"><div class="mcp-title">${logoTile()}<h3>${esc(t('use.mcp.title'))}</h3><span class="chip ok">${esc(t('use.mcp.hosted'))}</span></div>
${copyField(c)}
<div class="tabs" role="tablist" aria-label="${esc(t('use.mcp.tabs'))}">${assistants.map((a, k) => `<button type="button" role="tab" id="htab-${a}" aria-controls="hpanel-${a}" aria-selected="${k === 0}" tabindex="${k === 0 ? 0 : -1}" data-assistant="${a}">${esc(t(`use.assistants.${a}.name`))}</button>`).join('')}</div>
${assistants.map((a, k) => `<div role="tabpanel" id="hpanel-${a}" aria-labelledby="htab-${a}"${k ? ' hidden' : ''}><ol class="steps">${t(`use.assistants.${a}.steps`).map((s) => `<li><span>${inline(s)}</span></li>`).join('')}</ol></div>`).join('')}
<a class="btn sm g more-assistants" href="${c.url('/use')}#mcp"><span>${esc(t(`${H}.use.more`))}</span>${ic('arrow', 15)}</a>
<div class="toolgrid" aria-label="${esc(t('use.mcp.toolsTitle'))}">${D.tools.map((x) => `<code>${x.name}</code>`).join('')}</div>
<p class="hint">${ic('shield', 14)} ${inline(c.fill(t('use.mcp.sim'), { privacy: c.url('/privacy') }))}</p></div>
<div class="side"><div class="card rv"><div class="t"><h3>${ic('plug', 18)}${esc(t('use.plugin.title'))}</h3><small>${esc(t('use.plugin.where'))}</small></div>${codeCopy(c, '/plugin marketplace add yannickhuchard/agentic-workflow-architecture\n/plugin install awa@agentic-workflow-architecture')}</div>
<div class="card rv"><div class="t"><h3>${ic('spark', 18)}${esc(t('use.skill.title'))}</h3><small>${esc(t('use.skill.where'))}</small></div>${codeCopy(c, 'npx skills add yannickhuchard/agentic-workflow-architecture --skill agentic-workflow-architecture')}</div>
<div class="card rv"><div class="t"><h3>${ic('term', 18)}${esc(t('use.sdk.title'))}</h3><small>${esc(t('use.sdk.where'))}</small></div>${codeCopy(c, 'git clone https://github.com/yannickhuchard/agentic-workflow-architecture\ncd agentic-workflow-architecture/sdk/typescript && npm ci && npm run build && npm link')}<p class="warn">${esc(t('use.sdk.v2'))}</p></div></div></div></div></section>`;

  const provisions = [0, 2, 4, 5, 6].map((k) => t('compliance.rows')[k]);
  const compliance = `<section class="s" id="compliance" aria-labelledby="compliance-h"><div class="wrap comp"><div class="stack lg rv"><span class="eyebrow">${esc(t(`${H}.compliance.eyebrow`))}</span><h2 class="h2s" id="compliance-h">${esc(t(`${H}.compliance.h2`))}</h2><p class="muted">${esc(t(`${H}.compliance.sub`))}</p>
<div class="chips"><span class="chip w">EU AI Act 2024/1689</span><span class="chip">NIST AI RMF 1.0</span><span class="chip">ISO/IEC 42001:2023</span></div>
<div class="row"><a class="btn s" href="${c.url('/compliance')}">${esc(t(`${H}.compliance.cta`))}</a><a class="btn g" href="/downloads/electricity-onboarding/evidence-report.html" target="_blank" rel="noopener"><span>${esc(t(`${H}.compliance.report`))}<span class="sr"> (${esc(t('common.newTab'))})</span></span>${ic('ext', 16)}</a></div></div>
<div class="card rv"><div class="table-wrap" tabindex="0" role="region" aria-label="${esc(t('compliance.tableLabel'))}"><table class="prov"><thead><tr><th scope="col">${esc(t('compliance.cols.provision'))}</th><th scope="col">${esc(t('compliance.cols.asks'))}</th><th scope="col">${esc(t('compliance.cols.records'))}</th><th scope="col">${esc(t('compliance.cols.part'))}</th></tr></thead>
<tbody>${provisions.map((r) => `<tr><td>${esc(r[0])}</td><td><b>${esc(r[1])}</b></td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</tbody></table></div></div></div></section>`;

  const community = `<section class="s" id="community" aria-labelledby="community-h"><div class="wrap"><div class="head-row">${sectionHead(c, { eyebrow: t(`${H}.community.eyebrow`), h2: t(`${H}.community.h2`), p: t(`${H}.community.sub`), id: 'community-h' })}<div class="row"><a class="btn s" href="${c.url('/community/governance')}">${esc(t(`${H}.community.cta1`))}</a><a class="btn p" href="${c.url('/community')}#maintain">${esc(t(`${H}.community.cta2`))}</a></div></div>
${communityStats(c)}
${roadmap(c)}</div></section>`;

  return {
    kind: 'home', section: null, title: 'AWA', description: t(`${H}.hero.sub`),
    strings: { scene: sceneStrings(c), posters: c.anchors, keyBlocks: KEY_BLOCKS },
    body: hero + code + layers + proofs + examples + use + compliance + community,
  };
}

export function communityStats(c) {
  const t = c.t, D = c.data;
  const items = [
    [D.spec.version, c.fill(t('community.stats.spec'), { n: c.num(D.spec.sections.length) }), t(D.spec.state === 'draft' ? 'community.stats.specDraft' : 'community.stats.specReleased')],
    [c.num(D.spec.levels.length), t('community.stats.levels'), t('community.stats.levelsSub')],
    [c.num(D.spec.impl.filter((x) => x.all).length), t('community.stats.impl'), D.spec.impl.filter((x) => x.all).map((x) => x.name.replace(/ \(.*\)/, '')).join(t('common.and'))],
    [c.num(D.proposals.length), t('community.stats.aep'), c.fill(t('community.stats.aepSub'), { first: D.proposals[0].n, last: D.proposals[D.proposals.length - 1].n })],
    ['Apache 2.0', t('community.stats.licence'), t('community.stats.licenceSub')],
  ];
  return `<div class="grid5 rv">${items.map(([v, l, s]) => `<div class="stat"><b>${esc(v)}</b><span>${esc(l)}</span><small>${esc(s)}</small></div>`).join('')}</div>`;
}

export function roadmap(c) {
  const t = c.t, D = c.data;
  const steps = t('community.roadmap.steps');
  return `<div class="card roadmap rv"><div class="t"><h3>${esc(t('community.roadmap.title'))}</h3><span class="muted">${esc(c.fill(t('community.roadmap.status'), { date: c.date(D.roadmap.date) }))}</span></div>
<ol>${D.roadmap.steps.map((s, k) => { const [title, state, note] = steps[k]; return `<li class="${state}"><span class="n" aria-hidden="true">${s.n}</span><b>${esc(title)}</b><span class="state">${esc(t(`community.roadmap.states.${state}`))}</span><small>${esc(note)}</small></li>`; }).join('')}</ol></div>`;
}
