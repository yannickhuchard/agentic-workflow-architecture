// Puts the views the SDK serves and writes (the measures page and the journey view), and the catalogues of their words, into dist/views,
// so that the published package carries them. Run by "npm run build".
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const from = path.resolve(here, '../../../tools/visualization'), to = path.resolve(here, '../dist/views');
fs.mkdirSync(to, { recursive: true });
for (const file of ['dashboard.html', 'awa-kpis.js', 'awa-i18n.js', 'journey.html', 'journey-story-builder.js', 'awa-film.js', 'awa-film-player.js', 'awa-illustrate.js', 'map.html', 'awa-map.js', 'awa-fonts.css', 'awa-glossary.js', 'awa-brand.js', 'awa-recommendations.js', 'awa-dossier.js', 'awa-dossier-html.js', 'awa-dossier-print.js', 'awa-dossier-docx.js', 'awa-dossier-node.js']) fs.copyFileSync(path.join(from, file), path.join(to, file));
// the views' fonts (awa-fonts.css)
fs.mkdirSync(path.join(to, 'fonts'), { recursive: true });
for (const file of fs.readdirSync(path.join(from, 'fonts'))) fs.copyFileSync(path.join(from, 'fonts', file), path.join(to, 'fonts', file));
// the catalogues of the views' words, one file per language
fs.mkdirSync(path.join(to, 'i18n'), { recursive: true });
for (const file of fs.readdirSync(path.join(from, 'i18n')).filter(f => /^[a-z]{2}\.js$/.test(f))) fs.copyFileSync(path.join(from, 'i18n', file), path.join(to, 'i18n', file));
console.log(`views copied to ${path.relative(process.cwd(), to)}`);
