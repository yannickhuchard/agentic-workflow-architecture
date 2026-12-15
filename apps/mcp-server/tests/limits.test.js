// Every tool, and every one of its inputs, is bounded; every tool answers within its time at the input limits.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { connect, call, read, text_of } from './helpers.js';
import { LIMITS } from '../src/limits.js';
import { within_time } from '../src/server.js';

/** The smallest arguments each tool's schema accepts: one oversized input is then the only thing wrong */
const BASE = {
    validate_document: { document: {} },
    show_workflow: { workflow: {} },
    simulate_workflow: { workflow: {} },
    show_journeys: {},
    simulate_journey: { journeys: [{}], workflows: [{}], events: [{ type: 'quote.requested' }] },
    load_claims_example: {},
    get_started: {},
    show_dashboard: {},
    show_film: {},
    show_map: {},
    make_dossier: {},
    plan_illustrations: {},
};

/** A value just past the bound the published schema declares for a property, or undefined when it declares none */
function past_limit(schema) {
    if (schema.anyOf) { const values = schema.anyOf.map(past_limit); return values.includes(undefined) ? undefined : values; }
    if (schema.enum || schema.type === 'boolean') return [];
    if (schema.type === 'string' && schema.maxLength === undefined && /^\^.*\$$/.test(schema.pattern || '')) return ['A'.repeat(10_000)];
    if (schema.type === 'string') return schema.maxLength === undefined ? undefined : ['x'.repeat(schema.maxLength + 1)];
    if (schema.type === 'integer' || schema.type === 'number') return schema.maximum === undefined ? undefined : [schema.maximum + 1];
    if (schema.type === 'array') return schema.maxItems === undefined ? undefined : [Array.from({ length: schema.maxItems + 1 }, () => ({ type: 'x' }))];
    if (schema.type === 'object') {
        // Free-form JSON: bounded in size by the server (not expressible in JSON Schema); a record of steps: bounded in count
        if (schema.properties && schema.additionalProperties === false) return Object.values(schema.properties).every(p => past_limit(p) !== undefined) ? [] : undefined;
        if (schema.additionalProperties && Object.keys(schema.additionalProperties).length) return [Object.fromEntries(Array.from({ length: 201 }, (_, i) => [`a${i}`, {}]))];
        return [{ pad: 'x'.repeat(LIMITS.http_body_bytes + 1) }];
    }
    return undefined;
}

test('every input of every tool has a bound, and a value past it is refused', async t => {
    const client = await connect(t);
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map(tool => tool.name).sort(), Object.keys(BASE).sort(), 'a new tool needs its smallest arguments here');
    for (const tool of tools) {
        for (const [name, schema] of Object.entries(tool.inputSchema.properties)) {
            const values = past_limit(schema);
            assert.ok(values !== undefined, `${tool.name}.${name} has no bound`);
            for (const value of values) {
                const answer = await call(client, tool.name, { ...BASE[tool.name], [name]: value }).catch(error => ({ isError: true, content: [{ text: error.message }] }));
                assert.equal(answer.isError, true, `${tool.name}.${name}: a value past the limit was accepted`);
                assert.match(text_of(answer), /Input validation error/, `${tool.name}.${name}: ${text_of(answer).slice(0, 200)}`);
                assert.ok(text_of(answer).includes(name), `${tool.name}.${name}: the error names the input`);
            }
        }
    }
});

test('the newer tools are bounded too: the dossier\'s options and evidence, the film\'s texts', async t => {
    const client = await connect(t);
    const big = { pad: 'x'.repeat(LIMITS.evidence_bytes + 1) };
    for (const [args, pattern] of [
        [{ use_claims_example: true, options: { pad: 'x'.repeat(LIMITS.dossier_options_bytes + 1) } }, /The options is refused: it is \d+ kB as JSON; the limit is 100 kB/],
        [{ use_claims_example: true, evidence: big }, /The evidence report is refused: it is \d+ kB as JSON; the limit is 300 kB/],
        [{ use_claims_example: true, options: { constructor: 1 } }, /constructor/],
    ]) assert.match(text_of(await call(client, 'make_dossier', args)), pattern);
    assert.match(text_of(await call(client, 'show_film', { use_claims_example: true, opening: 'x'.repeat(321) })), /opening/);
});

test('every tool answers within its time at the input limits', async t => {
    const client = await connect(t);
    const ex = 'examples/claims-journey/';
    const workflows = ['policy-purchase', 'claim-intake', 'customer-follow-up', 'policy-renewal'].map(n => read(`${ex}${n}.awa.json`)).concat([read('examples/claims-settlement/claims-settlement.awa.json')]);
    const journeys = ['policy-purchase', 'motor-claim', 'policy-renewal'].map(n => read(`${ex}${n}.journey.json`));
    const events = Array.from({ length: LIMITS.events }, (_, i) => ({ type: 'quote.requested', data: { customer_id: `C-${i}` }, after: 'PT1H' }));
    const portfolio = read(`${ex}journeys.json`);
    const played = { journeys, workflows, events, then_wait: 'P30D' };
    const calls = {
        validate_document: { document: journeys[1], workflows },
        show_workflow: { workflow: workflows[1] },
        simulate_workflow: { workflow: workflows[4], simulated_outputs: read('examples/claims-settlement/simulation.json') },
        show_journeys: { portfolio },
        simulate_journey: played,
        load_claims_example: { document: 'motor-claim.journey' },
        show_dashboard: played,
        show_film: played,
        make_dossier: { portfolio },
        plan_illustrations: { portfolio },
    };
    for (const [name, args] of Object.entries(calls)) {
        const started = Date.now();
        const answer = await call(client, name, args);
        assert.notEqual(answer.isError, true, `${name}: ${text_of(answer).slice(0, 200)}`);
        // Measured at a few hundred milliseconds at most; the bound leaves room for a slow machine
        assert.ok(Date.now() - started < LIMITS.tool_ms / 4, `${name} took ${Date.now() - started} ms`);
    }
});

test('a call that runs out of time is answered with an error, and the timer does not outlive the call', async () => {
    await assert.rejects(within_time(new Promise(resolve => setTimeout(resolve, 1000)), 50), /took longer than 0.05 seconds and was stopped/);
    assert.equal(await within_time(Promise.resolve('done'), 50), 'done');
});
