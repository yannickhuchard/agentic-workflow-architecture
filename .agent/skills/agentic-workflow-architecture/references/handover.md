# Handing over documents: the folder and its index.html

When you hand a user AWA documents as files (a folder, a zip, a download), put an `index.html` beside them. A double click opens it in any browser and shows the documents. Each journey is drawn as its map: stages, milestones, and who does what in each stage. Then it is told stage by stage: how each stage starts, its workflows step by step with each decision and the condition of each branch, and when the stage is complete. The workflows no journey names are drawn as cards. A button prints the page or saves it as a PDF. The JSON files stay the source; the page only shows them.

## What the folder holds

| File | What it is |
|---|---|
| `index.html` | The page below, holding a copy of the documents |
| `<name>.journey.json` | Each journey |
| `<name>.awa.json` | Each workflow |
| `<name>.simulation.json` | The scripted outputs, if you simulated |
| `README.md` | What the folder is, in the user's language: the journey in two sentences, the files, "open index.html" |

## The page

Write it exactly like this, in the user's language (`lang`: `en`, `fr`, `de` or `lb`; another language falls back to English):

```html
<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Remboursement d'une commande</title>
</head>
<body>
<div id="awa-offline" style="font:16px/1.5 system-ui,sans-serif;max-width:640px;margin:48px auto;padding:0 20px">
<h1>Remboursement d'une commande</h1>
<p>Cette page affiche le parcours et ses workflows avec la vue AWA, chargée depuis agentic-workflow-architecture.web.app. Sans connexion, ouvrez les fichiers .json de ce dossier.</p>
</div>
<script type="application/json" id="awa-data">{"title":"Remboursement d'une commande","lang":"fr","journeys":[ ... ],"workflows":[ ... ],"files":["refund.journey.json","refund.awa.json","README.md"]}</script>
<script src="https://agentic-workflow-architecture.web.app/open/v1/awa-open.js"></script>
</body>
</html>
```

- `journeys`: each journey definition, as in its file. A journey record from `simulate_journey` with `return_record` (`portfolio.journeys[i]`, which holds `definition` and `instances`) also works: the records place each activity in the stage where it happened.
- `workflows`: each workflow, as in its file. Give an envelope's `workflow` property, not the envelope.
- `files`: the names of the files beside the page, which it links to. Names only, no paths.
- Write the JSON with a serializer, never by hand, and replace every `<` in it with `\u003c`. A `</script>` inside a description would otherwise end the block.
- Add no other script and no other address. The page loads one script from the AWA website, and that script loads its typefaces from the same place. The documents never leave the user's computer.

The `awa-offline` block shows when the script cannot load, for example with no connection: then the user still has the JSON files. The script removes the block when it draws the page.

## What the page shows

- A bar with the title, a link to each journey, to its stages and to the other workflows, the files, and "Print or save as PDF".
- Each journey as its map, the one `show_map` draws. Without a record, each activity stands in the first stage that lists its workflow. A milestone stands in the stage whose `complete_when` reaches it. A stage of the map leads to its story.
- Each journey stage by stage. For each stage: its owner and its longest duration; what opens it (the trigger, the stage before and the condition of the transition, the workflow started on entering); its workflows step by step, from the start event, each activity with its role and kind of actor in the colours of the map's lanes, each wait with the event and the key it waits on, each decision with the condition of each branch (only one branch is taken) and where the branches meet again, each touchpoint at the step it happens at, with what is exchanged and its effect on the mood; then when the stage is complete, the milestones reached there and the stage that follows. After the stages: the touchpoints of no stage, the ways out, and the rules of the mood. A workflow named by two stages is told once.
- The workflows no journey names, as cards told the same way.
- "Live the journey": each journey played step by step, in the shoes of its subject or of a person who works in it. The reader picks the point of view, then goes on step by step (or lets it play): each stage as it opens, each step marked as the reader's own or as what happens meanwhile, each wait, and at each decision the reader chooses the branch taken. The mood of the subject moves as its rules say, and the path of choices builds up beside. "Only my moments" lets the steps of others go by.
- The words of the page in English, French, German or Luxembourgish. The documents' own words stay as written.
- Light or dark, as the computer is set. On paper: one journey per page, landscape, then its stages, then the workflows.
- The page moves as it is read: the map draws its curve and its lanes, each part comes in when it is seen, a rail follows the stage being read. A reader whose computer asks for less motion gets a still page.

The script is served at `/open/v1/awa-open.js` and built from `tools/visualization/awa-open.js` in the AWA repository. `v1` is the format of the `awa-data` block; a later format would get a new address, so a page once written keeps working.
