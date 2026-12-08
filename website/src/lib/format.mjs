// Numbers, money, sizes, durations and dates in the page's language, by Intl: never a number typed into a string.
import { fill } from './html.mjs';

export function formatters(L, t) {
  const loc = L.locale;
  const nf = new Intl.NumberFormat(loc);
  const num = (n) => nf.format(n);
  /** "6 of 8": the count always with what it is of */
  const of = (pair) => fill(t('common.of'), { a: num(pair[0]), b: num(pair[1]) });
  const money = (v, currency = 'EUR', digits) => {
    const d = digits ?? (v < 1 ? 3 : 2);
    return new Intl.NumberFormat(loc, { style: 'currency', currency, currencyDisplay: 'code', minimumFractionDigits: d, maximumFractionDigits: d }).format(v).replace(/ /g, ' ');
  };
  const pct = (v, digits = 0) => new Intl.NumberFormat(loc, { style: 'percent', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v).replace(/ /g, ' ');
  const dec = (v, digits = 1) => new Intl.NumberFormat(loc, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
  const signed = (v, digits = 2) => new Intl.NumberFormat(loc, { minimumFractionDigits: digits, maximumFractionDigits: digits, signDisplay: 'exceptZero' }).format(v);
  const bytes = (b) => (b >= 1e6 ? fill(t('common.mb'), { n: dec(b / 1e6, 1) }) : fill(t('common.kb'), { n: num(Math.max(1, Math.round(b / 1e3))) }));
  const duration = (ms) => {
    const h = ms / 3600e3;
    if (ms < 60e3) return fill(t('common.seconds'), { n: num(Math.round(ms / 1e3)) });
    if (h < 1) return fill(t('common.minutes'), { n: num(Math.round(ms / 60e3)) });
    if (h < 48) return fill(t('common.hours'), { n: num(Math.round(h)) });
    const d = h / 24;
    return fill(t('common.days'), { n: d < 20 ? dec(d, 1) : num(Math.round(d)) });
  };
  const iso = (s) => { const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(s || ''); return m ? ((+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0)) * 1000 : 0; };
  const date = (x, opts = { day: 'numeric', month: 'long', year: 'numeric' }) => new Intl.DateTimeFormat(loc, { ...opts, timeZone: 'UTC' }).format(new Date(x));
  const filmLength = (ms) => { const s = Math.round(ms / 10000) * 10; return fill(t('common.filmLength'), { m: Math.floor(s / 60), s: String(s % 60).padStart(2, '0') }); };
  return { num, of, money, pct, dec, signed, bytes, duration, iso, date, filmLength };
}
