const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  timeout: 30000,
  reporter: 'list',
  use: { channel: 'msedge', actionTimeout: 5000 },
  projects: [
    {
      name: 'pc',
      testDir: 'tests/schermate',
      use: { viewport: { width: 1280, height: 800 } },
    },
    {
      name: 'telefono',
      testDir: 'tests/schermate',
      use: { viewport: { width: 412, height: 892 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true },
    },
    {
      name: 'android',
      testDir: 'tests/android',
      timeout: 120000,
      workers: 1,
    },
  ],
});
