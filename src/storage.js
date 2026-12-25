// Load and save a board as a JSON file. Writes go to a temp file first so a crash cannot corrupt the board.
import { promises as fs } from 'node:fs';
import { Board, defaultBoard } from './board.js';
import { ValidationError } from './validate.js';

export async function loadBoard(path, { createIfMissing = false } = {}) {
  let text;
  try {
    text = await fs.readFile(path, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT' && createIfMissing) return defaultBoard();
    if (err.code === 'ENOENT') throw new ValidationError(`file not found: ${path}`);
    throw err;
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ValidationError(`${path} is not valid JSON`);
  }
  return Board.fromJSON(data);
}

export async function saveBoard(path, board) {
  const tmp = `${path}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(board.toJSON(), null, 2) + '\n', 'utf8');
  await fs.rename(tmp, path);
}
