import { afterEach, describe, expect, it, vi } from 'vitest'
import { generatePassword, type PasswordOptions } from './password'
import { generatePassphrase, generatePin } from './passphrase'
import { secureRandomInt, uniqueSuggestions } from './random'

const defaults: PasswordOptions = {
  length: 20, uppercase: false, lowercase: false, numbers: false, symbols: false, excludeAmbiguous: false,
}
const keys = ['uppercase', 'lowercase', 'numbers', 'symbols'] as const
const categories = [/[A-Z]/, /[a-z]/, /[0-9]/, /[^a-z0-9]/i]
afterEach(() => vi.restoreAllMocks())

describe('generator constraints', () => {
  it.each(Array.from({ length: 15 }, (_, index) => index + 1))('honors every enabled category in mask %i', (mask) => {
    const entries = keys.map((key, index) => [key, Boolean(mask & 1 << index)])
    const generated = generatePassword({ ...defaults, ...Object.fromEntries(entries) })
    categories.forEach((category, index) => expect(category.test(generated)).toBe(Boolean(mask & 1 << index)))
  })

  it('honors the boundaries, minimums and custom set', () => {
    expect(generatePassword({ ...defaults, length: 4, customCharacters: 'ααβ' })).toMatch(/^[αβ]{4}$/u)
    expect(generatePassword({ ...defaults, length: 128, customCharacters: 'ab' })).toHaveLength(128)
    expect(generatePassword({
      ...defaults, length: 8, customCharacters: 'ab9@', minimumNumbers: 4, minimumSymbols: 4,
    }).match(/9/g)).toHaveLength(4)
    expect(() => generatePassword({ ...defaults, uppercase: true, minimumNumbers: 1 })).toThrow()
    expect(() => generatePassword({ ...defaults, numbers: true, symbols: true, minimumNumbers: 15, minimumSymbols: 7 })).toThrow()
    expect(() => generatePassword({ ...defaults, customCharacters: 'aa' })).toThrow()
    expect(() => generatePassword({ ...defaults, customCharacters: 'a\nb' })).toThrow()
    expect(generatePassword({ ...defaults, customCharacters: 'B8aS5Z2|cd', excludeSimilar: true })).toMatch(/^[acd]+$/)
  })

  it('samples an unbiased range even after a rejected Web Crypto draw', () => {
    const draw = vi.spyOn(globalThis.crypto, 'getRandomValues')
    draw.mockImplementationOnce((array) => { (array as Uint32Array)[0] = 0xffffffff; return array })
    draw.mockImplementationOnce((array) => { (array as Uint32Array)[0] = 17; return array })
    expect(secureRandomInt(10)).toBe(7)
    expect(draw).toHaveBeenCalledTimes(2)
    expect(() => secureRandomInt(0)).toThrow(RangeError)
  })

  it('deduplicates results and bounds retries', () => {
    const always = vi.fn(() => 'same')
    expect(uniqueSuggestions(2, always)).toEqual(['same'])
    expect(always).toHaveBeenCalledTimes(32)
    expect(() => uniqueSuggestions(21, always)).toThrow()
  })

  it('supports all passphrase options and rejects invalid settings', () => {
    const options = { words: 6, separator: '::', capitalize: true, number: true, symbol: true }
    const result = generatePassphrase(options)
    expect(result.split('::')).toHaveLength(6)
    expect(result.match(/[A-Z]/g)).toHaveLength(6)
    expect(result.match(/[0-9]/g)).toHaveLength(1)
    expect(result.replaceAll('::', '')).toMatch(/[^a-z0-9]/i)
    expect(generatePassphrase({ ...options, separator: ' ', symbol: false, number: false }).split(' ')).toHaveLength(6)
    expect(() => generatePassphrase({ ...options, words: 0 })).toThrow()
    expect(() => generatePassphrase({ ...options, separator: '\n' })).toThrow()
  })

  it('preserves leading zeroes in PINs and validates length', () => {
    vi.spyOn(globalThis.crypto, 'getRandomValues').mockImplementation((array) => {
      (array as Uint32Array)[0] = 0
      return array
    })
    expect(generatePin(4)).toBe('0000')
    expect(generatePin(16)).toBe('0000000000000000')
    expect(() => generatePin(3)).toThrow()
    expect(() => generatePin(17)).toThrow()
  })
})
