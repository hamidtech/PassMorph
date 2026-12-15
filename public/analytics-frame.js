// Runs in a sandboxed, opaque-origin frame. The parent sends only fixed event names and routes.
const events = new Set([
  'page_view', 'generate_password', 'generate_pin', 'generate_passphrase', 'transform_pattern', 'analyze_password',
])
const routes = new Set(['/', '/pattern-lab/', '/analyzer/', '/security/', '/privacy/'])
const id = document.querySelector('meta[name="measurement-id"]').content
const origin = new URL(document.URL).origin

if (window.parent !== window && /^[G]-[A-Z0-9]{4,20}$/.test(id)) {
  window.dataLayer = []
  function gtag() {
    window.dataLayer.push(arguments)
  }
  const tag = document.createElement('script')
  tag.async = true
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id)
  document.head.append(tag)
  gtag('js', new Date())

  let configured = false
  window.addEventListener('message', ({ source, origin: sender, data }) => {
    if (source !== window.parent || sender !== origin || !events.has(data?.name) || !routes.has(data?.page)) return
    const pageLocation = origin + data.page
    if (!configured) {
      configured = true
      gtag('config', id, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        page_location: pageLocation,
        page_referrer: '',
      })
    }
    gtag('event', data.name, { page_location: pageLocation, page_referrer: '' })
  })
  window.parent.postMessage('passmorph-ready', origin)
}
