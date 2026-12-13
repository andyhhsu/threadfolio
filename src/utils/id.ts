let counter = 0;

export function generateId(prefix = 'tf'): string {
  counter = (counter + 1) % 1_000_000;
  const timePart = Date.now().toString(36);
  const randPart = Math.random().toString(36).slice(2, 8);
  const seqPart = counter.toString(36).padStart(2, '0');
  return `${prefix}_${timePart}_${randPart}${seqPart}`;
}
