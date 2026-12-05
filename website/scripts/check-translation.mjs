// Checks that a translation keeps its English document's structure (src/lib/translations.mjs says what that means).
//
//   node website/scripts/check-translation.mjs <english.md> <translation.md>   one pair, e.g. a part being translated
//   node website/scripts/check-translation.mjs                               every file in docs/translations
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compare, checkAll } from '../src/lib/translations.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const [english, translation] = process.argv.slice(2);
const found = english
  ? { [translation]: compare(fs.readFileSync(english, 'utf8'), fs.readFileSync(translation, 'utf8')) }
  : checkAll(REPO);
let bad = 0;
for (const [file, problems] of Object.entries(found)) {
  if (!problems.length) continue;
  bad++;
  console.log(`✗ ${file}`);
  for (const p of problems.slice(0, 40)) console.log(`  ${p}`);
  if (problems.length > 40) console.log(`  … and ${problems.length - 40} more`);
}
console.log(bad ? `${bad} file(s) differ from their English structure` : 'every translation keeps its English structure');
process.exit(bad ? 1 : 0);
