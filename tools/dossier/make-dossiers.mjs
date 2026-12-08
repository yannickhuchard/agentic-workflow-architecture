// Writes the dossiers committed with the examples, in each example's dossier/ folder:
//   electricity onboarding: the professional edition
//   life insurance savings: the client edition for Léa Muller under the Valoria Life brand, in English and in French,
//   and the professional edition
//   omnichannel retail: the professional edition, and the client edition for Fatima Haddad
//   driverless ride: the professional edition, and the client edition for Diego Ferreira
// as HTML, PDF and DOCX. Run it again and it writes the same bytes.
//
//   node tools/dossier/make-dossiers.mjs            (needs Playwright for the PDF and the DOCX charts)
//   node tools/dossier/make-dossiers.mjs retail-omnichannel autonomous-ride      only these examples' dossiers
//   PW_CHANNEL=msedge (or chrome) prints with an installed browser in place of Playwright's own Chromium
import path from 'path';
import { fileURLToPath } from 'url';
import { makeDossier } from './dossier.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const jobs = [
    { example: 'electricity-onboarding', edition: 'professional', name: 'new-customer-onboarding.professional' },
    { example: 'life-insurance-savings', edition: 'client', customer: 'ENR-26001', name: 'lea-muller.client' },
    { example: 'life-insurance-savings', edition: 'client', customer: 'ENR-26001', lang: 'fr', name: 'lea-muller.client.fr' },
    { example: 'life-insurance-savings', edition: 'professional', name: 'workplace-pension-savings.professional' },
    { example: 'retail-omnichannel', edition: 'professional', name: 'order-to-doorstep.professional' },
    { example: 'retail-omnichannel', edition: 'client', customer: 'Fatima Haddad', name: 'fatima-haddad.client' },
    { example: 'autonomous-ride', edition: 'professional', name: 'driverless-ride.professional' },
    { example: 'autonomous-ride', edition: 'client', customer: 'Diego Ferreira', name: 'diego-ferreira.client' },
];
const only = process.argv.slice(2);
for (const job of jobs.filter(j => !only.length || only.includes(j.example))) {
    const dir = path.join(root, 'examples', job.example);
    const { files, model } = await makeDossier({
        record: path.join(dir, 'journeys.json'), optionsFile: path.join(dir, 'views/story-options.json'), edition: job.edition, customer: job.customer, lang: job.lang,
        source: `examples/${job.example}/journeys.json`, formats: ['html', 'pdf', 'docx'], out: path.join(dir, 'dossier', job.name),
    });
    console.log(`${job.example}, ${job.edition}${job.lang ? `, ${job.lang}` : ''}: ${Object.values(files).map(f => path.relative(root, f)).join(', ')} (${model.stats.sentences} sentences, ${model.stats.references} references)`);
}
