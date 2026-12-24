import { defineConfig } from '@playwright/test'

// Runs the built site with a test backend on a separate database. Uses the Chrome that is already installed
export default defineConfig({
    testDir: './e2e',
    timeout: 60000,
    workers: 3,
    reporter: [ [ 'list' ] ],
    use: {
        baseURL: 'http://localhost:4180',
        channel: 'chrome',
        viewport: { width: 1366, height: 768 },
        screenshot: 'only-on-failure',
    },
    projects: [
        { name: 'shop', testIgnore: /seller\.spec/ },
        // Runs afterwards, because its new products would change the rows on the home page
        { name: 'seller', testMatch: /seller\.spec/, dependencies: [ 'shop' ] },
    ],
    webServer: [
        { command: 'node tests/e2e/server.js', cwd: '../Backend', port: 3200, timeout: 60000 },
        { command: 'npx vite build --outDir node_modules/.e2e && npx vite preview --outDir node_modules/.e2e --port 4180 --strictPort', port: 4180, env: { API_URL: 'http://localhost:3200' }, timeout: 60000 },
    ],
})
