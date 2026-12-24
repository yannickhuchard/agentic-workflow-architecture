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
import { DocumentError, people_costed, validate_document, require_workflow, require_journey, require_portfolio, workflow_data_view, run_summary, build_story, story_summary, sentences, recommend, in_languages, run_failures, subject_paths } from './awa.js';
import { FEATURES, GOALS, PROMPTS, get_started, next, fresh_ids } from './guide.js';
import { simulator } from './isolation.js';
import { EXAMPLE_DOCUMENTS, example_document, example_story, example_portfolio, example_translations } from './example.js';
import { measured_record, measure } from './measures.js';

export const SERVER_NAME = 'awa-workflows';
export const INSTRUCTIONS = [
    'AWA (Agentic Workflow Architecture) documents describe workflows (activities done by people, AI agents, robots and applications, with decisions, events and the data that moves) and customer journeys (stages, business events, touchpoints, mood).',
    'Start with get_started whenever the user wants to model their own journey or process, asks what AWA can do or what to do next: it gives the steps in order, starter documents that pass validation and fresh ids. The usual way: describe, show_map, write the documents, validate_document, show_workflow, simulate_journey, show_dashboard, then present (show_film, make_dossier, plan_illustrations) or hand the files over. Each tool\'s answer ends with the next steps. When a journey is simulated, get_started with goal improve gives what makes it safer (outcome contracts, guardrails, deadlines), costed (pricing) and in the company\'s colours (brand). When the user asks what else there is, or says to continue, get_started with goal next and what is done says what is left; when it says finished, say so and stop.',
    'Pass documents inline as JSON. Nothing is stored between calls.',
    'Everything this server runs is a simulation: no tool, command, HTTP call, model or production system is ever called. Say "simulated" when you report a run or a journey, and never present a simulated result as something that happened.',
    'A simulated activity returns no business data unless you script it with simulated_outputs (and simulated_outputs_by_subject for one subject\'s own case). When a run stops with NO_ROUTE or CONTRACT_VIOLATION, supply outputs for the named activities and simulate again.',
    'Validate a document before showing or simulating it when the user wrote or edited it. Report problems in the plain words the tool returns.',
    'Answer in the user\'s language and pass lang (en, fr, de or lb) to the tools that take it.',
    'Write every title, headline and sentence for a reader who has only that text: name who or what it is about, what happened, and what a number counts ("6 of 8 members completed the journey", not "6 of 8 finished").',
    'When you hand the user AWA documents as files (a folder or a zip), add an index.html beside them, so that a double click shows each journey as its map, told stage by stage: <!doctype html><html lang="LANG (en, fr, de or lb)"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>TITLE</title></head><body><div id="awa-offline">TITLE, and a sentence saying that the page loads the AWA view from agentic-workflow-architecture.web.app and that the .json files are beside it</div><script type="application/json" id="awa-data">{"title":"TITLE","lang":"LANG","journeys":[the journey definitions],"workflows":[the workflow definitions],"files":["the names of the files beside it"]}</script><script src="https://agentic-workflow-architecture.web.app/open/v1/awa-open.js"></script></body></html>. Write that JSON with a serializer and replace every "<" in it with \\u003c.',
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
/** A duration in words: 3 min, 32 h 26 min, 4 d 2 h */
const duration_words = ms => { const m = Math.round(ms / 60000); if (m < 60) return `${m} min`; const h = Math.floor(m / 60); if (h < 48) return `${h} h${m % 60 ? ` ${m % 60} min` : ''}`; return `${Math.floor(h / 24)} d${h % 24 ? ` ${h % 24} h` : ''}`; };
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
    const outputs_by_subject = args.simulated_outputs_by_subject ? Object.fromEntries(Object.entries(args.simulated_outputs_by_subject).map(([k, v]) => [k, scripted(v)])) : undefined;
    const result = await sim.simulate_journeys(workflows, journeys, events, {
        outputs, outputs_by_subject, tool_results: args.simulated_tool_results, pricing: args.pricing, start_time: start, end_after_ms: S.duration_ms(args.then_wait),
    });
    if (args.pricing?.human_cost_per_hour || args.pricing?.robot_cost_per_hour) people_costed.add(result.portfolio);
    const has_instances = result.portfolio.journeys.some(j => j.instances.length);
    const story = has_instances ? build_story(result.portfolio) : { journeys: [] };
    // What the assistant says is in the user's language when it was asked for: the outcomes are the story's words
    if (has_instances && args.lang && args.lang !== 'en') story.said = build_story(result.portfolio, args.lang);
    return { result, story, journeys, workflows };
}

/** simulated_outputs as the engine reads them: durations in milliseconds */
function scripted(outputs) {
    if (!outputs) return undefined;
    const step = s => ({ ...s, ...(s.duration ? { duration_ms: S.duration_ms(s.duration) } : {}) });
    return Object.fromEntries(Object.entries(outputs).map(([name, entry]) => [name, { ...step(entry), ...(entry.attempts ? { attempts: entry.attempts.map(step) } : {}) }]));
}

/** Which activities took no simulated time for want of a duration: the times of their stages are too short */
const untimed_words = names => (names?.length ? ` No duration was scripted for ${names.slice(0, 6).map(n => `"${n}"`).join(', ')}${names.length > 6 ? ` and ${names.length - 6} more` : ''}: that work takes no simulated time, so its stages measure too short, down to 0. Give each a duration in simulated_outputs (and in simulated_outputs_by_subject, whose entry replaces the whole of the other) before quoting times.` : '');

function journeys_result(story, played, extra = {}, branded, portfolio, lang) {
    const summary = story_summary(story.said || story);
    delete story.said;
    const view = summary.journeys.length && portfolio ? journeys_view(portfolio, story) : null;
    const customers = summary.journeys.reduce((n, j) => n + j.customers.length, 0);
    const empty = 'No journey has started: none of the events played is one that begins a journey (a trigger with starts_journey), or its data lacks the property that identifies the subject (journey.subject.key).';
    // What stopped or bent the simulation goes in the text: the assistant reads it, the view does not show it
    const bounds = extra.bounds_reached || [];
    const failures = portfolio ? run_failures(portfolio) : [];
    const timed_out = extra.waits_ran_out || [];
    const told = (extra.stopped ? ` ${extra.stopped}` : '')
        + (bounds.length ? ` Stopped by the runtime's bounds (specification 19.11): ${bounds.slice(0, 3).map(b => `${b.journey}, ${b.subject_key}: ${b.reason}`).join(' ')}${bounds.length > 3 ? ` And ${bounds.length - 3} more, in bounds_reached.` : ''}` : '')
        + (failures.length ? ` ${plural(failures.length, 'run')} failed: ${failures.slice(0, 4).map(f => `${f.workflow} for ${f.subject}${f.at ? ` at "${f.at}"` : ''}${f.code ? ` (${f.code})` : ''}: ${f.message}`).join('; ')}.${failures.some(f => f.hint) ? ` ${failures.find(f => f.hint).hint}` : ''}` : '')
        + (timed_out.length ? ` Waits ran out on the simulated clock: ${timed_out.slice(0, 4).map(w => `the wait for "${w.event}" of ${w.subject || 'a run'}, in "${w.workflow}", on ${w.time.slice(0, 16).replace('T', ' ')}`).join('; ')}${timed_out.length > 4 ? `; and ${timed_out.length - 4} more` : ''}. The clock is shared by every subject and moves with "after", "at" and the durations of scripted activities; if a wait was not meant to run out, give its event earlier or shorten those durations.` : '')
        + ((extra.clock_notes || []).length ? ` ${extra.clock_notes.slice(0, 2).join(' ')}` : '')
        + untimed_words(extra.untimed);
    // The way each subject went, for a reader without the view; the subjects scripted apart are named
    const ways = portfolio ? subject_paths(portfolio) : [];
    const apart = extra.scripted_apart || [];
    const way_text = ways.length ? ` Each one's way: ${ways.slice(0, 6).map(w => `${w.name || w.subject}${apart.includes(w.subject) ? ' (scripted apart)' : ''}: ${w.runs.map(r => `${r.workflow} ${r.status}${r.activities.length ? ` (${r.activities.join(' → ')})` : ''}`).join(', ') || 'no run'}`).join('; ')}.` : '';
    const recs = view && lang && lang !== 'en' ? recommend(portfolio, lang) : view?.recommendations;
    const top = (recs?.journeys || []).flatMap(j => (j.recommendations || []).slice(0, 2).map(r => r.title || r.text).filter(Boolean)).slice(0, 3);
    const then = next(
        failures.length || timed_out.length ? 'fix the documents or the scripted outputs and simulate again;' : null,
        'show_dashboard with the same journeys, workflows and events for the measures and who is stuck;',
        'show_film or make_dossier (with journeys, workflows and events) to present it; show_map for one page;',
        'simulate_workflow to look closely at one run; get_started with goal improve for contracts, guardrails, costs and the company\'s colours.');
    const text = summary.journeys.length
        ? `Simulated: ${plural(summary.journeys.length, 'journey')}, ${plural(customers, 'journey record')}. ${summary.journeys.map(j => `${j.name}: ${j.customers.map(c => `${c.name} (${c.outcome || 'under way'})`).join(', ')}`).join('. ')}. Tools and models were simulated; nothing was executed.${way_text}${told}${top.length ? ` First recommendations: ${top.join('; ')}.` : ''}${then.text}`
        : empty + told + next('check that the first event is a trigger of the journey with starts_journey and that its data carries the subject key.').text;
    return text_result(text, ...with_brand(branded, { simulated: true, ...summary, ...(played ? { events_played: played } : {}), ...(failures.length ? { failures } : {}), ...(ways.length ? { ways } : {}), ...(top.length ? { recommendations: top } : {}), ...extra, next_steps: then.steps },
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

    tool('get_started', 'Get started with AWA',
        'Call this first when the user wants to model their own customer journey or process, has no AWA document yet, asks what AWA can do, or asks what to do next. Returns the steps toward their goal, in order, each with the tool to use and what to ask the user; starter documents (a workflow and a journey) that pass validation and simulate both ways, with the events and outputs that play them; fresh UUIDs for new ids; the rules of the format; and the index.html to put beside files handed over. Goals: model (describe, map, write, check, simulate), check, simulate, measure, present (summary, map, film, dossier, pictures, pitch), hand_over, explore (the bundled example), improve (outcome contracts, guardrails, deadlines, mood, costs, brand, with JSON to copy), next (what is left once done is given, and whether the journey is finished: call it when the user says to continue or asks what else there is). Reads nothing and stores nothing.',
        { goal: z.enum(Object.keys(GOALS)).optional().describe('What the user wants: model, check, simulate, measure, present, hand_over, explore, improve or next. Without it, every goal is listed.'), done: z.array(z.enum(Object.keys(FEATURES))).max(40).optional().describe('With goal next: what this conversation has already made, so that the answer says what is left.'), lang: S.lang.optional().describe('The user\'s language, when it is en, fr, de or lb: the answer says to pass it to every tool.') },
        async args => {
            const { text, structured } = get_started(args.goal, args.done);
            const said = args.lang && args.lang !== 'en' ? `\n\nThe user writes in ${{ fr: 'French', de: 'German', lb: 'Luxembourgish' }[args.lang]}: answer in it, name things in it in the documents, and pass lang: "${args.lang}" to every tool that takes it. The tools' own sentences stay in English; say them in the user's language.` : '';
            return text_result(`${text}${said}\n\n${structured.templates ? 'The templates, fresh ids and the rules of the format are in the structured content (templates.workflow, templates.journey, templates.simulation, ids, rules).' : 'The rules of the format are in the structured content (rules); get_started with goal model gives templates and fresh ids.'}${structured.additions ? ' The JSON to copy for each step of goal improve is in additions.' : ''}${structured.handover_page ? ' The page for files handed over is handover_page, filled as handover_data says field by field.' : ''}`, structured);
        }, { invoking: 'Preparing the way…', invoked: 'Ready to start' });

    tool('validate_document', 'Validate an AWA document',
        'Check one AWA workflow or journey document against the AWA schema and its integrity rules (references, condition expressions, durations, decision tables). Returns each problem in plain words with where it is, and remarks: data a route or a stage reads that nothing produces, unconnected activities. For a journey, pass the workflows it refers to so that those references are checked. Ids of activities, events, decisions, edges, roles, workflows and journeys are UUIDs: get_started gives fresh ones and starter documents. Use it after writing or editing a document, before showing or simulating it. Reads only its arguments; stores nothing.',
        {
            document: S.json_document().describe('The workflow or journey document, as JSON. A workflow may be bare or wrapped as { "workflow": { ... } }.'),
            workflows: S.workflows.optional().describe('For a journey: the workflow documents it refers to.'),
        },
        async args => {
            const related = [];
            for (const [i, document] of (args.workflows || []).entries()) related.push(await require_workflow(document, `Workflow ${i + 1}`));
            const { parsed, ...result } = await validate_document(args.document, related);
            const subject = `${result.kind === 'unknown' ? 'The document' : `The ${result.kind}${result.name ? ` "${result.name}"` : ''}`}`;
            const uuids = result.problems.filter(p => /must be a UUID/.test(p.problem)).length;
            const then = result.valid
                ? next(result.kind === 'workflow' ? 'show_workflow to let the user see it; simulate_workflow to run it once, or simulate_journey with the journey that uses it.' : 'simulate_journey with this journey, its workflows and a few business events per fictional subject; show_map for one page.')
                : next(uuids ? `replace the ${plural(uuids, 'id')} that ${uuids === 1 ? 'is' : 'are'} not a UUID with the fresh ids in uuids (or from get_started), keeping the references that point to them in step,` : 'fix the problems,', 'then validate again.');
            const text = result.valid
                ? `${subject} is valid.${result.warnings.length ? ` ${plural(result.warnings.length, 'remark')}: ${sentences(result.warnings)}` : ''}${then.text}`
                : `${subject} is not valid. ${plural(result.problems.length + (result.more_problems || 0), 'problem')}: ${sentences(result.problems)}${then.text}`;
            return text_result(text, { ...result, ...(uuids ? { uuids: fresh_ids(Math.min(uuids + (result.more_problems || 0), 120)) } : {}), next_steps: then.steps });
        });

    tool('show_workflow', 'Show a workflow and its data',
        'Show an AWA workflow as a graph: activities with their actor type (human, AI agent, robot, application) and role, decisions, events and edges, and the data that moves: what each activity takes in and gives out, the contexts it reads and writes, and the access it needs. A view of the definition only; nothing runs. The text answer tells the workflow step by step, for a host that shows no view; the structured content has every fact. Then: simulate_workflow, or simulate_journey with a journey.',
        { workflow: S.json_document('The workflow').describe('The workflow document, as JSON.'), brand: S.brand.optional(), lang: S.lang.optional() },
        async args => {
            const branded = brand_of(args.brand);
            const workflow = await require_workflow(args.workflow);
            const data = workflow_data_view(workflow);
            const c = data.counts;
            const who = new Map(data.activities.map(a => [a.name, `${a.name} (${a.role || a.actor_type}, ${a.actor_type})`]));
            const steps = data.edges.slice(0, 40).map(e => `${who.get(e.from) || e.from} → ${who.get(e.to) || e.to}${e.condition ? ` if ${e.condition}` : e.label ? ` [${e.label}]` : ''}`);
            // Each rule of a decision table, as a host without the view would say it
            const target = new Map(workflow.edges.map(e => [e.id, e.target_id])), node = new Map([...workflow.activities, ...workflow.events, ...workflow.decision_nodes].map(n => [n.id, n.name]));
            const rules = workflow.decision_nodes.filter(d => d.decision_table).flatMap(d => {
                const t = d.decision_table, names = (t.inputs || []).map(i => i.name || i.expression || i.label);
                return (t.rules || []).slice(0, 8).map(r => `${d.name}: ${(r.input_entries || []).map((v, i) => v === '-' ? null : `${names[i]} ${/^(<|>|=|!|\[|\()/.test(String(v)) ? v : `= ${v}`}`).filter(Boolean).join(' and ') || 'otherwise'} → ${(r.output_entries || []).join(', ')}${r.output_edge_id && node.get(target.get(r.output_edge_id)) ? ` (to ${node.get(target.get(r.output_edge_id))})` : ''}`);
            }).slice(0, 24);
            const then = next('simulate_workflow to run it once with scripted outputs, or simulate_journey with the journey that uses it.');
            const text = `${data.workflow.name} v${data.workflow.version}: ${`${c.activities} ${c.activities === 1 ? "activity" : "activities"}`}, ${plural(c.decisions, 'decision')}, ${plural(c.events, 'event')}, ${plural(c.roles, 'role')}, ${plural(c.contexts, 'context')}. Activities by kind of actor: ${Object.entries(data.actor_types).map(([t, n]) => `${n} ${t}`).join(', ') || 'none'}. ${plural(data.data.length, 'named data item')} move between activities. Its steps: ${steps.join('; ')}.${rules.length ? ` Decision rules: ${rules.join('; ')}.` : ''} Where the host shows views, it is drawn as a graph.${then.text}`;
            return text_result(text, ...with_brand(branded, { ...data, ...(rules.length ? { decision_rules: rules } : {}), next_steps: then.steps }, { awa: { view: 'workflow', workflow, data, ...lang_of(args) } }));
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
            const text = `Simulated run of ${summary.workflow}: ${status} after ${plural(summary.steps, 'step')}. Path: ${summary.path.join(' → ') || (summary.failures.length ? `it stopped at the first activity, ${summary.failures[0].at}` : 'nothing ran')}.`
                + (summary.failures.length ? ` Failed at ${summary.failures.map(f => `${f.at} (${f.code || 'error'}): ${f.message}`).join('; ')}.` : '')
                + (summary.waiting_for.length ? ` Waiting for ${summary.waiting_for.map(w => w.event).join(', ')}.` : '')
                + (summary.stopped ? ` ${summary.stopped}` : '')
                + (summary.hint ? ` ${summary.hint}` : '')
                + (summary.routes.length ? ` Why this way: ${summary.routes.slice(0, 8).map(r => `${r.from} → ${r.to} (${r.condition ? `${r.reason}: ${r.condition}` : r.reason})`).join('; ')}.` : '')
                + (summary.decisions.length ? ` Decisions: ${summary.decisions.slice(0, 6).map(d => `${d.decision}: ${d.rule || d.option || (d.used_default ? 'default' : d.reason || 'decided')}`).join('; ')}.` : '')
                + (summary.outputs.length ? ` What each did: ${summary.outputs.slice(0, 8).map(o => `${o.activity}${o.actor ? ` (${o.actor})` : ''} gave ${JSON.stringify(o.output)}`).join('; ')}.` : '')
                + ' Tools and models were simulated; nothing was executed.'
                + next(summary.status === 'completed' ? 'simulate again with other outputs to try another path; simulate_journey to play it inside a journey with several subjects.' : (summary.failures.some(f => f.code === 'NO_ROUTE' || f.code === 'CONTRACT_VIOLATION') ? 'script the missing outputs and simulate again; if the failure is the case you wanted to see, say what the workflow does then (the retries, the failure path) and whether it has a way to recover.' : 'read the failure and fix the workflow or the scripted outputs, then simulate again.')).text;
            return text_result(text, ...with_brand(branded, summary, { awa: { view: 'run', workflow, journal: run.events, summary, data: workflow_data_view(workflow), ...lang_of(args) } }));
        }, { widget: 'run', invoking: 'Simulating the run…', invoked: 'Simulated run ready' });

    const journey_inputs = {
        journeys: S.journeys.describe('The journey documents, as JSON.'),
        workflows: S.workflows.describe('The workflow documents the journeys refer to, as JSON.'),
        simulated_outputs: S.simulated_outputs.optional(),
        simulated_outputs_by_subject: S.simulated_outputs_by_subject.optional(),
        start_time: S.iso_time.optional().describe('Where the simulated clock starts. Default: now.'),
    };

    tool('show_journeys', 'Show customer journeys',
        'Show customer journeys in the journey view: every journey with its stages, each customer on calendar time, one customer\'s journey with mood, touchpoints and what changed hands, and the workflow run behind any moment. Give either a portfolio export (the JSON written by "awa journey export" or AwaRuntime.export_portfolio()), or journey and workflow documents with the business events to play, which are then simulated. Nothing is executed or stored.',
        {
            portfolio: S.portfolio.optional().describe('A portfolio export. Use this or journeys with workflows, not both.'),
            journeys: journey_inputs.journeys.optional(), workflows: journey_inputs.workflows.optional(),
            events: z.array(S.journey_event).max(LIMITS.events).optional().describe('With journeys and workflows: the business events to play, in order.'),
            simulated_outputs: journey_inputs.simulated_outputs, simulated_outputs_by_subject: journey_inputs.simulated_outputs_by_subject, start_time: journey_inputs.start_time, pricing: S.pricing.optional(),
            then_wait: S.iso_duration.optional().describe('With events: simulated time to let pass after the last one.'),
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
                const then = next(summary.journeys.length ? 'show_dashboard with this portfolio for its measures; show_film or make_dossier with it to present it.' : 'simulate_journey to make a record, or export one from real runs with awa journey export.');
                return text_result(summary.journeys.length ? `From the portfolio given: ${plural(summary.journeys.length, 'journey')}, ${plural(customers, 'journey record')}. ${summary.journeys.map(j => `${j.name}: ${j.customers.map(c => `${c.name} (${c.outcome || 'under way'})`).join(', ')}`).join('. ')}.${then.text}` : empty + then.text,
                    ...with_brand(branded, { simulated: false, source: 'portfolio given by the caller', ...summary, next_steps: then.steps }, { awa: { view: 'journeys', story, source: 'portfolio', ...(summary.journeys.length ? { recommendations: view.recommendations, translations: view.translations } : { empty }), ...lang_of(args) } }));
            }
            if (!args.journeys || !args.workflows) throw new DocumentError('Give a portfolio, or both journeys and workflows (with the events to play).');
            const { story, result } = await play(args, sim);
            return journeys_result(story, result.played, { ...(result.stopped ? { stopped: result.stopped } : {}), ...(result.waits_ran_out?.length ? { waits_ran_out: result.waits_ran_out } : {}), ...(result.bounds_reached.length ? { bounds_reached: result.bounds_reached } : {}), ...(result.untimed?.length ? { untimed: result.untimed } : {}), ...(result.scripted_apart.length ? { scripted_apart: result.scripted_apart } : {}) }, branded, result.portfolio, args.lang);
        }, { widget: 'journeys', invoking: 'Opening the journey view…', invoked: 'Journeys shown' });

    tool('simulate_journey', 'Simulate customer journeys',
        'Play a list of business events through an in-memory AWA runtime in simulation and show the result in the journey view: which journeys start, the stages they pass, the runs they start, waits that run out, touchpoints and mood. Give a few fictional subjects: for each, the event that begins the journey (its data carries the subject key, such as customer_id), then the events that move it on; what activities return in simulated_outputs, and what differs for one subject in simulated_outputs_by_subject. Each event may carry the simulated time at which it happens; the clock is shared by every subject. The answer says which runs failed and why, and which waits ran out. Simulation only: no tool, model or external system is called; the runtime is discarded when the call returns. Then: show_dashboard, show_film or make_dossier with the same arguments.',
        {
            ...journey_inputs,
            simulated_outputs_by_subject: S.simulated_outputs_by_subject.optional(),
            events: z.array(S.journey_event).min(1).max(LIMITS.events).describe('The business events to play, in order. The first is usually the one that begins a journey.'),
            simulated_tool_results: S.simulated_tool_results.optional(),
            then_wait: S.iso_duration.optional().describe('Simulated time to let pass after the last event, so that deadlines run out and stalled journeys show.'),
            pricing: S.pricing.optional(),
            return_record: z.boolean().optional().describe('Also return the record of the simulation, a portfolio export, in structuredContent.portfolio: tens of kilobytes, to save as a file for the film as a video (tools/video/film.mjs). Not needed for show_dashboard, show_film, show_map or make_dossier: give them the same journeys, workflows and events instead.'),
            brand: S.brand.optional(), lang: S.lang.optional(),
        },
        async args => {
            const branded = brand_of(args.brand);
            const { story, result } = await play(args, sim);
            return journeys_result(story, result.played, {
                ...(args.return_record ? { portfolio: result.portfolio } : {}),
                ...(result.stopped ? { stopped: result.stopped } : {}),
                ...(result.waits_ran_out?.length ? { waits_ran_out: result.waits_ran_out } : {}),
                ...(result.bounds_reached.length ? { bounds_reached: result.bounds_reached } : {}),
                ...(result.commands_not_called.length ? { commands_not_called: result.commands_not_called } : {}),
                ...(result.clock_notes?.length ? { clock_notes: result.clock_notes } : {}),
                ...(result.untimed?.length ? { untimed: result.untimed } : {}),
                ...(result.scripted_apart.length ? { scripted_apart: result.scripted_apart } : {}),
                runs: result.portfolio.journeys.flatMap(j => j.instances.flatMap(i => i.instance.runs.map(r => ({ journey: String(j.definition.name).slice(0, 120), subject: String(i.instance.subject_key).slice(0, 80), workflow: String(r.workflow_name).slice(0, 120), status: String(r.status).slice(0, 40) })))).slice(0, 200),
            }, branded, result.portfolio, args.lang);
        }, { widget: 'journeys', invoking: 'Simulating the journeys…', invoked: 'Simulated journeys ready' });

    const example_names = Object.keys(EXAMPLE_DOCUMENTS);
    tool('load_claims_example', 'Load the claims example',
        'Open the example bundled with AWA: six fictional customers who buy a motor policy, make a claim and come up for renewal, across three journeys and five workflows. The records were produced by a scripted simulation; no customer or claim is real. Shows the journey view. Use it when the user wants to see what AWA does; to model the user\'s own journey, call get_started instead. Pass document to get one of the example\'s documents as JSON, to read a full-size example.',
        { document: z.enum(example_names).optional().describe('One document of the example to return as JSON.'), brand: S.brand.optional(), lang: S.lang.optional() },
        async args => {
            const branded = brand_of(args.brand);
            const view = example_view(), story = view.story;
            const summary = story_summary(story);
            const document = args.document ? example_document(args.document) : undefined;
            if (document) {
                // Asked for one document: that document, without the whole example again
                return text_result(`The document "${args.document}" of the bundled claims example (fictional) is in the structured content, as JSON. For starter documents of your own, smaller and with fresh ids, call get_started.`,
                    { example: 'claims-journey', fictional: true, document: { name: args.document, content: document }, documents: example_names });
            }
            const said = args.lang && args.lang !== 'en' ? story_summary(view.localized(args.lang)) : summary;
            const then = next('show_dashboard with use_claims_example for its measures; show_film with use_claims_example for its film;', 'to model the user\'s own journey, get_started with goal model.');
            return text_result(`The bundled claims example (fictional, produced by a scripted simulation): ${said.journeys.map(j => `${j.name} with ${plural(j.customers.length, 'customer')} (${j.customers.map(c => `${c.name}: ${c.outcome || 'under way'}`).join(', ')})`).join('; ')}. Documents available with the document argument: ${example_names.join(', ')}.${then.text}`,
                ...with_brand(branded, { example: 'claims-journey', simulated: true, fictional: true, ...said, documents: example_names, next_steps: then.steps },
                    { awa: { view: 'journeys', story, source: 'example: six customers, three journeys (fictional)', recommendations: view.recommendations, translations: view.translations, ...lang_of(args) } }));
        }, { widget: 'journeys', invoking: 'Loading the claims example…', invoked: 'Claims example shown' });

    tool('show_dashboard', 'Show the measures dashboard',
        'Show the measures of journeys and workflows as a dashboard (AWA specification section 21): who is stuck and who is to act, completion, abandonment and goal attainment per journey with its stages, mood and how much of it was measured, and per workflow the success rate, right first time, lead time against work time, waits, tool failures, decisions and cost. Give a portfolio export, or journey and workflow documents with business events to simulate first, or use_claims_example for the bundled fictional example. Each measure comes with the number it was computed over; null means nothing to compute it from. The answer names who is stuck and where. Then: show_film or make_dossier to present it, or change the documents and simulate again to compare. Nothing is executed or stored.',
        {
            portfolio: S.portfolio.optional().describe('A portfolio export (the JSON written by "awa journey export"). Use this, or journeys with workflows and events, or use_claims_example.'),
            journeys: journey_inputs.journeys.optional(), workflows: journey_inputs.workflows.optional(),
            events: z.array(S.journey_event).max(LIMITS.events).optional().describe('With journeys and workflows: the business events to simulate, in order.'),
            simulated_outputs: journey_inputs.simulated_outputs, simulated_outputs_by_subject: journey_inputs.simulated_outputs_by_subject, start_time: journey_inputs.start_time, pricing: S.pricing.optional(),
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
            let portfolio, source, simulated, untimed;
            if (args.portfolio) { portfolio = require_portfolio(args.portfolio); source = 'portfolio given in the conversation'; simulated = false; }
            else if (args.use_claims_example) { portfolio = require_portfolio(example_portfolio()); source = 'example: six customers, three journeys (fictional)'; simulated = true; }
            else {
                if (!args.journeys || !args.workflows) throw new DocumentError('Give both journeys and workflows, with the events to simulate.');
                const { result } = await play(args, sim);
                portfolio = result.portfolio; untimed = result.untimed; source = 'simulated in this conversation'; simulated = true;
            }
            const record = measured_record(portfolio);
            const { summary } = await measure(record, { from: args.from, to: args.to });
            const t = summary.totals, n = t['journey.started']?.value || 0, done = t['journey.completion_rate'];
            // A simulation given no rates has no cost: say so rather than a cost of 0 in a currency nobody chose
            if (simulated && !args.use_claims_example && !args.pricing) {
                delete summary.currency;
                for (const m of [t, ...(summary.journeys || []), ...(summary.workflows || [])]) for (const k of Object.keys(m)) if (/cost/.test(k)) m[k] = { value: null, of: m[k]?.of ?? 0 };
                summary.note = [summary.note, 'No rates were given (pricing), so no cost was computed.'].filter(Boolean).join(' ');
            }
            // Where the time goes, even when nobody is stuck: the longest stage of each journey, with its count
            const longest = (summary.journeys || []).map(j => {
                const s = (j.stages || []).filter(x => x['stage.duration_median_ms']?.value > 0).sort((a, b) => b['stage.duration_median_ms'].value - a['stage.duration_median_ms'].value)[0];
                return s ? `${j.name}: ${s.name}, median ${duration_words(s['stage.duration_median_ms'].value)} over ${s['stage.duration_median_ms'].of}` : null;
            }).filter(Boolean);
            const sentence = n
                ? `Measures of ${plural(n, 'journey')} and ${plural(t['workflow.runs']?.value || 0, 'run')}${simulated ? ' (simulated)' : ''}: ${done ? `${Math.round(done.value * done.of)} of ${done.of} customers completed their journey` : 'no journey has ended yet'}; ${summary.needs_someone_now.length ? `${plural(summary.needs_someone_now.length, 'customer')} cannot go on until someone acts (${summary.needs_someone_now.slice(0, 3).map(a => `${a.customer} in ${a.stage}${a.owner ? `, owner ${a.owner}` : ', no owner named'}`).join('; ')})` : 'no journey is stalled'}. Quote each rate with its count: these are over few journeys.`
                : 'There is nothing to measure yet: no journey has started in what was given.';
            const where = longest.length ? ` The longest stage of each journey: ${longest.slice(0, 3).join('; ')}. A median over few values is one of them (the lower of two).` : '';
            const then = next(n ? 'say these figures with their counts and that they are simulated; show_film or make_dossier with the same arguments to present them; change the documents and simulate again to compare; get_started with goal improve to add contracts, guardrails, costs (pricing) or the company\'s colours (brand).' : 'simulate_journey to see why no journey started.');
            return text_result(sentence + where + untimed_words(untimed) + then.text, ...with_brand(branded, { simulated, source, ...summary, next_steps: then.steps }, { awa: { view: 'dashboard', record, source, ...(args.from || args.to ? { period: { ...(args.from ? { from: args.from } : {}), ...(args.to ? { to: args.to } : {}) } } : {}), ...lang_of(args) } }));
        }, { widget: 'dashboard', invoking: 'Computing the measures…', invoked: 'Measures shown' });

    tool('show_film', 'Tell a journey as a film',
        'Tell a customer journey as a short film, played in the journey view: one customer followed moment by moment, the work behind the moments that matter (a guardrail, a refusal, a decision, a person asked), then every customer, the measures and what to change first. Every caption comes from the record. Use it when someone wants a video, a demo, a story or a presentation of a journey. Give a portfolio export, or journey and workflow documents with business events to simulate first, or use_claims_example. The film is an interactive view in the conversation, not a video file; nothing is recorded, executed or stored. Returns the storyboard.',
        {
            portfolio: S.portfolio.optional().describe('A portfolio export (the JSON written by "awa journey export"). Use this, or journeys with workflows and events, or use_claims_example.'),
            journeys: journey_inputs.journeys.optional(), workflows: journey_inputs.workflows.optional(),
            events: z.array(S.journey_event).max(LIMITS.events).optional().describe('With journeys and workflows: the business events to simulate, in order.'),
            simulated_outputs: journey_inputs.simulated_outputs, simulated_outputs_by_subject: journey_inputs.simulated_outputs_by_subject, start_time: journey_inputs.start_time, pricing: S.pricing.optional(),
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
            // The storyboard the assistant reads is in the language asked for; the view has every language
            let told = film;
            if (args.lang && args.lang !== 'en') { try { told = storyboard(args.lang, recommend(portfolio, args.lang)); } catch { told = film; } }
            const seconds = Math.round(told.duration_ms / 1000), chapters = told.chapters.map(c => c.name);
            const then = next('to open a meeting, play it full screen from the view; make_dossier for the written version; plan_illustrations for pictures of the persona and the stages (drawn by your own image model, if you have one).');
            return text_result(`${told.title}: a film of ${Math.floor(seconds / 60)} min ${seconds % 60} s${simulated ? ' over a simulated record' : ''}, following ${told.customer}. Chapters: ${chapters.join(', ')}. It waits on its title card in the view: select "Play the film". It is a view in the conversation, not a video file; an MP4 is made on a computer with the AWA repository (tools/video/film.mjs).${then.text}`,
                ...with_brand(branded, { simulated, title: told.title, journey: told.journey, customer: told.customer, seconds, chapters, captions: told.scenes.filter(s => s.say).map(s => ({ at: Math.round(s.at / 1000), say: s.say })), next_steps: then.steps },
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
            const then = next(args.map ? 'let the user correct the map; if they are modelling, write the documents from get_started\'s templates and validate them, and if they are presenting, go on with the film, the dossier or the pitch; the map, like every view, takes the company\'s colours and logo with brand.' : 'shorten or translate the draft in structuredContent.map and show it again with map; check that every stage keeps the people and agents who work in it.');
            // The map in words: a host without the view, or a reader who wants a table, has it all
            const cell = c => (c == null ? '' : typeof c === 'string' ? c : c.text ?? '').replace(/\n/g, ', ');
            const in_words = map.stages.slice(0, 16).map((st, i) => `${i + 1}. ${st}: ${map.lanes.map(l => cell(l.cells[i]) ? `${l.name}: ${cell(l.cells[i])}` : null).filter(Boolean).join('; ') || '(empty)'}`).join(' | ');
            return text_result(`${map.title}: ${plural(map.stages.length, 'stage')}, ${map.lanes.map(l => l.name).join(', ')}. Stage by stage: ${in_words}.${args.map ? '' : ' Drafted from the documents: where a workflow serves several stages, check which stage each activity stands in.'} Where the host shows views, it is drawn as one page; otherwise give it as a table.${then.text}`, { ...structured, next_steps: then.steps }, meta);
        }, { widget: 'map', invoking: 'Drawing the map…', invoked: 'Map shown' });

    tool('make_dossier', 'Make the dossier of a journey',
        'Make the dossier of a journey record as one HTML document (its fonts come from Google Fonts when online; without a network it uses the fonts of the computer): the customers\' stories in their own voice (every sentence citing the journal records it rests on), the journey at a glance, the work behind it, the analysis and the recommendations ranked by impact over effort, with the evidence report\'s mapping when one is given. A professional edition has every customer, the internal cost and the agents\' internals; a client edition is for the one customer given by customer, which it requires, and keeps that customer\'s own story without the internals or anyone else. Give journey and workflow documents with business events to simulate first (as for simulate_journey), or a portfolio export, or use_claims_example; name the journey when there are several. The document is returned as an HTML resource, and the answer gives its outline (sections, the customers\' stories, the recommendations) so that you can check it and say what it holds; offer it to the user as a file named in the answer. Nothing is stored or fetched. PDF and DOCX come from the command line: awa dossier --format pdf,docx.',
        {
            journeys: journey_inputs.journeys.optional(), workflows: journey_inputs.workflows.optional(),
            events: z.array(S.journey_event).max(LIMITS.events).optional().describe('With journeys and workflows: the business events to simulate, in order.'),
            simulated_outputs: journey_inputs.simulated_outputs, simulated_outputs_by_subject: journey_inputs.simulated_outputs_by_subject, start_time: journey_inputs.start_time, pricing: S.pricing.optional(),
            then_wait: S.iso_duration.optional().describe('With events: simulated time to let pass after the last one.'),
            portfolio: S.portfolio.optional().describe('A portfolio export (the JSON written by "awa journey export").'),
            use_claims_example: z.boolean().optional().describe('Make the dossier of the bundled fictional claims example.'),
            journey: z.string().min(1).max(200).optional().describe('The journey the dossier is about, by name. Default: the first that has records.'),
            options: S.json_object('The options', LIMITS.dossier_options_bytes).optional().describe('The journey view\'s options: subject_name, glossary, recommendations (thresholds, wording, rules), dossier (subject, lead, say, facts, personas). Paths to other files are not read.'),
            edition: z.enum(['professional', 'client']).optional().describe('professional (default) or client.'),
            customer: z.string().max(200).optional().describe('Required with edition client: the customer the edition is for, by subject key or name. A client edition is made only for a customer that matches.'),
            evidence: S.json_object('The evidence report', LIMITS.evidence_bytes).optional().describe('An evidence report (awa evidence --format json), for the appendix.'),
            brand: S.brand.optional(),
            lang: S.lang.optional().describe('The language of the dossier: en (English, the default), fr (French), de (German) or lb (Luxembourgish); the options\' "lang" otherwise. The customers tell their stories in it; the names in the record stay as written.'),
        },
        async args => {
            const branded = brand_of(args.brand);
            const given = [args.portfolio, args.journeys || args.workflows || args.events, args.use_claims_example].filter(Boolean).length;
            if (given !== 1) throw new DocumentError('Give exactly one of: journeys with workflows and events; a portfolio; use_claims_example.');
            let portfolio;
            if (args.portfolio) portfolio = require_portfolio(args.portfolio);
            else if (args.use_claims_example) portfolio = require_portfolio(example_portfolio());
            else {
                if (!args.journeys || !args.workflows || !args.events?.length) throw new DocumentError('Give journeys, workflows and the business events to simulate.');
                portfolio = (await play(args, sim)).result.portfolio;
            }
            const priced = args.portfolio || args.use_claims_example ? undefined : !!args.pricing;
            if (!portfolio.journeys.some(j => j.instances.length)) throw new DocumentError('This record holds no journey yet: there is nothing to tell. Check that the first event begins a journey and carries the subject key.');
            const told = portfolio.journeys.map((j, i) => ({ i, name: String(j.definition.name), n: j.instances.length }));
            const chosen = args.journey ? told.find(j => j.name.toLowerCase() === args.journey.toLowerCase()) : told.find(j => j.n);
            if (!chosen) throw new DocumentError(`No journey is named "${args.journey}". There are: ${told.map(j => j.name).join(', ')}.`);
            if (!chosen.n) throw new DocumentError(`The journey "${chosen.name}" has no record yet: there is nothing to tell. Journeys with records: ${told.filter(j => j.n).map(j => j.name).join(', ') || 'none'}.`);
            const options = { ...(args.options || {}) };
            if (options.recommendations && typeof options.recommendations === 'object' && typeof options.recommendations.replays === 'string') options.recommendations = { ...options.recommendations, replays: {} };
            delete options.brand;
            if (people_costed.has(portfolio)) options.people_costed = true; else if (!args.portfolio) delete options.people_costed;
            const { model: D, html: HTML } = dossier_modules();
            let model;
            try { model = D.build(portfolio, options, { journey: chosen.i, edition: args.edition || 'professional', customer: args.customer, evidence: args.evidence, lang: args.lang, ...(priced === undefined ? {} : { priced }), source: args.portfolio ? 'a portfolio given in the conversation' : args.use_claims_example ? 'the bundled claims example (fictional)' : 'a simulation in the conversation (fictional)' }); }
            catch (error) { throw new DocumentError(`The dossier could not be made: ${error.message}`); }
            const theme = D.theme(branded ? brand_module().read_brand(args.brand, { data_only: true }) : null);
            const html = HTML.render(model, { theme });
            // The outline, so that an assistant whose host does not show the attached document can still check and tell it
            const first = p => (p.story?.paragraphs?.[0] || []).slice(0, 2).map(x => x.text).join(' ');
            const file = `${String(model.meta.journey).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase() || 'journey'}-dossier-${model.edition}.html`;
            const outline = {
                file, journey: model.meta.journey, headline: model.summary?.headline,
                figures: (model.summary?.figures || []).slice(0, 6).map(f => `${f.show} ${f.text}`),
                sections: (model.contents || []).map(c => `${c.n} ${c.title}: ${c.sub}`),
                stories: model.personas.map(p => ({ name: p.name, status: p.status, opening: first(p) })),
                recommendations: model.recommendations.list.slice(0, 5).map(r => `${r.rank}. ${r.title}`),
            };
            const then = next(`offer the attached document (an HTML resource) to the user as the file ${file}; a person approves it before it is issued. If this host does not give you the resource's content, say so plainly, tell the outline above, and hand the documents over instead (get_started with goal hand_over): their index.html shows the journey in a browser.`, model.edition === 'professional' ? 'For one customer, make_dossier with edition client and customer.' : null, 'plan_illustrations for pictures; get_started with goal next, and what is done, for what is left and whether it is finished.');
            const text = `${model.meta.title} (${model.edition} edition, journey "${model.meta.journey}"): ${model.personas.map(p => p.name).join(' and ')} told in their own voice (${model.stats.sentences} sentences, ${model.stats.references} journal references), ${model.recommendations.list.length} recommendation${model.recommendations.list.length === 1 ? '' : 's'}. ${outline.headline ? `Headline: ${outline.headline} ` : ''}Figures: ${outline.figures.join('; ')}. Sections: ${outline.sections.join('; ')}. ${outline.recommendations.length ? `First recommendations: ${outline.recommendations.join(' ')} ` : ''}The HTML document is attached.${then.text}`;
            return {
                content: [{ type: 'text', text }, { type: 'resource', resource: { uri: `awa://dossier/${encodeURIComponent(model.meta.journey)}.${model.edition}.html`, mimeType: 'text/html', text: html } }],
                structuredContent: { title: model.meta.title, journey: model.meta.journey, edition: model.edition, lang: model.lang, outline, next_steps: then.steps, personas: model.personas.map(p => p.name), sentences: model.stats.sentences, references: model.stats.references,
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
            const then = next('if you can generate images, draw each item from its prompt, the same persona in each, and show them with their captions, saying they are generated by AI;', 'if you cannot, say so plainly and give the user the prompts and file names: these are prompts, not pictures.', 'Then get_started with goal next, and what is done, for what is left and whether it is finished.');
            const text = `${plural(plan.items.length, 'picture')} planned for ${plan.journey_name}: the persona, ${plural(plan.items.filter(i => i.kind === 'stage').length, 'stage')} and ${plural(plan.items.filter(i => i.kind === 'touchpoint').length, 'moment')} of truth${inferred ? ` (${inferred} suggested from the contacts that carry a decision: confirm them, or mark the touchpoints moment_of_truth in the journey)` : ''}. Nothing was drawn. Each picture made from these prompts is an illustration generated by AI and must be shown as one.${then.text}`;
            return text_result(text, { ...plan, next_steps: then.steps });
        }, { invoking: 'Planning the pictures…', invoked: 'Pictures planned' });

    // Prompts a host may offer as ready-made starts: each asks for the guided way of get_started
    for (const [name, p] of Object.entries(PROMPTS)) {
        const argsSchema = Object.fromEntries(Object.entries(p.args).map(([k, d]) => [k, z.string().max(k === 'document' ? LIMITS.document_bytes : 2000).optional().describe(d)]));
        server.registerPrompt(name, { title: p.title, description: p.description, argsSchema }, async args => ({
            description: p.description,
            messages: [{ role: 'user', content: { type: 'text', text: p.text(args || {}) } }],
        }));
    }

    // The SDK serialises only the standard fields of a tool. ChatGPT also reads a
    // top-level securitySchemes, so the list is published from our own definitions.
    server.server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: definitions }));
    return server;
}
