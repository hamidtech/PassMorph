import { describe, expect, it } from 'vitest'
import { generatePassword, type PasswordOptions } from './password'

const defaults: PasswordOptions = {
  length: 24,
  lowercase: true,
  uppercase: true,
  numbers: true,
  symbols: true,
  excludeAmbiguous: false,
}

describe('generatePassword', () => {
  it('generates a password with the requested length', () => {
    expect(generatePassword(defaults)).toHaveLength(24)
  })

  it('includes at least one character from every enabled group', () => {
    const password = generatePassword(defaults)
    expect(password).toMatch(/[a-z]/)
    expect(password).toMatch(/[A-Z]/)
    expect(password).toMatch(/[0-9]/)
    expect(password).toMatch(/[!@#$%^&*()\-_=+\[\]{}:,.?]/)
  })

  it('excludes ambiguous characters when requested', () => {
    const password = generatePassword({ ...defaults, excludeAmbiguous: true })
    expect(password).not.toMatch(/[Il1O0]/)
  })

  it('supports a single selected character group', () => {
    const password = generatePassword({
      ...defaults,
      length: 16,
      uppercase: false,
      numbers: false,
      symbols: false,
    })
    expect(password).toMatch(/^[a-z]{16}$/)
  })

  it('rejects an empty character selection', () => {
    expect(() => generatePassword({
      ...defaults,
      lowercase: false,
      uppercase: false,
      numbers: false,
      symbols: false,
    })).toThrow('Select at least one character type.')
  })

  it('rejects invalid lengths', () => {
    expect(() => generatePassword({ ...defaults, length: 3 })).toThrow(RangeError)
    expect(() => generatePassword({ ...defaults, length: 129 })).toThrow(RangeError)
  })
})