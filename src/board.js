// Board: columns hold cards in order. Columns may have a WIP (work in progress) limit.
import { ValidationError, optionalLimit, requirePriority, requireText } from './validate.js';

export class Board {
  constructor(title = 'My board') {
    this.title = requireText(title, 'Board title');
    this.columns = [];
    this.nextCardId = 1;
  }

  addColumn(name, limit = null) {
    const clean = requireText(name, 'Column name', 40);
    if (this.findColumn(clean)) throw new ValidationError(`column "${clean}" already exists`);
    this.columns.push({ name: clean, limit: optionalLimit(limit), cards: [] });
    return clean;
  }

  findColumn(name) {
    const lower = String(name).trim().toLowerCase();
    return this.columns.find((c) => c.name.toLowerCase() === lower) || null;
  }

  requireColumn(name) {
    const col = this.findColumn(name);
    if (!col) throw new ValidationError(`no column named "${name}"`);
    return col;
  }

  setLimit(columnName, limit) {
    const col = this.requireColumn(columnName);
    const value = optionalLimit(limit);
    if (value !== null && col.cards.length > value) {
      throw new ValidationError(`"${col.name}" already has ${col.cards.length} cards, more than ${value}`);
    }
    col.limit = value;
  }

  addCard(columnName, title, { priority = 'normal', assignee = '' } = {}) {
    const col = this.requireColumn(columnName);
    if (col.limit !== null && col.cards.length >= col.limit) {
      throw new ValidationError(`"${col.name}" is full (limit ${col.limit})`);
    }
    const card = {
      id: this.nextCardId++,
      title: requireText(title, 'Card title'),
      priority: requirePriority(priority),
      assignee: assignee ? requireText(assignee, 'Assignee', 40) : '',
    };
    col.cards.push(card);
    return card;
  }

  locate(id) {
    for (const col of this.columns) {
      const index = col.cards.findIndex((c) => c.id === Number(id));
      if (index !== -1) return { col, index, card: col.cards[index] };
    }
    throw new ValidationError(`no card with id ${id}`);
  }

  moveCard(id, targetName) {
    const { col, index, card } = this.locate(id);
    const target = this.requireColumn(targetName);
    if (target === col) return card;
    if (target.limit !== null && target.cards.length >= target.limit) {
      throw new ValidationError(`"${target.name}" is full (limit ${target.limit})`);
    }
    col.cards.splice(index, 1);
    target.cards.push(card);
    return card;
  }

  removeCard(id) {
    const { col, index } = this.locate(id);
    return col.cards.splice(index, 1)[0];
  }

  setPriority(id, priority) {
    const { card } = this.locate(id);
    card.priority = requirePriority(priority);
    return card;
  }

  // Columns at their WIP limit, for a quick "what is blocked" view.
  fullColumns() {
    return this.columns.filter((c) => c.limit !== null && c.cards.length >= c.limit).map((c) => c.name);
  }

  stats() {
    const total = this.columns.reduce((sum, c) => sum + c.cards.length, 0);
    const byPriority = { low: 0, normal: 0, high: 0 };
    for (const col of this.columns) for (const card of col.cards) byPriority[card.priority] += 1;
    return { total, byPriority, perColumn: Object.fromEntries(this.columns.map((c) => [c.name, c.cards.length])) };
  }

  toJSON() {
    return { title: this.title, nextCardId: this.nextCardId, columns: this.columns };
  }

  static fromJSON(data) {
    if (!data || typeof data !== 'object' || !Array.isArray(data.columns)) {
      throw new ValidationError('board data is not valid');
    }
    const board = new Board(data.title);
    for (const col of data.columns) {
      board.addColumn(col.name, col.limit);
      const target = board.findColumn(col.name);
      for (const card of col.cards || []) {
        target.cards.push({
          id: Number(card.id),
          title: requireText(card.title, 'Card title'),
          priority: requirePriority(card.priority),
          assignee: card.assignee || '',
        });
      }
    }
    const maxId = Math.max(0, ...board.columns.flatMap((c) => c.cards.map((x) => x.id)));
    board.nextCardId = Math.max(Number(data.nextCardId) || 1, maxId + 1);
    return board;
  }
}

export function defaultBoard() {
  const board = new Board('My board');
  board.addColumn('To do');
  board.addColumn('Doing', 3);
  board.addColumn('Done');
  return board;
}
