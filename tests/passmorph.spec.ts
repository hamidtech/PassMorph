import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

async function open(page: Page, path = '/') {
  const response = await page.goto(path)
  expect(response?.status()).toBe(200)
  await expect(page.locator('main h1')).toBeVisible()
}

test('generates, hides, copies, retains, and clears password batches', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await open(page)
  await page.getByRole('button', { name: 'Options', exact: true }).click()
  await page.getByRole('checkbox', { name: /keep session history/i }).check()
  await page.getByRole('button', { name: 'Done', exact: true }).click()
  await page.getByRole('button', { name: 'Generate password', exact: true }).click()
  const displayed = page.locator('.password-value').first()
  const secret = await displayed.innerText()
  expect(secret).toHaveLength(20)
  await page.getByRole('button', { name: 'Hide results' }).click()
  await expect(displayed).not.toHaveText(secret)
  await page.getByRole('button', { name: 'Copy password 1', exact: true }).click()
  await expect(page.getByText('Copied to clipboard.')).toBeVisible()
  // The application cannot read the clipboard under its Permissions-Policy.
  await page.getByRole('button', { name: 'Regenerate password', exact: true }).click()
  await page.getByRole('button', { name: 'Show results' }).click()
  await page.getByRole('button', { name: 'Results & history' }).click()
  await page.getByText('Session history (1)').click()
  await expect(page.locator('.history .password-value').first()).toHaveText(secret)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Results & history' })).toBeFocused()
  await page.getByRole('button', { name: 'Clear results' }).click()
  await expect(page.getByText('Results and history cleared.')).toBeVisible()
  await expect(page.locator('.password-value')).toHaveCount(0)
})

test('supports passphrase and PIN modes, and shows generator validation errors', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'Passphrase', exact: true }).click()
  await page.getByLabel('Words', { exact: true }).fill('5')
  await page.getByLabel('Separator', { exact: true }).selectOption('custom')
  await page.getByLabel('Custom separator').fill('::')
  await page.getByRole('button', { name: 'Generate passphrase', exact: true }).click()
  expect((await page.locator('.password-value').first().innerText()).split('::')).toHaveLength(5)
  await page.getByRole('button', { name: 'PIN', exact: true }).click()
  await page.getByLabel('PIN length').fill('8')
  await page.getByRole('button', { name: /regenerate pin/i }).click()
  await expect(page.locator('.password-value').first()).toHaveText(/^\d{8}$/)
  await page.getByRole('button', { name: 'Password', exact: true }).click()
  for (const label of ['Lowercase', 'Uppercase', 'Numbers', 'Symbols']) {
    await page.getByRole('checkbox', { name: label, exact: true }).uncheck()
  }
  await page.getByRole('button', { name: 'Regenerate password', exact: true }).click()
  await expect(page.getByText('Select at least one character type.')).toBeVisible()
})

test('keeps the generator and footer in one viewport while batches open separately', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await open(page)

  async function fitsViewport() {
    const size = await page.evaluate(() => ({
      bottom: Math.ceil(document.querySelector('footer')!.getBoundingClientRect().bottom),
      height: window.innerHeight,
      contentHeight: document.documentElement.scrollHeight,
      contentWidth: document.documentElement.scrollWidth,
      width: window.innerWidth,
    }))
    expect(size.bottom).toBeLessThanOrEqual(size.height)
    expect(size.contentHeight).toBeLessThanOrEqual(size.height)
    expect(size.contentWidth).toBeLessThanOrEqual(size.width)
  }

  await fitsViewport()
  await page.setViewportSize({ width: 320, height: 568 })
  await fitsViewport()
  await page.getByRole('button', { name: 'Options', exact: true }).click()
  await page.getByLabel('Results per batch').fill('20')
  await page.getByRole('button', { name: 'Done', exact: true }).click()
  await page.getByRole('button', { name: 'Generate password', exact: true }).click()
  await fitsViewport()
  await page.getByRole('button', { name: 'All 20 results' }).click()
  await expect(page.getByRole('dialog').locator('.secret-result')).toHaveCount(20)
  await page.keyboard.press('Escape')
  await fitsViewport()
  await page.getByRole('button', { name: 'Passphrase', exact: true }).click()
  await page.getByLabel('Separator', { exact: true }).selectOption('custom')
  await fitsViewport()
  await page.getByRole('button', { name: 'PIN', exact: true }).click()
  await fitsViewport()
})

test('scores and clears a weak password in the analyzer', async ({ page }) => {
  await open(page, '/analyzer/')
  await page.getByLabel('Password', { exact: true }).fill('password123')
  await page.getByRole('button', { name: 'Analyze password' }).click()
  await expect(page.getByRole('meter')).toBeVisible()
  await expect(page.getByText('Offline estimate')).toBeVisible()
  await expect(page.locator('meter')).toHaveAttribute('value', /^[01]$/)
  await page.getByRole('button', { name: 'Clear password' }).click()
  await expect(page.getByRole('meter')).toHaveCount(0)
  await expect(page.getByLabel('Password', { exact: true })).toHaveValue('')
})

test('keeps generator, pattern and analyzer values out of network requests, stores and logs', async ({ page }) => {
  const requests: { url: string; payload: string | null; headers: string }[] = []
  const messages: string[] = []
  page.context().on('request', (request) => requests.push({
    url: request.url(), payload: request.postData(), headers: JSON.stringify(request.headers()),
  }))
  page.on('console', (message) => messages.push(message.text()))
  page.on('pageerror', (error) => messages.push(error.message))
  await open(page)
  await page.getByRole('button', { name: 'Generate password', exact: true }).click()
  const password = await page.locator('.password-value').first().innerText()
  await page.getByRole('link', { name: 'Pattern Lab' }).click()
  const base = 'PmSentinelXword'
  const service = 'PmSentinelService'
  await page.getByLabel('Base pattern').fill(base)
  await page.getByLabel('Service / Website Name (optional)').fill(service)
  await page.getByRole('button', { name: 'Generate variations' }).click()
  await expect(page.locator('.pattern-result')).toHaveCount(8)
  await page.getByRole('button', { name: 'Show results' }).click()
  await expect(page.locator('.pattern-result .password-value').first()).not.toHaveText('••••••••••••')
  const variant = await page.locator('.pattern-result .password-value').first().innerText()
  await page.reload()
  await expect(page.getByLabel('Base pattern')).toHaveValue('')
  await page.getByRole('link', { name: 'Analyzer' }).click()
  const check = 'PmSecretAnalysis#22'
  await page.getByLabel('Password', { exact: true }).fill(check)
  await page.getByRole('button', { name: 'Analyze password' }).click()
  await expect(page.getByRole('meter')).toBeVisible()
  const browserData = await page.evaluate(async () => ({
    local: Object.entries(localStorage), session: Object.entries(sessionStorage),
    databases: await indexedDB.databases(), cookies: document.cookie, caches: await caches.keys(),
  }))
  expect(browserData).toEqual({
    local: [['passmorph-theme', expect.stringMatching(/^(dark|light)$/)]],
    session: [], databases: [], cookies: '', caches: [],
  })
  expect(new Set(requests.map(({ url }) => new URL(url).origin))).toEqual(new Set([new URL(page.url()).origin]))
  for (const secret of [password, base, service, variant, check]) {
    const footprint = JSON.stringify({ requests, messages, browserData })
    expect(footprint).not.toContain(secret)
    expect(footprint).not.toContain(encodeURIComponent(secret))
  }
})

test('prerendered pages expose canonical metadata, valid navigation and HTTP 404', async ({ page, request }) => {
  for (const path of ['/', '/pattern-lab/', '/analyzer/', '/security/', '/privacy/']) {
    const response = await request.get(path)
    expect(response.status()).toBe(200)
    const html = await response.text()
    expect(html).toContain('<h1>')
    expect(html).toContain('href="https://passmorph.hamidshelf.com' + path + '"')
  }
  await open(page)
  await expect(page.locator('.brand-mark')).toHaveAttribute('src', '/favicon.svg')
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.svg')
  const notice = await request.get('/NOTICE.txt')
  expect(notice.status()).toBe(200)
  expect(await notice.text()).toContain('Hamid Jamali')
  const license = await request.get('/LICENSE.txt')
  expect(license.status()).toBe(200)
  expect(await license.text()).toContain('Apache License')
  const missing = await page.goto('/definitely-missing/')
  expect(missing?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  await open(page, '/security/')
  for (const [name, url] of [
    ['Have I Been Pwned', 'https://haveibeenpwned.com/'],
    ['Mozilla Monitor', 'https://monitor.mozilla.org/'],
    ['Google Password Checkup', 'https://passwords.google.com/checkup'],
    ['Leakfa', 'https://leakfa.com/'],
  ]) {
    const link = page.getByRole('link', { name: new RegExp(name) })
    await expect(link).toHaveAttribute('href', url)
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  }
})

test('waits for the browser app before enabling prerendered form fields', async ({ page }) => {
  let release: () => void = () => undefined
  const waitForRelease = new Promise<void>((resolve) => { release = resolve })
  await page.route('**/assets/index-*.js', async (route) => {
    await waitForRelease
    await route.continue()
  })
  try {
    await page.goto('/pattern-lab/', { waitUntil: 'commit' })
    await expect(page.getByLabel('Base pattern')).toBeDisabled()
  } finally {
    release()
  }
  await expect(page.getByLabel('Base pattern')).toBeEnabled()
})

test('supports keyboard navigation, persisted themes, and mobile layouts', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await page.emulateMedia({ colorScheme: 'light' })
  await open(page)
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  await page.getByRole('button', { name: 'Switch to dark theme' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'Switch to light theme' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  for (const name of ['Pattern Lab', 'Analyzer', 'Security Center', 'Privacy', 'Generator']) {
    await page.getByRole('navigation').getByRole('link', { name, exact: true }).click()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  }
})

test('switches workbench views without reloading and paints the whole dark viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1100 })
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await open(page, '/analyzer/')
  const timeOrigin = await page.evaluate(() => performance.timeOrigin)
  const nav = page.getByRole('navigation', { name: 'Main navigation' })
  const surface = await page.evaluate(() => ({
    root: getComputedStyle(document.documentElement).backgroundColor,
    body: getComputedStyle(document.body).backgroundColor,
    footer: Math.ceil(document.querySelector('footer')!.getBoundingClientRect().bottom),
    viewport: window.innerHeight,
  }))
  expect(surface.root).toBe(surface.body)
  expect(surface.footer).toBe(surface.viewport)

  await page.getByLabel('Password', { exact: true }).fill('throwaway-test-value')
  await nav.getByRole('link', { name: 'Pattern Lab' }).click()
  await expect(page).toHaveURL(/\/pattern-lab\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Password Pattern Lab')
  await expect(page.getByRole('main')).toBeFocused()
  expect(await page.locator('.workbench-view').evaluate((view) => getComputedStyle(view).animationName)).toBe('none')
  await page.goBack()
  await expect(page.getByLabel('Password', { exact: true })).toHaveValue('')
  await expect(nav.getByRole('link', { name: 'Analyzer' })).toHaveAttribute('aria-current', 'page')
  await page.goForward()
  await expect(page).toHaveTitle(/Pattern Lab/)
  await nav.getByRole('link', { name: 'Privacy' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy and browser verification')
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(timeOrigin)
})

for (const theme of ['light', 'dark'] as const) {
  test(`has no automated WCAG A/AA violations in ${theme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme })
    for (const path of ['/', '/pattern-lab/', '/analyzer/', '/security/', '/privacy/']) {
      await open(page, path)
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
      expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })), path).toEqual([])
    }
  })
}

test('limits optional analytics to fixed events in an isolated frame', async ({ page }) => {
  const events: unknown[][] = []
  await page.context().route('https://www.googletagmanager.com/gtag/js**', async (route) => {
    await route.fulfill({ contentType: 'application/javascript', body: `
      window.setInterval(() => window.parent.postMessage({
        mockTag: window.dataLayer.map((entry) => [...entry]),
        canReadParent: (() => { try { return !!window.parent.document; } catch { return false; } })()
      }, '*'), 40)
    ` })
  })
  await page.exposeFunction('reportAnalytics', (entry: { mockTag: unknown[][]; canReadParent: boolean }) => {
    expect(entry.canReadParent).toBe(false)
    events.splice(0, events.length, ...entry.mockTag)
  })
  await page.addInitScript(() => {
    window.addEventListener('message', ({ data }) => {
      if (data?.mockTag) (window as unknown as { reportAnalytics: (data: unknown) => void }).reportAnalytics(data)
    })
  })
  await open(page, '/analyzer/')
  const toggle = page.getByRole('button', { name: 'Optional analytics' })
  test.skip(!await toggle.count(), 'Build with a test GA measurement ID to exercise the adapter')
  await expect(page.locator('iframe')).toHaveCount(0)
  await toggle.click()
  await expect(page.locator('iframe')).toHaveAttribute('sandbox', 'allow-scripts')
  await page.getByLabel('Password', { exact: true }).fill('PmAnalyticsSecret901!')
  await page.getByRole('button', { name: 'Analyze password' }).click()
  await expect.poll(() => events.map((entry) => entry.slice(0, 2))).toContainEqual(['event', 'analyze_password'])
  expect(events.filter(([command]) => command === 'event').map(([, event]) => event)).toEqual(['page_view', 'analyze_password'])
  expect(JSON.stringify(events)).not.toContain('PmAnalyticsSecret901')
  await toggle.click()
  await expect(page.locator('iframe')).toHaveCount(0)
})
