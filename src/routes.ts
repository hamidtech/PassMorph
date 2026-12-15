export const ORIGIN = 'https://passmorph.hamidshelf.com'

export const routes = [
  { path: '/', nav: 'Generator', title: 'Password, passphrase and PIN generator', description: 'Generate random passwords, passphrases and PINs with Web Crypto. Free and private in your browser.' },
  { path: '/pattern-lab/', nav: 'Pattern Lab', title: 'Password Pattern Lab', description: 'Transform a word or phrase and see how easy the results may be to guess.' },
  { path: '/analyzer/', nav: 'Analyzer', title: 'Password strength analyzer', description: 'Check how easy a password is to guess. The check runs on your device.' },
  { path: '/security/', nav: 'Security Center', title: 'Security Center', description: 'Check whether an account or saved password appeared in a data breach.' },
  { path: '/privacy/', nav: 'Privacy', title: 'Privacy and browser verification', description: 'Learn where PassMorph processes your passwords and verify the network and storage behavior in Chrome DevTools.' },
] as const

export type PagePath = typeof routes[number]['path']
export const notFound = { title: 'Page not found', description: 'The requested PassMorph page could not be found.' }

export function getRoute(pathname: string) {
  const normalized = pathname.endsWith('/') ? pathname : pathname + '/'
  return routes.find(({ path }) => path === normalized)
}
