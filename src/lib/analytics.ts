import type { PagePath } from '../routes'

export const analyticsAvailable = /^G-[A-Z0-9]{4,20}$/.test(import.meta.env.VITE_GA_MEASUREMENT_ID ?? '')
export const ANALYTICS_PREFERENCE = 'passmorph-analytics'

type Feature = 'generate_password' | 'generate_pin' | 'generate_passphrase' | 'transform_pattern' | 'analyze_password'
let send: ((name: Feature | 'page_view') => void) | undefined

export function track(name: Feature) {
  send?.(name)
}

export function startAnalytics(page: PagePath) {
  if (!analyticsAvailable) return
  const frame = document.createElement('iframe')
  frame.hidden = true
  frame.title = 'Optional anonymous usage analytics'
  frame.referrerPolicy = 'no-referrer'
  frame.setAttribute('sandbox', 'allow-scripts')
  let ready = false
  const pending: Feature[] = []
  function onReady(event: MessageEvent) {
    if (ready || event.source !== frame.contentWindow || event.origin !== 'null' || event.data !== 'passmorph-ready') return
    ready = true
    send?.('page_view')
    for (const name of pending.splice(0)) send?.(name)
  }
  window.addEventListener('message', onReady)
  send = (name) => {
    if (ready) frame.contentWindow?.postMessage({ name, page }, '*')
    else if (name !== 'page_view' && pending.length < 20) pending.push(name)
  }
  frame.src = '/analytics-frame/'
  document.body.append(frame)
  return () => {
    send = undefined
    window.removeEventListener('message', onReady)
    frame.remove()
  }
}
