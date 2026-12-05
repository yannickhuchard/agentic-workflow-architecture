// The specification (board 19): the overview, the whole text rendered, conformance, the schemas, interchange.
import { esc, ic, inline } from '../lib/html.mjs';
import { pageHead, githubFile, githubTree, sectionHead } from '../lib/components.mjs';
import { renderMarkdown, GITHUB } from '../lib/markdown.mjs';
import { SITE } from '../lib/layout.mjs';

export const GROUPS = [
  ['define', [['documents', ['4', '8']], ['flow', ['5', '13']], ['decisions', ['5.5']], ['modelDecisions', ['16']], ['contexts', ['22']], ['subworkflows', ['24']], ['journeys', ['19']]]],
  ['run', [['contracts', ['7', '11']], ['resilience', ['10']], ['events', ['18']], ['serviceLevels', ['23']], ['versions', ['25']], ['sharedStore', ['29']]]],
  ['connect', [['routing', ['12']], ['tools', ['17']], ['a2a', ['28']], ['interchange', ['27']]]],
  ['govern', [['identity', ['30']], ['guardrails', ['31']], ['evidence', ['32']]]],
  ['learn', [['journal', ['9']], ['explanation', ['14']], ['replay', ['20']], ['measures', ['21']], ['telemetry', ['26']], ['knowledge', ['15']], ['evaluation', ['33']]]],
];

const sec = (c, n) => `${c.url('/spec/read')}#${c.data.spec.anchors[n]}`;

export function versionBanner(c) {
  const S = c.data.spec;
  return `<p class="version"><b>${esc(c.fill(c.t(S.state === 'draft' ? 'spec.versionDraft' : 'spec.versionReleased'), { v: S.version }))}</b><span>${esc(c.t('spec.versionNote'))}</span></p>`;
}

export function specPage(c) {
  const t = c.t, D = c.data, S = D.spec, P = 'spec';
  const citation = c.fill(t(`${P}.citation`), { v: S.version, state: t(S.state === 'draft' ? `${P}.draft` : `${P}.released`), url: `${SITE}/spec` });
  const side = `<nav class="sidenav toc" aria-label="${esc(t('common.onThisPage'))}">${GROUPS.map(([g, items]) => `<span class="grp">${esc(t(`${P}.groups.${g}`))}</span>${items.map(([k, ns]) => `<a href="${sec(c, ns[0])}">${esc(t(`${P}.items.${k}`))} <span class="muted">§ ${ns.join(', ')}</span></a>`).join('')}`).join('')}</nav>`;
  const actions = `<a class="btn i" href="${c.url('/spec/read')}">${ic('book', 18)}<span>${esc(t(`${P}.read`))}</span></a><a class="btn s" href="/spec/specification.md" download>${ic('down', 16)}<span>${esc(t(`${P}.markdown`))}</span></a><a class="btn s" href="${c.url('/spec/schemas')}"><span>${esc(t(`${P}.schemas`))}</span></a><button type="button" class="btn g" data-copy="${esc(citation)}" data-say="${esc(t(`${P}.cited`))}"><span>${esc(t(`${P}.cite`))}</span>${ic('copy', 16)}</button>`;
  const stats = [
    [c.num(S.sections.length), c.fill(t(`${P}.statSections`), { n: c.num(S.appendices.length) })],
    [c.num(S.levels.length), t(`${P}.statLevels`)],
    [c.num(S.impl.filter((x) => x.all).length), t(`${P}.statImpl`)],
    [c.num(S.projections.length), c.fill(t(`${P}.statProj`), { list: 'OpenAPI, GraphQL, Avro, DDL, XSD' })],
  ];
  const groups = `<div class="groups">${GROUPS.map(([g, items]) => `<div class="card"><h3>${esc(t(`${P}.groups.${g}`))}</h3><div class="secchips">${items.map(([k, ns]) => `<a href="${sec(c, ns[0])}">${esc(t(`${P}.items.${k}`))} <b>§ ${ns.join(', ')}</b></a>`).join('')}</div></div>`).join('')}</div>`;
  const impl = S.impl;
  const tsPy = impl.filter((x) => x.all);
  const conformance = `<section class="block" id="conformance" aria-labelledby="conf-h"><div class="head-row"><div class="head"><h2 id="conf-h">${esc(t(`${P}.confH`))}</h2><p>${esc(c.fill(t(`${P}.confP`), { n: c.num(S.levels.length) }))}</p></div><span class="hint">${esc(c.fill(t(`${P}.confKey`), { list: tsPy.map((x) => x.name.replace(/ \(.*\)/, '')).join(' · ') }))}</span></div>
<div class="split even"><div class="card"><div class="table-wrap"><table><thead><tr><th scope="col">${esc(t(`${P}.implCol`))}</th><th scope="col">${esc(t(`${P}.levelsCol`))}</th></tr></thead><tbody>${impl.map((x) => `<tr><td><b>${esc(x.name)}</b></td><td>${esc(x.all ? c.fill(t(`${P}.allLevels`), { n: c.num(S.levels.length) }) : x.claimed.length ? c.num(x.claimed.length) : t(`${P}.dataModel`))}</td></tr>`).join('')}<tr><td><b>${esc(t(`${P}.yours`))}</b></td><td><a href="${c.url('/spec/conformance')}#claim">${esc(t(`${P}.claim`))}</a></td></tr></tbody></table></div></div>
<ul class="levels" aria-label="${esc(t(`${P}.levelsCol`))}">${S.levels.map((l) => `<li><code>${l.level}</code><span>${tsPy.map(() => '✓').join(' ')}<span class="sr"> ${esc(c.fill(t(`${P}.passedBy`), { list: tsPy.map((x) => x.name).join(t('common.and')) }))}</span></span></li>`).join('')}</ul></div>
<a class="btn g" href="${c.url('/spec/conformance')}"><span>${esc(t(`${P}.confMore`))}</span>${ic('arrow', 16)}</a></section>`;
  const changes = `<section class="block" id="changes" aria-labelledby="changes-h"><div class="head-row"><div class="head"><h2 id="changes-h">${esc(t(`${P}.changesH`))}</h2><p>${esc(t(`${P}.changesP`))}</p></div><a class="btn g" href="${githubFile('docs/proposals/0000-template.md')}" rel="noopener"><span>${esc(t(`${P}.propose`))}</span>${ic('ext', 16)}</a></div>
${aepList(c)}</section>`;
  return {
    kind: 'spec', section: 'spec', title: t('nav.spec'), description: t(`${P}.lead`), solidHeader: true,
    body: `<div class="wrap withside pagetop">${side}<div>
<div class="page-head">${versionBanner(c)}<h1>${esc(t(`${P}.h1`))}</h1><p class="lead">${esc(t(`${P}.lead`))}</p><div class="row">${actions}</div></div>
<div class="grid4">${stats.map(([v, l]) => `<div class="card pad stat"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div>
<section class="block" id="standardises" aria-labelledby="std-h"><div class="head"><h2 id="std-h">${esc(t(`${P}.stdH`))}</h2></div>${groups}</section>
${conformance}${changes}</div></div>`,
  };
}

export function aepList(c) {
  const t = c.t;
  const titles = (c.data.proposalTitlesIn && c.data.proposalTitlesIn[c.lang]) || null;
  return `<div class="card pad"><ul class="aep">${c.data.proposals.map((p) => `<li><a class="num" href="${c.url(`/community/proposals/${p.n}`)}">AEP ${p.n}</a><span${c.lang !== 'en' && !(titles && titles[p.n]) ? ' lang="en"' : ''}>${esc((titles && titles[p.n]) || p.title)}</span><span class="status ${p.status}">${esc(t(`community.aepStatus.${p.status}`))}</span></li>`).join('')}</ul></div>`;
}

/** A repository document, rendered: a local table of contents, a note when the page's language is not English */
export function docPage(c, { file, path: p, section, crumbs, kind = 'doc', title, intro = '', transform, description, banner = '' }) {
  const t = c.t;
  const { html, toc, title: docTitle, translation } = renderMarkdown(file, { REPO: c.REPO, url: c.url, transform, lang: c.lang });
  const name = title || docTitle;
  const en = c.lang !== 'en' && !translation;
  const note = en ? `<p class="doc-note">${ic('globe', 16)}<span>${esc(t('common.englishOnly'))}</span></p>` : translation ? translationNote(c, translation) : '';
  const side = toc.length > 2 ? `<nav class="sidenav toc" aria-label="${esc(t('common.onThisPage'))}">${toc.map((x) => `<a class="d${x.depth}" href="#${x.id}"${en ? ' lang="en"' : ''}>${esc(x.text)}</a>`).join('')}</nav>` : '<span></span>';
  const jump = toc.length > 2 ? `<nav class="jump" aria-label="${esc(t('common.jumpTo'))}">${toc.filter((x) => x.depth === 2).map((x) => `<a href="#${x.id}"${en ? ' lang="en"' : ''}>${esc(x.text)}</a>`).join('')}</nav>` : '';
  return {
    kind, section, title: name, description: description || c.fill(t('common.docDescription'), { title: name }), solidHeader: true,
    body: `<div class="page-head"><div class="wrap">${crumbsHtml(c, [...crumbs, [name, '']])}${banner}<h1${en && !title ? ' lang="en"' : ''}>${esc(name)}</h1>${intro}</div></div>
<div class="wrap withside">${side}<div>${note}${jump}
<article class="prose"${en ? ' lang="en"' : ''}>${html}</article>
<div class="doc-foot"><a class="btn s" href="${GITHUB}/blob/main/${translation ? translation.file : file}" rel="noopener"><span>${esc(t('common.onGitHub'))}</span>${ic('ext', 16)}</a><a class="btn g" href="#top"><span>${esc(t('common.backToTop'))}</span></a></div></div></div>`,
  };
}

/** Under a translated document: the English is the reference, and says so when it has changed since */
function translationNote(c, translation) {
  const t = c.t, english = c.urlIn('en', c.path);
  const say = c.fill(t(translation.stale ? 'common.translationStale' : 'common.translationNote'), { english });
  return `<p class="doc-note${translation.stale ? ' stale' : ''}">${ic('globe', 16)}<span>${inline(say)}</span></p>`;
}

function crumbsHtml(c, items) {
  return `<nav class="crumbs" aria-label="${esc(c.t('common.breadcrumb'))}">${items.map(([label, href], k) => (k === items.length - 1 ? `<span aria-current="page"${c.lang !== 'en' && k > 0 && !href ? '' : ''}>${esc(label)}</span>` : `<a href="${href}">${esc(label)}</a><span aria-hidden="true">/</span>`)).join('')}</nav>`;
}

export function specRead(c) {
  const t = c.t;
  return docPage(c, { file: 'docs/specification.md', section: 'spec', crumbs: [[t('nav.spec'), c.url('/spec')]], banner: versionBanner(c), title: t('spec.h1'),
    // the version line and the table of contents, in any language: the side menu replaces the one, the banner the other
    transform: (s) => s.replace(/^\*\*[^\n]*\d+\.\d+[^\n]*\*\*\n/m, '').replace(/^## (?!1\. )[^\n]*\n[\s\S]*?(?=\n## 1\. )/m, '') });
}

export function conformancePage(c) {
  const t = c.t, S = c.data.spec, P = 'spec.conf';
  // Appendix A, in the page's language: its heading is "## <word> A." in every language
  const appendix = (s) => { const a = /^## \S+ A\. /m.exec(s), b = /^## \S+ B\. /m.exec(s); return a && b ? s.slice(a.index, b.index) : ''; };
  const { html, translation } = renderMarkdown('docs/specification.md', { REPO: c.REPO, url: c.url, transform: appendix, lang: c.lang });
  const en = c.lang !== 'en' && !translation ? ' lang="en"' : '';
  const levels = (c.data.specIn && c.data.specIn[c.lang] && c.data.specIn[c.lang].levels) || S.levels, levelsEn = levels === S.levels && c.lang !== 'en' ? ' lang="en"' : '';
  const tsPy = S.impl.filter((x) => x.all);
  return {
    kind: 'doc', section: 'spec', title: t(`${P}.title`), description: t(`${P}.lead`), solidHeader: true,
    body: `${pageHead(c, { crumbs: [[t('nav.spec'), c.url('/spec')], [t(`${P}.title`), '']], h1: t(`${P}.h1`), lead: c.fill(t(`${P}.lead`), { n: c.num(S.levels.length) }) })}
<div class="wrap"><section class="block" aria-labelledby="levels-h"><h2 id="levels-h" class="sr">${esc(t(`${P}.levelsH`))}</h2><div class="card"><div class="table-wrap" tabindex="0" role="region" aria-label="${esc(t(`${P}.levelsH`))}"><table><thead><tr><th scope="col">${esc(t(`${P}.level`))}</th><th scope="col">${esc(t(`${P}.does`))}</th><th scope="col">${esc(t(`${P}.sections`))}</th>${tsPy.map((x) => `<th scope="col">${esc(x.name.replace(/ \(.*\)/, ''))}</th>`).join('')}</tr></thead>
<tbody>${levels.map((l) => `<tr><td><code>${l.level}</code></td><td${levelsEn}>${inline(l.text.replace(/`/g, '`'))}</td><td>${l.sections.split(/,\s*/).map((n) => { const k = n.split(' ')[0]; return S.anchors[k] ? `<a href="${c.url('/spec/read')}#${S.anchors[k]}">${esc(n)}</a>` : esc(n); }).join(', ')}</td>${tsPy.map(() => `<td class="ta-center"><span aria-hidden="true">✓</span><span class="sr">${esc(t(`${P}.passes`))}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div></div></section>
<section class="block" id="claim" aria-labelledby="claim-h"><div class="split even"><div class="head"><h2 id="claim-h">${esc(t(`${P}.claimH`))}</h2><p>${esc(t(`${P}.claimP`))}</p></div><ol class="numlist">${t(`${P}.claimSteps`).map((x) => `<li><span>${inline(x, c.link)}</span></li>`).join('')}</ol></div></section>
<section class="block" aria-labelledby="suite-h"><h2 id="suite-h">${esc(t(`${P}.suiteH`))}</h2>${c.lang === 'en' ? '' : translation ? translationNote(c, translation) : `<p class="doc-note">${ic('globe', 16)}<span>${esc(t('common.englishOnly'))}</span></p>`}<article class="prose"${en}>${html.replace(/<h2[^>]*>[\s\S]*?<\/h2>/, '')}</article></section></div>`,
  };
}

export function schemasPage(c) {
  const t = c.t, S = c.data.spec, P = 'spec.schemasPage';
  const en = c.lang !== 'en' ? ' lang="en"' : '';
  return {
    kind: 'doc', section: 'spec', title: t(`${P}.title`), description: t(`${P}.lead`), solidHeader: true,
    body: `${pageHead(c, { crumbs: [[t('nav.spec'), c.url('/spec')], [t(`${P}.title`), '']], h1: t(`${P}.h1`), lead: t(`${P}.lead`) })}
<div class="wrap"><section class="block" aria-labelledby="norm-h"><div class="head"><h2 id="norm-h">${esc(t(`${P}.normH`))}</h2><p>${esc(c.fill(t(`${P}.normP`), { n: c.num(S.schemas.length) }))}</p></div>
<div class="card"><div class="table-wrap" tabindex="0" role="region" aria-label="${esc(t(`${P}.normH`))}"><table><thead><tr><th scope="col">${esc(t(`${P}.file`))}</th><th scope="col">${esc(t(`${P}.what`))}</th><th scope="col">${esc(t(`${P}.size`))}</th></tr></thead><tbody>${S.schemas.map((s) => `<tr><td><a href="/spec/schemas/${s.file}"><code>${s.file}</code></a></td><td${en}>${esc(s.description || s.title)}</td><td class="nowrap">${esc(c.bytes(s.bytes))}</td></tr>`).join('')}</tbody></table></div></div></section>
<section class="block" aria-labelledby="proj-h"><div class="head"><h2 id="proj-h">${esc(t(`${P}.projH`))}</h2><p>${esc(t(`${P}.projP`))}</p></div>
<div class="links-cards">${S.projections.map((d) => `<a class="lcard" href="${githubTree(`spec/${d}`)}" rel="noopener"><span class="t"><span>${esc(t(`${P}.proj.${d}`))}</span>${ic('ext', 15)}</span><code>spec/${d}</code></a>`).join('')}</div></section></div>`,
  };
}
