/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // three.js lives only in lazily loaded 3D route chunks; warn if any chunk balloons beyond that.
    chunkSizeWarningLimit: 1300, // the lazy 3D chunk (three + R3F + drei + postprocessing) is ~1.2 MB raw, 324 KB gzip
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
  },
});
