import { secureRandomInt, shuffleSecurely } from './random'

export interface PasswordOptions {
  length: number
  lowercase: boolean
  uppercase: boolean
  numbers: boolean
  symbols: boolean
  excludeAmbiguous: boolean
  excludeSimilar?: boolean
  customCharacters?: string
  minimumNumbers?: number
  minimumSymbols?: number
}

export const CHARACTER_GROUPS = {
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}:,.?',
}

const AMBIGUOUS_CHARACTERS = new Set('Il1O0')
const SIMILAR_CHARACTERS = new Set('iIjlL1|oO0B8S5Z2')
const isNumber = (character: string) => /^[0-9]$/u.test(character)
const isSymbol = (character: string) => /^[\p{P}\p{S}]$/u.test(character)

export function generatePassword(options: PasswordOptions): string {
  if (!Number.isInteger(options.length) || options.length < 4 || options.length > 128) {
    throw new RangeError('Password length must be between 4 and 128 characters.')
  }

  const filter = (characters: string) => [...new Set(characters)].filter((character) =>
    !(options.excludeAmbiguous && AMBIGUOUS_CHARACTERS.has(character)) &&
    !(options.excludeSimilar && SIMILAR_CHARACTERS.has(character)),)
  const custom = options.customCharacters ?? ''
  if ([...custom].length > 256 || /[\p{C}\p{Z}]/u.test(custom)) {
    throw new RangeError('Custom characters must be visible and limited to 256 characters.')
  }

  const categories = (['lowercase', 'uppercase', 'numbers', 'symbols'] as const)
    .filter((group) => options[group])
    .map((group) => ({ group, characters: filter(CHARACTER_GROUPS[group]) }))
  const pool = [...new Set([...categories.flatMap(({ characters }) => characters), ...filter(custom)])]
  if (!pool.length) throw new Error('Select at least one character type.')
  if (pool.length < 2) throw new Error('Choose at least two distinct usable characters.')

  const minimumNumbers = options.minimumNumbers ?? 0
  const minimumSymbols = options.minimumSymbols ?? 0
  if ([minimumNumbers, minimumSymbols].some((minimum) =>
    !Number.isInteger(minimum) || minimum < 0 || minimum > options.length)) {
    throw new RangeError('Each minimum must be between zero and the password length.')
  }

  const required = categories.filter(({ group }) => group === 'lowercase' || group === 'uppercase')
    .map(({ characters }) => ({ characters, count: 1 }))
  required.push(
    { characters: pool.filter(isNumber), count: Math.max(Number(options.numbers), minimumNumbers) },
    { characters: pool.filter(isSymbol), count: Math.max(Number(options.symbols), minimumSymbols) },
  )
  if (required.some(({ characters, count }) => count && !characters.length)) {
    throw new Error('Add usable numbers or symbols to meet the selected minimums.')
  }
  const requiredLength = required.reduce((total, { count }) => total + count, 0)
  if (requiredLength > options.length) {
    throw new RangeError('Password length is too short for the selected minimums.')
  }

  const result = required.flatMap(({ characters, count }) =>
    Array.from({ length: count }, () => characters[secureRandomInt(characters.length)]))
  while (result.length < options.length) result.push(pool[secureRandomInt(pool.length)])
  shuffleSecurely(result)
  return result.join('')
}
