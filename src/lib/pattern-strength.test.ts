import { describe, expect, it } from 'vitest'
import { PATTERN_RULE_IDS, patternRules, transformPattern, type PatternOptions, type PatternRuleId } from './pattern'
import { analyzeStrength, evaluatePattern } from './strength'

const options: PatternOptions = {
  base: 'hamid', service: 'mail', count: 12, rules: PATTERN_RULE_IDS,
  replacementFrom: 'mi', replacementTo: 'M!', insertion: '~', prefix: 'pre', suffix: 'end',
  template: '{base}:{service}',
}
const expected: Record<PatternRuleId, string> = {
  case: 'Hamid', leet: 'h@m1d', numbers: 'h4m1d', symbols: 'h@m!d',
  affixes: 'prehamidend', digits: 'hamid42', punctuation: 'hamid!?', replace: 'haM!d',
  insert: 'ham~id', rearrange: 'ahmid', template: 'hamid:mail', service: 'hamid-mail',
}

describe('pattern transformations', () => {
  it.each(PATTERN_RULE_IDS)('implements the %s rule', (rule) => {
    expect(patternRules[rule].transform(options.base, options)).toContain(expected[rule])
  })

  it('combines rules without returning duplicates, unchanged values or an unbounded list', () => {
    const results = transformPattern(options)
    expect(results.some(({ applied }) => applied.length === 2)).toBe(true)
    expect(results).toHaveLength(new Set(results.map(({ value }) => value)).size)
    expect(results.length).toBeLessThanOrEqual(160)
    expect(results.some(({ value }) => value === options.base)).toBe(false)
    expect(transformPattern({ ...options, base: 'a'.repeat(64) }).every(({ value }) => [...value].length <= 128)).toBe(true)
  })

  it('validates input and treats replacement metacharacters literally', () => {
    expect(() => transformPattern({ ...options, base: ' ' })).toThrow()
    expect(() => transformPattern({ ...options, count: 1000 })).toThrow()
    expect(() => transformPattern({ ...options, base: 'a'.repeat(65) })).toThrow()
    expect(() => transformPattern({ ...options, template: '{service}' })).toThrow()
    expect(patternRules.replace.transform('axa', { ...options, replacementFrom: 'a', replacementTo: '$&' })).toEqual(['$&x$&'])
  })

  it('returns a ranked bounded list and applies a predictability ceiling', () => {
    const results = evaluatePattern(options)
    expect(results).toHaveLength(options.count)
    expect(results.some(({ value }) => value.includes('mail'))).toBe(true)
    expect(results.every(({ strength }) => strength.score <= 1 && strength.guesses <= 10_000)).toBe(true)
    expect(results.map(({ strength }) => strength.guesses)).toEqual(results.map(({ strength }) => strength.guesses).sort((a, b) => b - a))
  })
})

describe('local strength estimates', () => {
  it.each(['p@ssw0rd', 'password123', 'aaaaaaaaaaaaa', 'abcdef123456', 'qwertyuiop', 'football2020'])(
    'identifies %s as weak', (password) => {
      expect(analyzeStrength(password).score).toBeLessThan(3)
    },
  )
  it('estimates high guessability resistance for a random password and a long passphrase', () => {
    expect(analyzeStrength('v:Rn2^3d-Yk!c7c%kM5w').score).toBe(4)
    expect(analyzeStrength('velvet-scene-hollow-magic-settle-drama').score).toBe(4)
  })
  it('rejects empty and overlong input', () => {
    expect(() => analyzeStrength('')).toThrow()
    expect(() => analyzeStrength('x'.repeat(257))).toThrow()
  })
})
