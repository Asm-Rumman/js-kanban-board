# Design notes

## One core, two front ends

`src/board.js` holds all rules (WIP limits, unique column names, card ids). The command line (`src/cli.js`) and the browser page (`web/app.js`) both import it, so the rules cannot drift apart.

## Why WIP limits

A work-in-progress limit stops a column from collecting unfinished cards. Adding or moving a card into a full column raises a `ValidationError` instead of silently going over.

## Saving

The CLI keeps the board in a JSON file. `saveBoard` writes a `.tmp` file first and renames it, so an interrupted write cannot leave a half-written board. The web page keeps its board in `localStorage` (and falls back to a fresh board when storage is blocked).

## Errors

Rule problems are `ValidationError`s. The CLI turns them into a one-line message and exit code 1; the page shows them under the form. Other errors are real bugs and are not hidden.

## Ideas for later

Card descriptions and due dates, drag and drop in the page, import and export between the page and the JSON file.
