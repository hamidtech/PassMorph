export interface PasswordOptions {
  length: number
  lowercase: boolean
  uppercase: boolean
  numbers: boolean
  symbols: boolean
  excludeAmbiguous: boolean
}

const CHARACTER_GROUPS = {
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}:,.?',
} satisfies Record<string, string>

const AMBIGUOUS_CHARACTERS = new Set('Il1O0')

function secureRandomInt(maxExclusive: number): number {
  if (!Number.isInteger(maxExclusive) || maxExclusive < 1 || maxExclusive > 256) {
    throw new RangeError('Random selection range must be between 1 and 256.')
  }

  if (!globalThis.crypto?.getRandomValues) {
    throw new Error('A secure browser context with Web Crypto is required.')
  }

  const ceiling = 256 - (256 % maxExclusive)
  const bytes = new Uint8Array(1)

  do {
    globalThis.crypto.getRandomValues(bytes)
  } while (bytes[0] >= ceiling)

  return bytes[0] % maxExclusive
}

function shuffleSecurely(characters: string[]): void {
  for (let index = characters.length - 1; index > 0; index -= 1) {
    const swapIndex = secureRandomInt(index + 1)
    ;[characters[index], characters[swapIndex]] = [characters[swapIndex], characters[index]]
  }
}

export function generatePassword(options: PasswordOptions): string {
  if (!Number.isInteger(options.length) || options.length < 4 || options.length > 128) {
    throw new RangeError('Password length must be between 4 and 128 characters.')
  }

  const selectedGroups = (
    ['lowercase', 'uppercase', 'numbers', 'symbols'] as const
  )
    .filter((group) => options[group])
    .map((group) => CHARACTER_GROUPS[group])

  if (selectedGroups.length === 0) {
    throw new Error('Select at least one character type.')
  }

  if (options.length < selectedGroups.length) {
    throw new RangeError('Password length is too short for the selected character types.')
  }

  const usableGroups = selectedGroups.map((group) =>
    options.excludeAmbiguous
      ? [...group].filter((character) => !AMBIGUOUS_CHARACTERS.has(character)).join('')
      : group,
  )

  if (usableGroups.some((group) => group.length === 0)) {
    throw new Error('The selected character types have no usable characters.')
  }

  const allCharacters = usableGroups.join('')
  const result = usableGroups.map((group) => group[secureRandomInt(group.length)])

  while (result.length < options.length) {
    result.push(allCharacters[secureRandomInt(allCharacters.length)])
  }

  shuffleSecurely(result)
  return result.join('')
}