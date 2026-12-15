import { wordlist } from '@scure/bip39/wordlists/english.js'
import { CHARACTER_GROUPS } from './password'
import { secureRandomInt } from './random'

export interface PassphraseOptions {
  words: number
  separator: string
  capitalize: boolean
  number: boolean
  symbol: boolean
}

export function generatePassphrase(options: PassphraseOptions): string {
  if (!Number.isInteger(options.words) || options.words < 3 || options.words > 12) {
    throw new RangeError('Choose between 3 and 12 words.')
  }
  if ([...options.separator].length > 8 || /\p{C}/u.test(options.separator)) {
    throw new RangeError('Use a separator of up to eight visible characters.')
  }
  const words = Array.from({ length: options.words }, () => {
    const word = wordlist[secureRandomInt(wordlist.length)]
    return options.capitalize ? word[0].toUpperCase() + word.slice(1) : word
  })
  if (options.number) {
    const index = secureRandomInt(words.length)
    words[index] += CHARACTER_GROUPS.numbers[secureRandomInt(CHARACTER_GROUPS.numbers.length)]
  }
  if (options.symbol) {
    const index = secureRandomInt(words.length)
    words[index] += CHARACTER_GROUPS.symbols[secureRandomInt(CHARACTER_GROUPS.symbols.length)]
  }
  return words.join(options.separator)
}

export function generatePin(length: number): string {
  if (!Number.isInteger(length) || length < 4 || length > 16) {
    throw new RangeError('PIN length must be between 4 and 16 digits.')
  }
  return Array.from({ length }, () => secureRandomInt(10)).join('')
}
