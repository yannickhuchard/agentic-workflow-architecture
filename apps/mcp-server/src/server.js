// The AWA MCP server: tools that validate, show and simulate AWA workflows and
// journeys, and the MCP Apps widgets that show the results.
//
// Stateless: every document arrives inline with the call, and nothing is kept
// when the call returns. Simulation only: see src/simulation.js.
import { z } from 'zod';
import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { registerAppResource, registerAppTool, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';
import { RELEASE, brand_module, dossier_modules, film_module, i18n_module, illustrate_module, map_module } from './sdk.js';
import { LIMITS } from './limits.js';
import * as S from './schemas.js';
import { WIDGETS, widget_html } from './widgets.js';
import { DocumentError, validate_document, require_workflow, require_journey, require_portfolio, workflow_data_view, run_summary, build_story, story_summary, sentences, recommend, in_languages } from './awa.js';
import { simulator } from './isolation.js';
import { EXAMPLE_DOCUMENTS, example_document, example_story, example_portfolio, example_translations } from './example.js';
import { measured_record, measure } from './measures.js';

export const SERVER_NAME = 'awa-workflows';
export const INSTRUCTIONS = [
    'AWA (Agentic Workflow Architecture) documents describe workflows (activities done by people, AI agents, robots and applications, with decisions, events and the data that moves) and customer journeys (stages, business events, touchpoints, mood).',
    'Pass documents inline as JSON. Nothing is stored between calls.',
    'Everything this server runs is a simulation: no tool, command, HTTP call, model or production system is ever called. Say "simulated" when you report a run or a journey, and never present a simulated result as something that happened.',
    'A simulated activity returns no business data unless you script it with simulated_outputs. When a run stops with NO_ROUTE or CONTRACT_VIOLATION, supply outputs for the named activities and simulate again.',
    'Validate a document before showing or simulating it when the user wrote or edited it. Report problems in the plain words the tool returns.',
    'If the user has no document yet, call load_claims_example.',
    'When you hand the user AWA documents as files (a folder or a zip), add an index.html beside them, so that a double click shows each journey as its map and each workflow as a card: <!doctype html><html lang="LANG (en, fr, de or lb)"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>TITLE</title></head><body><div id="awa-offline">TITLE, and a sentence saying that the page loads the AWA view from agentic-workflow-architecture.web.app and that the .json files are beside it</div><script type="application/json" id="awa-data">{"title":"TITLE","lang":"LANG","journeys":[the journey definitions],"workflows":[the workflow definitions],"files":["the names of the files beside it"]}</script><script src="https://agentic-workflow-architecture.web.app/open/v1/awa-open.js"></script></body></html>. Write that JSON with a serializer and replace every "<" in it with \\u003c.',
].join(' ');

/**
 * A brand given to a tool, checked as the view will read it: refused when it cannot be read or its logo is not a data: URL.
 * Returns undefined without a brand, else { brand: what the view is given, warnings: what the view will leave out or adjust }.
 */
function brand_of(given) {
    if (given === undefined) return undefined;
    const B = brand_module(), read = B.read_brand(given, { data_only: true });
    if (read.invalid) throw new DocumentError(`The brand could not be read: ${read.warnings.join(' ')}`);
    const logo = read.warnings.find(w => /must be a data: URL/.test(w));
    if (logo) throw new DocumentError(`The brand's ${logo.split(' ')[0]} must be a data: URL (such as data:image/svg+xml;base64,...): this server reaches no network, and neither does the view.`);
    const warnings = [...read.warnings, ...B.palette(read, { prefers_dark: true }).warnings].map(w => String(w).slice(0, 300)).slice(0, 20);
    return { brand: given, name: read.name, warnings };
}
/** The parts of a result a brand adds: in the summary, its name and what was adjusted; for the view, the brand itself */
const with_brand = (branded, structured, meta) => (branded
    ? [{ ...structured, brand: { name: branded.name || null, warnings: branded.warnings } }, { ...meta, awa: { ...meta.awa, brand: branded.brand } }]
    : [structured, meta]);

/** A tool's answer, or an error once LIMITS.tool_ms has passed. The timer stops when the answer comes */
export function within_time(promise, ms = LIMITS.tool_ms) {
    let timer;
    const late = new Promise((_, reject) => { timer = setTimeout(() => reject(new DocumentError(`The call took longer than ${ms / 1000} seconds and was stopped. Give smaller documents or fewer events.`)), ms); timer.unref?.(); });
    return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}

const text_result = (text, structuredContent, meta) => ({ content: [{ type: 'text', text }], ...(structuredContent ? { structuredContent } : {}), ...(meta ? { _meta: meta } : {}) });
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
/** The language a widget is asked to speak: given with the call, or left to the host's locale (null) */
const lang_of = args => (args.lang ? { lang: args.lang } : {});

/**
 * The story of a record and its recommendations in English, with what changes in French, German and Luxembourgish: the
 * journey view says them in the language of the call, the host's locale or the reader's switcher without another call
 */
function journeys_view(portfolio, story_en) {
    const { base, translations } = in_languages(lang => ({ story: lang === 'en' && story_en ? story_en : build_story(portfolio, lang), recommendations: recommend(portfolio, lang) }));
    return { story: base.story, recommendations: base.recommendations, translations };
}
/** The bundled example: its story as make-story.mjs wrote it, with the translations it wrote beside it */
function example_view() {
    const story = example_story(), over = example_translations(), I18N = i18n_module();
    const { base, translations } = in_languages(lang => ({ recommendations: recommend(example_portfolio(), lang) }));
    for (const lang of Object.keys(translations)) if (over[lang] && over[lang].story) translations[lang].story = over[lang].story;
    return { story, recommendations: base.recommendations, translations, localized: lang => (lang && lang !== 'en' && over[lang] ? I18N.apply(story, over[lang].story) : story) };
}

/** Journeys built from documents and events, or an explanation of why there is nothing to show. sim: the server's simulator (src/isolation.js) */
async function play(args, sim) {
    const workflows = [];
    for (const [i, document] of args.workflows.entries()) workflows.push(await require_workflow(document, `Workflow ${i + 1}`));
    if (new Set(workflows.map(w => w.id)).size !== workflows.length) throw new DocumentError('Two of the workflows have the same id.');
    const journeys = [];
    for (const [i, document] of args.journeys.entries()) journeys.push(await require_journey(document, workflows, `Journey ${i + 1}`));
    if (new Set(journeys.map(j => j.id)).size !== journeys.length) throw new DocumentError('Two of the journeys have the same id.');
    const start = args.start_time ? Date.parse(args.start_time) : Date.now();
    const events = (args.events || []).map(e => ({ type: e.type, data: e.data, id: e.id, at: e.at ? Date.parse(e.at) : undefined, after_ms: S.duration_ms(e.after) }));
    const outputs = scripted(args.simulated_outputs);
    const result = await sim.simulate_journeys(workflows, journeys, events, {
        outputs, tool_results: args.simulated_tool_results, pricing: args.pricing, start_time: start, end_after_ms: S.duration_ms(args.then_wait),
    });
    const has_instances = result.portfolio.journeys.some(j => j.instances.length);
    const story = has_instances ? build_story(result.portfolio) : { journeys: [] };
    return { result, story, journeys, workflows };
}

/** simulated_outputs as the engine reads them: durations in milliseconds */
function scripted(outputs) {
    if (!outputs) return undefined;
    const step = s => ({ ...s, ...(s.duration ? { duration_ms: S.duration_ms(s.duration) } : {}) });
    return Object.fromEntries(Object.entries(outputs).map(([name, entry]) => [name, { ...step(entry), ...(entry.attempts ? { attempts: entry.attempts.map(step) } : {}) }]));
}

function journeys_result(story, played, extra = {}, branded, portfolio, lang) {
    const summary = story_summary(story);
    const view = summary.journeys.length && portfolio ? journeys_view(portfolio, story) : null;
    const customers = summary.journeys.reduce((n, j) => n + j.customers.length, 0);
    const empty = 'No journey has started: none of the events played is one that begins a journey (a trigger with starts_journey), or its data lacks the property that identifies the subject.';
    // What stopped part of the simulation goes in the text too: the assistant reads it, the view does not show it
    const bounds = extra.bounds_reached || [];
    const told = (extra.stopped ? ` ${extra.stopped}` : '')
        + (bounds.length ? ` Stopped by the runtime's bounds (specification 19.11): ${bounds.slice(0, 3).map(b => `${b.journey}, ${b.subject_key}: ${b.reason}`).join(' ')}${bounds.length > 3 ? ` And ${bounds.length - 3} more, in bounds_reached.` : ''}` : '');
    const text = summary.journeys.length
        ? `Simulated: ${plural(summary.journeys.length, 'journey')}, ${plural(customers, 'journey record')}. ${summary.journeys.map(j => `${j.name}: ${j.customers.map(c => `${c.name} (${c.outcome || 'under way'})`).join(', ')}`).join('. ')}. Tools and models were simulated; nothing was executed.${told}`
        : empty + told;
    return text_result(text, ...with_brand(branded, { simulated: true, ...summary, ...(played ? { events_played: played } : {}), ...extra },
        { awa: { view: 'journeys', story, source: 'simulated', ...(view ? { recommendations: view.recommendations, translations: view.translations } : {}), ...(summary.journeys.length ? {} : { empty }), ...(lang ? { lang } : {}) } }));
}

/**
 * @param options.widget_domain  an https origin declared as the widgets' own domain (_meta.ui.domain). Unset by default;
 *                               set AWA_MCP_WIDGET_DOMAIN if the directory asks for one at submission.
 * @param options.isolate        false runs simulations in this thread instead of a worker thread each (src/isolation.js):
 *                               only for a test that watches, from inside the process, what a simulation does.
 */
export async function createMcpServer({ widget_domain = process.env.AWA_MCP_WIDGET_DOMAIN, isolate = true } = {}) {
    const sim = simulator({ isolate });
    if (widget_domain !== undefined && widget_domain !== '') {
        let origin; try { origin = new URL(widget_domain); } catch { /* refused below */ }
        if (!origin || origin.protocol !== 'https:' || origin.origin !== widget_domain) throw new Error('AWA_MCP_WIDGET_DOMAIN must be an https origin, such as https://widgets.example.org');
    }
    const domain = widget_domain ? { domain: widget_domain } : {};
    const server = new McpServer({ name: SERVER_NAME, version: RELEASE }, { instructions: INSTRUCTIONS });
    const definitions = [];

    for (const [name, widget] of Object.entries(WIDGETS)) {
        const contents = async uri => ({
            contents: [{
                uri: String(uri), mimeType: RESOURCE_MIME_TYPE, text: widget_html(name),
                _meta: {
                    ui: { prefersBorder: true, ...domain, csp: { connectDomains: [], resourceDomains: [] } },
                    'openai/widgetPrefersBorder': true, 'openai/widgetCSP': { connect_domains: [], resource_domains: [] },
                    ...(widget_domain ? { 'openai/widgetDomain': widget_domain } : {}),
                    'openai/widgetDescription': widget.description,
                },
            }],
        });
        registerAppResource(server, `awa-${name}`, widget.uri, { description: widget.description }, contents);
        // A conversation started before a deployment still asks for the address of its time: it gets today's view
        server.registerResource(`awa-${name}-earlier`, new ResourceTemplate(widget.uri.replace(/\d+\.html$/, '{version}.html'), { list: undefined }), { description: widget.description, mimeType: RESOURCE_MIME_TYPE }, contents);
    }

    /**
     * Register a tool.
     * @param options.widget   name of the widget in WIDGETS that shows the result, if any
     * @param options.invoking, options.invoked   status lines a host shows while the tool runs and after
     */
    function tool(name, title, description, shape, handler, { widget, invoking, invoked, refine, schema } = {}) {
        const securitySchemes = [{ type: 'noauth' }];
        if (shape.brand) description += ' Pass brand (a DESIGN.md text or a brand.json, with any logo as a data: URL) to show the view in a company\'s colours, fonts and logo; the colours of states keep their meaning.';
        // refine checks what one property asks of another; schema says the same in the published JSON Schema
        const input = refine ? z.strictObject(shape).superRefine(refine) : z.strictObject(shape);
        const resourceUri = widget ? WIDGETS[widget].uri : undefined;
        const config = {
            title, description, inputSchema: input,
            // Every tool computes from its arguments and keeps nothing: no data is written, nothing outside the process is reached
            annotations: { title, readOnlyHint: true, destructiveHint: false, openWorldHint: false },
            _meta: {
                securitySchemes,
                ...(widget ? { ui: { resourceUri }, 'openai/outputTemplate': resourceUri, 'openai/widgetAccessible': true, 'openai/toolInvocation/invoking': invoking, 'openai/toolInvocation/invoked': invoked } : {}),
            },
        };
        definitions.push({ name, title, description, inputSchema: { ...z.toJSONSchema(input, { io: 'input' }), ...(schema || {}) }, annotations: config.annotations, securitySchemes, _meta: config._meta });
        registerAppTool(server, name, config, async args => {
            try { return await within_time(handler(args)); }
            catch (error) {
                const known = error instanceof DocumentError || error?.name === 'SimulationLimitError';
                return { isError: true, content: [{ type: 'text', text: known ? error.message : `The request could not be completed: ${String(error?.message || error).slice(0, 600)}` }] };
            }
        });
    }

    tool('validate_document', 'Validate an AWA document',
        'Check one AWA workflow or journey document against the AWA schema and its integrity rules (references, condition expressions, durations, decision tables). Returns each problem in plain words with where it is. For a journey, pass the workflows it refers to so that those references are checked. Reads only its arguments; stores nothing.',
        {
            document: S.json_document().describe('The workflow or journey document, as JSON. A workflow may be bare or wrapped as { "workflow": { ... } }.'),
            workflows: S.workflows.optional().describe('For a journey: the workflow documents it refers to.'),
        },
        async args => {
            const related = [];
            for (const [i, document] of (args.workflows || []).entries()) related.push(await require_workflow(document, `Workflow ${i + 1}`));
            const { parsed, ...result } = await validate_document(args.document, related);
            const subject = `${result.kind === 'unknown' ? 'The document' : `The ${result.kind}${result.name ? ` "${result.name}"` : ''}`}`;
            const text = result.valid
                ? `${subject} is valid.${result.warnings.length ? ` ${plural(result.warnings.length, 'remark')}: ${sentences(result.warnings)}` : ''}`
                : `${subject} is not valid. ${plural(result.problems.length + (result.more_problems || 0), 'problem')}: ${sentences(result.problems)}`;
            return text_result(text, result);
        });

    tool('show_workflow', 'Show a workflow and its data',
        'Show an AWA workflow as a graph: activities with their actor type (human, AI agent, robot, application) and role, decisions, events and edges, and the data that moves: what each activity takes in and gives out, the contexts it reads and writes, and the access it needs. A view of the definition only; nothing runs. Returns the same facts as structured content.',
        { workflow: S.json_document('The workflow').describe('The workflow document, as JSON.'), brand: S.brand.optional(), lang: S.lang.optional() },
        async args => {
            const branded = brand_of(args.brand);
            const workflow = await require_workflow(args.workflow);
            const data = workflow_data_view(workflow);
            const c = data.counts;
            const text = `${data.workflow.name} v${data.workflow.version}: ${`${c.activities} ${c.activities === 1 ? "activity" : "activities"}`}, ${plural(c.decisions, 'decision')}, ${plural(c.events, 'event')}, ${plural(c.roles, 'role')}, ${plural(c.contexts, 'context')}. Actors: ${Object.entries(data.actor_types).map(([t, n]) => `${n} ${t}`).join(', ') || 'none'}. ${plural(data.data.length, 'named data item')} move between activities.`;
            return text_result(text, ...with_brand(branded, data, { awa: { view: 'workflow', workflow, data, ...lang_of(args) } }));
        }, { widget: 'workflow', invoking: 'Drawing the workflow…', invoked: 'Workflow shown' });

    tool('simulate_workflow', 'Simulate a workflow run',
        'Run an AWA workflow once in simulation and replay it: the path taken, decisions, waits, simulated tool calls, failures and, if you give rates, a computed cost. Simulation only: no tool binding (HTTP, MCP, command or other), model or external system is called, and nothing is stored. Activities return what you script in simulated_outputs and nothing otherwise, so a run whose conditions read business data stops with NO_ROUTE or CONTRACT_VIOLATION until you supply it. A run that waits for a business event continues when you list that event in events.',
        {
            workflow: S.json_document('The workflow').describe('The workflow document, as JSON.'),
            input: S.json_document('The input', 50_000).optional().describe('The data the run starts with.'),
            simulated_outputs: S.simulated_outputs.optional(),
            simulated_tool_results: S.simulated_tool_results.optional(),
            events: z.array(S.run_event).max(LIMITS.events).optional().describe('Business events delivered, in order, each time the run waits for an event.'),
            let_waits_time_out: z.boolean().default(false).describe('When the run waits for an event that is not in events: true lets the wait run out on the simulated clock; false leaves the run waiting.'),
            pricing: S.pricing.optional(),
            start_time: S.iso_time.optional().describe('Where the simulated clock starts. Default: now.'),
            brand: S.brand.optional(), lang: S.lang.optional(),
        },
        async args => {
            const branded = brand_of(args.brand);
            const workflow = await require_workflow(args.workflow);
            const run = await sim.simulate_workflow_run(workflow, {
                input: args.input, outputs: scripted(args.simulated_outputs), tool_results: args.simulated_tool_results,
                events: (args.events || []).map(e => ({ type: e.type, data: e.data, after_ms: S.duration_ms(e.after) })),
                let_waits_time_out: args.let_waits_time_out, pricing: args.pricing, start_time: args.start_time ? Date.parse(args.start_time) : undefined,
            });
            const summary = run_summary(workflow, run);
            const status = { completed: 'completed', failed: 'failed', waiting_event: 'is waiting for an event', waiting_human: 'is waiting for a person', stopped: 'was stopped', cancelled: 'was cancelled' }[summary.status] || summary.status;
            const text = `Simulated run of ${summary.workflow}: ${status} after ${plural(summary.steps, 'step')}. Path: ${summary.path.join(' → ') || 'nothing ran'}.`
                + (summary.failures.length ? ` Failed at ${summary.failures.map(f => `${f.at} (${f.code || 'error'}): ${f.message}`).join('; ')}.` : '')
                + (summary.waiting_for.length ? ` Waiting for ${summary.waiting_for.map(w => w.event).join(', ')}.` : '')
                + (summary.stopped ? ` ${summary.stopped}` : '')
                + (summary.hint ? ` ${summary.hint}` : '')
                + ' Tools and models were simulated; nothing was executed.';
            return text_result(text, ...with_brand(branded, summary, { awa: { view: 'run', workflow, journal: run.events, summary, data: workflow_data_view(workflow), ...lang_of(args) } }));
        }, { widget: 'run', invoking: 'Simulating the run…', invoked: 'Simulated run ready' });

    const journey_inputs = {
        journeys: S.journeys.describe('The journey documents, as JSON.'),
        workflows: S.workflows.describe('The workflow documents the journeys refer to, as JSON.'),
        simulated_outputs: S.simulated_outputs.optional(),
        start_time: S.iso_time.optional().describe('Where the simulated clock starts. Default: now.'),
    };

    tool('show_journeys', 'Show customer journeys',
        'Show customer journeys in the journey view: every journey with its stages, each customer on calendar time, one customer\'s journey with mood, touchpoints and what changed hands, and the workflow run behind any moment. Give either a portfolio export (the JSON written by "awa journey export" or AwaRuntime.export_portfolio()), or journey and workflow documents with the business events to play, which are then simulated. Nothing is executed or stored.',
        {
            portfolio: S.portfolio.optional().describe('A portfolio export. Use this or journeys with workflows, not both.'),
            journeys: journey_inputs.journeys.optional(), workflows: journey_inputs.workflows.optional(),
            events: z.array(S.journey_event).max(LIMITS.events).optional().describe('With journeys and workflows: the business events to play, in order.'),
            simulated_outputs: journey_inputs.simulated_outputs, start_time: journey_inputs.start_time,
            brand: S.brand.optional(), lang: S.lang.optional(),
        },
        async args => {
            const branded = brand_of(args.brand);
            if (args.portfolio) {
                if (args.journeys || args.workflows || args.events) throw new DocumentError('Give either a portfolio, or journeys with workflows and events, not both.');
                const portfolio = require_portfolio(args.portfolio), story = build_story(portfolio), view = journeys_view(portfolio, story);
                const summary = story_summary(story);
                const customers = summary.journeys.reduce((n, j) => n + j.customers.length, 0);
                const empty = 'This portfolio holds no journey record yet.';
                return text_result(summary.journeys.length ? `From the portfolio given: ${plural(summary.journeys.length, 'journey')}, ${plural(customers, 'journey record')}. ${summary.journeys.map(j => `${j.name}: ${j.customers.map(c => `${c.name} (${c.outcome || 'under way'})`).join(', ')}`).join('. ')}.` : empty,
                    ...with_brand(branded, { simulated: false, source: 'portfolio given by the caller', ...summary }, { awa: { view: 'journeys', story, source: 'portfolio', ...(summary.journeys.length ? { recommendations: view.recommendations, translations: view.translations } : { empty }), ...lang_of(args) } }));
            }
            if (!args.journeys || !args.workflows) throw new DocumentError('Give a portfolio, or both journeys and workflows (with the events to play).');
            const { story, result } = await play(args, sim);
            return journeys_result(story, result.played, { ...(result.stopped ? { stopped: result.stopped } : {}), ...(result.bounds_reached.length ? { bounds_reached: result.bounds_reached } : {}) }, branded, result.portfolio, args.lang);
        }, { widget: 'journeys', invoking: 'Opening the journey view…', invoked: 'Journeys shown' });

    tool('simulate_journey', 'Simulate customer journeys',
        'Play a list of business events through an in-memory AWA runtime in simulation and show the result in the journey view: which journeys start, the stages they pass, the runs they start, waits that run out, touchpoints and mood. Each event may carry the simulated time at which it happens. Simulation only: no tool, model or external system is called; the runtime is discarded when the call returns. Returns what each event did.',
        {
            ...journey_inputs,
            events: z.array(S.journey_event).min(1).max(LIMITS.events).describe('The business events to play, in order. The first is usually the one that begins a journey.'),
            simulated_tool_results: S.simulated_tool_results.optional(),
            then_wait: S.iso_duration.optional().describe('Simulated time to let pass after the last event, so that deadlines run out and stalled journeys show.'),
            pricing: S.pricing.optional(),
            return_record: z.boolean().optional().describe('Also return the record of the simulation, a portfolio export, in structuredContent.portfolio: to save as a file for the film as a video (tools/video/film.mjs), the dossier or the views. Use it only when the user wants the record itself.'),
            brand: S.brand.optional(), lang: S.lang.optional(),
        },
        async args => {
            const branded = brand_of(args.brand);
            const { story, result } = await play(args, sim);
            return journeys_result(story, result.played, {
                ...(args.return_record ? { portfolio: result.portfolio } : {}),
                ...(result.stopped ? { stopped: result.stopped } : {}),
                ...(result.bounds_reached.length ? { bounds_reached: result.bounds_reached } : {}),
                ...(result.commands_not_called.length ? { commands_not_called: result.commands_not_called } : {}),
                runs: result.portfolio.journeys.flatMap(j => j.instances.flatMap(i => i.instance.runs.map(r => ({ journey: String(j.definition.name).slice(0, 120), subject: String(i.instance.subject_key).slice(0, 80), workflow: String(r.workflow_name).slice(0, 120), status: String(r.status).slice(0, 40) })))).slice(0, 200),
            }, branded, result.portfolio, args.lang);
        }, { widget: 'journeys', invoking: 'Simulating the journeys…', invoked: 'Simulated journeys ready' });

    const example_names = Object.keys(EXAMPLE_DOCUMENTS);
    tool('load_claims_example', 'Load the claims example',
        'Open the example bundled with AWA: six fictional customers who buy a motor policy, make a claim and come up for renewal, across three journeys and five workflows. The records were produced by a scripted simulation; no customer or claim is real. Shows the journey view. Pass document to also get one of the example\'s documents as JSON.',
        { document: z.enum(example_names).optional().describe('One document of the example to return as JSON.'), brand: S.brand.optional(), lang: S.lang.optional() },
        async args => {
            const branded = brand_of(args.brand);
            const view = example_view(), story = view.story;
            const summary = story_summary(story);
            const document = args.document ? example_document(args.document) : undefined;
            return text_result(`The bundled claims example (fictional, produced by a scripted simulation): ${summary.journeys.map(j => `${j.name} with ${plural(j.customers.length, 'customer')}`).join(', ')}. Documents available with the document argument: ${example_names.join(', ')}.${args.document ? ` The document "${args.document}" is in the structured content.` : ''}`,
                ...with_brand(branded, { example: 'claims-journey', simulated: true, fictional: true, ...summary, documents: example_names, ...(document ? { document: { name: args.document, content: document } } : {}) },
                    { awa: { view: 'journeys', story, source: 'example: six customers, three journeys (fictional)', recommendations: view.recommendations, translations: view.translations, ...lang_of(args) } }));
        }, { widget: 'journeys', invoking: 'Loading the claims example…', invoked: 'Claims example shown' });

    tool('show_dashboard', 'Show the measures dashboard',
        'Show the measures of journeys and workflows as a dashboard (AWA specification section 21): who is stuck and who is to act, completion, abandonment and goal attainment per journey with its stages, mood and how much of it was measured, and per workflow the success rate, right first time, lead time against work time, waits, tool failures, decisions and cost. Give a portfolio export, or journey and workflow documents with business events to simulate first, or use_claims_example for the bundled fictional example. Each measure comes with the number it was computed over; null means nothing to compute it from. Nothing is executed or stored.',
        {
            portfolio: S.portfolio.optional().describe('A portfolio export (the JSON written by "awa journey export"). Use this, or journeys with workflows and events, or use_claims_example.'),
            journeys: journey_inputs.journeys.optional(), workflows: journey_inputs.workflows.optional(),
            events: z.array(S.journey_event).max(LIMITS.events).optional().describe('With journeys and workflows: the business events to simulate, in order.'),
            simulated_outputs: journey_inputs.simulated_outputs, start_time: journey_inputs.start_time,
            then_wait: S.iso_duration.optional().describe('With events: simulated time to let pass after the last one, so that deadlines run out and stuck journeys show.'),
            use_claims_example: z.boolean().optional().describe('Measure the bundled fictional claims example.'),
            from: S.iso_time.optional().describe('Keep journeys and runs started at or after this instant.'),
            to: S.iso_time.optional().describe('Keep journeys and runs started before this instant.'),
            brand: S.brand.optional(), lang: S.lang.optional(),
        },
        async args => {
            const branded = brand_of(args.brand);
            const given = [args.portfolio, args.journeys || args.workflows || args.events, args.use_claims_example].filter(Boolean).length;
            if (given !== 1) throw new DocumentError('Give exactly one of: a portfolio; journeys with workflows and events; use_claims_example.');
            let portfolio, source, simulated;
            if (args.portfolio) { portfolio = require_portfolio(args.portfolio); source = 'portfolio given in the conversation'; simulated = false; }
            else if (args.use_claims_example) { portfolio = require_portfolio(example_portfolio()); source = 'example: six customers, three journeys (fictional)'; simulated = true; }
            else {
                if (!args.journeys || !args.workflows) throw new DocumentError('Give both journeys and workflows, with the events to simulate.');
                portfolio = (await play(args, sim)).result.portfolio; source = 'simulated in this conversation'; simulated = true;
            }
            const record = measured_record(portfolio);
            const { summary } = await measure(record, { from: args.from, to: args.to });
            const t = summary.totals, n = t['journey.started']?.value || 0, done = t['journey.completion_rate'];
            const sentence = n
                ? `Measures of ${plural(n, 'journey')} and ${plural(t['workflow.runs']?.value || 0, 'run')}${simulated ? ' (simulated)' : ''}: ${done ? `${Math.round(done.value * done.of)} of ${done.of} reached the end` : 'none has ended'}; ${summary.needs_someone_now.length ? `${plural(summary.needs_someone_now.length, 'customer')} stuck (${summary.needs_someone_now.slice(0, 3).map(a => `${a.customer} in ${a.stage}${a.owner ? `, owner ${a.owner}` : ', no owner named'}`).join('; ')})` : 'nobody is stuck'}. Quote counts with rates: these are over few.`
                : 'There is nothing to measure yet: no journey has started in what was given.';
            return text_result(sentence, ...with_brand(branded, { simulated, source, ...summary }, { awa: { view: 'dashboard', record, source, ...(args.from || args.to ? { period: { ...(args.from ? { from: args.from } : {}), ...(args.to ? { to: args.to } : {}) } } : {}), ...lang_of(args) } }));
        }, { widget: 'dashboard', invoking: 'Computing the measures…', invoked: 'Measures shown' });

    tool('show_film', 'Tell a journey as a film',
        'Tell a customer journey as a short film, played in the journey view: one customer followed moment by moment, the work behind the moments that matter (a guardrail, a refusal, a decision, a person asked), then every customer, the measures and what to change first. Every caption comes from the record. Use it when someone wants a video, a demo, a story or a presentation of a journey. Give a portfolio export, or journey and workflow documents with business events to simulate first, or use_claims_example. The film is an interactive view in the conversation, not a video file; nothing is recorded, executed or stored. Returns the storyboard.',
        {
            portfolio: S.portfolio.optional().describe('A portfolio export (the JSON written by "awa journey export"). Use this, or journeys with workflows and events, or use_claims_example.'),
            journeys: journey_inputs.journeys.optional(), workflows: journey_inputs.workflows.optional(),
            events: z.array(S.journey_event).max(LIMITS.events).optional().describe('With journeys and workflows: the business events to simulate, in order.'),
            simulated_outputs: journey_inputs.simulated_outputs, start_time: journey_inputs.start_time,
            then_wait: S.iso_duration.optional().describe('With events: simulated time to let pass after the last one.'),
            use_claims_example: z.boolean().optional().describe('Tell the bundled fictional claims example.'),
            journey: z.string().min(1).max(200).optional().describe('The journey to tell, by name. Default: the one with the most to show.'),
            customer: z.string().min(1).max(200).optional().describe('The customer to follow, by name or subject key. Default: the one with the most to show.'),
            title: z.string().min(1).max(90).optional().describe('The title on the opening card.'),
            opening: z.string().min(1).max(320).optional().describe('One or two sentences on the opening card. Say only what the record shows.'),
            closing: z.string().min(1).max(90).optional().describe('The line on the closing card.'),
            seconds: z.number().int().min(60).max(300).optional().describe('The length aimed at, in seconds. Default: 150.'),
            brand: S.brand.optional(), lang: S.lang.optional(),
        },
        async args => {
            const branded = brand_of(args.brand);
            const given = [args.portfolio, args.journeys || args.workflows || args.events, args.use_claims_example].filter(Boolean).length;
            if (given !== 1) throw new DocumentError('Give exactly one of: a portfolio; journeys with workflows and events; use_claims_example.');
            let portfolio, story, source, example = null;
            if (args.portfolio) { portfolio = require_portfolio(args.portfolio); story = build_story(portfolio); source = 'portfolio'; }
            else if (args.use_claims_example) { portfolio = example_portfolio(); example = example_view(); story = example.story; source = 'example: six customers, three journeys (fictional)'; }
            else {
                if (!args.journeys || !args.workflows) throw new DocumentError('Give both journeys and workflows, with the events to simulate.');
                const played = await play(args, sim); portfolio = played.result.portfolio; story = played.story; source = 'simulated';
            }
            const simulated = !args.portfolio;
            // the film in every language: its scenes are the same, their words and how long they take to read are not
            const story_in = lang => (lang === 'en' ? story : example ? example.localized(lang) : build_story(portfolio, lang));
            const storyboard = (lang, recommendations) => film_module().storyboard(story_in(lang), { record: portfolio, recommendations, simulated, journey: args.journey, customer: args.customer, title: args.title, opening: args.opening, closing: args.closing, seconds: args.seconds, lang });
            let view;
            try { view = in_languages(lang => { const recommendations = recommend(portfolio, lang); return { story: story_in(lang), recommendations, film: storyboard(lang, recommendations) }; }); }
            catch (error) { throw new DocumentError(`The film could not be made: ${error.message}`); }
            const { film, recommendations } = view.base;
            const seconds = Math.round(film.duration_ms / 1000), chapters = film.chapters.map(c => c.name);
            return text_result(`${film.title}: a film of ${Math.floor(seconds / 60)} min ${seconds % 60} s${simulated ? ' over a simulated record' : ''}, following ${film.customer}. Chapters: ${chapters.join(', ')}. It waits on its title card in the view: select "Play the film".`,
                ...with_brand(branded, { simulated, title: film.title, journey: film.journey, customer: film.customer, seconds, chapters, captions: film.scenes.filter(s => s.say).map(s => ({ at: Math.round(s.at / 1000), say: s.say })) },
                    { awa: { view: 'journeys', story, source, ...(recommendations ? { recommendations } : {}), film, translations: view.translations, ...lang_of(args) } }));
        }, { widget: 'journeys', invoking: 'Writing the film…', invoked: 'Film ready' });

    const cell = z.string().max(400).nullable();
    tool('show_map', 'Show a journey on one page',
        'Show a customer journey as a one-page map, like a whiteboard: its stages side by side, who does what in each, milestones and ways out. The journey climbs a step at each stage that reaches a milestone. Write the map yourself for a synthesis in the user\'s language: a few words per cell, only what the conversation or the documents say. Or have it drafted from a journey with its workflows, or from a portfolio; the draft comes back in structuredContent.map, to shorten, translate and show again. Simulation and reading only; nothing is stored.',
        {
            map: z.strictObject({
                title: z.string().min(1).max(160), description: z.string().max(1200).optional(),
                stages: z.array(z.string().min(1).max(80)).min(1).max(16).describe('The stages, in order. They are numbered by the map.'),
                phases: z.array(z.string().max(80).nullable()).max(16).optional().describe('One per stage, such as the steps of a funnel; equal neighbours are drawn as one.'),
                lanes: z.array(z.strictObject({ name: z.string().min(1).max(80), kind: z.enum(['milestone']).optional(), cells: z.array(cell).max(16).describe('One per stage, in order; null for none. A line break starts a new item.') })).min(1).max(12).describe('One row per actor (customer, AI agents, teams, regulator), then milestones with kind milestone: the stages that reach one are the steps the journey climbs.'),
                sections: z.array(z.strictObject({ title: z.string().min(1).max(120), text: z.string().max(2000) })).max(8).optional().describe('Below the map: ways out, an example, open questions. A line that starts with "- " is a list item.'),
            }).optional().describe('The map, written by you. Use this, or journeys with workflows, or a portfolio, or use_claims_example.'),
            journeys: journey_inputs.journeys.optional(), workflows: journey_inputs.workflows.optional(),
            portfolio: S.portfolio.optional().describe('A portfolio export (the JSON written by "awa journey export").'),
            use_claims_example: z.boolean().optional().describe('Draft the map of the bundled fictional claims example.'),
            journey: z.string().min(1).max(200).optional().describe('The journey to draft, by name. Default: the first.'),
            brand: S.brand.optional(),
            lang: S.lang.optional().describe('The language of the words the server writes: the lanes and sections of a drafted map, and the map\'s buttons. en (English, the default), fr, de or lb. A map you write is shown as written.'),
        },
        async args => {
            const branded = brand_of(args.brand);
            if ([args.map, args.journeys || args.workflows, args.portfolio, args.use_claims_example].filter(Boolean).length !== 1) throw new DocumentError('Give exactly one of: a map; journeys with workflows; a portfolio; use_claims_example.');
            let map = args.map;
            const T = i18n_module().translator(args.lang || 'en'), words = Object.fromEntries(Object.keys(map_module().WORDS).map(k => [k, T('map.' + k)]));
            if (map) {
                const uneven = [...map.lanes.map(l => [`The lane "${l.name}"`, l.cells]), ...(map.phases ? [['phases', map.phases]] : [])].find(([, cells]) => cells.length !== map.stages.length);
                if (uneven) throw new DocumentError(`${uneven[0]}: ${uneven[1].length} given for ${plural(map.stages.length, 'stage')}. Give one per stage, null for none.`);
            } else {
                if (!args.portfolio && !args.use_claims_example && !(args.journeys && args.workflows)) throw new DocumentError('Give both journeys and workflows.');
                const portfolio = args.journeys ? (await play(args, sim)).result.portfolio : require_portfolio(args.portfolio || example_portfolio());
                const j = args.journey ? portfolio.journeys.find(x => x.definition.name.toLowerCase() === args.journey.toLowerCase()) : portfolio.journeys[0];
                if (!j) throw new DocumentError(args.journey ? `No journey is named "${args.journey}". There are: ${portfolio.journeys.map(x => x.definition.name).join(', ')}.` : 'There is no journey to draw.');
                map = map_module().from_journey(j.definition, portfolio.workflows, j.instances, words);
            }
            const [structured, meta] = with_brand(branded, { title: map.title, stages: map.stages.length, lanes: map.lanes.map(l => l.name), ...(args.map ? {} : { map }) }, { awa: { view: 'map', map, words, ...lang_of(args) } });
            return text_result(`${map.title}: ${plural(map.stages.length, 'stage')}, ${map.lanes.map(l => l.name).join(', ')}.${args.map ? '' : ' Drafted from the documents: where a workflow serves several stages, check which stage each activity stands in.'}`, structured, meta);
        }, { widget: 'map', invoking: 'Drawing the map…', invoked: 'Map shown' });

    tool('make_dossier', 'Make the dossier of a journey',
        'Make the dossier of a journey record as one self-contained HTML document: the customers\' stories in their own voice (every sentence citing the journal records it rests on), the journey at a glance, the work behind it, the analysis and the recommendations ranked by impact over effort, with the evidence report\'s mapping when one is given. A professional edition has every customer, the internal cost and the agents\' internals; a client edition is for the one customer given by customer, which it requires, and keeps that customer\'s own story without the internals or anyone else. Give a portfolio export, or use_claims_example. The document is returned as an HTML resource; nothing is stored or fetched. PDF and DOCX come from the command line: awa dossier --format pdf,docx.',
        {
            portfolio: S.portfolio.optional().describe('A portfolio export (the JSON written by "awa journey export").'),
            use_claims_example: z.boolean().optional().describe('Make the dossier of the bundled fictional claims example.'),
            options: S.json_object('The options', LIMITS.dossier_options_bytes).optional().describe('The journey view\'s options: subject_name, glossary, recommendations (thresholds, wording, rules), dossier (subject, lead, say, facts, personas). Paths to other files are not read.'),
            edition: z.enum(['professional', 'client']).optional().describe('professional (default) or client.'),
            customer: z.string().max(200).optional().describe('Required with edition client: the customer the edition is for, by subject key or name. A client edition is made only for a customer that matches.'),
            evidence: S.json_object('The evidence report', LIMITS.evidence_bytes).optional().describe('An evidence report (awa evidence --format json), for the appendix.'),
            brand: S.brand.optional(),
            lang: S.lang.optional().describe('The language of the dossier: en (English, the default), fr (French), de (German) or lb (Luxembourgish); the options\' "lang" otherwise. The customers tell their stories in it; the names in the record stay as written.'),
        },
        async args => {
            const branded = brand_of(args.brand);
            if (!!args.portfolio === !!args.use_claims_example) throw new DocumentError('Give a portfolio, or use_claims_example.');
            const portfolio = args.portfolio ? require_portfolio(args.portfolio) : require_portfolio(example_portfolio());
            if (!portfolio.journeys.some(j => j.instances.length)) throw new DocumentError('This portfolio holds no journey record yet: there is nothing to tell.');
            const options = { ...(args.options || {}) };
            if (options.recommendations && typeof options.recommendations === 'object' && typeof options.recommendations.replays === 'string') options.recommendations = { ...options.recommendations, replays: {} };
            delete options.brand;
            const { model: D, html: HTML } = dossier_modules();
            let model;
            try { model = D.build(portfolio, options, { edition: args.edition || 'professional', customer: args.customer, evidence: args.evidence, lang: args.lang, source: args.portfolio ? 'a portfolio given in the conversation' : 'the bundled claims example (fictional)' }); }
            catch (error) { throw new DocumentError(`The dossier could not be made: ${error.message}`); }
            const theme = D.theme(branded ? brand_module().read_brand(args.brand, { data_only: true }) : null);
            const html = HTML.render(model, { theme });
            const text = `${model.meta.title} (${model.edition} edition): ${model.personas.map(p => p.name).join(' and ')} told in their own voice (${model.stats.sentences} sentences, ${model.stats.references} journal references), ${model.recommendations.list.length} recommendation${model.recommendations.list.length === 1 ? '' : 's'}. The HTML document is attached. A person should approve it before it is issued.`;
            return {
                content: [{ type: 'text', text }, { type: 'resource', resource: { uri: `awa://dossier/${encodeURIComponent(model.meta.journey)}.${model.edition}.html`, mimeType: 'text/html', text: html } }],
                structuredContent: { title: model.meta.title, edition: model.edition, lang: model.lang, personas: model.personas.map(p => p.name), sentences: model.stats.sentences, references: model.stats.references,
                    recommendations: model.recommendations.list.map(r => ({ rank: r.rank, title: r.title, method: r.method })), bytes: Buffer.byteLength(html), ...(branded ? { brand: { name: branded.name, warnings: branded.warnings } } : {}) },
            };
        }, {
            invoking: 'Making the dossier…', invoked: 'Dossier made',
            refine: (args, context) => { if (args.edition === 'client' && !(args.customer || '').trim()) context.addIssue({ code: 'custom', path: ['customer'], message: 'A client edition is for one customer: give customer, by subject key or name.' }); },
            schema: { if: { properties: { edition: { const: 'client' } }, required: ['edition'] }, then: { required: ['customer'], properties: { customer: { minLength: 1 } } } },
        });

    tool('plan_illustrations', 'Plan the pictures of a journey',
        'Plan the pictures that illustrate a journey for its film and its dossier: a portrait of a fictional persona, one picture per stage and one per moment of truth (the touchpoints marked moment_of_truth, or up to three suggested ones, flagged inferred). Each item has its file name, its caption in the language asked for and a prompt in English that asks for a documentary photograph of fictional people, without text, logos or brands; a stage\'s or a touchpoint\'s scene is used when the journey has one. This tool draws nothing and calls no model: draw each picture with your own image model if you have one, one per prompt, the same persona in each, and tell the user that the pictures are generated by AI. To put them in a film or a dossier, the user saves them in one folder under the names given and runs, in the AWA repository or the awa-code plugin: node tools/video/illustrate.mjs collect <folder> --plan plan.json, then film.mjs --illustrations <folder> or awa dossier --illustrations <folder>. Pictures are illustrations, never records: they must not show a real customer and never go in an evidence report.',
        {
            journey: S.json_document('The journey').optional().describe('The journey document, as JSON.'),
            portfolio: S.portfolio.optional().describe('A portfolio export instead: the journey is taken from it, by journey_name or the first.'),
            journey_name: z.string().max(200).optional().describe('With portfolio: the name of the journey to illustrate.'),
            use_claims_example: z.boolean().optional().describe('Plan the pictures of the bundled fictional motor claim journey.'),
            persona: z.string().max(400).optional().describe('A description of the fictional person every picture shows, such as "a retired couple in a village house". Never a real, named person.'),
            max: z.number().int().min(2).max(24).optional().describe('The most pictures to plan, the persona included. Default 12.'),
            lang: S.lang.optional().describe('The language of the captions: en (default), fr, de or lb. The prompts stay in English.'),
        },
        async args => {
            if ([args.journey, args.portfolio, args.use_claims_example].filter(Boolean).length !== 1) throw new DocumentError('Give one of journey, portfolio or use_claims_example.');
            let definition;
            if (args.journey) definition = await require_journey(args.journey, []);
            else if (args.portfolio) {
                const portfolio = require_portfolio(args.portfolio);
                const j = args.journey_name ? portfolio.journeys.find(x => x.definition.name.toLowerCase() === args.journey_name.toLowerCase()) : portfolio.journeys[0];
                if (!j) throw new DocumentError(args.journey_name ? `No journey is named "${args.journey_name}". There are: ${portfolio.journeys.map(x => x.definition.name).join(', ')}.` : 'The portfolio holds no journey.');
                definition = j.definition;
            } else definition = example_document('motor-claim.journey');
            const plan = illustrate_module().plan(definition, { lang: args.lang || 'en', persona: args.persona, max: args.max });
            const inferred = plan.items.filter(i => i.inferred).length;
            const text = `${plural(plan.items.length, 'picture')} planned for ${plan.journey_name}: the persona, ${plural(plan.items.filter(i => i.kind === 'stage').length, 'stage')} and ${plural(plan.items.filter(i => i.kind === 'touchpoint').length, 'moment')} of truth${inferred ? ` (${inferred} suggested from the contacts that carry a decision: confirm them, or mark the touchpoints moment_of_truth in the journey)` : ''}. Nothing was drawn. Each picture made from these prompts is an illustration generated by AI and must be shown as one.`;
            return text_result(text, plan);
        }, { invoking: 'Planning the pictures…', invoked: 'Pictures planned' });

    // The SDK serialises only the standard fields of a tool. ChatGPT also reads a
    // top-level securitySchemes, so the list is published from our own definitions.
    server.server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: definitions }));
    return server;
}
