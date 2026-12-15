import { useState } from 'react'
import type { analyzeStrength, evaluatePattern, Strength } from '../lib/strength'
import { patternRules, PATTERN_RULE_IDS, type PatternOptions, type PatternRuleId } from '../lib/pattern'
import { useAnalysis } from '../lib/useAnalysis'
import { track } from '../lib/analytics'
import { NumberField, SecretField, SecretResult, Toggle } from './Controls'

function StrengthDetails({ strength }: { strength: Strength }) {
  return <div className="strength-details">
    <div className="panel-heading">
      <strong>{strength.label}</strong><span>{strength.score}/4</span>
    </div>
    <meter min={0} max={4} value={strength.score} low={2} high={3} optimum={4} aria-label="Strength score" />
    <dl>
      <div><dt>Length</dt><dd>{strength.length} characters</dd></div>
      <div><dt>Character types</dt><dd>{strength.characterTypes} of 4</dd></div>
      <div><dt>Offline estimate</dt><dd>{strength.offline}</dd></div>
      <div><dt>Rate-limited estimate</dt><dd>{strength.online}</dd></div>
    </dl>
    {strength.warning && <p>{strength.warning}</p>}
    {strength.suggestions.length > 0 && <ul>{strength.suggestions.map((suggestion) => <li key={suggestion}>{suggestion}</li>)}</ul>}
  </div>
}

function EstimateNote() {
  return <p className="helper">Approximate guessing times assume 10 billion guesses per second against a fast leaked hash or 100 guesses per hour on a rate-limited site. Actual times depend on the attacker and the service.</p>
}

export function Analyzer() {
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const analysis = useAnalysis<ReturnType<typeof analyzeStrength>>()
  return <section className="workspace generator-card analyzer-card" aria-label="Password analysis workspace">
    <form className="settings-panel settings-stack" onSubmit={(event) => {
      event.preventDefault()
      if (password) {
        analysis.run({ type: 'password', value: password })
        track('analyze_password')
      }
    }} autoComplete="off">
      <h2>Password to analyze</h2>
      <SecretField label="Password" value={password} onChange={(value) => {
        setPassword(value)
        analysis.clear()
      }} maxLength={256} visible={visible} />
      <Toggle checked={visible} onChange={setVisible}>Show password</Toggle>
      <button type="submit" className="primary-button" disabled={!password || analysis.pending}>
        {analysis.pending ? 'Analyzing…' : 'Analyze password'}
      </button>
      <button type="button" className="secondary-button" onClick={() => {
        setPassword('')
        setVisible(false)
        analysis.clear()
      }}>Clear password</button>
      <p className="status-message" role="status">{analysis.status}</p>
    </form>
    <div className="assessment-panel">
      <h2>Strength assessment</h2>
      {analysis.result ? <StrengthDetails strength={analysis.result} /> : <p className="empty-state">Enter a password to assess it locally.</p>}
      <EstimateNote />
    </div>
  </section>
}

const defaultPattern: PatternOptions = {
  base: '', service: '', count: 8, rules: ['case', 'numbers', 'symbols', 'leet', 'service'],
  replacementFrom: '', replacementTo: '', insertion: '', prefix: '', suffix: '', template: '',
}

export function PatternLab() {
  const [options, setOptions] = useState(defaultPattern)
  const [visible, setVisible] = useState(false)
  const [showInputs, setShowInputs] = useState(false)
  const analysis = useAnalysis<ReturnType<typeof evaluatePattern>>()
  function update<K extends keyof PatternOptions>(key: K, value: PatternOptions[K]) {
    setOptions((current) => ({ ...current, [key]: value }))
    analysis.clear()
  }
  function toggleRule(id: PatternRuleId, enabled: boolean) {
    update('rules', enabled ? [...options.rules, id] : options.rules.filter((rule) => rule !== id))
  }
  return <section className="workspace" aria-label="Pattern Lab workspace">
    <div className="notice">
      <strong>Pattern-derived passwords are predictable.</strong>
      <span>Names, service suffixes and common substitutions can be guessed. Use the <a href="/">random generator</a> for account credentials.</span>
    </div>
    <div className="generator-card analyzer-card">
      <form className="settings-panel settings-stack" autoComplete="off" onSubmit={(event) => {
        event.preventDefault()
        analysis.run({ type: 'pattern', options })
        track('transform_pattern')
      }}>
        <h2>Pattern and rules</h2>
        <SecretField label="Base pattern" value={options.base} onChange={(value) => update('base', value)}
          maxLength={64} visible={showInputs} hint="Try an example word, name or phrase." />
        <SecretField label="Service / Website Name (optional)" value={options.service}
          onChange={(value) => update('service', value)} maxLength={24} visible={showInputs} />
        <Toggle checked={showInputs} onChange={setShowInputs}>Show inputs</Toggle>
        <fieldset>
          <legend>Transformation rules</legend>
          <div className="character-options">
            {PATTERN_RULE_IDS.map((id) => <Toggle key={id} checked={options.rules.includes(id)}
              onChange={(enabled) => toggleRule(id, enabled)}>{patternRules[id].label}</Toggle>)}
          </div>
        </fieldset>
        {options.rules.includes('affixes') && <div className="field-grid">
          <SecretField label="Prefix" value={options.prefix} onChange={(value) => update('prefix', value)} maxLength={24} visible={showInputs} />
          <SecretField label="Suffix" value={options.suffix} onChange={(value) => update('suffix', value)} maxLength={24} visible={showInputs} />
        </div>}
        {options.rules.includes('replace') && <div className="field-grid">
          <SecretField label="Replace text" value={options.replacementFrom} onChange={(value) => update('replacementFrom', value)} maxLength={24} visible={showInputs} />
          <SecretField label="Replacement" value={options.replacementTo} onChange={(value) => update('replacementTo', value)} maxLength={24} visible={showInputs} />
        </div>}
        {options.rules.includes('insert') && <SecretField label="Insert in the middle" value={options.insertion}
          onChange={(value) => update('insertion', value)} maxLength={24} visible={showInputs} />}
        {options.rules.includes('template') && <SecretField label="Template" value={options.template}
          onChange={(value) => update('template', value)} maxLength={96} visible={showInputs}
          hint="Use {base} for the input and {service} for the optional service, e.g. {base}-{service}!" />}
        <NumberField label="Maximum suggestions" min={1} max={16} value={options.count} onChange={(value) => update('count', value)} />
        <button className="primary-button" type="submit" disabled={!options.base.trim() || !options.rules.length || analysis.pending}>
          {analysis.pending ? 'Evaluating…' : 'Generate variations'}
        </button>
        <button className="secondary-button" type="button" onClick={() => {
          setOptions(defaultPattern)
          setVisible(false)
          setShowInputs(false)
          analysis.clear()
        }}>Clear inputs and results</button>
        <p className="status-message" role="status">{analysis.status}</p>
      </form>
      <div className="assessment-panel">
        <div className="panel-heading"><h2>Pattern-derived suggestions</h2>
          {!!analysis.result?.length && <button type="button" className="secondary-button" onClick={() => setVisible(!visible)}>
            {visible ? 'Hide results' : 'Show results'}
          </button>}
        </div>
        {!analysis.result && <p className="empty-state">Variations and assessments will appear here.</p>}
        {analysis.result?.length === 0 && <p role="status">No unique variations matched these rules.</p>}
        {analysis.result?.map((candidate, index) => <article className="pattern-result" key={index}>
          <SecretResult value={candidate.value} label={`Variation ${index + 1}`} visible={visible} />
          <small>{candidate.applied.map((id) => patternRules[id].label).join(' · ')}</small>
          <details><summary>{candidate.strength.label} · {candidate.strength.score}/4 · Strength details</summary>
            <StrengthDetails strength={candidate.strength} />
          </details>
        </article>)}
        <EstimateNote />
      </div>
    </div>
  </section>
}
