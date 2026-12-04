// The frame of every page: head, header with the language menu and the connect panel, the mobile menu, footer.
import { esc, ic, inline, LOGO, GITHUB } from './html.mjs';
import { GITHUB as REPO_URL } from './markdown.mjs';

export const SITE = 'https://agentic-workflow-architecture.web.app';
export const MCP = `${SITE}/mcp`;
export const LANGS = [
  { code: 'en', name: 'English', prefix: '', locale: 'en-GB', og: 'en_GB' },
  { code: 'fr', name: 'Français', prefix: '/fr', locale: 'fr-FR', og: 'fr_FR' },
  { code: 'de', name: 'Deutsch', prefix: '/de', locale: 'de-DE', og: 'de_DE' },
  { code: 'lb', name: 'Lëtzebuergesch', prefix: '/lb', locale: 'lb-LU', og: 'lb_LU' },
];
/** Below this width the header shows its menu instead of the links, measured per language (board 20b) */
export const COLLAPSE = { en: 1080, fr: 1300, de: 1180, lb: 1480 };

export const NAV = [
  ['why', '/why'], ['how', '/how-it-works'], ['examples', '/examples'], ['use', '/use'], ['spec', '/spec'], ['compliance', '/compliance'], ['community', '/community'],
];

export function urlFor(lang, p) {
  const L = LANGS.find((l) => l.code === lang);
  if (p === '/') return L.prefix ? `${L.prefix}/` : '/';
  return `${L.prefix}${p}`;
}

function header(c) {
  const { t, lang, page } = c;
  const links = NAV.map(([k, p]) => `<a href="${c.url(p)}"${page.section === k ? ' aria-current="page"' : ''} data-nav="${k}">${esc(t(`nav.${k}`))}</a>`).join('');
  const langs = LANGS.map((L) => `<li><a href="${urlFor(L.code, page.altPath || page.path)}" hreflang="${L.code}" lang="${L.code}" data-lang="${L.code}"${L.code === lang ? ' aria-current="true"' : ''}><span>${L.code === lang ? ic('check', 15) : ''}</span>${esc(L.name)}<small>${L.code.toUpperCase()}</small></a></li>`).join('');
  return `<a class="skip" href="#main">${esc(t('common.skip'))}</a>
<header class="top${page.solidHeader ? ' always' : ''}" id="top"><div class="in">
<a class="brand" href="${c.url('/')}" aria-label="${esc(t('common.home'))}">${LOGO}AWA</a>
<nav class="links" aria-label="${esc(t('common.mainNav'))}">${links}</nav>
<div class="tools">
<div class="lang"><button type="button" aria-expanded="false" aria-controls="langs" aria-label="${esc(t('common.language'))}: ${esc(LANGS.find((l) => l.code === lang).name)}">${ic('globe', 16)}<span>${lang.toUpperCase()}</span>${ic('chev', 14)}</button><ul id="langs" aria-label="${esc(t('common.language'))}">${langs}</ul></div>
<a class="icon-btn gh" href="${REPO_URL}" rel="noopener" aria-label="${esc(t('common.github'))}">${GITHUB}</a>
<div class="connect-wrap"><button type="button" class="btn sm p connect" aria-expanded="false" aria-controls="connect-panel" data-mcp="${MCP}">${ic('plug', 16)}<span class="long">${esc(t('common.connect'))}</span><span class="short" hidden>MCP</span></button>
<div class="panel" id="connect-panel" role="dialog" aria-label="${esc(t('common.connect'))}"><b>${esc(t('common.mcpAddress'))}</b><p>${inline(t('common.connectPanel'))}</p>
<div class="copy"><code>${MCP}</code><button type="button" class="btn p" data-copy="${MCP}">${ic('copy', 17)}<span data-label>${esc(t('common.copy'))}</span></button></div>
<a class="btn g" href="${c.url('/use')}#mcp"><span>${esc(t('common.stepsFor'))}</span>${ic('arrow', 16)}</a></div></div>
<button type="button" class="icon-btn menu-btn" aria-expanded="false" aria-controls="sheet" aria-label="${esc(t('common.menu'))}">${ic('menu', 20)}</button>
</div></div></header>
<div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-label="${esc(t('common.menu'))}">
<nav aria-label="${esc(t('common.mainNav'))}">${NAV.map(([k, p]) => `<a href="${c.url(p)}"${page.section === k ? ' aria-current="page"' : ''}>${esc(t(`nav.${k}`))}${ic('arrow', 18)}</a>`).join('')}</nav>
<p class="lbl" id="sheet-lang">${esc(t('common.language'))}</p>
<div class="langs" role="group" aria-labelledby="sheet-lang">${LANGS.map((L) => `<a href="${urlFor(L.code, page.altPath || page.path)}" hreflang="${L.code}" lang="${L.code}" data-lang="${L.code}"${L.code === lang ? ' aria-current="true"' : ''}>${L.code === lang ? ic('check', 15) : ''}${esc(L.name)}</a>`).join('')}</div>
<div class="mcpbox"><span>${esc(t('common.mcpAddress'))}</span><code>${MCP}</code><button type="button" class="btn p" data-copy="${MCP}">${ic('copy', 17)}<span data-label>${esc(t('common.copy'))}</span></button></div>
<a class="btn s ghl" href="${REPO_URL}" rel="noopener">${GITHUB}GitHub</a>
</div>`;
}

function footer(c) {
  const { t, lang, page } = c;
  const col = (title, items) => `<div><h2>${esc(title)}</h2><ul>${items.map(([label, href]) => `<li><a href="${href}"${/^https?:/.test(href) ? ' rel="noopener"' : ''}>${esc(label)}</a></li>`).join('')}</ul></div>`;
  return `<footer class="foot"><div class="wrap"><div class="grid">
<div class="about"><a class="brand" href="${c.url('/')}" aria-label="${esc(t('common.home'))}">${LOGO}AWA</a><p>${esc(t('footer.tag'))}</p>
<div class="langs" role="group" aria-label="${esc(t('common.language'))}">${LANGS.map((L) => `<a href="${urlFor(L.code, page.altPath || page.path)}" hreflang="${L.code}" lang="${L.code}" data-lang="${L.code}"${L.code === lang ? ' aria-current="true"' : ''}>${esc(L.name)}</a>`).join('')}</div>
<div class="theme" role="group" aria-label="${esc(t('common.theme'))}"><button type="button" data-theme-set="light" aria-pressed="false">${esc(t('common.light'))}</button><button type="button" data-theme-set="dark" aria-pressed="true">${esc(t('common.dark'))}</button><button type="button" data-theme-set="system" aria-pressed="false">${esc(t('common.system'))}</button></div>
<small>${inline(c.fill(t('footer.legal'), { version: c.data.spec.version, privacy: c.url('/privacy') }))}</small></div>
${col(t('footer.learn'), [[t('nav.why'), c.url('/why')], [t('nav.how'), c.url('/how-it-works')], [t('nav.examples'), c.url('/examples')], [t('footer.blog'), c.url('/blog')]])}
${col(t('footer.use'), [[t('footer.mcp'), c.url('/use') + '#mcp'], [t('footer.plugins'), c.url('/use') + '#plugins'], [t('footer.skill'), c.url('/use') + '#skill'], [t('footer.sdks'), c.url('/use') + '#sdks'], [t('footer.views'), c.url('/use') + '#views']])}
${col(t('footer.standard'), [[t('nav.spec'), c.url('/spec')], [t('footer.conformance'), c.url('/spec/conformance')], [t('footer.schemas'), c.url('/spec/schemas')], [t('footer.interchange'), c.url('/spec/interchange')], [t('nav.compliance'), c.url('/compliance')]])}
${col(t('nav.community'), [[t('footer.governance'), c.url('/community/governance')], [t('footer.proposals'), c.url('/community/proposals')], [t('footer.roadmap'), c.url('/community/roadmap')], [t('footer.privacy'), c.url('/privacy')], ['GitHub', REPO_URL]])}
</div></div></footer>`;
}

/** The whole document. `body` is the page's main content; `c.hashes` collects nothing here: the build hashes the inline code it writes. */
export function documentFor(c, body) {
  const { t, lang, page, assets } = c;
  const L = LANGS.find((l) => l.code === lang);
  const canonical = SITE + urlFor(lang, page.altPath || page.path);
  const alternates = LANGS.map((x) => `<link rel="alternate" hreflang="${x.code}" href="${SITE}${urlFor(x.code, page.altPath || page.path)}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${SITE}${urlFor('en', page.altPath || page.path)}">`;
  const title = page.title === 'AWA' ? t('home.title') : `${page.title} · AWA`;
  const strings = {
    copy: t('common.copy'), copied: t('common.copied'), copiedSay: t('common.copiedSay'), pause: t('common.pause'), play: t('common.play'),
    suggest: t('common.suggest'), dismiss: t('common.dismiss'), lang, collapse: COLLAPSE[lang], ...(page.strings || {}),
  };
  return `<!doctype html>
<html lang="${lang}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(page.description)}">${page.noindex ? '\n<meta name="robots" content="noindex">' : ''}
<link rel="canonical" href="${canonical}">
${alternates}
<meta property="og:type" content="website"><meta property="og:site_name" content="Agentic Workflow Architecture"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(page.description)}"><meta property="og:url" content="${canonical}"><meta property="og:locale" content="${L.og}"><meta property="og:image" content="${SITE}/${assets.social}">
<meta name="theme-color" content="#0b0f19">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/${assets.fonts['SpaceGrotesk-latin.woff2']}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/${assets.fonts['Inter-latin.woff2']}" as="font" type="font/woff2" crossorigin>
<script>${assets.headScript}</script>
<style>${assets.css}</style>
<link rel="sitemap" type="application/xml" href="/sitemap.xml">
</head>
<body data-page="${page.kind}">
${header(c)}
<main id="main" tabindex="-1">
${body}
</main>
${footer(c)}
<div class="toast" role="status" aria-live="polite" id="toast"></div>
<script type="application/json" id="strings">${JSON.stringify(strings).replace(/</g, '\\u003c')}</script>
${page.json ? `<script type="application/json" id="page-data">${JSON.stringify(page.json).replace(/</g, '\\u003c')}</script>` : ''}
<script type="module" src="/${assets.siteJs}"></script>
</body>
</html>
`;
}
