// Use it (board 18): the MCP server with per-assistant steps, the plugins, the skill, the SDKs, the command line,
// the views and branding. The steps follow docs/guides/connect-ai-assistants.md.
import { esc, ic, inline } from '../lib/html.mjs';
import { MCP } from '../lib/layout.mjs';
import { copyField, pageHead, codeCopy, logoTile, githubFile, githubTree } from '../lib/components.mjs';

export const ASSISTANTS = ['claude', 'claudecode', 'desktop', 'chatgpt', 'lechat', 'cursor', 'codex', 'gemini', 'vibe'];
const REPO = 'yannickhuchard/agentic-workflow-architecture';
const CLONE = 'git clone https://github.com/yannickhuchard/agentic-workflow-architecture ~/agentic-workflow-architecture';
const CODE = {
  claudecode: `/plugin marketplace add ${REPO}\n/plugin install awa@agentic-workflow-architecture`,
  claudecodeAlt: `claude mcp add --transport http awa ${MCP}`,
  cursor: `{\n  "mcpServers": {\n    "awa": { "url": "${MCP}" }\n  }\n}`,
  codex: `${CLONE}\ncodex plugin marketplace add ~/agentic-workflow-architecture`,
  gemini: `${CLONE}\ngemini extensions link ~/agentic-workflow-architecture/plugins/awa-code`,
  vibe: `${CLONE}\nmkdir -p ~/.vibe/plugins\nln -s ~/agentic-workflow-architecture/plugins/awa-code ~/.vibe/plugins/awa`,
};

export function assistantPanel(c, a, prefix = 'tab') {
  const t = c.t, A = `use.assistants.${a}`;
  const code = CODE[a] ? `<div class="stack">${CODE[a] ? codeCopy(c, CODE[a]) : ''}${a === 'claudecode' ? `<p class="hint">${esc(t('use.mcp.serverOnly'))}</p>${codeCopy(c, CODE.claudecodeAlt)}` : ''}</div>` : '';
  return `<ol class="steps">${t(`${A}.steps`).map((s) => `<li><span>${inline(s, c.link)}</span></li>`).join('')}</ol>${code}<p class="hint">${inline(t(`${A}.note`), c.link)}</p>`;
}

export function usePage(c) {
  const t = c.t, D = c.data, U = 'use';
  const nav = [['mcp', 'plug', t(`${U}.nav.mcp`)], ['plugins', 'layers', t(`${U}.nav.plugins`)], ['skill', 'spark', t(`${U}.nav.skill`)], ['sdks', 'term', t(`${U}.nav.sdks`)], ['cli', 'term', t(`${U}.nav.cli`)], ['views', 'eye', t(`${U}.nav.views`)]];
  const side = `<nav class="sidenav" aria-label="${esc(t('common.onThisPage'))}">${nav.map(([id, icon, label]) => `<a href="#${id}">${ic(icon, 16)}${esc(label)}</a>`).join('')}<div class="box">${inline(c.fill(t(`${U}.stuck`), { guide: githubFile('docs/guides/connect-ai-assistants.md') }))}</div></nav>`;

  const mcp = `<section class="block" id="mcp" aria-labelledby="mcp-h"><div class="card mcp"><div class="head-split"><div class="mcp-title">${logoTile()}<h2 id="mcp-h">${esc(t(`${U}.mcp.title`))}</h2><span class="chip ok">${esc(t(`${U}.mcp.hostedLong`))}</span></div><span class="hint">${inline(t(`${U}.mcp.health`))}</span></div>
${copyField(c)}<p class="copied-note" aria-hidden="true" data-copied-note></p>
<div class="tabs line" role="tablist" aria-label="${esc(t(`${U}.mcp.tabs`))}" data-remember="awa.assistant">${ASSISTANTS.map((a, k) => `<button type="button" role="tab" id="tab-${a}" aria-controls="panel-${a}" aria-selected="${k === 0}" tabindex="${k === 0 ? 0 : -1}" data-assistant="${a}">${esc(t(`${U}.assistants.${a}.name`))}</button>`).join('')}</div>
${ASSISTANTS.map((a, k) => `<div role="tabpanel" id="panel-${a}" aria-labelledby="tab-${a}" tabindex="0" class="stack"${k ? ' hidden' : ''}>${assistantPanel(c, a)}</div>`).join('')}
<h3 class="eyebrow">${esc(t(`${U}.mcp.toolsTitle`))}</h3>
<div class="table-wrap" tabindex="0" role="region" aria-label="${esc(t(`${U}.mcp.toolsTitle`))}"><table><thead><tr><th scope="col">${esc(t(`${U}.mcp.colTool`))}</th><th scope="col">${esc(t(`${U}.mcp.colDoes`))}</th><th scope="col">${esc(t(`${U}.mcp.colView`))}</th></tr></thead><tbody>${D.tools.map((x) => { const [does, view] = t(`${U}.tools.${x.name}`); return `<tr><td><code>${x.name}</code></td><td>${esc(does)}</td><td>${esc(view)}</td></tr>`; }).join('')}</tbody></table></div>
<p class="hint">${ic('shield', 14)} ${inline(c.fill(t(`${U}.mcp.sim`), { privacy: c.url('/privacy') }))}</p></div></section>`;

  const plugins = `<section class="block" id="plugins" aria-labelledby="plugins-h"><div class="head"><span class="eyebrow">${esc(t(`${U}.nav.plugins`))}</span><h2 id="plugins-h">${esc(t(`${U}.plugins.h2`))}</h2><p>${esc(t(`${U}.plugins.p`))}</p></div>
<div class="grid2">${[['claudecode', CODE.claudecode], ['cursor', CODE.cursor], ['codex', 'codex plugin marketplace add ~/agentic-workflow-architecture'], ['gemini', 'plugins/awa-code']].map(([a, code]) => `<div class="card pad stack"><div class="head-split"><h3>${esc(t(`${U}.plugins.${a}.name`))}</h3><span class="hint">${esc(t(`${U}.plugins.${a}.what`))}</span></div>${codeCopy(c, code)}<p class="hint">${inline(t(`${U}.plugins.${a}.note`))}</p></div>`).join('')}</div></section>`;

  const skill = `<section class="block" id="skill" aria-labelledby="skill-h"><div class="split even"><div class="head"><span class="eyebrow">${esc(t(`${U}.nav.skill`))}</span><h2 id="skill-h">${esc(t(`${U}.skill.h2`))}</h2><p>${esc(t(`${U}.skill.p`))}</p></div>
<div class="stack">${codeCopy(c, 'npx skills add yannickhuchard/agentic-workflow-architecture --skill agentic-workflow-architecture')}<p class="hint">${inline(t(`${U}.skill.note`))}</p><a class="btn g" href="https://skills.sh/yannickhuchard/agentic-workflow-architecture" rel="noopener"><span>${esc(t(`${U}.skill.listing`))}</span>${ic('ext', 16)}</a></div></div></section>`;

  const sdkTabs = [
    ['ts', 'TypeScript', `npm install agentic-workflow-architecture\n\nimport { WorkflowEngine, parse_document } from 'agentic-workflow-architecture';\n\nconst engine = new WorkflowEngine(parse_document(document), { simulate: true, simulated_outputs });\nawait engine.start({ claim_id: 'C-1' });\nconst status = await engine.run();   // completed, failed, waiting_event or waiting_human\nconst journal = await engine.getEvents();`],
    ['py', 'Python', `pip install agentic-workflow-architecture\n\nfrom awa.runtime.workflow_engine import WorkflowEngine\nfrom awa.runtime.kpi import compute_measures`],
    ['java', t(`${U}.sdks.java`), `cd sdk/java && mvn test\n# a data model: reads, builds and writes AWA workflow and journey documents`],
    ['http', t(`${U}.sdks.http`), `AWA_DATA_DIR=.awa awa serve --port 3000 --no-auth\ncurl http://localhost:3000/api/v1/measures?format=openmetrics\ncurl http://localhost:3000/api/v1/journeys/portfolio`],
  ];
  const sdks = `<section class="block" id="sdks" aria-labelledby="sdks-h"><div class="head"><span class="eyebrow">${esc(t(`${U}.nav.sdks`))}</span><h2 id="sdks-h">${esc(t(`${U}.sdks.h2`))}</h2><p>${esc(t(`${U}.sdks.p`))}</p></div>
<div class="callout">${ic('spark', 18)}<div class="stack"><span>${inline(t(`${U}.sdks.v2`))}</span>${codeCopy(c, `${CLONE}\ncd ~/agentic-workflow-architecture/sdk/typescript && npm ci && npm run build && npm link\npip install -e ~/agentic-workflow-architecture/sdk/python`)}</div></div>
<div class="tabs line" role="tablist" aria-label="${esc(t(`${U}.sdks.tabs`))}">${sdkTabs.map(([id, name], k) => `<button type="button" role="tab" id="tab-sdk-${id}" aria-controls="panel-sdk-${id}" aria-selected="${k === 0}" tabindex="${k === 0 ? 0 : -1}">${esc(name)}</button>`).join('')}</div>
${sdkTabs.map(([id, , code], k) => `<div role="tabpanel" id="panel-sdk-${id}" aria-labelledby="tab-sdk-${id}" tabindex="0"${k ? ' hidden' : ''}>${codeCopy(c, code)}</div>`).join('')}
<p class="hint">${inline(c.fill(t(`${U}.sdks.more`), { ts: githubTree('sdk/typescript'), py: githubFile('sdk/python/README.md'), java: githubTree('sdk/java') }))}</p></section>`;

  const cli = `<section class="block" id="cli" aria-labelledby="cli-h"><div class="head"><span class="eyebrow">${esc(t(`${U}.nav.cli`))}</span><h2 id="cli-h">${esc(t(`${U}.cli.h2`))}</h2><p>${esc(t(`${U}.cli.p`))}</p></div>
${codeCopy(c, 'npx awa run examples/claims-settlement/claims-settlement.awa.json --simulate \\\n  --outputs examples/claims-settlement/simulation.json --journal run.journal.jsonl\nnpx awa replay workflow.awa.json run.jsonl --candidate changed.awa.json --ai recorded\nnpx awa measures --file journeys.json --html measures.html\nnpx awa dossier --file journeys.json --format html,pdf,docx --out dossier\nnpx awa evidence .awa --format json\nnpx awa export bpmn claims-settlement.awa.json')}
<p class="hint">${inline(c.fill(t(`${U}.cli.more`), { guide: githubFile('sdk/typescript/docs/cli-guide.md') }))}</p></section>`;

  const views = t(`${U}.views.list`);
  const viewLinks = ['/views/journey.html', '/views/replay.html', '/views/dashboard.html', `${c.url('/examples/electricity-onboarding')}#film`, `${c.url('/examples/life-insurance-savings')}#dossier`];
  const viewsBlock = `<section class="block" id="views" aria-labelledby="views-h"><div class="head"><span class="eyebrow">${esc(t(`${U}.nav.views`))}</span><h2 id="views-h">${esc(t(`${U}.views.h2`))}</h2><p>${esc(t(`${U}.views.p`))}</p></div>
<div class="links-cards">${views.map(([title, p], k) => { const ext = viewLinks[k].startsWith('/views'); const href = ext ? `${viewLinks[k]}?lang=${c.lang}` : viewLinks[k]; return `<a class="lcard" href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}><span class="t"><span>${esc(title)}</span>${ic(ext ? 'ext' : 'arrow', 15)}</span><p>${esc(p)}</p>${ext ? `<span class="sr">(${esc(t('common.newTab'))})</span>` : ''}</a>`; }).join('')}</div>
<div class="split even block"><div class="head"><h3 class="h3">${esc(t(`${U}.views.brandH`))}</h3><p>${inline(c.fill(t(`${U}.views.brandP`), { design: githubFile('tools/visualization/brands/valoria-life.DESIGN.md') }))}</p></div>
<div class="stack">${codeCopy(c, 'journey.html?data=<record>&brand=<your DESIGN.md or brand.json>')}<a class="btn s" href="${c.url('/examples/life-insurance-savings')}#live"><span>${esc(t(`${U}.views.brandExample`))}</span>${ic('arrow', 16)}</a></div></div></section>`;

  return {
    kind: 'use', section: 'use', title: t('nav.use'), description: t(`${U}.lead`), solidHeader: true,
    body: `${pageHead(c, { crumbs: [[t('nav.use'), '']], h1: t(`${U}.h1`), lead: t(`${U}.lead`), chips: `<span class="chip">${esc(c.fill(t(`${U}.chipTools`), { n: c.num(D.tools.length) }))}</span><span class="chip">${esc(c.fill(t(`${U}.chipAssistants`), { n: c.num(ASSISTANTS.length) }))}</span><span class="chip">TypeScript · Python · Java</span>` })}
<div class="wrap withside">${side}<div>${mcp}${plugins}${skill}${sdks}${cli}${viewsBlock}</div></div>`,
  };
}
