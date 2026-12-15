import { useLayoutEffect, useState } from 'react'
import { generatePassword, type PasswordOptions } from './lib/password'

type Theme = 'light' | 'dark'

const THEME_KEY = 'passmorph-theme'

const DEFAULT_OPTIONS: PasswordOptions = {
  length: 20,
  lowercase: true,
  uppercase: true,
  numbers: true,
  symbols: true,
  excludeAmbiguous: false,
}

function getInitialTheme(): Theme {
  try {
    const saved = window.localStorage.getItem(THEME_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Storage may be unavailable; fall back to the operating-system preference.
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function Icon({ name }: { name: 'spark' | 'copy' | 'refresh' | 'sun' | 'moon' | 'shield' | 'check' }) {
  const common = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const }
  switch (name) {
    case 'spark':
      return <svg {...common}><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z" /></svg>
    case 'copy':
      return <svg {...common}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></svg>
    case 'refresh':
      return <svg {...common}><path d="M20 7v5h-5" /><path d="M4 17v-5h5" /><path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" /></svg>
    case 'sun':
      return <svg {...common}><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></svg>
    case 'moon':
      return <svg {...common}><path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" /></svg>
    case 'shield':
      return <svg {...common}><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></svg>
    case 'check':
      return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>
  }
}

function App() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [options, setOptions] = useState<PasswordOptions>(DEFAULT_OPTIONS)
  const [password, setPassword] = useState(() => generatePassword(DEFAULT_OPTIONS))
  const [message, setMessage] = useState('Generated locally in your browser.')
  const [copied, setCopied] = useState(false)

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      theme === 'dark' ? '#0d1220' : '#f5f7fb',
    )
    try {
      window.localStorage.setItem(THEME_KEY, theme)
    } catch {
      // Theme selection still works for this session when storage is unavailable.
    }
  }, [theme])

  function updateOption<K extends keyof PasswordOptions>(key: K, value: PasswordOptions[K]) {
    setOptions((current) => ({ ...current, [key]: value }))
  }

  function handleGenerate() {
    try {
      setPassword(generatePassword(options))
      setCopied(false)
      setMessage('A new password was generated locally.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to generate a password.')
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(password)
      setCopied(true)
      setMessage('Copied to clipboard. It was not sent anywhere.')
    } catch {
      setCopied(false)
      setMessage('Clipboard access was unavailable. Select and copy the password manually.')
    }
  }

  const enabledTypes = [
    options.lowercase && 'Lowercase',
    options.uppercase && 'Uppercase',
    options.numbers && 'Numbers',
    options.symbols && 'Symbols',
  ].filter(Boolean).length

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="PassMorph home">
          <span className="brand-mark"><Icon name="spark" /></span>
          <span>pass<span>morph</span></span>
        </a>
        <nav className="top-nav" aria-label="Main navigation">
          <a className="nav-link active" href="#generator">Generator</a>
          <span className="nav-link muted" aria-disabled="true">Pattern lab <small>Coming soon</small></span>
          <span className="nav-link muted" aria-disabled="true">Analyzer <small>Coming soon</small></span>
        </nav>
        <div className="top-actions">
          <span className="privacy-chip"><span className="status-dot" /> Private by design</span>
          <button className="theme-toggle" type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR PASSWORD WORKBENCH</div>
          <h1>Better passwords.<br /><span>Zero exposure.</span></h1>
          <p className="hero-copy">Create, shape, and understand stronger passwords with tools that keep your data where it belongs — with you.</p>
          <div className="hero-proof">
            <span><Icon name="shield" /> Runs in your browser</span>
            <span><Icon name="check" /> No account required</span>
            <span><Icon name="check" /> No password uploads</span>
          </div>
        </section>

        <section className="workspace" id="generator" aria-labelledby="generator-title">
          <div className="workspace-heading">
            <div>
              <div className="section-kicker">01 / GENERATE</div>
              <h2 id="generator-title">Create a strong password</h2>
              <p>Choose your character set and let secure randomness do the work.</p>
            </div>
            <span className="local-badge"><span className="status-dot" /> Local processing</span>
          </div>

          <div className="generator-card">
            <div className="password-output">
              <div className="output-label"><span>YOUR NEW PASSWORD</span><span className="output-length">{password.length} CHARACTERS</span></div>
              <div className="password-line">
                <output className="password-value" aria-live="polite">{password}</output>
                <button className="icon-button copy-button" type="button" onClick={handleCopy} aria-label="Copy password" title="Copy password">
                  {copied ? <Icon name="check" /> : <Icon name="copy" />}
                </button>
              </div>
              <div className="output-footer">
                <span className="generation-note"><Icon name="shield" /> Generated with Web Crypto</span>
                <button className="regenerate-button" type="button" onClick={handleGenerate}><Icon name="refresh" /> Generate new</button>
              </div>
            </div>

            <div className="settings-panel">
              <div className="settings-title"><h3>Customize</h3><span>{enabledTypes} types selected</span></div>
              <div className="length-control">
                <div className="control-heading"><label htmlFor="password-length">Password length</label><output htmlFor="password-length">{options.length}</output></div>
                <input id="password-length" type="range" min="8" max="64" value={options.length} onChange={(event) => updateOption('length', Number(event.target.value))} />
                <div className="range-labels"><span>8 characters</span><span>64 characters</span></div>
              </div>
              <div className="character-options">
                <label className="option-row"><span><b>Lowercase letters</b><small>a–z</small></span><input type="checkbox" checked={options.lowercase} onChange={(event) => updateOption('lowercase', event.target.checked)} /><i /></label>
                <label className="option-row"><span><b>Uppercase letters</b><small>A–Z</small></span><input type="checkbox" checked={options.uppercase} onChange={(event) => updateOption('uppercase', event.target.checked)} /><i /></label>
                <label className="option-row"><span><b>Numbers</b><small>0–9</small></span><input type="checkbox" checked={options.numbers} onChange={(event) => updateOption('numbers', event.target.checked)} /><i /></label>
                <label className="option-row"><span><b>Symbols</b><small>! @ # $ % &amp;</small></span><input type="checkbox" checked={options.symbols} onChange={(event) => updateOption('symbols', event.target.checked)} /><i /></label>
              </div>
              <label className="ambiguous-option">
                <input type="checkbox" checked={options.excludeAmbiguous} onChange={(event) => updateOption('excludeAmbiguous', event.target.checked)} />
                <span className="checkbox-visual" aria-hidden="true" />
                <span className="ambiguous-copy"><b>Exclude ambiguous characters</b><small>Remove I, l, 1, O and 0</small></span>
              </label>
              <button className="primary-button" type="button" onClick={handleGenerate}><Icon name="spark" /> Generate password</button>
              <p className="status-message" role="status">{message}</p>
            </div>
          </div>
        </section>

        <section className="principles" aria-label="Privacy principles">
          <article><span className="principle-icon"><Icon name="shield" /></span><div><h3>Your browser. Your secrets.</h3><p>Password generation happens on this device using the browser's cryptographic random number generator.</p></div></article>
          <article><span className="principle-icon"><Icon name="check" /></span><div><h3>No account. No database.</h3><p>PassMorph does not need an account or a server-side password store to generate a password.</p></div></article>
          <article><span className="principle-icon"><Icon name="spark" /></span><div><h3>More tools are coming.</h3><p>Pattern transformations and password analysis will join the workbench in upcoming releases.</p></div></article>
        </section>
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="/"><span className="brand-mark"><Icon name="spark" /></span><span>pass<span>morph</span></span></a>
        <span>Privacy-first password tools.</span>
        <span className="footer-version">EARLY ACCESS · 0.1.0</span>
      </footer>
    </div>
  )
}

export default App