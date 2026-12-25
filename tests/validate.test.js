import test from 'node:test';
import assert from 'node:assert/strict';
import { optionalLimit, requirePriority, requireText, ValidationError } from '../src/validate.js';

test('requireText trims and collapses spaces', () => {
  assert.equal(requireText('  a   b ', 'Label'), 'a b');
});

test('requireText rejects empty, non-string and too long values', () => {
  assert.throws(() => requireText('', 'Label'), /Label must not be empty/);
  assert.throws(() => requireText(42, 'Label'), ValidationError);
  assert.throws(() => requireText('x'.repeat(5), 'Label', 4), /at most 4/);
});

test('optionalLimit accepts blanks and positive integers', () => {
  assert.equal(optionalLimit(undefined), null);
  assert.equal(optionalLimit(''), null);
  assert.equal(optionalLimit('3'), 3);
});

test('optionalLimit rejects zero, negatives and decimals', () => {
  for (const bad of ['0', -1, '1.5', 'x']) assert.throws(() => optionalLimit(bad), ValidationError);
});

test('requirePriority defaults to normal', () => {
  assert.equal(requirePriority(), 'normal');
  assert.equal(requirePriority('high'), 'high');
});
