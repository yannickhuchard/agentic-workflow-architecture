// Connects tools/visualization/journey.html to the MCP Apps host: the story a
// tool built arrives in the tool result and is handed to the view's own show().
(function () {
    'use strict';
    var none = document.getElementById('none');
    var story = null, film = null, translations = null, waiting = true;
    // The words of this widget, in the view's language (awa-i18n.js)
    var W = function (key, params) { var I = window.AWA_I18N; return I ? I.t(window.AWA_lang ? window.AWA_lang() : 'en', key, params) : key; };
    function say(text) { none.textContent = text; none.hidden = !text; }
    function first_text(result) { var c = (result.content || []).find(function (x) { return x && typeof x.text === 'string'; }); return c ? c.text : W('w.tool_failed'); }
    say(W('w.wait.journeys'));

    // A company's brand, given inline with the tool call: its colours, fonts and logo (a data: URL); nothing is fetched
    function brand(awa) { try { if (awa && awa.brand && window.AWA_set_brand) window.AWA_set_brand(awa.brand, { data_only: true, network: false }); } catch (error) { console.warn('The brand could not be applied: ' + error.message); } }
    function update(result) {
        if (!result) return;
        waiting = false;
        if (result.isError) { say(first_text(result)); return; }
        var awa = (result._meta && result._meta.awa) || (result.structuredContent && result.structuredContent.awa);
        if (!awa || awa.view !== 'journeys') return;
        if (window.AWA_FILM_PLAYER) window.AWA_FILM_PLAYER.close();          // a film still on screen tells the result before this one
        brand(awa);
        if (!awa.story || !Array.isArray(awa.story.journeys) || !awa.story.journeys.length) { story = null; say(typeof awa.empty === 'string' ? awa.empty : W('w.no_journey')); return; }
        story = awa.story;
        // the story comes in English with what changes in each other language: the view says it in its own
        translations = awa.translations && typeof awa.translations === 'object' ? awa.translations : null;
        // The view reads its place (from its address, or kept in the page in a srcdoc frame) when it is shown a record.
        // A new result starts at the top, not where the last one was left.
        try { if (window.AWA_place_clear) window.AWA_place_clear(); } catch (ignored) { /* an address that cannot be changed carries no place */ }
        try { window.AWA_show(story, typeof awa.source === 'string' ? awa.source : 'simulated', false, true, { recommendations: awa.recommendations && typeof awa.recommendations === 'object' ? awa.recommendations : null, lang: story.lang || 'en', translations: translations }); }
        catch (error) { story = null; say(W('w.cannot_journeys', { error: error.message })); return; }
        // A film waits on its title card: nothing moves in a conversation before the reader asks for it
        film = awa.film && typeof awa.film === 'object' ? awa.film : null;
        if (film && window.AWA_FILM_PLAYER) { try { window.AWA_FILM_PLAYER.open(filmSaid()); } catch (error) { console.warn('The film could not be played: ' + error.message); } }
    }

    /** The film in the view's language: its scenes are the same, the words and how long they stay on screen are not */
    function filmSaid() {
        var lang = window.AWA_lang ? window.AWA_lang() : 'en', over = translations && translations[lang] && translations[lang].film;
        return over && film.lang !== lang && window.AWA_I18N ? window.AWA_I18N.apply(film, over) : film;
    }
    // Another language: this widget's own words, and a film waiting on its title card, say themselves again
    document.addEventListener('awa:lang', function () {
        expand.textContent = W('w.expand');
        if (waiting) say(W('w.wait.journeys'));
        if (film && window.AWA_FILM_PLAYER && window.AWA_FILM_PLAYER.state() && !window.AWA_FILM_PLAYER.state().playing && window.AWA_FILM_PLAYER.state().at === 0) { try { window.AWA_FILM_PLAYER.open(filmSaid()); } catch (error) { /* the film keeps its words */ } }
    });

    // The journey view is drawn on a 1440 by 900 stage and scaled to its frame
    var host = window.AWA_HOST.connect({
        name: 'awa-journeys', onResult: update, onError: function (error) { if (!story) say(error.message); },
        preferredHeight: function (width) { return Math.max(320, width * 900 / 1440 + (filming() ? (width < 1100 ? 160 : 0) : 0)); },
    });
    function filming() { return !!(window.AWA_FILM_PLAYER && window.AWA_FILM_PLAYER.state()); }
    if (window.AWA_FILM_PLAYER) { window.AWA_FILM_PLAYER.fullscreen = function () { return host.toggleFullscreen(); }; window.AWA_FILM_PLAYER.changed = function () { host.resize(); }; }

    var expand = document.createElement('button');
    expand.className = 'crumb'; expand.id = 'awa-expand'; expand.type = 'button'; expand.textContent = W('w.expand');
    expand.style.borderColor = 'rgba(255,255,255,.16)';
    expand.onclick = function () { host.toggleFullscreen().catch(function () { }); };
    document.getElementById('top').insertBefore(expand, document.getElementById('switch'));

    // The view carries its place (#level/journey/customer/run/position) in its address, or in the page when it is
    // written into a srcdoc frame (an awa:place event then tells each change): tell the model where the reader is
    var timer;
    function moved() {
        clearTimeout(timer);
        if (!story) return;
        timer = setTimeout(function () {
            var at = window.AWA_place ? window.AWA_place() : location.hash;
            var parts = String(at).slice(1).split('/'), journey = story.journeys[Number(parts[1])];
            if (!journey) return;
            var customer = parts[0] === 'story' || parts[0] === 'run' ? journey.instances[Number(parts[2])] : undefined;
            host.tell({ view: 'journeys', level: String(parts[0]).slice(0, 12), journey: String(journey.name).slice(0, 120), customer: customer ? String(customer.name).slice(0, 80) : undefined });
        }, 400);
    }
    window.addEventListener('hashchange', moved);
    window.addEventListener('awa:place', moved);
})();
