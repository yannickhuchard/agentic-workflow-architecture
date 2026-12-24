// The way through AWA for someone in a chat: where to start, the steps in order,
// what each step's tool is, starter documents that pass validation, and the
// next steps a tool's answer suggests. A host may drop the server's instructions
// and show no prompts, so the tools themselves carry this guidance.
import { randomUUID } from 'node:crypto';

/** What the user may want, and the steps that get them there. Each step names its tool and what to ask or check. */
export const GOALS = {
    model: {
        title: 'Model my own journey or process',
        steps: [
            'Ask the user, in their words: who the journey is for (the subject), what starts it, its main stages, who does the work in each (customer, AI agents, people, systems), the decisions and waits, and how it ends well or badly. Two or three questions at most; propose answers they can correct.',
            'show_map with a map you write yourself, in the user\'s language: one column per stage, one lane per actor, milestones and ways out. Let the user correct it before writing documents.',
            'Write the documents from the templates of get_started (templates.workflow, templates.journey): keep their shape, replace names and descriptions, add activities, decisions and stages. Every "id" is a UUID: take them from get_started\'s ids, never invent them. Write names in the user\'s language.',
            'validate_document on each workflow, then on the journey with its workflows. Fix every problem and read the remarks: a remark about data that nothing produces means the simulation will need it scripted.',
            'show_workflow for each workflow and let the user check who does what.',
            'simulate_journey with a few fictional subjects: one event that starts the journey per subject, then the events that move it on, simulated_outputs for what activities return and how long each takes (duration: work without one takes no time, and its stage measures 0), and simulated_outputs_by_subject for the subject whose case differs (a doubtful file, a refusal). Add then_wait so that deadlines run out.',
            'Read the result: runs that failed say why; waits that ran out are listed. Fix the documents or the scripted outputs and simulate again.',
            'Then show_dashboard for the measures, and ask the user which they want next: make it safer, costed and theirs (goal improve), present it (goal present), or take the files (goal hand_over). get_started with goal next and what is done says what is left, and when it is finished.',
        ],
    },
    check: {
        title: 'Check a document',
        steps: [
            'validate_document on the document; for a journey, pass its workflows too.',
            'Explain each problem in plain words and propose the smallest fix; fix it if the user agrees, and validate again.',
            'Read the remarks as well: data that nothing produces, unconnected activities, a missing start.',
            'show_workflow to let the user see the result.',
        ],
    },
    simulate: {
        title: 'Simulate',
        steps: [
            'A single workflow: simulate_workflow with input and simulated_outputs (what each activity returns, by activity name). A run that stops with NO_ROUTE or CONTRACT_VIOLATION needs outputs for the activities it names.',
            'A journey: simulate_journey with the journeys, their workflows and the business events, in order, each carrying the subject key (such as customer_id). Use simulated_outputs_by_subject for what differs per subject, and then_wait to let deadlines pass.',
            'Say "simulated" when you report it: nothing was executed.',
            'Explain a path with the decisions and outputs the result lists; then show_dashboard for the measures.',
            'Try the cases that go wrong as well: an error or attempts for an activity, an event that never comes (let_waits_time_out, then_wait), a refusal for one subject.',
            'To show a record again without simulating it, keep the portfolio (simulate_journey with return_record) and give it to show_journeys; the same view takes the record of real runs (awa journey export).',
        ],
    },
    measure: {
        title: 'Measure and find where it blocks',
        steps: [
            'show_dashboard with the journeys, workflows and events (or a portfolio, or use_claims_example).',
            'Report who is stuck and where, completion and abandonment, with the counts: they are over few subjects.',
            'A cost needs rates: ask the user for theirs and pass them as pricing. Without rates, say that no cost was computed; never give a cost of zero.',
            'Propose what to change first; simulate again after the change to compare.',
        ],
    },
    improve: {
        title: 'Go further: safer, costed, in the user\'s colours',
        steps: [
            'Offer these one at a time, in plain words, starting with the one that answers what the simulation showed; make only what the user wants. The structured content has a piece of JSON to copy for each (additions). After each change, validate_document and simulate again.',
            'What an AI agent must give, whatever it says: an outcome contract on its activity (additions.outcome_contract), with what happens when it is broken: try again, then a person.',
            'What must never get through: guardrails on a workflow, a role, an activity or a tool (additions.guardrail), such as personal data hidden from an agent\'s answer.',
            'What happens when it goes wrong: a retry (additions.retry) and a failure scripted to see it (additions.failing_attempt), and deadlines: max_duration on a stage, sla on a workflow (additions.sla).',
            'What the customer feels: mark the touchpoints that decide the journey moment_of_truth and give mood rules (additions.moment_of_truth, additions.sentiment_rule); the film, the dossier and the pictures build on them.',
            'What it costs: ask the user for their rates and pass them as pricing to simulate_journey, show_dashboard, show_film and make_dossier (additions.pricing shows the shape; its figures are examples, never the user\'s). Add usage to the outputs of AI activities to count their tokens.',
            'The company\'s look: ask for a brand (colours, fonts, a logo as a data: URL) and pass it as brand to every view and to the dossier (additions.brand shows the shape).',
        ],
    },
    present: {
        title: 'Summarise, present and promote',
        steps: [
            'A summary for an audience (an executive committee, a team, an auditor): use the numbers the tools returned (show_dashboard, simulate_journey) and the recommendations (the first ones are in simulate_journey\'s answer, all of them in make_dossier\'s outline); say that the records are simulated; five lines, the numbers that matter, what to decide.',
            'A one-page picture: show_map, drafted from the documents or written by you in the user\'s language.',
            'A film to open a meeting: show_film, with lang, a title that names the journey and an opening sentence with its subject and its object, that says only what the record shows.',
            'A dossier: make_dossier with the journey (by name), professional edition for the team, client edition for one customer. Read its outline before you hand it over; a person approves it before it is issued.',
            'Pictures: plan_illustrations gives one prompt per picture; draw them with your own image model if you have one, and say they are generated by AI. Without an image model, give the user the prompts.',
            'A pitch: write it yourself from the summary, the map and the measures; claim nothing the records do not show, and let each title name who it is about and what happened to them: its reader was not in this conversation.',
            'All of these can wear the company\'s colours and logo: ask for a brand once and pass it as brand to each.',
        ],
    },
    hand_over: {
        title: 'Hand the files over',
        steps: [
            'Give each document as its own file: <name>.awa.json for workflows, <name>.journey.json for journeys, and the events and scripted outputs used to simulate (<name>.simulation.json).',
            'Add index.html beside them (the page in get_started\'s handover_page): a double click shows each journey as its map, told stage by stage, with "Live the journey" to play it step by step.',
            'Add a README.md in the user\'s language: the journey in two sentences, the files, "open index.html".',
            'Say what the files are good for after the conversation: awa run and awa serve run the same documents for real, with people, agents and systems (agentic-workflow-architecture.web.app/use.html); on a computer with the AWA repository, awa dossier gives the PDF and the DOCX, and tools/video/film.mjs the film as an MP4.',
        ],
    },
    explore: {
        title: 'See what AWA can do',
        steps: [
            'load_claims_example: six fictional customers across three journeys.',
            'show_dashboard with use_claims_example, then show_film with use_claims_example.',
            'simulate_workflow replays one workflow step by step: take a document of the example (load_claims_example with document) or the template of goal simulate.',
            'show_map, make_dossier and plan_illustrations take use_claims_example as well: a page, a report, the prompts of the pictures.',
            'Offer to model the user\'s own journey next (goal model).',
        ],
    },
    next: {
        title: 'What is left, and when it is finished',
        steps: [
            'Call get_started with goal next and done: the keys of what this conversation has already made (the keys are in the list below). The answer says what is left.',
            'Propose at most three of what is left, in the user\'s words, the most useful first; the user may want none of it.',
            'When the essentials are done and the user wants nothing more, say that it is finished, list what they have, and stop.',
        ],
    },
};

/** Everything a person can get from AWA in a chat: what it gives them, how, and whether a journey is complete without it */
export const FEATURES = {
    map: { essential: true, gives: 'the journey on one page', how: 'show_map' },
    documents: { essential: true, gives: 'the workflows and the journey as valid documents', how: 'validate_document (goal model)' },
    workflows_seen: { essential: true, gives: 'each workflow as a graph, checked by the user', how: 'show_workflow' },
    simulation: { essential: true, gives: 'the journey played with a few fictional subjects', how: 'simulate_journey' },
    measures: { essential: true, gives: 'who is stuck, how long, how many finish', how: 'show_dashboard' },
    files: { essential: true, gives: 'the documents as files, with a page that shows and plays the journey on a double click', how: 'goal hand_over' },
    one_run: { gives: 'one workflow replayed step by step, on its other paths or failing', how: 'simulate_workflow' },
    contracts: { gives: 'what an AI agent must give before its work is accepted', how: 'goal improve' },
    guardrails: { gives: 'what must never get through, such as personal data', how: 'goal improve' },
    deadlines: { gives: 'retries, service levels and what happens when time runs out', how: 'goal improve' },
    mood: { gives: 'the moments of truth and what the customer feels', how: 'goal improve' },
    costs: { gives: 'the cost of a journey, from the user\'s own rates', how: 'pricing (goal improve)' },
    brand: { gives: 'every view in the company\'s colours, fonts and logo', how: 'brand (goal improve)' },
    summary: { gives: 'five lines for an audience, with the figures', how: 'goal present' },
    film: { gives: 'the journey told as a film', how: 'show_film' },
    dossier: { gives: 'a report with the customers\' stories and the recommendations', how: 'make_dossier' },
    client_dossier: { gives: 'the same report for one customer, without the internals', how: 'make_dossier with edition client' },
    pictures: { gives: 'the prompts of a persona and of each stage\'s picture', how: 'plan_illustrations' },
    pitch: { gives: 'one page that sells the journey', how: 'goal present' },
    records: { gives: 'a record kept from a simulation, or exported from real runs, shown again', how: 'show_journeys' },
    example: { gives: 'a full-size example: six fictional customers, three journeys', how: 'load_claims_example' },
};

/** What is left of the features once some are done, and whether the journey is complete */
export function what_is_left(done = []) {
    const has = new Set(done), all = Object.entries(FEATURES);
    const line = ([key, f]) => `- ${key}: ${f.gives} (${f.how})`;
    const essential = all.filter(([k, f]) => f.essential && !has.has(k)), optional = all.filter(([k, f]) => !f.essential && !has.has(k));
    const finished = !essential.length;
    const text = [
        `${all.length - essential.length - optional.length} of ${all.length} done.`,
        essential.length ? `Still needed for a complete journey${essential.length > 1 && essential.some(([k]) => k === 'files') ? ' (the files come last: anything improved before them is in them)' : ''}:\n${essential.map(line).join('\n')}` : optional.length
            ? 'The journey is complete: it is mapped, written, checked, simulated, measured and handed over. Tell the user so and list what they have. Anything below is a choice, not a step: offer up to three that would serve them, once, and stop if they want none.'
            : 'Everything AWA offers in a conversation has been used. Say that it is finished, list what the user has, and stop: do not invent another step. What comes after is outside the conversation: running the documents for real (agentic-workflow-architecture.web.app/use.html), or changing them and starting again.',
        optional.length ? `${essential.length ? 'Afterwards, if the user wants' : 'If the user wants'}:\n${optional.map(line).join('\n')}` : '',
    ].filter(Boolean).join('\n\n');
    return { text, finished, everything_done: finished && !optional.length, left: { essential: essential.map(([k]) => k), optional: optional.map(([k]) => k) } };
}

/** Pieces to copy into a document or a call, one per step of the goal improve; each passes validation in the templates */
export const additions = () => ({
    outcome_contract: { where: 'an activity done by an AI agent', json: { outcome_contract: { output_schema: { type: 'object', required: ['verdict'], properties: { verdict: { enum: ['complete', 'incomplete'] } } }, postconditions: [{ name: 'Gives a verdict', expression: 'verdict exists' }], budgets: { max_attempts: 2 }, on_violation: 'escalate_human' } } },
    guardrail: { where: 'guardrails of a workflow, a role, an activity or a tool', json: { guardrails: [{ id: randomUUID(), name: 'No personal data in the answer', stages: ['output'], check: { kind: 'personal_data', categories: ['email', 'phone', 'iban', 'credit_card'] }, action: 'redact' }] } },
    retry: { where: 'an activity that may fail', json: { retry: { max_attempts: 2, initial_delay: 'PT1M' } } },
    failing_attempt: { where: 'simulated_outputs, for an activity with a retry', json: { 'Check the request': { attempts: [{ error: 'The service did not answer', code: 'TIMEOUT' }, { output: { verdict: 'complete' }, duration: 'PT2M' }] } } },
    sla: { where: 'a workflow or an activity', json: { sla: { name: 'Answered within a day', target_time: 'P1D', max_time: 'P3D' } } },
    moment_of_truth: { where: 'a touchpoint of the journey', json: { moment_of_truth: true } },
    sentiment_rule: { where: 'sentiment.rules of the journey', json: { on: 'touchpoint', touchpoint: 'confirmed', change: 1, reason: 'got an answer' } },
    pricing: { where: 'the pricing argument of simulate_workflow, simulate_journey, show_dashboard, show_film and make_dossier; example figures, to replace with the user\'s', json: { currency: 'EUR', input_token_cost_per_1k: 0.003, output_token_cost_per_1k: 0.015, human_cost_per_hour: 40 } },
    usage: { where: 'simulated_outputs, beside the output of an AI activity', json: { usage: { input_tokens: 1200, output_tokens: 300 } } },
    brand: { where: 'the brand argument of every view and of make_dossier; example colours, to replace with the user\'s', json: { name: 'Example Company', colors: { primary: '#0B5FFF', surface: '#FFFFFF', 'on-surface': '#101828' }, typography: { heading: 'Georgia', body: 'Arial' } } },
});

/** The page to put beside documents handed over as files; JSON goes in awa-data with every "<" written as \u003c */
export const HANDOVER_PAGE = '<!doctype html><html lang="LANG"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>TITLE</title></head><body><div id="awa-offline">TITLE: this page loads the AWA view from agentic-workflow-architecture.web.app; the .json files are beside it.</div><script type="application/json" id="awa-data">{"title":"TITLE","lang":"LANG","journeys":[...],"workflows":[...],"files":[...]}</script><script src="https://agentic-workflow-architecture.web.app/open/v1/awa-open.js"></script></body></html>';

/** What goes in the page's awa-data block, field by field, and how to write it */
export const HANDOVER_DATA = {
    title: 'The title of the folder, in the user\'s language; also in <title> and in the awa-offline block.',
    lang: 'en, fr, de or lb: the language of the page\'s own words; another falls back to English.',
    journeys: 'Each journey document, whole, as in its .journey.json file (or a journey record from simulate_journey with return_record: portfolio.journeys[i]).',
    workflows: 'Each workflow document, whole, as in its .awa.json file (an envelope\'s workflow property, not the envelope).',
    files: 'The names of the files beside the page, such as ["refund.journey.json", "refund.awa.json", "refund.simulation.json", "README.md"]: names only, no paths.',
    offline: 'Replace the text of the awa-offline block with one sentence in the user\'s language: the page shows the documents with the AWA view, loaded from agentic-workflow-architecture.web.app; without a connection, open the .json files of the folder.',
    escaping: 'Write the JSON with a serializer and replace every < in it with \\u003c, so that a "</script>" inside a description cannot end the block.',
    simulation: 'The page reads documents only: keep the simulated events and outputs in <name>.simulation.json beside it. "Live the journey" plays each journey step by step from its documents, and the reader chooses each branch.',
    nothing_else: 'Add no other script and no other address.',
};

/** Fresh UUIDs for the documents a person writes */
export const fresh_ids = (n = 24) => Array.from({ length: n }, () => randomUUID());

/**
 * A workflow and a journey that pass validation and simulate both ways, with the events and outputs that play them:
 * a request checked by an AI agent, reviewed by a person when something is missing, confirmed by a system.
 */
export function templates() {
    const id = () => randomUUID();
    const role = { ai: id(), person: id(), system: id() };
    const node = { start: id(), check: id(), route: id(), review: id(), confirm: id(), end: id() };
    const edge = { start_check: id(), check_route: id(), complete: id(), incomplete: id(), review_confirm: id(), confirm_end: id() };
    const workflow = {
        id: id(), name: 'Handle a request', version: '1.0.0', awa_version: '1.1',
        description: 'Template: a request is checked by an AI agent, reviewed by a person when something is missing, then confirmed to the customer by a system. Replace the names, descriptions and data with the user\'s.',
        roles: [
            { id: role.ai, name: 'Request assistant', actor_type: 'ai_agent', description: 'An AI agent that checks requests.' },
            { id: role.person, name: 'Case handler', actor_type: 'human', description: 'A person who decides the cases the agent cannot.' },
            { id: role.system, name: 'Notification service', actor_type: 'application', description: 'Sends messages to customers.' },
        ],
        events: [
            { id: node.start, name: 'Request received', event_type: 'start', event_definition: { name: 'request.submitted' } },
            { id: node.end, name: 'Request handled', event_type: 'end' },
        ],
        activities: [
            {
                id: node.check, name: 'Check the request', role_id: role.ai, actor_type: 'ai_agent', description: 'Check that the request has everything needed and say "complete" or "incomplete".',
                outputs: [{ name: 'verdict', description: '"complete" or "incomplete"', schema: { type: 'string' } }],
                outcome_contract: { postconditions: [{ name: 'Gives a verdict', expression: 'verdict exists' }] },
            },
            {
                id: node.review, name: 'Review the request', role_id: role.person, actor_type: 'human', description: 'Complete or correct the request with the customer.',
                outputs: [{ name: 'approved', description: 'true when the request can go on', schema: { type: 'boolean' } }],
            },
            {
                id: node.confirm, name: 'Confirm to the customer', role_id: role.system, actor_type: 'application', description: 'Send the confirmation.',
                outputs: [{ name: 'confirmed', description: 'true once the confirmation is sent', schema: { type: 'boolean' } }],
            },
        ],
        decision_nodes: [{
            id: node.route, name: 'Complete?', description: 'A complete request is confirmed at once; any other goes to a person.',
            decision_table: {
                hit_policy: 'first', inputs: [{ name: 'verdict', label: 'Verdict', type: 'string' }], outputs: [{ name: 'route', type: 'string' }],
                rules: [
                    { description: 'Complete', input_entries: ['"complete"'], output_entries: ['confirm'], output_edge_id: edge.complete },
                    { description: 'Anything else', input_entries: ['-'], output_entries: ['review'], output_edge_id: edge.incomplete },
                ],
            },
        }],
        edges: [
            { id: edge.start_check, source_id: node.start, target_id: node.check },
            { id: edge.check_route, source_id: node.check, target_id: node.route },
            { id: edge.complete, source_id: node.route, target_id: node.confirm, label: 'complete' },
            { id: edge.incomplete, source_id: node.route, target_id: node.review, label: 'to review' },
            { id: edge.review_confirm, source_id: node.review, target_id: node.confirm },
            { id: edge.confirm_end, source_id: node.confirm, target_id: node.end },
        ],
    };
    const journey = {
        id: id(), name: 'Customer request', version: '1.0.0', awa_version: '1.1',
        description: 'Template: a customer asks, is served, then gives feedback. Replace the names, stages and events with the user\'s.',
        subject: { name: 'customer', key: 'customer_id' },
        stages: [
            { id: 'request', name: 'Request', description: 'The request is checked and confirmed.', workflows: [workflow.id], complete_when: 'confirmed == true', max_duration: 'P5D', owner: 'Service team' },
            { id: 'follow-up', name: 'Follow-up', description: 'The customer says how it went.', workflows: [], complete_when: 'satisfied exists', max_duration: 'P14D', transitions: [] },
        ],
        triggers: [{ event: 'request.submitted', starts_journey: true, start_workflow: workflow.id }],
        goals: [{ id: 'served', name: 'Customer served', expression: 'confirmed == true' }],
        exits: [{ event: 'request.withdrawn', outcome: 'abandoned', reason: 'The customer withdrew the request' }],
        touchpoints: [
            { id: 'asks', name: 'Sends the request', party: 'subject', direction: 'inbound', channel: 'web form', on: { event: 'request.submitted' } },
            { id: 'confirmed', name: 'Receives the confirmation', party: 'subject', direction: 'outbound', channel: 'email', on: { activity: 'Confirm to the customer' }, moment_of_truth: true },
            { id: 'feedback', name: 'Says how it went', party: 'subject', direction: 'inbound', channel: 'survey', on: { event: 'feedback.given' } },
        ],
        sentiment: { min: -2, max: 2, initial: 0, rules: [
            { on: 'touchpoint', touchpoint: 'confirmed', change: 1, reason: 'got an answer' },
            { on: 'event', event: 'request.withdrawn', change: -1, reason: 'gave up' },
        ] },
    };
    const simulation = {
        events: [
            { type: 'request.submitted', data: { customer_id: 'C-001', name: 'Ana Reyes' } },
            { type: 'request.submitted', data: { customer_id: 'C-002', name: 'Tom Weber' }, after: 'PT1H' },
            { type: 'feedback.given', data: { customer_id: 'C-001', satisfied: true }, after: 'P2D' },
        ],
        simulated_outputs: {
            'Check the request': { output: { verdict: 'complete' }, duration: 'PT2M' },
            'Review the request': { output: { approved: true }, duration: 'PT4H' },
            'Confirm to the customer': { output: { confirmed: true } },
        },
        simulated_outputs_by_subject: { 'C-002': { 'Check the request': { output: { verdict: 'incomplete' }, duration: 'PT2M' } } },
        then_wait: 'P15D',
    };
    return { workflow, journey, simulation };
}

/** What get_started returns: the steps toward one goal, or all the goals, with templates and fresh ids */
export function get_started(goal, done) {
    const left = goal === 'next' || done ? what_is_left(done) : null;
    const chosen = goal ? { [goal]: GOALS[goal] } : GOALS;
    const writes = !goal || ['model', 'check', 'simulate'].includes(goal), hands_over = !goal || ['model', 'hand_over'].includes(goal);
    const lines = Object.entries(chosen).map(([key, g]) => `${g.title} (goal ${key}):\n${g.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`);
    return {
        text: `How to work with AWA in this conversation. Nothing is stored between calls: keep the documents in the conversation and pass them inline. Everything runs in simulation; say so when you report it.\n\n${lines.join('\n\n')}${left ? `\n\n${left.text}` : goal ? '\n\nWhen this is done, get_started with goal next says what is left, and when it is finished.' : ''}`,
        structured: {
            goals: Object.fromEntries(Object.entries(chosen).map(([key, g]) => [key, { title: g.title, steps: g.steps }])),
            // What each goal needs, and no more: the templates and ids to write documents, the page to hand them over
            ...(writes ? { templates: templates(), ids: fresh_ids(96), ids_note: 'These ids are new on every call: call get_started again for more. Never reuse an id across two elements.' } : {}),
            ...(!goal || goal === 'improve' ? { additions: additions() } : {}),
            ...(left ? { done: done || [], ...left, features: FEATURES } : {}),
            ...(hands_over ? { handover_page: HANDOVER_PAGE, handover_data: HANDOVER_DATA } : {}),
            rules: [
                'Every "id" of an activity, event, decision, edge, role, workflow and journey is a UUID; stage, goal and touchpoint ids are short words.',
                'Activities are referred to by id in edges and by name in simulated_outputs and touchpoints.',
                'A condition or complete_when reads data by name: the outputs of activities, the data of events, the input of a run. Data nothing produces must be scripted in simulated_outputs or carried by an event.',
                'A journey moves on business events whose data carry the subject key (journey.subject.key, such as customer_id); a "name" in the first event\'s data names the subject in the views and the dossier.',
                'The simulated clock is shared by every subject: "after" counts from the previous event, and a scripted activity\'s duration moves the clock for everyone. Space the subjects\' events so that a wait does not run out unless you want it to.',
            ],
        },
    };
}

/** "Next: …" said after a tool's answer, and the same steps for structured content */
export function next(...steps) {
    const kept = steps.filter(Boolean);
    return { text: kept.length ? ` Next: ${kept.join(' ')}` : '', steps: kept };
}

/** The prompts a host may offer: each starts a guided conversation in the user's language */
export const PROMPTS = {
    model_my_journey: {
        title: 'Model my journey with AWA',
        description: 'Describe a customer journey or a process in your own words; the assistant maps it, writes the AWA documents, checks and simulates them.',
        args: { description: 'What the journey or process is, in your words (optional).', lang: 'The language to answer in: en, fr, de or lb (optional).' },
        text: a => `I want to model ${a.description ? `this journey or process: ${a.description}` : 'a customer journey or a process of mine'} with AWA. Call get_started with goal "model" and follow its steps one at a time: ask me only what you need, show me a one-page map first, then write the documents, validate them, show them and simulate them with a few fictional cases. Say "simulated" when you report a simulation.${a.lang ? ` Answer in ${a.lang}.` : ''}`,
    },
    improve_document: {
        title: 'Check and improve an AWA document',
        description: 'Paste a workflow or a journey; the assistant validates it, explains each problem and proposes the smallest fixes.',
        args: { document: 'The AWA document, as JSON (optional: paste it after).', lang: 'The language to answer in (optional).' },
        text: a => `Check this AWA document and improve it: call get_started with goal "check", then validate_document, explain each problem and remark in plain words, propose the smallest fixes, and show the result.${a.document ? `\n\n${a.document}` : ' I will paste the document.'}${a.lang ? ` Answer in ${a.lang}.` : ''}`,
    },
    summarize_for: {
        title: 'Summarise a journey for an audience',
        description: 'A short summary of a journey and its simulated measures for an executive committee, a team or an auditor.',
        args: { audience: 'Who will read it, such as "executive committee" (optional).', lang: 'The language (optional).' },
        text: a => `Summarise the journey we worked on (or the claims example if we have none) for ${a.audience || 'an executive committee'}: five lines, the numbers that matter from show_dashboard and the simulation, what to decide, and say that the records are simulated. Call get_started with goal "present" first.${a.lang ? ` Write it in ${a.lang}.` : ''}`,
    },
    promote_journey: {
        title: 'Present and promote a journey',
        description: 'A one-page map, a film to open a meeting, a dossier, pictures and a one-page pitch of a journey.',
        args: { journey: 'The journey to present, by name (optional).', lang: 'The language (optional).' },
        text: a => `Help me present and promote ${a.journey ? `the journey "${a.journey}"` : 'our journey'}: call get_started with goal "present" and make, one after the other and asking me before each: a one-page map, a film, a dossier (professional and client editions), a plan of pictures, and a one-page pitch that claims nothing the records do not show.${a.lang ? ` Everything in ${a.lang}.` : ''}`,
    },
    what_next: {
        title: 'What else can I do with my journey?',
        description: 'What is done, what is left (contracts, guardrails, costs, your colours, a film, a dossier, pictures) and whether the journey is complete.',
        args: { lang: 'The language to answer in (optional).' },
        text: a => `What is left to do with the journey we worked on? Call get_started with goal "next" and, in done, what this conversation has already made. Tell me in plain words what I have, propose at most three things that would serve me, and if nothing is needed say that it is finished.${a.lang ? ` Answer in ${a.lang}.` : ''}`,
    },
    hand_over_files: {
        title: 'Hand over the AWA files',
        description: 'The documents as files with an index.html that shows them with a double click, and a README.',
        args: { lang: 'The language of the page and the README (optional).' },
        text: a => `Give me the AWA documents we made as files: call get_started with goal "hand_over" and follow it, with index.html and README.md beside the documents.${a.lang ? ` Page and README in ${a.lang}.` : ''}`,
    },
};
