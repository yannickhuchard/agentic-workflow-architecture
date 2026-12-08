// Compliance (board 19a): the EU AI Act, with the NIST AI RMF and ISO/IEC 42001 as docs/compliance/eu-ai-act.md maps them.
import fs from 'node:fs';
import path from 'node:path';
import { esc, ic, inline } from '../lib/html.mjs';
import { crumbs, codeCopy } from '../lib/components.mjs';
import { docPage } from './spec.mjs';

export function compliancePage(c) {
  const t = c.t, D = c.data, P = 'compliance';
  const X = D.evidence.excerpt;
  const en = c.lang !== 'en' ? ' lang="en"' : '';
  // the frameworks each report part serves, from the guide's own table
  const guide = fs.readFileSync(path.join(c.REPO, 'docs/compliance/eu-ai-act.md'), 'utf8');
  const map = [...guide.split('## The same evidence for NIST AI RMF and ISO/IEC 42001')[1].matchAll(/^\| `(\w+)` \| (.*?) \| (.*?) \|$/gm)].map((m) => [m[1], m[2], m[3]]);
  const serves = X.serves.map((s) => s.replace('eu-ai-act:', 'EU AI Act Art. ').replace('nist-ai-rmf:', 'NIST AI RMF ').replace('iso-iec-42001:', 'ISO/IEC 42001 ')).join(', ');
  const summary = Object.entries(X.summary).filter(([, v]) => v > 0).map(([k, v]) => `<span class="chip">${esc(`${v} ${k.replace(/_/g, ' ')}`)}</span>`).join('');

  const excerpt = `<div class="excerpt" lang="en"><span class="path">examples/electricity-onboarding/evidence/evidence-report.html · part ${X.number}</span><h2>${X.number}. ${esc(X.title)}</h2><span class="serves">${esc(serves)}</span><div class="chips">${summary}</div>
${X.statements.map((s) => `<div class="st"><span>${esc(s.text)}</span><code>${esc(s.cites.join(' '))}</code></div>`).join('')}</div>`;
  const head = `<div class="page-head"><div class="wrap split">
<div class="stack lg">${crumbs(c, [[t('nav.compliance'), '']])}<h1>${esc(t(`${P}.h1`))}</h1><p class="lead">${esc(t(`${P}.lead`))}</p>
<div class="callout">${ic('shield', 18)}<span>${inline(t(`${P}.caution`))}</span></div>
<div class="row"><a class="btn p" href="${c.url('/compliance/guide')}">${esc(t(`${P}.guide`))}</a><a class="btn s" href="/downloads/electricity-onboarding/evidence-report.html" target="_blank" rel="noopener"><span>${esc(t(`${P}.report`))}<span class="sr"> (${esc(t('common.newTab'))})</span></span>${ic('ext', 16)}</a></div></div>
<figure aria-label="${esc(t(`${P}.excerptLabel`))}">${excerpt}</figure></div></div>`;

  const steps = `<div class="wrap"><div class="grid3 three">${t(`${P}.steps`).map(([title, p, refs], k) => `<div class="card pad stack"><span class="n ${['c-w', 'c-j', 'c-t'][k]}" aria-hidden="true">${k + 1}</span><h2 class="h3">${esc(title)}</h2><p>${esc(p)}</p><span class="refs">${esc(refs)}</span></div>`).join('')}</div></div>`;

  const rows = t(`${P}.rows`);
  const table = `<section class="s" id="provisions" aria-labelledby="prov-h"><div class="wrap"><div class="head"><span class="eyebrow">${esc(t(`${P}.provEyebrow`))}</span><h2 id="prov-h">${esc(t(`${P}.provH`))}</h2><p>${inline(c.fill(t(`${P}.provP`), { s: `${c.url('/spec/read')}#${D.spec.anchors['32.4'] || D.spec.anchors['32']}` }))}</p></div>
<div class="card"><div class="table-wrap" tabindex="0" role="region" aria-label="${esc(t(`${P}.tableLabel`))}"><table class="prov"><thead><tr><th scope="col">${esc(t(`${P}.cols.provision`))}</th><th scope="col">${esc(t(`${P}.cols.asks`))}</th><th scope="col">${esc(t(`${P}.cols.records`))}</th><th scope="col">${esc(t(`${P}.cols.part`))}</th></tr></thead>
<tbody>${rows.map((r) => `<tr><td>${esc(r[0])}</td><td><b>${esc(r[1])}</b></td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</tbody></table></div></div>
<p class="note">${ic('doc', 14)}<span>${esc(t(`${P}.others`))}</span></p></div></section>`;

  const frameworks = `<section class="s" id="frameworks" aria-labelledby="fw-h"><div class="wrap split"><div class="head"><span class="eyebrow">${esc(t(`${P}.fwEyebrow`))}</span><h2 id="fw-h">${esc(t(`${P}.fwH`))}</h2><p>${esc(t(`${P}.fwP`))}</p></div>
<div class="card"><div class="table-wrap" tabindex="0" role="region" aria-label="${esc(t(`${P}.fwH`))}"><table><thead><tr><th scope="col">${esc(t(`${P}.cols.part`))}</th><th scope="col">NIST AI RMF 1.0</th><th scope="col">ISO/IEC 42001:2023</th></tr></thead><tbody>${map.map(([part, nist, iso]) => `<tr><td><code>${part}</code></td><td>${esc(nist)}</td><td>${esc(iso || '—')}</td></tr>`).join('')}</tbody></table></div></div></div></section>`;

  const declare = `<section class="s" id="declare" aria-labelledby="declare-h"><div class="wrap split"><div class="stack lg"><span class="eyebrow">${esc(t(`${P}.declareEyebrow`))}</span><h2 id="declare-h" class="h2s">${esc(t(`${P}.declareH`))}</h2><ol class="numlist">${t(`${P}.declare`).map((x) => `<li><span>${esc(x)}</span></li>`).join('')}</ol></div>
<div class="stack">${codeCopy(c, '"separation_of_duties": [{ "id": "opener-does-not-approve",\n  "activities": ["Adjuster review"], "includes_starter": true }],\n"four_eyes": [{ "id": "two-adjusters-approve",\n  "activities": ["Adjuster review"], "approvals": 2 }]\n\n# then\nawa evidence .awa --format json')}</div></div></section>`;

  const examples = [['electricity-onboarding', t('examples.electricity-onboarding.name')], ['life-insurance-savings', t('examples.life-insurance-savings.name')], ['claims', t(`${P}.claimsSettlement`)], ['retail-omnichannel', t('examples.retail-omnichannel.name')], ['autonomous-ride', t('examples.autonomous-ride.name')]];
  const reports = `<section class="s" id="reports" aria-labelledby="reports-h"><div class="wrap"><div class="head"><span class="eyebrow">${esc(t(`${P}.reportsEyebrow`))}</span><h2 id="reports-h">${esc(t(`${P}.reportsH`))}</h2><p>${esc(t(`${P}.reportsP`))}</p></div>
<div class="grid3">${examples.map(([id, name]) => `<div class="card pad stack"><h3>${esc(name)}</h3><div class="row">${D.evidence[id].files.map((f) => `<a class="btn sm ${f.format === 'html' ? 'p' : 's'}" href="/downloads/${id}/${f.name}"${f.format === 'html' ? ' target="_blank" rel="noopener"' : ' download'}>${ic(f.format === 'html' ? 'ext' : 'down', 15)}<span>${f.format.toUpperCase()} ${esc(c.bytes(f.bytes))}<span class="sr">, ${esc(name)}</span></span></a>`).join('')}</div></div>`).join('')}</div>
<div class="split even block"><div class="head"><h2 class="h3">${esc(t(`${P}.checklistH`))}</h2></div><ol class="numlist">${t(`${P}.checklist`).map((x) => `<li><span>${esc(x)}</span></li>`).join('')}</ol></div></div></section>`;

  return { kind: 'compliance', section: 'compliance', title: t('nav.compliance'), description: t(`${P}.lead`), solidHeader: true, body: head + steps + table + frameworks + declare + reports };
}

export function guidePage(c) {
  const t = c.t;
  return docPage(c, { file: 'docs/compliance/eu-ai-act.md', section: 'compliance', crumbs: [[t('nav.compliance'), c.url('/compliance')]] });
}
