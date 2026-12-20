import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Vite produces a normal multi-file build in .build/.
// scripts/bundle.ts then extracts critical CSS and inlines everything into dist/index.html.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    outDir: '.build',
    emptyOutDir: true,
    target: 'es2022',
    cssCodeSplit: false,
    // Inline every imported asset (images, fonts) as a data: URI.
    assetsInlineLimit: () => true,
    modulePreload: false,
    reportCompressedSize: false,
    rollupOptions: {
      output: { codeSplitting: false },
    },
  },
  test: {
    environment: 'happy-dom',
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts', 'skills/**/*.test.ts'],
    passWithNoTests: false,
    restoreMocks: true,
    setupFiles: ['./vitest.setup.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}', 'scripts/lib/**/*.ts'],
      // Entry points are wiring only (no logic) and are exercised by `npm run build`.
      exclude: ['**/*.test.{ts,tsx}', 'src/main.tsx'],
      reporter: ['text-summary', 'text', 'html'],
      // Project rule: every file must stay at or above 80%. Raise, never lower.
      thresholds: { perFile: true, lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
