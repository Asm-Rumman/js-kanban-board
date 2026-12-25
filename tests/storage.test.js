import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defaultBoard } from '../src/board.js';
import { loadBoard, saveBoard } from '../src/storage.js';

test('save then load gives the same board', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'kanban-'));
  const file = join(dir, 'b.json');
  const b = defaultBoard();
  b.addCard('To do', 'saved card');
  await saveBoard(file, b);
  const loaded = await loadBoard(file);
  assert.deepEqual(loaded.toJSON(), b.toJSON());
  assert.ok((await readFile(file, 'utf8')).endsWith('\n'));
});

test('loadBoard reports a missing file, or creates a default one on request', async () => {
  const file = join(tmpdir(), 'kanban-does-not-exist.json');
  await assert.rejects(loadBoard(file), /file not found/);
  const b = await loadBoard(file, { createIfMissing: true });
  assert.equal(b.columns.length, 3);
});

test('loadBoard reports invalid JSON', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'kanban-'));
  const file = join(dir, 'bad.json');
  await writeFile(file, '{oops');
  await assert.rejects(loadBoard(file), /not valid JSON/);
});
