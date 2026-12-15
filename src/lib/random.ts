// Reject the incomplete final interval before taking a remainder.
export function secureRandomInt(maxExclusive: number): number {
  const range = 2 ** 32
  if (!Number.isInteger(maxExclusive) || maxExclusive < 1 || maxExclusive > range) {
    throw new RangeError('Invalid random selection range.')
  }
  const ceiling = range - (range % maxExclusive)
  const draw = new Uint32Array(1)
  do {
    globalThis.crypto.getRandomValues(draw)
  } while (draw[0] >= ceiling)
  return draw[0] % maxExclusive
}

export function shuffleSecurely<T>(items: T[]): void {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = secureRandomInt(index + 1)
    const original = items[index]
    items[index] = items[swapIndex]
    items[swapIndex] = original
  }
}

export function uniqueSuggestions(count: number, generate: () => string): string[] {
  if (!Number.isInteger(count) || count < 1 || count > 20) {
    throw new RangeError('Choose between 1 and 20 suggestions.')
  }
  const results = new Set<string>()
  for (let attempt = 0; attempt < count * 16 && results.size < count; attempt += 1) {
    results.add(generate())
  }
  return [...results]
}
