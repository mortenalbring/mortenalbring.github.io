import {defineConfig, devices} from '@playwright/test';

// Dedicated port so we never latch onto another dev server running on Vite's default 5173.
const PORT = 5195;

export default defineConfig({
    testDir: './tests',
    outputDir: './test-results',
    fullyParallel: false,
    reporter: 'list',
    // Project lives on a network share, so Vite's cold start can be slow.
    timeout: 90_000,
    use: {
        baseURL: `http://localhost:${PORT}`,
        trace: 'retain-on-failure',
    },
    projects: [
        {name: 'desktop', use: {...devices['Desktop Chrome'], viewport: {width: 1366, height: 768}}},
        {name: 'mobile', use: {...devices['Pixel 7']}},
    ],
    webServer: {
        command: `npm run dev -- --port ${PORT} --strictPort`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: true,
        timeout: 120_000,
    },
});
