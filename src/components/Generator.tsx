import { useState, type FormEvent } from 'react'
import { generatePassword, type PasswordOptions } from '../lib/password'
import { generatePassphrase, generatePin, type PassphraseOptions } from '../lib/passphrase'
import { uniqueSuggestions } from '../lib/random'
import { track } from '../lib/analytics'
import { Icon } from './Icon'
import { NumberField, SecretField, SecretResult, Toggle } from './Controls'

const defaultPassword: PasswordOptions = {
  length: 20, lowercase: true, uppercase: true, numbers: true, symbols: true, excludeAmbiguous: false,
}
const defaultPhrase: PassphraseOptions = {
  words: 6, separator: '-', capitalize: false, number: false, symbol: false,
}

const modes = { password: 'Password', passphrase: 'Passphrase', pin: 'PIN' } as const
type Mode = keyof typeof modes
interface Batch { id: number; mode: Mode; values: string[] }

export function Generator() {
  const [mode, setMode] = useState<Mode>('password')
  const [password, setPassword] = useState(defaultPassword)
  const [phrase, setPhrase] = useState(defaultPhrase)
  const [pin, setPin] = useState(6)
  const [count, setCount] = useState(3)
  const [visible, setVisible] = useState(true)
  const [separatorMode, setSeparatorMode] = useState('-')
  const [customSeparator, setCustomSeparator] = useState('')
  const [keepHistory, setKeepHistory] = useState(false)
  const [latest, setLatest] = useState<Batch>()
  const [history, setHistory] = useState<Batch[]>([])
  const [sequence, setSequence] = useState(1)
  const [status, setStatus] = useState('')

  function updatePassword<K extends keyof PasswordOptions>(key: K, value: PasswordOptions[K]) {
    setPassword((current) => ({ ...current, [key]: value }))
  }
  function updatePhrase<K extends keyof PassphraseOptions>(key: K, value: PassphraseOptions[K]) {
    setPhrase((current) => ({ ...current, [key]: value }))
  }

  function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      const values = uniqueSuggestions(count, () => {
        switch (mode) {
          case 'password': return generatePassword(password)
          case 'passphrase': return generatePassphrase({
            ...phrase, separator: separatorMode === 'custom' ? customSeparator : separatorMode,
          })
          case 'pin': return generatePin(pin)
        }
      })
      if (keepHistory && latest) setHistory([latest, ...history].slice(0, 5))
      setLatest({ id: sequence, mode, values })
      setSequence(sequence + 1)
      setStatus(values.length === count
        ? `Generated ${values.length} ${values.length === 1 ? 'result' : 'results'}.`
        : `Generated ${values.length} unique results within the retry limit.`)
      track(mode === 'pin' ? 'generate_pin' : mode === 'passphrase' ? 'generate_passphrase' : 'generate_password')
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Generation failed.')
    }
  }

  function clear() {
    setLatest(undefined)
    setHistory([])
    setStatus('Results and history cleared.')
  }

  return <section className="workspace" aria-label="Generator workspace">
    <div className="mode-picker" role="group" aria-label="Generator type">
      {Object.entries(modes).map(([key, label]) => (
        <button type="button" key={key} aria-pressed={mode === key} onClick={() => {
          setMode(key as Mode)
          setStatus('')
        }}>{label}</button>
      ))}
    </div>
    <div className="generator-card">
      <div className="password-output">
        <div className="panel-heading">
          <h2>Generated results</h2>
          {latest && <button type="button" className="secondary-button" onClick={() => setVisible(!visible)}>
            {visible ? 'Hide results' : 'Show results'}
          </button>}
        </div>
        {latest ? <div className="results-list" key={latest.id}>
          {latest.values.map((value, index) => <SecretResult key={index} value={value}
            label={`${modes[latest.mode]} ${index + 1}`} visible={visible} />)}
        </div> : <p className="empty-state">Your results will appear here.</p>}
        <div className="output-footer">
          <span className="generation-note"><Icon name="shield" /> Generated with Web Crypto</span>
          {(latest || history.length > 0) && <button className="secondary-button" type="button" onClick={clear}>Clear results</button>}
        </div>
        {history.length > 0 && <details className="history">
          <summary>Session history ({history.length})</summary>
          {history.map((batch) => <div className="history-batch" key={batch.id}>
            {batch.values.map((value, index) => <SecretResult key={index} value={value}
              label={`History batch ${batch.id}, ${modes[batch.mode]} ${index + 1}`} visible={visible} />)}
          </div>)}
        </details>}
      </div>
      <form className="settings-panel settings-stack" onSubmit={generate} autoComplete="off">
        <h2>{modes[mode]} settings</h2>
        {mode === 'password' && <>
          <label className="field range-field">Password length <span>{password.length}</span>
            <input type="range" min={4} max={128} value={password.length}
              onChange={(event) => updatePassword('length', event.target.valueAsNumber)} />
          </label>
          <div className="character-options">
            {([['lowercase', 'Lowercase'], ['uppercase', 'Uppercase'], ['numbers', 'Numbers'], ['symbols', 'Symbols']] as const)
              .map(([key, label]) => <Toggle key={key} checked={password[key]}
                onChange={(value) => updatePassword(key, value)}>{label}</Toggle>)}
          </div>
          <details className="option-details">
            <summary>Advanced password options</summary>
            <div className="settings-stack">
              <Toggle checked={password.excludeAmbiguous} onChange={(value) => updatePassword('excludeAmbiguous', value)}>
                Exclude ambiguous characters<small>I, l, 1, O, 0</small>
              </Toggle>
              <Toggle checked={!!password.excludeSimilar} onChange={(value) => updatePassword('excludeSimilar', value)}>
                Exclude similar-looking characters<small>Including B/8, S/5 and Z/2</small>
              </Toggle>
              <SecretField label="Extra characters" visible value={password.customCharacters ?? ''} maxLength={256}
                onChange={(value) => updatePassword('customCharacters', value)}
                hint="Add to enabled groups or turn them all off to use only this set." />
              <div className="field-grid">
                <NumberField label="Minimum numbers" min={0} max={password.length} value={password.minimumNumbers ?? 0}
                  onChange={(value) => updatePassword('minimumNumbers', value)} />
                <NumberField label="Minimum symbols" min={0} max={password.length} value={password.minimumSymbols ?? 0}
                  onChange={(value) => updatePassword('minimumSymbols', value)} />
              </div>
            </div>
          </details>
        </>}
        {mode === 'passphrase' && <>
          <div className="field-grid">
            <NumberField label="Words" min={3} max={12} value={phrase.words} onChange={(value) => updatePhrase('words', value)} />
            <div className="field"><label htmlFor="phrase-separator">Separator</label>
              <select id="phrase-separator" value={separatorMode} onChange={(event) => setSeparatorMode(event.target.value)}>
                <option value="-">Hyphen</option><option value=" ">Space</option><option value=".">Period</option>
                <option value="_">Underscore</option><option value="">None</option><option value="custom">Custom</option>
              </select>
            </div>
          </div>
          {separatorMode === 'custom' && <SecretField label="Custom separator" visible value={customSeparator}
            onChange={setCustomSeparator} maxLength={8} />}
          <Toggle checked={phrase.capitalize} onChange={(value) => updatePhrase('capitalize', value)}>Capitalize words</Toggle>
          <Toggle checked={phrase.number} onChange={(value) => updatePhrase('number', value)}>Include a number</Toggle>
          <Toggle checked={phrase.symbol} onChange={(value) => updatePhrase('symbol', value)}>Include a symbol</Toggle>
        </>}
        {mode === 'pin' && <>
          <NumberField label="PIN length" value={pin} min={4} max={16} onChange={setPin} />
          <p className="helper">Use PINs where the device or service limits guessing attempts.</p>
        </>}
        <NumberField label="Results per batch" value={count} min={1} max={20} onChange={setCount} />
        <Toggle checked={keepHistory} onChange={(value) => {
          setKeepHistory(value)
          if (!value) setHistory([])
        }}>Keep session history<small>Up to five prior batches, held in this page’s memory.</small></Toggle>
        <button className="primary-button" type="submit"><Icon name={latest ? 'refresh' : 'spark'} />
          {latest ? 'Regenerate' : 'Generate'} {modes[mode].toLowerCase()}</button>
        <p className="status-message" role="status">{status}</p>
      </form>
    </div>
  </section>
}
