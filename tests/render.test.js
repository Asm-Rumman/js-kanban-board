import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultBoard } from '../src/board.js';
import { renderBoard, renderStats } from '../src/render.js';

test('renderBoard shows columns, limits, ids, marks and assignees', () => {
  const b = defaultBoard();
  b.addCard('To do', 'Urgent job', { priority: 'high', assignee: 'Rina' });
  b.addCard('Doing', 'Quiet job', { priority: 'low' });
  const text = renderBoard(b);
  assert.match(text, /^# My board/);
  assert.match(text, /TO DO\n {2}\[1\]! Urgent job @Rina/);
  assert.match(text, /DOING \(1\/3\)\n {2}\[2\]\. Quiet job/);
  assert.match(text, /DONE\n {2}\(empty\)/);
});

test('renderStats lists totals and full columns', () => {
  const b = defaultBoard();
  b.setLimit('Doing', 1);
  b.addCard('Doing', 'a');
  const text = renderStats(b);
  assert.match(text, /Cards: 1/);
  assert.match(text, /At WIP limit: Doing/);
});

test('renderStats omits the WIP line when nothing is full', () => {
  assert.doesNotMatch(renderStats(defaultBoard()), /WIP/);
});
