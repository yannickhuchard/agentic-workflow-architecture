// AWA illustrate: the plan of the pictures that illustrate a journey (AEP 0005)
//
// A journey's stages and its moments of truth can be illustrated with pictures that an image model draws: a portrait
// of a fictional persona, one picture per stage, one per moment of truth. This module writes the plan only: for each
// picture its identifier, its caption in the language asked for and its prompt in English. Nothing here calls a model.
// The assistant the user works with draws the pictures with its own image model (ChatGPT's, for example), and
// tools/video/illustrate.mjs collect gathers them into a folder with illustrations.json, which the film and the
// dossier read. A generated picture is an illustration, not a record: the film and the dossier mark it as generated
// by AI, and the evidence report never shows it.
//
//   const { plan } = require('./awa-illustrate.js');            // or window.AWA_ILLUSTRATE in a page
//   const p = plan(journeyDefinition, { lang: 'fr', persona: 'a retired couple in a village house' });
//
// The prompts take the stage's or the touchpoint's scene when the document has one (19.2, 19.8), and otherwise its
// description, its channel and the things exchanged. Touchpoints marked moment_of_truth are illustrated; when none
// is marked, up to three outbound contacts with the subject that carry a decision or a document are suggested, and
// flagged inferred so that a person can confirm them.
(function (root) {
'use strict';

const i18n = () => root.AWA_I18N || (typeof require === 'function' ? require('./awa-i18n.js') : null);
const clean = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const sentence = s => { const t = clean(s); const u = t.charAt(0).toUpperCase() + t.slice(1); return u && !/[.!?…]$/.test(u) ? `${u}.` : u; };
const slug = s => String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'item';

/** The look every picture shares, so that the series reads as one story */
const STYLE = 'Documentary photograph, natural light, realistic everyday setting in Europe, landscape 3:2, no visible text, no captions, no logos, no brand names, no watermarks, no recognisable real person.';

/** What a channel looks like from the persona's side */
const CHANNEL = {
    email: 'reading an e-mail on a phone or a laptop',
    web: 'using a website on a laptop or a phone',
    portal: 'using a customer portal on a laptop',
    app: 'using a mobile app on a phone',
    mobile: 'using a mobile app on a phone',
    sms: 'reading a text message on a phone',
    phone: 'on a phone call',
    call: 'on a phone call',
    post: 'opening a letter at home',
    letter: 'opening a letter at home',
    mail: 'opening a letter at home',
    branch: 'at a counter, with an employee',
    'in-person': 'meeting an employee in person',
    in_person: 'meeting an employee in person',
    visit: 'during a visit at home by an employee',
    chat: 'chatting with an assistant on a phone',
};
/** The contacts that most often decide how a party judges an organisation, by the words of their name and their things */
const DECISIVE = /\b(contract|offer|quote|decline|declin|refus|reject|approv|accept|decision|decid|welcome|paid|pay|settle|grant|policy|certificate|activat|confirm)/i;

/** The artefacts a touchpoint exchanges, by name */
function things(def, tp) {
    const by = new Map((def.artefacts || []).map(a => [a.id, a]));
    return (tp.exchanges || []).map(x => by.get(x.artefact)).filter(Boolean).map(a => clean(a.name || a.id));
}

/** The touchpoints to illustrate: those marked moment_of_truth, or up to three suggested ones */
function truths(def) {
    const tps = def.touchpoints || [];
    const marked = tps.filter(t => t.moment_of_truth === true);
    if (marked.length) return marked.map(t => ({ tp: t, inferred: false }));
    const candidates = tps.filter(t => t.party === 'subject' && t.direction === 'outbound' && (t.exchanges || []).length);
    const scored = candidates.map((t, i) => ({ t, i, s: (DECISIVE.test(t.name) ? 2 : 0) + (things(def, t).some(n => DECISIVE.test(n)) ? 1 : 0) }));
    return scored.filter(x => x.s > 0).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, 3).sort((a, b) => a.i - b.i).map(x => ({ tp: x.t, inferred: true }));
}

/**
 * The plan of the pictures of a journey.
 * options: { lang = 'en', persona?: a description of the fictional person, max = 12 pictures, style?: replaces STYLE, ext = 'jpg' }
 */
function plan(def, options = {}) {
    if (!def || !Array.isArray(def.stages)) throw new Error('plan() needs a journey definition with its stages');
    const lang = options.lang || 'en', T = i18n().translator(lang), style = clean(options.style) || STYLE, ext = options.ext || 'jpg';
    const noun = clean(def.subject && def.subject.name) || 'customer';
    const persona = clean(options.persona) || `a fictional ${noun}, an ordinary adult, the same person in every picture`;
    const about = `"${clean(def.name)}"${def.description ? ` (${clean(def.description).replace(/[.!?…]+$/, '')})` : ''}`;
    const max = Math.max(2, Math.min(24, Number(options.max) || 12));
    const items = [], used = new Set();
    const add = (kind, ref, extra) => {
        // ids differing only in case, punctuation or past 48 characters (step_a, step-a) still name their own file
        const base = kind === 'persona' ? 'persona' : `${kind}-${slug(ref)}`;
        let id = base;
        for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
        used.add(id);
        items.push({ id, kind, ...(ref ? { ref } : {}), ...extra, file: `${id}.${ext}` });
    };
    add('persona', null, {
        caption: `${T('ill.persona')} · ${noun}`,
        prompt: `Portrait of ${persona}, at home, looking calm and natural, head and shoulders. Context: the journey ${about}. ${style}`,
    });
    const stages = def.stages, chosen = truths(def);
    const room = max - 1, nStages = Math.min(stages.length, Math.max(room - chosen.length, Math.ceil(room / 2)));
    for (const st of stages.slice(0, nStages)) {
        const scene = clean(st.scene);
        const what = scene || `${sentence(st.description || st.name)}${st.owner ? ` The organisation's ${clean(st.owner)} is involved where it fits.` : ''}`;
        add('stage', st.id, {
            caption: `${clean(st.name)}${st.description ? ` · ${clean(st.description)}` : ''}`,
            ...(scene ? { from_scene: true } : {}),
            prompt: `The stage "${clean(st.name)}" of the journey ${about}. Scene: ${sentence(what)} The persona is ${persona}. ${style}`,
        });
    }
    for (const { tp, inferred } of chosen.slice(0, max - items.length)) {
        const scene = clean(tp.scene), list = things(def, tp);
        const how = CHANNEL[String(tp.channel || '').toLowerCase()] || (tp.channel ? `through ${clean(tp.channel)}` : '');
        const partner = tp.party === 'subject' ? 'the persona' : `the ${clean(tp.party)}`;
        const what = scene || `${partner} ${tp.direction === 'outbound' ? 'receives' : 'sends'} ${list.length ? `the ${list.join(' and the ').toLowerCase()}` : 'a message'}${how ? `, ${how}` : ''}: "${clean(tp.name)}". Show the emotion of this decisive moment, without exaggeration.`;
        add('touchpoint', tp.id, {
            name: clean(tp.name),
            moment_of_truth: true,
            ...(inferred ? { inferred: true } : {}),
            ...(scene ? { from_scene: true } : {}),
            caption: `${T('ill.truth')} · ${clean(tp.name)}`,
            prompt: `A moment of truth in the journey ${about}. Scene: ${sentence(what)} The persona is ${persona}. ${style}`,
        });
    }
    return {
        awa_illustrations_plan: 1,
        journey: def.id || def.name,
        journey_name: def.name,
        lang,
        label: T('ill.label'),
        persona,
        style,
        items,
        ...(stages.length > nStages ? { left_out: { stages: stages.slice(nStages).map(s => s.id) } } : {}),
        steps: [
            'Draw each picture with an image model, from its prompt, one picture per item, the same persona in each.',
            'Save each picture under the name in "file" (any of .png, .jpg, .webp), in one folder.',
            'Run: node tools/video/illustrate.mjs collect <folder> --plan <plan.json>. It writes illustrations.json with each file\'s SHA-256.',
            'Show them: film.mjs --illustrations <folder>, or a dossier with --illustrations <folder>. Each picture is marked as generated by AI.',
        ],
    };
}

const api = { plan, truths, STYLE };
root.AWA_ILLUSTRATE = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
