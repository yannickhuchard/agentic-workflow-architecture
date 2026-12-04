// Community: governance, proposals, roadmap, from the repository's own files.
import { esc, ic, inline } from '../lib/html.mjs';
import { pageHead, githubFile, githubTree } from '../lib/components.mjs';
import { communityStats, roadmap } from './home.mjs';
import { docPage, aepList } from './spec.mjs';

export function communityPage(c) {
  const t = c.t, P = 'community';
  const actions = `<a class="btn s" href="${c.url('/community/governance')}">${esc(t('home.community.cta1'))}</a><a class="btn p" href="#maintain">${esc(t('home.community.cta2'))}</a>`;
  const decide = `<section class="block" id="decisions" aria-labelledby="dec-h"><div class="split"><div class="head"><span class="eyebrow">${esc(t(`${P}.govEyebrow`))}</span><h2 id="dec-h">${esc(t(`${P}.govH`))}</h2><p>${esc(t(`${P}.govP`))}</p><a class="btn g" href="${c.url('/community/governance')}"><span>${esc(t(`${P}.govMore`))}</span>${ic('arrow', 16)}</a></div>
<div class="card"><div class="table-wrap" tabindex="0" role="region" aria-label="${esc(t(`${P}.govH`))}"><table><thead><tr><th scope="col">${esc(t(`${P}.cols.change`))}</th><th scope="col">${esc(t(`${P}.cols.review`))}</th><th scope="col">${esc(t(`${P}.cols.approvals`))}</th></tr></thead><tbody>${t(`${P}.decisions`).map((r) => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div></div></div></section>`;
  const roles = `<section class="block" id="roles" aria-labelledby="roles-h"><div class="head"><h2 id="roles-h">${esc(t(`${P}.rolesH`))}</h2></div><div class="grid4">${t(`${P}.roles`).map(([r, d]) => `<div class="card pad stack"><h3>${esc(r)}</h3><p>${esc(d)}</p></div>`).join('')}</div></section>`;
  const aeps = `<section class="block" id="proposals" aria-labelledby="aep-h"><div class="head-row"><div class="head"><h2 id="aep-h">${esc(t(`${P}.aepH`))}</h2><p>${esc(t(`${P}.aepP`))}</p></div><div class="row"><a class="btn s" href="${c.url('/community/proposals')}">${esc(t(`${P}.aepAll`))}</a><a class="btn g" href="${githubFile('docs/proposals/0000-template.md')}" rel="noopener"><span>${esc(t('spec.propose'))}</span>${ic('ext', 16)}</a></div></div>${aepList(c)}</section>`;
  const maintain = `<section class="block" id="maintain" aria-labelledby="maintain-h"><div class="split"><div class="head"><span class="eyebrow">${esc(t(`${P}.maintainEyebrow`))}</span><h2 id="maintain-h">${esc(t(`${P}.maintainH`))}</h2><p>${esc(t(`${P}.maintainP`))}</p></div>
<ol class="numlist">${t(`${P}.maintainSteps`).map((x) => `<li><span>${inline(c.fill(x, { governance: `${c.url('/community/governance')}#roles`, maintainers: githubFile('MAINTAINERS.md'), contributing: githubFile('CONTRIBUTING.md'), issues: 'https://github.com/yannickhuchard/agentic-workflow-architecture/issues' }), c.link)}</span></li>`).join('')}</ol></div></section>`;
  const more = `<section class="block" aria-labelledby="more-h"><h2 id="more-h" class="sr">${esc(t(`${P}.moreH`))}</h2><div class="links-cards">${[
    [t(`${P}.links.governance`), c.url('/community/governance'), 'GOVERNANCE.md'], [t(`${P}.links.roadmap`), c.url('/community/roadmap'), 'ROADMAP.md'], [t(`${P}.links.contributing`), githubFile('CONTRIBUTING.md'), 'CONTRIBUTING.md'],
    [t(`${P}.links.conduct`), githubFile('CODE_OF_CONDUCT.md'), 'CODE_OF_CONDUCT.md'], [t(`${P}.links.security`), githubFile('SECURITY.md'), 'SECURITY.md'], [t(`${P}.links.design`), githubTree('docs/ux'), 'docs/ux'],
  ].map(([label, href, code]) => `<a class="lcard" href="${href}"${/^https?:/.test(href) ? ' rel="noopener"' : ''}><span class="t"><span>${esc(label)}</span>${ic(/^https?:/.test(href) ? 'ext' : 'arrow', 15)}</span><code>${esc(code)}</code></a>`).join('')}</div></section>`;
  return {
    kind: 'community', section: 'community', title: t('nav.community'), description: t(`${P}.lead`), solidHeader: true,
    body: `${pageHead(c, { crumbs: [[t('nav.community'), '']], h1: t(`${P}.h1`), lead: t(`${P}.lead`), actions })}
<div class="wrap">${communityStats(c)}${roadmap(c)}${decide}${roles}${aeps}${maintain}${more}</div>`,
  };
}

export const governancePage = (c) => docPage(c, { file: 'GOVERNANCE.md', section: 'community', crumbs: [[c.t('nav.community'), c.url('/community')]] });
export const roadmapPage = (c) => docPage(c, { file: 'ROADMAP.md', section: 'community', crumbs: [[c.t('nav.community'), c.url('/community')]] });
export const proposalsPage = (c) => docPage(c, { file: 'docs/proposals/README.md', section: 'community', crumbs: [[c.t('nav.community'), c.url('/community')]] });
export function proposalPage(c, p) {
  const n = p.split('/').pop();
  const P = c.data.proposals.find((x) => x.n === n);
  return docPage(c, { file: `docs/proposals/${P.file}`, section: 'community', crumbs: [[c.t('nav.community'), c.url('/community')], [c.t('footer.proposals'), c.url('/community/proposals')]] });
}
