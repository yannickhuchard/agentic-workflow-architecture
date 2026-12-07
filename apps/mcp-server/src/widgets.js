// Widgets: each is one self-contained HTML resource built from a view in
// tools/visualization, with the MCP Apps bridge added. Nothing in a widget
// loads from the network.
//
// To add a widget, add one entry to WIDGETS (see README.md, "Adding a widget").
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { PACKAGE_ROOT, VIEWS_DIR, RELEASE } from './sdk.js';

const WIDGET_SOURCES = path.join(PACKAGE_ROOT, 'src/widgets');
const NETWORK_OFF = path.join(WIDGET_SOURCES, 'network-off.js');
const inline_script = code => `<script>${code.replace(/<\/script/gi, '<\\/script')}</script>`;
const inline_style = css => `<style>${css.replace(/<\/style/gi, '<\\/style')}</style>`;

/**
 * Turn an HTML file and the local scripts it refers to into one self-contained document.
 *
 * @param options.html     path of the HTML file
 * @param options.drop     file names of <script src> or <link rel=stylesheet> to leave out (sample data, the fonts)
 * @param options.prelude  JavaScript files to run first, at the start of <head>. Default: the script that closes the network
 * @param options.styles   CSS files to add at the end of <head>
 * @param options.scripts  JavaScript files to add at the end of <body>, in order
 * @param options.replace  { "__TOKEN__": "value" } replaced in the added scripts
 * @returns the HTML text. Throws if anything in it would still load from somewhere else.
 */
export function bundle_widget({ html, drop = [], prelude = [NETWORK_OFF], styles = [], scripts = [], replace = {} }) {
    const directory = path.dirname(html);
    let document = fs.readFileSync(html, 'utf8');
    // Local scripts are inlined in place, so that load order is unchanged. The catalogues of the views' languages
    // (i18n/<lang>.js) are inlined last, with only the messages the widget's own code asks for
    const catalogues = [];
    document = document.replace(/<script\b([^>]*)\bsrc=(["'])([^"']+)\2([^>]*)>\s*<\/script>/gi, (tag, before, quote, src) => {
        if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(src)) throw new Error(`${path.basename(html)} loads a script from ${src}: a widget must be self-contained`);
        const file = path.resolve(directory, src);
        if (!file.startsWith(directory + path.sep)) throw new Error(`${path.basename(html)} loads a script outside its directory: ${src}`);
        if (drop.includes(path.basename(file))) return '';
        if (path.basename(path.dirname(file)) === 'i18n') { catalogues.push(file); return `\u0000catalogue:${catalogues.length - 1}\u0000`; }
        return inline_script(fs.readFileSync(file, 'utf8'));
    });
    // Local style sheets are inlined too, with the files they name as data; a sheet in drop is left out. The widgets
    // drop awa-fonts.css: a host's policy allows no fonts (no font-src), so the views fall back to the system's typefaces
    document = document.replace(/<link\b(?=[^>]*\brel=["']?stylesheet)[^>]*\bhref=(["'])([^"']+)\1[^>]*>/gi, (tag, quote, href) => {
        if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(href)) throw new Error(`${path.basename(html)} is not self-contained: it links a style sheet from ${href}`);
        const file = path.resolve(directory, href);
        if (!file.startsWith(directory + path.sep)) throw new Error(`${path.basename(html)} links a style sheet outside its directory: ${href}`);
        if (drop.includes(path.basename(file))) return '';
        const css = fs.readFileSync(file, 'utf8').replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/g, (all, q, ref) => {
            if (/^data:/i.test(ref)) return all;
            const asset = path.resolve(path.dirname(file), ref);
            if (!asset.startsWith(directory + path.sep) || !/\.woff2$/i.test(asset)) throw new Error(`${path.basename(file)} names ${ref}: only fonts beside the views can be inlined`);
            return `url(data:font/woff2;base64,${fs.readFileSync(asset).toString('base64')})`;
        });
        return inline_style(css);
    });
    if (catalogues.length) {
        const code = document + scripts.map(file => fs.readFileSync(file, 'utf8')).join('\n');
        document = document.replace(/\u0000catalogue:(\d+)\u0000/g, (all, i) => inline_script(catalogue_for(catalogues[Number(i)], code)));
    }
    const fill = text => Object.entries({ __AWA_WIDGET_VERSION__: RELEASE, ...replace }).reduce((out, [token, value]) => out.split(token).join(String(value)), text);
    const added_styles = styles.map(file => inline_style(fs.readFileSync(file, 'utf8'))).join('');
    const added_scripts = scripts.map(file => inline_script(fill(fs.readFileSync(file, 'utf8')))).join('');
    const first = prelude.map(file => inline_script(fs.readFileSync(file, 'utf8'))).join('');
    if (!/<head(\s[^>]*)?>/i.test(document) || !/<\/head>/i.test(document) || !/<\/body>/i.test(document)) throw new Error(`${path.basename(html)} needs a <head> and a <body>`);
    document = document.replace(/<head(\s[^>]*)?>/i, tag => `${tag}${first}`).replace(/<\/head>/i, () => `${added_styles}</head>`).replace(/<\/body>(?![\s\S]*<\/body>)/i, () => `${added_scripts}</body>`);
    assert_self_contained(document, path.basename(html));
    return document;
}

/**
 * A catalogue of the views' words (tools/visualization/i18n/<lang>.js) with only the messages the code of a widget asks
 * for: a key named in quotes, or one a template completes from its prefix (`film.chapter.${k}`, 'rp.s.' + state).
 */
export function catalogue_for(file, code) {
    const keys = new Set(), prefixes = new Set();
    for (const m of code.matchAll(/['"`]([a-z][a-z0-9_]*(?:\.[A-Za-z0-9_\-]+)+)['"`]/g)) keys.add(m[1]);
    for (const m of code.matchAll(/`([a-z][a-z0-9_]*(?:\.[A-Za-z0-9_\-]+)*\.)\$\{/g)) prefixes.add(m[1]);
    for (const m of code.matchAll(/['"]([a-z][a-z0-9_]*(?:\.[A-Za-z0-9_\-]+)*\.)['"]\s*\+/g)) prefixes.add(m[1]);
    const required = createRequire(import.meta.url);
    delete required.cache[required.resolve(file)];
    const catalogue = required(file), messages = {};
    for (const [key, message] of Object.entries(catalogue.messages)) if (keys.has(key) || [...prefixes].some(p => key.startsWith(p))) messages[key] = message;
    const kept = { ...catalogue, messages };
    return `// ${path.basename(file)}: the messages of this widget, from tools/visualization/i18n\n(function (root) { (root.AWA_I18N_CATALOGUES = root.AWA_I18N_CATALOGUES || {})[${JSON.stringify(catalogue.lang)}] = ${JSON.stringify(kept)}; })(typeof window !== 'undefined' ? window : globalThis);`;
}

/** Refuse markup that would make the browser fetch something */
export function assert_self_contained(document, name = 'widget') {
    const checks = [
        [/<script\b[^>]*\bsrc\s*=/i, 'a script loaded by address'],
        [/<link\b[^>]*\bhref\s*=/i, 'a linked resource'],
        [/<(?:img|iframe|video|audio|source|embed|object)\b[^>]*\b(?:src|data)\s*=\s*["']?(?!data:|["']?\s*\+|\$\{)[a-z/.]/i, 'an embedded resource loaded by address'],
        [/@import\b/i, 'a CSS import'],
        [/url\(\s*["']?(?:https?:)?\/\//i, 'a CSS resource loaded by address'],
    ];
    for (const [pattern, what] of checks) if (pattern.test(document)) throw new Error(`${name} is not self-contained: it has ${what}`);
}

const view = file => path.join(VIEWS_DIR, file);
const own = file => path.join(WIDGET_SOURCES, file);

/**
 * The widgets the server offers. `uri` is versioned: change the suffix when the
 * HTML changes in a way hosts must not serve from cache.
 */
export const WIDGETS = {
    journeys: {
        uri: 'ui://awa/journeys-v5.html',
        description: 'Customer journeys at four heights: all journeys, one journey on calendar time, one customer\'s journey with mood, touchpoints and what changed hands, and the workflow run behind any moment, also told as a film. Shows simulated or exported records; it executes nothing.',
        bundle: { html: view('journey.html'), drop: ['awa-fonts.css', 'journey-story.js', 'journey-story-builder.js', 'awa-map.js', 'dashboard-sample.js', 'awa-kpis.js', 'awa-recommendations.js', 'awa-dossier.js', 'awa-dossier-html.js'], styles: [own('journey.css')], scripts: [own('host-bridge.js'), own('journey-bridge.js')] },
    },
    workflow: {
        uri: 'ui://awa/workflow-graph-v3.html',
        description: 'An AWA workflow as a graph: activities with their actor type and role, decisions, events and edges, with the data each activity takes in and gives out, the contexts it reads and writes, and the access it needs. A definition view; it executes nothing.',
        bundle: { html: view('replay.html'), drop: ['replay-sample.js'], styles: [own('workflow.css')], scripts: [own('host-bridge.js'), own('workflow-bridge.js')], replace: { __AWA_WIDGET_MODE__: 'workflow' } },
    },
    run: {
        uri: 'ui://awa/run-replay-v3.html',
        description: 'A simulated run of an AWA workflow replayed over its graph from the execution journal: the path taken, decisions, waits, simulated tool calls and failures, step by step. Simulation only; no tool, model or command was executed.',
        bundle: { html: view('replay.html'), drop: ['replay-sample.js'], styles: [own('workflow.css')], scripts: [own('host-bridge.js'), own('workflow-bridge.js')], replace: { __AWA_WIDGET_MODE__: 'run' } },
    },
    dashboard: {
        uri: 'ui://awa/dashboard-v3.html',
        description: 'The measures of journeys and workflows (AWA specification section 21): who is stuck and who is to act, what became of the journeys that started, how each workflow\'s runs went, where the time goes, and counts over time. Every rate is shown with its count, and any number opens the customers or runs behind it. Shows simulated or exported records; it executes nothing.',
        bundle: { html: view('dashboard.html'), drop: ['awa-fonts.css', 'dashboard-sample.js'], scripts: [own('host-bridge.js'), own('dashboard-bridge.js')] },
    },
    map: {
        uri: 'ui://awa/map-v1.html',
        description: 'A customer journey on one page: its stages side by side, who does what in each (customer, AI agents, people, systems, partners), milestones and ways out.',
        bundle: { html: view('map.html'), drop: ['awa-fonts.css'], scripts: [own('host-bridge.js'), own('map-bridge.js')] },
    },
};

const cache = new Map();
/** The HTML of a widget, bundled once per process */
export function widget_html(name) {
    if (!cache.has(name)) {
        const widget = WIDGETS[name];
        if (!widget) throw new Error(`Unknown widget "${name}"`);
        cache.set(name, bundle_widget(widget.bundle));
    }
    return cache.get(name);
}
