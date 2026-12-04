(function (root) {
'use strict';
const messages = {
};
const catalogue = { lang: 'de', messages };
(root.AWA_I18N_CATALOGUES = root.AWA_I18N_CATALOGUES || {}).de = catalogue;
if (typeof module !== 'undefined' && module.exports) module.exports = catalogue;
})(typeof window !== 'undefined' ? window : globalThis);
