# Handing over documents: the folder and its index.html

When you hand a user AWA documents as files (a folder, a zip, a download), put an `index.html` beside them. A double click opens it in any browser and shows the documents. Each journey is drawn as its map: stages, milestones, and who does what in each stage. Each workflow is drawn as a card listing its activities in order and who does them. A button prints the page or saves it as a PDF. The JSON files stay the source; the page only shows them.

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
- Write the JSON with a serializer, never by hand, and replace every `<` in it with `<`. A `</script>` inside a description would otherwise end the block.
- Add no other script and no other address. The page loads one script from the AWA website, and that script loads its typefaces from the same place. The documents never leave the user's computer.

The `awa-offline` block shows when the script cannot load, for example with no connection: then the user still has the JSON files. The script removes the block when it draws the page.

## What the page shows

- A bar with the title, a link to each journey and to the workflows, the files, and "Print or save as PDF".
- Each journey as its map, the one `show_map` draws. Without a record, each activity stands in the first stage that lists its workflow.
- The workflows as cards: their activities in the order they are reached, the role and the kind of actor of each, with the colours of the map's lanes.
- The words of the page in English, French, German or Luxembourgish. The documents' own words stay as written.
- Light or dark, as the computer is set. On paper: one journey per page, landscape, then the workflows.

The script is served at `/open/v1/awa-open.js` and built from `tools/visualization/awa-open.js` in the AWA repository. `v1` is the format of the `awa-data` block; a later format would get a new address, so a page once written keeps working.
