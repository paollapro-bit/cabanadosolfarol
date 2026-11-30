import { defineConfig } from 'vitest/config'

// Tests cover plain modules (speech, search, catalog); no app plugins needed.
export default defineConfig({
  test: { include: ['app/**/*.test.ts'] },
})
