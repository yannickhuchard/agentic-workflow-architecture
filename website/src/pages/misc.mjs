// Why AWA, privacy, the blog, and the page not found.
import fs from 'node:fs';
import path from 'node:path';
import { esc, ic, inline } from '../lib/html.mjs';
import { pageHead, sectionHead } from '../lib/components.mjs';
import { GROUPS, docPage } from './spec.mjs';
import { LANGS, urlFor, MCP } from '../lib/layout.mjs';
import { renderMarkdown } from '../lib/markdown.mjs';
import { readTranslation } from '../lib/translations.mjs';

export function whyPage(c) {
  const t = c.t, P = 'why', S = c.data.spec;
  const sec = (n) => `${c.url('/spec/read')}#${S.anchors[n]}`;
  const tension = `<section class="s first" aria-labelledby="tension-h"><div class="wrap">${sectionHead(c, { eyebrow: t(`${P}.tension.eyebrow`), h2: t(`${P}.tension.h2`), p: t(`${P}.tension.p`), id: 'tension-h' })}
<div class="grid2">${['agents', 'business'].map((k) => `<div class="card pad stack rv"><h3>${esc(t(`${P}.tension.${k}`))}</h3><ul class="checks">${t(`${P}.tension.${k}L`).map((x) => `<li>${ic('check', 14)}<span>${esc(x)}</span></li>`).join('')}</ul></div>`).join('')}</div></div></section>`;
  const fixes = `<section class="s" aria-labelledby="fixes-h"><div class="wrap">${sectionHead(c, { eyebrow: t('home.principle.eyebrow'), h2: t(`${P}.fixesH2`), id: 'fixes-h' })}
<div class="grid3 three">${[1, 2, 3].map((n) => `<div class="card pad stack rv"><span class="n c-j" aria-hidden="true">${n}</span><h3>${esc(t(`home.principle.b${n}t`))}</h3><p>${esc(t(`home.principle.b${n}d`))}</p><span class="refs">${esc(t(`home.principle.b${n}r`))}</span></div>`).join('')}</div></div></section>`;
  const std = `<section class="s" aria-labelledby="std-h"><div class="wrap">${sectionHead(c, { eyebrow: t(`${P}.std.eyebrow`), h2: t(`${P}.std.h2`), p: t(`${P}.std.p`), id: 'std-h' })}
<div class="groups">${GROUPS.map(([g, items]) => `<div class="card rv"><h3>${esc(t(`spec.groups.${g}`))}</h3><p class="muted">${esc(t(`${P}.std.${g}`))}</p><div class="secchips">${items.map(([k, ns]) => `<a href="${sec(ns[0])}">${esc(t(`spec.items.${k}`))} <b>§ ${ns.join(', ')}</b></a>`).join('')}</div></div>`).join('')}</div></div></section>`;
  const cmp = t(`${P}.cmp.rows`);
  const compare = `<section class="s" id="compare" aria-labelledby="cmp-h"><div class="wrap">${sectionHead(c, { eyebrow: t(`${P}.cmp.eyebrow`), h2: t(`${P}.cmp.h2`), p: t(`${P}.cmp.p`), id: 'cmp-h' })}
<div class="card rv"><div class="table-wrap" tabindex="0" role="region" aria-label="${esc(t(`${P}.cmp.h2`))}"><table class="cmp"><thead><tr><th scope="col">${esc(t(`${P}.cmp.cols.what`))}</th><th scope="col">${esc(t(`${P}.cmp.cols.mapped`))}</th><th scope="col">${esc(t(`${P}.cmp.cols.best`))}</th><th scope="col">${esc(t(`${P}.cmp.cols.adds`))}</th></tr></thead><tbody>${cmp.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</tbody></table></div></div>
<p class="note">${ic('doc', 14)}<span>${inline(c.fill(t(`${P}.cmp.more`), { interchange: c.url('/spec/interchange') }))}</span></p>
<div class="grid4 block">${t(`${P}.uses`).map(([name, p, n]) => `<a class="lcard rv" href="${sec(n)}"><span class="t"><span>${esc(name)}</span><span class="muted">§ ${n}</span></span><p>${esc(p)}</p></a>`).join('')}</div></div></section>`;
  const who = `<section class="s" aria-labelledby="who-h"><div class="wrap">${sectionHead(c, { eyebrow: t(`${P}.who.eyebrow`), h2: t(`${P}.who.h2`), id: 'who-h' })}
<div class="grid3">${t(`${P}.who.list`).map(([title, p, label, href]) => `<div class="card persona rv"><h3>${esc(title)}</h3><p>${esc(p)}</p><a href="${c.link(href)}">${esc(label)} →</a></div>`).join('')}</div></div></section>`;
  const band = `<div class="wrap next"><div class="card band"><div><h2>${esc(t(`${P}.band.h`))}</h2><p>${esc(t(`${P}.band.p`))}</p></div><div class="row"><button type="button" class="btn p" data-copy="${MCP}">${ic('copy', 17)}<span data-label>${esc(t('common.copyAddress'))}</span></button><a class="btn s" href="${c.url('/spec')}">${esc(t('home.hero.spec'))}</a></div></div></div>`;
  return {
    kind: 'why', section: 'why', title: t('nav.why'), description: t(`${P}.lead`), solidHeader: true,
    body: pageHead(c, { crumbs: [[t('nav.why'), '']], h1: t(`${P}.h1`), lead: t(`${P}.lead`) }) + tension + fixes + std + compare + who + band,
  };
}

export function privacyPage(c) {
  const t = c.t, P = 'privacy';
  return {
    kind: 'privacy', section: null, title: t(`${P}.title`), description: t(`${P}.description`), solidHeader: true,
    body: `${pageHead(c, { crumbs: [[t(`${P}.title`), '']], h1: t(`${P}.h1`), lead: c.fill(t(`${P}.intro`), { mcp: MCP }) })}
<div class="wrap narrow"><div class="stack lg">${t(`${P}.sections`).map(([h, ...paras], k) => `<section class="card pad stack" aria-labelledby="p${k}"><h2 class="h3" id="p${k}">${esc(h)}</h2>${paras.map((x) => (Array.isArray(x) ? `<ul class="checks">${x.map((li) => `<li>${ic('check', 14)}<span>${inline(li)}</span></li>`).join('')}</ul>` : `<p>${inline(x)}</p>`)).join('')}</section>`).join('')}
<p class="muted">${esc(c.fill(t(`${P}.updated`), { date: c.date('2026-12-04') }))}</p></div></div>`,
  };
}

export function blogPosts(REPO) {
  return fs.readdirSync(path.join(REPO, 'blog')).filter((f) => f.endsWith('.md')).sort().map((f) => {
    const text = fs.readFileSync(path.join(REPO, 'blog', f), 'utf8');
    const fm = /^---\n([\s\S]*?)\n---/.exec(text);
    const get = (k) => ((fm && new RegExp(`^${k}:\\s*"?(.*?)"?$`, 'm').exec(fm[1])) || [])[1] || '';
    return { slug: f.slice(0, -3), file: `blog/${f}`, title: get('title'), date: get('date') };
  });
}

export function blogIndex(c) {
  const t = c.t, posts = blogPosts(c.REPO);
  return {
    kind: 'blog', section: null, title: t('blog.title'), description: t('blog.lead'), solidHeader: true,
    body: `${pageHead(c, { crumbs: [[t('blog.title'), '']], h1: t('blog.h1'), lead: t('blog.lead') })}
<div class="wrap narrow"><div class="stack lg">${posts.map((p) => `<article class="card pad stack"><span class="muted">${esc(c.date(p.date))}</span>${((tr) => `<h2 class="h3"${c.lang !== 'en' && !tr ? ' lang="en"' : ''}><a href="${c.url(`/blog/${p.slug}`)}">${esc((tr && tr.front.title) || p.title)}</a></h2>`)(readTranslation(c.REPO, c.lang, p.file))}</article>`).join('')}</div></div>`,
  };
}

export function blogPost(c, p) {
  const slug = p.split('/').pop();
  const post = blogPosts(c.REPO).find((x) => x.slug === slug);
  const page = docPage(c, { file: post.file, section: null, crumbs: [[c.t('blog.title'), c.url('/blog')]], intro: `<p class="muted">${esc(c.date(post.date))}</p>` });
  return page;
}

export function notFound(c) {
  const blocks = LANGS.map((L) => `<div class="stack" lang="${L.code}"><h${L.code === 'en' ? 1 : 2} class="${L.code === 'en' ? '' : 'h3'}">${esc(c.tl(L.code, 'notfound.h1'))}</h${L.code === 'en' ? 1 : 2}><p class="muted">${esc(c.tl(L.code, 'notfound.p'))}</p><a class="btn ${L.code === 'en' ? 'p' : 's'} sm" href="${urlFor(L.code, '/')}" hreflang="${L.code}">${esc(c.tl(L.code, 'notfound.home'))}</a></div>`).join('');
  return { kind: 'notfound', section: null, title: c.t('notfound.title'), description: c.t('notfound.p'), solidHeader: true, noindex: true, altPath: '/', body: `<div class="wrap notfound"><div class="grid2">${blocks}</div></div>` };
}
