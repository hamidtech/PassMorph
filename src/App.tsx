import { useEffect, useLayoutEffect, useState } from 'react'
import { Analyzer, PatternLab } from './components/Analysis'
import { Generator } from './components/Generator'
import { Icon } from './components/Icon'
import { PrivacyPage, SecurityCenter } from './components/Information'
import { analyticsAvailable, ANALYTICS_PREFERENCE, startAnalytics } from './lib/analytics'
import { getRoute, notFound, routes } from './routes'

type Theme = 'light' | 'dark'
const THEME_KEY = 'passmorph-theme'

function readPreference(key: string) {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function savePreference(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Preferences remain usable in memory.
  }
}

function getInitialTheme(): Theme {
  const saved = readPreference(THEME_KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function App({ pathname, staticMarkup = false }: { pathname: string; staticMarkup?: boolean }) {
  const route = getRoute(pathname)
  const [theme, setTheme] = useState(getInitialTheme)
  const [consent, setConsent] = useState(() => readPreference(ANALYTICS_PREFERENCE) === 'enabled')

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0d1220' : '#f5f7fb')
    savePreference(THEME_KEY, theme)
  }, [theme])

  useEffect(() => {
    if (consent && route) return startAnalytics(route.path)
  }, [consent, route])

  return <div className="app-shell">
    <a className="skip-link" href="#content">Skip to content</a>
    <header className="topbar">
      <a className="brand" href="/" aria-label="PassMorph home">
        <span className="brand-mark"><Icon name="spark" /></span><span>pass<span>morph</span></span>
      </a>
      <nav className="top-nav" aria-label="Main navigation">
        {routes.map(({ path, nav }) => <a key={path} className="nav-link"
          href={path} aria-current={route?.path === path ? 'page' : undefined}>{nav}</a>)}
      </nav>
      <div className="top-actions">
        <button className="theme-toggle" type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        </button>
      </div>
    </header>
    <main id="content" tabIndex={-1}>
      <section className={route?.path === '/' ? 'hero' : 'hero inner-hero'}>
        <h1>{route?.path === '/' ? <>Password <span>generator</span></> : route?.title ?? notFound.title}</h1>
        <p className="hero-copy">{route?.description ?? notFound.description}</p>
        {route?.path === '/' && <div className="hero-proof">
          <span><Icon name="shield" /> Runs in your browser</span>
          <span><Icon name="check" /> Free and open source</span>
        </div>}
      </section>
      {route && route.path !== '/security/' && route.path !== '/privacy/' && (
        <fieldset disabled={staticMarkup}>
          {route.path === '/' && <Generator />}
          {route.path === '/pattern-lab/' && <PatternLab />}
          {route.path === '/analyzer/' && <Analyzer />}
        </fieldset>
      )}
      {route?.path === '/security/' && <SecurityCenter />}
      {route?.path === '/privacy/' && <PrivacyPage />}
      {!route && <div className="workspace information-card"><a className="secondary-button" href="/">Back to the generator</a></div>}
    </main>
    <footer className="footer">
      <a className="brand footer-brand" href="/"><span className="brand-mark"><Icon name="spark" /></span><span>pass<span>morph</span></span></a>
      <a href="https://github.com/hamidtech/PassMorph">Source on GitHub ↗</a>
      {analyticsAvailable && <button type="button" className="secondary-button" aria-pressed={consent}
        onClick={() => {
          savePreference(ANALYTICS_PREFERENCE, consent ? 'disabled' : 'enabled')
          setConsent(!consent)
        }}>Optional analytics</button>}
    </footer>
  </div>
}

export default App
