// Renders the repository's Markdown documents (the specification, the compliance guide, the governance...) to HTML
// with GitHub's heading anchors, so that every link into them keeps working, and with their links rewritten: to
// the page of this site that renders the target, or to the file on GitHub.
import fs from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';
import { esc, ic } from './html.mjs';
import { readTranslation, frontMatter } from './translations.mjs';

export const GITHUB = 'https://github.com/yannickhuchard/agentic-workflow-architecture';

/** Repository files that this site renders, and where */
export const RENDERED = {
  'docs/specification.md': '/spec/read',
  'docs/compliance/eu-ai-act.md': '/compliance/guide',
  'docs/interchange.md': '/spec/interchange',
  'GOVERNANCE.md': '/community/governance',
  'ROADMAP.md': '/community/roadmap',
  'docs/proposals/README.md': '/community/proposals',
  'blog/awa-legacy-to-agentic.md': '/blog/awa-legacy-to-agentic',
};
for (const n of ['0001', '0002', '0003', '0004', '0005']) RENDERED[`docs/proposals/${n}`] = `/community/proposals/${n}`;

export function slug(text) {
  return text.toLowerCase().trim().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
}

/**
 * render(file, { REPO, url(sitePath), skipTitle, transform, lang }) → { html, toc, title, front, translation }
 * url(sitePath) turns a site path into the address for the page's language. With a lang other than English and a
 * translation of the file (translations.mjs), the translation is rendered, its headings with the English anchors.
 */
export function renderMarkdown(file, { REPO, url, skipTitle = true, transform, lang } = {}) {
  const translation = readTranslation(REPO, lang, file);
  if (translation) {
    // the anchors of the English headings, in order: the translation's headings take them one for one
    const english = render(file, { REPO, url, skipTitle, transform });
    const rendered = render(file, { REPO, url, skipTitle, transform, source: translation.text, ids: english.ids });
    const englishFront = english.front;
    return { ...rendered, front: { ...englishFront, ...translation.front }, title: translation.front.title || rendered.title, translation };
  }
  return render(file, { REPO, url, skipTitle, transform });
}

function render(file, { REPO, url, skipTitle = true, transform, source, ids: given }) {
  let { front, body: text } = frontMatter((source ?? fs.readFileSync(path.join(REPO, file), 'utf8')).replace(/\r\n/g, '\n'));
  if (transform) text = transform(text);
  const dir = path.posix.dirname(file);
  const used = new Map();
  const toc = [], ids = [];
  let title = front.title || '';

  const link = (href) => {
    if (/^(https?:|mailto:)/.test(href)) return href;
    if (href.startsWith('#')) return href;
    const [p, hash = ''] = href.split('#');
    const target = path.posix.normalize(path.posix.join(dir, p));
    const key = Object.keys(RENDERED).find((k) => k === target || (k.startsWith('docs/proposals/0') && target.startsWith(k)));
    if (key) return url(RENDERED[key]) + (hash ? '#' + hash : '');
    const abs = path.join(REPO, target);
    const isDir = fs.existsSync(abs) && fs.statSync(abs).isDirectory();
    return `${GITHUB}/${isDir ? 'tree' : 'blob'}/main/${target}${hash ? '#' + hash : ''}`;
  };

  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        const plain = inner.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
        let id = slug(plain);
        const n = used.get(id) || 0; used.set(id, n + 1); if (n) id = `${id}-${n}`;
        if (given) id = given[ids.length] || id;
        ids.push(id);
        if (depth === 1) { title = title || plain; if (skipTitle) return ''; }
        if (depth === 2 || depth === 3) toc.push({ depth, id, text: plain });
        const level = Math.min(6, depth);
        return `<h${level} id="${id}"><a class="anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a>${inner}</h${level}>\n`;
      },
      link({ href, title: t, tokens }) {
        const inner = this.parser.parseInline(tokens);
        const h = link(href);
        return `<a href="${esc(h)}"${t ? ` title="${esc(t)}"` : ''}${/^https?:/.test(h) ? ' rel="noopener"' : ''}>${inner}</a>`;
      },
      image({ href, text: alt }) {
        // images from other hosts are not loaded (the site's content security policy): their text, as a link
        return `<a href="${esc(link(href))}" rel="noopener">${esc(alt || href)}</a>`;
      },
      table(token) {
        const head = token.header.map((c, i) => `<th${token.align[i] ? ` style="text-align:${token.align[i]}"` : ''} scope="col">${this.parser.parseInline(c.tokens)}</th>`).join('');
        const body = token.rows.map((r) => `<tr>${r.map((c) => `<td>${this.parser.parseInline(c.tokens)}</td>`).join('')}</tr>`).join('\n');
        return `<div class="table-wrap" tabindex="0" role="region" aria-label="Table"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>\n`;
      },
      code({ text: code, lang }) {
        return `<div class="code-block"><pre tabindex="0"><code${lang ? ` class="lang-${esc(lang)}"` : ''}>${esc(code)}</code></pre><button type="button" class="copy-code" data-copy-from-pre aria-label="Copy">${ic('copy', 16)}</button></div>\n`;
      },
      html({ text: raw }) { return esc(raw); },
    },
  });
  let html = marked.parse(text);
  // tables keep no inline styles: the content security policy allows none on these pages
  html = html.replace(/ style="text-align:(left|right|center)"/g, ' class="ta-$1"');
  return { html, toc, title, front, ids };
}
