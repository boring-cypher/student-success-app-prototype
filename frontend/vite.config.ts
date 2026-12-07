/**
 * Vite dev server and build for the SITizen front end.
 *
 * SIT Canvas is used from its own folder, not copied: by default ../../SIT-Canvas/SIT-Canvas (the repo next to this
 * project). Set SIT_CANVAS_DIR to point somewhere else. Calls to /api go to the Spring Boot API on port 8080.
 */
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const canvas = resolve(here, process.env.SIT_CANVAS_DIR ?? '../../SIT-Canvas/SIT-Canvas');
if (!existsSync(join(canvas, 'react', 'src', 'index.ts'))) {
  throw new Error(`SIT Canvas not found at ${canvas}. Set SIT_CANVAS_DIR to the SIT-Canvas repo folder.`);
}
const api = process.env.API_URL ?? 'http://localhost:8080';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@sit-canvas/react': join(canvas, 'react', 'src', 'index.ts'),
      '@sit-canvas/styles': join(canvas, 'src'),
      '@sit-canvas/assets': join(canvas, 'assets'),
    },
    // SIT Canvas source lives outside this folder: make it use this app's single copy of React.
    dedupe: ['react', 'react-dom'],
  },
  server: {
    port: 5173,
    proxy: { '/api': api },
    fs: { allow: [here, canvas] },
  },
  preview: {
    proxy: { '/api': api },
  },
  test: {
    environment: 'node',
    include: ['test/**/*.test.tsx'],
  },
});
