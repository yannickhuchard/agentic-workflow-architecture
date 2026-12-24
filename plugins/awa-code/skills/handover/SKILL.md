---
name: handover
description: Hand the AWA documents made in the conversation over as files, with an index.html that shows them with a double click and a README. Use when the user wants the files of their journey or workflows.
disable-model-invocation: true
metadata:
  internal: true
---

# Hand the files over

1. Call `get_started` with `goal` `hand_over`.
2. Write each document as its own file: `<name>.awa.json` for each workflow, `<name>.journey.json` for each journey, and `<name>.simulation.json` with the events and scripted outputs used to simulate.
3. Write `index.html` beside them as `references/handover.md` of the AWA skill says (the page is also in `get_started`'s `handover_page`). The documents go in its `awa-data` block, written with a serializer, with every `<` replaced by `\u003c`.
4. Write `README.md` in the user's language: the journey in two sentences, the files, "open index.html".
5. Tell the user that a double click on `index.html` shows each journey as its map, told stage by stage, with "Live the journey" to play it step by step. Say that the journey is complete, and that `/awa:next` lists what else they could add.
