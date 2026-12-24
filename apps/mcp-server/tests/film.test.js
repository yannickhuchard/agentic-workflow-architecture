// The film: its storyboard (tools/visualization/awa-film.js) and the tool that tells it
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Script } from 'node:vm';
import { connect, call, read, text_of } from './helpers.js';
import { film_module, story_builder } from '../src/sdk.js';

const { storyboard } = film_module();
const record = read('examples/electricity-onboarding/journeys.json'), options = read('examples/electricity-onboarding/views/story-options.json');
const story = story_builder()(record, options);

test('a storyboard follows one customer, and every caption of their journey is a sentence of the record', () => {
    const film = storyboard(story, { record, customer: 'APP-24002' });
    assert.equal(film.customer, 'Tomás Reyes');
    const inst = story.journeys[0].instances.find(i => i.name === 'Tomás Reyes');
    const sentences = [...inst.beats, ...inst.runs.flatMap(r => r.steps)].map(x => x.cap);
    const own = film.scenes.filter(s => s.lines.length && /^(story|run)\//.test(s.place));
    assert.ok(own.length >= 10, `${own.length} scenes`);
    for (const s of own) assert.ok(sentences.some(c => c.startsWith(s.say.replace(/[….]$/, ''))), `not in the record: ${s.say}`);
    assert.ok(own.some(s => /guardrail/.test(s.say)) && own.some(s => /separation of duties/.test(s.say)), 'it shows the guardrail and the refusal');
    assert.ok(film.scenes.some(s => s.tiles?.some(([label, value]) => label === 'Journeys completed' && value === '6 of 8')));
});

test('scenes follow one another, chapters only move forward, and each place exists in the view', () => {
    for (const seconds of [60, 150, 300]) {
        const film = storyboard(story, { record, seconds });
        let at = 0, chapter = 0;
        for (const s of film.scenes) {
            assert.equal(s.at, at); at += s.ms;
            assert.ok(s.chapter >= chapter); chapter = s.chapter;
            const [level, j, i, r, p] = String(s.place || '').split('/');
            const J = story.journeys[j], I = J?.instances[i];
            if (level === 'story') assert.ok(I.beats[p]); if (level === 'run') assert.ok(I.runs[r].steps[p]); if (level === 'journey' && !s.sweep) assert.ok(J.all[p]);
        }
        assert.equal(film.duration_ms, at);
        assert.ok(film.duration_ms >= 60_000 && film.duration_ms <= seconds * 1000 + 45_000, `${seconds} s asked, ${film.duration_ms / 1000} s made`);
    }
    assert.deepEqual(storyboard(story, { record }), storyboard(story, { record }), 'the same record gives the same film');
    assert.throws(() => storyboard(story, { customer: 'Nobody' }), /no customer “Nobody”/);
    assert.throws(() => storyboard({ journeys: [] }), /nothing to film/);
});

test('show_film tells an example, says it is simulated, and refuses what it cannot tell', async t => {
    const client = await connect(t);
    const result = await call(client, 'show_film', { use_claims_example: true, customer: 'A. Okafor', journey: 'Motor Claim', title: 'A claim, told' });
    assert.equal(result.isError, undefined, text_of(result));
    assert.match(text_of(result), /A claim, told: a film of \d min \d+ s over a simulated record, following A\. Okafor/);
    assert.equal(result.structuredContent.simulated, true);
    assert.ok(result.structuredContent.captions.length > 8);
    const { film, story: told } = result._meta.awa;
    assert.equal(film.scenes[0].card.tag, 'Simulated record');
    assert.ok(told.journeys.length === 3 && film.scenes.length > 10);
    assert.match(text_of(await call(client, 'show_film', { use_claims_example: true, customer: 'Nobody' })), /no customer/);
    assert.match(text_of(await call(client, 'show_film', {})), /exactly one/);
});

test('the player is a script that browsers can read', () => {
    const file = new URL('../../../tools/visualization/awa-film-player.js', import.meta.url);
    assert.doesNotThrow(() => new Script(fs.readFileSync(file, 'utf8')));
});

test('pictures are shown only in the film of the journey they were drawn for, which the film tells when none is asked', () => {
    const claims = read('examples/claims-journey/journeys.json'), claims_story = story_builder()(claims, {});
    const purchase = claims_story.journeys.find(j => j.name === 'Policy Purchase');
    const pictures = journey => ({ journey, items: [{ kind: 'persona', src: '/p.jpg', caption: 'Persona' }, { kind: 'stage', ref: purchase.stages[0].id, src: '/s.jpg', caption: 'Stage' }] });
    const own = storyboard(claims_story, { record: claims, illustrations: pictures(purchase.id) });
    assert.equal(own.journey, 'Policy Purchase');
    assert.equal(own.illustrated, true);
    const other = storyboard(claims_story, { record: claims, journey: 'Motor Claim', illustrations: pictures(purchase.id) });
    assert.equal(other.journey, 'Motor Claim');
    assert.equal(other.illustrated, undefined);
    assert.ok(!other.scenes.some(s => s.pic || s.inset), 'no picture of another journey');
    assert.equal(storyboard(claims_story, { record: claims, illustrations: { items: pictures(purchase.id).items } }).illustrated, undefined, 'a manifest that names no journey');
});
