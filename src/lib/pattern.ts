export interface PatternOptions {
  base: string
  service: string
  count: number
  rules: readonly PatternRuleId[]
  replacementFrom: string
  replacementTo: string
  insertion: string
  prefix: string
  suffix: string
  template: string
}

const letterToNumber: Readonly<Record<string, string>> = { a: '4', e: '3', i: '1', o: '0', s: '5', t: '7', g: '9' }
const letterToSymbol: Readonly<Record<string, string>> = { a: '@', i: '!', s: '$' }

function substitute(value: string, map: Readonly<Record<string, string>>): string[] {
  const characters = Array.from(value)
  const all = characters.map((character) => map[character.toLowerCase()] ?? character).join('')
  return [all, ...characters.flatMap((character, index) => {
    const replacement = map[character.toLowerCase()]
    if (replacement === undefined) return []
    const edited = [...characters]
    edited[index] = replacement
    return [edited.join('')]
  })]
}

function titleCase(value: string): string {
  return value.replace(/(^|\s)(\p{L})/gu, (_, space: string, character: string) => space + character.toUpperCase())
}

type Transform = (value: string, options: PatternOptions) => string[]
export const patternRules = {
  case: { label: 'Letter case', transform: (s) => [titleCase(s), s.toUpperCase(), s.toLowerCase()] },
  numbers: { label: 'Letter → number', transform: (s) => substitute(s, letterToNumber) },
  symbols: { label: 'Letter → symbol', transform: (s) => substitute(s, letterToSymbol) },
  leet: { label: 'Mixed leetspeak', transform: (s) => substitute(s, { ...letterToNumber, ...letterToSymbol, i: '1' }) },
  affixes: { label: 'Prefix and suffix', transform: (s, { prefix, suffix }) => [
    prefix + s + suffix, prefix + s, s + suffix,
  ] },
  digits: { label: 'Numeric combinations', transform: (s) => [s + '42', '7' + s, s + '07'] },
  punctuation: { label: 'Symbol combinations', transform: (s) => [s + '!?', '#' + s, '[' + s + ']'] },
  replace: { label: 'Custom replacement', transform: (s, { replacementFrom, replacementTo }) =>
    replacementFrom ? [s.replaceAll(replacementFrom, () => replacementTo)] : [] },
  insert: { label: 'Custom insertion', transform: (s, { insertion }) => {
    const chars = [...s]
    const midpoint = Math.ceil(chars.length / 2)
    return insertion && chars.length > 1
      ? [chars.slice(0, midpoint).join('') + insertion + chars.slice(midpoint).join('')]
      : []
  } },
  rearrange: { label: 'Adjacent swap', transform: (s) => {
    const chars = [...s]
    if (chars.length < 2) return []
    return [[chars[1], chars[0], ...chars.slice(2)].join(''),
      [...chars.slice(0, -2), chars.at(-1), chars.at(-2)].join('')]
  } },
  template: { label: 'Custom template', transform: (s, { template, service }) => template ? [
    template.replace(/\{(base|service)\}/g, (whole, name: string) =>
      name === 'base' ? s : name === 'service' ? service : whole),
  ] : [] },
  service: { label: 'Service name', transform: (s, { service }) => service ? [
    s + '-' + service, service + '-' + s,
  ] : [] },
} satisfies Record<string, { label: string; transform: Transform }>
export type PatternRuleId = keyof typeof patternRules
export const PATTERN_RULE_IDS = Object.keys(patternRules) as PatternRuleId[]

export interface PatternVariant {
  value: string
  applied: PatternRuleId[]
}

const MAX_CANDIDATES = 160
const RULE_WIDTH = 6

export function transformPattern(options: PatternOptions): PatternVariant[] {
  const base = options.base.trim()
  if (!base || [...base].length > 64 || /\p{C}/u.test(base)) {
    throw new RangeError('Enter a base pattern of 1 to 64 visible characters.')
  }
  for (const value of [options.service, options.prefix, options.suffix, options.insertion, options.replacementFrom, options.replacementTo]) {
    if ([...value].length > 24 || /\p{C}/u.test(value)) throw new RangeError('Rule inputs are limited to 24 visible characters.')
  }
  if ([...options.template].length > 96 || /\p{C}/u.test(options.template)) {
    throw new RangeError('Use a template of up to 96 visible characters.')
  }
  if (options.rules.includes('template') && options.template && !options.template.includes('{base}')) {
    throw new Error('Include {base} in the custom template.')
  }
  if (!Number.isInteger(options.count) || options.count < 1 || options.count > 16) {
    throw new RangeError('Choose between 1 and 16 suggestions.')
  }

  const rules = [...new Set(options.rules)]
  const seen = new Set([base])
  const results: PatternVariant[] = []
  function apply(variant: PatternVariant, id: PatternRuleId) {
    if (variant.applied.includes(id)) return
    for (const value of patternRules[id].transform(variant.value, options).slice(0, RULE_WIDTH)) {
      if (!value.trim() || [...value].length > 128 || seen.has(value) || results.length >= MAX_CANDIDATES) continue
      seen.add(value)
      results.push({ value, applied: [...variant.applied, id] })
    }
  }
  for (const rule of rules) apply({ value: base, applied: [] }, rule)
  // Reserve room for all single-rule families before combining them.
  for (const variant of [...results]) {
    for (const rule of rules) apply(variant, rule)
    if (results.length >= MAX_CANDIDATES) break
  }
  return results
}
