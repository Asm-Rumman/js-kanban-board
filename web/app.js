// Browser UI. It reuses the same Board class as the command line, so the rules (WIP limits, validation) are identical.
import { defaultBoard, Board } from '../src/board.js';

const KEY = 'js-kanban-board';
let board;

function load() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return Board.fromJSON(JSON.parse(saved));
  } catch { /* fall through to a fresh board */ }
  return defaultBoard();
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(board.toJSON())); } catch { /* storage may be unavailable */ }
}

function show(message = '') {
  document.getElementById('message').textContent = message;
}

function attempt(action) {
  try { action(); show(); } catch (e) { show(e.message); }
  save();
  render();
}

function render() {
  document.getElementById('title').textContent = board.title;
  const root = document.getElementById('board');
  root.replaceChildren();
  for (const col of board.columns) {
    const section = document.createElement('section');
    section.className = 'column' + (col.limit !== null && col.cards.length >= col.limit ? ' full' : '');
    const h2 = document.createElement('h2');
    h2.textContent = col.name;
    const count = document.createElement('span');
    count.textContent = col.limit === null ? String(col.cards.length) : `${col.cards.length}/${col.limit}`;
    h2.append(count);
    section.append(h2);
    for (const card of col.cards) {
      const div = document.createElement('div');
      div.className = `card ${card.priority}`;
      const text = document.createElement('div');
      text.textContent = card.title + (card.assignee ? ` (@${card.assignee})` : '');
      const actions = document.createElement('div');
      actions.className = 'actions';
      for (const target of board.columns.filter((c) => c !== col)) {
        const b = document.createElement('button');
        b.textContent = `→ ${target.name}`;
        b.addEventListener('click', () => attempt(() => board.moveCard(card.id, target.name)));
        actions.append(b);
      }
      const del = document.createElement('button');
      del.textContent = 'Delete';
      del.addEventListener('click', () => attempt(() => board.removeCard(card.id)));
      actions.append(del);
      div.append(text, actions);
      section.append(div);
    }
    root.append(section);
  }
}

board = load();
document.getElementById('add-card').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.getElementById('card-title');
  const priority = document.getElementById('card-priority').value;
  attempt(() => board.addCard(board.columns[0].name, input.value, { priority }));
  input.value = '';
});
render();
