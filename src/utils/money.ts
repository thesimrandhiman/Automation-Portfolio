// "Item total: $39.98" -> 39.98
export function parseAmount(text: string): number {
  const match = text.match(/\$([\d.]+)/);
  if (!match) throw new Error(`No amount found in "${text}"`);
  return Number(match[1]);
}

export const roundCents = (n: number): number => Math.round(n * 100) / 100;
