(function (root) {
'use strict';
const messages = {
};
const catalogue = { lang: 'fr', messages };
(root.AWA_I18N_CATALOGUES = root.AWA_I18N_CATALOGUES || {}).fr = catalogue;
if (typeof module !== 'undefined' && module.exports) module.exports = catalogue;
})(typeof window !== 'undefined' ? window : globalThis);
