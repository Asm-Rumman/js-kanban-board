// Plain-text rendering of a board, one block per column.
const MARK = { high: '!', normal: ' ', low: '.' };

export function renderBoard(board) {
  const lines = [`# ${board.title}`, ''];
  for (const col of board.columns) {
    const limit = col.limit === null ? '' : ` (${col.cards.length}/${col.limit})`;
    lines.push(`${col.name.toUpperCase()}${limit}`);
    if (col.cards.length === 0) lines.push('  (empty)');
    for (const card of col.cards) {
      const who = card.assignee ? ` @${card.assignee}` : '';
      lines.push(`  [${card.id}]${MARK[card.priority]} ${card.title}${who}`);
    }
    lines.push('');
  }
  return lines.join('\n').trimEnd();
}

export function renderStats(board) {
  const s = board.stats();
  const cols = Object.entries(s.perColumn).map(([n, c]) => `${n}: ${c}`).join(', ');
  const full = board.fullColumns();
  const lines = [
    `Cards: ${s.total}`,
    `Priority: high ${s.byPriority.high}, normal ${s.byPriority.normal}, low ${s.byPriority.low}`,
    `Per column: ${cols}`,
  ];
  if (full.length) lines.push(`At WIP limit: ${full.join(', ')}`);
  return lines.join('\n');
}
