// Checks the page that opens a folder of AWA documents (awa-open.js) in a real browser. The page is the one the skill
// tells an assistant to write (skills/agentic-workflow-architecture/references/handover.md), opened from the file
// system as a user would, with the script built as the website serves it (awa-open-bundle.mjs).
//
//   node tools/visualization/open.check.mjs        (needs Playwright; PW_CHANNEL=msedge drives an installed Edge)

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { open_bundle, open_words, LANGS } from './awa-open-bundle.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..');
const failures = [];
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${what}`); if (!ok) failures.push(what); };

// The script and its typefaces, as /open/v1/ serves them
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'awa-open-'));
fs.mkdirSync(path.join(dir, 'v1/fonts'), { recursive: true });
fs.writeFileSync(path.join(dir, 'v1/awa-open.js'), open_bundle());
fs.copyFileSync(path.join(here, 'awa-fonts.css'), path.join(dir, 'v1/awa-fonts.css'));
for (const f of fs.readdirSync(path.join(here, 'fonts'))) fs.copyFileSync(path.join(here, 'fonts', f), path.join(dir, 'v1/fonts', f));

// The page of the skill, with its address replaced by the local script
const handover = fs.readFileSync(path.join(root, 'skills/agentic-workflow-architecture/references/handover.md'), 'utf8');
const template = handover.match(/```html\r?\n([\s\S]*?)```/)[1];
const HOSTED = 'https://agentic-workflow-architecture.web.app/open/v1/awa-open.js';
check(template.includes(`<script src="${HOSTED}"></script>`), 'the skill\'s page loads the script from /open/v1/');
const assets = path.join(root, 'skills/agentic-workflow-architecture/assets');
const journey = JSON.parse(fs.readFileSync(path.join(assets, 'refund-request.journey.json'), 'utf8'));
const read_workflow = JSON.parse(fs.readFileSync(path.join(assets, 'refund-request.awa.json'), 'utf8')), workflow = read_workflow.workflow || read_workflow;
const page_of = (name, data, lang = 'fr') => {
    const json = JSON.stringify(data).replace(/</g, '\\u003c');
    const html = template.replace(/<html lang="[a-z]+">/, `<html lang="${lang}">`)
        .replace(/<script type="application\/json" id="awa-data">[\s\S]*?<\/script>/, () => `<script type="application/json" id="awa-data">${json}</script>`)
        .replace(HOSTED, 'v1/awa-open.js');
    fs.writeFileSync(path.join(dir, name), html);
    return pathToFileURL(path.join(dir, name)).href;
};
const open_words_print = Object.fromEntries(Object.entries(open_words()).map(([lang, words]) => [lang, words['open.print']]));
const files = ['refund-request.journey.json', 'refund-request.awa.json', 'README.md'];
// A description that would end the data block, and inject markup, were the JSON not written as the skill says
const hostile = { ...workflow, description: 'Pays refunds. </script><img id="injected" src="x" onerror="window.INJECTED=1"> <b>bold?</b>' };

const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
const open = async (url, options = {}) => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', ...options });
    page.errors = []; page.on('pageerror', e => page.errors.push(e.message));
    await page.goto(url); await page.waitForTimeout(600);
    return page;
};

// 1. A journey and its workflow, in French
{
    const page = await open(page_of('index.html', { title: 'Remboursement', lang: 'fr', journeys: [journey], workflows: [hostile], files }));
    const seen = await page.evaluate(() => ({
        result: window.AWA_open_result, offline: !!document.getElementById('awa-offline'), maps: document.querySelectorAll('.ao-journey .am-page').length,
        stages: document.querySelectorAll('.ao-journey .am-heads li').length, cards: document.querySelectorAll('.ao-card').length,
        articles: [...document.querySelectorAll('.ao-stage')].map(a => ({ steps: [...a.querySelectorAll('.ao-do > .ao-b > .ao-n')].map(n => n.textContent), done: !!a.querySelector('.ao-done'), next: a.querySelector('.ao-done .ao-next').textContent })),
        branches: [...document.querySelectorAll('.ao-dec:not(.ao-fork) .ao-if')].map(e => e.textContent), waits: [...document.querySelectorAll('.ao-wait .ao-n')].map(e => e.textContent),
        motion: document.getElementById('awa-open').classList.contains('ao-motion'),
        print: document.querySelector('.ao-print').textContent, nav: [...document.querySelectorAll('.ao-nav a')].map(a => a.textContent),
        description: document.querySelector('.ao-wfl > header p').textContent, injected: !!document.getElementById('injected') || !!window.INJECTED,
        title: document.title, lanes: [...document.querySelectorAll('.am-lanes h2')].map(h => h.textContent),
        dots: [...document.querySelectorAll('.ao-who')].map(e => getComputedStyle(e, '::before').backgroundColor),
        lane_colours: Object.fromEntries([...document.querySelectorAll('.am-lanes section')].map(s => [s.querySelector('h2').textContent, getComputedStyle(s.querySelector('h2')).color])),
        fonts: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family),
    }));
    check(!page.errors.length, `no error on the page (${page.errors.join(' | ') || 'none'})`);
    check(seen.result && seen.result.lang === 'fr' && seen.result.journeys === 1 && seen.result.workflows === 1 && seen.result.files === 3, 'the page reads its journey, its workflow and its files');
    check(!seen.offline, 'the block shown without the script is removed');
    check(seen.maps === 1 && seen.stages === journey.stages.length, `the journey is drawn as its map, one column per stage (${seen.stages})`);
    const [first, second] = seen.articles, told = first ? first.steps : [];
    check(seen.articles.length === journey.stages.length && seen.articles.every(a => a.done), `the journey is told stage by stage, each with how it ends (${seen.articles.length})`);
    check(seen.cards === 0 && told.length === workflow.activities.length && !second.steps.length, `the workflow is told once, in the first stage that names it, not again as a card (${told.length} activities)`);
    check(told[0] === 'Assess refund', `the activities are in the order they are reached (${told.join(', ')})`);
    check(seen.branches.length >= 2 && seen.branches[0].startsWith('Si') && seen.branches.some(b => b.startsWith('Sinon')), `each branch of a decision says when it is taken (${seen.branches.join(' | ')})`);
    check(seen.waits.length >= 1 && seen.waits[0].startsWith('Attend'), `a wait for an event is told (${seen.waits[0]})`);
    check(first.next.includes(journey.stages[1].name) && second.next === 'Le parcours se termine ici.', `each stage says where it leads (${first.next} / ${second.next})`);
    check(!seen.motion, 'a reader who asks for less motion gets none');
    check(seen.print.includes('Imprimer'), 'the page speaks the language of the page: French');
    check(seen.lanes.includes('Agents d’IA') && seen.lanes.includes('Personnes'), 'the map speaks French too');
    check(seen.nav.length === 2, 'the bar links to the journey and to its stages');
    check(!seen.injected && seen.description.includes('</script><img'), 'a description holding </script> and markup is shown as text');
    check(seen.title.length > 0, 'the page has a title');
    // Each dot of a card has the colour of the lane its activity is drawn in
    const ai = seen.lane_colours['Agents d’IA'], people = seen.lane_colours['Personnes'];
    check(seen.dots[0] === ai && seen.dots.includes(people), 'the steps take the colours of the map\'s lanes');
    check(seen.fonts.includes('Space Grotesk') && seen.fonts.includes('Inter'), 'the typefaces load from beside the script');
    // The files
    await page.click('.ao-show-files');
    const links = await page.evaluate(() => ({ open: document.querySelector('.ao-files').open, hrefs: [...document.querySelectorAll('.ao-files a')].map(a => a.getAttribute('href')) }));
    check(links.open && links.hrefs.join() === files.join(), 'the files dialog links to the files beside the page');
    await page.keyboard.press('Escape');
    // On paper: the bar's buttons go, each map fits the paper
    await page.emulateMedia({ media: 'print' });
    await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
    const paper = await page.evaluate(() => ({ actions: getComputedStyle(document.querySelector('.ao-act')).display, steps: getComputedStyle(document.querySelector('.ao-do')).display, width: document.querySelector('.ao-map').getBoundingClientRect().width }));
    check(paper.actions === 'none' && paper.steps !== 'none' && paper.width <= 1060, `printing hides the buttons, keeps the steps and fits the map to the paper (${Math.round(paper.width)} px)`);
    const pdf = await page.pdf({ format: 'A4', landscape: true, printBackground: true });
    check(pdf.length > 20_000, `it prints as a PDF (${Math.round(pdf.length / 1024)} KB)`);
    await page.close();
}

// 2. Every language, light and dark, and a phone
for (const lang of LANGS) {
    const page = await open(page_of(`index-${lang}.html`, { lang, journeys: [{ definition: journey, instances: [] }], workflows: [workflow], files }, lang), { colorScheme: lang === 'de' ? 'dark' : 'light' });
    const label = await page.evaluate(() => document.querySelector('.ao-print .ao-long').textContent);
    check(!page.errors.length && label === open_words_print[lang], `${lang}: "${label}"`);
    await page.close();
}
{
    const page = await open(page_of('index-phone.html', { lang: 'lb', journeys: [journey], workflows: [workflow], files }, 'lb'), { viewport: { width: 390, height: 844 } });
    const fit = await page.evaluate(() => ({ wide: document.documentElement.scrollWidth, bar: document.querySelector('.ao-top').scrollWidth, pdf: getComputedStyle(document.querySelector('.ao-short')).display }));
    check(fit.wide <= 390 && fit.bar <= 390 && fit.pdf !== 'none', `on a phone the page and its bar fit the screen (${fit.wide} px)`);
    await page.close();
}

// 3. In motion: each part waits until it is in view, the rail follows the reading, a stage of the map lights up
{
    const page = await open(page_of('motion.html', { lang: 'en', journeys: [journey], workflows: [workflow] }, 'en'), { reducedMotion: 'no-preference' });
    const before = await page.evaluate(() => ({ motion: document.getElementById('awa-open').classList.contains('ao-motion'), hero: document.querySelector('.am-hero').classList.contains('ao-play'), last: document.querySelector('.ao-stage:last-child .ao-done').classList.contains('ao-play') }));
    check(before.motion && before.hero && !before.last, 'with motion, the map plays at once and the stages further down wait until they are seen');
    await page.evaluate(() => document.querySelector('.ao-stage:last-child').scrollIntoView({ behavior: 'instant' })); await page.waitForTimeout(500);
    const after = await page.evaluate(() => ({ last: document.querySelector('.ao-stage:last-child .ao-done').classList.contains('ao-play'), on: [...document.querySelectorAll('.ao-rail a.on')].map(a => a.textContent) }));
    check(after.last && after.on.length === 1 && after.on[0].includes(journey.stages.at(-1).name), `a stage plays once seen, and the rail marks it (${after.on.join()})`);
    await page.evaluate(() => scrollTo(0, 0)); await page.hover('.am-heads li[data-s="1"]');
    const lit = await page.evaluate(() => ({ page: document.querySelector('.am-page').classList.contains('ao-hl'), on: [...document.querySelectorAll('.am-page .ao-on')].every(e => e.dataset.s === '1') }));
    check(lit.page && lit.on, 'hovering a stage of the map lights that stage across the lanes');
    await page.click('.am-heads li[data-s="1"]'); await page.waitForTimeout(900);
    const top = await page.evaluate(() => Math.round(document.getElementById('awa-stages-1-2').getBoundingClientRect().top));
    check(top >= 0 && top < 200, `a stage of the map leads to its story (${top} px from the top)`);
    check(!page.errors.length, `no error in motion (${page.errors.join(' | ') || 'none'})`);
    await page.close();
}

// 4. The journey lived step by step, in someone's shoes
{
    const page = await open(page_of('play.html', { lang: 'en', journeys: [journey], workflows: [workflow] }, 'en'));
    const play = async (persona, mine) => {
        await page.click('.ao-cta'); await page.waitForTimeout(150);
        if (mine) await page.check('.ap-mine input'); else await page.uncheck('.ap-mine input');
        await page.click(`.ap-person[data-p="${persona}"]`);
        const seen = [];
        for (let i = 0; i < 200; i++) {
            const f = await page.evaluate(() => ({ k: document.querySelector('.ap-frame .ap-k').textContent, h: document.querySelector('.ap-frame .ap-h').textContent, choices: document.querySelectorAll('.ap-choice').length, end: !!document.querySelector('[data-act="again"]'), next: document.querySelector('.ap-next').disabled }));
            seen.push(f);
            if (f.end) break;
            if (f.choices) await page.keyboard.press('1'); else await page.keyboard.press('ArrowRight');
        }
        const path = await page.evaluate(() => [...document.querySelectorAll('.ap-path li span')].map(e => e.textContent));
        return { seen, path };
    };
    await page.click('.ao-cta'); await page.waitForTimeout(150);
    const who = await page.evaluate(() => ({ open: document.querySelector('.ao-player').open, people: [...document.querySelectorAll('.ap-person b')].map(b => b.textContent) }));
    check(who.open && who.people[0] === journey.subject.name && who.people.length >= 2, `the player asks in whose shoes: the subject, then the people at work (${who.people.join(', ')})`);
    await page.keyboard.press('Escape');
    const all = await play(0, false), last = all.seen.at(-1);
    check(last.end && all.seen[0].k.startsWith('Stage 1 of'), `as the subject, the journey plays from its first stage to its end (${all.seen.length} steps)`);
    check(all.seen.some(f => f.choices >= 2 && f.next) && all.path.length >= 1, `at a decision the reader chooses the branch, and the path keeps it (${all.path.join(' / ')})`);
    check(all.seen.some(f => f.k === 'You live this'), 'the steps the subject lives are marked as theirs');
    await page.click('[data-act="again"]');
    const one = await page.evaluate(() => document.querySelector('.ap-frame .ap-h').textContent);
    await page.keyboard.press('ArrowRight'); await page.click('.ap-back');
    check(await page.evaluate(() => document.querySelector('.ap-frame .ap-h').textContent) === one, 'Back returns to the step before');
    await page.keyboard.press('Escape');
    const full = await play(1, false); await page.keyboard.press('Escape');
    const mine = await play(1, true); await page.keyboard.press('Escape');
    check(mine.seen.at(-1).end && mine.seen.length < full.seen.length && mine.seen.some(f => f.k === 'Your turn'), `"Only my moments" lets the others' steps go by (${mine.seen.length} steps instead of ${full.seen.length})`);
    check(!page.errors.length, `no error while playing (${page.errors.join(' | ') || 'none'})`);
    await page.close();
}

// 5. Workflows alone, nothing at all, and data that cannot be read
{
    const alone = await open(page_of('workflows.html', { lang: 'en', workflows: [workflow] }, 'en'));
    check(await alone.evaluate(() => !document.querySelector('.ao-journey') && document.querySelectorAll('.ao-card').length === 1 && !document.querySelector('.ao-show-files')), 'workflows without a journey are shown as cards, with no files button');
    await alone.close();
    const none = await open(page_of('none.html', {}, 'en'));
    check(await none.evaluate(() => !!document.querySelector('.ao-none')), 'a page with nothing to show says so');
    await none.close();
    fs.writeFileSync(path.join(dir, 'broken.html'), template.replace(/(id="awa-data">)[\s\S]*?(<\/script>)/, '$1{ not json $2').replace(HOSTED, 'v1/awa-open.js'));
    const broken = await open(pathToFileURL(path.join(dir, 'broken.html')).href);
    check(!broken.errors.length && await broken.evaluate(() => !!document.querySelector('.ao-none')), 'data that is not JSON shows nothing, without an error');
    await broken.close();
    const bad_files = await open(page_of('files.html', { lang: 'en', workflows: [workflow], files: ['ok.json', 'https://example.com/x', '../up.json', '/root.json', 'javascript:alert(1)'] }, 'en'));
    check(await bad_files.evaluate(() => [...document.querySelectorAll('.ao-files a')].map(a => a.getAttribute('href')).join() === 'ok.json'), 'files are names beside the page: addresses and paths are left out');
    await bad_files.close();
}

await browser.close();
fs.rmSync(dir, { recursive: true, force: true });
if (failures.length) { console.log(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nall checks passed');
