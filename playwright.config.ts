import { defineConfig, devices } from '@playwright/test'

const remote = process.env.PASSMORPH_TEST_URL
const proxy = process.env.PASSMORPH_TEST_PROXY
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 2,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: remote || 'http://127.0.0.1:4173',
    proxy: proxy ? { server: proxy } : undefined,
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH },
    trace: 'retain-on-failure',
  },
  webServer: remote ? undefined : {
    command: 'npm run start:local',
    url: 'http://127.0.0.1:4173',
    timeout: 30_000,
  },
})
