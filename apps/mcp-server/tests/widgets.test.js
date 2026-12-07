import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { bundle_widget, assert_self_contained, WIDGETS, widget_html } from '../src/widgets.js';
import { RELEASE } from '../src/sdk.js';

const temp = t => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'awa-mcp-widget-')); t.after(() => fs.rmSync(dir, { recursive: true, force: true })); return dir; };
const page = body => `<!doctype html><html><head><title>t</title></head><body>${body}</body></html>`;

test('bundle_widget inlines local scripts in place, drops what it is told to, and adds styles and scripts', t => {
    const dir = temp(t);
    fs.writeFileSync(path.join(dir, 'a.js'), 'window.A = "</script><script>alert(1)";');
    fs.writeFileSync(path.join(dir, 'sample.js'), 'window.SAMPLE = 1;');
    fs.writeFileSync(path.join(dir, 'bridge.js'), 'window.V = "__AWA_WIDGET_VERSION__"; window.M = "__MODE__";');
    fs.writeFileSync(path.join(dir, 'extra.css'), 'body { color: red; }');
    fs.writeFileSync(path.join(dir, 'view.html'), page('<header>h</header><script src="a.js"></script><script src="sample.js"></script><script>window.INLINE = 1;</script>'));
    const html = bundle_widget({ html: path.join(dir, 'view.html'), drop: ['sample.js'], styles: [path.join(dir, 'extra.css')], scripts: [path.join(dir, 'bridge.js')], replace: { __MODE__: 'run' } });
    assert.ok(html.includes('window.A = "<\\/script><script>alert(1)";'), 'a closing script tag inside inlined code is escaped');
    assert.equal(html.includes('SAMPLE'), false);
    assert.ok(html.includes(`window.V = "${RELEASE}"; window.M = "run";`));
    assert.ok(html.indexOf('does not use the network') < html.indexOf('window.A'), 'the network is closed before any view code runs');
    assert.ok(html.indexOf('does not use the network') > html.indexOf('<head>') && html.indexOf('does not use the network') < html.indexOf('<header>'));
    assert.ok(html.indexOf('color: red') < html.indexOf('</head>') && html.indexOf('window.V') > html.indexOf('window.INLINE'));
    assert.equal((html.match(/<\/script>/g) || []).length, 4, 'four script elements end: the prelude, a.js, the inline script and the bridge');
});

test('bundle_widget refuses anything that would load from elsewhere', t => {
    const dir = temp(t);
    const make = body => { const file = path.join(dir, `v${Math.random()}.html`); fs.writeFileSync(file, page(body)); return file; };
    assert.throws(() => bundle_widget({ html: make('<script src="https://cdn.example/x.js"></script>') }), /self-contained/);
    assert.throws(() => bundle_widget({ html: make('<script src="//cdn.example/x.js"></script>') }), /self-contained/);
    assert.throws(() => bundle_widget({ html: make('<script src="../outside.js"></script>') }), /outside its directory/);
    for (const markup of ['<link rel="stylesheet" href="https://fonts.example/a.css">', '<img src="https://example.com/a.png">', '<iframe src="https://example.com"></iframe>', '<style>@import url(a.css);</style>', '<style>body{background:url(https://example.com/a.png)}</style>', '<script src=x.js async></script>'])
        assert.throws(() => bundle_widget({ html: make(markup) }), /not self-contained|ENOENT/, markup);
    assert.doesNotThrow(() => assert_self_contained(page('<img src="data:image/png;base64,AAAA"><a href="#">x</a><svg xmlns="http://www.w3.org/2000/svg"></svg>')));
});

test('bundle_widget inlines a local style sheet and its fonts as data, or leaves it out', t => {
    const dir = temp(t);
    fs.mkdirSync(path.join(dir, 'fonts'));
    fs.writeFileSync(path.join(dir, 'fonts', 'f.woff2'), Buffer.from([1, 2, 3]));
    fs.writeFileSync(path.join(dir, 'f.css'), "@font-face{font-family:F;src:url('fonts/f.woff2') format('woff2')}");
    const file = path.join(dir, 'v.html'); fs.writeFileSync(file, page('<link rel="stylesheet" href="f.css">'));
    const html = bundle_widget({ html: file });
    assert.ok(html.includes("url(data:font/woff2;base64,AQID) format('woff2')") && !html.includes('<link'), 'the sheet and its font are inlined');
    assert.equal(bundle_widget({ html: file, drop: ['f.css'] }).includes('font-face'), false, 'a dropped sheet is left out');
    fs.writeFileSync(path.join(dir, 'f.css'), "body{background:url('../a.png')}");
    assert.throws(() => bundle_widget({ html: file }), /only fonts beside the views/);
});

test('every widget is one self-contained document built from its view, with the bridge and without sample data', () => {
    for (const [name, widget] of Object.entries(WIDGETS)) {
        const html = widget_html(name);
        assert.doesNotThrow(() => assert_self_contained(html, name));
        assert.ok(html.includes('window.AWA_HOST'), `${name} has the host bridge`);
        assert.ok(html.includes("'ui/initialize'") && html.includes('ui/notifications/tool-result') && html.includes('openai:set_globals'));
        assert.equal(/__AWA_WIDGET_[A-Z]+__/.test(html), false, `${name} has an unfilled placeholder`);
        assert.equal(html.includes('AWA_SAMPLES = ['), false, `${name} carries replay sample data`);
        assert.equal(html.includes('window.AWA_STORY ='), false, `${name} carries journey sample data`);
        // the journey view carries its words in four languages (only the messages its code asks for)
        assert.ok(html.length < (name === 'journeys' ? 520_000 : 400_000), `${name} is ${html.length} bytes`);
        assert.ok(fs.existsSync(widget.bundle.html));
        assert.equal(widget_html(name), html, 'bundled once');
    }
    assert.ok(widget_html('journeys').includes('window.AWA_show = show'), 'the journey view exposes the hook the bridge calls');
    assert.ok(widget_html('run').includes('window.AWAReplay ='), 'the replay view exposes the hook the bridge calls');
    assert.ok(widget_html('workflow').includes("var MODE = 'workflow'") && widget_html('run').includes("var MODE = 'run'"));
    assert.ok(widget_html('dashboard').includes('window.AWA_dashboard_show = show') && widget_html('dashboard').includes('AWA_MEASURES'), 'the dashboard carries the hook the bridge calls and the code that computes the measures');
    assert.ok(!widget_html('dashboard').includes('window.AWA_PORTFOLIO ='), 'and no sample record');
    for (const name of Object.keys(WIDGETS)) if (name !== 'map') assert.ok(widget_html(name).includes('window.AWA_set_brand = setBrand') && widget_html(name).includes('root.AWA_brand = api'), `${name} can take a brand`);   // a map is given its colour by the server
    assert.ok(widget_html('journeys').includes('root.AWA_GLOSSARY = glossary'), 'the journey view carries its glossary');
    assert.throws(() => widget_html('nothing'), /Unknown widget/);
});

test('a widget carries the words of its view in four languages, and only those its code asks for', () => {
    const catalogues = html => Object.fromEntries([...html.matchAll(/AWA_I18N_CATALOGUES = root\.AWA_I18N_CATALOGUES \|\| \{\}\)\["(\w+)"\] = (\{.*?\});? \}\)/g)].map(m => [m[1], JSON.parse(m[2]).messages]));
    // a map carries no catalogue: the server sends its few words in the language of the call (show_map's lang)
    for (const name of Object.keys(WIDGETS).filter(n => n !== 'map')) {
        const c = catalogues(widget_html(name));
        assert.deepEqual(Object.keys(c), ['en', 'fr', 'de', 'lb'], name);
        assert.ok(c.en['ui.language'] && c.fr['ui.language'] === 'Langue', `${name} names the switcher in each language`);
        assert.equal(c.en['print.ap.colophon'], undefined, `${name} leaves out the printed dossier's words`);
    }
    const journeys = catalogues(widget_html('journeys')), dashboard = catalogues(widget_html('dashboard')), run = catalogues(widget_html('run'));
    assert.equal(journeys.de['jv.glossary'], 'Glossar');
    assert.ok(journeys.fr['gloss.guardrail.term'] && journeys.lb['film.chapter.opening'] && journeys.de['w.expand'], 'the glossary, the film and the bridge\'s own words');
    assert.ok(dashboard.fr['db.h'] && dashboard.fr['kpi.journey.started'] && !dashboard.fr['jv.recs.map']);
    assert.ok(run.lb['rp.d.status'] && run.de['w.wf.roles'] && !run.de['db.h']);
});
