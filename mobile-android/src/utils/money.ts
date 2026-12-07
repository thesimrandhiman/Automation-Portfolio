// app shows prices like "$ 29.99"
export function parsePrice(text: string): number {
  const match = text.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
  if (!match) throw new Error(`No price in "${text}"`);
  return Number(match[1]);
}

export const roundCents = (n: number) => Math.round(n * 100) / 100;
