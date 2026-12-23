import { defineConfig, devices } from '@playwright/test';
import { createHash } from 'node:crypto';

// Porta por pasta: worktrees em paralelo não podem ler o servidor um do outro.
const porta = Number(process.env.PW_PORT) || 4400 + (parseInt(createHash('md5').update(process.cwd()).digest('hex').slice(0, 6), 16) % 500);
const base = `http://localhost:${porta}`;

export default defineConfig({
  testDir: 'tests',
  timeout: 30_000,
  use: { baseURL: base },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npx astro preview --port ${porta}`,
    url: base,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
