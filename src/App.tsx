import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { Analyzer, PatternLab } from './components/Analysis'
import { Generator } from './components/Generator'
import { Icon } from './components/Icon'
import { PrivacyPage, SecurityCenter } from './components/Information'
import { analyticsAvailable, ANALYTICS_PREFERENCE, startAnalytics } from './lib/analytics'
import { getRoute, notFound, ORIGIN, routes } from './routes'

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
  const [navigation, setNavigation] = useState({ path: pathname, changed: false })
  const main = useRef<HTMLElement>(null)
  const route = getRoute(navigation.path)
  const isHome = route?.path === '/'
  const [theme, setTheme] = useState(getInitialTheme)
  const [consent, setConsent] = useState(() => readPreference(ANALYTICS_PREFERENCE) === 'enabled')

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#141719' : '#f6f6f1')
    savePreference(THEME_KEY, theme)
  }, [theme])

  useEffect(() => {
    if (consent && route) return startAnalytics(route.path)
  }, [consent, route])

  useEffect(() => {
    function restoreView() {
      setNavigation({ path: window.location.pathname, changed: true })
    }
    window.addEventListener('popstate', restoreView)
    return () => window.removeEventListener('popstate', restoreView)
  }, [])

  useLayoutEffect(() => {
    if (!navigation.changed) return
    const metadata = route ?? notFound
    document.title = `${metadata.title} | PassMorph`
    document.querySelector('meta[name="description"]')?.setAttribute('content', metadata.description)
    if (route) document.querySelector('link[rel="canonical"]')?.setAttribute('href', ORIGIN + route.path)
    window.scrollTo({ top: 0, behavior: 'instant' })
    main.current?.focus({ preventScroll: true })
  }, [navigation, route])

  function followInternalLink(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
      event.shiftKey || event.altKey || !(event.target instanceof Element)) return
    const link = event.target.closest('a[href]')
    if (!(link instanceof HTMLAnchorElement) || link.target || link.hasAttribute('download')) return
    const url = new URL(link.href)
    if (url.origin !== window.location.origin || url.search || url.hash || !getRoute(url.pathname)) return

    event.preventDefault()
    if (url.pathname === navigation.path) return
    window.history.pushState(null, '', url.pathname)
    setNavigation({ path: url.pathname, changed: true })
  }

  return <div className={isHome ? 'app-shell workbench-shell home-shell' : 'app-shell workbench-shell'}
    onClick={followInternalLink}>
    <a className="skip-link" href="#content">Skip to content</a>
    <header className="topbar">
      <a className="brand" href="/" aria-label="PassMorph home">
        <img className="brand-mark" src="/favicon.svg" width={36} height={36} alt="" /><span>pass<span>morph</span></span>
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
    <main id="content" tabIndex={-1} ref={main}>
      <div key={route?.path ?? navigation.path} className={navigation.changed ? 'workbench-view is-entering' : 'workbench-view'}>
        {isHome ? <h1>Password generator</h1> : <section className="hero inner-hero">
          <h1>{route?.title ?? notFound.title}</h1>
          <p className="hero-copy">{route?.description ?? notFound.description}</p>
        </section>}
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
      </div>
    </main>
    <footer className="footer">
      <span className="home-privacy"><Icon name="shield" /> Runs in your browser</span>
      <a href="https://github.com/hamidtech/PassMorph">GitHub ↗</a>
      {analyticsAvailable && <button type="button" className="secondary-button" aria-pressed={consent} aria-label="Optional analytics"
        onClick={() => {
          savePreference(ANALYTICS_PREFERENCE, consent ? 'disabled' : 'enabled')
          setConsent(!consent)
        }}>Analytics</button>}
    </footer>
  </div>
}

export default App
