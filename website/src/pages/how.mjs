// How it works (boards 16, 16a): six beats over one pinned scene, each a button too; then the three layers in words.
import { esc, ic, inline } from '../lib/html.mjs';
import { sceneStrings, contractCard } from './home.mjs';
import { viewUrl } from '../lib/components.mjs';

export function howPage(c) {
  const t = c.t, D = c.data, E = D.examples['electricity-onboarding'];
  const H = 'how';
  const beats = t(`${H}.beats`);
  const V = E.verify;
  const ends = { completed: t(`${H}.list.done`), abandoned: t(`${H}.list.left`), stalled: t(`${H}.list.stalled`) };
  const color = { completed: '#10b981', abandoned: '#9ca3af', stalled: '#fbbf24' };
  const nStages = E.stageNames.length;
  const rows = E.households.map((x) => {
    const w = Math.round(((x.last + 1) / nStages) * 100);
    const label = x.kind === 'completed' ? ends.completed : x.kind === 'stalled' ? c.fill(ends.stalled, { stage: t('scene.stages')[x.last] }) : c.fill(ends.abandoned, { stage: t('scene.stages')[x.last] });
    return `<div class="r"><span>${esc(x.name)}</span><svg viewBox="0 0 400 22" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="9" width="${w * 2.2}" height="4" rx="2" fill="${color[x.kind] || '#818cf8'}"/></svg><span class="sr">${esc(label)}</span></div>`;
  }).join('');
  const done = E.households.filter((x) => x.kind === 'completed').length;
  const summary = c.fill(t(`${H}.list.sum`), { of: c.of([done, E.households.length]), left: c.num(E.households.filter((x) => x.kind === 'abandoned').length), stalled: c.num(E.households.filter((x) => x.kind === 'stalled').length) });

  const story = `<div class="story" id="story"><div class="stage dark">
<div class="beats" id="beats" role="group" aria-label="${esc(t(`${H}.steps`))}">${beats.map(([title, desc], n) => `<button type="button" data-b="${n}"${n === 0 ? ' aria-current="step"' : ''}><span class="n" aria-hidden="true">${n + 1}</span><span><span class="t"><span class="sr">${esc(c.fill(t(`${H}.stepOf`), { n: n + 1, of: beats.length }))} </span>${esc(title)}</span><span class="d">${esc(desc)}</span></span></button>`).join('')}
<p class="hint">${esc(t(`${H}.keys`))}</p></div>
<div class="hstage" id="hstage"><div class="scene" id="scene"><div class="poster" aria-hidden="true">${c.posters.b0.replace('<svg ', '<svg class="on" ')}</div><canvas aria-hidden="true"></canvas><div class="ov" aria-hidden="true"></div><p class="sr">${esc(t('scene.caption'))}</p></div>
<template id="more-posters">${[1, 2, 3, 4, 5].map((n) => c.posters[`b${n}`]).join('')}</template>
${contractCard(c, 'fcard c', 'card1').replace('id="card1"', 'id="card1" data-card="1"')}
<div class="fcard g" data-card="2" aria-hidden="true"><span class="t">${esc(t(`${H}.guard.title`))}</span><b>${esc(t(`${H}.guard.name`))}</b><span class="mono">${esc(`${V.guardrail.check} · ${V.guardrail.stages.join(', ')} · ${V.guardrail.action}`)}</span><span>${esc(t(`${H}.guard.rec`))}</span></div>
<div class="fcard p" data-card="3" aria-hidden="true"><span class="t">${esc(t(`${H}.person.title`))}</span><span>${esc(t(`${H}.person.l1`))}</span><span class="no">✕ ${esc(t(`${H}.person.l2`))}</span><span class="yes">✓ ${esc(t(`${H}.person.l3`))}</span></div>
<div class="jlist" id="jlist" aria-hidden="true"><div class="hd"><b>${esc(c.fill(t(`${H}.list.title`), { journey: E.heroRun.journey, n: c.num(E.households.length) }))}</b><span>${esc(summary)}</span></div>${rows}</div>
<div class="bars" id="bars" aria-hidden="true">${beats.map((b, n) => `<i${n === 0 ? ' class="on"' : ''}></i>`).join('')}</div></div>
</div></div>`;

  const more = `<div class="wrap how-more"><div class="grid3">${[['workflows', 'flow', 'c-w'], ['journeys', 'route', 'c-j'], ['trust', 'shield', 'c-t']].map(([k, icon, cls]) => `<section class="card stack rv" id="${k}" aria-labelledby="${k}-h"><h2 id="${k}-h"><span class="${cls}">${ic(icon, 22)}</span>${esc(t(`${H}.more.${k}.h`))}</h2><p>${esc(t(`${H}.more.${k}.p`))}</p>
<ul class="checks">${t(`${H}.more.${k}.l`).map((x) => `<li>${ic('check', 14)}<span>${inline(x, c.link)}</span></li>`).join('')}</ul></section>`).join('')}</div></div>`;

  const next = `<div class="wrap next"><div class="card band"><div><h2>${esc(t(`${H}.next.h`))}</h2><p>${esc(t(`${H}.next.p`))}</p></div><div class="row"><a class="btn p" href="${c.url('/examples/electricity-onboarding')}#film">${ic('play', 16)}<span>${esc(t('common.watchFilm'))}</span></a><a class="btn s" href="${viewUrl(c, E)}" target="_blank" rel="noopener"><span>${esc(t('common.openLive'))}<span class="sr"> (${esc(t('common.newTab'))})</span></span>${ic('ext', 16)}</a></div></div></div>`;

  const intro = `<div class="wrap how-intro"><span class="eyebrow">${esc(t(`${H}.eyebrow`))}</span><h1>${esc(t(`${H}.h1`))}</h1><p>${esc(c.fill(t(`${H}.sub`), { customer: E.heroRun.customer }))}</p></div>`;
  return {
    kind: 'how', section: 'how', title: t('nav.how'), description: t(`${H}.description`),
    strings: { scene: sceneStrings(c), posters: c.anchors },
    body: intro + story + more + next,
  };
}
