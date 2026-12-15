import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { renderToString } from 'react-dom/server'
import App from './App'
import { notFound, ORIGIN, routes } from './routes'

await Promise.all([
  copyFile('LICENSE', 'dist/LICENSE.txt'),
  copyFile('NOTICE', 'dist/NOTICE.txt'),
])

const template = await readFile('dist/index.html', 'utf8')
const staged = process.env.PASSMORPH_PREVIEW === '1'
const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID ?? ''
const verification = import.meta.env.VITE_GOOGLE_SITE_VERIFICATION ?? ''
if (gaId && !/^G-[A-Z0-9]{4,20}$/.test(gaId)) throw new Error('Invalid GA4 measurement ID.')
if (verification && !/^[A-Za-z0-9_-]+$/.test(verification)) throw new Error('Invalid Google verification value.')

function escape(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
}

const policy = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; worker-src 'self'; frame-src 'self'; manifest-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'"

function page(title: string, description: string, path?: string) {
  const heading = title + ' | PassMorph'
  const url = path && ORIGIN + path
  const meta = [
    `<meta http-equiv="Content-Security-Policy" content="${policy}">`,
    `<title>${escape(heading)}</title>`,
    `<meta name="description" content="${escape(description)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="PassMorph">`,
    `<meta property="og:title" content="${escape(heading)}">`,
    `<meta property="og:description" content="${escape(description)}">`,
    `<meta property="og:image" content="${ORIGIN}/social.png">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escape(heading)}">`,
    `<meta name="twitter:description" content="${escape(description)}">`,
    `<meta name="twitter:image" content="${ORIGIN}/social.png">`,
  ]
  if (url) meta.push(`<link rel="canonical" href="${url}">`, `<meta property="og:url" content="${url}">`)
  if (!url || staged) meta.push('<meta name="robots" content="noindex">')
  if (path === '/' && verification && !staged) meta.push(`<meta name="google-site-verification" content="${verification}">`)
  if (path === '/') {
    meta.push(`<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'PassMorph',
      url: ORIGIN + '/',
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Web browser',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    })}</script>`)
  }
  return template.replace('<!-- page metadata -->', () => meta.join('\n    '))
    .replace('<div id="root"></div>', () => `<div id="root">${renderToString(<App pathname={path ?? '/404'} staticMarkup />)}</div>`)
}

for (const { title, description, path } of routes) {
  const directory = 'dist' + path
  await mkdir(directory, { recursive: true })
  await writeFile(directory + 'index.html', page(title, description, path))
}
await writeFile('dist/404.html', page(notFound.title, notFound.description))
if (staged) {
  const headers = await readFile('dist/_headers', 'utf8')
  await writeFile('dist/_headers', headers.replace('/*\n', '/*\n  X-Robots-Tag: noindex\n'))
}
await writeFile('dist/robots.txt', staged ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`)
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(({ path }) => `  <url><loc>${ORIGIN + path}</loc></url>`).join('\n')}\n</urlset>\n`)

if (gaId) {
  await mkdir('dist/analytics-frame', { recursive: true })
  await writeFile('dist/analytics-frame/index.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Analytics</title>
<meta name="robots" content="noindex">
<meta name="referrer" content="no-referrer">
<meta name="measurement-id" content="${gaId}">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' https://www.googletagmanager.com; connect-src https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com; img-src https://*.google-analytics.com https://www.googletagmanager.com; base-uri 'none'; form-action 'none'">
<script defer src="/analytics-frame.js"></script></head><body></body></html>`)
}
