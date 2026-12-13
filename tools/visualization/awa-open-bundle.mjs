// Assembles awa-open.js, the one script that a folder's index.html loads (awa-open.js says what that page holds):
// the words it says in each language, taken from the views' catalogues, then the journey map (awa-map.js), then the page.
// The website serves it at /open/v1/awa-open.js (website/build.mjs); open.check.mjs opens pages with it.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
export const LANGS = ['en', 'fr', 'de', 'lb'];

/** The words the page and the map say, by language: the catalogues' map.* and open.* messages */
export function open_words() {
    const words = {};
    for (const lang of LANGS) {
        const { messages } = require(path.join(here, 'i18n', `${lang}.js`));
        words[lang] = Object.fromEntries(Object.entries(messages).filter(([k]) => /^(open|map)\.[a-z_.]+$/.test(k) && !/^map\.(do_first|plan|quick|later|low|medium|high|effort|impact)$/.test(k)));
    }
    return words;
}

/** The script, as text */
export function open_bundle() {
    const read = f => fs.readFileSync(path.join(here, f), 'utf8').replace(/\r\n/g, '\n');
    return `// AWA: the page that opens a folder of AWA documents. Built from tools/visualization (awa-open-bundle.mjs); Apache-2.0.
window.AWA_OPEN_WORDS = ${JSON.stringify(open_words())};
${read('awa-map.js')}
${read('awa-open.js')}`;
}
