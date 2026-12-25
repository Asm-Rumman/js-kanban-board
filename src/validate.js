// Small input checks shared by the board, CLI and web page.

export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function requireText(value, label, maxLength = 120) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ValidationError(`${label} must not be empty`);
  }
  const text = value.trim().replace(/\s+/g, ' ');
  if (text.length > maxLength) {
    throw new ValidationError(`${label} must be at most ${maxLength} characters`);
  }
  return text;
}

export function optionalLimit(value) {
  if (value === undefined || value === null || value === '') return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) {
    throw new ValidationError('WIP limit must be a whole number of 1 or more');
  }
  return n;
}

export const PRIORITIES = ['low', 'normal', 'high'];

export function requirePriority(value = 'normal') {
  if (!PRIORITIES.includes(value)) {
    throw new ValidationError(`priority must be one of: ${PRIORITIES.join(', ')}`);
  }
  return value;
}
