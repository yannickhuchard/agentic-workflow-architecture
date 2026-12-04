// A journey on one page: the map (tools/visualization/awa-map.js) and the tool that shows it
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { connect, call, read, text_of } from './helpers.js';
import { map_module } from '../src/sdk.js';

const M = map_module();
const record = read('examples/electricity-onboarding/journeys.json'), journey = record.journeys[0];
const written = {
    title: 'Parcours partenaire', stages: ['Besoin', 'Découverte', 'Cadrage'], phases: ['Intérêt', 'Intérêt', 'Décision'],
    lanes: [{ name: 'Partenaire', cells: ['Lit | un guide', null, 'Signe l’accord\nReçoit 1 068 €'] }, { name: 'Jalons', kind: 'milestone', cells: [null, null, 'Accord signé'] }],
    sections: [{ title: 'Sorties', text: '- Hors cible' }],
};

test('a map drafted from a record has every activity and touchpoint once, in a stage', () => {
    const map = M.from_journey(journey.definition, record.workflows, journey.instances);
    assert.deepEqual(map.stages, journey.definition.stages.map(s => s.name));
    const texts = map.lanes.flatMap(l => l.cells.flatMap(c => (c ? c.split('\n') : [])));
    for (const a of record.workflows.flatMap(w => w.activities)) assert.equal(texts.filter(t => t === a.name).length, 1, a.name);
    for (const t of journey.definition.touchpoints) assert.ok(texts.some(x => x.endsWith(t.name)), t.name);
    assert.equal(map.lanes.find(l => l.kind === 'milestone').cells.at(-1), 'Active customer');
    // Without a record, the definitions are enough
    assert.equal(M.from_journey(journey.definition, record.workflows).lanes.length, map.lanes.length);
});

test('the page escapes what it is given, climbs at each milestone, and starts each line where its actor comes in', () => {
    const page = M.html({ ...written, title: '<script>x</script>' });
    assert.ok(!page.includes('<script') && page.includes('Découverte'));
    assert.equal(page.match(/class="am-up"/g).length, 1);
    assert.match(page, /<li>Hors cible<\/li>/);
    assert.match(M.html({ title: 'T', stages: ['A', 'B'], lanes: [{ name: 'Regulator', cells: [null, 'Approves'] }] }), /--from:2"><h2>Regulator/);
});

test('show_map shows a written map and drafts one', async t => {
    const client = await connect(t);
    const shown = await call(client, 'show_map', { map: written });
    assert.ok(!shown.isError, text_of(shown));
    assert.deepEqual(shown._meta.awa.map, written);
    const drafted = await call(client, 'show_map', { use_claims_example: true, journey: 'motor claim' });
    assert.equal(drafted.structuredContent.map.title, 'Motor Claim');
    assert.ok(drafted.structuredContent.map.lanes.some(l => l.name === 'Milestones') && drafted._meta.awa.words.expand === 'Expand', 'in English by default');
    const french = await call(client, 'show_map', { use_claims_example: true, journey: 'motor claim', lang: 'fr' });
    const lanes = french.structuredContent.map.lanes.map(l => l.name);
    assert.ok(lanes.includes('Jalons') && lanes.includes('Agents d’IA') && !lanes.includes('Milestones'), lanes.join(', '));
    assert.equal(french._meta.awa.words.full_size, 'Taille réelle');
    assert.equal(french._meta.awa.lang, 'fr');
    const documents = await call(client, 'show_map', { journeys: [read('examples/claims-journey/policy-purchase.journey.json')], workflows: [read('examples/claims-journey/policy-purchase.awa.json')] });
    assert.equal(documents.structuredContent.map.title, 'Policy Purchase');
    for (const [args, says] of [[{}, /exactly one/], [{ map: { ...written, phases: ['x'] } }, /phases: 1 given for 3 stages/], [{ use_claims_example: true, journey: 'Nope' }, /There are: Policy Purchase/]]) {
        const refused = await call(client, 'show_map', args);
        assert.ok(refused.isError); assert.match(text_of(refused), says);
    }
});
