// Everything the site states as a figure, computed at build time from the repository: the measures of the
// examples with the views' own code (tools/visualization/awa-kpis.js), their recommendations, their films, the
// structure of the specification, the proposals, the roadmap. Nothing here is typed by hand.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { TRANSLATED_LANGS, readTranslation } from './translations.mjs';

const require = createRequire(import.meta.url);

export function loadData(REPO) {
  REPO = path.resolve(REPO);
  const VIS = path.join(REPO, 'tools/visualization');
  const read = (p) => fs.readFileSync(path.join(REPO, p), 'utf8');
  // The size a file has in the repository, with LF line ends: a checkout with CRLF (Windows) gives the same pages
  const size = (abs) => (/\.(html|json|md|txt|csv|js|svg)$/i.test(abs) ? Buffer.byteLength(fs.readFileSync(abs, 'utf8').replace(/\r\n/g, '\n')) : fs.statSync(abs).size);
  const json = (p) => JSON.parse(read(p));
  const exists = (p) => fs.existsSync(path.join(REPO, p));

  const ctx = {};
  vm.runInNewContext(fs.readFileSync(path.join(VIS, 'awa-kpis.js'), 'utf8') + '\n;this.M = AWA_MEASURES;', ctx);
  const M = ctx.M;
  const { build_story } = require(path.join(VIS, 'journey-story-builder.js'));
  const FILM = require(path.join(VIS, 'awa-film.js'));
  const RECS = require(path.join(VIS, 'awa-recommendations.js'));

  // A rate with its count: [k, n]; a value with its n
  const count = (m) => (m && m.value !== null && m.value !== undefined ? [Math.round(m.value * m.n), m.n] : null);
  const val = (m) => (m && m.value !== null && m.value !== undefined ? { value: m.value, n: m.n } : null);

  const EXAMPLES = [
    { id: 'electricity-onboarding', slug: 'electricity-onboarding', dir: 'examples/electricity-onboarding', subject: 'household', image: 'electricity' },
    { id: 'life-insurance-savings', slug: 'life-insurance-savings', dir: 'examples/life-insurance-savings', subject: 'member', image: 'life' },
    { id: 'claims', slug: 'claims', dir: 'examples/claims-journey', subject: 'customer', image: 'claims', also: 'examples/claims-settlement' },
    { id: 'retail-omnichannel', slug: 'retail-omnichannel', dir: 'examples/retail-omnichannel', subject: 'customer', image: 'retail' },
    { id: 'autonomous-ride', slug: 'autonomous-ride', dir: 'examples/autonomous-ride', subject: 'rider', image: 'ride' },
  ];

  const examples = {};
  for (const E of EXAMPLES) {
    const recordPath = `${E.dir}/journeys.json`;
    const record = json(recordPath);
    const optionsPath = exists(`${E.dir}/views/story-options.json`) ? `${E.dir}/views/story-options.json` : null;
    const options = optionsPath ? json(optionsPath) : {};
    const report = M.compute_measures(record, { as_of: record.exported_at || undefined });
    const T = report.totals;
    const story = build_story(record, options);

    // the recommendations, with the replay summaries the options point at
    const recOptions = JSON.parse(JSON.stringify(options));
    if (recOptions.recommendations && typeof recOptions.recommendations.replays === 'string') {
      recOptions.recommendations.replays = json(path.join(path.dirname(optionsPath), recOptions.recommendations.replays));
    }
    const recs = RECS.compute(record, recOptions);

    // the film, as the journey view tells it (the record and its recommendations)
    const film = FILM.storyboard(story, { record, recommendations: recs });

    // customers: one per subject; journeys: one per instance
    const subjects = new Set();
    for (const J of record.journeys) for (const I of J.instances) subjects.add(I.instance.subject_key);
    const instances = record.journeys.reduce((n, J) => n + J.instances.length, 0);

    // instances that reached every goal of their journey
    let allGoals = 0, goalsOf = 0;
    const glance = story.journeys.map((J) => ({
      name: J.name,
      stages: J.stages.map((s) => s.name),
      goals: J.goals,
      rows: J.instances.map((I) => {
        const reached = I.goals.filter((g) => g.reached).length;
        if (reached === I.goals.length) allGoals++;
        goalsOf++;
        const last = I.stages.length ? I.stages[I.stages.length - 1].stage : 0;
        return { name: I.name, kind: I.ending.kind, label: I.ending.label, reached, goals: I.goals.length, last, lastName: J.stages[last] ? J.stages[last].name : '', progress: (last + 1) / J.stages.length };
      }),
    }));

    // runs and definitions
    let runs = 0;
    for (const J of record.journeys) for (const I of J.instances) runs += I.runs.length;
    const stagesOf = record.journeys.map((J) => (J.definition.stages || []).length);

    examples[E.id] = {
      ...E,
      recordPath, optionsPath,
      record_bytes: size(path.join(REPO, recordPath)),
      journeys: record.journeys.map((J) => J.definition.name),
      workflows: record.workflows.length,
      stages: stagesOf.reduce((a, b) => a + b, 0),
      stagesPerJourney: stagesOf,
      subjects: subjects.size,
      instances,
      runs: T['workflow.runs'].value,
      currency: report.currency || 'EUR',
      goal: count(T['journey.goal_attainment']),
      allGoals: [allGoals, goalsOf],
      completion: count(T['journey.completion_rate']),
      left: count(T['journey.abandonment_rate']),
      stalled: count(T['journey.stall_rate']),
      auto: count(T['workflow.automation_rate']),
      contract: count(T['workflow.contract_pass_rate']),
      tools: T['workflow.tool_calls'].value,
      toolFail: count(T['workflow.tool_failure_rate']),
      toolFailRate: T['workflow.tool_failure_rate'].value,
      cost: val(T['journey.cost_per_journey']),
      inputTokens: T['workflow.input_tokens'].value,
      humanWait: val(T['workflow.human_wait_median_ms']),
      mood: val(T['journey.mood_end']),
      moodMeasured: count(T['journey.mood_measured_share']),
      duration: val(T['journey.duration_median_ms']),
      decisions: T['workflow.decisions'].value,
      compensations: T['workflow.compensations'].value,
      breaches: T['workflow.sla_breaches'].value,
      filmMs: film.duration_ms,
      filmCustomer: film.customer,
      glance,
      ends: glance.flatMap((J) => J.rows).reduce((o, r) => { o[r.kind] = (o[r.kind] || 0) + 1; return o; }, { completed: 0, abandoned: 0, stalled: 0, active: 0 }),
      period: [Math.min(...story.journeys.map((j) => j.t0)), Math.max(...story.journeys.map((j) => j.t1))],
      recs: {
        total: recs.recommendations.length,
        rules: recs.rules.length,
        own: recs.recommendations.filter((r) => r.origin !== 'rule').length,
        top: recs.recommendations.slice().sort((a, b) => b.priority - a.priority || b.impact - a.impact).slice(0, 3).map((r) => ({
          id: r.id, title: r.title, finding: r.finding, action: r.action, kind: r.kind, effort: r.effort, impact: r.impact,
          method: r.effect && r.effect.method, customers: r.customers.length, stage: r.stage_name, journey: r.journey,
        })),
      },
      story,
    };
  }

  // ---------------------------------------------------------------- the electricity example's moments
  const elec = examples['electricity-onboarding'];
  const eRecord = json(elec.recordPath);
  const eDeploy = json('examples/electricity-onboarding/deployment.json');
  const people = Object.fromEntries(eDeploy.authorization.principals.filter((p) => p.kind === 'person').map((p) => [p.id, p.name]));
  // guardrails that blocked instructions hidden in what a tool returned, by journey
  const injected = new Set();
  let moment = null;
  eRecord.journeys.forEach((J, j) => J.instances.forEach((I, i) => I.runs.forEach((R, r) => R.events.forEach((e) => {
    if (e.type === 'guardrail.triggered' && e.data && e.data.check === 'prompt_injection' && e.data.action === 'block') {
      injected.add(I.instance.subject_key);
      if (!moment) moment = { j, i, r, seq: e.seq, tool: e.data.tool, activity: e.node_name, run_id: e.run_id };
    }
  }))));
  {
    const run = elec.story.journeys[moment.j].instances[moment.i].runs[moment.r];
    const pos = run.steps.findIndex((s) => s.seq === moment.seq);
    moment.pos = pos;
    moment.when = run.steps[pos].when;
    moment.customer = elec.story.journeys[moment.j].instances[moment.i].name;
    // the person who decided the step in the agent's place
    const done = run.steps.find((s, k) => k > pos && s.raw && s.raw.type === 'activity.completed' && s.raw.node_name === moment.activity && s.raw.data && s.raw.data.principal);
    const who = done ? done.raw.data.principal.id : null;
    moment.person = who ? people[who] : null;
    moment.hash = `#run/${moment.j}/${moment.i}/${moment.r}/${pos}`;
  }
  elec.injected = injected.size;
  elec.moment = moment;

  // The hero's run view: Tomás Reyes' Electricity Customer Onboarding, at Verify documents
  {
    const J = elec.story.journeys[0];
    const i = J.instances.findIndex((x) => x.name === elec.filmCustomer || x.name === moment.customer);
    const I = J.instances[i];
    const r = I.runs.findIndex((x) => /Electricity Customer Onboarding/.test(x.name));
    const pos = Math.max(0, I.runs[r].steps.findIndex((s) => s.raw && s.raw.type === 'activity.started' && s.raw.node_name === 'Verify documents'));
    elec.heroRun = { journey: J.name, customer: I.name, run: I.runs[r].name, stage: J.stages[I.runs[r].stage] ? J.stages[I.runs[r].stage].name : '', hash: `#run/0/${i}/${r}/${pos}` };
    // the eight households for How it works' last beat
    elec.households = J.instances.map((x) => ({ name: x.name, kind: x.ending.kind, last: x.stages.length ? x.stages[x.stages.length - 1].stage : 0, stalledDays: null }));
    elec.stageNames = J.stages.map((s) => s.name);
  }

  // The contract of "Verify documents", as the workflow document states it
  {
    const wf = json('examples/electricity-onboarding/electricity-onboarding.awa.json');
    const a = wf.activities.find((x) => x.name === 'Verify documents');
    const c = a.outcome_contract;
    const g = (a.guardrails || []).find((x) => (x.check || {}).kind === 'prompt_injection');
    elec.verify = {
      activity: a.name, actor: a.actor_type, post: c.postconditions, budgets: c.budgets, on_violation: c.on_violation,
      guardrail: g ? { check: g.check.kind, stages: g.stages, action: g.action, tools: g.tools } : null,
    };
    // the JSON shown on the home page: the parts of the activity that make the contract
    const excerpt = {
      actor_type: a.actor_type,
      outcome_contract: {
        postconditions: c.postconditions.filter((p, k) => k === 0 || /confidence/.test(p.expression)),
        budgets: { max_attempts: c.budgets.max_attempts, max_duration: c.budgets.max_duration, max_tool_calls: c.budgets.max_tool_calls },
        on_violation: c.on_violation,
      },
      guardrails: g ? [{ check: { kind: g.check.kind }, stages: g.stages, action: g.action }] : [],
    };
    elec.contractJson = excerpt;
  }

  // ---------------------------------------------------------------- the claims example on the home page's 3D scene
  // The scene shows the Motor Claim Settlement workflow; its run view is A. Okafor's settlement, at Assess damage
  {
    const cl = examples.claims;
    const J = cl.story.journeys.findIndex((x) => x.name === 'Motor Claim');
    const JJ = cl.story.journeys[J];
    const i = Math.max(0, JJ.instances.findIndex((x) => x.name === 'A. Okafor'));
    const I = JJ.instances[i];
    const r = Math.max(0, I.runs.findIndex((x) => /Settlement/.test(x.name)));
    const pos = Math.max(0, I.runs[r].steps.findIndex((s) => s.raw && s.raw.type === 'activity.started' && s.raw.node_name === 'Assess damage'));
    cl.heroRun = { journey: JJ.name, customer: I.name, run: I.runs[r].name, stage: (JJ.stages.find((st) => st.id === I.runs[r].stage) || {}).name || '', hash: `#run/${J}/${i}/${r}/${pos}` };
    const wf = json('examples/claims-settlement/claims-settlement.awa.json');
    const a = wf.activities.find((x) => x.name === 'Assess damage');
    const c = a.outcome_contract;
    const req = (c.output_schema && c.output_schema.required) || [];
    cl.verify = { activity: a.name, actor: a.actor_type, required: req, post: c.postconditions, budgets: c.budgets, on_violation: c.on_violation };
    cl.contractJson = {
      actor_type: a.actor_type,
      outcome_contract: {
        output_schema: { required: req },
        postconditions: c.postconditions,
        budgets: { max_attempts: c.budgets.max_attempts, max_duration: c.budgets.max_duration, max_tool_calls: c.budgets.max_tool_calls },
        on_violation: c.on_violation,
      },
    };
    cl.blocks = wf.activities.map((x) => x.name);
    // the scene's seven stages: buying the policy, the claim, the renewal (the home page's content names them, in this order)
    cl.sceneStages = ['Quoted', 'Contracted', 'Covered', 'Reported', 'Assessed and settled', 'Followed up', 'Renewed'];
    cl.heroRun.stageIndex = Math.max(0, cl.sceneStages.indexOf(cl.heroRun.stage));
  }

  // ---------------------------------------------------------------- evidence reports and dossiers
  const evidence = {};
  for (const [id, dir] of [['electricity-onboarding', 'examples/electricity-onboarding/evidence'], ['life-insurance-savings', 'examples/life-insurance-savings/evidence'], ['claims', 'examples/claims-settlement/evidence'], ['retail-omnichannel', 'examples/retail-omnichannel/evidence'], ['autonomous-ride', 'examples/autonomous-ride/evidence']]) {
    const files = ['evidence-report.html', 'evidence-report.json', 'evidence-report.md'].filter((f) => exists(`${dir}/${f}`));
    evidence[id] = { dir, files: files.map((f) => ({ name: f, bytes: size(path.join(REPO, dir, f)), format: f.split('.').pop() })) };
  }
  {
    const rep = json('examples/electricity-onboarding/evidence/evidence-report.json');
    const idx = rep.parts.findIndex((x) => x.id === 'oversight');
    const part = rep.parts[idx];
    evidence.excerpt = {
      number: idx + 1, title: part.title, serves: part.serves, summary: part.summary,
      statements: part.statements.filter((s) => ['human_decision', 'separation_of_duties', 'four_eyes'].includes(s.kind) || /refused/.test(s.text)).slice(0, 4)
        .map((s) => ({ text: s.text, cites: (s.citations || []).map((c) => `run ${c.run_id.slice(0, 8)} #${c.seq.length > 1 ? `${c.seq[0]}–${c.seq[c.seq.length - 1]}` : c.seq[0]}`) })),
    };
  }
  const dossiers = {};
  for (const E of EXAMPLES) {
    const dir = `${E.id === 'claims' ? 'examples/claims-journey' : E.dir}/dossier`;
    if (!exists(dir)) { dossiers[E.id] = []; continue; }
    const files = fs.readdirSync(path.join(REPO, dir)).sort();
    const editions = {};
    for (const f of files) {
      const m = /^(.+)\.(professional|client)\.(pdf|html|docx)$/.exec(f);
      if (!m) continue;
      const key = `${m[2]}:${m[1]}`;
      editions[key] = editions[key] || { edition: m[2], name: m[1], files: {} };
      editions[key].files[m[3]] = { file: f, bytes: size(path.join(REPO, dir, f)) };
    }
    dossiers[E.id] = Object.values(editions).sort((a, b) => (a.edition === 'professional' ? -1 : 1) - (b.edition === 'professional' ? -1 : 1)).map((e) => ({ ...e, dir }));
  }
  // pages of the professional PDF: counted from its page objects
  for (const list of Object.values(dossiers)) for (const e of list) {
    if (e.files.pdf) {
      const buf = fs.readFileSync(path.join(REPO, e.dir, e.files.pdf.file)).toString('latin1');
      e.pages = (buf.match(/\/Type\s*\/Page[^s]/g) || []).length;
    }
  }

  // ---------------------------------------------------------------- the specification
  const specText = read('docs/specification.md');
  const version = (/\*\*Version ([\d.]+)(?: \((\w+)\))?\*\*/.exec(specText) || []);
  const sections = [...specText.matchAll(/^## (\d+)\. (.+)$/gm)].map((m) => ({ n: +m[1], title: m[2] }));
  const appendices = [...specText.matchAll(/^## Appendix ([A-Z])\. (.+)$/gm)].map((m) => ({ n: m[1], title: m[2] }));
  const levelRows = [...specText.split('### 2.1 Conformance levels')[1].split('### 2.2')[0].matchAll(/^\| `(\w+)` \| (.+?) \| (.+?) \|$/gm)].map((m) => ({ level: m[1], text: m[2], sections: m[3] }));
  const implText = specText.split('### 2.2 Current implementations')[1].split('### 2.3')[0];
  const impl = [...implText.matchAll(/^\| (\w[^|]*?) \| (.+) \|$/gm)].filter((m) => !/^SDK$|^---/.test(m[1])).map((m) => {
    const claimed = levelRows.filter((l) => m[2].includes('`' + l.level + '`')).map((l) => l.level);
    return { name: m[1].trim(), claimed, all: claimed.length === levelRows.length };
  });
  const projections = ['openapi', 'graphql', 'avro', 'ddl', 'xsd'].filter((d) => exists(`spec/${d}`));
  const schemas = fs.readdirSync(path.join(REPO, 'spec/json-schema')).filter((f) => f.endsWith('.json')).sort().map((f) => {
    const s = json(`spec/json-schema/${f}`);
    return { file: f, title: s.title || f.replace('.schema.json', ''), description: s.description || '', bytes: size(path.join(REPO, 'spec/json-schema', f)) };
  });
  // the anchors of the numbered headings, as GitHub and the rendered page make them
  const anchors = {};
  for (const m of specText.matchAll(/^#{2,4} (\d+(?:\.\d+)*)\.? (.+)$/gm)) {
    anchors[m[1]] = `${m[1]}${/^\d+$/.test(m[1]) ? '.' : ''} ${m[2]}`.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
  }
  for (const a of appendices) anchors[a.n] = `appendix ${a.n.toLowerCase()} ${a.title}`.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
  const spec = { version: version[1], state: version[2] || 'released', sections, appendices, levels: levelRows, impl, projections, schemas, anchors };
  // the conformance levels in the languages the specification is translated into (docs/translations)
  const specIn = {};
  for (const lang of TRANSLATED_LANGS) {
    const tr = readTranslation(REPO, lang, 'docs/specification.md');
    if (!tr) continue;
    const table = (tr.text.split(/^### 2\.1 .*$/m)[1] || '').split(/^### 2\.2 /m)[0];
    const levels = [...table.matchAll(/^\| `(\w+)` \| (.+?) \| (.+?) \|$/gm)].map((m) => ({ level: m[1], text: m[2], sections: m[3] }));
    if (levels.length === levelRows.length) specIn[lang] = { levels };
  }

  // ---------------------------------------------------------------- proposals and roadmap
  const aepIndex = read('docs/proposals/README.md').split('## Index')[1] || '';
  const proposals = [...aepIndex.matchAll(/^\| (\d{4}) \| \[(.+?)\]\((.+?)\) \| `(\w+)` \| (.+?) \|$/gm)].map((m) => ({ n: m[1], title: m[2].replace(/`/g, ''), file: m[3], status: m[4], sections: m[5] }));
  const roadmapText = read('ROADMAP.md');
  const roadmapDate = (/\*\*Status on (\d{4}-\d{2}-\d{2})\.\*\*/.exec(roadmapText) || [])[1];
  const roadmapSteps = [...roadmapText.matchAll(/^## (\d)\. (.+)$/gm)].map((m) => ({ n: +m[1], title: m[2] }));

  // ---------------------------------------------------------------- the MCP server's tools, from the guide
  const guide = read('docs/guides/connect-ai-assistants.md');
  const tools = [...guide.split('## What you get')[1].split('Everything is a simulation')[0].matchAll(/^\| `(\w+)` \| (.+?) \| (.+?) \|$/gm)].map((m) => ({ name: m[1], view: m[3] }));

  // the proposals' titles in the languages their index is translated into
  const proposalTitlesIn = {};
  for (const lang of TRANSLATED_LANGS) {
    const tr = readTranslation(REPO, lang, 'docs/proposals/README.md');
    if (!tr) continue;
    const index = tr.text.split(/^## \S.*$/m).find((part) => /^\| \d{4} \| \[/m.test(part)) || '';
    proposalTitlesIn[lang] = Object.fromEntries([...index.matchAll(/^\| (\d{4}) \| \[(.+?)\]\(/gm)].map((m) => [m[1], m[2].replace(/`/g, '')]));
  }
  return { examples, evidence, dossiers, spec, specIn, proposals, proposalTitlesIn, roadmap: { date: roadmapDate, steps: roadmapSteps }, tools };
}
