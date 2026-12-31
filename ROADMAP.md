# Roadmap

This roadmap describes the steps that take AWA from a specification with two implementations to an international standard for agentic workflows. Each step names what it delivers and how the project knows it is complete.

**Status on 2026-12-31.** Step 1 is complete: the TypeScript SDK is on npm and the Python SDK is on PyPI at version 2.0.0, and specification 1.1 is released. Step 2 has its governance files and its proposal process on `main`, and the project is led by its owner. Step 3 has the extended evidence report, the compliance guide and the worked example. Steps 4 to 6 come next. Step 7 is an option, not a plan.

## 1. Publish version 2.0.0

The SDKs version 2.0.0 implement specification 1.1 in full.

| Deliverable | Complete when |
|---|---|
| The npm package `agentic-workflow-architecture` 2.0.0 | The package installs with `npm install agentic-workflow-architecture` |
| The PyPI distribution `agentic-workflow-architecture` 2.0.0 | The distribution installs with `pip install agentic-workflow-architecture` |
| The GitHub release `v2.0.0` | The release carries both packages and the release notes |
| Specification 1.1 marked as released | The header of `docs/specification.md` reads "Version 1.1" |

[`RELEASING.md`](RELEASING.md) describes the release steps.

## 2. Open governance

The project runs under written rules that anyone can follow.

| Deliverable | Complete when |
|---|---|
| [`GOVERNANCE.md`](GOVERNANCE.md), [`CONTRIBUTING.md`](CONTRIBUTING.md), [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md), [`SECURITY.md`](SECURITY.md) | The files are on `main` |
| The AWA Enhancement Proposal process | Every normative change after 1.1 starts as a proposal in [`docs/proposals`](docs/proposals) |
| One accountable steward | [`GOVERNANCE.md`](GOVERNANCE.md) says that the project owner leads the project and approves its changes, and [`MAINTAINERS.md`](MAINTAINERS.md) names the owner |

## 3. Evidence for regulated deployments

Organisations that deploy AI systems under the EU AI Act, the NIST AI RMF or ISO/IEC 42001 use AWA's record as evidence for their own compliance work.

| Deliverable | Complete when |
|---|---|
| An evidence report that covers guardrails, authorization decisions and child runs | The `evidence` level includes cases for each |
| A compliance guide | [`docs/compliance/eu-ai-act.md`](docs/compliance/eu-ai-act.md) maps each obligation to the records and the report parts that serve it, with a worked example |
| A reference deployment for a regulated process | An example workflow runs with a policy, guardrails and an evidence report, and its outputs are published in the repository |

## 4. A third implementation

An implementation written outside this repository passes the conformance suite. This proves that the specification and its cases are enough to build AWA.

| Deliverable | Complete when |
|---|---|
| An implementer's guide | `spec/conformance/README.md` takes a new implementer from an empty project to the `core` level |
| A third implementation | An independent implementation publishes a reproducible claim at the `core`, `decision` and `verified` levels or above |

## 5. Ecosystem

Tools and frameworks read, write and run AWA documents.

| Deliverable | Complete when |
|---|---|
| Schema discovery in editors | The AWA schemas are listed in the SchemaStore catalogue, so that editors validate `*.awa.json` files as users type |
| Stable schema identifiers | The domain in the `$id` of every schema serves the schemas |
| Bridges to agent frameworks | At least one agent framework runs AWA activities, or exports its graphs as AWA documents |
| A website | A public site presents the specification, the guides, the playground and the list of implementations |

## 6. Certification

Implementers and vendors show conformance with a recognised mark.

| Deliverable | Complete when |
|---|---|
| A conformance report format | An implementation publishes its claim as a machine-readable report that anyone can reproduce |
| A certification programme | The project owner issues the mark "AWA conformant" under the rules of [`GOVERNANCE.md`](GOVERNANCE.md#conformance-claims) |

## 7. A foundation, only if adoption requires it

The project stays led by its owner. It would move to a foundation that hosts open standards only if a major adopter made that a condition of adoption, and on terms that keep the direction of the specification with its owner.

| Deliverable | Complete when |
|---|---|
| A decision | On an adopter's request, the project owner decides whether the project moves, and to which foundation |
