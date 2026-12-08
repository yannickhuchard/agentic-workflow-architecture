# The AWA website

The public site of Agentic Workflow Architecture, at <https://agentic-workflow-architecture.web.app>, in English, French, German and Luxembourgish. Firebase Hosting serves `website/public`; `/mcp` and `/health` are rewrites to the MCP server on Cloud Run (`../firebase.json`).

`website/public` is built and committed, so a deployment needs no build. `npm run check` fails when the committed site is not what the build makes, and CI runs it.

## Structure

| Path | What |
|---|---|
| `build.mjs` | The generator: reads the content files and the repository, renders every page in every language, copies the views and the records, writes `public/` and the Hosting headers in `../firebase.json` |
| `src/content/<lang>.json` | The copy, one file per language, with the same keys. English is the source |
| `src/pages/*.mjs` | One template per kind of page (home, how it works, examples, use it, specification, compliance, community, why, privacy, blog, page not found) |
| `src/lib/` | The page frame (`layout.mjs`), shared pieces (`components.mjs`), the figures computed from the records (`data.mjs`), Markdown rendering (`markdown.mjs`), numbers in each language (`format.mjs`) |
| `src/assets/site.css` | The styles: dark and light themes, the components of design boards 14 to 21 |
| `src/js/site.js`, `src/js/stage.js` | The script of every page (menus, copy, tabs, languages, theme, the film, Pause motion) and the choreography of the home page and How it works |
| `src/js/scene/` | The 3D scene: `core.js` (three.js 0.170.0), run by `worker.js` on an OffscreenCanvas, or by `main-thread.js` where a browser cannot hand a canvas to a worker |
| `src/posters/` | The SVG posters of the scene, with the anchors of their labels: what readers see before the 3D loads, without WebGL, with Save-Data or with reduced motion. They come from the design tool of the round 8 boards, with the same camera and numbers as the scene |
| `src/img/` | The images, made from the real views by `scripts/capture-images.mjs` (AVIF, with JPEG fallbacks), and the first frame of each home film (`teaser-<lang>.jpg`) |
| `src/media/` | The home page's film in each language (`teaser-<lang>.mp4`), and `teaser.json`: how it was made and its music's credit, which the page shows under the film |

The home page tells a story before the 3D scene: what AWA promises with the film beside it, the three problems it solves (each picture plays once when it comes into view), a conversation with an assistant that calls AWA's tools (it plays once, then Replay), and the install. Every animation there ends within five seconds or has its own Pause, follows Pause motion and is still with reduced motion; the film plays muted only while in view, and waits for Play with reduced motion.

The films are A. Okafor’s motor claim from the claims example (a fictional person), filmed by `tools/video/film.mjs` with the pictures drawn in ChatGPT (`--illustrations`) and a track found on Openverse (`--music`), then made smaller for the web (1280 px, CRF 30). Remake them when the views or the record change in a way that shows.
| `src/fonts/` | Inter and Space Grotesk, Latin and Latin Extended (SIL Open Font License 1.1, `src/fonts/LICENSE.md`) |
| `test/` | The checks (`site.check.mjs`, `links.mjs`), the performance measurements (`perf.mjs`), a server that behaves as Hosting does (`serve.mjs`), and screenshots for review (`review.mjs`) |

What the build copies from the repository:

- the views of `tools/visualization` (except the 2D/3D diagram and the live page, which load scripts from other hosts) into `public/views/`, served at `/views/journey`, `/views/dashboard`, `/views/replay`;
- each example's record (`journeys.json`), options and recommendation replays into `public/data/`, at the same paths as in the repository, so that the options' relative paths (a brand, the replays) still resolve;
- the committed dossiers and evidence reports into `public/downloads/<example>/`;
- `docs/specification.md` and the JSON Schemas into `public/spec/`.

The specification, the compliance guide, the interchange note, the governance, the roadmap and the proposals are rendered from their Markdown, with GitHub's heading anchors, so that links into them keep working; their links point to the page of the site that renders the target, or to the file on GitHub. In French, German and Luxembourgish, the page renders the document's translation from `docs/translations/<lang>/` (see "Translated documents" below), with a note that the English text is the reference.

## Figures

No figure is typed. `src/lib/data.mjs` computes them at build time:

- the measures of each example with `tools/visualization/awa-kpis.js` over `examples/*/journeys.json`, always with their count ("6 of 8", "94 of 98");
- the recommendations with `awa-recommendations.js`, and each film's length with `awa-film.js`, as the journey view makes them;
- the guardrail moment, the person who decided, and the contract of "Verify documents" from the electricity example's record, deployment and workflow;
- on the home page, the 3D scene, its run view, the proof bar and the contract of "Assess damage" from the motor claims example (`examples/claims-settlement`); How it works keeps the electricity example;
- the sections, appendices, conformance levels and implementations from `docs/specification.md`; the proposals from `docs/proposals/README.md`; the roadmap's date from `ROADMAP.md`; the tools from the guide to assistants; sizes and page counts from the files themselves.

Numbers, money, sizes and dates are formatted with `Intl` in the page's language (`src/lib/format.mjs`).

## Build and check

```bash
cd website
npm ci
npm run build          # writes public/ and the Hosting headers in ../firebase.json
npm run check          # builds into a temporary folder and compares it with public/ and firebase.json
```

The checks in a browser (Playwright's Chromium: `npx playwright install chromium`):

```bash
npm run test:browser   # every page in every language at 1440 and 390, then the states and interactions
npm run perf           # LCP, CLS and total blocking time on a throttled phone; the 3D scene's cost
npm run review -- ../review --langs en,fr --widths 1440,390   # screenshots and contact sheets
```

`test:browser` serves `public/` as Hosting does (clean URLs, the headers of `firebase.json`, the page not found, compression). With the Firebase emulator running (`npx firebase-tools@15.35.0 emulators:start --only hosting --project demo-awa` from the repository root), `npm run test:browser -- --base http://127.0.0.1:5000` runs the same checks against it.

It checks, for every page: no console error and no content security policy violation, no horizontal scroll, no text overflowing its box and no controls on top of each other, and no WCAG 2.2 A or AA violation by axe-core. Then: every internal link and anchor (read from the files), the 3D scene in its worker and on the main thread within its budget, the posters with reduced motion and without WebGL, copying the MCP address, the language menu by keyboard, the mobile menu, the beats of How it works by keyboard, the views and the film opened from the example pages with their records, the flight into the run view, Pause motion, the light theme, and the headers.

## Add a page

1. Write its template in `src/pages/` (or reuse `docPage` in `spec.mjs` for a Markdown file of the repository) and register it in `src/pages/index.mjs` with its path.
2. Add its strings to `src/content/en.json`, then to `fr.json`, `de.json` and `lb.json`. The build stops when a key is missing in one language or present in only one.
3. Link to it with `c.url('/path')`, which adds the language prefix; links inside the copy (`[text](/path)`) get it too.
4. `npm run build`, `npm run test:browser`, and commit `public/` with the sources.

## Add a language

1. Add it to `LANGS` in `src/lib/layout.mjs` (code, name in the language itself, prefix, locale), with the width below which its header collapses to the menu in `COLLAPSE` (measured: the longest labels decide).
2. Copy `src/content/en.json` to `src/content/<code>.json` and translate every value. Keep the placeholders in braces and the inline markup.
3. Add it to the language lists of `test/pages.mjs` and of `site.js` (the suggestion of a language).
4. Build and run the checks: German, the longest, sets the widths the layout has to hold.

The German and Luxembourgish copy is a complete draft that waits for a native speaker's review (Luxembourgish especially); each file says so in its `_status`.

## Translated documents

The pages that render the repository's Markdown documents (the specification, the EU AI Act guide, the interchange note, governance, the roadmap, the proposals, the blog) show their translation where `docs/translations/<lang>/` has one ([`docs/translations/README.md`](../docs/translations/README.md)); otherwise the English, with a note. A translation keeps the English structure, and its headings take the English anchors, so `#9-execution-journal` is the same place in every language. The build refuses a translation whose structure differs (`node website/scripts/check-translation.mjs` says how), and a translated page says when the English has changed since it was made.

## Images

`node scripts/capture-images.mjs` remakes `src/img/` from the real views loaded with the records: the example cards, the film posters, the blueprints, the recommendations, the dossier spreads and the social card. It needs a build of the site and `ffmpeg` with AV1. Run it when the views or the records change in a way that shows, then build again.

## Motion and the 3D scene

Board 21 sets every animation: its trigger, duration, easing, and the state that replaces it with reduced motion. The scene loads only after the largest contentful paint and the load event, when the browser is idle, with WebGL 2, without Save-Data or `prefers-reduced-data`, without reduced motion, and with at least 4 GB of memory when the browser says. Everyone else keeps the posters. Pause motion stops the tokens, the drift and the arc, and is remembered.

The scene renders in a worker on an OffscreenCanvas, so its parsing, construction and shader compilation never block the page; where a browser cannot do that, it builds on the main thread across frames and compiles its shaders with `compileAsync`. `?mainthread` forces the fallback and `?nogl` the posters, for testing.

## Security headers

The build writes the Hosting headers into `../firebase.json`:

- **The site's pages**: `default-src 'self'`; scripts from the site and the one inline script (the theme, applied before the first paint) by its hash; the inline stylesheet by its hash and no inline style attribute; fonts, images, the worker and frames from the site only.
- **The views** (`/views/**`): the inline scripts of the views by their hashes, recomputed at each build; `style-src 'unsafe-inline'` because the views write `style` attributes as they draw, and `fonts.googleapis.com` and `fonts.gstatic.com` because a record's brand may name a Google font.
- **The downloads** (`/downloads/**`): the dossiers' inline script by its hash, their inline styles and Google Fonts, nothing else.
- Everywhere: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, a `Permissions-Policy` that turns off what the site does not use, `Cross-Origin-Opener-Policy: same-origin`; hashed assets cached for a year as immutable, pages for five minutes.

## Deploy

```bash
npx firebase-tools@15.35.0 deploy --only hosting --project agentic-workflow-architecture
```

from the repository root, signed in as an owner of the project. The workflow `.github/workflows/deploy-mcp.yml` does the same on every push to `main` that touches `website/`. Nothing is built at deployment: what is committed is what is served.

Before it uploads anything, Firebase runs the `predeploy` hook of `firebase.json`, [`predeploy.mjs`](predeploy.mjs), which needs no dependency: it stops the deployment when a text file of `website/public` has a carriage return, or when an inline script of a page (or the inline stylesheet of the site's pages) has no hash in the Hosting headers. `.gitattributes` keeps `website/` and `firebase.json` in LF on every checkout, `core.autocrlf` on Windows included, and the build turns the CRLF of a source it inlines into LF. If the hook stops a deployment, restore the site as committed:

```bash
git -c core.autocrlf=false checkout -- website/public firebase.json
```
