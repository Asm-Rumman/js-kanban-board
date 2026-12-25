import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run } from '../src/cli.js';

function stream() {
  let text = '';
  return { write: (s) => { text += s; }, get text() { return text; } };
}

async function cli(...args) {
  const out = stream();
  const err = stream();
  const code = await run(args, out, err);
  return { code, out: out.text, err: err.text };
}

async function newFile() {
  const dir = await mkdtemp(join(tmpdir(), 'kanban-cli-'));
  const file = join(dir, 'board.json');
  assert.equal((await cli('init', file, 'Plan')).code, 0);
  return file;
}

test('help prints usage; no command exits with 1', async () => {
  assert.match((await cli('help')).out, /Usage: kanban/);
  assert.equal((await cli()).code, 1);
});

test('full flow: add, move, priority, show, stats, remove', async () => {
  const file = await newFile();
  assert.match((await cli('add', file, 'To do', 'Write report', '--priority', 'high', '--who', 'Rina')).out, /Added card 1/);
  assert.match((await cli('move', file, '1', 'Doing')).out, /Moved card 1/);
  assert.match((await cli('priority', file, '1', 'low')).out, /priority is low/);
  const shown = (await cli('show', file)).out;
  assert.match(shown, /# Plan/);
  assert.match(shown, /DOING \(1\/3\)/);
  assert.match(shown, /Write report @Rina/);
  assert.match((await cli('stats', file)).out, /Cards: 1/);
  assert.match((await cli('remove', file, '1')).out, /Removed card 1/);
});

test('WIP limit errors give exit code 1 and a message', async () => {
  const file = await newFile();
  await cli('set-limit', file, 'To do', '1');
  await cli('add', file, 'To do', 'first');
  const r = await cli('add', file, 'To do', 'second');
  assert.equal(r.code, 1);
  assert.match(r.err, /is full/);
  assert.equal((await cli('set-limit', file, 'To do', 'none')).code, 0);
});

test('add-column works and unknown commands fail', async () => {
  const file = await newFile();
  assert.match((await cli('add-column', file, 'Review', '2')).out, /Added column "Review"/);
  const r = await cli('explode', file);
  assert.equal(r.code, 1);
  assert.match(r.err, /unknown command/);
});

test('missing board file and missing file argument are reported', async () => {
  assert.match((await cli('show', join(tmpdir(), 'nope-kanban.json'))).err, /file not found/);
  assert.match((await cli('show')).err, /board file is required/);
});
