# js-kanban-board

A kanban board with work-in-progress (WIP) limits, written as plain JavaScript ES modules with no dependencies. One core module powers both a command-line tool and a small browser page.

## Problem it solves

Small teams and trainers often track tasks in chat messages or long lists, and "doing" quietly grows until nothing finishes. This board keeps cards in columns and can cap a column (for example, at most 3 cards in Doing), so adding or moving a card into a full column is refused with a clear message.

## Features

- Columns with optional WIP limits; limits cannot be set below the current card count
- Cards with title, priority (low, normal, high) and an optional assignee
- Move, re-prioritise and remove cards by id
- Text view of the board and a stats summary (counts, priorities, columns at their limit)
- JSON file storage with safe writes (temp file, then rename)
- Browser page using the same rules, saving to `localStorage`
- Input validation with readable errors and exit code 1 on the command line

## Tech stack

Node.js 18+ (ES modules, `node:test`, `node:fs`), vanilla HTML/CSS/JavaScript for the page. No npm packages.

## Project structure

```
js-kanban-board/
  src/
    board.js      Board class: columns, cards, WIP rules, JSON round trip
    validate.js   ValidationError and input checks
    storage.js    load and save a board file
    render.js     text rendering and stats
    cli.js        command parsing; run() returns an exit code
  bin/kanban.js   executable entry point
  web/            index.html, app.js, style.css (browser page)
  tests/          board, validate, render, storage and cli tests
  data/sample-board.json
  docs/design.md
  package.json
```

## Setup

```
git clone https://github.com/Asm-Rumman/js-kanban-board.git
cd js-kanban-board
node --version     # 18 or newer
```

No install step is needed.

## Usage

Command line:

```
node bin/kanban.js init my-board.json "Sprint 1"
node bin/kanban.js add my-board.json "To do" "Write report" --priority high --who Rina
node bin/kanban.js move my-board.json 1 Doing
node bin/kanban.js show my-board.json
node bin/kanban.js stats my-board.json
node bin/kanban.js help
```

Running `npm start` (or `node bin/kanban.js show data/sample-board.json`) prints the sample board: three columns, five cards, with `DOING (2/2)` shown because that column is at its limit, and high-priority cards marked with `!`. Moving another card into Doing prints `error: "Doing" is full (limit 2)` and exits with code 1.

Browser page (ES modules need a web server, not a double-click):

```
python3 -m http.server 8000
```

then open http://localhost:8000/web/index.html. Use the form to add cards and the arrow buttons to move them; the board is kept in your browser's `localStorage`.

## Running the tests

```
npm test
```

This runs 29 tests with Node's built-in runner (board rules, validation, rendering, file storage and the CLI flow).

## Limitations and next steps

- The browser page was checked with a headless browser run (add card, move, WIP message) but has no automated tests in the repository.
- The page and the CLI use separate storage; there is no import or export between them yet.
- No due dates, descriptions or drag and drop.
- Card ids are numbers kept in the file; editing the JSON by hand can break the id sequence (it is repaired on load by taking the highest id).

This is a learning project, written to practise modular design and testing.
