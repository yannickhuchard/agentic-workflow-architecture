// Home: the promise and the film, the problems AWA solves, a conversation with an assistant, the install; then (boards 15,
// 15a to 15c, 20) the pinned 3D workflow, what AWA fixes, three layers, proof from the record,
// the examples, use it, compliance, community.
import { esc, ic, inline, LOGO } from '../lib/html.mjs';
import { MCP } from '../lib/layout.mjs';
import { copyField, jsonHtml, exampleCard, viewUrl, sectionHead, codeCopy, logoTile, picture } from '../lib/components.mjs';

const KEY_BLOCKS = [1, 3, 7];

/** The labels of the 3D scene: the layers, then the stages and blocks of one example ('scene': electricity, 'home.scene': claims) */
export function sceneStrings(c, P = 'scene') {
  const t = c.t, s = {};
  for (const k of ['system', 'agent', 'person']) { s[`layer.${k}`] = t(`scene.layer.${k}`); s[`word.${k}`] = t(`scene.word.${k}`); }
  t(`${P}.stages`).forEach((n, i) => { s[`stage.${i}`] = n; });
  t(`${P}.blocks`).forEach((n, i) => { s[`block.${i}`] = n; });
  return s;
}

/** The outcome contract of block 1 of the scene: Classify the request (electricity) or Assess damage (claims, on the home page) */
export function contractCard(c, cls = 'card-float', id = 'contract', ex = 'electricity-onboarding') {
  const t = c.t, V = c.data.examples[ex].verify, claims = ex === 'claims';
  const rows = claims
    ? [[t('home.claimsPost')[0], V.required.join(', ')], ...V.post.map((p, k) => [t('home.claimsPost')[k + 1] || p.name, p.expression])]
    : V.post.map((p, k) => [t('home.contract.post')[k] || p.name, p.expression]);
  const post = rows.map(([name, code]) => `<div class="ck">${ic('check', 16)}<span><span>${esc(name)}</span><code>${esc(code)}</code></span></div>`).join('');
  const chips = [c.fill(t('home.contract.attempts'), { n: c.num(V.budgets.max_attempts) }), c.duration(c.iso(V.budgets.max_duration)), c.fill(t('home.contract.toolCalls'), { n: c.num(V.budgets.max_tool_calls) })];
  return `<div class="${cls}" id="${id}" aria-hidden="true"><span class="t">${esc(c.fill(t('home.contract.title'), { activity: t(claims ? 'home.scene.blocks' : 'scene.blocks')[1] }))}</span>${post}
<div class="chips">${chips.map((x) => `<span class="chip">${esc(x)}</span>`).join('')}<span class="chip w">${esc(t('home.contract.else'))}</span></div></div>`;
}

export function homePage(c) {
  // the 3D scene, its run view, the proof bar and the contract: the motor claims example; the guardrail moment: electricity
  const t = c.t, D = c.data, E = D.examples['electricity-onboarding'], X = D.examples.claims;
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
  const tabs = ['claims', 'retail-omnichannel', 'autonomous-ride', 'life-insurance-savings', 'electricity-onboarding'];
  const M = E.moment;

  const principle = `<div class="principle" id="principle"><span class="eyebrow">${esc(t(`${H}.principle.eyebrow`))}</span><h2 id="fixes">${esc(t(`${H}.principle.h2`))}</h2><p class="lead">${esc(t(`${H}.principle.sub`))}</p>
${[1, 2, 3].map((n) => `<div class="beat" data-beat="${n}"><span class="n" aria-hidden="true">${n}</span><div><h3>${esc(t(`${H}.principle.b${n}t`))}</h3><p>${esc(t(`${H}.principle.b${n}d`))}</p><span class="refs">${esc(t(`${H}.principle.b${n}r`))}</span></div></div>`).join('')}</div>`;

  const hero = `<div class="pin" id="pin"><div class="stage dark" id="stage">
<div class="bgl"></div>
<div class="hero-text" id="intro">
<span class="pill"><b>${esc(t(`${H}.hero.pill`))}</b><span>${esc(c.fill(t(`${H}.hero.pill2`), { version: D.spec.version, n: c.num(D.spec.impl.filter((x) => x.all).length) }))}</span></span>
<h2 class="h1"><span>${esc(t(`${H}.hero.h1a`))}</span><span>${esc(t(`${H}.hero.h1b`))}</span><span class="g">${esc(t(`${H}.hero.h1c`))}</span><span class="g">${esc(t(`${H}.hero.h1d`))}</span></h2>
<p class="lead">${esc(t(`${H}.hero.sub`))}</p>
<div class="row"><a class="btn s" href="${c.url('/examples/claims')}#film">${ic('play', 16)}<span>${esc(c.fill(t(`${H}.hero.film`), { length: c.filmLength(X.filmMs) }))}</span></a><a class="btn g" href="${c.url('/spec')}"><span>${esc(t(`${H}.hero.spec`))}</span>${ic('arrow', 16)}</a></div></div>
<div class="scene" id="scene"><div class="poster" aria-hidden="true">${c.posters.rest}</div><canvas aria-hidden="true"></canvas><div class="ov" aria-hidden="true"></div>
<p class="sr">${esc(t(`${H}.scene.caption`))}</p></div>
<template id="more-posters">${c.posters.zoom}${c.posters.flat}</template>
<div class="scrim"></div>
${contractCard(c, 'card-float', 'contract', 'claims')}
${principle}
<div class="rail" id="rail" aria-hidden="true"><i></i></div>
<button type="button" class="btn s inside" id="inside">${ic('arrow', 16)}<span>${esc(t(`${H}.run.inside`))}</span></button>
<div class="runview" id="runview" role="region" aria-label="${esc(t(`${H}.run.label`))}"><div class="bar"><span class="crumb"><b>AWA</b></span><span class="crumb">${esc(t(`${H}.run.journeys`))}</span><span class="crumb">${esc(X.heroRun.journey)}</span><span class="crumb">${esc(X.heroRun.customer)}</span><span class="crumb on">${esc(X.heroRun.run)}</span>
<span class="acts"><a class="btn sm s" href="${viewUrl(c, X, 'journey.html', X.heroRun.hash)}" target="_blank" rel="noopener" id="run-open"><span>${esc(t(`${H}.run.open`))}</span>${ic('ext', 14)}</a><button type="button" class="btn sm s" id="back">${ic('back', 14)}<span>${esc(t(`${H}.run.back`))}</span></button></span></div>
<div class="head2"><h2>${esc(X.heroRun.run)}</h2><p>${esc(c.fill(t(`${H}.run.serving`), { stage: t(`${H}.scene.stages`)[X.heroRun.stageIndex], journey: X.heroRun.journey, customer: X.heroRun.customer }))}</p></div></div>
<div class="proof" id="proof"><span class="from">${esc(pr('from'))}</span><span><b>${esc(c.of(X.goal))}</b>${esc(pr('a'))}</span><span><b>${esc(c.of(X.auto))}</b>${esc(pr('b'))}</span><span><b>${esc(c.of(X.contract))}</b>${esc(pr('c'))}</span>
<button type="button" class="pause" id="pause" aria-pressed="false">${ic('pause', 14)}<span>${esc(t('common.pause'))}</span></button></div>
</div></div>`;

  const code = `<section class="s first" aria-labelledby="fixes-code"><div class="wrap split">
<div class="stack lg rv"><span class="eyebrow">${esc(t(`${H}.code.eyebrow`))}</span><h2 class="h2s" id="fixes-code">${esc(t(`${H}.code.h2`))}</h2><p class="muted">${esc(t(`${H}.code.p`))}</p>
<a class="btn g" href="${c.url('/how-it-works')}"><span>${esc(t(`${H}.code.more`))}</span>${ic('arrow', 16)}</a></div>
<div class="rv"><div class="code-block"><pre class="json" tabindex="0" aria-label="${esc(t(`${H}.code.label`))}"><code><span class="c">// ${esc(c.fill(t(`${H}.code.comment`), { activity: X.verify.activity }))}</span>
${jsonHtml(X.contractJson)}</code></pre></div>
<p class="caption">${ic('check', 14)}<span>${esc(c.fill(t(`${H}.code.caption`), { of: c.of(X.contract) }))}</span></p></div></div></section>`;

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
<div class="row"><a class="btn s" href="${c.url('/compliance')}">${esc(t(`${H}.compliance.cta`))}</a><a class="btn g" href="/downloads/claims/evidence-report.html" target="_blank" rel="noopener"><span>${esc(t(`${H}.compliance.report`))}<span class="sr"> (${esc(t('common.newTab'))})</span></span>${ic('ext', 16)}</a></div></div>
<div class="card rv"><div class="table-wrap" tabindex="0" role="region" aria-label="${esc(t('compliance.tableLabel'))}"><table class="prov"><thead><tr><th scope="col">${esc(t('compliance.cols.provision'))}</th><th scope="col">${esc(t('compliance.cols.asks'))}</th><th scope="col">${esc(t('compliance.cols.records'))}</th><th scope="col">${esc(t('compliance.cols.part'))}</th></tr></thead>
<tbody>${provisions.map((r) => `<tr><td>${esc(r[0])}</td><td><b>${esc(r[1])}</b></td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</tbody></table></div></div></div></section>`;

  const community = `<section class="s" id="community" aria-labelledby="community-h"><div class="wrap"><div class="head-row">${sectionHead(c, { eyebrow: t(`${H}.community.eyebrow`), h2: t(`${H}.community.h2`), p: t(`${H}.community.sub`), id: 'community-h' })}<div class="row"><a class="btn s" href="${c.url('/community/governance')}">${esc(t(`${H}.community.cta1`))}</a></div></div>
${communityStats(c)}
${roadmap(c)}</div></section>`;

  return {
    kind: 'home', section: null, title: 'AWA', description: t(`${H}.open.sub`),
    strings: { scene: sceneStrings(c, `${H}.scene`), posters: c.anchors, keyBlocks: KEY_BLOCKS, open: { sound: t(`${H}.open.sound`), mute: t(`${H}.open.mute`), pause: t(`${H}.open.pause`), play: t(`${H}.open.play`) }, demo: { replay: t(`${H}.demo.replay`), pause: t(`${H}.demo.pause`), play: t(`${H}.demo.play`) } },
    body: openSection(c) + problemsSection(c) + hero + code + demoSection(c) + use + layers + proofs + examples + compliance + community,
  };
}

// ---------------------------------------------------------------- the story: what AWA is for, the film, the problems, the assistant
const ASSISTANTS = ['chatgpt', 'claude', 'claudecode', 'lechat', 'cursor', 'codex', 'gemini', 'vibe'];

/** The opening: the promise, the install, the film */
function openSection(c) {
  const t = c.t, X = c.data.examples.claims, O = 'home.open';
  const M = c.assets.media || {}, I = c.assets.img;
  const video = M[`teaser-${c.lang}.mp4`] || M['teaser-en.mp4'];
  const poster = I[`teaser-${c.lang}.jpg`] || I['teaser-en.jpg'];
  const credit = c.assets.teaser?.music?.credit;
  const film = video
    ? `<div class="frame"><video id="teaser-video" muted playsinline loop preload="none"${poster ? ` poster="/${poster}"` : ''} aria-label="${esc(t(`${O}.video`))}"><source src="/${video}" type="video/mp4"></video>
<div class="vctl"><button type="button" class="vbtn" id="teaser-play">${ic('pause', 16)}<span>${esc(t(`${O}.pause`))}</span></button><button type="button" class="vbtn" id="teaser-sound">${ic('vol', 16)}<span>${esc(t(`${O}.sound`))}</span></button></div></div>`
    : `<div class="frame">${picture(c, 'film-claims', t(`${O}.video`), { w: 1600, h: 1000, eager: true })}</div>`;
  return `<section class="open" id="hero" aria-labelledby="hero-h"><div class="open-bg" aria-hidden="true">${openArt()}</div>
<div class="wrap open-in"><div class="open-text">
<span class="pill"><b>${esc(t(`${O}.pill`))}</b><span>${esc(t(`${O}.pill2`))}</span></span>
<h1 class="h1 open-h" id="hero-h"><span>${esc(t(`${O}.h1a`))}</span><span class="g">${esc(t(`${O}.h1b`))}</span></h1>
<p class="lead">${esc(t(`${O}.sub`))}</p>
<div class="row"><a class="btn p" href="#use">${ic('plug', 16)}<span>${esc(t(`${O}.install`))}</span></a><a class="btn s" href="${c.url('/examples/claims')}#film">${ic('play', 16)}<span>${esc(c.fill(t(`${O}.whole`), { length: c.filmLength(X.filmMs) }))}</span></a></div>
<p class="hint">${inline(t('home.hero.mcp'))}</p>
${copyField(c, MCP, t('common.copyAddress'))}</div>
<figure class="teaser" id="teaser">${film}<figcaption>${esc(t(`${O}.caption`))}${credit ? ` ${esc(c.fill(t(`${O}.music`), { credit }))}` : ''}</figcaption></figure></div>
<div class="wrap"><div class="works"><span>${esc(t(`${O}.works`))}</span><ul>${ASSISTANTS.map((a) => `<li>${esc(t(`use.assistants.${a}.name`))}</li>`).join('')}</ul></div></div></section>`;
}

/** The journey arc behind the opening: it draws once, then rests */
function openArt() {
  const pts = [[80, 600], [300, 560], [520, 585], [740, 520], [930, 540], [1110, 470], [1280, 490], [1420, 420]];
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  return `<svg viewBox="0 0 1440 640" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="og" x1="0" x2="1"><stop offset="0" stop-color="#34d399" stop-opacity="0"/><stop offset=".3" stop-color="#34d399" stop-opacity=".55"/><stop offset="1" stop-color="#818cf8" stop-opacity=".7"/></linearGradient></defs>
<path class="arc" d="${d}" pathLength="1" fill="none" stroke="url(#og)" stroke-width="2"/>${pts.map(([x, y], i) => `<circle class="dot i${i}" cx="${x}" cy="${y}" r="6"/>`).join('')}
<path class="arc2" d="M60 630 C 400 620, 700 610, 1000 570 S 1300 520, 1440 500" fill="none" stroke="#fbbf24" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="4 8"/></svg>`;
}

/** The three problems, each with a small picture that plays once when it comes into view */
function problemsSection(c) {
  const t = c.t, P = 'home.problems';
  const art = [
    // the journey above, the work below: the links between them draw
    `<svg viewBox="0 0 320 150" aria-hidden="true"><path class="pa-j" d="M30 34 H290" stroke="#34d399" stroke-width="2.5" pathLength="1"/>${[30, 95, 160, 225, 290].map((x, i) => `<circle class="pa-d i${i}" cx="${x}" cy="34" r="7" fill="#0b0f19" stroke="#34d399" stroke-width="2.5"/>`).join('')}
${[[18, '#38bdf8'], [83, '#c084fc'], [148, '#38bdf8'], [213, '#fbbf24'], [262, '#c084fc']].map(([x, col], i) => `<rect class="pa-b i${i}" x="${x}" y="104" width="44" height="26" rx="6" fill="#111827" stroke="${col}" stroke-width="1.5"/>`).join('')}
${[[30, 40], [95, 105], [160, 170], [225, 235], [290, 284]].map(([x1, x2], i) => `<path class="pa-l i${i}" d="M${x1} 42 C ${x1} 74, ${x2} 74, ${x2} 104" fill="none" stroke="#a5b4fc" stroke-width="1.5" pathLength="1"/>`).join('')}</svg>`,
    // an agent's free path, through a gate: passed, or handed to a person
    `<svg viewBox="0 0 320 150" aria-hidden="true"><rect x="14" y="56" width="70" height="38" rx="8" fill="#1e293b" stroke="#c084fc" stroke-width="1.5"/><text x="26" y="79" fill="#c084fc" font-size="10" font-weight="700" letter-spacing=".08em" font-family="Inter, sans-serif">AGENT</text>
<path class="pa-w" d="M84 75 C 104 30, 124 120, 144 70 S 170 40, 186 75" fill="none" stroke="#c084fc" stroke-width="2" stroke-dasharray="1 0" pathLength="1"/>
<path class="pa-g" d="M200 61 L214 75 L200 89 L186 75 Z" fill="#0b0f19" stroke="#ff6b6d" stroke-width="2"/>
<path class="pa-ok" d="M214 75 H260" stroke="#34d399" stroke-width="2" pathLength="1"/><circle class="pa-okc" cx="280" cy="75" r="18" fill="rgba(16,185,129,.15)" stroke="#34d399" stroke-width="2"/><path class="pa-okm" d="M271 75 l6 6 l12 -12" fill="none" stroke="#34d399" stroke-width="2.5" pathLength="1"/>
<path class="pa-p" d="M200 89 C 200 118, 230 126, 252 126" fill="none" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="4 4"/><rect class="pa-pb" x="252" y="114" width="56" height="24" rx="6" fill="#281e08" stroke="#fbbf24" stroke-width="1.5"/><circle class="pa-pb" cx="266" cy="126" r="5" fill="#fbbf24"/></svg>`,
    // the record, then what is made from it: a film, a dossier, evidence
    `<svg viewBox="0 0 320 150" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map((i) => `<g class="pa-r i${i}"><circle cx="24" cy="${24 + i * 20}" r="3" fill="#818cf8"/><rect x="34" y="${20 + i * 20}" width="${[92, 70, 104, 60, 86, 76][i]}" height="8" rx="4" fill="#334155"/></g>`).join('')}
<path class="pa-a" d="M148 75 H180" stroke="#a5b4fc" stroke-width="2" pathLength="1"/><path class="pa-a" d="M174 69 l7 6 -7 6" fill="none" stroke="#a5b4fc" stroke-width="2"/>
${[[192, 18, '#34d399', '<path d="M214 30 l12 8 -12 8z" fill="#34d399"/>'], [192, 60, '#818cf8', '<path d="M210 69 h14 M210 75 h14 M210 81 h9" stroke="#818cf8" stroke-width="2"/>'], [192, 102, '#fbbf24', '<path d="M218 108 l9 4 v6 c0 5 -4 8 -9 9 c-5 -1 -9 -4 -9 -9 v-6z" fill="none" stroke="#fbbf24" stroke-width="2"/>']].map(([x, y, col, g], i) => `<g class="pa-o i${i}"><rect x="${x}" y="${y}" width="112" height="32" rx="8" fill="#111827" stroke="${col}" stroke-width="1.5"/>${g}<rect x="240" y="${y + 12}" width="${[44, 52, 36][i]}" height="8" rx="4" fill="#334155"/></g>`).join('')}</svg>`,
  ];
  return `<section class="s problems" id="why-awa" aria-labelledby="problems-h"><div class="wrap">${sectionHead(c, { eyebrow: t(`${P}.eyebrow`), h2: t(`${P}.h2`), p: t(`${P}.sub`), id: 'problems-h' })}
<div class="grid3">${t(`${P}.items`).map(([title, pain, answer], k) => `<article class="card layer-card prob rv"><div class="art">${art[k]}</div><div class="in"><h3><span class="n" aria-hidden="true">0${k + 1}</span>${esc(title)}</h3>
<p class="pain"><b>${esc(t(`${P}.today`))}</b>${esc(pain)}</p><p class="gain"><b>${ic('check', 14)}${esc(t(`${P}.with`))}</b>${esc(answer)}</p></div></article>`).join('')}</div></div></section>`;
}

/** A conversation with an assistant that calls AWA's tools: it plays once when in view */
function demoSection(c) {
  const t = c.t, D = 'home.demo', X = c.data.examples.claims;
  const tool = (name) => `<li class="m t"><span class="tool">${ic('plug', 14)}<code>${name}</code><span class="st" aria-hidden="true"><i></i>${ic('check', 14)}</span></span></li>`;
  const you = (s) => `<li class="m u"><span class="who">${esc(t(`${D}.you`))}</span><p>${esc(s)}</p></li>`;
  const bot = (s) => `<li class="m a"><span class="who">${ic('spark', 14)}${esc(t(`${D}.assistant`))}</span><p>${esc(s)}</p></li>`;
  const widget = (name, w, h) => `<li class="m w"><div class="wbox">${picture(c, name, '', { w, h })}</div></li>`;
  const hosts = [['chatgpt', 'ChatGPT'], ['claude', 'Claude'], ['term', t(`${D}.terminal`)]];
  return `<section class="s demo" id="agentic" aria-labelledby="demo-h"><div class="wrap split demo-in">
<div class="stack lg rv">${sectionHead(c, { eyebrow: t(`${D}.eyebrow`), h2: t(`${D}.h2`), p: t(`${D}.sub`), id: 'demo-h' }).replace('class="head rv"', 'class="head"')}
<div class="hosts" role="group" aria-label="${esc(t(`${D}.label`))}">${hosts.map(([k, n], i) => `<button type="button" class="chip host" data-host="${k}" aria-pressed="${i === 0}">${esc(n)}</button>`).join('')}</div>
<div class="row"><a class="btn p" href="#use">${ic('plug', 16)}<span>${esc(t('home.open.install'))}</span></a><button type="button" class="btn s" id="chat-ctl" hidden>${ic('replay', 16)}<span>${esc(t(`${D}.replay`))}</span></button></div></div>
<figure class="chat rv" id="chat" data-host="chatgpt" aria-label="${esc(t(`${D}.label`))}"><div class="chat-bar" aria-hidden="true"><span class="dots"><i></i><i></i><i></i></span><span class="name">ChatGPT</span><span class="chip ok">AWA</span></div>
<ol class="msgs" tabindex="0">${you(t(`${D}.u1`))}${tool('load_claims_example')}${tool('show_dashboard')}${widget('recs-claims', 1200, 750)}${bot(c.fill(t(`${D}.a1`), { goal: c.of(X.goal) }))}
${you(t(`${D}.u2`))}${tool('plan_illustrations')}${tool('show_film')}${widget('film-claims', 1600, 1000)}${bot(t(`${D}.a2`))}</ol></figure></div></section>`;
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
