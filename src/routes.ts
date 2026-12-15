export const ORIGIN = 'https://passmorph.hamidshelf.com'

export const routes = [
  { path: '/', nav: 'Generator', title: 'Password, passphrase and PIN generator', description: 'Generate random passwords, passphrases and PINs with Web Crypto. Free and private in your browser.' },
  { path: '/pattern-lab/', nav: 'Pattern Lab', title: 'Password Pattern Lab', description: 'Explore how letter changes, custom rules and service names shape passwords. See what makes these patterns predictable.' },
  { path: '/analyzer/', nav: 'Analyzer', title: 'Password strength analyzer', description: 'Evaluate guessability and understand common password weaknesses with a browser-only password strength estimator.' },
  { path: '/security/', nav: 'Security Center', title: 'Security Center', description: 'Find independent resources for checking whether your accounts or saved credentials may have appeared in a data breach.' },
  { path: '/privacy/', nav: 'Privacy', title: 'Privacy and browser verification', description: 'Learn where PassMorph processes your passwords and verify the network and storage behavior in Chrome DevTools.' },
] as const

export type PagePath = typeof routes[number]['path']
export const notFound = { title: 'Page not found', description: 'The requested PassMorph page could not be found.' }

export function getRoute(pathname: string) {
  const normalized = pathname.endsWith('/') ? pathname : pathname + '/'
  return routes.find(({ path }) => path === normalized)
}
