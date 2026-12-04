// The views in French, German and Luxembourgish (tools/visualization/awa-i18n.js and its catalogues): the story, the
// recommendations, the film and the glossary say the same things in each language, from the same records: the same
// beats and steps at the same journal records, the same recommendations with the same numbers. Only the words change.
import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const root = path.resolve(__dirname, '../../..'), VIEWS = path.join(root, 'tools/visualization');
(globalThis as any).AWA_I18N_QUIET = true; // eslint-disable-line @typescript-eslint/no-explicit-any
const I18N = require(path.join(VIEWS, 'awa-i18n.js'));
const B = require(path.join(VIEWS, 'journey-story-builder.js')), R = require(path.join(VIEWS, 'awa-recommendations.js'));
const F = require(path.join(VIEWS, 'awa-film.js')), G = require(path.join(VIEWS, 'awa-glossary.js'));
const ctx: Record<string, unknown> = {};
vm.runInNewContext(fs.readFileSync(path.join(VIEWS, 'awa-kpis.js'), 'utf8') + '\n;this.M = AWA_MEASURES;', ctx);
(globalThis as any).AWA_MEASURES = ctx.M; // eslint-disable-line @typescript-eslint/no-explicit-any

/* eslint-disable @typescript-eslint/no-explicit-any */
const json = (file: string) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const LANGS = ['fr', 'de', 'lb'];

describe('views in other languages: the story of the claims sample', () => {
    const record = json('examples/claims-journey/journeys.json');
    const en = B.build_story(record, {});
    /** What a story is made of, without its words: when, where and what each beat and step is, and the record behind it */
    const shape = (s: any) => s.journeys.map((j: any) => j.instances.map((c: any) => ({
        beats: c.beats.map((b: any) => [b.t, b.lane, b.kind, b.stage, b.mood]),
        runs: c.runs.map((r: any) => r.steps.map((st: any) => [st.seq, st.t, st.kind, st.n])),
    })));
    for (const lang of LANGS) {
        it(`${I18N.NAMES[lang]}: the same beats and steps, at the same journal records, in other words`, () => {
            const story = B.build_story(record, { lang });
            expect(story.lang).toBe(lang);
            expect(shape(story)).toEqual(shape(en));
            const caps = (s: any) => s.journeys.flatMap((j: any) => j.instances.flatMap((c: any) => c.runs.flatMap((r: any) => r.steps.map((st: any) => st.cap))));
            const mine = caps(story), english = caps(en);
            expect(mine.filter((c: string, i: number) => c !== english[i]).length / mine.length).toBeGreaterThan(0.9);
            // every step keeps the journal record it tells
            for (const j of story.journeys) for (const c of j.instances) for (const r of c.runs) for (const st of r.steps) expect(st.raw.seq).toBe(st.seq);
        });
    }
    it('English, asked for by name, is the story as it always was', () => {
        expect(JSON.stringify(B.build_story(record, { lang: 'en' }))).toBe(JSON.stringify(en));
    });
});

describe('views in other languages: the recommendations of the electricity example', () => {
    const record = json('examples/electricity-onboarding/journeys.json'), options = json('examples/electricity-onboarding/views/story-options.json');
    options.recommendations.replays = json('examples/electricity-onboarding/recommendations/replays.json');
    const en = R.compute(record, options).journeys[0].recommendations;
    for (const lang of LANGS) {
        it(`${I18N.NAMES[lang]}: the same recommendations, the same numbers and customers, each said in ${I18N.NAMES[lang]}`, () => {
            const recs = R.compute(record, { ...options, lang }).journeys[0].recommendations;
            expect(recs.map((r: any) => [r.id, r.kind, r.stage, r.impact, r.effort, r.customers])).toEqual(en.map((r: any) => [r.id, r.kind, r.stage, r.impact, r.effort, r.customers]));
            for (const [i, r] of recs.entries()) {
                expect(r.title, r.id).not.toBe(en[i].title);
                expect(r.action, r.id).not.toBe(en[i].action);
            }
        });
    }
    it('takes the options\' own wording in the language asked for', () => {
        const de = R.compute(record, { ...options, lang: 'de' }).journeys[0].recommendations;
        expect(de.find((r: any) => r.id === 'payment-plan').title).toBe('Vor einer Ablehnung eine Ratenzahlung anbieten');
        expect(de.find((r: any) => r.id === 'silence-switch').action).toMatch(/^Einen Kontaktpunkt „Stand des Wechsels“/);
    });
});

describe('views in other languages: the film and the glossary', () => {
    const story = B.build_story(json('examples/claims-journey/journeys.json'), {});
    const en = F.storyboard(story, {});
    for (const lang of LANGS) {
        it(`${I18N.NAMES[lang]}: the film goes to the same places, in ${I18N.NAMES[lang]}`, () => {
            const film = F.storyboard(B.build_story(json('examples/claims-journey/journeys.json'), { lang }), {});
            expect(film.lang).toBe(lang);
            // a scene lasts as long as its words take to read; where it goes is the same
            expect(film.scenes.map((s: any) => s.place)).toEqual(en.scenes.map((s: any) => s.place));
            // the film's own chapters in the language; the stages between them are the record's names
            expect([film.chapters[0].name, film.chapters[film.chapters.length - 1].name]).toEqual([I18N.t(lang, 'film.chapter.opening'), I18N.t(lang, 'film.chapter.close')]);
        });
        it(`${I18N.NAMES[lang]}: every term of the glossary in ${I18N.NAMES[lang]}, found by its English name too, its specification reference unchanged`, () => {
            const g = G.in(lang);
            expect(g.lang).toBe(lang);
            expect(g.terms.length).toBe(G.terms.length);
            for (const [i, t] of g.terms.entries()) {
                expect(t.definition, t.id).not.toBe(G.terms[i].definition);
                expect(t.aliases, t.id).toContain(G.terms[i].term);
                expect(t.see, t.id).toBe(G.terms[i].see);
            }
        });
    }
});

describe('views in other languages: numbers, dates and plurals', () => {
    it('writes numbers, shares and money as each language does', () => {
        expect(['en', 'fr', 'de', 'lb'].map(l => I18N.percent(l, 12))).toEqual(['12%', '12 %', '12 %', '12 %']);
        expect(['en', 'fr', 'de', 'lb'].map(l => I18N.plain(l, 2.5))).toEqual(['2.5', '2,5', '2,5', '2,5']);
        expect(I18N.money('de', 1234.5, 'EUR', 2)).toBe('1.234,50 €');
        expect(I18N.t('lb', 'dossier.words.hours', { n: 2, w: 'zwee' })).toBe('zwou Stonne');
        expect(I18N.t('fr', 'dossier.voice.again', { sentence: 'Le 27 mars, j\'ai reçu un relevé', dates: '27 juin et 27 septembre', n: 2 })).toBe('Le 27 mars, j\'ai reçu un relevé, puis de nouveau les 27 juin et 27 septembre.');
        expect(I18N.date('lb', '2026-03-02T09:00:00Z', 'long_day')).toBe('2. Mäerz');
    });
    it('falls back to English for a key a language does not have, and reports it', () => {
        expect(I18N.t('fr', 'no.such.key.for.the.test')).toBe('');
        expect(I18N.missing()['no.such.key.for.the.test']).toContain('fr');
    });
});
