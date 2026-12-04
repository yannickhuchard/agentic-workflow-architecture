// The bundled claims example: six customers through three journeys (purchase,
// claim, renewal), from examples/claims-journey. Read-only files of this repository.
import fs from 'node:fs';
import path from 'node:path';
import { EXAMPLE_DIR, REPOSITORY_ROOT } from './sdk.js';

const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));

/** The documents of the example, by the name a caller may ask for */
export const EXAMPLE_DOCUMENTS = {
    'policy-purchase.journey': path.join(EXAMPLE_DIR, 'policy-purchase.journey.json'),
    'motor-claim.journey': path.join(EXAMPLE_DIR, 'motor-claim.journey.json'),
    'policy-renewal.journey': path.join(EXAMPLE_DIR, 'policy-renewal.journey.json'),
    'policy-purchase.workflow': path.join(EXAMPLE_DIR, 'policy-purchase.awa.json'),
    'claim-intake.workflow': path.join(EXAMPLE_DIR, 'claim-intake.awa.json'),
    'claims-settlement.workflow': path.join(REPOSITORY_ROOT, 'examples/claims-settlement/claims-settlement.awa.json'),
    'customer-follow-up.workflow': path.join(EXAMPLE_DIR, 'customer-follow-up.awa.json'),
    'policy-renewal.workflow': path.join(EXAMPLE_DIR, 'policy-renewal.awa.json'),
    /** What each activity returns in a simulation of these workflows */
    'simulated-outputs': path.join(EXAMPLE_DIR, 'simulation.json'),
    'claims-settlement.simulated-outputs': path.join(REPOSITORY_ROOT, 'examples/claims-settlement/simulation.json'),
};

let story;
/** The example's story as examples/claims-journey/make-story.mjs wrote it, with its hand-made layouts and sentences */
export function example_story() {
    if (!story) story = read(path.join(EXAMPLE_DIR, 'story.json'));
    return story;
}
let translations;
/** What the example's story says in French, German and Luxembourgish (examples/claims-journey/story.i18n.json, written by make-story.mjs) */
export function example_translations() {
    if (!translations) { try { translations = read(path.join(EXAMPLE_DIR, 'story.i18n.json')); } catch (error) { translations = {}; } }
    return translations;
}
let portfolio;
/** The example's records as the host exported them: what the measures are computed from */
export function example_portfolio() {
    if (!portfolio) portfolio = read(path.join(EXAMPLE_DIR, 'journeys.json'));
    return portfolio;
}
export const example_document = name => read(EXAMPLE_DOCUMENTS[name]);
