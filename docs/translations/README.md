# Translations of the documents

The website shows the specification, the EU AI Act guide, the interchange note, governance, the roadmap, the proposals and the blog in English, French, German and Luxembourgish. The translations are here, one folder per language, each file at the path of the English document it translates:

```text
docs/translations/fr/docs/specification.md   translates   docs/specification.md
docs/translations/de/GOVERNANCE.md           translates   GOVERNANCE.md
```

**The English text is the reference.** The specification is normative only in English; a translation helps a reader and binds no one. Every translated page says so and links to the English.

## What a translation keeps

A translation has the English document's structure, which `node website/scripts/check-translation.mjs` checks and the website's build refuses to go without:

- the same headings, in the same order, at the same depth, with the same numbers (`## 5. …`, `### 5.1 …`; an appendix keeps its letter: `## Annexe A. …`);
- every code block and every inline code span, unchanged;
- every link, to the same target and anchor; only its text is translated;
- the same tables, with the same columns.

Its headings take the anchors of the English ones, so a link such as `/spec/read#9-execution-journal` lands at the same place in every language.

It starts with:

```yaml
---
translation_of: docs/specification.md
source_sha256: <the SHA-256 of the English file it was made from>
---
```

## When the English changes

The website compares `source_sha256` with the English file. When they differ, the translated page says that it follows an earlier version and links to the current English one. To bring a translation up to date, translate what changed (`git diff <commit>.. -- <English file>`), check it, and set `source_sha256` to the new hash:

```bash
sha256sum docs/specification.md
```

```bash
node website/scripts/check-translation.mjs
```

The terms each language uses are those of the views' catalogues (`tools/visualization/i18n/<lang>.js`), so that the specification, the website and the views say the same word for the same thing. The German and Luxembourgish translations are drafts to be reviewed by a native speaker.
