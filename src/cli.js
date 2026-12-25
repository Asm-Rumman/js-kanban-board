// Command-line interface. run() returns an exit code and writes through the given streams, so tests can call it.
import { loadBoard, saveBoard } from './storage.js';
import { renderBoard, renderStats } from './render.js';
import { ValidationError } from './validate.js';

export const USAGE = `Usage: kanban <command> <board.json> [arguments]

Commands:
  init <file> [title]                     create a new board with To do / Doing (limit 3) / Done
  show <file>                             print the board
  stats <file>                            print counts and columns at their WIP limit
  add-column <file> <name> [limit]        add a column
  set-limit <file> <column> <limit|none>  change a column's WIP limit
  add <file> <column> <title> [--priority low|normal|high] [--who name]
  move <file> <id> <column>               move a card
  priority <file> <id> <level>            change a card's priority
  remove <file> <id>                      delete a card`;

function parseFlags(args) {
  const rest = [];
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--priority') flags.priority = args[++i];
    else if (args[i] === '--who') flags.assignee = args[++i];
    else rest.push(args[i]);
  }
  return { rest, flags };
}

export async function run(argv, out = process.stdout, err = process.stderr) {
  const [command, file, ...args] = argv;
  if (!command || command === 'help' || command === '--help') {
    out.write(USAGE + '\n');
    return command ? 0 : 1;
  }
  if (!file) {
    err.write('error: board file is required\n');
    return 1;
  }
  try {
    if (command === 'init') {
      const { defaultBoard } = await import('./board.js');
      const board = defaultBoard();
      if (args[0]) board.title = args[0];
      await saveBoard(file, board);
      out.write(`Created ${file}\n`);
      return 0;
    }
    const board = await loadBoard(file);
    const { rest, flags } = parseFlags(args);
    let changed = true;
    switch (command) {
      case 'show':
        out.write(renderBoard(board) + '\n');
        changed = false;
        break;
      case 'stats':
        out.write(renderStats(board) + '\n');
        changed = false;
        break;
      case 'add-column':
        board.addColumn(rest[0], rest[1]);
        out.write(`Added column "${rest[0]}"\n`);
        break;
      case 'set-limit':
        board.setLimit(rest[0], rest[1] === 'none' ? null : rest[1]);
        out.write(`Limit for "${rest[0]}" is now ${rest[1]}\n`);
        break;
      case 'add': {
        const card = board.addCard(rest[0], rest[1], flags);
        out.write(`Added card ${card.id}: ${card.title}\n`);
        break;
      }
      case 'move': {
        const card = board.moveCard(rest[0], rest[1]);
        out.write(`Moved card ${card.id} to "${rest[1]}"\n`);
        break;
      }
      case 'priority': {
        const card = board.setPriority(rest[0], rest[1]);
        out.write(`Card ${card.id} priority is ${card.priority}\n`);
        break;
      }
      case 'remove': {
        const card = board.removeCard(rest[0]);
        out.write(`Removed card ${card.id}: ${card.title}\n`);
        break;
      }
      default:
        err.write(`error: unknown command "${command}"\n${USAGE}\n`);
        return 1;
    }
    if (changed) await saveBoard(file, board);
    return 0;
  } catch (e) {
    if (e instanceof ValidationError) {
      err.write(`error: ${e.message}\n`);
      return 1;
    }
    throw e;
  }
}
