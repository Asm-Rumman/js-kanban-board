import test from 'node:test';
import assert from 'node:assert/strict';
import { Board, defaultBoard } from '../src/board.js';
import { ValidationError } from '../src/validate.js';

function sample() {
  const b = defaultBoard();
  b.addCard('To do', 'Write report', { priority: 'high', assignee: 'Rina' });
  b.addCard('To do', 'Book room');
  return b;
}

test('defaultBoard has three columns and a WIP limit on Doing', () => {
  const b = defaultBoard();
  assert.deepEqual(b.columns.map((c) => c.name), ['To do', 'Doing', 'Done']);
  assert.equal(b.findColumn('doing').limit, 3);
});

test('addCard assigns increasing ids and trims titles', () => {
  const b = defaultBoard();
  const a = b.addCard('To do', '  first   card ');
  const c = b.addCard('to do', 'second');
  assert.equal(a.id, 1);
  assert.equal(c.id, 2);
  assert.equal(a.title, 'first card');
});

test('addCard rejects empty title, unknown column and bad priority', () => {
  const b = defaultBoard();
  assert.throws(() => b.addCard('To do', '   '), ValidationError);
  assert.throws(() => b.addCard('Nope', 'x'), /no column/);
  assert.throws(() => b.addCard('To do', 'x', { priority: 'urgent' }), /priority/);
});

test('moveCard moves between columns and keeps data', () => {
  const b = sample();
  b.moveCard(1, 'Doing');
  assert.equal(b.findColumn('Doing').cards[0].title, 'Write report');
  assert.equal(b.findColumn('To do').cards.length, 1);
});

test('moveCard to the same column is a no-op', () => {
  const b = sample();
  b.moveCard(1, 'To do');
  assert.equal(b.findColumn('To do').cards.length, 2);
});

test('WIP limit blocks adding and moving into a full column', () => {
  const b = defaultBoard();
  b.setLimit('Doing', 1);
  b.addCard('Doing', 'one');
  assert.throws(() => b.addCard('Doing', 'two'), /full/);
  b.addCard('To do', 'three');
  assert.throws(() => b.moveCard(2, 'Doing'), /full/);
  assert.deepEqual(b.fullColumns(), ['Doing']);
});

test('setLimit refuses a limit below the current card count', () => {
  const b = sample();
  assert.throws(() => b.setLimit('To do', 1), /already has 2 cards/);
  b.setLimit('To do', null);
  assert.equal(b.findColumn('To do').limit, null);
});

test('setLimit rejects non-integer limits', () => {
  const b = sample();
  assert.throws(() => b.setLimit('To do', '0'), /whole number/);
  assert.throws(() => b.setLimit('To do', 'abc'), /whole number/);
});

test('duplicate column names are rejected case-insensitively', () => {
  const b = defaultBoard();
  assert.throws(() => b.addColumn('DONE'), /already exists/);
});

test('removeCard and setPriority', () => {
  const b = sample();
  b.setPriority(2, 'low');
  assert.equal(b.locate(2).card.priority, 'low');
  const removed = b.removeCard(1);
  assert.equal(removed.title, 'Write report');
  assert.throws(() => b.locate(1), /no card/);
});

test('stats count cards by priority and column', () => {
  const s = sample().stats();
  assert.equal(s.total, 2);
  assert.deepEqual(s.byPriority, { low: 0, normal: 1, high: 1 });
  assert.equal(s.perColumn['To do'], 2);
});

test('JSON round trip keeps cards and next id', () => {
  const b = sample();
  b.moveCard(1, 'Done');
  const copy = Board.fromJSON(JSON.parse(JSON.stringify(b.toJSON())));
  assert.deepEqual(copy.toJSON(), b.toJSON());
  assert.equal(copy.addCard('To do', 'later').id, 3);
});

test('fromJSON rejects broken data', () => {
  assert.throws(() => Board.fromJSON(null), ValidationError);
  assert.throws(() => Board.fromJSON({ title: 'x' }), ValidationError);
});
