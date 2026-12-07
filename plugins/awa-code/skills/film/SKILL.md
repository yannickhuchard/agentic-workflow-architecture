---
name: film
description: Make the film of an AWA customer journey, shown in the conversation with the AWA MCP server or written as an MP4 video file on this computer. Use when the user asks for a video, a film, a demo or a story of a journey, or wants to present one.
argument-hint: "[portfolio export or example] [customer] [mp4]"
disable-model-invocation: true
metadata:
  internal: true
---

# Make the film of a journey

Arguments: $ARGUMENTS

The film follows one customer moment by moment, shows the work behind the moments that matter (a guardrail, a refusal, a decision, a person asked), then every customer, the measures and what to change first. Every caption comes from the record; there is no model and no clock, so the same record always gives the same film.

## 1. Find the record

The film is made from a journey record: a portfolio export, the JSON written by `awa journey export`, with `journeys` and `workflows`.

- If the user names a file, read it and check it has `journeys` and `workflows`.
- If the user has journey and workflow documents and business events but no record, call the `simulate_journey` tool of the `awa` MCP server with `return_record: true`, and write `structuredContent.portfolio` to a file such as `journey-record.json`.
- If the user has nothing yet, use one of AWA's fictional examples: `claims` (motor insurance), `electricity` (an electricity supplier's onboarding) or `life` (a life insurance savings plan).

## 2. In the conversation

Call `show_film` with the record as `portfolio` (or `use_claims_example: true`), and `customer`, `journey`, `lang` (en, fr, de, lb) and `seconds` (60 to 300) when the user asks for them. Clients that support MCP Apps play the film in the conversation; it is a view, not a video file.

## 3. As an MP4 video file

When the user wants a video file, run `scripts/film.mjs`, in this skill's folder, on this computer:

```bash
node <this skill's folder>/scripts/film.mjs --file journey-record.json --out journey-film.mp4 --lang fr
```

```bash
node <this skill's folder>/scripts/film.mjs --example electricity --out electricity-film.mp4
```

Options: `--customer <name or id>`, `--journey <name>`, `--lang en|fr|de|lb`, `--seconds 60..300`, `--brand <DESIGN.md or brand.json>` (a company's colours, fonts and logo), `--options <options.json>`, `--theme dark|light`, `--fps 25`, `--browser chrome|msedge` (drive a browser already installed).

- **What it needs:** Node.js 18 or later, ffmpeg on the PATH, and Playwright. Check with `node --version`, `ffmpeg -version` and `node -e "require('playwright')"`. If Playwright or ffmpeg is missing, tell the user what would be installed (Playwright, and Chromium, about 150 MB, unless `--browser chrome` or `msedge` drives an installed browser) and install it only once they agree: `npm install playwright` in a working folder, then `npx playwright install chromium`.
- **Where things go:** the record, the brand and the options never leave this computer; the recorder hands them to the page itself. The views come from the AWA website (`https://agentic-workflow-architecture.web.app/views/`), or from `tools/visualization` when the script runs inside a clone of the AWA repository.
- **How long it takes:** the film is drawn frame by frame on a clock the recorder moves, so the video is smooth on any computer. Expect one to three times the film's length; the script prints its progress. A film lasts about two and a half minutes by default.

Report the path of the video, its length and whom it follows. If the script fails, show its message: it names what is missing.
