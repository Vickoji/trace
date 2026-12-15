import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'

const chromium = '/usr/bin/chromium'

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH || (existsSync(chromium) ? chromium : undefined),
    },
  },
  webServer: {
    gracefulShutdown: { signal: 'SIGTERM', timeout: 3000 },
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort --bypass-lock',
    url: 'http://127.0.0.1:4173',
  },
})
