# Releasing

A release is published by pushing a version tag. `.github/workflows/release.yml` then tests both SDKs, builds both packages, installs each in an empty environment and runs it, and only then publishes to npm and to PyPI and creates the GitHub release.

## Once

No token is stored in the repository. npm and PyPI each hold a *trusted publisher*: a record that names this repository and `release.yml`, and lets that workflow publish.

| Registry | Where | Values |
|---|---|---|
| npm | npmjs.com, the package `agentic-workflow-architecture`, Settings, Trusted publishing, GitHub Actions | Organization or user `yannickhuchard`; repository `agentic-workflow-architecture`; workflow filename `release.yml`; environment name empty; allowed actions: also allow `npm publish` |
| PyPI | pypi.org, account sidebar, Publishing, a new pending publisher for GitHub | Project name `agentic-workflow-architecture`; owner `yannickhuchard`; repository `agentic-workflow-architecture`; workflow `release.yml`; environment empty |

A new npm trusted publisher expires if nothing is published with it within two days, so fill in the form shortly before a release. A pending PyPI publisher does not reserve the project name: the first publication does.

The Python distribution is named `agentic-workflow-architecture` and imported as `awa`. The PyPI name `awa` belongs to an unrelated project.

## Each release

1. Set the same version in `sdk/typescript/package.json` and `sdk/python/pyproject.toml`, add a row to `release_notes.md`, and merge to `main`.
2. Rehearse on `main`: Actions, Release, Run workflow. It tests, builds and installs both packages and publishes nothing.
3. Tag that commit and push the tag:

```bash
git tag -a v2.0.0 -m "AWA specification 1.1, SDK 2.0.0"
```

```bash
git push origin v2.0.0
```

The tag must be `v` followed by the version of both packages; the workflow stops before publishing anything if it is not.

A published version cannot be replaced, on npm or on PyPI. If the workflow fails after one registry has accepted the package, fix the cause and publish the other by hand from the same tag rather than re-tagging.

## By hand

```bash
cd sdk/typescript && npm ci && npx prisma generate && npm run build && npm publish --access public
```

```bash
cd sdk/python && python -m build && twine upload dist/*
```
