// Connects tools/visualization/map.html to the MCP Apps host: the map arrives in the tool result.
(function () {
    'use strict';
    var none = document.getElementById('none'), shown = false;
    function say(text) { none.textContent = text; none.hidden = !text; }
    say('Waiting for the map from the conversation…');
    var host = window.AWA_HOST.connect({
        name: 'awa-map',
        onResult: function (result) {
            if (!result) return;
            if (result.isError) { var c = (result.content || []).find(function (x) { return x && typeof x.text === 'string'; }); if (!shown) say(c ? c.text : 'The tool failed.'); return; }
            var awa = (result._meta && result._meta.awa) || (result.structuredContent && result.structuredContent.awa);
            if (!awa || awa.view !== 'map' || !awa.map) return;
            // A company's brand, given inline with the tool call; nothing is fetched
            try { if (awa.brand) window.AWA_set_brand(awa.brand, { data_only: true, network: false }); } catch (error) { console.warn('The brand could not be applied: ' + error.message); }
            try { window.AWA_map_show(awa.map, awa.words); shown = true; } catch (error) { say('This map could not be shown: ' + error.message); return; }
            var expand = document.createElement('button');
            expand.type = 'button'; expand.textContent = (awa.words && awa.words.expand) || 'Expand'; expand.onclick = function () { host.toggleFullscreen().catch(function () { }); };
            document.querySelector('.am-bar').appendChild(expand);
            host.resize();
        },
        onError: function (error) { if (!shown) say(error.message); },
        preferredHeight: function () {
            var page = document.querySelector('.am-page');
            return page ? page.getBoundingClientRect().height + document.getElementById('brandmark').offsetHeight : 320;
        },
    });
})();
