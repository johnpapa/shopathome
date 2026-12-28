import { defineConfig, devices } from '@playwright/test';

const reuseExistingServer = !process.env.CI;

const apps = [
  { name: 'angular', port: 4200, command: 'npx ng serve --proxy-config proxy.conf.json' },
  { name: 'react', port: 3000, command: 'npm start' },
  { name: 'svelte', port: 5001, command: 'npm run dev' },
  { name: 'vue', port: 8080, command: 'npm run serve' },
];

export default defineConfig({
  testDir: './e2e',
  testIgnore: 'pages.spec.ts',
  timeout: 30_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    headless: true,
    screenshot: 'only-on-failure',
  },
  // The Fastify API runs on 7071, where every app's dev server sends /api.
  webServer: [
    {
      command: 'npm start',
      cwd: './fastify-api-server',
      env: { PORT: '7071' },
      url: 'http://localhost:7071/api/products',
      reuseExistingServer,
    },
    ...apps.map(({ name, port, command }) => ({
      command,
      cwd: `./${name}-app`,
      url: `http://localhost:${port}`,
      timeout: 120_000,
      reuseExistingServer,
    })),
  ],
  projects: apps.map(({ name, port }) => ({
    name,
    use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${port}` },
  })),
});
