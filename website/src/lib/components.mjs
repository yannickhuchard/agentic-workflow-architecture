// Pieces several pages share.
import { esc, ic, inline, LOGO } from './html.mjs';
import { MCP } from './layout.mjs';
import { GITHUB } from './markdown.mjs';

export const copyField = (c, value = MCP, label) => `<div class="copy"><code>${esc(value)}</code><button type="button" class="btn p" data-copy="${esc(value)}"${label ? ` aria-label="${esc(label)}"` : ''}>${ic('copy', 17)}<span data-label>${esc(c.t('common.copy'))}</span></button></div>`;

export const codeBlock = (code, cls = '') => `<div class="code-block"><pre class="${cls}" tabindex="0"><code>${code}</code></pre><button type="button" class="copy-code" data-copy-from-pre aria-label="Copy">${ic('copy', 16)}</button></div>`;
export const codeCopy = (c, text) => `<div class="code-block"><pre tabindex="0"><code>${esc(text)}</code></pre><button type="button" class="copy-code" data-copy="${esc(text)}" aria-label="${esc(c.t('common.copy'))}">${ic('copy', 16)}</button></div>`;

/** JSON with its keys, strings and numbers marked for colour; indentation as given */
/** JSON laid out as people write it: small objects and arrays on one line */
export function compactJson(v, ind = '', width = 74) {
  const one = JSON.stringify(v).replace(/":/g, '": ').replace(/,"/g, ', "').replace(/^\{(?=")/, '{ ').replace(/\}$/, (m, o, str) => (str.startsWith('{ ') ? ' }' : '}')).replace(/,\{/g, ', {').replace(/\[\{"/g, '[{ "').replace(/"\}\]/g, '" }]').replace(/"\}/g, '" }').replace(/(\d)\}/g, '$1 }');
  if (one.length + ind.length <= width || v === null || typeof v !== 'object') return one;
  const next = ind + '  ';
  if (Array.isArray(v)) return `[\n${v.map((x) => next + compactJson(x, next, width)).join(',\n')}\n${ind}]`;
  return `{\n${Object.entries(v).map(([k, x]) => `${next}${JSON.stringify(k)}: ${compactJson(x, next, width)}`).join(',\n')}\n${ind}}`;
}
export function jsonHtml(obj, indent = 2) {
  const text = compactJson(obj);
  return esc(text).replace(/(&quot;(?:[^&]|&(?!quot;))*?&quot;)(\s*:)?|\b(-?\d+(?:\.\d+)?)\b|\b(true|false|null)\b/g, (all, str, colon, n, lit) => {
    if (str) return colon ? `<span class="k">${str}</span>${colon}` : `<span class="s">${str}</span>`;
    if (n) return `<span class="n">${n}</span>`;
    return `<span class="n">${lit}</span>`;
  });
}

export const crumbs = (c, items) => `<nav class="crumbs" aria-label="${esc(c.t('common.breadcrumb'))}">${items.map(([label, href], k) => (k === items.length - 1 ? `<span aria-current="page">${esc(label)}</span>` : `<a href="${href}">${esc(label)}</a><span aria-hidden="true">/</span>`)).join('')}</nav>`;

export const pageHead = (c, { crumbs: cr, eyebrow, h1, lead, actions = '', chips = '', version = '', extra = '' }) => `<div class="page-head"><div class="wrap">
${cr ? crumbs(c, cr) : ''}${version}${eyebrow ? `<span class="eyebrow">${esc(eyebrow)}</span>` : ''}<h1>${esc(h1)}</h1>${lead ? `<p class="lead">${inline(lead, c.link)}</p>` : ''}
${actions || chips ? `<div class="head-split">${actions ? `<div class="row">${actions}</div>` : '<span></span>'}${chips ? `<div class="chips">${chips}</div>` : ''}</div>` : ''}${extra}
</div></div>`;

export const sectionHead = (c, { eyebrow, h2, p, id }) => `<div class="head rv">${eyebrow ? `<span class="eyebrow">${esc(eyebrow)}</span>` : ''}<h2${id ? ` id="${id}"` : ''}>${esc(h2)}</h2>${p ? `<p>${inline(p, c.link)}</p>` : ''}</div>`;

export const extLink = (href, label, cls = 'btn s') => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener"><span>${esc(label)}</span>${ic('ext', 16)}</a>`;

/** The address of a view, loaded with an example's record and options, in the page's language */
export function viewUrl(c, E, view = 'journey.html', hash = '') {
  const q = [`data=/data/${E.recordPath}`];
  if (E.optionsPath) q.push(`options=/data/${E.optionsPath}`);
  q.push(`lang=${c.lang}`);
  return `/views/${view.replace(/\.html$/, '')}?${q.join('&')}${hash}`;   // clean addresses, as Hosting serves them
}

export const logoTile = () => `<span class="logo">${LOGO}</span>`;
export const githubFile = (p) => `${GITHUB}/blob/main/${p}`;
export const githubTree = (p) => `${GITHUB}/tree/main/${p}`;

/** <picture> with AVIF and a JPEG fallback, sized, lazy unless told otherwise */
export function picture(c, name, alt, { w, h, eager = false, cls = '' } = {}) {
  const a = c.assets.img[`${name}.avif`], j = c.assets.img[`${name}.jpg`];
  if (!j) return '';
  return `<picture>${a ? `<source srcset="/${a}" type="image/avif">` : ''}<img src="/${j}" alt="${esc(alt)}" width="${w}" height="${h}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}${cls ? ` class="${cls}"` : ''}></picture>`;
}

/** An example's card, as on the home page and the examples page */
export function exampleCard(c, id, k = 0) {
  const E = c.data.examples[id], t = c.t, X = `examples.${id}`;
  const dossier = (c.data.dossiers[id] || [])[0];
  const meta = c.fill(t(`${X}.meta`), { workflows: c.num(E.workflows), stages: c.num(E.stages), subjects: c.num(E.subjects), instances: c.num(E.instances), runs: c.num(E.runs), journeys: c.num(E.journeys.length) });
  const goal = c.fill(t(`${X}.goal`), { of: c.of(E.goal) });
  const second = dossier && !dossier.files.pdf
    ? `<a class="btn sm s" href="${c.url(`/examples/${E.slug}`)}#dossier"><span>${esc(t('examples.page.dossierOpen'))}</span>${ic('arrow', 15)}</a>`
    : dossier && dossier.files.pdf
    ? `<a class="btn sm s" href="/downloads/${id}/${dossier.files.pdf.file}" download>${ic('down', 15)}<span>${esc(c.fill(t('common.dossierPdf'), { size: c.bytes(dossier.files.pdf.bytes) }))}</span></a>`
    : `<a class="btn sm s" href="${c.url(`/examples/${E.slug}`)}#replay"><span>${esc(t('examples.claims.replay'))}</span>${ic('arrow', 15)}</a>`;
  return `<article class="card ex rv">
<div class="media">${picture(c, `card-${E.image}`, '', { w: 800, h: 380 })}<a class="watch" href="${c.url(`/examples/${E.slug}`)}#film">${ic('play', 13)}<span>${esc(t('common.watchFilm'))}<span class="sr">: ${esc(t(`${X}.name`))}</span></span></a></div>
<div class="in"><h3><a href="${c.url(`/examples/${E.slug}`)}">${esc(t(`${X}.name`))}</a></h3><p>${esc(t(`${X}.card`))}</p><span class="meta">${esc(meta)}</span><span class="chips"><span class="chip ok">${esc(goal)}</span></span>
<div class="row"><a class="btn sm s" href="${viewUrl(c, E)}" target="_blank" rel="noopener"><span>${esc(t('common.openLive'))}<span class="sr">: ${esc(t(`${X}.name`))} (${esc(t('common.newTab'))})</span></span>${ic('ext', 14)}</a>${second}</div></div></article>`;
}
