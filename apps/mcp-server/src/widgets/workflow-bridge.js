// Connects tools/visualization/replay.html to the MCP Apps host. The same view
// serves two tools: a workflow definition (the graph and what moves through it)
// and a simulated run replayed over that graph.
(function () {
    'use strict';
    var MODE = '__AWA_WIDGET_MODE__';            // "workflow" or "run"
    var $ = function (id) { return document.getElementById(id); };
    var esc = function (v) { return String(v === undefined || v === null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var list = function (items) { return Array.isArray(items) ? items : []; };
    var loaded = null;
    document.body.dataset.awaMode = MODE;
    // The words of this widget, in the view's language (awa-i18n.js); English when the catalogues are missing
    var W = function (key, params) { var I = window.AWA_I18N; return I ? I.t(window.AWA_lang ? window.AWA_lang() : 'en', key, params) : key; };

    // What the standalone page offers for opening files does not apply here
    function waiting_title() { $('title').textContent = W(MODE === 'run' ? 'w.wait.run' : 'w.wait.workflow'); }
    waiting_title();
    var box = document.querySelector('#drop .box');
    box.replaceChildren();
    var heading = document.createElement('h2'), note = document.createElement('p'), error = document.createElement('p');
    heading.textContent = W(MODE === 'run' ? 'w.simulated_run' : 'w.workflow');
    note.className = 'muted'; note.id = 'awa-wait'; note.textContent = W('w.wait.data');
    error.id = 'error'; error.setAttribute('role', 'alert');
    box.append(heading, note, error);
    function fail(text) { $('drop').hidden = false; $('awa-wait').textContent = ''; $('error').textContent = text; }

    // A fourth tab: the data that moves through the workflow
    var tab = document.createElement('button');
    tab.setAttribute('role', 'tab'); tab.id = 'tab-data'; tab.setAttribute('aria-selected', 'false'); tab.setAttribute('aria-controls', 'pane-data'); tab.textContent = W('w.tab.data');
    var pane = document.createElement('div');
    pane.className = 'pane'; pane.id = 'pane-data'; pane.setAttribute('role', 'tabpanel'); pane.setAttribute('aria-labelledby', 'tab-data');
    document.querySelector('.tabs').append(tab);
    document.querySelector('aside').append(pane);
    function show_data(on) {
        tab.setAttribute('aria-selected', String(on)); pane.classList.toggle('active', on);
        if (on) ['step', 'node', 'log'].forEach(function (name) { $('tab-' + name).setAttribute('aria-selected', 'false'); $('pane-' + name).classList.remove('active'); });
    }
    tab.addEventListener('click', function () { show_data(true); });
    ['step', 'node', 'log'].forEach(function (name) { $('tab-' + name).addEventListener('click', function () { show_data(false); }); });
    // Selecting a node opens the view's own Node tab
    $('nodes').addEventListener('click', function () { show_data(false); }, true);
    $('nodes').addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') show_data(false); }, true);

    // The view describes a node as part of a run. For a definition there is no run: drop its run status and the remark that nothing happened yet.
    new MutationObserver(function () {
        if (document.body.dataset.awaMode !== 'workflow') return;
        $('pane-node').querySelectorAll('dt').forEach(function (dt) { if (dt.textContent === W('rp.d.status')) { if (dt.nextElementSibling) dt.nextElementSibling.remove(); dt.remove(); } });
        $('pane-node').querySelectorAll('p.muted').forEach(function (p) { if (p.textContent === W('rp.nothing')) p.remove(); });
    }).observe($('pane-node'), { childList: true });
    function workflow_title() { if (MODE === 'workflow') document.querySelector('header h1').textContent = W('w.workflow.h'); }
    workflow_title();

    var expand = document.createElement('button');
    expand.className = 'btn'; expand.id = 'awa-expand'; expand.type = 'button'; expand.textContent = W('w.expand');
    document.querySelector('header').append(expand);

    function chips(items) { return list(items).length ? list(items).map(function (i) { return '<span class="awa-chip">' + esc(i) + '</span>'; }).join(' ') : '<span class="muted">' + esc(W('w.wf.none')) + '</span>'; }
    function render_data(data, summary) {
        var out = '';
        if (summary) {
            out += '<h2>' + esc(W('w.run.h', { status: summary.status })) + '</h2><p class="muted">' + esc(W('w.run.simulated')) + '</p><dl>';
            out += '<dt>' + esc(W('w.run.path')) + '</dt><dd>' + (list(summary.path).map(esc).join(' → ') || esc(W('w.run.nothing'))) + '</dd>';
            list(summary.decisions).forEach(function (d) { out += '<dt>' + esc(d.decision) + '</dt><dd>' + esc(d.rule || d.option || d.reason || (d.used_default ? W('w.run.default_edge') : '')) + (d.outputs ? ' <code>' + esc(JSON.stringify(d.outputs)) + '</code>' : '') + '</dd>'; });
            if (list(summary.waiting_for).length) out += '<dt>' + esc(W('w.run.waiting_for')) + '</dt><dd>' + list(summary.waiting_for).map(function (w) { return esc(W('w.run.at', { event: w.event, at: w.at })); }).join(', ') + '</dd>';
            list(summary.failures).forEach(function (f) { out += '<dt>' + esc(W('w.run.failed')) + '</dt><dd>' + esc(f.at) + ': ' + esc(f.message) + '</dd>'; });
            if (summary.cost) out += '<dt>' + esc(W('w.run.cost')) + '</dt><dd>' + esc(W('w.run.cost.value', { amount: summary.cost.amount, currency: summary.cost.currency })) + '</dd>';
            if (summary.stopped) out += '<dt>' + esc(W('w.run.stopped')) + '</dt><dd>' + esc(summary.stopped) + '</dd>';
            out += '</dl>';
        }
        if (!data) { pane.innerHTML = out; return; }
        var c = data.counts || {};
        out += (summary ? '<h3>' + esc(W('w.wf.the_workflow')) + '</h3>' : '') + '<h2>' + esc(data.workflow && data.workflow.name) + '</h2>';
        if (data.workflow && data.workflow.description) out += '<p class="muted">' + esc(data.workflow.description) + '</p>';
        out += '<p>' + esc(W('w.wf.counts', { activities: c.activities, decisions: c.decisions, events: c.events, roles: c.roles, contexts: c.contexts })) + '</p>';
        out += '<h3>' + esc(W('w.wf.roles')) + '</h3>';
        out += list(data.roles).length ? '<ul>' + list(data.roles).map(function (r) { return '<li><b>' + esc(r.name) + '</b> <span class="tag execution">' + esc(r.actor_type) + '</span>' + (r.model ? ' <span class="muted">' + esc(W('w.wf.model', { model: r.model })) + '</span>' : '') + '<br><span class="muted">' + (list(r.activities).map(esc).join(', ') || esc(W('w.wf.no_activity'))) + '</span></li>'; }).join('') + '</ul>' : '<p class="muted">' + esc(W('w.wf.no_role')) + '</p>';
        out += '<h3>' + esc(W('w.wf.data')) + '</h3>';
        out += list(data.data).length ? '<table class="awa-table"><thead><tr><th>' + esc(W('w.wf.col.data')) + '</th><th>' + esc(W('w.wf.col.produced')) + '</th><th>' + esc(W('w.wf.col.used')) + '</th></tr></thead><tbody>' + list(data.data).map(function (d) { return '<tr><td><code>' + esc(d.name) + '</code></td><td>' + (list(d.produced_by).map(esc).join(', ') || '<span class="muted">' + esc(W('w.wf.given')) + '</span>') + '</td><td>' + (list(d.consumed_by).map(esc).join(', ') || '<span class="muted">' + esc(W('w.wf.nobody')) + '</span>') + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="muted">' + esc(W('w.wf.no_data')) + '</p>';
        out += '<h3>' + esc(W('w.wf.contexts')) + '</h3>';
        out += list(data.contexts).length ? '<ul>' + list(data.contexts).map(function (x) { return '<li><b>' + esc(x.name) + '</b> <span class="tag execution">' + esc(x.type) + '</span> <span class="muted">' + esc(W('w.wf.visible', { sync: x.sync_pattern, visibility: x.visibility })) + '</span><br>' + esc(W('w.wf.read_by')) + ' ' + chips(x.read_by) + '<br>' + esc(W('w.wf.written_by')) + ' ' + chips(x.written_by) + '</li>'; }).join('') + '</ul>' : '<p class="muted">' + esc(W('w.wf.no_context')) + '</p>';
        out += '<h3>' + esc(W('w.wf.activities')) + '</h3>';
        out += list(data.activities).map(function (a) {
            var rows = '<dt>' + esc(W('w.wf.actor')) + '</dt><dd>' + esc(a.actor_type) + (a.role ? esc(W('w.wf.as', { role: a.role })) : '') + '</dd>';
            rows += '<dt>' + esc(W('w.wf.takes')) + '</dt><dd>' + chips(list(a.inputs).map(function (i) { return i.name + (i.required ? '' : W('w.wf.optional')); })) + '</dd>';
            rows += '<dt>' + esc(W('w.wf.gives')) + '</dt><dd>' + chips(list(a.outputs).map(function (i) { return i.name + (i.required ? '' : W('w.wf.optional')); })) + '</dd>';
            if (list(a.contexts).length) rows += '<dt>' + esc(W('w.wf.contexts')) + '</dt><dd>' + list(a.contexts).map(function (b) { return esc(b.context) + ' <span class="muted">(' + esc(b.access) + ')</span>'; }).join(', ') + '</dd>';
            if (list(a.access).length) rows += '<dt>' + esc(W('w.wf.access')) + '</dt><dd>' + list(a.access).map(function (r) { return esc(W('w.wf.on', { permission: r.permission, type: r.resource_type })) + (r.resource ? ' ' + esc(r.resource) : '') + ' <span class="muted">(' + esc(r.direction) + (r.scope ? ', ' + esc(r.scope) : '') + ')</span>'; }).join('<br>') + '</dd>';
            if (list(a.tools).length) rows += '<dt>' + esc(W('w.wf.tools')) + '</dt><dd>' + list(a.tools).map(function (t) { return '<code>' + esc(t.name) + '</code> <span class="muted">' + esc(W('w.wf.never', { runs: t.runs })) + '</span>'; }).join('<br>') + '</dd>';
            return '<div class="attempt"><div class="head"><span>' + esc(a.name) + '</span></div><dl>' + rows + '</dl></div>';
        }).join('');
        if (list(data.events).length) out += '<h3>' + esc(W('w.wf.events')) + '</h3><ul>' + list(data.events).map(function (e) { return '<li><b>' + esc(e.name) + '</b> <span class="muted">' + esc(e.type) + (e.business_event ? ', ' + esc(e.mode || 'wait') + ' ' + esc(e.business_event) : '') + (e.duration ? ', ' + esc(e.duration) : '') + (e.timeout ? esc(W('w.wf.times_out', { after: e.timeout })) : '') + '</span></li>'; }).join('') + '</ul>';
        if (list(data.decisions).length) out += '<h3>' + esc(W('w.wf.decisions')) + '</h3><ul>' + list(data.decisions).map(function (d) { return '<li><b>' + esc(d.name) + '</b> <span class="muted">' + list(d.decided_by).map(esc).join(esc(W('w.wf.then'))) + (d.rules ? esc(W('w.wf.rules', { n: d.rules, inputs: list(d.inputs).join(', ') })) : '') + '</span></li>'; }).join('') + '</ul>';
        pane.innerHTML = out;
    }

    // A company's brand, given inline with the tool call: its colours, fonts and logo (a data: URL); nothing is fetched
    function brand(awa) { try { if (awa && awa.brand && window.AWA_set_brand) window.AWA_set_brand(awa.brand, { data_only: true, network: false }); } catch (error) { console.warn('The brand could not be applied: ' + error.message); } }
    function update(result) {
        if (!result) return;
        if (result.isError) { var c = (result.content || []).find(function (x) { return x && typeof x.text === 'string'; }); fail(c ? c.text : W('w.tool_failed')); return; }
        var awa = (result._meta && result._meta.awa) || (result.structuredContent && result.structuredContent.awa);
        if (!awa || (awa.view !== 'workflow' && awa.view !== 'run') || !awa.workflow) return;
        brand(awa);
        try {
            var journal = awa.view === 'run' && Array.isArray(awa.journal) ? awa.journal : [];
            window.AWAReplay.load(awa.workflow, journal, awa.view === 'run' ? W('w.simulated') : undefined);
            document.body.dataset.awaMode = awa.view;
            render_data(awa.data, awa.view === 'run' ? awa.summary : undefined);
            if (awa.view === 'run') { window.AWAReplay.seek(window.AWAReplay.length); show_data(false); $('tab-step').click(); }
            else show_data(true);
            loaded = awa;
            // The view lays the graph out for the size of its stage: lay it out again once the frame has its height
            setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 60);
        } catch (problem) { fail(W('w.cannot_show', { error: problem.message })); }
    }

    var host = window.AWA_HOST.connect({
        name: MODE === 'run' ? 'awa-run-replay' : 'awa-workflow-graph', onResult: update, onError: function (problem) { if (!loaded) fail(problem.message); },
        preferredHeight: function (width) { return width < 760 ? 720 : 600; },
    });
    expand.onclick = function () { host.toggleFullscreen().catch(function () { }); };

    // Another language: this widget's own words say themselves again
    document.addEventListener('awa:lang', function () {
        tab.textContent = W('w.tab.data'); expand.textContent = W('w.expand'); heading.textContent = W(MODE === 'run' ? 'w.simulated_run' : 'w.workflow'); workflow_title();
        if (!loaded) { waiting_title(); if ($('awa-wait').textContent) $('awa-wait').textContent = W('w.wait.data'); }
        else render_data(loaded.data, loaded.view === 'run' ? loaded.summary : undefined);
    });

    // Tell the model which node the reader selected
    var timer;
    $('nodes').addEventListener('click', function (ev) {
        var node = ev.target.closest && ev.target.closest('.node');
        if (!node || !loaded) return;
        clearTimeout(timer);
        timer = setTimeout(function () {
            var heading2 = document.querySelector('#pane-node h2');
            if (heading2) host.tell({ view: loaded.view, workflow: String(loaded.workflow.name).slice(0, 120), selected_node: heading2.textContent.slice(0, 120) });
        }, 300);
    });
})();
