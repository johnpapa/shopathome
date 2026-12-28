import { defineConfig, devices } from '@playwright/test';
import base from './playwright.config';

// Runs the same tests against the GitHub Pages build. Run build:pages first.
export default defineConfig({
  ...base,
  testIgnore: [],
  webServer: {
    command: 'npm run start:pages',
    url: 'http://localhost:6060/shopathome/',
    reuseExistingServer: !process.env.CI,
  },
  projects: ['angular', 'react', 'svelte', 'vue'].map((name) => ({
    name,
    use: {
      ...devices['Desktop Chrome'],
      baseURL: `http://localhost:6060/shopathome/${name}/`,
    },
  })),
});
