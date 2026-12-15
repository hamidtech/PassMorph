import { ZxcvbnFactory } from '@zxcvbn-ts/core'
import { adjacencyGraphs, dictionary as common } from '@zxcvbn-ts/language-common'
import { dictionary as english, translations } from '@zxcvbn-ts/language-en'
import { transformPattern, type PatternOptions } from './pattern'

const labels = ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'] as const
const MAX_LENGTH = 256
const OFFLINE_GUESSES_PER_SECOND = 1e10
const ONLINE_GUESSES_PER_HOUR = 100
const engine = new ZxcvbnFactory({
  translations,
  graphs: { qwerty: adjacencyGraphs.qwerty, keypad: adjacencyGraphs.keypad },
  dictionary: {
    ...common,
    'commonWords-en': english['commonWords-en'],
    'firstnames-en': english['firstnames-en'],
    'lastnames-en': english['lastnames-en'],
  },
  maxLength: MAX_LENGTH,
})

export interface Strength {
  score: number
  label: string
  guesses: number
  offline: string
  online: string
  warning: string
  suggestions: string[]
  length: number
  characterTypes: number
}

function duration(seconds: number): string {
  if (seconds < 1) return '< 1 second'
  const units = [['year', 31536000], ['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1]] as const
  const [unit, size] = units.find(([, size]) => seconds >= size) ?? units[4]
  const count = Math.round(seconds / size)
  if (unit === 'year' && count > 9999) return '> 10,000 years'
  return `${count.toLocaleString('en-US')} ${unit}${count === 1 ? '' : 's'}`
}

export function analyzeStrength(password: string, pattern?: { knownInputs: string[]; guessLimit: number }): Strength {
  if (!password || password.length > MAX_LENGTH) throw new RangeError('Enter between 1 and 256 characters.')
  const estimate = engine.check(password, pattern?.knownInputs)
  const guesses = pattern ? Math.min(estimate.guesses, pattern.guessLimit) : estimate.guesses
  const score = pattern ? Math.min(estimate.score, guesses < 1000 ? 0 : 1) : estimate.score
  const warning = pattern
    ? 'Predictable transformation. Its base, service name, or rule may be known to someone guessing the password.'
    : estimate.feedback.warning || (
      estimate.score < 3 ? 'This password falls within a relatively small set of guesses.' : ''
    )
  const suggestions = pattern
    ? ['Use a unique random password or passphrase for the account.']
    : estimate.feedback.suggestions

  return {
    score,
    label: labels[score],
    guesses,
    offline: duration(guesses / OFFLINE_GUESSES_PER_SECOND),
    online: duration(guesses * 3600 / ONLINE_GUESSES_PER_HOUR),
    warning,
    suggestions,
    length: [...password].length,
    characterTypes: [/\p{Ll}/u, /\p{Lu}/u, /\p{N}/u, /[\p{P}\p{S}]/u]
      .filter((category) => category.test(password)).length,
  }
}

export function evaluatePattern(options: PatternOptions) {
  const candidates = transformPattern(options)
  const familyCount = Math.max(1, new Set(options.rules).size)
  const guessLimit = Math.min(10_000, familyCount * familyCount * 36)
  const knownInputs = [options.base.trim(), options.service.trim()].filter(Boolean)
  // Select a varied sample across rule families, keeping the dictionary work bounded.
  const groups = new Map<string, typeof candidates>()
  for (const candidate of candidates) {
    const key = candidate.applied.join(',')
    const group = groups.get(key) ?? []
    group.push(candidate)
    groups.set(key, group)
  }
  const sample = [...groups.values()].flatMap((group) => group[0]).slice(0, 32)
  if (sample.length < options.count) {
    for (const candidate of candidates) {
      if (!sample.includes(candidate)) sample.push(candidate)
      if (sample.length === options.count) break
    }
  }
  return sample.map((candidate) => ({
    ...candidate,
    strength: analyzeStrength(candidate.value, { knownInputs, guessLimit }),
  })).sort((left, right) =>
    right.strength.guesses - left.strength.guesses || left.applied.length - right.applied.length)
    .slice(0, options.count)
}
